import { useState } from 'react';
import { CheckCircleIcon, GoogleLogoIcon } from '@phosphor-icons/react';
import { useAuth } from '@/features/auth/AuthContext';
import { GoogleCredentialButton } from '@/features/auth/GoogleButton';
import { googleAvailable, googleErrorMessage } from '@/features/auth/google';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';
import { FormError, Input } from '@/components/ui/Field';
import { ApiError } from '@/types/api';
import { errorCode, withReportCode } from '@/lib/api/errorCodes';

/** Ganti kata sandi untuk akun yang sudah punya kata sandi. */
function ChangePassword() {
  const toast = useToast();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!current) return setError('Isi kata sandi yang sekarang.');
    if (next.length < 6) return setError('Kata sandi baru minimal 6 karakter.');
    if (next !== confirm) return setError('Kata sandi baru belum sama.');
    setBusy(true);
    setError(null);
    try {
      await api.auth.changePassword(current, next);
      setCurrent('');
      setNext('');
      setConfirm('');
      toast.show('Kata sandi diganti.');
    } catch (cause) {
      const status = cause instanceof ApiError ? cause.status : 0;
      if (errorCode(cause) === 'WRONG_CURRENT_PASSWORD' || status === 400) {
        setError('Kata sandi sekarang salah.');
      } else if (status === 403) {
        setError('Verifikasi emailmu dulu sebelum mengganti kata sandi.');
      } else {
        setError(withReportCode('Kata sandi gagal diganti. Coba lagi sebentar lagi.', cause));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-5" noValidate>
      <h3 className="text-xl text-ink">Ganti kata sandi</h3>
      <Input
        label="Kata sandi sekarang"
        type="password"
        autoComplete="current-password"
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
      />
      <Input
        label="Kata sandi baru"
        type="password"
        autoComplete="new-password"
        hint="Minimal 6 karakter."
        value={next}
        onChange={(event) => setNext(event.target.value)}
      />
      <Input
        label="Ulangi kata sandi baru"
        type="password"
        autoComplete="new-password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
      />
      <FormError>{error}</FormError>
      <Button type="submit" variant="secondary" busy={busy} className="justify-self-start">
        Ganti kata sandi
      </Button>
    </form>
  );
}

/** Akun yang dibuat lewat Google belum punya kata sandi. Setelah dibuat, bisa masuk dengan email juga. */
function SetPassword() {
  const { reloadUser } = useAuth();
  const toast = useToast();
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (next.length < 6) return setError('Kata sandi minimal 6 karakter.');
    if (next !== confirm) return setError('Kata sandi belum sama.');
    setBusy(true);
    setError(null);
    try {
      await api.auth.setPassword(next);
      await reloadUser();
      toast.show('Kata sandi dibuat. Sekarang kamu bisa masuk dengan email juga.');
    } catch (cause) {
      setError(
        withReportCode('Kata sandi gagal dibuat. Muat ulang halaman lalu coba lagi.', cause),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-5" noValidate>
      <div>
        <h3 className="text-xl text-ink">Buat kata sandi</h3>
        <p className="mt-2 leading-relaxed text-body">
          Akunmu dibuat lewat Google, jadi belum punya kata sandi. Buat satu supaya bisa masuk
          dengan email juga.
        </p>
      </div>
      <Input
        label="Kata sandi baru"
        type="password"
        autoComplete="new-password"
        hint="Minimal 6 karakter."
        value={next}
        onChange={(event) => setNext(event.target.value)}
      />
      <Input
        label="Ulangi kata sandi"
        type="password"
        autoComplete="new-password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
      />
      <FormError>{error}</FormError>
      <Button type="submit" variant="secondary" busy={busy} className="justify-self-start">
        Buat kata sandi
      </Button>
    </form>
  );
}

function GoogleLink() {
  const { user, reloadUser } = useAuth();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const link = async (credential: string) => {
    setError(null);
    setPending(true);
    try {
      await api.auth.linkGoogle(credential);
      await reloadUser();
      toast.show('Akun Google terhubung.');
    } catch (cause) {
      setError(googleErrorMessage(cause, 'hubungkan'));
    } finally {
      setPending(false);
    }
  };

  if (user?.is_google_linked) {
    return (
      <p className="flex items-start gap-3 leading-relaxed text-body">
        <CheckCircleIcon
          size={22}
          weight="fill"
          className="mt-0.5 shrink-0 text-green"
          aria-hidden
        />
        <span>
          Terhubung dengan Google
          {user.google_email ? (
            <>
              {' '}
              sebagai{' '}
              <strong className="font-semibold text-ink [overflow-wrap:anywhere]">
                {user.google_email}
              </strong>
            </>
          ) : null}
          . Kamu bisa masuk dengan tombol Google.
        </span>
      </p>
    );
  }

  if (!googleAvailable) {
    return <p className="leading-relaxed text-body">Masuk dengan Google belum tersedia.</p>;
  }

  return (
    <div className="grid gap-3">
      <p className="leading-relaxed text-body">
        Hubungkan akun Google supaya bisa masuk tanpa mengetik kata sandi. Email Google boleh
        berbeda dari email akun ini.
      </p>
      <div className="max-w-[400px]">
        <GoogleCredentialButton
          text="signin_with"
          pending={pending}
          onCredential={(credential) => void link(credential)}
          onError={setError}
        />
      </div>
      {pending ? (
        <p role="status" className="text-sm text-body">
          Menghubungkan akun Google…
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="animate-fade text-sm font-semibold text-brick">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SignInMethods() {
  const { user } = useAuth();
  const hasPassword = user?.has_password !== false;

  return (
    <section aria-labelledby="cara-masuk" className="grid gap-8 border-t border-line pt-8">
      <h2 id="cara-masuk" className="text-2xl text-ink">
        Cara masuk
      </h2>
      <div className="grid gap-4">
        <h3 className="flex items-center gap-2 text-xl text-ink">
          <GoogleLogoIcon size={22} aria-hidden />
          Google
        </h3>
        <GoogleLink />
      </div>
      <div className="border-t border-line pt-8">
        {hasPassword ? <ChangePassword /> : <SetPassword />}
      </div>
    </section>
  );
}
