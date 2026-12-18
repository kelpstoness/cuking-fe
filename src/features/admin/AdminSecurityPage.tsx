import { SECURITY_LOG_LIMIT } from '@/lib/api/limits';
import { usePaged } from '@/lib/usePaged';
import { Pagination } from '@/components/ui/Pagination';
import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ServiceStatus } from '@/features/admin/ServiceStatus';
import { PageHeader, StatTiles, Table, Td, Toolbar, Tr } from '@/features/admin/AdminUI';
import { Button } from '@/components/ui/Button';
import { SearchField } from '@/components/ui/Field';
import { FilterChips } from '@/components/ui/FilterChips';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { StatusTag } from '@/components/ui/StatusTag';
import { SECURITY_EVENTS } from '@/types/domain';

const when = (iso: string) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));

/**
 * Kode event dari server diterjemahkan untuk pengelola kafe: apa artinya dan apakah perlu
 * bertindak. Kode aslinya tetap ditampilkan kecil supaya bisa dicocokkan dengan log server.
 */
const EVENT_INFO: Record<string, { label: string; meaning: string }> = {
  SUSPICIOUS_PROBE: {
    label: 'Pemindaian mencurigakan',
    meaning:
      'Bot mencoba membuka berkas atau halaman yang tidak ada di situs. Server sudah menolaknya. Tidak perlu tindakan kecuali muncul ratusan kali dari satu IP.',
  },
  AUTH_FAILED: {
    label: 'Login gagal',
    meaning:
      'Email atau kata sandi salah. Wajar kalau sesekali. Kalau banyak dari satu IP ke akun admin, ganti kata sandi admin.',
  },
  RATE_LIMIT_EXCEEDED: {
    label: 'Terlalu banyak permintaan',
    meaning: 'Satu IP mengirim permintaan terlalu cepat dan ditahan sementara oleh server.',
  },
  ACCESS_FORBIDDEN: {
    label: 'Akses ditolak',
    meaning: 'Ada yang mencoba membuka data khusus admin tanpa izin. Server sudah menolaknya.',
  },
  REFRESH_TOKEN_REUSE: {
    label: 'Sesi dipakai ulang',
    meaning:
      'Sesi login lama dipakai lagi, tanda sesi mungkin dicuri. Kalau terjadi pada akun admin, keluar dari semua perangkat dan ganti kata sandi.',
  },
};

export function AdminSecurityPage() {
  const [event, setEvent] = useState('');
  const [ip, setIp] = useState('');

  const summary = useQuery({
    queryKey: ['security', 'summary'],
    queryFn: () => api.security.summary(),
  });
  const logs = useQuery({
    queryKey: ['security', 'logs', event, ip],
    queryFn: () => api.security.logs({ event: event || undefined, ip: ip.trim() || undefined }),
    placeholderData: keepPreviousData,
  });

  const paged = usePaged(logs.data ?? [], `${event}|${ip}`);
  const counts = summary.data?.event_counts ?? {};
  const topIp = summary.data?.top_ips[0];

  return (
    <div>
      <PageHeader
        title="Log keamanan"
        description="Dicatat otomatis oleh server: login gagal, batas permintaan, akses ditolak, dan probe."
        action={
          <Button
            variant="secondary"
            busy={logs.isFetching}
            onClick={() => {
              void logs.refetch();
              void summary.refetch();
            }}
          >
            Muat ulang
          </Button>
        }
      />

      <ServiceStatus />

      <StatTiles
        items={[
          { label: 'Event tercatat', value: summary.data?.total_events ?? '-' },
          {
            label: 'Alert',
            value: summary.data?.alert_count ?? '-',
            note: 'IP melewati batas percobaan',
          },
          { label: 'Login gagal', value: summary.data ? (counts.AUTH_FAILED ?? 0) : '-' },
          {
            label: 'IP paling sering',
            value: topIp ? `${topIp.count}x` : '-',
            note: topIp?.ip,
          },
        ]}
      />

      <Toolbar>
        <FilterChips
          label="Jenis event"
          options={[
            { value: '', label: 'Semua', count: summary.data?.total_events },
            ...SECURITY_EVENTS.map((value) => ({
              value: value as string,
              label: EVENT_INFO[value]?.label ?? value,
              count: summary.data ? (counts[value] ?? 0) : undefined,
            })),
          ]}
          value={event}
          onChange={setEvent}
        />
        <SearchField
          label="Alamat IP lengkap"
          value={ip}
          onChange={(change) => setIp(change.target.value)}
        />
      </Toolbar>

      <details className="mb-5 rounded-card border border-line bg-white px-5 py-3 text-sm">
        <summary className="min-h-11 cursor-pointer content-center font-semibold text-ink">
          Arti tiap jenis event dan kapan perlu bertindak
        </summary>
        <dl className="mt-2 grid gap-3 pb-2">
          {SECURITY_EVENTS.map((code) => (
            <div key={code}>
              <dt className="font-semibold text-ink">{EVENT_INFO[code].label}</dt>
              <dd className="mt-0.5 leading-relaxed text-body">{EVENT_INFO[code].meaning}</dd>
            </div>
          ))}
        </dl>
      </details>

      {logs.isPending ? <LoadingState label="Memuat log" rows={5} /> : null}
      {logs.isError ? (
        <ErrorState
          description="Log gagal dimuat."
          onRetry={() => void logs.refetch()}
          error={logs.error}
        />
      ) : null}
      {logs.data && logs.data.length === 0 ? (
        <EmptyState
          title="Tidak ada log yang cocok"
          description="Belum ada event untuk saringan ini."
        />
      ) : null}
      {logs.data && logs.data.length > 0 ? (
        <>
          <Table
            label="Log keamanan"
            minWidth="60rem"
            head={['Waktu', 'Tingkat', 'Event', 'IP', 'Permintaan', 'Kode', 'Pesan server']}
          >
            {paged.items.map((row, index) => (
              <Tr key={`${row.timestamp}-${index}`}>
                <Td className="whitespace-nowrap tabular-nums">{when(row.timestamp)}</Td>
                <Td>
                  <StatusTag status={row.level} />
                </Td>
                <Td>
                  <span className="block font-medium">
                    {EVENT_INFO[row.event]?.label ?? row.event}
                  </span>
                  <span className="block text-[12px] text-mute">{row.event}</span>
                </Td>
                <Td className="tabular-nums">{row.ip}</Td>
                <Td className="max-w-64 break-all">
                  {row.method} {row.url}
                </Td>
                <Td className="tabular-nums">{row.status}</Td>
                <Td className="text-body">{row.message}</Td>
              </Tr>
            ))}
          </Table>
          <Pagination {...paged.pagination} />
          <p className="mt-3 text-[13px] text-mute">
            Menampilkan paling banyak {SECURITY_LOG_LIMIT} log terbaru. Pesan berasal dari server
            dan ditampilkan apa adanya dalam bahasa Inggris.
          </p>
        </>
      ) : null}
    </div>
  );
}
