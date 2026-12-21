/// <reference lib="webworker" />

interface WorkerRunRequest {
  type: 'run';
  runId: string;
  code: string;
  database: string;
  inputFilename: string;
  inputContent: string;
  ctrlBuffer: SharedArrayBuffer;
  dataBuffer: SharedArrayBuffer;
}

interface PyodideLike {
  FS: {
    writeFile: (path: string, content: string) => void;
    mkdirTree: (path: string) => void;
  };
  globals: {
    set: (key: string, val: unknown) => void;
    get: (key: string) => unknown;
  };
  runPython: (code: string) => unknown;
  runPythonAsync: (code: string) => Promise<unknown>;
}

const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.mjs';
let pyodidePromise: Promise<PyodideLike> | null = null;

let activeCtrl: Int32Array | null = null;
let activeData: Uint8Array | null = null;
let activeRunId = '';
const textDecoder = new TextDecoder('utf-8');

function syncPgQuery(database: string, sql: string, paramsJson: string): string {
  if (!activeCtrl || !activeData) {
    return JSON.stringify({ error: 'PostgreSQL bridge is not initialized.' });
  }

  Atomics.store(activeCtrl, 0, 0);
  Atomics.store(activeCtrl, 1, 0);

  self.postMessage({
    type: 'pg_query',
    runId: activeRunId,
    database,
    sql,
    paramsJson,
  });

  // Block worker cleanly until main thread writes PGlite response and calls Atomics.notify
  const waitRes = Atomics.wait(activeCtrl, 0, 0, 15000);
  if (waitRes === 'timed-out') {
    return JSON.stringify({ error: 'PostgreSQL query timed out.' });
  }

  const byteLen = Atomics.load(activeCtrl, 1);
  if (byteLen <= 0 || byteLen > activeData.byteLength) {
    return JSON.stringify({ error: 'Invalid response buffer from PostgreSQL engine.' });
  }

  const slice = new Uint8Array(activeData.slice(0, byteLen));
  return textDecoder.decode(slice);
}

