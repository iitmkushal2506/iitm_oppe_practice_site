import { useState } from 'react';
import { X, Loader2, RefreshCw } from 'lucide-react';
import { DATABASE_LIST, DATABASES } from '../data/databases';
import { getTablePreview, resetDatabase } from '../lib/pgEngine';
import type { DatabaseId, SqlQueryResult } from '../types';
import { DataTable } from './DataTable';
import { SchemaDiagram } from './SchemaDiagram';
import { TableSchemaCard } from './TableSchemaCard';

export function SchemaExplorerView() {
  const [selectedDb, setSelectedDb] = useState<DatabaseId>('flisdb');
  const [viewMode, setViewMode] = useState<'diagram' | 'cards'>('diagram');
  const [previewTable, setPreviewTable] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<SqlQueryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const db = DATABASES[selectedDb];

  const handlePreview = async (tableName: string) => {
    setPreviewTable(tableName);
    setLoading(true);
    setError(null);
    try {
      const res = await getTablePreview(selectedDb, tableName, 100);
      setPreviewData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    await resetDatabase(selectedDb);
    if (previewTable) {
      await handlePreview(previewTable);
    } else {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-neutral-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-neutral-950">Database Schemas</h1>
          <p className="mt-1 text-xs text-neutral-600">
            Interactive ER diagrams with foreign-key arrows. Click <strong>Rows</strong> on any
            table to preview its data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DATABASE_LIST.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedDb(item.id);
                setPreviewTable(null);
                setPreviewData(null);
              }}
              className={`rounded border px-3 py-1.5 text-xs font-medium transition ${
                selectedDb === item.id
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {item.shortLabel}
            </button>
          ))}

          <div className="flex overflow-hidden rounded border border-neutral-300">
            <button
              type="button"
              onClick={() => setViewMode('diagram')}
              className={`px-2.5 py-1.5 text-xs font-medium ${
                viewMode === 'diagram'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              ER Diagram
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1.5 text-xs font-medium ${
                viewMode === 'cards'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              Cards
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
            title="Reset database"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset DB
          </button>
        </div>
      </div>

      {previewTable && (
        <div className="mb-6 rounded border border-neutral-950 bg-neutral-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="rounded bg-neutral-950 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                {db.id}.{previewTable}
              </span>
              {previewData && (
                <span className="text-[11px] text-neutral-500">{previewData.runtimeMs} ms</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setPreviewTable(null)}
              className="rounded p-1 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-950"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-neutral-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading rows...
            </div>
          ) : error ? (
            <div className="rounded border border-neutral-950 bg-white p-3 font-mono text-xs text-neutral-950">
              {error}
            </div>
          ) : previewData ? (
            <DataTable columns={previewData.columns} rows={previewData.rows} maxHeight="320px" />
          ) : null}
        </div>
      )}

      {viewMode === 'diagram' ? (
        <SchemaDiagram databaseId={selectedDb} onPreview={handlePreview} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {db.tables.map((table) => (
            <TableSchemaCard key={table.name} table={table} onPreview={handlePreview} />
          ))}
        </div>
      )}
    </div>
  );
}
