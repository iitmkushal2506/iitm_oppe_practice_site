import { PGlite } from '@electric-sql/pglite';
import { DATABASES } from '../data/databases';
import type { DatabaseId, Question, SqlEvalResult, SqlQueryResult } from '../types';

export interface RawQueryResponse {
  columns: string[];
  dataTypeIDs: number[];
  rows: (string | number | boolean | null)[][];
  rowCount: number;
  affectedRows?: number;
  runtimeMs: number;
}

type CellValue = string | number | boolean | null;

const dbPromises = new Map<DatabaseId, Promise<PGlite>>();
const refCache = new Map<string, SqlQueryResult>();

function formatDateLocalSafe(d: Date): string {
  // PGlite parses SQL DATE into a Date object; format using UTC or local parts safely.
  // For midnight UTC dates returned by PGlite DATE OID, UTC matches the literal YYYY-MM-DD.
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function serializeCell(value: unknown, dataTypeID?: number): CellValue {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) {
    if (dataTypeID === 1082) return formatDateLocalSafe(value);
    return value.toISOString();
  }
  if (typeof value === 'bigint') {
    const num = Number(value);
    return Number.isSafeInteger(num) ? num : value.toString();
  }
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return String(value);
}

async function createAndSeed(dbId: DatabaseId): Promise<PGlite> {
  const db = new PGlite();
  await db.waitReady;
  await db.exec(DATABASES[dbId].sql);
  return db;
}

export function getDatabase(dbId: DatabaseId): Promise<PGlite> {
  let promise = dbPromises.get(dbId);
  if (!promise) {
    promise = createAndSeed(dbId);
    dbPromises.set(dbId, promise);
  }
  return promise;
}

export async function resetDatabase(dbId: DatabaseId): Promise<void> {
  const existing = dbPromises.get(dbId);
  dbPromises.delete(dbId);
  for (const key of refCache.keys()) {
    if (key.startsWith(`${dbId}:`)) {
      refCache.delete(key);
    }
  }
  if (existing) {
    try {
      const db = await existing;
      await db.close();
    } catch {
      // ignore close errors
    }
  }
  await getDatabase(dbId);
}

export async function executeRawQuery(
  dbId: DatabaseId,
  sql: string,
  params?: unknown[],
): Promise<RawQueryResponse> {
  const db = await getDatabase(dbId);
  const start = performance.now();

  let res: {
    rows: Record<string, unknown>[];
    fields: { name: string; dataTypeID: number }[];
    affectedRows?: number;
  };

  if (params && params.length > 0) {
    // Use parameterized query
    res = await db.query(sql, params, { rowMode: 'array' }) as unknown as typeof res;
    const runtimeMs = Math.round((performance.now() - start) * 10) / 10;
    const columns = res.fields.map((f) => f.name);
    const dataTypeIDs = res.fields.map((f) => f.dataTypeID);
    const rawRows = (res.rows as unknown as unknown[][]).map((row) =>
      row.map((cell, idx) => serializeCell(cell, dataTypeIDs[idx])),
    );
    return {
      columns,
      dataTypeIDs,
      rows: rawRows,
      rowCount: rawRows.length,
      affectedRows: res.affectedRows,
      runtimeMs,
    };
  }

  // Allow multi-statement scripts in sandbox, or single query in practice
  const results = await db.exec(sql, { rowMode: 'array' });
  const runtimeMs = Math.round((performance.now() - start) * 10) / 10;

  // Return the last result set that has columns, or the final statement result
  const withFields = [...results].reverse().find((r) => r.fields && r.fields.length > 0);
  const target = withFields ?? results[results.length - 1];

  if (!target) {
    return {
      columns: [],
      dataTypeIDs: [],
      rows: [],
      rowCount: 0,
      runtimeMs,
    };
  }

  const columns = target.fields.map((f) => f.name);
  const dataTypeIDs = target.fields.map((f) => f.dataTypeID);
  const rawRows = (target.rows as unknown as unknown[][]).map((row) =>
    row.map((cell, idx) => serializeCell(cell, dataTypeIDs[idx])),
  );

  return {
    columns,
    dataTypeIDs,
    rows: rawRows,
    rowCount: rawRows.length,
    affectedRows: target.affectedRows,
    runtimeMs,
  };
}

export async function executeSql(dbId: DatabaseId, sql: string): Promise<SqlQueryResult> {
  const raw = await executeRawQuery(dbId, sql);
  return {
    columns: raw.columns,
    rows: raw.rows,
    rowCount: raw.rowCount,
    affectedRows: raw.affectedRows,
    runtimeMs: raw.runtimeMs,
  };
}

