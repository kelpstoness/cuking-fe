import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '@/features/auth/AuthContext';
import { safeNextPath } from '@/lib/safeNextPath';
import { googleAvailable, googleErrorMessage } from '@/features/auth/google';
import { isMockMode } from '@/lib/api';

/** Tombol GSI hanya menerima lebar 200 sampai 400 px. */
const clampWidth = (value: number) => Math.round(Math.min(400, Math.max(200, value)));

/**
 * Tombol resmi Google, dengan lebar mengikuti wadahnya.
 * Mode data contoh tidak bisa memanggil Google, jadi tombolnya diganti tombol tiruan.
 */
export function GoogleCredentialButton({
  text,
  pending,
  onCredential,
  onError,
}: {
  text: 'continue_with' | 'signin_with';
  pending: boolean;
  onCredential: (credential: string) => void;
  onError: (message: string) => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);

  // GSI menggambar iframe dengan lebar tetap; ukur ulang hanya saat lebar kartu benar-benar berubah.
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

  return (
    <div
      ref={boxRef}
      aria-busy={pending}
      className="flex min-h-11 w-full justify-center transition-opacity data-[pending=true]:opacity-60"
      data-pending={pending}
    >
      {isMockMode ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => onCredential('mock-google-token')}
          className="inline-flex min-h-11 w-full max-w-[400px] items-center justify-center rounded-control border border-field bg-white px-4 text-[15px] font-semibold text-ink hover:bg-track"
        >
          {text === 'continue_with' ? 'Lanjutkan dengan Google' : 'Hubungkan akun Google'} (contoh)
        </button>
      ) : width ? (
        <GoogleLogin
          text={text}
          shape="rectangular"
          width={String(width)}
          locale="id"
          onSuccess={({ credential }) => {
            if (!credential) return onError('Proses dengan Google dibatalkan.');
            onCredential(credential);
          }}
          onError={() =>
            onError('Google tidak bisa membuka jendela masuk. Izinkan pop-up lalu coba lagi.')
          }
        />
      ) : null}
    </div>
  );
}

/** Akun Google baru otomatis dibuat sebagai pengguna dan emailnya dianggap terverifikasi. */
export function GoogleButton() {
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!googleAvailable) return null;

  const signIn = async (credential: string) => {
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
  };

  return (
    <div className="mt-6">
      <p className="mb-3 flex items-center gap-3 text-sm text-mute before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        atau
      </p>
      <GoogleCredentialButton
        text="continue_with"
        pending={pending}
        onCredential={(credential) => void signIn(credential)}
        onError={setError}
      />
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
