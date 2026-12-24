import {
  autocompletion,
  acceptCompletion,
  completeAnyWord,
  type Completion,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete';
import { indentWithTab } from '@codemirror/commands';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { PostgreSQL, sql } from '@codemirror/lang-sql';
import { python } from '@codemirror/lang-python';
import { Prec, type Extension } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import { DATABASES } from '../data/databases';
import type { DatabaseId } from '../types';

/** VS Code Light+ syntax palette */
const vscodeLightHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword], color: '#0000ff', fontWeight: '600' },
  { tag: [tags.controlKeyword, tags.moduleKeyword], color: '#af00db', fontWeight: '600' },
  { tag: [tags.string, tags.special(tags.string)], color: '#a31515' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#008000', fontStyle: 'italic' },
  { tag: [tags.number, tags.integer, tags.float], color: '#098658' },
  { tag: [tags.bool, tags.null, tags.atom], color: '#0000ff' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#795e26' },
  { tag: [tags.definition(tags.variableName), tags.definition(tags.function(tags.variableName))], color: '#795e26' },
  { tag: [tags.typeName, tags.className, tags.standard(tags.typeName)], color: '#267f99' },
  { tag: [tags.propertyName, tags.attributeName], color: '#001080' },
  { tag: [tags.variableName], color: '#001080' },
  { tag: [tags.operator, tags.compareOperator, tags.arithmeticOperator], color: '#000000' },
  { tag: [tags.punctuation, tags.bracket, tags.paren, tags.squareBracket, tags.brace], color: '#3b3b3b' },
]);

/** VS Code Dark+ syntax palette */
const vscodeDarkHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword], color: '#569cd6', fontWeight: '600' },
  { tag: [tags.controlKeyword, tags.moduleKeyword], color: '#c586c0', fontWeight: '600' },
  { tag: [tags.string, tags.special(tags.string)], color: '#ce9178' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#6a9955', fontStyle: 'italic' },
  { tag: [tags.number, tags.integer, tags.float], color: '#b5cea8' },
  { tag: [tags.bool, tags.null, tags.atom], color: '#569cd6' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#dcdcaa' },
  { tag: [tags.definition(tags.variableName), tags.definition(tags.function(tags.variableName))], color: '#dcdcaa' },
  { tag: [tags.typeName, tags.className, tags.standard(tags.typeName)], color: '#4ec9b0' },
  { tag: [tags.propertyName, tags.attributeName], color: '#9cdcfe' },
  { tag: [tags.variableName], color: '#9cdcfe' },
  { tag: [tags.operator, tags.compareOperator, tags.arithmeticOperator], color: '#d4d4d4' },
  { tag: [tags.punctuation, tags.bracket, tags.paren, tags.squareBracket, tags.brace], color: '#d4d4d4' },
]);

const SQL_KEYWORDS: Completion[] = [
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN',
  'NATURAL JOIN', 'CROSS JOIN', 'USING', 'ON', 'AS', 'AND', 'OR', 'NOT', 'IN', 'NOT IN',
  'EXISTS', 'NOT EXISTS', 'BETWEEN', 'NOT BETWEEN', 'LIKE', 'ILIKE', 'NOT LIKE',
  'GROUP BY', 'HAVING', 'ORDER BY', 'ASC', 'DESC', 'DISTINCT', 'LIMIT', 'OFFSET',
  'UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT', 'WITH', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'IS NULL', 'IS NOT NULL', 'ANY', 'ALL', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND',
  'COALESCE', 'CAST', 'EXTRACT', 'TRUE', 'FALSE', 'NULL',
].map((label) => ({ label, type: 'keyword', boost: 1 }));

