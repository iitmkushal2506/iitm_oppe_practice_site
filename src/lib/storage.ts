import type { AttemptRecord } from '../types';

const ATTEMPTS_KEY = 'oppe_lab_attempts_v1';
const DRAFTS_KEY = 'oppe_lab_drafts_v2';
const THEME_KEY = 'oppe_lab_theme_v2';
const AUTOCOMPLETE_KEY = 'oppe_lab_autocomplete_v1';

export function loadAttempts(): Record<string, AttemptRecord[]> {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveAttempt(attempt: AttemptRecord): Record<string, AttemptRecord[]> {
  const all = loadAttempts();
  const list = all[attempt.questionId] ?? [];
  const next = {
    ...all,
    [attempt.questionId]: [attempt, ...list].slice(0, 50),
  };
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function clearAllAttempts(): Record<string, AttemptRecord[]> {
  try {
    localStorage.removeItem(ATTEMPTS_KEY);
  } catch {
    // ignore
  }
  return {};
}

export function clearQuestionAttempts(questionId: string): Record<string, AttemptRecord[]> {
  const all = loadAttempts();
  delete all[questionId];
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
  return { ...all };
}

export function loadDrafts(): Record<string, string> {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveDraft(questionId: string, code: string): void {
  try {
    const all = loadDrafts();
    all[questionId] = code;
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadAutocomplete(): boolean {
  try {
    const val = localStorage.getItem(AUTOCOMPLETE_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function saveAutocomplete(enabled: boolean): void {
  try {
    localStorage.setItem(AUTOCOMPLETE_KEY, String(enabled));
  } catch {
    // ignore
  }
}
