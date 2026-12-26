import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CalendarCheckIcon, CatIcon, ClipboardTextIcon, StarIcon } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { PageHeader, Panel, StatTiles } from '@/features/admin/AdminUI';
import { ServiceStatus } from '@/features/admin/ServiceStatus';
import { StatusTag } from '@/components/ui/StatusTag';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { hariTanggal, jamSingkat, localDate, tanggalSingkat } from '@/lib/format';
import { ACTIVE_TICKET } from '@/types/domain';

const waitDays = (iso: string) =>
  Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));

const more =
  'mt-4 inline-flex min-h-11 items-center text-[15px] font-semibold text-green underline underline-offset-4';
const item =
  'flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line py-3.5 first:border-0';

export function AdminDashboardPage() {
  const today = localDate(new Date());
  const applications = useQuery({
    queryKey: ['applications', 'semua'],
    queryFn: () => api.applications.list('semua'),
  });
  const reservations = useQuery({
    queryKey: ['reservations', 'admin', 'today', today],
    queryFn: () => api.reservations.list({ reservation_date: today, limit: 100 }),
  });
  const summary = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => api.dashboard.summary(),
  });
  const stats = summary.data;

  const waiting = (applications.data ?? []).filter((row) => ACTIVE_TICKET.includes(row.status));
  const todayRows = (reservations.data?.items ?? [])
    .filter((row) => row.status !== 'Dibatalkan')
    .sort((a, b) => a.reservation_time.localeCompare(b.reservation_time));
  const waitingCount = stats
    ? stats.adoptions.pending_wa + stats.adoptions.scheduled + stats.adoptions.interview_done
    : null;
  const average = stats?.feedbacks.total
    ? stats.feedbacks.average_rating.toFixed(1).replace('.', ',')
    : null;

  return (
    <div>
      <PageHeader title="Dashboard" description={hariTanggal(today)} />
      {summary.isError ? (
        <div className="mb-5">
          <ErrorState
            description="Ringkasan angka gagal dimuat. Daftar di bawah tetap bisa dipakai."
            onRetry={() => void summary.refetch()}
            error={summary.error}
          />
        </div>
      ) : null}

      <StatTiles
        items={[
          {
            label: 'Pengajuan menunggu',
            value: waitingCount ?? '-',
            icon: <ClipboardTextIcon size={18} />,
            to: '/admin/pengajuan',
            alert: Boolean(stats?.adoptions.red_flag_active),
            note: stats?.adoptions.red_flag_active
              ? `${stats.adoptions.red_flag_active} dengan red flag`
              : 'Belum diputuskan',
          },
          {
            label: 'Reservasi hari ini',
            icon: <CalendarCheckIcon size={18} />,
            to: '/admin/reservasi',
            value: reservations.data ? todayRows.length : '-',
            note: reservations.data
              ? `${todayRows.reduce((sum, row) => sum + row.guest_count, 0)} tamu`
              : undefined,
          },
          {
            label: 'Bisa diadopsi',
            icon: <CatIcon size={18} />,
            to: '/admin/kucing',
            value: stats?.cats.available ?? '-',
            note: stats
              ? `${stats.cats.in_process} dalam proses, dari ${stats.cats.total} kucing`
              : undefined,
          },
          {
            label: 'Rata-rata ulasan',
            icon: <StarIcon size={18} />,
            to: '/admin/ulasan',
            value: average ?? <span className="text-xl text-mute">Belum ada</span>,
            note: stats ? `${stats.feedbacks.total} ulasan` : undefined,
          },
        ]}
      />

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel title="Pengajuan yang menunggu">
          {applications.isPending ? <LoadingState label="Memuat pengajuan" /> : null}
          {applications.isError ? (
            <ErrorState
              description="Pengajuan gagal dimuat."
              onRetry={() => void applications.refetch()}
              error={applications.error}
            />
          ) : null}
          {applications.data && waiting.length === 0 ? (
            <p className="text-[15px] text-body">Semua pengajuan sudah diputuskan.</p>
          ) : null}
          <ul>
            {waiting.slice(0, 6).map((row) => (
              <li key={row.id} className={item}>
                <div className="min-w-0 flex-1 basis-52">
                  <Link
                    to={`/admin/pengajuan/${row.id}`}
                    className="font-semibold underline-offset-4 hover:underline"
                  >
                    {row.applicant_name} untuk {row.cat_name}
                  </Link>
                  <p className="text-[13px] text-mute">
                    Masuk {tanggalSingkat(row.created_at)}, menunggu {waitDays(row.created_at)} hari
                  </p>
                </div>
                <StatusTag status={row.status} />
              </li>
            ))}
          </ul>
          <Link to="/admin/pengajuan" className={more}>
            Semua pengajuan
          </Link>
        </Panel>

        <Panel title="Reservasi hari ini">
          {reservations.isPending ? <LoadingState label="Memuat reservasi" /> : null}
          {reservations.isError ? (
            <ErrorState
              description="Reservasi gagal dimuat."
              onRetry={() => void reservations.refetch()}
              error={reservations.error}
            />
          ) : null}
          {reservations.data && todayRows.length === 0 ? (
            <p className="text-[15px] text-body">Belum ada reservasi untuk hari ini.</p>
          ) : null}
          <ul>
            {todayRows.slice(0, 6).map((row) => (
              <li key={row.id} className={item}>
                <p className="w-14 font-display text-lg font-extrabold tabular-nums">
                  {jamSingkat(row.reservation_time)}
                </p>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{row.customer_name}</p>
                  <p className="text-[13px] text-mute">
                    {row.guest_count} orang{row.table_area ? `, ${row.table_area}` : ''}
                  </p>
                </div>
                <StatusTag status={row.status} />
              </li>
            ))}
          </ul>
          <Link to="/admin/reservasi" className={more}>
            Semua reservasi
          </Link>
        </Panel>
      </div>

      <ServiceStatus className="mt-5" />
    </div>
  );
}
