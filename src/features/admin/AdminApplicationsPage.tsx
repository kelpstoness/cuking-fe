import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api, isMockMode } from '@/lib/api';
import { PageHeader, Table, Td, Toolbar, Tr } from '@/features/admin/AdminUI';
import { StatusTag } from '@/components/ui/StatusTag';
import { FilterChips } from '@/components/ui/FilterChips';
import { SearchField } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { nomorLokal, tanggalSingkat } from '@/lib/format';
import type { ApplicationStatus, RiskLevel } from '@/types/domain';

const risks: RiskLevel[] = ['Red Flag', 'Perlu Konfirmasi', 'Aman'];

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
  const [risk, setRisk] = useState<RiskLevel | 'semua'>('semua');
  const [q, setQ] = useState('');
  const applications = useQuery({
    queryKey: ['applications', 'semua'],
    queryFn: () => api.applications.list('semua'),
  });

  const all = applications.data ?? [];
  const term = q.trim().toLowerCase();
  const rows = all.filter(
    (row) =>
      (status === 'semua' || row.status === status) &&
      (risk === 'semua' || row.risk_level === risk) &&
      (!term ||
        [row.applicant_name, row.cat_name, row.ticket_code ?? '', row.whatsapp_number].some(
          (value) => value.toLowerCase().includes(term),
        )),
  );
  const hasRisk = all.some((row) => row.risk_level);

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
      <Toolbar>
        {hasRisk ? (
          <FilterChips<RiskLevel | 'semua'>
            label="Penilaian risiko"
            options={[
              { value: 'semua', label: 'Semua risiko' },
              ...risks.map((value) => ({
                value,
                label: value,
                count: all.filter((row) => row.risk_level === value).length,
              })),
            ]}
            value={risk}
            onChange={setRisk}
          />
        ) : null}
        <SearchField
          label="Cari pemohon, kucing, atau kode"
          value={q}
          onChange={(event) => setQ(event.target.value)}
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
        <Table
          label="Daftar pengajuan adopsi"
          head={['Pemohon', 'Kucing', 'Tempat tinggal', 'Masuk', 'Risiko', 'Status']}
        >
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
                {row.risk_level ? (
                  <span className="flex flex-col items-start gap-1">
                    <StatusTag status={row.risk_level} />
                    {row.red_flag_reasons?.length ? (
                      <span className="text-[13px] text-mute">
                        {row.red_flag_reasons.length} catatan
                      </span>
                    ) : null}
                  </span>
                ) : (
                  '-'
                )}
              </Td>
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
