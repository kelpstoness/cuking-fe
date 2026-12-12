import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api, isMockMode } from '@/lib/api';
import { PageHeader, Table, Td, Toolbar, Tr } from '@/features/admin/AdminUI';
import { StatusTag } from '@/components/ui/StatusTag';
import { FilterChips } from '@/components/ui/FilterChips';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { nomorLokal, tanggalSingkat } from '@/lib/format';
import type { ApplicationStatus } from '@/types/domain';

// Status tiket mengikuti alur cuking-be saat live, dan status ringkas saat mode contoh.
const statuses: ApplicationStatus[] = isMockMode
  ? ['Baru', 'Ditinjau', 'Diterima', 'Ditolak', 'Dikembalikan']
  : [
      'Menunggu Konfirmasi WA',
      'Jadwal Wawancara Disepakati',
      'Wawancara Selesai',
      'Disetujui (Diadopsi)',
      'Ditolak',
      'Dibatalkan',
      'Dikembalikan',
    ];

export function AdminApplicationsPage() {
  const [status, setStatus] = useState<ApplicationStatus | 'semua'>('semua');
  const applications = useQuery({
    queryKey: ['applications', 'semua'],
    queryFn: () => api.applications.list('semua'),
  });

  const all = applications.data ?? [];
  const rows = status === 'semua' ? all : all.filter((row) => row.status === status);

  return (
    <div>
      <PageHeader
        title="Pengajuan adopsi"
        description="Baca cerita pemohon, hubungi lewat WhatsApp, lalu ubah statusnya."
      />
      <Toolbar>
        <FilterChips<ApplicationStatus | 'semua'>
          label="Status pengajuan"
          options={[
            { value: 'semua', label: 'Semua', count: all.length },
            ...statuses.map((value) => ({
              value,
              label: value,
              count: all.filter((row) => row.status === value).length,
            })),
          ]}
          value={status}
          onChange={setStatus}
        />
      </Toolbar>

      {applications.isPending ? <LoadingState label="Memuat pengajuan" rows={4} /> : null}
      {applications.isError ? (
        <ErrorState
          description="Pengajuan gagal dimuat."
          onRetry={() => void applications.refetch()}
        />
      ) : null}
      {applications.data && rows.length === 0 ? (
        <EmptyState
          title="Tidak ada pengajuan di sini"
          description="Pengajuan baru muncul setelah ada yang mengirim formulir dari profil kucing."
        />
      ) : null}

      {rows.length > 0 ? (
        <Table head={['Pemohon', 'Kucing', 'Tempat tinggal', 'Masuk', 'Status']}>
          {rows.map((row) => (
            <Tr key={row.id}>
              <Td>
                <Link
                  to={`/admin/pengajuan/${row.id}`}
                  className="font-semibold underline-offset-4 hover:underline"
                >
                  {row.applicant_name}
                </Link>
                <p className="text-[13px] text-mute">
                  {nomorLokal(row.whatsapp_number)}
                  {row.is_simulated ? ', data simulasi' : ''}
                </p>
              </Td>
              <Td className="font-medium">{row.cat_name}</Td>
              <Td>{row.city_or_address}</Td>
              <Td className="whitespace-nowrap">{tanggalSingkat(row.created_at)}</Td>
              <Td>
                <StatusTag status={row.status} />
              </Td>
            </Tr>
          ))}
        </Table>
      ) : null}
    </div>
  );
}
