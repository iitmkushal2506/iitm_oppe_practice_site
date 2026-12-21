import { useMemo, useState } from 'react';
import { Check, Play, RotateCcw, ArrowRight } from 'lucide-react';
import { DATABASES } from '../data/databases';
import type { AttemptRecord, Question } from '../types';

export interface MockSession {
  questionIds: string[];
  startedAt: number;
  durationSec: number;
  ended: boolean;
}

interface MockExamViewProps {
  questions: Question[];
  attempts: Record<string, AttemptRecord[]>;
  session: MockSession | null;
  timeLeft: number | null;
  onStartSession: (sqlCount: number, pyCount: number, durationMin: number) => void;
  onEndSession: () => void;
  onClearSession: () => void;
  onOpenQuestion: (questionId: string) => void;
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function MockExamView({
  questions,
  attempts,
  session,
  timeLeft,
  onStartSession,
  onEndSession,
  onClearSession,
  onOpenQuestion,
}: MockExamViewProps) {
  const [sqlCount, setSqlCount] = useState(4);
  const [pyCount, setPyCount] = useState(2);
  const [durationMin, setDurationMin] = useState(60);

  const sessionQuestions = useMemo(() => {
    if (!session) return [];
    const map = new Map(questions.map((q) => [q.id, q]));
    return session.questionIds.map((id) => map.get(id)).filter((q): q is Question => Boolean(q));
  }, [session, questions]);

  const solvedDuringSession = useMemo(() => {
    if (!session) return new Set<string>();
    const s = new Set<string>();
    for (const qId of session.questionIds) {
      const list = attempts[qId] ?? [];
      if (list.some((a) => a.passed && a.timestamp >= session.startedAt)) {
        s.add(qId);
      }
    }
    return s;
  }, [session, attempts]);

  if (!session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded border border-neutral-300 bg-white p-8">
          <h1 className="text-xl font-bold text-neutral-950">Mock OPPE Exam</h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            Practice a timed random set of SQL and Python-PostgreSQL questions.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="text-xs font-semibold text-neutral-700">SQL Questions</span>
              <input
                type="number"
                min={0}
                max={10}
                value={sqlCount}
                onChange={(e) => setSqlCount(Math.max(0, Math.min(10, Number(e.target.value))))}
                className="mt-1.5 w-full rounded border border-neutral-300 bg-white px-3 py-2 font-mono text-sm text-neutral-950 outline-none focus:border-neutral-950"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-neutral-700">Python-PG</span>
              <input
                type="number"
                min={0}
                max={8}
                value={pyCount}
                onChange={(e) => setPyCount(Math.max(0, Math.min(8, Number(e.target.value))))}
                className="mt-1.5 w-full rounded border border-neutral-300 bg-white px-3 py-2 font-mono text-sm text-neutral-950 outline-none focus:border-neutral-950"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-neutral-700">Minutes</span>
              <input
                type="number"
                min={5}
                max={180}
                value={durationMin}
                onChange={(e) => setDurationMin(Math.max(5, Math.min(180, Number(e.target.value))))}
                className="mt-1.5 w-full rounded border border-neutral-300 bg-white px-3 py-2 font-mono text-sm text-neutral-950 outline-none focus:border-neutral-950"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={sqlCount + pyCount === 0}
            onClick={() => onStartSession(sqlCount, pyCount, durationMin)}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            Start Exam ({sqlCount + pyCount} questions · {durationMin} min)
          </button>
        </div>
      </div>
    );
  }

  const scorePct =
    sessionQuestions.length > 0
      ? Math.round((solvedDuringSession.size / sessionQuestions.length) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex flex-col justify-between gap-4 rounded border border-neutral-300 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-lg font-bold text-neutral-950">
            {session.ended ? 'Mock Exam Summary' : 'Mock Exam In Progress'}
          </h1>
          <p className="mt-1 text-xs text-neutral-600">
            Solved <strong>{solvedDuringSession.size}</strong> of{' '}
            <strong>{sessionQuestions.length}</strong> ({scorePct}%)
          </p>
        </div>

        <div className="flex items-center gap-3">
          {!session.ended && timeLeft !== null && (
            <div className="rounded border border-neutral-950 px-3.5 py-1.5 font-mono text-base font-bold text-neutral-950">
              {formatTime(timeLeft)}
            </div>
          )}
          {!session.ended ? (
            <button
              type="button"
              onClick={onEndSession}
              className="rounded border border-neutral-950 bg-white px-3 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-100"
            >
              Finish Exam
            </button>
          ) : (
            <button
              type="button"
              onClick={onClearSession}
              className="inline-flex items-center gap-1.5 rounded bg-neutral-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New Exam
            </button>
          )}
        </div>
      </div>

      <div className="divide-y divide-neutral-200 overflow-hidden rounded border border-neutral-300 bg-white">
        {sessionQuestions.map((q, idx) => {
          const solved = solvedDuringSession.has(q.id);
          const db = DATABASES[q.database];

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onOpenQuestion(q.id)}
              className="flex w-full items-center justify-between p-4 text-left transition hover:bg-neutral-50"
            >
              <div className="flex items-center gap-3">
                {solved ? (
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                ) : (
                  <span className="h-5 w-5 shrink-0 rounded-full border border-neutral-300" />
                )}
                <div>
                  <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-500">
                    <span className="font-bold text-neutral-950">
                      Q{idx + 1} · {q.code}
                    </span>
                    <span>·</span>
                    <span>{db.shortLabel}</span>
                    <span>·</span>
                    <span>{q.type === 'sql' ? 'SQL' : 'Python-PG'}</span>
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-neutral-900">{q.title}</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-950">
                {solved ? 'Review' : 'Open'}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
