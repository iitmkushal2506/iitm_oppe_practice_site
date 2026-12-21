import { executeRawQuery } from './pgEngine';
import type { DatabaseId, PythonEvalResult, PythonTestResult, Question } from '../types';

const DATA_BUFFER_SIZE = 4 * 1024 * 1024; // 4 MB SharedArrayBuffer for query responses
const encoder = new TextEncoder();

interface SingleRunOutcome {
  stdout: string;
  stderr: string;
  hasError: boolean;
  runtimeMs: number;
}

let worker: Worker | null = null;
let workerStatus: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
let statusListeners = new Set<(msg: string) => void>();
const expectedStdoutCache = new Map<string, string>();

export function onPythonStatus(cb: (msg: string) => void): () => void {
  statusListeners.add(cb);
  return () => statusListeners.delete(cb);
}

export function isSharedArrayBufferAvailable(): boolean {
  return typeof SharedArrayBuffer !== 'undefined' && typeof Atomics !== 'undefined' && self.crossOriginIsolated;
}

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('../workers/pythonWorker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return worker;
}

function runSinglePython(
  database: DatabaseId,
  code: string,
  inputFilename: string,
  inputContent: string,
): Promise<SingleRunOutcome> {
  if (!isSharedArrayBufferAvailable()) {
    return Promise.resolve({
      stdout: '',
      stderr:
        'In-browser Python + psycopg2 requires Cross-Origin Isolation (SharedArrayBuffer). Make sure the app is served with COOP/COEP headers (enabled in vercel.json and vite.config.ts).',
      hasError: true,
      runtimeMs: 0,
    });
  }

  return new Promise((resolve) => {
    const w = getWorker();
    const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const ctrlBuffer = new SharedArrayBuffer(8);
    const dataBuffer = new SharedArrayBuffer(DATA_BUFFER_SIZE);
    const ctrl = new Int32Array(ctrlBuffer);
    const data = new Uint8Array(dataBuffer);

    const handleMessage = async (event: MessageEvent) => {
      const msg = event.data;
      if (msg.type === 'status') {
        workerStatus = 'loading';
        for (const cb of statusListeners) cb(msg.message);
        return;
      }
      if (msg.type === 'ready') {
        workerStatus = 'ready';
        for (const cb of statusListeners) cb('Python runtime ready');
        return;
      }
      if (msg.type === 'pg_query' && msg.runId === runId) {
        let jsonResp: string;
        try {
          const params = JSON.parse(msg.paramsJson || '[]');
          const res = await executeRawQuery(msg.database as DatabaseId, msg.sql, params);
          jsonResp = JSON.stringify({
            columns: res.columns,
            dataTypeIDs: res.dataTypeIDs,
            rows: res.rows,
            affectedRows: res.affectedRows,
          });
        } catch (err) {
          jsonResp = JSON.stringify({
            error: err instanceof Error ? err.message : String(err),
          });
        }

        const encoded = encoder.encode(jsonResp);
        if (encoded.byteLength > data.byteLength) {
          const tooBig = encoder.encode(
            JSON.stringify({ error: 'Query result exceeded 4 MB buffer limit.' }),
          );
          data.set(tooBig);
          Atomics.store(ctrl, 1, tooBig.byteLength);
        } else {
          data.set(encoded);
          Atomics.store(ctrl, 1, encoded.byteLength);
        }
        Atomics.store(ctrl, 0, 1);
        Atomics.notify(ctrl, 0, 1);
        return;
      }
      if (msg.type === 'result' && msg.runId === runId) {
        w.removeEventListener('message', handleMessage);
        resolve({
          stdout: msg.stdout ?? '',
          stderr: msg.stderr ?? '',
          hasError: Boolean(msg.hasError),
          runtimeMs: msg.runtimeMs ?? 0,
        });
      }
    };

    w.addEventListener('message', handleMessage);
    w.postMessage({
      type: 'run',
      runId,
      code,
      database,
      inputFilename,
      inputContent,
      ctrlBuffer,
      dataBuffer,
    });
  });
}

function normalizeOutput(s: string): string {
  return s
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

export async function runPythonCustom(
  question: Question,
  code: string,
  inputContent: string,
): Promise<SingleRunOutcome> {
  const filename = question.inputFilename ?? 'input.txt';
  return runSinglePython(question.database, code, filename, inputContent);
}

export async function evaluatePythonQuestion(
  question: Question,
  userCode: string,
): Promise<PythonEvalResult> {
  const testCases = question.testCases ?? [];
  if (testCases.length === 0) {
    return {
      passed: false,
      totalTests: 0,
      passedTests: 0,
      runtimeMs: 0,
      results: [],
      error: 'No test cases configured for this question.',
    };
  }

  const results: PythonTestResult[] = [];
  let totalRuntime = 0;

  for (const tc of testCases) {
    const cacheKey = `${question.database}:${question.id}:${tc.id}`;
    let expectedStdout = expectedStdoutCache.get(cacheKey);
    if (expectedStdout === undefined) {
      const refOutcome = await runSinglePython(
        question.database,
        question.referenceSolution,
        tc.inputFilename,
        tc.inputContent,
      );
      expectedStdout = refOutcome.stdout;
      if (!refOutcome.hasError) {
        expectedStdoutCache.set(cacheKey, expectedStdout);
      }
    }

    const outcome = await runSinglePython(
      question.database,
      userCode,
      tc.inputFilename,
      tc.inputContent,
    );
    totalRuntime += outcome.runtimeMs;

    const passed =
      !outcome.hasError && normalizeOutput(outcome.stdout) === normalizeOutput(expectedStdout);

    results.push({
      id: tc.id,
      label: tc.label,
      inputFilename: tc.inputFilename,
      inputContent: tc.inputContent,
      passed,
      stdout: outcome.stdout,
      expectedStdout,
      stderr: outcome.stderr,
      runtimeMs: outcome.runtimeMs,
      error: outcome.hasError ? outcome.stderr : undefined,
    });
  }

  const passedTests = results.filter((r) => r.passed).length;
  return {
    passed: passedTests === results.length,
    totalTests: results.length,
    passedTests,
    runtimeMs: Math.round(totalRuntime * 10) / 10,
    results,
  };
}

export function getPythonWorkerStatus() {
  return workerStatus;
}
