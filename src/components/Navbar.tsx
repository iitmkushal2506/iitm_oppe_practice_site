import { Timer, Moon, Sun } from 'lucide-react';
import type { AppView } from '../types';

interface NavbarProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
  solvedCount: number;
  totalCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  mockTimeLeft?: number | null;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'catalog', label: 'Questions' },
  { id: 'practice', label: 'Practice' },
  { id: 'sandbox', label: 'Sandbox' },
  { id: 'schema', label: 'Schemas' },
  { id: 'mock', label: 'Mock Exam' },
];

function formatTimer(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function Navbar({
  view,
  onNavigate,
  solvedCount,
  totalCount,
  theme,
  onToggleTheme,
  mockTimeLeft,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-neutral-200 bg-white">
      <div className="flex h-13 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="text-sm font-bold tracking-tight text-neutral-950"
          >
            OPPE Lab
          </button>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-neutral-950 text-white'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {mockTimeLeft !== null && mockTimeLeft !== undefined && (
            <button
              type="button"
              onClick={() => onNavigate('mock')}
              className="inline-flex items-center gap-1 rounded border border-neutral-950 bg-neutral-950 px-2 py-1 font-mono text-[11px] font-semibold text-white sm:px-2.5 sm:text-xs"
            >
              <Timer className="h-3 w-3" />
              {formatTimer(mockTimeLeft)}
            </button>
          )}

          <div className="flex items-center gap-1.5 font-mono text-xs text-neutral-700">
            <span className="font-semibold text-neutral-950">
              {solvedCount}/{totalCount}
            </span>
            <span className="hidden text-neutral-400 sm:inline">solved</span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-neutral-300 bg-white text-neutral-950 transition hover:bg-neutral-100"
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Mobile scrollable nav bar */}
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-neutral-200 px-3 py-1.5 md:hidden">
        {NAV_ITEMS.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`shrink-0 whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
