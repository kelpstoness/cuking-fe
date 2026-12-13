import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BabyIcon,
  CatIcon,
  ClockIcon,
  HouseLineIcon,
  PawPrintIcon,
  ShieldCheckIcon,
  TreeIcon,
  WarningCircleIcon,
  WarningIcon,
} from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';
import { api, isMockMode } from '@/lib/api';
import { PageHeader, Panel } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { StatusTag } from '@/components/ui/StatusTag';
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button';
import { FormError, Input, Select, Textarea } from '@/components/ui/Field';
import { ApiError } from '@/types/api';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { hariTanggal, jamSingkat, nomorLokal, tanggal, waLink } from '@/lib/format';
import { TICKET_TRANSITIONS } from '@/types/domain';
import type { AdoptionApplication, ApplicationStatus, ScreeningSummary } from '@/types/domain';

const mockStatuses: ApplicationStatus[] = [
  'Baru',
  'Ditinjau',
  'Diterima',
  'Ditolak',
  'Dikembalikan',
];

function StatusForm({ row }: { row: AdoptionApplication }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const next = isMockMode
    ? mockStatuses.filter((item) => item !== row.status)
    : (TICKET_TRANSITIONS[row.status] ?? []);
  const [status, setStatus] = useState<ApplicationStatus>(row.status);
  const [notes, setNotes] = useState(row.admin_notes ?? '');
  const [reason, setReason] = useState(row.return_reason ?? '');
  const [date, setDate] = useState(
    row.scheduled_interview_date ?? row.proposed_interview_date ?? '',
  );
  const [time, setTime] = useState(
    (row.scheduled_interview_time ?? row.proposed_interview_time ?? '').slice(0, 5),
  );
  const [error, setError] = useState<string | null>(null);

  const changed = status !== row.status;
  const scheduling = changed && status === 'Jadwal Wawancara Disepakati';
  const returning = changed && status === 'Dikembalikan';

  const update = useMutation({
    mutationFn: () =>
      api.applications.updateStatus(row.id, {
        status,
        admin_notes: notes,
        return_reason: returning ? reason : undefined,
        scheduled_interview_date: scheduling ? date : undefined,
        scheduled_interview_time: scheduling ? time : undefined,
      }),
    onSuccess: () => {
      toast.show('Status pengajuan diperbarui.');
      void queryClient.invalidateQueries({ queryKey: ['applications'] });
      void queryClient.invalidateQueries({ queryKey: ['application', row.id] });
    },
    onError: (cause) =>
      setError(cause instanceof ApiError ? `Gagal: ${cause.message}` : 'Status gagal diperbarui.'),
  });

  if (next.length === 0) {
    return (
      <Panel title="Keputusan" className="xl:sticky xl:top-6">
        <p className="leading-relaxed text-body">
          Tiket berstatus {row.status} sudah selesai dan tidak bisa diubah lagi.
        </p>
      </Panel>
    );
  }

  return (
    <Panel title="Keputusan" className="xl:sticky xl:top-6">
      <form
        className="grid gap-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (status === row.status) return setError('Pilih status berikutnya dulu.');
          if (returning && reason.trim().length === 0) {
            return setError('Tulis alasan kucing dikembalikan.');
          }
          if (scheduling && (!date || !time)) return setError('Isi tanggal dan jam wawancara.');
          setError(null);
          update.mutate();
        }}
      >
        <Select
          label="Ubah status ke"
          hint={`Sekarang: ${row.status}. Pemohon melihat status ini di halaman akun.`}
          value={status}
          onChange={(event) => setStatus(event.target.value as ApplicationStatus)}
        >
          <option value={row.status} disabled>
            Pilih status berikutnya
          </option>
          {next.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
        {scheduling ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Tanggal wawancara"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
            <Input
              label="Jam wawancara"
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
            />
          </div>
        ) : null}
        {returning ? (
          <Textarea
            label="Alasan dikembalikan"
            required
            hint="Wajib diisi. Dipakai tim data untuk membaca pola pengembalian."
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        ) : null}
        <Textarea
          label="Catatan untuk tim"
          hint="Tidak dikirim ke pemohon."
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
        <FormError>{error}</FormError>
        <Button type="submit" busy={update.isPending}>
          Simpan keputusan
        </Button>
      </form>
    </Panel>
  );
}

const yaTidak = (value: boolean | null, yes: string, no: string) =>
  value === null ? '-' : value ? yes : no;

