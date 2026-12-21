export type DatabaseId = 'flisdb' | 'lisdb' | 'universitydb' | 'ecommercedb';

export type QuestionType = 'sql' | 'python';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface ColumnSchema {
  name: string;
  type: string;
  pk?: boolean;
  fk?: {
    table: string;
    column: string;
  };
}

export interface TableSchema {
  name: string;
  color: string; // tailwind header gradient/bg token
  columns: ColumnSchema[];
}

export interface DatabaseInfo {
  id: DatabaseId;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
  tables: TableSchema[];
  sql: string;
}

export interface PythonTestCase {
  id: string;
  label: string;
  inputFilename: string;
  inputContent: string;
  note?: string;
}

export interface Question {
  id: string;
  code: string;
  title: string;
  type: QuestionType;
  database: DatabaseId;
  difficulty: Difficulty;
  tags: string[];
  source: string;
  prompt: string;
  relevantTables: string[];
  referenceSolution: string;
  solutionNote?: string;
  hint?: string;
  // SQL grading
  orderMatters?: boolean;
  expectedColumnsHint?: string[];
  strictColumnNames?: boolean;
  // Python-PG framing & grading
  inputFilename?: string;
  outputFormat?: string;
  sampleOutput?: string;
  extraNote?: string;
  testCases?: PythonTestCase[];
  starterCode?: string;
}

export interface SqlQueryResult {
  columns: string[];
  rows: (string | number | boolean | null)[][];
  rowCount: number;
  runtimeMs: number;
  affectedRows?: number;
}

export interface SqlEvalResult {
  passed: boolean;
  runtimeMs: number;
  userResult?: SqlQueryResult;
  expectedResult?: SqlQueryResult;
  error?: string;
  message: string;
  columnNamesMatch?: boolean;
  missingRows: (string | number | boolean | null)[][];
  extraRows: (string | number | boolean | null)[][];
  orderMismatch?: boolean;
}

export interface PythonTestResult {
  id: string;
  label: string;
  inputFilename: string;
  inputContent: string;
  passed: boolean;
  stdout: string;
  expectedStdout: string;
  stderr: string;
  runtimeMs: number;
  error?: string;
}

export interface PythonEvalResult {
  passed: boolean;
  totalTests: number;
  passedTests: number;
  runtimeMs: number;
  results: PythonTestResult[];
  error?: string;
}

export interface AttemptRecord {
  id: string;
  questionId: string;
  timestamp: number;
  code: string;
  passed: boolean;
  runtimeMs: number;
  summary: string;
}

export type AppView = 'catalog' | 'practice' | 'sandbox' | 'schema' | 'mock';
