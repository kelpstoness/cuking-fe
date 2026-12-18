import { useState } from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { LoadingState } from '@/components/ui/States';
import { SENT_KEY } from '@/features/reservation/sentKey';
import { CheckIcon, CopyIcon } from '@phosphor-icons/react';
import { SuccessCheck } from '@/components/ui/SuccessCheck';
import { ReservationTicket } from '@/features/reservation/ReservationTicket';
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button';
import { usePageMeta } from '@/lib/usePageMeta';
import type { Reservation } from '@/types/domain';

const next = [
  'Kirim pesan konfirmasi ke admin. Isinya sudah kami siapkan.',
  'Admin mengecek jadwal dan menentukan meja.',
  'Tunjukkan kode reservasi saat datang ke kafe.',
];

export function ReservationSentPage() {
  usePageMeta('Reservasi terkirim, Bilik Kucing', undefined, { index: false });
  const state = useLocation().state as Reservation | null;
  const code = useSearchParams()[0].get('kode') ?? '';
  const [kept] = useState(() => {
    try {
      const row = JSON.parse(sessionStorage.getItem(SENT_KEY) ?? 'null') as Reservation | null;
      return row && row.reservation_code === code ? row : null;
    } catch {
      return null;
    }
  });
  // Cadangan terakhir: ambil dari server lewat kode di URL. Tautan WhatsApp tidak ikut,
  // jadi tombolnya diganti tautan ke halaman cek reservasi.
  const fetched = useQuery({
    queryKey: ['reservation', 'code', code],
    queryFn: () => api.reservations.getByCode(code),
    enabled: Boolean(code) && !state && !kept,
    retry: false,
  });
  const reservation = state ?? kept ?? fetched.data ?? null;
  const [copied, setCopied] = useState(false);

  if (!reservation && fetched.isPending && fetched.fetchStatus !== 'idle') {
    return (
      <div className="wrap py-16">
        <LoadingState label="Memuat reservasi" rows={2} />
      </div>
    );
  }
  if (!reservation?.reservation_code) return <Navigate to="/reservasi" replace />;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reservation.reservation_code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="wrap pt-10 pb-20 sm:pt-16 lg:pb-28">
      <div className="mx-auto max-w-xl">
        <SuccessCheck />
        <h1 className="mt-5 text-4xl leading-[1.08] text-ink sm:text-5xl">Reservasi terkirim</h1>
        <p className="mt-4 leading-relaxed text-body sm:text-lg">
          Simpan kodenya. Mejamu baru pasti setelah admin mengonfirmasi.
        </p>

        <div className="relative mt-7">
          {/* Tiket "tercetak" sekali saat halaman terbuka. */}
          <div className="animate-ticket [animation-delay:200ms]">
            <ReservationTicket reservation={reservation} />
          </div>
          <img
            src="/illustrations/boncil.webp"
            alt=""
            className="absolute bottom-0 left-full ml-5 hidden w-28 lg:block"
          />
        </div>
        <Button variant="ghost" className="mt-2 gap-1.5 px-0!" onClick={() => void copy()}>
          {copied ? (
            <CheckIcon size={16} weight="bold" className="animate-pop text-green" aria-hidden />
          ) : (
            <CopyIcon size={16} aria-hidden />
          )}
          <span aria-live="polite">{copied ? 'Kode tersalin' : 'Salin kode'}</span>
        </Button>

        <h2 className="mt-6 text-2xl text-ink">Berikutnya</h2>
        <ol className="mt-3 grid gap-2.5">
          {next.map((item, index) => (
            <li key={item} className="flex gap-3 leading-relaxed text-body">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-mint text-[13px] font-semibold text-green tabular-nums">
                {index + 1}
              </span>
              {item}
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {reservation.whatsapp_confirmation_url ? (
            <ButtonAnchor href={reservation.whatsapp_confirmation_url} size="lg">
              Konfirmasi lewat WhatsApp
            </ButtonAnchor>
          ) : null}
          <ButtonLink
            to={`/reservasi/cek?kode=${reservation.reservation_code}`}
            variant="secondary"
            size="lg"
          >
            Cek status
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
