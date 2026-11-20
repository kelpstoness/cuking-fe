import type { PreferenceResult, UserPreferencePayload } from '@/types/domain';

const KEY = 'cuking.quiz';

interface QuizSnapshot {
  preferences: UserPreferencePayload;
  result: PreferenceResult | null;
}

export const quizStore = {
  read(): QuizSnapshot | null {
    try {
      const raw = sessionStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as QuizSnapshot) : null;
    } catch {
      return null;
    }
  },
  write(snapshot: QuizSnapshot) {
    sessionStorage.setItem(KEY, JSON.stringify(snapshot));
  },
  clear() {
    sessionStorage.removeItem(KEY);
  },
};
