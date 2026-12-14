import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '@/features/auth/AuthContext';
import { safeNextPath } from '@/lib/safeNextPath';
import { googleClientId } from '@/features/auth/google';
import { ApiError } from '@/types/api';

/** Tombol GSI hanya menerima lebar 200 sampai 400 px. */
const clampWidth = (value: number) => Math.round(Math.min(400, Math.max(200, value)));

/** Pesan dipilih dari penyebabnya, supaya pengguna tahu harus menunggu atau ganti cara masuk. */
function googleErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return 'Server tidak bisa dihubungi. Periksa koneksimu lalu coba lagi.';
  }
  if (error.status >= 502 && error.status <= 504) {
    return 'Server sedang tidak bisa dihubungi. Coba lagi beberapa menit lagi, atau masuk dengan email.';
  }
  if (error.status === 401) {
    return 'Akun Google ini tidak bisa diverifikasi. Coba akun lain atau masuk dengan email.';
  }
  if (error.status === 403) return 'Akun ini sedang dinonaktifkan. Hubungi pengelola kafe.';
  if (error.status === 429) return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  if (error.status >= 500) {
    return 'Masuk dengan Google belum aktif di server. Untuk sementara masuk dengan email.';
  }
  return 'Masuk dengan Google gagal. Coba lagi atau masuk dengan email.';
}

/** Akun Google baru otomatis dibuat sebagai pengguna dan emailnya dianggap terverifikasi. */
export function GoogleButton() {
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);

  // GSI menggambar tombol di iframe dengan lebar tetap. Lebar kartu diukur dulu
  // supaya tombolnya rata dengan tombol Masuk di semua ukuran layar. Tombol versi
  // "Lanjutkan sebagai ..." mengatur ukuran iframe-nya sendiri dan bisa terpotong
  // kalau digambar ulang di tengah jalan, jadi gambar ulang hanya saat lebar
  // kartu benar-benar berubah, misalnya layar diputar.
  useEffect(() => {
    const node = boxRef.current;
    if (!node) return;
    let timer = 0;
    const measure = () =>
      setWidth((current) => {
        const next = clampWidth(node.clientWidth);
        return current !== null && Math.abs(current - next) < 24 ? current : next;
      });
    measure();
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 150);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  if (!googleClientId) return null;

  return (
    <div className="mt-6">
      <p className="mb-3 flex items-center gap-3 text-sm text-mute before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        atau
      </p>
      <div
        ref={boxRef}
        aria-busy={pending}
        className="flex min-h-11 w-full justify-center transition-opacity data-[pending=true]:opacity-60"
        data-pending={pending}
      >
        {width ? (
          <GoogleLogin
            text="continue_with"
            shape="rectangular"
            width={String(width)}
            locale="id"
            onSuccess={async ({ credential }) => {
              if (!credential) return setError('Masuk dengan Google dibatalkan.');
              setError(null);
              setPending(true);
              try {
                const user = await googleLogin(credential);
                const fallback = user.role === 'admin' ? '/admin' : '/akun';
                navigate(safeNextPath(params.get('lanjut'), fallback), { replace: true });
              } catch (cause) {
                setError(googleErrorMessage(cause));
              } finally {
                setPending(false);
              }
            }}
            onError={() =>
              setError('Google tidak bisa membuka jendela masuk. Izinkan pop-up lalu coba lagi.')
            }
          />
        ) : null}
      </div>
      {pending ? (
        <p role="status" className="mt-3 text-center text-sm text-body">
          Memeriksa akun Google…
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 animate-fade text-sm font-semibold text-brick">
          {error}
        </p>
      ) : null}
    </div>
  );
}
