import { KeyRound, Link2, Eye } from 'lucide-react';
import type { TableSchema } from '../types';

interface TableSchemaCardProps {
  table: TableSchema;
  compact?: boolean;
  onPreview?: (tableName: string) => void;
}

export function TableSchemaCard({ table, compact = false, onPreview }: TableSchemaCardProps) {
  return (
    <div className="overflow-hidden rounded border border-neutral-300 bg-white">
      <div className="flex items-center justify-between bg-neutral-950 px-3 py-1.5 text-white">
        <span className={`font-mono font-semibold tracking-tight ${compact ? 'text-xs' : 'text-[13px]'}`}>
          {table.name}
        </span>
        {onPreview && (
          <button
            type="button"
            onClick={() => onPreview(table.name)}
            className="inline-flex items-center gap-1 rounded border border-white/30 px-1.5 py-0.5 text-[10px] font-medium text-white transition hover:bg-white hover:text-neutral-950"
            title={`Preview rows in ${table.name}`}
          >
            <Eye className="h-3 w-3" />
            Rows
          </button>
        )}
      </div>
      <div className="divide-y divide-neutral-200">
        {table.columns.map((col) => (
          <div
            key={col.name}
            className={`flex items-center justify-between gap-3 px-3 ${compact ? 'py-1 text-[11px]' : 'py-1.5 text-xs'}`}
          >
            <div className="flex min-w-0 items-center gap-1.5">
              {col.pk ? (
                <KeyRound className="h-3 w-3 shrink-0 text-neutral-950" />
              ) : col.fk ? (
                <Link2 className="h-3 w-3 shrink-0 text-neutral-500" />
              ) : (
                <span className="h-3 w-3 shrink-0" />
              )}
              <span
                className={`truncate font-mono ${
                  col.pk ? 'font-bold text-neutral-950' : 'text-neutral-800'
                }`}
              >
                {col.name}
              </span>
              {col.fk && (
                <span
                  className="hidden shrink-0 rounded border border-neutral-200 bg-neutral-100 px-1 py-0.5 font-mono text-[9px] text-neutral-600 sm:inline"
                  title={`References ${col.fk.table}.${col.fk.column}`}
                >
                  → {col.fk.table}
                </span>
              )}
            </div>
            <span className="shrink-0 font-mono text-[10px] text-neutral-500">
              {col.type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
