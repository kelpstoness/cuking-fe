import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ApiError } from '@/types/api';
import { ReservationTicket } from '@/features/reservation/ReservationTicket';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { waLink } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import type { ReservationStatus } from '@/types/domain';

const notes: Record<ReservationStatus, string> = {
  'Menunggu Konfirmasi': 'Admin belum mengonfirmasi. Kirim pesan WhatsApp kalau belum dibalas.',
  Dikonfirmasi: 'Mejamu sudah disiapkan. Tunjukkan kode ini saat datang.',
  Selesai: 'Kunjungan ini sudah selesai. Terima kasih sudah mampir.',
  Dibatalkan: 'Reservasi ini dibatalkan. Kamu bisa membuat yang baru kapan saja.',
  'Tidak Hadir': 'Reservasi ini dicatat tidak hadir.',
};

export function ReservationLookupPage() {
  usePageMeta('Cek reservasi, Bilik Kucing', 'Masukkan kode untuk melihat status reservasi meja.');

  const [params, setParams] = useSearchParams();
  const { data: settings } = useSiteSettings();
  const code = params.get('kode') ?? '';
  const [value, setValue] = useState(code);

  const result = useQuery({
    queryKey: ['reservation', code],
    queryFn: () => api.reservations.getByCode(code),
    enabled: code.length > 0,
    staleTime: 0,
  });
  const notFound = result.error instanceof ApiError && result.error.status === 404;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = value.trim().toUpperCase();
    if (!next) return;
    if (next === code) void result.refetch();
    else setParams({ kode: next });
  };

  return (
    <div className="wrap grid items-start gap-x-20 gap-y-28 pt-10 pb-20 sm:pt-16 lg:grid-cols-[1fr_29rem] lg:pb-36">
      <div>
        <h1 className="text-4xl leading-[1.08] text-ink sm:text-5xl">Cek status reservasi</h1>
        <p className="mt-4 max-w-xl leading-relaxed text-body sm:text-lg">
          Kodenya muncul setelah formulir terkirim, dan ada di pesan WhatsApp yang kamu kirim ke
          admin.
        </p>
        <form onSubmit={submit} className="mt-7 flex max-w-xl flex-col gap-3 sm:flex-row">
          <Input
            label="Kode reservasi"
            className="flex-1"
            placeholder={`RSV-${new Date().getFullYear()}-XXXX`}
            autoComplete="off"
            autoCapitalize="characters"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
          <Button type="submit" size="lg" busy={result.isFetching} className="sm:mt-[1.625rem]">
            Cek status
          </Button>
        </form>
        <p className="mt-6 text-[15px] text-body">
          Belum punya reservasi?{' '}
          <Link to="/reservasi" className="font-semibold text-green underline underline-offset-4">
            Pesan meja
          </Link>
        </p>
      </div>

      <div aria-live="polite" className="relative lg:mt-16">
        {result.data ? (
          <>
            <img
              src="/illustrations/petsy.webp"
              alt=""
              className="absolute bottom-full left-6 z-10 w-18 translate-y-[12%] lg:w-22"
            />
            <ReservationTicket reservation={result.data} />
            <div className="mt-4 rounded-control border border-line bg-white px-5 py-4 text-[15px] leading-relaxed text-body">
              {result.data.table_number ? (
                <p className="font-semibold text-ink">{result.data.table_number}</p>
              ) : null}
              <p>{notes[result.data.status]}</p>
              {settings ? (
                <a
                  href={waLink(
                    settings.whatsapp_number,
                    `Halo Bilik Kucing, saya mau tanya soal reservasi ${result.data.reservation_code}.`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center font-semibold text-green underline underline-offset-4"
                >
                  Ubah atau tanya lewat WhatsApp
                </a>
              ) : null}
            </div>
          </>
        ) : null}
        {result.isLoading ? <LoadingState label="Mencari reservasi" rows={2} /> : null}
        {notFound ? (
          <EmptyState
            title="Kode tidak ditemukan"
            description={`Tidak ada reservasi dengan kode ${code}. Cek lagi huruf dan angkanya.`}
          />
        ) : result.isError ? (
          <ErrorState
            title="Status gagal dimuat"
            description="Cek koneksi internetmu, lalu coba lagi."
            onRetry={() => void result.refetch()}
            error={result.error}
          />
        ) : null}
      </div>
    </div>
  );
}
