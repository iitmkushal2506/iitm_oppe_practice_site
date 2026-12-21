import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface DataTableProps {
  columns: string[];
  rows: (string | number | boolean | null)[][];
  maxHeight?: string;
  emptyText?: string;
  compact?: boolean;
  highlightVariant?: 'default' | 'missing' | 'extra';
}

export function DataTable({
  columns,
  rows,
  maxHeight = '320px',
  emptyText = 'Query returned 0 rows.',
  compact = false,
  highlightVariant = 'default',
}: DataTableProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyCsv = () => {
    const escape = (v: string | number | boolean | null) => {
      if (v === null || v === undefined) return '';
      const s = String(v);
      return s.includes(',') || s.includes('"') || s.includes('\n')
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };
    const csv = [columns.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    navigator.clipboard.writeText(csv).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  if (columns.length === 0) {
    return (
      <div className="rounded border border-dashed border-neutral-300 px-4 py-6 text-center text-xs text-neutral-600">
        Statement executed successfully (no result set).
      </div>
    );
  }

  const rowBg =
    highlightVariant === 'missing'
      ? 'bg-neutral-100 hover:bg-neutral-200/60'
      : highlightVariant === 'extra'
        ? 'bg-neutral-50 hover:bg-neutral-100'
        : 'hover:bg-neutral-50';

  return (
    <div className="overflow-hidden rounded border border-neutral-300 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[11px] text-neutral-600">
        <span>
          <strong className="font-semibold text-neutral-950">{rows.length}</strong> row
          {rows.length === 1 ? '' : 's'} · {columns.length} col{columns.length === 1 ? '' : 's'}
        </span>
        {rows.length > 0 && (
          <button
            type="button"
            onClick={handleCopyCsv}
            className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-700 transition hover:bg-neutral-950 hover:text-white"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Copied' : 'CSV'}
          </button>
        )}
      </div>

      <div className="overflow-auto" style={{ maxHeight }}>
        <table className="w-full border-collapse text-left font-mono text-xs">
          <thead className="sticky top-0 z-10 bg-neutral-100 text-neutral-950">
            <tr>
              <th className="w-10 border-b border-r border-neutral-200 px-2 py-1.5 text-center text-[10px] font-medium text-neutral-500">
                #
              </th>
              {columns.map((col, idx) => (
                <th
                  key={`${col}-${idx}`}
                  className={`whitespace-nowrap border-b border-r border-neutral-200 font-semibold last:border-r-0 ${
                    compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2'
                  }`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="px-4 py-6 text-center font-sans text-xs text-neutral-500"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              rows.map((row, rIdx) => (
                <tr key={rIdx} className={`transition-colors ${rowBg}`}>
                  <td className="border-r border-neutral-200 px-2 py-1.5 text-center text-[10px] text-neutral-400">
                    {rIdx + 1}
                  </td>
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`whitespace-nowrap border-r border-neutral-200 last:border-r-0 ${
                        compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5'
                      }`}
                    >
                      {cell === null || cell === undefined ? (
                        <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] italic text-neutral-500">
                          NULL
                        </span>
                      ) : (
                        <span className="text-neutral-900">{String(cell)}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
