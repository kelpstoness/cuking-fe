import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader, Th, Td } from '@/features/admin/AdminUI';
import { ApplicationStatusLabel } from '@/components/ui/StatusPill';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { tanggalSingkat } from '@/lib/format';
import { TicketIcon } from '@/components/ui/icons';
import type { ApplicationStatus } from '@/types/domain';

const filters: (ApplicationStatus | 'semua')[] = ['semua', 'Baru', 'Ditinjau', 'Diterima', 'Ditolak', 'Dikembalikan'];

export function AdminApplicationsPage() {
  const [status, setStatus] = useState<ApplicationStatus | 'semua'>('semua');
  const applications = useQuery({
    queryKey: ['applications', status],
    queryFn: () => api.applications.list(status),
  });

  return (
    <div>
      <PageHeader
        title="Pengajuan adopsi"
        description="Tinjau calon adopter, lalu ubah status. Pemohon dihubungi lewat WhatsApp."
      />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter status pengajuan">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={status === item}
            onClick={() => setStatus(item)}
            className={
              status === item
                ? 'min-h-11 rounded-[4px] bg-brown px-4 text-sm font-bold text-cream'
                : 'min-h-11 rounded-[4px] border border-brown/25 px-4 text-sm font-semibold text-brown hover:border-brown/50'
            }
          >
            {item === 'semua' ? 'Semua' : item}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {applications.isPending ? <LoadingState label="Memuat pengajuan" rows={4} /> : null}
        {applications.isError ? (
          <ErrorState description="Pengajuan gagal dimuat." onRetry={() => void applications.refetch()} />
        ) : null}
        {applications.data && applications.data.length === 0 ? (
          <EmptyState
            icon={<TicketIcon size={36} />}
            title="Belum ada pengajuan di status ini"
            description="Pengajuan baru muncul di sini setelah ada yang mengirim form adopsi dari halaman profil kucing."
          />
        ) : null}

        {applications.data && applications.data.length > 0 ? (
          <div className="card-flat overflow-x-auto">
            <table className="w-full min-w-[44rem] border-collapse">
              <thead>
                <tr>
                  <Th>Pemohon</Th>
                  <Th>Kucing</Th>
                  <Th>Masuk</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Aksi</Th>
                </tr>
              </thead>
              <tbody>
                {applications.data.map((row) => (
                  <tr key={row.id}>
                    <Td>
                      <p className="font-semibold">{row.applicant_name}</p>
                      <p className="text-xs text-brown-muted">
                        {row.whatsapp_number} · {row.city_or_address}
                      </p>
                    </Td>
                    <Td>{row.cat_name}</Td>
                    <Td>{tanggalSingkat(row.created_at)}</Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <ApplicationStatusLabel status={row.status} />
                        {row.is_simulated ? (
                          <span className="rounded-[3px] bg-brown/10 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-brown-muted">
                            Simulasi
                          </span>
                        ) : null}
                      </div>
                    </Td>
                    <Td>
                      <div className="text-right">
                        <Link
                          to={`/admin/pengajuan/${row.id}`}
                          className="text-sm font-semibold text-brown underline underline-offset-4"
                        >
                          Tinjau
                        </Link>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  );
}
