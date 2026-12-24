import { useEffect, useMemo, useState } from 'react';
import { CatalogView } from './components/CatalogView';
import { MockExamView, type MockSession } from './components/MockExamView';
import { Navbar } from './components/Navbar';
import { PracticeView } from './components/PracticeView';
import { SandboxView } from './components/SandboxView';
import { SchemaExplorerView } from './components/SchemaExplorerView';
import { ALL_QUESTIONS, PYTHON_QUESTIONS, SQL_QUESTIONS } from './data/questions';
import {
  clearAllAttempts,
  clearQuestionAttempts,
  loadAttempts,
  loadDrafts,
  loadTheme,
  saveAttempt,
  saveTheme,
} from './lib/storage';
import type { AppView, AttemptRecord } from './types';

function shufflePick<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export function App() {
  const [view, setView] = useState<AppView>('catalog');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(ALL_QUESTIONS[0].id);
  const [attempts, setAttempts] = useState<Record<string, AttemptRecord[]>>(() => loadAttempts());
  const [drafts, setDrafts] = useState<Record<string, string>>(() => loadDrafts());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    saveTheme(theme);
  }, [theme]);

  const [mockSession, setMockSession] = useState<MockSession | null>(null);
  const [mockTimeLeft, setMockTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!mockSession || mockSession.ended) {
      setMockTimeLeft(null);
      return;
    }

    const tick = () => {
      const elapsed = Math.floor((Date.now() - mockSession.startedAt) / 1000);
      const remaining = Math.max(0, mockSession.durationSec - elapsed);
      setMockTimeLeft(remaining);
      if (remaining === 0) {
        setMockSession((prev) => (prev ? { ...prev, ended: true } : null));
      }
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [mockSession]);

  const solvedCount = useMemo(
    () => ALL_QUESTIONS.filter((q) => (attempts[q.id] ?? []).some((a) => a.passed)).length,
    [attempts],
  );

  const currentQuestion = useMemo(
    () => ALL_QUESTIONS.find((q) => q.id === selectedQuestionId) ?? ALL_QUESTIONS[0],
    [selectedQuestionId],
  );

  const handleSelectQuestion = (id: string) => {
    setSelectedQuestionId(id);
    setView('practice');
  };

  const handleRecordAttempt = (attempt: AttemptRecord) => {
    setAttempts(saveAttempt(attempt));
  };

  const handleClearAllProgress = () => {
    setAttempts(clearAllAttempts());
  };

  const handleClearQuestionHistory = (questionId: string) => {
    setAttempts(clearQuestionAttempts(questionId));
  };

  const handleDraftChange = (questionId: string, code: string) => {
    setDrafts((prev) => ({ ...prev, [questionId]: code }));
  };

  const handleStartMock = (sqlCount: number, pyCount: number, durationMin: number) => {
    const picked = [
      ...shufflePick(SQL_QUESTIONS, sqlCount),
      ...shufflePick(PYTHON_QUESTIONS, pyCount),
    ];
    setMockSession({
      questionIds: picked.map((q) => q.id),
      startedAt: Date.now(),
      durationSec: durationMin * 60,
      ended: false,
    });
  };

  return (
    <div className="min-h-screen bg-white text-neutral-950">
      <Navbar
        view={view}
        onNavigate={setView}
        solvedCount={solvedCount}
        totalCount={ALL_QUESTIONS.length}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        mockTimeLeft={mockTimeLeft}
      />

      {view === 'catalog' && (
        <CatalogView
          questions={ALL_QUESTIONS}
          attempts={attempts}
          onSelectQuestion={handleSelectQuestion}
          onStartMock={() => setView('mock')}
          onClearAllProgress={handleClearAllProgress}
        />
      )}

      {view === 'practice' && (
        <PracticeView
          questions={ALL_QUESTIONS}
          currentQuestion={currentQuestion}
          drafts={drafts}
          attempts={attempts}
          theme={theme}
          onSelectQuestion={handleSelectQuestion}
          onRecordAttempt={handleRecordAttempt}
          onClearQuestionHistory={handleClearQuestionHistory}
          onDraftChange={handleDraftChange}
        />
      )}

      {view === 'sandbox' && <SandboxView theme={theme} />}

      {view === 'schema' && <SchemaExplorerView />}

      {view === 'mock' && (
        <MockExamView
          questions={ALL_QUESTIONS}
          attempts={attempts}
          session={mockSession}
          timeLeft={mockTimeLeft}
          onStartSession={handleStartMock}
          onEndSession={() =>
            setMockSession((prev) => (prev ? { ...prev, ended: true } : null))
          }
          onClearSession={() => setMockSession(null)}
          onOpenQuestion={handleSelectQuestion}
        />
      )}
    </div>
  );
}

export default App;