export async function getTablePreview(
  dbId: DatabaseId,
  tableName: string,
  limit = 100,
): Promise<SqlQueryResult> {
  const safeName = tableName.replace(/[^a-zA-Z0-9_]/g, '');
  return executeSql(dbId, `SELECT * FROM "${safeName}" LIMIT ${limit};`);
}

function normalizeCell(cell: CellValue): string {
  if (cell === null || cell === undefined) return '__NULL__';
  if (typeof cell === 'boolean') return cell ? 'true' : 'false';
  if (typeof cell === 'number') {
    return Number.isInteger(cell) ? String(cell) : String(Number(cell.toFixed(6)));
  }
  const s = String(cell).trim();
  // Normalize numeric strings like "85000.00" vs "85000"
  if (/^-?\d+\.\d+$/.test(s)) {
    return String(Number(Number(s).toFixed(6)));
  }
  return s;
}

function rowKey(row: CellValue[]): string {
  return JSON.stringify(row.map(normalizeCell));
}

export async function evaluateSqlQuestion(
  question: Question,
  userSql: string,
): Promise<SqlEvalResult> {
  const trimmed = userSql.trim();
  if (!trimmed) {
    return {
      passed: false,
      runtimeMs: 0,
      error: 'Please enter a SQL query before submitting.',
      message: 'Empty query',
      missingRows: [],
      extraRows: [],
    };
  }

  let expectedResult: SqlQueryResult;
  const cacheKey = `${question.database}:${question.id}`;
  const cached = refCache.get(cacheKey);
  if (cached) {
    expectedResult = cached;
  } else {
    expectedResult = await executeSql(question.database, question.referenceSolution);
    refCache.set(cacheKey, expectedResult);
  }

  let userResult: SqlQueryResult;
  try {
    userResult = await executeSql(question.database, trimmed);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return {
      passed: false,
      runtimeMs: 0,
      expectedResult,
      error: errorMsg,
      message: 'SQL execution error',
      missingRows: [],
      extraRows: [],
    };
  }

  if (userResult.columns.length !== expectedResult.columns.length) {
    return {
      passed: false,
      runtimeMs: userResult.runtimeMs,
      userResult,
      expectedResult,
      message: `Column count mismatch: expected ${expectedResult.columns.length} column(s) (${expectedResult.columns.join(', ')}), got ${userResult.columns.length} (${userResult.columns.join(', ')}).`,
      columnNamesMatch: false,
      missingRows: expectedResult.rows,
      extraRows: userResult.rows,
    };
  }

  const columnNamesMatch = userResult.columns.every(
    (col, i) => col.toLowerCase() === expectedResult.columns[i].toLowerCase(),
  );

  // Multiset diff
  const expectedCounts = new Map<string, { count: number; row: CellValue[] }>();
  for (const r of expectedResult.rows) {
    const k = rowKey(r);
    const existing = expectedCounts.get(k);
    if (existing) existing.count += 1;
    else expectedCounts.set(k, { count: 1, row: r });
  }

  const extraRows: CellValue[][] = [];
  for (const r of userResult.rows) {
    const k = rowKey(r);
    const existing = expectedCounts.get(k);
    if (existing && existing.count > 0) {
      existing.count -= 1;
    } else {
      extraRows.push(r);
    }
  }

  const missingRows: CellValue[][] = [];
  for (const entry of expectedCounts.values()) {
    for (let i = 0; i < entry.count; i++) {
      missingRows.push(entry.row);
    }
  }

  if (missingRows.length > 0 || extraRows.length > 0) {
    return {
      passed: false,
      runtimeMs: userResult.runtimeMs,
      userResult,
      expectedResult,
      columnNamesMatch,
      missingRows,
      extraRows,
      message: `Row mismatch: ${missingRows.length} missing, ${extraRows.length} extra (expected ${expectedResult.rowCount} row(s), got ${userResult.rowCount}).`,
    };
  }

  // Check ordering if orderMatters
  if (question.orderMatters) {
    const orderMatches = userResult.rows.every(
      (r, i) => rowKey(r) === rowKey(expectedResult.rows[i]),
    );
    if (!orderMatches) {
      return {
        passed: false,
        runtimeMs: userResult.runtimeMs,
        userResult,
        expectedResult,
        columnNamesMatch,
        missingRows: [],
        extraRows: [],
        orderMismatch: true,
        message: 'All rows match, but the row order does not match the required ORDER BY.',
      };
    }
  }

  return {
    passed: true,
    runtimeMs: userResult.runtimeMs,
    userResult,
    expectedResult,
    columnNamesMatch,
    missingRows: [],
    extraRows: [],
    message: columnNamesMatch
      ? `Accepted — ${userResult.rowCount} row(s) matched perfectly!`
      : `Accepted — all ${userResult.rowCount} row(s) matched (note: column alias differs slightly from reference: ${expectedResult.columns.join(', ')}).`,
  };
}
