import { useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { Play, RefreshCw, Loader2, Table2 } from 'lucide-react';
import { DATABASE_LIST, DATABASES } from '../data/databases';
import { buildEditorExtensions } from '../lib/editorConfig';
import { executeSql, resetDatabase } from '../lib/pgEngine';
import { loadAutocomplete, saveAutocomplete } from '../lib/storage';
import type { DatabaseId, SqlQueryResult } from '../types';
import { DataTable } from './DataTable';

interface SandboxViewProps {
  theme: 'light' | 'dark';
}

export function SandboxView({ theme }: SandboxViewProps) {
  const [dbId, setDbId] = useState<DatabaseId>('flisdb');
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SqlQueryResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [autocompleteEnabled, setAutocompleteEnabled] = useState<boolean>(() => loadAutocomplete());

  const db = DATABASES[dbId];

  const editorExtensions = useMemo(
    () =>
      buildEditorExtensions({
        language: 'sql',
        theme,
        databaseId: dbId,
        autocompleteEnabled,
      }),
    [theme, dbId, autocompleteEnabled],
  );

  const handleToggleAutocomplete = () => {
    setAutocompleteEnabled((prev) => {
      const next = !prev;
      saveAutocomplete(next);
      return next;
    });
  };

  const handleSwitchDb = (nextId: DatabaseId) => {
    setDbId(nextId);
    setQuery('');
    setResult(null);
    setError(null);
  };

  const handleRun = async (customSql?: string) => {
    const toRun = customSql ?? query;
    if (!toRun.trim()) return;
    setRunning(true);
    setError(null);
    try {
      const res = await executeSql(dbId, toRun);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setResult(null);
    } finally {
      setRunning(false);
    }
  };

  const handleReset = async () => {
    setRunning(true);
    setError(null);
    try {
      await resetDatabase(dbId);
      setResult(null);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-5.5rem)] flex-col bg-white md:h-[calc(100vh-3.25rem)] md:flex-row md:overflow-hidden">
      {/* Mobile DB & Tables Bar */}
      <div className="border-b border-neutral-200 bg-neutral-50 p-3 md:hidden">
        <select
          value={dbId}
          onChange={(e) => handleSwitchDb(e.target.value as DatabaseId)}
          className="mb-2 w-full rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-950 outline-none focus:border-neutral-950"
        >
          {DATABASE_LIST.map((item) => (
            <option key={item.id} value={item.id}>
              {item.id} ({item.shortLabel})
            </option>
          ))}
        </select>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {db.tables.map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => {
                const q = `SELECT * FROM ${t.name} LIMIT 50;`;
                setQuery(q);
                handleRun(q);
              }}
              className="shrink-0 rounded border border-neutral-300 bg-white px-2 py-1 font-mono text-[11px] text-neutral-900 active:bg-neutral-100"
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <aside className="hidden w-60 shrink-0 flex-col border-r border-neutral-200 bg-neutral-50 md:flex">
        <div className="border-b border-neutral-200 p-3">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
            Database
          </div>
          <select
            value={dbId}
            onChange={(e) => handleSwitchDb(e.target.value as DatabaseId)}
            className="w-full rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-950 outline-none focus:border-neutral-950"
          >
            {DATABASE_LIST.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id} ({item.shortLabel})
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
            Tables ({db.tables.length})
          </div>
          <div className="space-y-0.5">
            {db.tables.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => {
                  const q = `SELECT * FROM ${t.name} LIMIT 50;`;
                  setQuery(q);
                  handleRun(q);
                }}
                className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left hover:bg-neutral-200/70"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-neutral-900">
                  <Table2 className="h-3.5 w-3.5 text-neutral-500" />
                  {t.name}
                </span>
                <span className="font-mono text-[10px] text-neutral-500">{t.columns.length}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="rounded border border-neutral-300 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-neutral-950">
              {db.id}
            </span>
            <span className="text-xs text-neutral-600">SQL Sandbox</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleAutocomplete}
              className={`rounded border px-2.5 py-1.5 text-[11px] font-medium transition ${
                autocompleteEnabled
                  ? 'border-neutral-950 bg-neutral-950 text-white hover:bg-neutral-800'
                  : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
              title="Toggle Tab autocomplete for SQL keywords and schema names"
            >
              Autocomplete: {autocompleteEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-100 disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset DB
            </button>
            <button
              type="button"
              onClick={() => handleRun()}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded bg-neutral-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
            >
              {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
              Run SQL
            </button>
          </div>
        </div>

        <div className="h-[260px] min-h-0 overflow-hidden border-b border-neutral-200 md:h-[45%] md:min-h-[220px]">
          <CodeMirror
            value={query}
            height="100%"
            className="h-full"
            placeholder="Write your SQL query here..."
            extensions={editorExtensions}
            onChange={(val) => setQuery(val)}
            basicSetup={{
              lineNumbers: true,
              highlightActiveLine: true,
              bracketMatching: true,
              autocompletion: false,
              indentOnInput: true,
              tabSize: 4,
            }}
          />
        </div>

        <div className="min-h-[220px] flex-1 overflow-auto p-4">
          {error ? (
            <div className="rounded border border-neutral-950 bg-neutral-50 p-4 font-mono text-xs text-neutral-950">
              {error}
            </div>
          ) : result ? (
            <div className="space-y-2">
              <div className="text-xs text-neutral-500">
                Executed in <strong className="text-neutral-950">{result.runtimeMs} ms</strong>
              </div>
              <DataTable columns={result.columns} rows={result.rows} maxHeight="100%" />
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-neutral-500">
              Write a PostgreSQL query above or click any table on the left.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
