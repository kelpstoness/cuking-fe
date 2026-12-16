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
