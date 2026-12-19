import { ApiError } from '@/types/api';

export type ErrorCode =
  | 'EMAIL_HAS_PASSWORD'
  | 'GOOGLE_ACCOUNT_MISMATCH'
  | 'GOOGLE_ALREADY_LINKED'
  | 'GOOGLE_LINKED_ELSEWHERE'
  | 'GOOGLE_ONLY_ACCOUNT'
  | 'ACTIVE_TICKET_LIMIT'
  | 'DUPLICATE_TICKET'
  | 'CAT_NOT_AVAILABLE'
  | 'INVALID_TRANSITION'
  | 'WRONG_CURRENT_PASSWORD'
  | 'EMAIL_TAKEN'
  | 'SCREENING_OUTDATED'
  | 'SLUG_LOCKED'
  | 'DUPLICATE_MODEL_REVIEW'
  | 'CAT_AREA_MAX_GUESTS_EXCEEDED'
  | 'CHATBOT_RATE_LIMITED'
  | 'CHATBOT_TIMEOUT'
  | 'CHATBOT_UNAVAILABLE';

/**
 * Cadangan selama backend belum mengirim `code`: kode ditebak dari kalimat bahasa Inggris
 * yang sekarang dipakai cuking-be. Hapus setelah semua respons error membawa `code`.
 */
const legacyPatterns: [ErrorCode, number, RegExp][] = [
  ['EMAIL_HAS_PASSWORD', 409, /already exists.*log in with your email/i],
  ['GOOGLE_ACCOUNT_MISMATCH', 409, /linked to a different Google account/i],
  ['GOOGLE_ALREADY_LINKED', 409, /your account is already linked/i],
  ['GOOGLE_LINKED_ELSEWHERE', 409, /already linked to another user|associated with another user/i],
  ['GOOGLE_ONLY_ACCOUNT', 400, /uses Google Sign-In|registered using Google OAuth/i],
  ['DUPLICATE_TICKET', 409, /for this cat/i],
  ['ACTIVE_TICKET_LIMIT', 409, /active adoption request is allowed/i],
  ['CAT_NOT_AVAILABLE', 409, /not available|no longer available|active interview process/i],
  ['INVALID_TRANSITION', 400, /invalid status transition/i],
  ['WRONG_CURRENT_PASSWORD', 400, /current password is incorrect/i],
  ['EMAIL_TAKEN', 409, /email is already registered/i],
  ['SCREENING_OUTDATED', 400, /recommendation is outdated/i],
  ['SLUG_LOCKED', 400, /slug cannot be changed after the article has been published/i],
  ['CAT_AREA_MAX_GUESTS_EXCEEDED', 422, /maximum guests for cat area/i],
];

export function errorCode(error: unknown): ErrorCode | null {
  if (!(error instanceof ApiError)) return null;
  if (error.code) return error.code as ErrorCode;
  const hit = legacyPatterns.find(
    ([, status, pattern]) => status === error.status && pattern.test(error.message),
  );
  return hit ? hit[0] : null;
}

/** Delapan karakter pertama request_id, cukup untuk dicari di log dan mudah dibacakan pengguna. */
export function reportCode(error: unknown): string | null {
  if (!(error instanceof ApiError) || !error.requestId) return null;
  return error.requestId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8) || null;
}

/** Menambahkan kode laporan ke pesan untuk error server (5xx), supaya pengguna bisa menyebutkannya. */
export function withReportCode(message: string, error: unknown): string {
  const code = reportCode(error);
  if (!code || !(error instanceof ApiError) || error.status < 500) return message;
  return `${message} Kode laporan: ${code}.`;
}
