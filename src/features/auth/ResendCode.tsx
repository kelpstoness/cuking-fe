import { useState } from 'react';
import { OTP_COOLDOWN, useCooldown } from '@/features/auth/useCooldown';
import { authLink } from '@/features/auth/styles';
import { cn } from '@/lib/cn';

export function ResendCode({ onResend }: { onResend: () => Promise<void> }) {
  const cooldown = useCooldown(OTP_COOLDOWN);
  const [failed, setFailed] = useState(false);

  const resend = async () => {
    setFailed(false);
    cooldown.start();
    try {
      await onResend();
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="mt-5 text-[15px] text-body">
      <p>
        Kodenya belum masuk?{' '}
        {cooldown.left > 0 ? (
          <span className="text-mute tabular-nums">Kirim ulang dalam {cooldown.left} detik</span>
        ) : (
          <button type="button" onClick={() => void resend()} className={cn(authLink, 'min-h-11')}>
            Kirim ulang
          </button>
        )}
      </p>
      {failed ? (
        <p role="alert" className="mt-1 text-sm text-brick">
          Kode gagal dikirim ulang. Coba lagi setelah hitungan selesai.
        </p>
      ) : null}
    </div>
  );
}
