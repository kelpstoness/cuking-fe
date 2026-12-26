import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowClockwiseIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { ApiError } from '@/types/api';
import { ConfirmDelete } from '@/features/admin/AdminUI';
import { Button } from '@/components/ui/Button';
import { FormError, Input } from '@/components/ui/Field';
import { LoadingState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/cn';
import type { WhatsAppStatus } from '@/types/domain';

function statusMeta(data: WhatsAppStatus) {
  if (data.ready) return { label: 'Terhubung', tone: 'bg-mint text-green-dark' };
  switch (data.state) {
    case 'qr_ready':
      return { label: 'Menunggu scan QR', tone: 'bg-tang text-ink' };
    case 'initializing':
      return { label: 'Menyiapkan sesi', tone: 'bg-track text-body' };
    case 'auth_failure':
      return { label: 'Gagal autentikasi', tone: 'bg-red/12 text-red' };
    case 'error':
      return { label: 'Error', tone: 'bg-red/12 text-red' };
    default:
      return { label: 'Terputus', tone: 'bg-red/12 text-red' };
  }
}

export function WhatsAppSetupCard({
  defaultNumber,
  className,
}: {
  defaultNumber?: string;
  className?: string;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [confirmReset, setConfirmReset] = useState(false);
  const [testTo, setTestTo] = useState('');
  const [testMessage, setTestMessage] = useState('');
  const [testError, setTestError] = useState<string | null>(null);

  const status = useQuery({
    queryKey: ['whatsapp', 'status'],
    queryFn: () => api.whatsapp.status(),
    retry: false,
    refetchInterval: (query) => (query.state.data && !query.state.data.ready ? 4000 : false),
  });

  const reset = useMutation({
    mutationFn: () => api.whatsapp.reset(),
    onSuccess: () => {
      toast.show('Sesi WhatsApp direset. Tunggu QR baru muncul.');
      setConfirmReset(false);
      void queryClient.invalidateQueries({ queryKey: ['whatsapp', 'status'] });
    },
    onError: (error) => {
      setConfirmReset(false);
      toast.show(
        error instanceof ApiError ? error.message : 'Sesi WhatsApp gagal direset.',
        'gagal',
      );
    },
  });

  const sendTest = useMutation({
    mutationFn: () =>
      api.whatsapp.sendTest({
        to: testTo.trim() || undefined,
        message: testMessage.trim() || undefined,
      }),
    onSuccess: () => {
      setTestError(null);
      toast.show('Pesan tes WhatsApp terkirim.');
    },
    onError: (error) => {
      setTestError(
        error instanceof ApiError ? error.message : 'Pesan tes gagal dikirim. Coba lagi.',
      );
    },
  });

  const data = status.data;
  const badge = data ? statusMeta(data) : null;

  return (
    <section
      id="whatsapp"
      aria-labelledby="judul-whatsapp"
      className={cn(
        'mt-8 max-w-4xl scroll-mt-24 rounded-card border border-line bg-white p-5 sm:p-7',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mint text-green">
            <WhatsappLogoIcon size={22} weight="duotone" aria-hidden />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="judul-whatsapp" className="text-xl text-ink">
                Notifikasi WhatsApp
              </h2>
              {badge ? (
                <span
                  className={cn(
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
                    badge.tone,
                  )}
                >
                  {badge.label}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-mute">
              Hubungkan perangkat WhatsApp untuk mengirim notifikasi pengajuan dan reservasi ke
              admin.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            busy={status.isFetching}
            onClick={() => void status.refetch()}
          >
            <ArrowClockwiseIcon size={16} aria-hidden />
            Muat ulang
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={reset.isPending}
            onClick={() => setConfirmReset(true)}
          >
            Reset sesi
          </Button>
        </div>
      </div>

      <div className="mt-5 border-t border-line pt-5">
        {status.isPending ? <LoadingState label="Memeriksa koneksi WhatsApp" rows={2} /> : null}

        {status.isError ? (
          <div className="rounded-control border border-red/25 bg-red/5 p-4">
            <p className="text-sm font-semibold text-ink">Tidak dapat memeriksa status WhatsApp</p>
            <p className="mt-1 text-sm text-body">
              {status.error instanceof ApiError
                ? status.error.message
                : 'Gagal terhubung ke layanan WhatsApp.'}
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={() => void status.refetch()}
            >
              Coba lagi
            </Button>
          </div>
        ) : null}

        {data ? (
          <div className="grid gap-6">
            <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-body">
              {data.ready ? (
                <p>
                  Nomor aktif:{' '}
                  <span className="font-semibold text-ink tabular-nums">
                    {data.connected_number || '-'}
                  </span>
                </p>
              ) : (
                <p>
                  Status layanan: <span className="font-semibold text-ink">{data.state}</span>
                </p>
              )}
              {data.pending_queue_count > 0 ? (
                <p>
                  Antrean pesan:{' '}
                  <span className="font-semibold text-ink tabular-nums">
                    {data.pending_queue_count}
                  </span>
                </p>
              ) : null}
            </div>

            {data.last_error ? (
              <p className="rounded-control border border-red/25 bg-red/5 px-3.5 py-2.5 text-sm text-red">
                {data.last_error}
              </p>
            ) : null}

            {!data.ready && data.qr_data_url ? (
              <div className="grid gap-5 rounded-control border border-line bg-cream/60 p-4 sm:grid-cols-[auto_1fr] sm:items-center sm:p-5">
                <img
                  src={data.qr_data_url}
                  alt="Kode QR WhatsApp"
                  width={240}
                  height={240}
                  className="size-60 rounded-photo border border-line bg-white p-2"
                />
                <div className="space-y-2 text-sm leading-relaxed text-body">
                  <p className="font-semibold text-ink">Tautkan perangkat WhatsApp</p>
                  <ol className="list-decimal space-y-1 pl-5">
                    <li>Buka WhatsApp di ponsel admin.</li>
                    <li>Pilih Perangkat Tertaut, lalu ketuk Tautkan Perangkat.</li>
                    <li>Pindai kode QR di samping.</li>
                  </ol>
                  <p className="pt-1 text-xs text-mute">
                    Status diperbarui otomatis setiap 4 detik sampai perangkat terhubung.
                  </p>
                </div>
              </div>
            ) : null}

            {!data.ready && !data.qr_data_url ? (
              <p className="rounded-control border border-line bg-cream/60 px-4 py-3 text-sm text-body">
                Kode QR sedang disiapkan dan akan muncul otomatis di sini.
              </p>
            ) : null}

            <form
              className="grid gap-4 border-t border-line pt-5"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                setTestError(null);
                sendTest.mutate();
              }}
            >
              <p className="text-sm font-semibold text-ink">Kirim pesan tes</p>
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  label="Nomor tujuan (opsional)"
                  inputMode="tel"
                  maxLength={30}
                  placeholder={defaultNumber || '62812...'}
                  hint="Kosongkan untuk mengirim ke nomor WhatsApp utama kafe."
                  value={testTo}
                  onChange={(event) => setTestTo(event.target.value)}
                />
                <Input
                  label="Pesan tes (opsional)"
                  maxLength={1000}
                  placeholder="Tes koneksi WhatsApp dari Dashboard Admin Bilik Kucing."
                  value={testMessage}
                  onChange={(event) => setTestMessage(event.target.value)}
                />
              </div>
              <FormError>{testError}</FormError>
              <div>
                <Button
                  type="submit"
                  variant="secondary"
                  disabled={!data.ready}
                  busy={sendTest.isPending}
                >
                  Kirim pesan tes
                </Button>
              </div>
            </form>
          </div>
        ) : null}
      </div>

      <ConfirmDelete
        open={confirmReset}
        title="Reset sesi WhatsApp?"
        description="Perangkat yang sedang terhubung akan keluar, lalu kode QR baru akan dibuat untuk ditautkan ulang."
        busy={reset.isPending}
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => reset.mutate()}
      />
    </section>
  );
}
