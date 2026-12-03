import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { ApplicationStatusLabel } from '@/components/ui/StatusPill';
import { Button } from '@/components/ui/Button';
import { Select, Textarea } from '@/components/ui/Field';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { tanggal, waLink } from '@/lib/format';
import { WhatsAppIcon } from '@/components/ui/icons';
import type { ApplicationStatus } from '@/types/domain';

const statuses: ApplicationStatus[] = ['Baru', 'Ditinjau', 'Diterima', 'Ditolak', 'Dikembalikan'];

export function AdminApplicationDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const queryClient = useQueryClient();
  const settings = useSiteSettings();

  const application = useQuery({
    queryKey: ['application', id],
    queryFn: () => api.applications.get(id as string),
    enabled: Boolean(id),
  });

  const [status, setStatus] = useState<ApplicationStatus>('Ditinjau');
  const [notes, setNotes] = useState('');

  const update = useMutation({
    mutationFn: () => api.applications.updateStatus(id as string, status, notes),
    onSuccess: () => {
      toast.show('Status pengajuan diperbarui.');
      void queryClient.invalidateQueries({ queryKey: ['applications'] });
      void queryClient.invalidateQueries({ queryKey: ['application', id] });
    },
    onError: () => toast.show('Gagal memperbarui status.', 'gagal'),
  });

  if (application.isPending) return <LoadingState label="Memuat pengajuan" rows={4} />;
  if (application.isError || !application.data) {
    return <ErrorState description="Pengajuan tidak bisa dimuat." onRetry={() => void application.refetch()} />;
  }

  const row = application.data;

  return (
    <div>
      <PageHeader
        title={`Pengajuan ${row.cat_name}`}
        description={`Masuk ${tanggal(row.created_at)} dari ${row.city_or_address}`}
        action={
          <Link to="/admin/pengajuan" className="text-sm font-semibold text-brown underline underline-offset-4">
            Semua pengajuan
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="card-flat p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl text-brown">{row.applicant_name}</h2>
            <ApplicationStatusLabel status={row.status} />
            {row.is_simulated ? (
              <span className="rounded-[3px] bg-brown/10 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-brown-muted">
                Data simulasi
              </span>
            ) : null}
          </div>

          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-brown-muted">WhatsApp</dt>
              <dd className="font-semibold text-brown">{row.whatsapp_number}</dd>
            </div>
            <div>
              <dt className="text-brown-muted">Kota atau alamat</dt>
              <dd className="font-semibold text-brown">{row.city_or_address}</dd>
            </div>
            <div>
              <dt className="text-brown-muted">Rencana tempat tinggal</dt>
              <dd className="font-semibold text-brown">{row.question_3_answer}</dd>
            </div>
            <div>
              <dt className="text-brown-muted">Hasil saringan</dt>
              <dd className="font-semibold text-brown">
                {row.ai_match_score === null ? 'Tidak ada' : row.ai_match_score.toFixed(1)}
              </dd>
            </div>
          </dl>

          <div className="mt-5">
            <h3 className="text-lg text-brown">Cerita pemohon</h3>
            <p className="mt-1 text-sm leading-relaxed text-brown">{row.question_4_answer ?? '-'}</p>
          </div>

          <div className="mt-5">
            <h3 className="text-lg text-brown">Persetujuan data</h3>
            <p className="mt-1 text-sm text-brown">
              {row.is_consent_agreed ? 'Pemohon setuju datanya dipakai untuk peninjauan.' : 'Belum ada persetujuan.'}
            </p>
          </div>

          {row.admin_notes ? (
            <div className="mt-5 rounded-[var(--radius-field)] bg-sand px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-wide text-brown-muted">Catatan admin</p>
              <p className="mt-1 text-sm text-brown">{row.admin_notes}</p>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            {settings.data ? (
              <a
                href={waLink(row.whatsapp_number, `Halo ${row.applicant_name}, kami dari Bilik Kucing soal pengajuan adopsi ${row.cat_name}.`)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-brown px-4 text-sm font-semibold text-cream"
              >
                <WhatsAppIcon size={18} /> Hubungi pemohon
              </a>
            ) : null}
            <Link
              to={`/kucing/${row.cat_id}`}
              className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] border border-brown/25 px-4 text-sm font-semibold text-brown hover:bg-cream"
            >
              Lihat profil {row.cat_name}
            </Link>
          </div>
        </div>

        <div className="card-flat p-5">
          <h2 className="text-2xl text-brown">Ubah status</h2>
          <p className="mt-1 text-sm text-brown-muted">
            Status langsung terlihat oleh pemohon di halaman akun.
          </p>
          <div className="mt-4 flex flex-col gap-4">
            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as ApplicationStatus)}
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <Textarea
              label="Catatan untuk tim"
              hint="Tidak dikirim otomatis ke pemohon."
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
            {status === 'Dikembalikan' ? (
              <p className="text-xs text-brown-muted">
                Isi alasan pengembalian di catatan supaya tim data bisa memakai untuk analisis pola adopsi.
              </p>
            ) : null}
            <Button onClick={() => update.mutate()} disabled={update.isPending}>
              {update.isPending ? 'Menyimpan' : 'Simpan status'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