const PSYCOPG2_SHIM_PYTHON = `
import sys
import types
import json
import datetime
from decimal import Decimal
import js_pg_bridge

class Error(Exception):
    pass

class Warning(Exception):
    pass

class InterfaceError(Error):
    pass

class DatabaseError(Error):
    pass

class DataError(DatabaseError):
    pass

class OperationalError(DatabaseError):
    pass

class IntegrityError(DatabaseError):
    pass

class InternalError(DatabaseError):
    pass

class ProgrammingError(DatabaseError):
    pass

class NotSupportedError(DatabaseError):
    pass

def _convert_value(val, oid):
    if val is None:
        return None
    if oid in (20, 21, 23):  # int8, int2, int4
        try:
            return int(val)
        except Exception:
            return val
    if oid in (700, 701):  # float4, float8
        try:
            return float(val)
        except Exception:
            return val
    if oid == 1700:  # numeric
        try:
            return Decimal(str(val))
        except Exception:
            return val
    if oid == 16:  # bool
        return bool(val)
    if oid == 1082:  # date
        try:
            s = str(val)[:10]
            return datetime.date.fromisoformat(s)
        except Exception:
            return val
    if oid in (1114, 1184):  # timestamp, timestamptz
        try:
            return datetime.datetime.fromisoformat(str(val).replace('Z', '+00:00'))
        except Exception:
            return val
    return val

def _serialize_param(p):
    if p is None or isinstance(p, (bool, int, float, str)):
        return p
    if isinstance(p, Decimal):
        return str(p)
    if isinstance(p, (datetime.date, datetime.datetime)):
        return p.isoformat()
    if isinstance(p, (list, tuple)):
        return [_serialize_param(x) for x in p]
    return str(p)

def _convert_placeholders(sql, params):
    if params is None:
        return sql, []

    is_dict = isinstance(params, dict)
    seq = list(params) if (not is_dict and isinstance(params, (list, tuple))) else ([] if is_dict else [params])
    out = []
    bound = []
    i = 0
    n = len(sql)
    pos_idx = 0
    in_single = False
    in_double = False
    in_line_comment = False
    in_block_comment = False

    while i < n:
        ch = sql[i]
        nxt = sql[i + 1] if i + 1 < n else ''

        if in_line_comment:
            out.append(ch)
            if ch == '\\n':
                in_line_comment = False
            i += 1
            continue

        if in_block_comment:
            out.append(ch)
            if ch == '*' and nxt == '/':
                out.append(nxt)
                in_block_comment = False
                i += 2
                continue
            i += 1
            continue

        if in_single:
            out.append(ch)
            if ch == "'" and nxt == "'":
                out.append(nxt)
                i += 2
                continue
            if ch == "'":
                in_single = False
            i += 1
            continue

        if in_double:
            out.append(ch)
            if ch == '"' and nxt == '"':
                out.append(nxt)
                i += 2
                continue
            if ch == '"':
                in_double = False
            i += 1
            continue

        if ch == '-' and nxt == '-':
            out.append('--')
            in_line_comment = True
            i += 2
            continue
        if ch == '/' and nxt == '*':
            out.append('/*')
            in_block_comment = True
            i += 2
            continue
        if ch == "'":
            out.append(ch)
            in_single = True
            i += 1
            continue
        if ch == '"':
            out.append(ch)
            in_double = True
            i += 1
            continue

        if ch == '%':
            if nxt == '%':
                out.append('%')
                i += 2
                continue
            if nxt == 's':
                if is_dict:
                    raise ProgrammingError("dict arguments require %(name)s placeholders")
                if pos_idx >= len(seq):
                    raise IndexError("not enough arguments for format string")
                bound.append(_serialize_param(seq[pos_idx]))
                pos_idx += 1
                out.append(f"\${len(bound)}")
                i += 2
                continue
            if nxt == '(' and is_dict:
                end = sql.find(')s', i + 2)
                if end != -1:
                    key = sql[i + 2:end]
                    if key not in params:
                        raise KeyError(key)
                    bound.append(_serialize_param(params[key]))
                    out.append(f"\${len(bound)}")
                    i = end + 2
                    continue

        out.append(ch)
        i += 1

    return ''.join(out), bound

class _ColumnDesc:
    def __init__(self, name, type_code):
        self.name = name
        self.type_code = type_code
    def __iter__(self):
        return iter((self.name, self.type_code, None, None, None, None, None))
    def __getitem__(self, idx):
        return (self.name, self.type_code, None, None, None, None, None)[idx]
    def __repr__(self):
        return f"Column(name={self.name!r}, type_code={self.type_code!r})"

class Cursor:
    def __init__(self, conn):
        self._conn = conn
        self._rows = []
        self._idx = 0
        self.description = None
        self.rowcount = -1
        self.closed = False

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        self.close()

    def execute(self, query, vars=None):
        if self.closed or self._conn.closed:
            raise InterfaceError("cursor already closed")
        sql_str, bound = _convert_placeholders(str(query), vars)
        raw = js_pg_bridge.sync_query(self._conn._database, sql_str, json.dumps(bound))
        payload = json.loads(raw)
        if 'error' in payload and payload['error']:
            raise DatabaseError(payload['error'])

        cols = payload.get('columns', [])
        oids = payload.get('dataTypeIDs', [])
        raw_rows = payload.get('rows', [])
        self.description = [_ColumnDesc(c, oids[i] if i < len(oids) else 0) for i, c in enumerate(cols)] if cols else None
        self._rows = [
            tuple(_convert_value(cell, oids[i] if i < len(oids) else 0) for i, cell in enumerate(row))
            for row in raw_rows
        ]
        self._idx = 0
        affected = payload.get('affectedRows')
        self.rowcount = len(self._rows) if cols else (affected if affected is not None else -1)

    def executemany(self, query, vars_list):
        for v in vars_list:
            self.execute(query, v)

    def fetchone(self):
        if self._idx >= len(self._rows):
            return None
        row = self._rows[self._idx]
        self._idx += 1
        return row

    def fetchmany(self, size=1):
        if size is None or size < 0:
            size = 1
        chunk = self._rows[self._idx:self._idx + size]
        self._idx += len(chunk)
        return chunk

    def fetchall(self):
        rest = self._rows[self._idx:]
        self._idx = len(self._rows)
        return rest

    def __iter__(self):
        return iter(self._rows[self._idx:])

    def close(self):
        self.closed = True

class Connection:
    def __init__(self, database):
        self._database = database
        self.closed = 0
        self.autocommit = False

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if exc_type is None:
            self.commit()
        else:
            self.rollback()
        self.close()

    def cursor(self, *args, **kwargs):
        if self.closed:
            raise InterfaceError("connection already closed")
        return Cursor(self)

    def commit(self):
        pass

    def rollback(self):
        pass

    def close(self):
        self.closed = 1

def connect(dsn=None, database=None, user=None, password=None, host=None, port=None, **kwargs):
    valid_dbs = {'flisdb', 'lisdb', 'universitydb', 'ecommercedb'}
    db = database or kwargs.get('dbname')
    if not db and dsn:
        for part in str(dsn).split():
            if part.startswith('dbname='):
                db = part.split('=', 1)[1]
    if not db:
        raise OperationalError("database name must be provided (use database=sys.argv[1])")
    if db not in valid_dbs:
        raise OperationalError(f'database "{db}" does not exist. Available: {", ".join(sorted(valid_dbs))}')
    return Connection(db)

mod = types.ModuleType('psycopg2')
mod.__version__ = '2.9.9 (OPPE Lab PGlite bridge)'
mod.connect = connect
mod.Error = Error
mod.Warning = Warning
mod.InterfaceError = InterfaceError
mod.DatabaseError = DatabaseError
mod.DataError = DataError
mod.OperationalError = OperationalError
mod.IntegrityError = IntegrityError
mod.InternalError = InternalError
mod.ProgrammingError = ProgrammingError
mod.NotSupportedError = NotSupportedError
sys.modules['psycopg2'] = mod
`;

