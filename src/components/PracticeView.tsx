import { useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import {
  Play,
  Send,
  RotateCcw,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Check,
  X,
  Loader2,
  Eye,
  EyeOff,
  PanelLeftClose,
  PanelLeftOpen,
  Trash2,
} from 'lucide-react';
import { DATABASES } from '../data/databases';
import { buildEditorExtensions } from '../lib/editorConfig';
import {
  evaluateSqlQuestion,
  executeSql,
  getTablePreview,
  resetDatabase,
} from '../lib/pgEngine';
import {
  evaluatePythonQuestion,
  onPythonStatus,
  runPythonCustom,
} from '../lib/pythonEngine';
import { loadAutocomplete, saveAutocomplete, saveDraft } from '../lib/storage';
import type {
  AttemptRecord,
  PythonEvalResult,
  Question,
  SqlEvalResult,
  SqlQueryResult,
} from '../types';
import { DataTable } from './DataTable';
import { MarkdownLite } from './MarkdownLite';
import { SchemaDiagram } from './SchemaDiagram';

interface PracticeViewProps {
  questions: Question[];
  currentQuestion: Question;
  drafts: Record<string, string>;
  attempts: Record<string, AttemptRecord[]>;
  theme: 'light' | 'dark';
  onSelectQuestion: (id: string) => void;
  onRecordAttempt: (attempt: AttemptRecord) => void;
  onClearQuestionHistory: (questionId: string) => void;
  onDraftChange: (questionId: string, code: string) => void;
}

type LeftTab = 'question' | 'tests' | 'solution' | 'attempts';

export function PracticeView({
  questions,
  currentQuestion,
  drafts,
  attempts,
  theme,
  onSelectQuestion,
  onRecordAttempt,
  onClearQuestionHistory,
  onDraftChange,
}: PracticeViewProps) {
  const [leftTab, setLeftTab] = useState<LeftTab>('question');
  const [showSidebar, setShowSidebar] = useState(false);
  const [sidebarFilter, setSidebarFilter] = useState('');
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [autocompleteEnabled, setAutocompleteEnabled] = useState<boolean>(() => loadAutocomplete());

  // Completely blank editor by default so the user practices every word themselves
  const [code, setCode] = useState(() => drafts[currentQuestion.id] ?? '');
  const [running, setRunning] = useState(false);
  const [pythonStatusMsg, setPythonStatusMsg] = useState<string | null>(null);

  // SQL states
  const [sqlRunResult, setSqlRunResult] = useState<SqlQueryResult | null>(null);
  const [sqlRunError, setSqlRunError] = useState<string | null>(null);
  const [sqlEval, setSqlEval] = useState<SqlEvalResult | null>(null);

  // Python states
  const [customInput, setCustomInput] = useState(
    () => currentQuestion.testCases?.[0]?.inputContent ?? '',
  );
  const [pyCustomOut, setPyCustomOut] = useState<{
    stdout: string;
    stderr: string;
    hasError: boolean;
    runtimeMs: number;
  } | null>(null);
  const [pyEval, setPyEval] = useState<PythonEvalResult | null>(null);

  // Schema preview modal
  const [previewTable, setPreviewTable] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<SqlQueryResult | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [showFullEr, setShowFullEr] = useState(false);

  const db = DATABASES[currentQuestion.database];
  const qAttempts = attempts[currentQuestion.id] ?? [];
  const isSolved = qAttempts.some((a) => a.passed);

  useEffect(() => {
    const unsub = onPythonStatus((msg) => setPythonStatusMsg(msg));
    return unsub;
  }, []);

  // Reset local editor/output states when switching questions
  useEffect(() => {
    setCode(drafts[currentQuestion.id] ?? '');
    setLeftTab('question');
    setSolutionRevealed(false);
    setSqlRunResult(null);
    setSqlRunError(null);
    setSqlEval(null);
    setPyCustomOut(null);
    setPyEval(null);
    setPreviewTable(null);
    setPreviewData(null);
    setCustomInput(currentQuestion.testCases?.[0]?.inputContent ?? '');
  }, [currentQuestion.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCodeChange = (next: string) => {
    setCode(next);
    onDraftChange(currentQuestion.id, next);
    saveDraft(currentQuestion.id, next);
  };

  const currentIdx = useMemo(
    () => questions.findIndex((q) => q.id === currentQuestion.id),
    [questions, currentQuestion.id],
  );

  const relevantTableNames = useMemo(
    () => currentQuestion.relevantTables,
    [currentQuestion.relevantTables],
  );

  const editorExtensions = useMemo(
    () =>
      buildEditorExtensions({
        language: currentQuestion.type,
        theme,
        databaseId: currentQuestion.database,
        autocompleteEnabled,
      }),
    [currentQuestion.type, currentQuestion.database, theme, autocompleteEnabled],
  );

  const solutionExtensions = useMemo(
    () =>
      buildEditorExtensions({
        language: currentQuestion.type,
        theme,
        databaseId: currentQuestion.database,
        autocompleteEnabled: false,
        readOnly: true,
      }),
    [currentQuestion.type, currentQuestion.database, theme],
  );

  const handleToggleAutocomplete = () => {
    setAutocompleteEnabled((prev) => {
      const next = !prev;
      saveAutocomplete(next);
      return next;
    });
  };

  const filteredSidebar = useMemo(() => {
    const f = sidebarFilter.trim().toLowerCase();
    if (!f) return questions;
    return questions.filter(
      (q) =>
        q.code.toLowerCase().includes(f) ||
        q.title.toLowerCase().includes(f) ||
        q.database.toLowerCase().includes(f) ||
        q.type.toLowerCase().includes(f),
    );
  }, [questions, sidebarFilter]);

  const handleRun = async () => {
    if (!code.trim()) return;
    setRunning(true);
    try {
      if (currentQuestion.type === 'sql') {
        setSqlEval(null);
        setSqlRunError(null);
        try {
          const res = await executeSql(currentQuestion.database, code);
          setSqlRunResult(res);
        } catch (err) {
          setSqlRunResult(null);
          setSqlRunError(err instanceof Error ? err.message : String(err));
        }
      } else {
        setPyEval(null);
        const out = await runPythonCustom(currentQuestion, code, customInput);
        setPyCustomOut(out);
      }
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setRunning(true);
    try {
      if (currentQuestion.type === 'sql') {
        setSqlRunError(null);
        const res = await evaluateSqlQuestion(currentQuestion, code);
        setSqlEval(res);
        if (res.userResult) setSqlRunResult(res.userResult);
        onRecordAttempt({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          questionId: currentQuestion.id,
          timestamp: Date.now(),
          code,
          passed: res.passed,
          runtimeMs: res.runtimeMs,
          summary: res.passed ? 'Accepted' : res.error ? 'SQL Error' : 'Wrong Answer',
        });
      } else {
        const res = await evaluatePythonQuestion(currentQuestion, code);
        setPyEval(res);
        setLeftTab('tests');
        onRecordAttempt({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          questionId: currentQuestion.id,
          timestamp: Date.now(),
          code,
          passed: res.passed,
          runtimeMs: res.runtimeMs,
          summary: res.passed
            ? `Accepted (${res.passedTests}/${res.totalTests})`
            : `${res.passedTests}/${res.totalTests} passed`,
        });
      }
    } finally {
      setRunning(false);
    }
  };

  const handleResetDb = async () => {
    setRunning(true);
    try {
      await resetDatabase(currentQuestion.database);
      setSqlRunError(null);
    } finally {
      setRunning(false);
    }
  };

  const handlePreviewTable = async (tableName: string) => {
    setPreviewTable(tableName);
    setPreviewLoading(true);
    try {
      const res = await getTablePreview(currentQuestion.database, tableName, 50);
      setPreviewData(res);
    } catch {
      setPreviewData(null);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleRandom = () => {
    const pick = questions[Math.floor(Math.random() * questions.length)];
    if (pick) onSelectQuestion(pick.id);
  };

  return (
    <div className="relative flex min-h-[calc(100vh-5.5rem)] flex-col bg-white lg:h-[calc(100vh-3.25rem)] lg:flex-row lg:overflow-hidden">
      {/* Collapsible Question List Drawer (overlay on mobile/tablet, side panel on lg+) */}
      {showSidebar && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setShowSidebar(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] shrink-0 flex-col border-r border-neutral-200 bg-neutral-50 shadow-xl lg:static lg:z-auto lg:w-68 lg:shadow-none">
            <div className="flex items-center gap-2 border-b border-neutral-200 p-2.5">
              <input
                type="text"
                value={sidebarFilter}
                onChange={(e) => setSidebarFilter(e.target.value)}
                placeholder="Search questions..."
                className="w-full rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-950 outline-none focus:border-neutral-950"
              />
              <button
                type="button"
                onClick={() => setShowSidebar(false)}
                className="rounded p-1 text-neutral-600 hover:bg-neutral-200 lg:hidden"
                aria-label="Close question list"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-1.5">
              {filteredSidebar.map((q) => {
                const active = q.id === currentQuestion.id;
                const solved = (attempts[q.id] ?? []).some((a) => a.passed);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      onSelectQuestion(q.id);
                      if (window.innerWidth < 1024) setShowSidebar(false);
                    }}
                    className={`mb-0.5 flex w-full items-center gap-2 rounded px-2.5 py-2 text-left transition ${
                      active
                        ? 'bg-neutral-950 text-white'
                        : 'text-neutral-800 hover:bg-neutral-200/70'
                    }`}
                  >
                    {solved ? (
                      <span
                        className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full ${
                          active ? 'bg-white text-neutral-950' : 'bg-neutral-950 text-white'
                        }`}
                      >
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    ) : (
                      <span
                        className={`h-3.5 w-3.5 shrink-0 rounded-full border ${
                          active ? 'border-neutral-500' : 'border-neutral-300'
                        }`}
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div
                        className={`font-mono text-[10px] font-semibold ${
                          active ? 'text-neutral-300' : 'text-neutral-500'
                        }`}
                      >
                        {q.code} · {DATABASES[q.database].shortLabel}
                      </div>
                      <div className="truncate text-xs font-medium">{q.title}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </>
      )}

      {/* Main Split View */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
        {/* LEFT PANE */}
        <section className="flex min-w-0 flex-col border-b border-neutral-200 bg-white lg:h-full lg:w-[46%] lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-2 py-1.5">
            <div className="flex items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => setShowSidebar((s) => !s)}
                className="mr-1 rounded p-1.5 text-neutral-600 hover:bg-neutral-200"
                title={showSidebar ? 'Hide list' : 'Show list'}
              >
                {showSidebar ? (
                  <PanelLeftClose className="h-3.5 w-3.5" />
                ) : (
                  <PanelLeftOpen className="h-3.5 w-3.5" />
                )}
              </button>

              {(
                [
                  { id: 'question', label: 'Question' },
                  { id: 'tests', label: 'Test Cases' },
                  { id: 'solution', label: 'Solution' },
                  { id: 'attempts', label: `Attempts (${qAttempts.length})` },
                ] as const
              ).map((tab) => {
                const active = leftTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLeftTab(tab.id)}
                    className={`shrink-0 rounded px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? 'bg-neutral-950 text-white'
                        : 'text-neutral-600 hover:bg-neutral-200 hover:text-neutral-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                disabled={currentIdx <= 0}
                onClick={() => onSelectQuestion(questions[currentIdx - 1].id)}
                className="rounded p-1 text-neutral-600 hover:bg-neutral-200 disabled:opacity-30"
                title="Previous"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRandom}
                className="rounded p-1 text-neutral-600 hover:bg-neutral-200"
                title="Random"
              >
                <Shuffle className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={currentIdx >= questions.length - 1}
                onClick={() => onSelectQuestion(questions[currentIdx + 1].id)}
                className="rounded p-1 text-neutral-600 hover:bg-neutral-200 disabled:opacity-30"
                title="Next"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {leftTab === 'question' && (
              <div className="space-y-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono font-bold text-neutral-950">
                      {currentQuestion.code}
                    </span>
                    <span className="rounded border border-neutral-300 bg-neutral-100 px-2 py-0.5 font-mono font-medium text-neutral-900">
                      {db.id}
                    </span>
                    <span className="rounded border border-neutral-300 px-2 py-0.5 text-neutral-700">
                      {currentQuestion.type === 'sql' ? 'SQL' : 'Python + psycopg2'}
                    </span>
                    {isSolved && (
                      <span className="inline-flex items-center gap-1 rounded bg-neutral-950 px-2 py-0.5 font-semibold text-white">
                        <Check className="h-3 w-3" />
                        Solved
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 text-lg font-bold tracking-tight text-neutral-950">
                    {currentQuestion.title}
                  </h2>
                </div>

                {/* Standard OPPE Framing Instructions for Python-PG */}
                {currentQuestion.type === 'python' && (
                  <div className="space-y-2 rounded border border-neutral-300 bg-neutral-50 p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-900">
                      Instructions
                    </div>
                    <p className="text-xs text-neutral-800">
                      Do not hard code the database name in your program, because your program will
                      be run against a different database instance for evaluation.
                    </p>
                    <p className="text-xs text-neutral-600">
                      Use the following connection string variables:
                    </p>
                    <pre className="overflow-x-auto rounded border border-neutral-200 bg-white p-3 font-mono text-[11.5px] leading-relaxed text-neutral-900">
{`database = sys.argv[1]  # database name from command line argument
user = os.environ.get('PGUSER')
password = os.environ.get('PGPASSWORD')
host = os.environ.get('PGHOST')
port = os.environ.get('PGPORT')`}
                    </pre>
                  </div>
                )}

                {/* Inline ER Schema Diagram with FK Arrows */}
                <SchemaDiagram
                  databaseId={currentQuestion.database}
                  visibleTables={relevantTableNames}
                  onPreview={handlePreviewTable}
                  onExpandFull={() => setShowFullEr(true)}
                />

                {/* Problem Statement (no code hints or solution spoilers) */}
                <div className="space-y-3 rounded border border-neutral-200 bg-white p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-900">
                    Problem Statement
                  </div>
                  <MarkdownLite text={currentQuestion.prompt} />

                  {currentQuestion.outputFormat && (
                    <div className="mt-3 rounded border border-neutral-200 bg-neutral-50 px-3 py-2">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                        Output Format
                      </div>
                      <div className="mt-0.5 font-mono text-xs font-bold text-neutral-950">
                        {currentQuestion.outputFormat}
                      </div>
                    </div>
                  )}

                  {currentQuestion.sampleOutput && (
                    <div className="rounded border border-neutral-200 bg-neutral-50 px-3 py-2">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                        Sample Output
                      </div>
                      <pre className="mt-1 font-mono text-xs text-neutral-900">
                        {currentQuestion.sampleOutput}
                      </pre>
                    </div>
                  )}

                  {currentQuestion.extraNote && (
                    <p className="text-xs italic text-neutral-600">
                      {currentQuestion.extraNote}
                    </p>
                  )}
                </div>
              </div>
            )}

            {leftTab === 'tests' && (
              <div className="space-y-4">
                {currentQuestion.type === 'sql' ? (
                  <>
                    <div className="text-sm font-semibold text-neutral-950">SQL Grading</div>
                    <p className="text-xs text-neutral-600">
                      Click <strong>Submit</strong> to check your query against{' '}
                      <strong>{currentQuestion.database}</strong>.
                    </p>
                    {sqlEval ? (
                      <div className="space-y-4">
                        <div
                          className={`rounded border p-4 ${
                            sqlEval.passed
                              ? 'border-neutral-950 bg-neutral-950 text-white'
                              : 'border-neutral-950 bg-white text-neutral-950'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                            {sqlEval.passed ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <X className="h-4 w-4" />
                            )}
                            {sqlEval.passed ? 'Accepted' : 'Not Accepted'}
                            <span className="ml-auto font-mono font-normal opacity-80">
                              {sqlEval.runtimeMs} ms
                            </span>
                          </div>
                          <p className="mt-1 text-xs">{sqlEval.message}</p>
                        </div>

                        {sqlEval.expectedResult && !sqlEval.passed && (
                          <div className="space-y-2">
                            <div className="text-xs font-semibold text-neutral-900">
                              Expected Output ({sqlEval.expectedResult.rowCount} rows)
                            </div>
                            <DataTable
                              columns={sqlEval.expectedResult.columns}
                              rows={sqlEval.expectedResult.rows}
                              maxHeight="220px"
                              compact
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="rounded border border-dashed border-neutral-300 p-8 text-center text-xs text-neutral-500">
                        Submit your query to see test results.
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold text-neutral-950">
                        Test Cases ({currentQuestion.testCases?.length ?? 0})
                      </div>
                      {pyEval && (
                        <span className="rounded border border-neutral-950 px-2 py-0.5 font-mono text-xs font-semibold text-neutral-950">
                          {pyEval.passedTests} / {pyEval.totalTests} passed
                        </span>
                      )}
                    </div>

                    {(currentQuestion.testCases ?? []).map((tc) => {
                      const res = pyEval?.results.find((r) => r.id === tc.id);
                      return (
                        <div
                          key={tc.id}
                          className="rounded border border-neutral-300 bg-neutral-50 p-3.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-950">
                              {res ? (
                                res.passed ? (
                                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-neutral-950 text-white">
                                    <Check className="h-2.5 w-2.5" />
                                  </span>
                                ) : (
                                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-neutral-950 text-neutral-950">
                                    <X className="h-2.5 w-2.5" />
                                  </span>
                                )
                              ) : (
                                <span className="h-3.5 w-3.5 rounded-full border border-neutral-400" />
                              )}
                              {tc.label}
                            </div>
                            {res && (
                              <span className="font-mono text-[10px] text-neutral-500">
                                {res.passed ? 'PASS' : 'FAIL'} · {res.runtimeMs} ms
                              </span>
                            )}
                          </div>

                          {tc.inputContent !== '' && (
                            <div className="mt-2 rounded border border-neutral-200 bg-white px-2.5 py-1.5 font-mono text-[11px]">
                              <span className="text-neutral-500">{tc.inputFilename}: </span>
                              <span className="font-semibold text-neutral-950">{tc.inputContent}</span>
                            </div>
                          )}

                          {res && (
                            <div className="mt-2.5 grid grid-cols-1 gap-2">
                              <div>
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                                  Your Output
                                </div>
                                <pre className="mt-0.5 max-h-36 overflow-auto rounded border border-neutral-200 bg-white p-2 font-mono text-[11px] text-neutral-900">
                                  {res.stdout || (res.stderr ? '(error)' : '(empty)')}
                                </pre>
                              </div>
                              <div>
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                                  Expected Output
                                </div>
                                <pre className="mt-0.5 max-h-36 overflow-auto rounded border border-neutral-200 bg-white p-2 font-mono text-[11px] text-neutral-900">
                                  {res.expectedStdout || '(empty)'}
                                </pre>
                              </div>
                              {res.stderr && (
                                <pre className="overflow-auto rounded border border-neutral-950 bg-white p-2 font-mono text-[11px] text-neutral-950">
                                  {res.stderr}
                                </pre>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {leftTab === 'solution' && (
              <div className="space-y-4">
                {!solutionRevealed ? (
                  <div className="rounded border border-neutral-300 bg-neutral-50 p-6 text-center">
                    <EyeOff className="mx-auto mb-2 h-7 w-7 text-neutral-500" />
                    <h3 className="text-sm font-semibold text-neutral-950">Solution Hidden</h3>
                    <p className="mt-1 text-xs text-neutral-600">
                      Write your own code first. Click below only when you want to view the
                      solution.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSolutionRevealed(true)}
                      className="mt-4 inline-flex items-center gap-1.5 rounded bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Solution
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-neutral-950">
                        Reference Solution
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCodeChange(currentQuestion.referenceSolution)}
                          className="rounded bg-neutral-950 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-neutral-800"
                        >
                          Copy to Editor
                        </button>
                        <button
                          type="button"
                          onClick={() => setSolutionRevealed(false)}
                          className="rounded border border-neutral-300 px-2 py-1 text-[11px] text-neutral-700 hover:bg-neutral-100"
                        >
                          Hide
                        </button>
                      </div>
                    </div>

                    <div className="solution-editor overflow-hidden rounded border border-neutral-300 bg-neutral-50">
                      <CodeMirror
                        value={currentQuestion.referenceSolution}
                        readOnly
                        editable={false}
                        extensions={solutionExtensions}
                        basicSetup={{
                          lineNumbers: false,
                          highlightActiveLine: false,
                          foldGutter: false,
                          bracketMatching: false,
                          autocompletion: false,
                        }}
                      />
                    </div>

                    {currentQuestion.solutionNote && (
                      <div className="rounded border border-neutral-300 bg-white p-3 text-xs text-neutral-700">
                        <strong>Note:</strong> {currentQuestion.solutionNote}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {leftTab === 'attempts' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-neutral-950">
                    Attempt History ({qAttempts.length})
                  </div>
                  {qAttempts.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onClearQuestionHistory(currentQuestion.id)}
                      className="inline-flex items-center gap-1 rounded border border-neutral-300 px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
                    >
                      <Trash2 className="h-3 w-3" />
                      Clear
                    </button>
                  )}
                </div>

                {qAttempts.length === 0 ? (
                  <div className="rounded border border-dashed border-neutral-300 p-8 text-center text-xs text-neutral-500">
                    No attempts recorded yet.
                  </div>
                ) : (
                  qAttempts.map((a) => (
                    <div
                      key={a.id}
                      className="rounded border border-neutral-300 bg-neutral-50 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-950">
                          {a.passed ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <X className="h-3.5 w-3.5" />
                          )}
                          {a.summary}
                        </span>
                        <span className="font-mono text-[10px] text-neutral-500">
                          {new Date(a.timestamp).toLocaleString()} · {a.runtimeMs} ms
                        </span>
                      </div>
                      <pre className="mt-2 max-h-24 overflow-auto rounded border border-neutral-200 bg-white p-2 font-mono text-[11px] text-neutral-800">
                        {a.code}
                      </pre>
                      <button
                        type="button"
                        onClick={() => handleCodeChange(a.code)}
                        className="mt-2 text-[11px] font-semibold text-neutral-950 underline underline-offset-2"
                      >
                        Restore into editor
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT PANE: Blank Practice Editor + Output */}
        <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-white lg:h-full lg:overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="rounded border border-neutral-300 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-neutral-950">
                {currentQuestion.type === 'sql' ? 'solution.sql' : 'solution.py'}
              </span>
              {pythonStatusMsg && currentQuestion.type === 'python' && (
                <span className="text-[11px] text-neutral-600">{pythonStatusMsg}</span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleAutocomplete}
                className={`rounded border px-2 py-1.5 text-[11px] font-medium transition ${
                  autocompleteEnabled
                    ? 'border-neutral-950 bg-neutral-950 text-white hover:bg-neutral-800'
                    : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
                title="Toggle Tab autocomplete for keywords and schema names"
              >
                Autocomplete: {autocompleteEnabled ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={handleResetDb}
                disabled={running}
                className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-[11px] font-medium text-neutral-800 hover:bg-neutral-100 disabled:opacity-50"
                title="Reset database"
              >
                <RefreshCw className="h-3 w-3" />
                Reset DB
              </button>
              <button
                type="button"
                onClick={() => handleCodeChange('')}
                disabled={running}
                className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-[11px] font-medium text-neutral-800 hover:bg-neutral-100 disabled:opacity-50"
                title="Clear editor"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </button>
              <button
                type="button"
                onClick={handleRun}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded border border-neutral-950 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-100 disabled:opacity-50"
              >
                {running ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                Run
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded bg-neutral-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
              >
                {running ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                Submit
              </button>
            </div>
          </div>

          {/* CodeMirror Editor — VS Code syntax colors + optional Tab autocomplete */}
          <div className="flex h-[300px] min-h-0 flex-col overflow-hidden border-b border-neutral-200 lg:h-auto lg:flex-[1.2]">
            <CodeMirror
              value={code}
              height="100%"
              className="h-full min-h-0 flex-1"
              placeholder={
                currentQuestion.type === 'sql'
                  ? 'Write your SQL query here...'
                  : 'Write your Python program here...'
              }
              extensions={editorExtensions}
              onChange={handleCodeChange}
              basicSetup={{
                lineNumbers: true,
                highlightActiveLine: true,
                bracketMatching: true,
                autocompletion: false,
                foldGutter: false,
                indentOnInput: true,
                tabSize: 4,
              }}
            />
          </div>

          {/* Output Panel */}
          <div className="flex min-h-[180px] flex-1 flex-col overflow-hidden bg-white lg:min-h-0">
            <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[11px] font-semibold text-neutral-700">
              <span>{currentQuestion.type === 'sql' ? 'Output' : 'Console Output'}</span>
              {currentQuestion.type === 'python' && currentQuestion.inputFilename && (
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-neutral-500">
                    {currentQuestion.inputFilename}:
                  </span>
                  <input
                    type="text"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    className="w-36 rounded border border-neutral-300 bg-white px-2 py-0.5 font-mono text-[11px] text-neutral-950 outline-none focus:border-neutral-950"
                    placeholder="input"
                  />
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto p-3">
              {currentQuestion.type === 'sql' ? (
                <div className="space-y-3">
                  {sqlEval && (
                    <div
                      className={`flex items-center justify-between rounded border px-3 py-2 text-xs font-semibold ${
                        sqlEval.passed
                          ? 'border-neutral-950 bg-neutral-950 text-white'
                          : 'border-neutral-950 bg-white text-neutral-950'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {sqlEval.passed ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <X className="h-4 w-4" />
                        )}
                        {sqlEval.message}
                      </span>
                      <span className="font-mono text-[10px] opacity-80">
                        {sqlEval.runtimeMs} ms
                      </span>
                    </div>
                  )}

                  {(sqlRunError || sqlEval?.error) && (
                    <div className="rounded border border-neutral-950 bg-neutral-50 p-3 font-mono text-xs text-neutral-950">
                      {sqlRunError || sqlEval?.error}
                    </div>
                  )}

                  {sqlRunResult && (
                    <DataTable
                      columns={sqlRunResult.columns}
                      rows={sqlRunResult.rows}
                      maxHeight="260px"
                      compact
                    />
                  )}

                  {sqlEval && !sqlEval.passed && sqlEval.missingRows.length > 0 && sqlEval.expectedResult && (
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold text-neutral-900">
                        Missing Expected Rows ({sqlEval.missingRows.length})
                      </div>
                      <DataTable
                        columns={sqlEval.expectedResult.columns}
                        rows={sqlEval.missingRows}
                        maxHeight="140px"
                        compact
                        highlightVariant="missing"
                      />
                    </div>
                  )}

                  {sqlEval && !sqlEval.passed && sqlEval.extraRows.length > 0 && sqlEval.userResult && (
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold text-neutral-900">
                        Unexpected Extra Rows ({sqlEval.extraRows.length})
                      </div>
                      <DataTable
                        columns={sqlEval.userResult.columns}
                        rows={sqlEval.extraRows}
                        maxHeight="140px"
                        compact
                        highlightVariant="extra"
                      />
                    </div>
                  )}

                  {!sqlRunResult && !sqlRunError && !sqlEval && (
                    <div className="flex h-full min-h-[90px] items-center justify-center text-xs text-neutral-500">
                      Write your query and click Run or Submit.
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {pyEval && (
                    <div
                      className={`flex items-center justify-between rounded border px-3 py-2 text-xs font-semibold ${
                        pyEval.passed
                          ? 'border-neutral-950 bg-neutral-950 text-white'
                          : 'border-neutral-950 bg-white text-neutral-950'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {pyEval.passed ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <X className="h-4 w-4" />
                        )}
                        {pyEval.passed
                          ? `All ${pyEval.totalTests} test cases passed.`
                          : `${pyEval.passedTests}/${pyEval.totalTests} test cases passed. Open Test Cases tab for details.`}
                      </span>
                      <span className="font-mono text-[10px] opacity-80">
                        {pyEval.runtimeMs} ms
                      </span>
                    </div>
                  )}

                  {pyCustomOut && (
                    <div className="space-y-2">
                      {currentQuestion.inputFilename && (
                        <div className="text-[11px] text-neutral-500">
                          Input <code>{currentQuestion.inputFilename}</code> ={' '}
                          <strong>{customInput}</strong> ({pyCustomOut.runtimeMs} ms)
                        </div>
                      )}
                      <pre className="max-h-48 overflow-auto rounded border border-neutral-300 bg-neutral-50 p-3 font-mono text-xs text-neutral-950">
                        {pyCustomOut.stdout || '(no output)'}
                      </pre>
                      {pyCustomOut.stderr && (
                        <pre className="max-h-40 overflow-auto rounded border border-neutral-950 bg-white p-3 font-mono text-xs text-neutral-950">
                          {pyCustomOut.stderr}
                        </pre>
                      )}
                    </div>
                  )}

                  {!pyCustomOut && !pyEval && (
                    <div className="flex h-full min-h-[90px] items-center justify-center text-xs text-neutral-500">
                      Write your program and click Run or Submit.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Full ER Diagram Modal */}
      {showFullEr && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowFullEr(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-6xl flex-col rounded border border-neutral-950 bg-white p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-neutral-950">
                {db.label} — Full ER Diagram
              </span>
              <button
                type="button"
                onClick={() => setShowFullEr(false)}
                className="rounded p-1 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-auto">
              <SchemaDiagram
                databaseId={currentQuestion.database}
                onPreview={(name) => {
                  setShowFullEr(false);
                  handlePreviewTable(name);
                }}
                compactControls
              />
            </div>
          </div>
        </div>
      )}

      {/* Live Table Preview Modal */}
      {previewTable && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setPreviewTable(null)}
        >
          <div
            className="w-full max-w-4xl rounded border border-neutral-950 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="rounded bg-neutral-950 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                  {db.id}.{previewTable}
                </span>
                <span className="text-xs text-neutral-500">First 50 rows</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTable(null)}
                className="rounded p-1 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {previewLoading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-xs text-neutral-600">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading rows...
              </div>
            ) : previewData ? (
              <DataTable columns={previewData.columns} rows={previewData.rows} maxHeight="420px" />
            ) : (
              <div className="py-8 text-center text-xs text-neutral-700">Failed to load preview.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
