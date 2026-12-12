import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, isMockMode } from '@/lib/api';
import { PageHeader, Panel } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { StatusTag } from '@/components/ui/StatusTag';
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button';
import { Select, Textarea } from '@/components/ui/Field';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { nomorLokal, tanggal, waLink } from '@/lib/format';
import type { AdoptionApplication, ApplicationStatus } from '@/types/domain';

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

function StatusForm({ row }: { row: AdoptionApplication }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<ApplicationStatus>(row.status);
  const [notes, setNotes] = useState(row.admin_notes ?? '');

  const update = useMutation({
    mutationFn: () => api.applications.updateStatus(row.id, status, notes),
    onSuccess: () => {
      toast.show('Status pengajuan diperbarui.');
      void queryClient.invalidateQueries({ queryKey: ['applications'] });
      void queryClient.invalidateQueries({ queryKey: ['application', row.id] });
    },
    onError: () => toast.show('Status gagal diperbarui.', 'gagal'),
  });

  return (
    <Panel title="Keputusan" className="xl:sticky xl:top-6">
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          update.mutate();
        }}
      >
        <Select
          label="Status"
          hint="Terlihat pemohon di halaman akun."
          value={status}
          onChange={(event) => setStatus(event.target.value as ApplicationStatus)}
        >
          {statuses.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
        <Textarea
          label="Catatan untuk tim"
          hint={
            status === 'Dikembalikan'
              ? 'Tulis alasan kucing dikembalikan.'
              : 'Tidak dikirim ke pemohon.'
          }
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
        <Button type="submit" busy={update.isPending}>
          Simpan keputusan
        </Button>
      </form>
    </Panel>
  );
}

export function AdminApplicationDetailPage() {
  const { id } = useParams();
  const application = useQuery({
    queryKey: ['application', id],
    queryFn: () => api.applications.get(id as string),
    enabled: Boolean(id),
  });

  if (application.isPending) return <LoadingState label="Memuat pengajuan" rows={4} />;
  if (application.isError) {
    return (
      <ErrorState
        description="Pengajuan tidak bisa dimuat."
        onRetry={() => void application.refetch()}
      />
    );
  }

  const row = application.data;
  const live = row.source === 'live';
  const facts = live
    ? [
        ['WhatsApp', nomorLokal(row.whatsapp_number)],
        ['Kota atau alamat', row.city_or_address],
        ['Pekerjaan', row.occupation ?? '-'],
        ['Siap biaya perawatan', row.financial_readiness ?? '-'],
        ['Kucing lain sudah steril', row.existing_cats_sterilized ?? '-'],
        ['Kesiapan', row.readiness_level ?? '-'],
        [
          'Jadwal wawancara',
          row.proposed_interview_date
            ? `${row.proposed_interview_date} ${row.proposed_interview_time ?? ''}`.trim()
            : '-',
        ],
        [
          'Skor screening',
          row.ai_match_score === null
            ? 'Tidak mengisi'
            : `${Math.round(row.ai_match_score)} dari 100`,
        ],
        ['Jenis data', row.is_simulated ? 'Simulasi' : 'Asli'],
      ]
    : [
        ['WhatsApp', nomorLokal(row.whatsapp_number)],
        ['Kota atau alamat', row.city_or_address],
        ['Rencana tempat tinggal', row.question_3_answer],
        [
          'Skor screening',
          row.ai_match_score === null
            ? 'Tidak mengisi'
            : `${Math.round(row.ai_match_score)} dari 100`,
        ],
        ['Persetujuan data', row.is_consent_agreed ? 'Setuju' : 'Belum setuju'],
        ['Jenis data', row.is_simulated ? 'Simulasi' : 'Asli'],
      ];

  return (
    <div>
      <PageHeader
        title={`${row.applicant_name} untuk ${row.cat_name}`}
        description={`Masuk ${tanggal(row.created_at)}`}
        action={
          <ButtonLink to="/admin/pengajuan" variant="secondary">
            Semua pengajuan
          </ButtonLink>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Panel>
          <StatusTag status={row.status} />
          <dl className="mt-5 grid gap-x-8 gap-y-4 text-[15px] sm:grid-cols-2">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-mute">{label}</dt>
                <dd className="mt-0.5 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-7 text-xl">{live ? 'Alasan adopsi' : 'Rutinitas dan pengalaman'}</h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-body">
            {(live ? row.adoption_reason : row.question_4_answer) ?? 'Tidak diisi.'}
          </p>
          {live && row.admin_notes ? (
            <>
              <h2 className="mt-6 text-xl">Catatan pengelola</h2>
              <p className="mt-2 max-w-2xl leading-relaxed text-body">{row.admin_notes}</p>
            </>
          ) : null}
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5">
            <ButtonAnchor
              href={waLink(
                row.whatsapp_number,
                `Halo ${row.applicant_name}, kami dari Bilik Kucing soal pengajuan adopsi ${row.cat_name}.`,
              )}
            >
              Hubungi lewat WhatsApp
            </ButtonAnchor>
            <Link
              to={`/kucing/${row.cat_id}`}
              className="inline-flex min-h-11 items-center font-semibold text-green underline underline-offset-4"
            >
              Profil {row.cat_name}
            </Link>
          </div>
        </Panel>
        <StatusForm key={row.updated_at} row={row} />
      </div>
    </div>
  );
}
