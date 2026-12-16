import { isMockMode } from '@/lib/api';
import { ApiError } from '@/types/api';
import { errorCode, withReportCode } from '@/lib/api/errorCodes';

export const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) ?? '';

/** Mode data contoh memakai tombol Google tiruan, jadi selalu tersedia. */
export const googleAvailable = isMockMode || Boolean(googleClientId);

function conflictMessage(error: unknown): string {
  switch (errorCode(error)) {
    case 'EMAIL_HAS_PASSWORD':
      return 'Email ini sudah terdaftar dengan kata sandi. Masuk dengan email dan kata sandi dulu, lalu hubungkan Google dari halaman Akun, tab Profil.';
    case 'GOOGLE_ACCOUNT_MISMATCH':
      return 'Akun ini sudah terhubung ke akun Google lain. Pakai akun Google itu, atau masuk dengan email dan kata sandi.';
    case 'GOOGLE_ALREADY_LINKED':
      return 'Akunmu sudah terhubung ke Google.';
    case 'GOOGLE_LINKED_ELSEWHERE':
      return 'Akun Google ini sudah dipakai akun Bilik Kucing lain. Pilih akun Google yang berbeda.';
    default:
      return 'Akun Google ini bentrok dengan akun lain. Coba akun Google yang berbeda.';
  }
}

/** Pesan dipilih dari penyebabnya, supaya pengguna tahu harus menunggu atau ganti cara masuk. */
export function googleErrorMessage(error: unknown, action: 'masuk' | 'hubungkan' = 'masuk') {
  const fallback = action === 'masuk' ? ' atau masuk dengan email' : '';
  if (!(error instanceof ApiError)) {
    return 'Server tidak bisa dihubungi. Periksa koneksimu lalu coba lagi.';
  }
  if (error.status === 409) return conflictMessage(error);
  if (error.status >= 502 && error.status <= 504) {
    return `Server sedang tidak bisa dihubungi. Coba lagi beberapa menit lagi${fallback}.`;
  }
  if (error.status === 401) {
    return `Akun Google ini tidak bisa diverifikasi. Coba akun lain${fallback}.`;
  }
  if (error.status === 403) return 'Akun ini sedang dinonaktifkan. Hubungi pengelola kafe.';
  if (error.status === 429) return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  if (error.status >= 500) {
    return withReportCode(
      action === 'masuk'
        ? 'Masuk dengan Google belum aktif di server. Untuk sementara masuk dengan email.'
        : 'Server gagal menghubungkan Google. Coba lagi nanti.',
      error,
    );
  }
  return action === 'masuk'
    ? 'Masuk dengan Google gagal. Coba lagi atau masuk dengan email.'
    : 'Akun Google gagal dihubungkan. Coba lagi.';
}
