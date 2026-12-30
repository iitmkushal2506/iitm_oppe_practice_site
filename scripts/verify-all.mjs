import { PGlite } from '@electric-sql/pglite';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import { pathToFileURL } from 'node:url';

async function loadTsModules() {
  const tmpModDir = fs.mkdtempSync(path.join(os.tmpdir(), 'oppe-ts-'));
  const files = ['schemas.ts', 'databases.ts', 'sqlQuestions.ts', 'pythonQuestions.ts'];
  for (const name of files) {
    let code = fs.readFileSync(path.resolve('src/data', name), 'utf8');
    // Remove type-only imports and rewrite relative imports to .mjs
    code = code.replace(/^import type .*?;?\s*$/gm, '');
    code = code.replace(/from '\.\/schemas'/g, "from './schemas.mjs'");
    const stripped = stripTypeScriptTypes(code, { mode: 'strip' });
    fs.writeFileSync(path.join(tmpModDir, name.replace(/\.ts$/, '.mjs')), stripped, 'utf8');
  }
  const databases = await import(pathToFileURL(path.join(tmpModDir, 'databases.mjs')).href);
  const sqlQuestions = await import(pathToFileURL(path.join(tmpModDir, 'sqlQuestions.mjs')).href);
  const pythonQuestions = await import(pathToFileURL(path.join(tmpModDir, 'pythonQuestions.mjs')).href);
  fs.rmSync(tmpModDir, { recursive: true, force: true });
  return {
    DATABASES: databases.DATABASES,
    SQL_QUESTIONS: sqlQuestions.SQL_QUESTIONS,
    PYTHON_QUESTIONS: pythonQuestions.PYTHON_QUESTIONS,
  };
}

