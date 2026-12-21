import { useMemo, useState } from 'react';
import { Search, Check, Shuffle, Timer, RotateCcw } from 'lucide-react';
import { DATABASE_LIST, DATABASES } from '../data/databases';
import type { AttemptRecord, DatabaseId, Difficulty, Question, QuestionType } from '../types';

interface CatalogViewProps {
  questions: Question[];
  attempts: Record<string, AttemptRecord[]>;
  onSelectQuestion: (questionId: string) => void;
  onStartMock: () => void;
  onClearAllProgress: () => void;
}

export function CatalogView({
  questions,
  attempts,
  onSelectQuestion,
  onStartMock,
  onClearAllProgress,
}: CatalogViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [dbFilter, setDbFilter] = useState<'all' | DatabaseId>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | Difficulty>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'solved' | 'unsolved'>('all');

  const solvedSet = useMemo(() => {
    const s = new Set<string>();
    for (const q of questions) {
      if ((attempts[q.id] ?? []).some((a) => a.passed)) s.add(q.id);
    }
    return s;
  }, [questions, attempts]);

  const totalAttempts = useMemo(
    () => Object.values(attempts).reduce((acc, list) => acc + list.length, 0),
    [attempts],
  );

  const sqlCount = useMemo(() => questions.filter((q) => q.type === 'sql').length, [questions]);
  const pyCount = useMemo(() => questions.filter((q) => q.type === 'python').length, [questions]);

  const filtered = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (dbFilter !== 'all' && q.database !== dbFilter) return false;
      if (diffFilter !== 'all' && q.difficulty !== diffFilter) return false;
      if (statusFilter === 'solved' && !solvedSet.has(q.id)) return false;
      if (statusFilter === 'unsolved' && solvedSet.has(q.id)) return false;
      if (qLower) {
        const hay = `${q.code} ${q.title} ${q.prompt} ${q.database}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [questions, search, typeFilter, dbFilter, diffFilter, statusFilter, solvedSet]);

  const handleRandomUnsolved = () => {
    const unsolved = questions.filter((q) => !solvedSet.has(q.id));
    const pool = unsolved.length > 0 ? unsolved : questions;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) onSelectQuestion(pick.id);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Simple Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
            SQL &amp; Python-PostgreSQL Practice
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            {questions.length} questions ({sqlCount} SQL, {pyCount} Python-PG) across 4 PostgreSQL
            databases. Unlimited attempts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRandomUnsolved}
            className="inline-flex items-center gap-1.5 rounded bg-neutral-950 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Random Question
          </button>
          <button
            type="button"
            onClick={onStartMock}
            className="inline-flex items-center gap-1.5 rounded border border-neutral-950 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-neutral-100"
          >
            <Timer className="h-3.5 w-3.5" />
            Mock Exam
          </button>
        </div>
      </div>

      {/* Simple Database Filter Row */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setDbFilter('all')}
          className={`rounded border px-3 py-1.5 text-xs font-medium transition ${
            dbFilter === 'all'
              ? 'border-neutral-950 bg-neutral-950 text-white'
              : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
          }`}
        >
          All Databases ({questions.length})
        </button>
        {DATABASE_LIST.map((db) => {
          const dbQs = questions.filter((q) => q.database === db.id);
          const dbSolved = dbQs.filter((q) => solvedSet.has(q.id)).length;
          const active = dbFilter === db.id;

          return (
            <button
              key={db.id}
              type="button"
              onClick={() => setDbFilter(active ? 'all' : db.id)}
              className={`rounded border px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {db.shortLabel}{' '}
              <span className={`ml-1 font-mono text-[11px] ${active ? 'text-neutral-300' : 'text-neutral-500'}`}>
                {dbSolved}/{dbQs.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar */}
      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions..."
              className="w-full rounded border border-neutral-300 bg-white py-1.5 pl-8 pr-3 text-xs text-neutral-950 outline-none focus:border-neutral-950"
            />
          </div>

          <div className="flex overflow-hidden rounded border border-neutral-300">
            {(['all', 'sql', 'python'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1.5 text-xs font-medium transition ${
                  typeFilter === t
                    ? 'bg-neutral-950 text-white'
                    : 'bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {t === 'all' ? 'All' : t === 'sql' ? 'SQL' : 'Python-PG'}
              </button>
            ))}
          </div>

          <select
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value as 'all' | Difficulty)}
            className="rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-800 outline-none focus:border-neutral-950"
          >
            <option value="all">All Levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'solved' | 'unsolved')}
            className="rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-800 outline-none focus:border-neutral-950"
          >
            <option value="all">All Status</option>
            <option value="solved">Solved</option>
            <option value="unsolved">Unsolved</option>
          </select>
        </div>

        <div className="flex items-center gap-3 text-xs text-neutral-600">
          <span>
            {filtered.length} shown · {totalAttempts} attempts
          </span>
          {totalAttempts > 0 && (
            <button
              type="button"
              onClick={() => {
                if (confirm('Clear all saved attempt history and reset solved status?')) {
                  onClearAllProgress();
                }
              }}
              className="inline-flex items-center gap-1 rounded border border-neutral-300 px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Progress
            </button>
          )}
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="space-y-2 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded border border-neutral-300 bg-white px-4 py-10 text-center text-xs text-neutral-500">
            No questions match your filters.
          </div>
        ) : (
          filtered.map((q) => {
            const qAttempts = attempts[q.id] ?? [];
            const solved = solvedSet.has(q.id);
            const db = DATABASES[q.database];

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onSelectQuestion(q.id)}
                className="flex w-full items-start gap-3 rounded border border-neutral-300 bg-white p-3.5 text-left transition active:bg-neutral-50"
              >
                <div className="mt-0.5 shrink-0">
                  {solved ? (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-neutral-950 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  ) : (
                    <span className="inline-block h-4 w-4 rounded-full border border-neutral-300" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px]">
                    <span className="font-bold text-neutral-950">{q.code}</span>
                    <span className="text-neutral-400">·</span>
                    <span className="rounded border border-neutral-300 bg-neutral-100 px-1.5 py-0.5 text-neutral-900">
                      {db.shortLabel}
                    </span>
                    <span className="text-neutral-600">
                      {q.type === 'sql' ? 'SQL' : 'Python-PG'}
                    </span>
                    <span className="text-neutral-400">·</span>
                    <span className="text-neutral-600">{q.difficulty}</span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-neutral-900">{q.title}</div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-neutral-500">
                    <span>{qAttempts.length} attempt{qAttempts.length === 1 ? '' : 's'}</span>
                    <span className="font-semibold text-neutral-950 underline underline-offset-2">
                      {solved ? 'Retry' : 'Practice'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Desktop Question Table */}
      <div className="hidden overflow-hidden rounded border border-neutral-300 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-neutral-300 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
              <tr>
                <th className="w-12 px-3 py-2.5 text-center">Done</th>
                <th className="w-24 px-3 py-2.5">ID</th>
                <th className="px-3 py-2.5">Question</th>
                <th className="w-28 px-3 py-2.5">Type</th>
                <th className="w-28 px-3 py-2.5">Database</th>
                <th className="w-24 px-3 py-2.5">Level</th>
                <th className="w-20 px-3 py-2.5 text-center">Tries</th>
                <th className="w-24 px-4 py-2.5 text-right">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-xs text-neutral-500">
                    No questions match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((q) => {
                  const qAttempts = attempts[q.id] ?? [];
                  const solved = solvedSet.has(q.id);
                  const db = DATABASES[q.database];

                  return (
                    <tr
                      key={q.id}
                      onClick={() => onSelectQuestion(q.id)}
                      className="cursor-pointer transition hover:bg-neutral-50"
                    >
                      <td className="px-3 py-3 text-center">
                        {solved ? (
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-neutral-950 text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        ) : (
                          <span className="inline-block h-4 w-4 rounded-full border border-neutral-300" />
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-xs font-semibold text-neutral-950">
                        {q.code}
                      </td>
                      <td className="px-3 py-3 font-medium text-neutral-900">
                        {q.title}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-neutral-700">
                        {q.type === 'sql' ? 'SQL' : 'Python-PG'}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <span className="rounded border border-neutral-300 bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-900">
                          {db.shortLabel}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-neutral-600">
                        {q.difficulty}
                      </td>
                      <td className="px-3 py-3 text-center font-mono text-xs text-neutral-600">
                        {qAttempts.length}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <span className="text-xs font-semibold text-neutral-950 underline underline-offset-4">
                          {solved ? 'Retry' : 'Practice'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
