import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '@/features/auth/AuthContext';
import { safeNextPath } from '@/lib/safeNextPath';
import { googleClientId } from '@/features/auth/google';

/** Akun Google baru otomatis dibuat sebagai pengguna dan emailnya dianggap terverifikasi. */
export function GoogleButton() {
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  if (!googleClientId) return null;

  return (
    <div className="mt-6">
      <p className="mb-3 flex items-center gap-3 text-sm text-mute before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        atau
      </p>
      <div className="flex justify-center">
        <GoogleLogin
          text="continue_with"
          shape="rectangular"
          width="320"
          locale="id"
          onSuccess={async ({ credential }) => {
            if (!credential) return setError('Login Google dibatalkan.');
            try {
              const user = await googleLogin(credential);
              const fallback = user.role === 'admin' ? '/admin' : '/akun';
              navigate(safeNextPath(params.get('lanjut'), fallback), { replace: true });
            } catch {
              setError('Login Google gagal. Coba lagi atau masuk dengan email.');
            }
          }}
          onError={() => setError('Login Google gagal. Coba lagi atau masuk dengan email.')}
        />
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm font-semibold text-brick">
          {error}
        </p>
      ) : null}
    </div>
  );
}
