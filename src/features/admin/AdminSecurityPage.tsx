import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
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
              label: value,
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
            head={['Waktu', 'Level', 'Event', 'IP', 'Permintaan', 'Kode', 'Pesan']}
          >
            {logs.data.map((row, index) => (
              <Tr key={`${row.timestamp}-${index}`}>
                <Td className="whitespace-nowrap tabular-nums">{when(row.timestamp)}</Td>
                <Td>
                  <StatusTag status={row.level} />
                </Td>
                <Td className="font-medium">{row.event}</Td>
                <Td className="tabular-nums">{row.ip}</Td>
                <Td className="max-w-64 break-all">
                  {row.method} {row.url}
                </Td>
                <Td className="tabular-nums">{row.status}</Td>
                <Td className="text-body">{row.message}</Td>
              </Tr>
            ))}
          </Table>
          <p className="mt-3 text-[13px] text-mute">
            Pesan berasal dari server dan ditampilkan apa adanya dalam bahasa Inggris.
          </p>
        </>
      ) : null}
    </div>
  );
}