const PYTHON_COMPLETIONS: Completion[] = [
  // Keywords & control flow
  ...['import', 'from', 'as', 'def', 'return', 'try', 'except', 'finally', 'with', 'for', 'in', 'if', 'elif', 'else', 'and', 'or', 'not', 'is', 'None', 'True', 'False', 'while', 'break', 'continue', 'pass', 'class', 'lambda', 'raise'].map(
    (label) => ({ label, type: 'keyword', boost: 1 }),
  ),
  // Builtins
  ...['print', 'open', 'int', 'str', 'float', 'bool', 'len', 'list', 'dict', 'tuple', 'set', 'range', 'sorted', 'enumerate', 'zip', 'sum', 'min', 'max', 'abs', 'round', 'hex', 'format', 'type', 'isinstance', 'Exception'].map(
    (label) => ({ label, type: 'function' }),
  ),
  // String / file / list / date methods
  ...['read', 'readline', 'readlines', 'strip', 'lstrip', 'rstrip', 'split', 'join', 'upper', 'lower', 'title', 'capitalize', 'replace', 'startswith', 'endswith', 'append', 'extend', 'isdigit', 'isalpha', 'year', 'month', 'day', 'strftime', 'isoformat'].map(
    (label) => ({ label, type: 'method' }),
  ),
  // psycopg2 / os / sys
  { label: 'psycopg2', type: 'module', detail: 'PostgreSQL driver', boost: 2 },
  { label: 'sys', type: 'module' },
  { label: 'os', type: 'module' },
  { label: 'connect', type: 'function', detail: 'psycopg2.connect' },
  { label: 'cursor', type: 'method', detail: 'conn.cursor()' },
  { label: 'execute', type: 'method', detail: 'cur.execute(sql, params)' },
  { label: 'executemany', type: 'method', detail: 'cur.executemany()' },
  { label: 'fetchall', type: 'method', detail: 'cur.fetchall()' },
  { label: 'fetchone', type: 'method', detail: 'cur.fetchone()' },
  { label: 'fetchmany', type: 'method', detail: 'cur.fetchmany(n)' },
  { label: 'commit', type: 'method', detail: 'conn.commit()' },
  { label: 'rollback', type: 'method', detail: 'conn.rollback()' },
  { label: 'close', type: 'method', detail: 'close()' },
  { label: 'rowcount', type: 'property', detail: 'cur.rowcount' },
  { label: 'description', type: 'property', detail: 'cur.description' },
  { label: 'DatabaseError', type: 'class', detail: 'psycopg2.DatabaseError' },
  { label: 'OperationalError', type: 'class', detail: 'psycopg2.OperationalError' },
  { label: 'ProgrammingError', type: 'class', detail: 'psycopg2.ProgrammingError' },
  { label: 'IntegrityError', type: 'class', detail: 'psycopg2.IntegrityError' },
  { label: 'argv', type: 'variable', detail: 'sys.argv[1]' },
  { label: 'environ', type: 'variable', detail: 'os.environ.get(...)' },
  { label: 'get', type: 'method', detail: 'dict.get()' },
  { label: 'database', type: 'variable' },
  { label: 'user', type: 'variable' },
  { label: 'password', type: 'variable' },
  { label: 'host', type: 'variable' },
  { label: 'port', type: 'variable' },
  { label: 'PGUSER', type: 'constant', detail: 'env var' },
  { label: 'PGPASSWORD', type: 'constant', detail: 'env var' },
  { label: 'PGHOST', type: 'constant', detail: 'env var' },
  { label: 'PGPORT', type: 'constant', detail: 'env var' },
];

function buildSqlSchemaMap(databaseId: DatabaseId): Record<string, string[]> {
  const db = DATABASES[databaseId];
  const schema: Record<string, string[]> = {};
  for (const table of db.tables) {
    schema[table.name] = table.columns.map((c) => c.name);
  }
  return schema;
}

function buildSchemaCompletions(databaseId: DatabaseId): Completion[] {
  const db = DATABASES[databaseId];
  const items: Completion[] = [];
  const colTables = new Map<string, string[]>();

  for (const table of db.tables) {
    items.push({ label: table.name, type: 'class', detail: 'table', boost: 2 });
    for (const col of table.columns) {
      const existing = colTables.get(col.name) ?? [];
      existing.push(table.name);
      colTables.set(col.name, existing);
    }
  }

  for (const [colName, tables] of colTables.entries()) {
    items.push({
      label: colName,
      type: 'property',
      detail: tables.length > 2 ? `${tables.slice(0, 2).join(', ')}...` : tables.join(', '),
      boost: 1,
    });
  }

  return items;
}

function makeCompletionSource(options: Completion[]) {
  return (context: CompletionContext): CompletionResult | null => {
    const word = context.matchBefore(/\w*/);
    if (!word || (word.from === word.to && !context.explicit)) return null;
    return {
      from: word.from,
      options,
      validFor: /^\w*$/,
    };
  };
}

export function buildEditorExtensions(opts: {
  language: 'sql' | 'python';
  theme: 'light' | 'dark';
  databaseId: DatabaseId;
  autocompleteEnabled: boolean;
  readOnly?: boolean;
}): Extension[] {
  const highlight = opts.theme === 'dark' ? vscodeDarkHighlight : vscodeLightHighlight;

  const langExt =
    opts.language === 'sql'
      ? sql({
          dialect: PostgreSQL,
          schema: buildSqlSchemaMap(opts.databaseId),
          upperCaseKeywords: true,
        })
      : python();

  const extensions: Extension[] = [langExt, syntaxHighlighting(highlight)];

  if (!opts.readOnly) {
    // Tab accepts the highlighted autocomplete item when open; otherwise indents normally
    extensions.push(
      Prec.highest(
        keymap.of([
          { key: 'Tab', run: acceptCompletion },
          indentWithTab,
        ]),
      ),
    );

    if (opts.autocompleteEnabled) {
      const schemaItems = buildSchemaCompletions(opts.databaseId);
      const source =
        opts.language === 'sql'
          ? makeCompletionSource([...SQL_KEYWORDS, ...schemaItems])
          : makeCompletionSource([
              ...PYTHON_COMPLETIONS,
              ...SQL_KEYWORDS,
              ...schemaItems,
            ]);

      extensions.push(
        autocompletion({
          activateOnTyping: true,
          defaultKeymap: true,
          maxRenderedOptions: 14,
          override: [source, completeAnyWord],
        }),
      );
    }
  }

  return extensions;
}
