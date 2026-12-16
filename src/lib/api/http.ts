import { ApiError } from '@/types/api';
import type { ApiEnvelope } from '@/types/api';

// Build produksi memakai path relatif supaya API bisa dipasang di domain yang
// sama lewat reverse proxy. Alamat localhost hanya untuk pengembangan.
const BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  (import.meta.env.DEV ? 'http://localhost:5000/api/v1' : '/api/v1');
const TOKEN_KEY = 'cuking.token';

export const tokenStore = {
  get: () => (typeof localStorage === 'undefined' ? null : localStorage.getItem(TOKEN_KEY)),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  signal?: AbortSignal;
}

/** Access token 15 menit; refresh lewat cookie HttpOnly dan satu permintaan dipakai bersama. */
let refreshInFlight: Promise<string | null> | null = null;

async function callRefresh(): Promise<string | null> {
  try {
    const response = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as ApiEnvelope<{ token?: string }>;
    const token = payload?.data?.token;
    if (typeof token === 'string' && token) {
      tokenStore.set(token);
      return token;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * cuking-be memutar refresh token sekali pakai. Kalau dua tab me-refresh bersamaan,
 * tab kedua mengirim cookie lama dan backend mencabut semua sesi. Kunci lintas tab
 * membuat refresh antre; tab yang menunggu memakai token baru dari tab pertama.
 */
function refreshAccessToken(failedToken: string | null): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;
  const run = async (): Promise<string | null> => {
    const current = tokenStore.get();
    if (current && current !== failedToken) return current;
    return callRefresh();
  };
  const pending: Promise<string | null> =
    typeof navigator !== 'undefined' && navigator.locks
      ? navigator.locks.request('cuking-refresh', run).then((token) => token)
      : run();
  refreshInFlight = pending.finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

function expireSession() {
  tokenStore.clear();
  window.dispatchEvent(new Event('cuking:unauthorized'));
}

async function send(url: string, init: RequestInit): Promise<Response> {
  return fetch(url, init);
}

interface ErrorBody {
  message?: string;
  errors?: unknown;
  code?: unknown;
  request_id?: unknown;
}

function toApiError(response: Response, payload: unknown): ApiError {
  const body = (payload ?? {}) as ErrorBody;
  const requestId =
    (typeof body.request_id === 'string' && body.request_id) ||
    response.headers.get('X-Request-Id') ||
    null;
  return new ApiError(
    body.message ?? `Permintaan gagal (${response.status}).`,
    response.status,
    body.errors ?? null,
    typeof body.code === 'string' && body.code ? body.code : null,
    requestId,
  );
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiEnvelope<T>> {
  const { method = 'GET', body, query, signal } = options;
  const url = new URL(`${BASE_URL}${path}`, window.location.origin);
  const isForm = body instanceof FormData;
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== 'semua') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const buildInit = (token: string | null): RequestInit => ({
    method,
    signal,
    credentials: 'include',
    headers: {
      // Browser yang mengisi boundary untuk FormData, jadi jangan ditimpa.
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });

  let token = tokenStore.get();
  let response = await send(url.toString(), buildInit(token));

  const canRefresh = path !== '/auth/refresh' && path !== '/auth/login' && path !== '/auth/google';
  if (response.status === 401 && token && canRefresh) {
    const fresh = await refreshAccessToken(token);
    if (fresh) {
      token = fresh;
      response = await send(url.toString(), buildInit(token));
    }
  }

  const text = await response.text();
  let payload: ApiEnvelope<T> | null = null;
  if (text) {
    try {
      payload = JSON.parse(text) as ApiEnvelope<T>;
    } catch {
      // Balasan non-JSON (misalnya halaman error HTML dari proxy) tidak boleh
      // membuat aplikasi melempar SyntaxError yang tidak terbaca pengguna.
      payload = null;
    }
  }

  if (response.status === 401 && token && path !== '/auth/login' && path !== '/auth/refresh') {
    // Refresh ikut ditolak: sesi memang sudah berakhir.
    expireSession();
  }

  if (!response.ok) throw toApiError(response, payload);

  // DELETE dan logout boleh membalas 204 tanpa isi. Itu tetap berhasil.
  if (!payload) {
    return { success: true, message: '', data: null as T };
  }

  if (!payload.success) throw toApiError(response, payload);

  return payload;
}

/**
 * Alamat chat. VITE_CHAT_PATH dipakai kalau chat dilewatkan proxy situs langsung ke
 * cuking-ai (mis. /api/chat). Kosong berarti endpoint backend BE-C1.
 */
const CHAT_URL =
  (import.meta.env.VITE_CHAT_PATH as string | undefined) || `${BASE_URL}/chatbot/chat`;

/** cuking-ai sendiri berhenti di 30 detik. Ini batas kalau proxy di depannya tidak menjawab. */
const CHAT_TIMEOUT_MS = 40_000;

function chatErrorCode(status: number, code: string | null): string {
  if (status === 429 || code === 'CHATBOT_RATE_LIMITED') return 'CHATBOT_RATE_LIMITED';
  if (status === 504 || code === 'AI_TIMEOUT' || code === 'CHATBOT_TIMEOUT')
    return 'CHATBOT_TIMEOUT';
  return 'CHATBOT_UNAVAILABLE';
}

/**
 * Kirim pertanyaan chat. Sengaja tanpa token login dan cookie, karena jalurnya bisa
 * berakhir di layanan selain backend. Menerima amplop backend ({success, data}) dan
 * balasan mentah cuking-ai. Error apa pun, termasuk 401 dari proxy, menjadi kode
 * CHATBOT_* supaya tidak memicu logout.
 */
export async function postChat(body: unknown): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(new URL(CHAT_URL, window.location.origin).toString(), {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === 'AbortError';
    throw new ApiError(
      timedOut ? 'Jawaban terlalu lama.' : 'Chatbot tidak bisa dihubungi.',
      timedOut ? 504 : 503,
      null,
      timedOut ? 'CHATBOT_TIMEOUT' : 'CHATBOT_UNAVAILABLE',
    );
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  let payload: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = text ? JSON.parse(text) : null;
    if (parsed && typeof parsed === 'object') payload = parsed as Record<string, unknown>;
  } catch {
    // Halaman error HTML dari nginx atau Caddy.
  }

  const nested = payload?.error as { code?: unknown; message?: unknown } | undefined;
  const rawCode =
    (typeof payload?.code === 'string' && payload.code) ||
    (typeof nested?.code === 'string' && nested.code) ||
    null;

  if (!response.ok || payload?.success === false) {
    const requestId =
      (typeof payload?.request_id === 'string' && payload.request_id) ||
      response.headers.get('X-Request-Id') ||
      null;
    const status = response.ok ? 500 : response.status;
    throw new ApiError(
      `Chat gagal (${status}).`,
      status,
      null,
      chatErrorCode(status, rawCode),
      requestId,
    );
  }

  if (payload?.success === true && payload.data && typeof payload.data === 'object') {
    return payload.data;
  }
  return payload;
}

export async function download(path: string): Promise<Blob> {
  const token = tokenStore.get();
  const response = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    throw new ApiError(`Unduhan gagal (${response.status}).`, response.status);
  }
  return response.blob();
}