async function main() {
  const { DATABASES, SQL_QUESTIONS, PYTHON_QUESTIONS } = await loadTsModules();

  const dbs = {};
  for (const [id, info] of Object.entries(DATABASES)) {
    const db = new PGlite();
    await db.waitReady;
    await db.exec(info.sql);
    dbs[id] = db;
    console.log(`[SEED OK] ${id} (${info.tables.length} tables)`);
  }

  console.log(`\n=== VERIFYING ${SQL_QUESTIONS.length} SQL QUESTIONS ===`);
  let sqlPass = 0;
  let sqlFail = 0;
  for (const q of SQL_QUESTIONS) {
    try {
      const res = await dbs[q.database].exec(q.referenceSolution, { rowMode: 'array' });
      const last = res[res.length - 1];
      const count = last.rows.length;
      if (count === 0) {
        console.log(`[EMPTY!!] ${q.code} (${q.database}): 0 rows returned!`);
        sqlFail++;
      } else {
        const preview = JSON.stringify(last.rows[0]);
        console.log(`[OK] ${q.code} (${q.database}): ${count} row(s) | cols=${last.fields.map((f) => f.name).join(',')} | sample=${preview}`);
        sqlPass++;
      }
    } catch (err) {
      console.log(`[ERR!!] ${q.code} (${q.database}): ${err.message}`);
      sqlFail++;
    }
  }
  console.log(`SQL Summary: ${sqlPass}/${SQL_QUESTIONS.length} passed (${sqlFail} failed/empty)\n`);

  const totalPyCases = PYTHON_QUESTIONS.reduce((acc, q) => acc + q.testCases.length, 0);
  console.log(`=== VERIFYING ${PYTHON_QUESTIONS.length} PYTHON-PG QUESTIONS (${totalPyCases} TEST CASES) ===`);
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const ch of req) chunks.push(ch);
    try {
      const { database, sql, params } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      const db = dbs[database];
      const out = params && params.length > 0
        ? await db.query(sql, params, { rowMode: 'array' })
        : (await db.exec(sql, { rowMode: 'array' })).at(-1);
      const oids = out.fields.map((f) => f.dataTypeID);
      const rows = out.rows.map((r) =>
        r.map((cell, i) => {
          if (cell instanceof Date && oids[i] === 1082) {
            return `${cell.getUTCFullYear()}-${String(cell.getUTCMonth() + 1).padStart(2, '0')}-${String(cell.getUTCDate()).padStart(2, '0')}`;
          }
          if (typeof cell === 'bigint') return Number(cell);
          return cell;
        }),
      );
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ columns: out.fields.map((f) => f.name), dataTypeIDs: oids, rows }));
    } catch (e) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.message }));
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  const shimScript = `
import sys, types, json, datetime, urllib.request, os
from decimal import Decimal

URL = "http://127.0.0.1:${port}/query"

class Error(Exception): pass
class DatabaseError(Error): pass
class OperationalError(DatabaseError): pass

def _conv(v, oid):
    if v is None: return None
    if oid in (20,21,23): return int(v)
    if oid in (700,701): return float(v)
    if oid == 1700: return Decimal(str(v))
    if oid == 16: return bool(v)
    if oid == 1082: return datetime.date.fromisoformat(str(v)[:10])
    return v

def _placeholders(sql, params):
    if not params: return sql, []
    idx = 0
    out = []
    i = 0
    while i < len(sql):
        if sql[i:i+2] == '%s':
            idx += 1
            out.append('$' + str(idx))
            i += 2
        else:
            out.append(sql[i])
            i += 1
    return ''.join(out), [str(p) if isinstance(p, (Decimal, datetime.date)) else p for p in params]

class Cursor:
    def __init__(self, db): self.db = db; self._rows = []
    def execute(self, sql, params=None):
        q, b = _placeholders(sql, params)
        req = urllib.request.Request(URL, data=json.dumps({'database': self.db, 'sql': q, 'params': b}).encode(), headers={'Content-Type':'application/json'})
        resp = json.loads(urllib.request.urlopen(req).read().decode())
        if 'error' in resp: raise DatabaseError(resp['error'])
        oids = resp['dataTypeIDs']
        self._rows = [tuple(_conv(c, oids[i]) for i, c in enumerate(r)) for r in resp['rows']]
    def fetchall(self): return self._rows
    def fetchone(self): return self._rows[0] if self._rows else None
    def close(self): pass

class Connection:
    def __init__(self, db): self.db = db
    def cursor(self): return Cursor(self.db)
    def close(self): pass

def connect(database=None, **kw): return Connection(database)

m = types.ModuleType('psycopg2')
m.connect = connect
m.DatabaseError = DatabaseError
m.Error = Error
m.OperationalError = OperationalError
sys.modules['psycopg2'] = m
`;

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'oppe-verify-'));
  const runnerPy = path.join(tmpDir, '_runner.py');
  let pyPass = 0;
  let pyFail = 0;

  for (const q of PYTHON_QUESTIONS) {
    for (const tc of q.testCases) {
      fs.writeFileSync(path.join(tmpDir, tc.inputFilename), tc.inputContent, 'utf8');
      fs.writeFileSync(path.join(tmpDir, 'solution.py'), q.referenceSolution, 'utf8');
      fs.writeFileSync(
        runnerPy,
        `${shimScript}\nsys.argv = ['solution.py', '${q.database}']\nexec(open('solution.py').read(), {'__name__':'__main__'})\n`,
        'utf8',
      );
      const out = await new Promise((resolve, reject) => {
        const child = spawn('python', ['_runner.py'], { cwd: tmpDir });
        let stdout = '';
        let stderr = '';
        child.stdout.on('data', (d) => (stdout += d));
        child.stderr.on('data', (d) => (stderr += d));
        child.on('close', (code) => resolve({ code, stdout: stdout.trim(), stderr: stderr.trim() }));
        child.on('error', reject);
      });
      if (out.code !== 0 || out.stderr || !out.stdout) {
        console.log(`[FAIL!!] ${q.code} / ${tc.label}: code=${out.code} stdout=${JSON.stringify(out.stdout)} stderr=${JSON.stringify(out.stderr)}`);
        pyFail++;
      } else {
        console.log(`[OK] ${q.code} / ${tc.label} (${tc.inputFilename}=${tc.inputContent}):\n${out.stdout.split('\n').map((l) => '    ' + l).join('\n')}`);
        pyPass++;
      }
    }
  }

  console.log(`\nPython-PG Summary: ${pyPass} passed, ${pyFail} failed`);
  server.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
  for (const db of Object.values(dbs)) await db.close();

  if (sqlFail > 0 || pyFail > 0) process.exit(1);
}

main();
