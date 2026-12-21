import type { Question } from '../types';
import { PYTHON_QUESTIONS } from './pythonQuestions';
import { SQL_QUESTIONS } from './sqlQuestions';

export const ALL_QUESTIONS: Question[] = [...SQL_QUESTIONS, ...PYTHON_QUESTIONS];

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q]),
);

export { SQL_QUESTIONS, PYTHON_QUESTIONS };