/** Jawaban screening pemohon, supaya alasan di balik flag terbaca tanpa menebak. */
function ScreeningAnswers({ screening }: { screening: ScreeningSummary | null }) {
  if (!screening) {
    return (
      <p className="mt-5 text-[15px] text-body">Pemohon mengajukan tanpa mengisi screening.</p>
    );
  }
  const answers: [string, string, Icon][] = [
    ['Tempat tinggal', screening.housing_type ?? '-', HouseLineIcon],
    ['Area perawatan', screening.care_location.join(', ') || '-', TreeIcon],
    ['Kucing di rumah', screening.existing_cat_count ?? '-', CatIcon],
    ['Anak kecil di rumah', yaTidak(screening.has_children, 'Ada', 'Tidak ada'), BabyIcon],
    [
      'Pengalaman merawat kucing',
      yaTidak(screening.cat_experience, 'Sudah pernah', 'Belum pernah'),
      PawPrintIcon,
    ],
    [
      'Rumah kosong per hari',
      screening.daily_alone_hours ? `${screening.daily_alone_hours} jam` : '-',
      ClockIcon,
    ],
  ];
  return (
    <section className="mt-5">
      <h2 className="text-base font-semibold">Jawaban screening</h2>
      <dl className="mt-3 grid gap-x-8 gap-y-3 text-[15px] sm:grid-cols-2">
        {answers.map(([label, value, AnswerIcon]) => (
          <div key={label}>
            <dt className="flex items-center gap-1.5 text-sm text-mute">
              <AnswerIcon size={16} aria-hidden />
              {label}
            </dt>
            <dd className="mt-0.5 pl-5.5 font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Penilaian otomatis dari cuking-be. Bahan wawancara, bukan keputusan. */
function RiskPanel({ row }: { row: AdoptionApplication }) {
  const reasons = [...(row.red_flag_reasons ?? [])].sort((a, b) =>
    a.level === b.level ? 0 : a.level === 'red' ? -1 : 1,
  );
  return (
    <section className="mt-5 rounded-control border border-line bg-bone p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="text-base font-semibold">Penilaian otomatis</h2>
        {row.risk_level ? <StatusTag status={row.risk_level} /> : null}
      </div>
      {reasons.length > 0 ? (
        <ul className="mt-3 grid gap-2 text-[15px] leading-relaxed text-body">
          {reasons.map((reason, index) => (
            <li key={`${reason.field}-${index}`} className="flex gap-2.5">
              {reason.level === 'red' ? (
                <WarningCircleIcon
                  size={20}
                  weight="fill"
                  className="mt-0.5 shrink-0 text-brick"
                  aria-hidden
                />
              ) : (
                <WarningIcon
                  size={20}
                  weight="fill"
                  className="mt-0.5 shrink-0 text-tang"
                  aria-hidden
                />
              )}
              <span>
                <span className="sr-only">{reason.level === 'red' ? 'Merah: ' : 'Kuning: '}</span>
                {reason.message}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 flex items-center gap-2 text-[15px] text-body">
          <ShieldCheckIcon size={20} weight="fill" className="shrink-0 text-green" aria-hidden />
          Tidak ada catatan dari jawaban pemohon.
        </p>
      )}
      <p className="mt-3 text-sm text-mute">
        Dipakai sebagai bahan wawancara. Keputusan tetap di tangan pengelola.
      </p>
    </section>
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
          'Usulan jadwal wawancara',
          row.proposed_interview_date
            ? `${hariTanggal(row.proposed_interview_date)}, ${jamSingkat((row.proposed_interview_time ?? '').slice(0, 5))}`.replace(
                /, $/,
                '',
              )
            : '-',
        ],
        [
          'Jadwal disepakati',
          row.scheduled_interview_date
            ? `${hariTanggal(row.scheduled_interview_date)}, ${jamSingkat((row.scheduled_interview_time ?? '').slice(0, 5))}`.replace(
                /, $/,
                '',
              )
            : '-',
        ],
        [
          'Skor screening',
          row.ai_match_score === null
            ? 'Tidak mengisi'
            : `${Math.round(row.ai_match_score)} dari 100`,
        ],
        ['Kode tiket', row.ticket_code ?? '-'],
        ...(row.return_reason ? [['Alasan dikembalikan', row.return_reason]] : []),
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
          {live && row.risk_level ? <RiskPanel row={row} /> : null}
          {live ? <ScreeningAnswers screening={row.screening ?? null} /> : null}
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
