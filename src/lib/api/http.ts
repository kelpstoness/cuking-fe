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

  const token = tokenStore.get();
  const response = await fetch(url.toString(), {
    method,
    signal,
    headers: {
      // Browser yang mengisi boundary untuk FormData, jadi jangan ditimpa.
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });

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

  if (response.status === 401 && token) {
    // Sesi kedaluwarsa: bersihkan token dan beri tahu AuthProvider supaya
    // halaman yang butuh akun langsung kembali ke formulir masuk.
    tokenStore.clear();
    window.dispatchEvent(new Event('cuking:unauthorized'));
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? `Permintaan gagal (${response.status}).`,
      response.status,
      (payload as unknown as { errors?: unknown })?.errors ?? null,
    );
  }

  // DELETE dan logout boleh membalas 204 tanpa isi. Itu tetap berhasil.
  if (!payload) {
    return { success: true, message: '', data: null as T };
  }

  if (!payload.success) {
    throw new ApiError(
      payload.message ?? `Permintaan gagal (${response.status}).`,
      response.status,
      (payload as unknown as { errors?: unknown })?.errors ?? null,
    );
  }

  return payload;
}

export async function download(path: string): Promise<Blob> {
  const token = tokenStore.get();
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    throw new ApiError(`Unduhan gagal (${response.status}).`, response.status);
  }
  return response.blob();
}
