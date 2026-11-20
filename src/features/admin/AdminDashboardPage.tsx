import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api, isMockMode } from '@/lib/api';
import { PageHeader } from '@/features/admin/AdminUI';
import { ApplicationStatusLabel } from '@/components/ui/StatusPill';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { ButtonLink } from '@/components/ui/Button';
import { tanggalSingkat } from '@/lib/format';

const waitDays = (iso: string) =>
  Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
import { ArrowRightIcon, PawIcon } from '@/components/ui/icons';

export function AdminDashboardPage() {
  const cats = useQuery({ queryKey: ['cats', 'admin-all'], queryFn: () => api.cats.list({ per_page: 100 }) });
  const applications = useQuery({ queryKey: ['applications', 'semua'], queryFn: () => api.applications.list('semua') });
  const feedback = useQuery({ queryKey: ['feedback'], queryFn: () => api.feedback.list() });

  const waiting = (applications.data ?? []).filter((row) => row.status === 'Baru' || row.status === 'Ditinjau');
  const available = (cats.data?.items ?? []).filter((cat) => cat.status === 'Tersedia').length;
  const avgRating = feedback.data?.length
    ? feedback.data.reduce((total, row) => total + row.rating, 0) / feedback.data.length
    : null;

  return (
    <div>
      <PageHeader
        title="Ringkasan"
        description="Antrean pengajuan yang menunggu keputusan, plus ringkasan isi situs."
        action={<ButtonLink to="/admin/pengajuan">Buka antrean pengajuan</ButtonLink>}
      />

      {applications.isError || cats.isError ? (
        <ErrorState
          description="Sebagian data admin gagal dimuat. Coba muat ulang halaman."
          onRetry={() => {
            void applications.refetch();
            void cats.refetch();
          }}
        />
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="card-flat p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl text-brown">Menunggu keputusan</h2>
            <Link to="/admin/pengajuan" className="inline-flex items-center gap-1 text-sm font-bold text-brown hover:underline">
              Semua pengajuan <ArrowRightIcon size={15} />
            </Link>
          </div>

          <div className="mt-4">
            {applications.isPending ? <LoadingState label="Memuat pengajuan" rows={3} /> : null}
            {applications.data && waiting.length === 0 ? (
              <div className="rounded-[var(--radius-field)] bg-tosca-soft px-4 py-8 text-center">
                <PawIcon size={28} />
                <p className="mt-2 font-semibold text-brown">Tidak ada pengajuan baru</p>
                <p className="mt-1 text-sm text-brown-muted">
                  Semua pengajuan sudah diputuskan. Pengajuan baru akan muncul di sini.
                </p>
              </div>
            ) : null}
            {waiting.length > 0 ? (
              <ul className="divide-y divide-brown/12">
                {waiting.map((row) => (
                  <li key={row.id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-brown">
                        {row.applicant_name} untuk {row.cat_name}
                      </p>
                      <p className="text-xs text-brown-muted">
                        Masuk {tanggalSingkat(row.created_at)} · menunggu {waitDays(row.created_at)} hari
                        {row.is_simulated ? ' · data simulasi' : ''}
                      </p>
                    </div>
                    <ApplicationStatusLabel status={row.status} />
                    <Link
                      to={`/admin/pengajuan/${row.id}`}
                      className="text-sm font-semibold text-brown underline underline-offset-4"
                    >
                      Tinjau
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>

        <section className="card-flat flex flex-col gap-5 p-5">
          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex items-baseline justify-between gap-3 border-b border-brown/10 pb-2">
              <dt className="text-brown-muted">Profil kucing</dt>
              <dd className="font-semibold tabular-nums text-brown">
                {cats.data?.total ?? 0} · {available} dibuka
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-b border-brown/10 pb-2">
              <dt className="text-brown-muted">Ulasan</dt>
              <dd className="font-semibold tabular-nums text-brown">
                {avgRating === null ? 'belum ada' : `${avgRating.toFixed(1)} dari ${feedback.data?.length ?? 0}`}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-brown">
            <Link to="/admin/kucing" className="underline decoration-brown/30 underline-offset-4 hover:decoration-brown">
              Kelola kucing
            </Link>
            <Link to="/admin/ulasan" className="underline decoration-brown/30 underline-offset-4 hover:decoration-brown">
              Lihat ulasan
            </Link>
          </div>

          {isMockMode ? (
            <p className="text-xs text-brown-muted">Data contoh dari penyimpanan browser, bukan produksi.</p>
          ) : null}
        </section>
      </div>
    </div>
  );
}