async function ensurePyodide(): Promise<PyodideLike> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      self.postMessage({ type: 'status', message: 'Loading Python runtime (Pyodide)...' });
      const mod = await import(/* @vite-ignore */ PYODIDE_URL);
      const pyodide: PyodideLike = await mod.loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/',
      });
      pyodide.globals.set('__js_sync_pg_query', syncPgQuery);
      pyodide.runPython(`
import sys, types
bridge = types.ModuleType('js_pg_bridge')
bridge.sync_query = __js_sync_pg_query
sys.modules['js_pg_bridge'] = bridge
`);
      pyodide.runPython(PSYCOPG2_SHIM_PYTHON);
      pyodide.FS.mkdirTree('/home/pyodide');
      self.postMessage({ type: 'ready' });
      return pyodide;
    })();
  }
  return pyodidePromise;
}

self.onmessage = async (event: MessageEvent<WorkerRunRequest>) => {
  const msg = event.data;
  if (msg.type !== 'run') return;

  try {
    const pyodide = await ensurePyodide();
    activeCtrl = new Int32Array(msg.ctrlBuffer);
    activeData = new Uint8Array(msg.dataBuffer);
    activeRunId = msg.runId;

    pyodide.FS.writeFile(`/home/pyodide/${msg.inputFilename}`, msg.inputContent);

    const start = performance.now();
    pyodide.globals.set('__oppe_code', msg.code);
    pyodide.globals.set('__oppe_db', msg.database);

    const resultJson = await pyodide.runPythonAsync(`
import sys, os, io, json, traceback

os.chdir('/home/pyodide')
sys.argv = ['solution.py', __oppe_db]
os.environ['PGUSER'] = 'postgres'
os.environ['PGPASSWORD'] = 'postgres'
os.environ['PGHOST'] = 'localhost'
os.environ['PGPORT'] = '5432'

_stdout_buf = io.StringIO()
_stderr_buf = io.StringIO()
_orig_stdout = sys.stdout
_orig_stderr = sys.stderr
_err_text = ''

try:
    sys.stdout = _stdout_buf
    sys.stderr = _stderr_buf
    _ns = {'__name__': '__main__', '__file__': '/home/pyodide/solution.py'}
    exec(compile(__oppe_code, 'solution.py', 'exec'), _ns)
except Exception:
    _err_text = traceback.format_exc()
finally:
    sys.stdout = _orig_stdout
    sys.stderr = _orig_stderr

json.dumps({
    'stdout': _stdout_buf.getvalue(),
    'stderr': _stderr_buf.getvalue() + _err_text,
    'hasError': bool(_err_text),
})
`);

    const runtimeMs = Math.round((performance.now() - start) * 10) / 10;
    const parsed = JSON.parse(String(resultJson));

    self.postMessage({
      type: 'result',
      runId: msg.runId,
      stdout: parsed.stdout,
      stderr: parsed.stderr,
      hasError: parsed.hasError,
      runtimeMs,
    });
  } catch (err) {
    self.postMessage({
      type: 'result',
      runId: msg.runId,
      stdout: '',
      stderr: err instanceof Error ? err.message : String(err),
      hasError: true,
      runtimeMs: 0,
    });
  } finally {
    activeCtrl = null;
    activeData = null;
    activeRunId = '';
  }
};
