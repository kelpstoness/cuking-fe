import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BabyIcon,
  CheckIcon,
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
import { api } from '@/lib/api';
import { PageHeader, Panel } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { StatusTag } from '@/components/ui/StatusTag';
import { statusLabel } from '@/lib/statusLabel';
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button';
import { FormError, Input, Textarea } from '@/components/ui/Field';
import { Dialog } from '@/components/ui/Dialog';
import { cn } from '@/lib/cn';
import { catPath } from '@/lib/catPath';
import { ApiError } from '@/types/api';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { hariTanggal, jamSingkat, nomorLokal, tanggal, waLink } from '@/lib/format';
import { TICKET_TRANSITIONS } from '@/types/domain';
import type { AdoptionApplication, ApplicationStatus, ScreeningSummary } from '@/types/domain';

/** Tombol langkah memakai kata kerja, supaya pengelola tidak perlu hafal nama status. */
const ACTION_LABEL: Partial<Record<ApplicationStatus, string>> = {
  'Jadwal Wawancara Disepakati': 'Jadwalkan wawancara',
  'Wawancara Selesai': 'Tandai wawancara selesai',
  'Disetujui (Diadopsi)': 'Setujui adopsi',
  Ditolak: 'Tolak pengajuan',
  Dibatalkan: 'Batalkan pengajuan',
  Dikembalikan: 'Catat kucing dikembalikan',
};

/** Keputusan yang menutup tiket. Tidak bisa diubah lagi, jadi diminta konfirmasi. */
const FINAL: ApplicationStatus[] = [
  'Disetujui (Diadopsi)',
  'Ditolak',
  'Dibatalkan',
  'Dikembalikan',
];

function StatusForm({ row }: { row: AdoptionApplication }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const next = TICKET_TRANSITIONS[row.status] ?? [];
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
  const [confirming, setConfirming] = useState(false);

  const changed = status !== row.status;
  // Catatan boleh disimpan tanpa mengubah status. cuking-be menerima PATCH tanpa status.
  const notesChanged = notes.trim() !== (row.admin_notes ?? '').trim();
  const scheduling = changed && status === 'Jadwal Wawancara Disepakati';
  const returning = changed && status === 'Dikembalikan';

  const update = useMutation({
    mutationFn: () =>
      api.applications.updateStatus(row.id, {
        status: changed ? status : undefined,
        admin_notes: notes,
        return_reason: returning ? reason : undefined,
        scheduled_interview_date: scheduling ? date : undefined,
        scheduled_interview_time: scheduling ? time : undefined,
      }),
    onSuccess: () => {
      setConfirming(false);
      toast.show(changed ? 'Status pengajuan diperbarui.' : 'Catatan tersimpan.');
      void queryClient.invalidateQueries({ queryKey: ['applications'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      void queryClient.invalidateQueries({ queryKey: ['application', row.id] });
    },
    onError: (cause) => {
      setConfirming(false);
      setError(cause instanceof ApiError ? `Gagal: ${cause.message}` : 'Status gagal diperbarui.');
    },
  });

  if (next.length === 0) {
    return (
      <Panel title="Keputusan" className="xl:sticky xl:top-6">
        <p className="leading-relaxed text-body">
          Tiket berstatus {statusLabel(row.status).toLowerCase()} sudah selesai dan tidak bisa
          diubah lagi.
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
          if (!changed && !notesChanged) return setError('Pilih langkah atau ubah catatan dulu.');
          if (returning && reason.trim().length === 0) {
            return setError('Tulis alasan kucing dikembalikan.');
          }
          if (scheduling && (!date || !time)) return setError('Isi tanggal dan jam wawancara.');
          setError(null);
          if (FINAL.includes(status)) return setConfirming(true);
          update.mutate();
        }}
      >
        <fieldset>
          <legend className="text-sm font-semibold text-ink">Langkah berikutnya</legend>
          <p className="mt-1 text-[13px] text-mute">
            Sekarang: {statusLabel(row.status)}. Pemohon melihat status ini di halaman akun.
          </p>
          <div className="mt-3 grid gap-2">
            {next.map((item) => {
              const picked = status === item;
              const danger = item === 'Ditolak' || item === 'Dibatalkan';
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={picked}
                  onClick={() => {
                    setStatus(picked ? row.status : item);
                    setError(null);
                  }}
                  className={cn(
                    'flex min-h-11 items-center justify-between gap-3 rounded-control border px-3.5 py-2.5 text-left text-[15px] font-semibold transition-colors',
                    picked
                      ? danger
                        ? 'border-brick bg-brick text-white'
                        : 'border-green bg-primary text-ink'
                      : danger
                        ? 'border-field bg-white text-brick hover:border-brick'
                        : 'border-field bg-white text-ink hover:border-green',
                  )}
                >
                  {ACTION_LABEL[item] ?? statusLabel(item)}
                  {picked ? <CheckIcon size={16} weight="bold" aria-hidden /> : null}
                </button>
              );
            })}
          </div>
        </fieldset>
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
        <Button
          type="submit"
          variant={status === 'Ditolak' || status === 'Dibatalkan' ? 'danger' : 'primary'}
          busy={update.isPending}
          disabled={!changed && !notesChanged}
        >
          {changed
            ? (ACTION_LABEL[status] ?? 'Simpan keputusan')
            : notesChanged
              ? 'Simpan catatan'
              : 'Pilih langkah dulu'}
        </Button>
      </form>
      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`${ACTION_LABEL[status] ?? statusLabel(status)}?`}
        description={`Status jadi "${statusLabel(status)}" dan tiket ini tidak bisa diubah lagi${
          status === 'Disetujui (Diadopsi)' ? ', kecuali dicatat dikembalikan' : ''
        }. Pemohon melihat perubahan ini di halaman akun.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              Kembali
            </Button>
            <Button
              variant={status === 'Disetujui (Diadopsi)' ? 'primary' : 'danger'}
              busy={update.isPending}
              onClick={() => update.mutate()}
            >
              {ACTION_LABEL[status] ?? 'Simpan'}
            </Button>
          </>
        }
      />
    </Panel>
  );
}

/** Pesan pembuka WhatsApp mengikuti tahap tiket. Pengelola tetap bisa mengubahnya di WhatsApp. */
function waMessage(row: AdoptionApplication): string {
  const hello = `Halo ${row.applicant_name}, kami dari Bilik Kucing soal pengajuan adopsi ${row.cat_name} (${row.ticket_code ?? 'tanpa kode'}).`;
  const proposed = row.proposed_interview_date
    ? ` Kamu mengusulkan ${hariTanggal(row.proposed_interview_date)}${
        row.proposed_interview_time
          ? `, ${jamSingkat(row.proposed_interview_time.slice(0, 5))}`
          : ''
      }.`
    : '';
  const scheduled = row.scheduled_interview_date
    ? `${hariTanggal(row.scheduled_interview_date)}${
        row.scheduled_interview_time
          ? `, ${jamSingkat(row.scheduled_interview_time.slice(0, 5))}`
          : ''
      }`
    : null;
  switch (row.status) {
    case 'Menunggu Konfirmasi WA':
      return `${hello} Pengajuanmu sudah kami baca dan kami ingin mengajak ngobrol langsung.${proposed} Apakah jadwal itu masih bisa?`;
    case 'Jadwal Wawancara Disepakati':
      return scheduled
        ? `${hello} Mengingatkan jadwal wawancara ${scheduled} di Bilik Kucing. Sampai bertemu.`
        : `${hello} Kami ingin memastikan jadwal wawancaranya.`;
    case 'Wawancara Selesai':
      return `${hello} Terima kasih sudah datang untuk wawancara. Kami kabari keputusannya lewat pesan ini.`;
    case 'Disetujui (Diadopsi)':
      return `${hello} Kami ingin menindaklanjuti adopsi ${row.cat_name}.`;
    default:
      return hello;
  }
}

const yaTidak = (value: boolean | null, yes: string, no: string) =>
  value === null ? '-' : value ? yes : no;

/** Jawaban screening pemohon, supaya alasan di balik flag terbaca tanpa menebak. */
function ScreeningAnswers({
  screening,
  scored,
}: {
  screening: ScreeningSummary | null;
  /** Ada skor kecocokan, berarti pemohon pernah screening walau jawabannya tidak terlampir. */
  scored: boolean;
}) {
  if (!screening) {
    return (
      <p className="mt-5 text-[15px] text-body">
        {scored
          ? 'Jawaban screening tidak ikut terkirim bersama pengajuan ini. Skornya ada di bawah.'
          : 'Pemohon mengajukan tanpa mengisi screening.'}
      </p>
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
                  className="mt-0.5 shrink-0 text-amber"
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
        error={application.error}
      />
    );
  }

  const row = application.data;
  const facts = [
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
      row.ai_match_score === null ? 'Tidak mengisi' : `${Math.round(row.ai_match_score)} dari 100`,
    ],
    ['Kode tiket', row.ticket_code ?? '-'],
    ...(row.return_reason ? [['Alasan dikembalikan', row.return_reason]] : []),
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
          {row.risk_level ? <RiskPanel row={row} /> : null}
          <ScreeningAnswers
            screening={row.screening ?? null}
            scored={row.ai_match_score !== null}
          />
          <dl className="mt-5 grid gap-x-8 gap-y-4 text-[15px] sm:grid-cols-2">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-mute">{label}</dt>
                <dd className="mt-0.5 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-7 text-xl">Alasan adopsi</h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-body">
            {row.adoption_reason ?? 'Tidak diisi.'}
          </p>
          {row.admin_notes ? (
            <>
              <h2 className="mt-6 text-xl">Catatan pengelola</h2>
              <p className="mt-2 max-w-2xl leading-relaxed text-body">{row.admin_notes}</p>
            </>
          ) : null}
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5">
            <ButtonAnchor href={waLink(row.whatsapp_number, waMessage(row))}>
              Hubungi lewat WhatsApp
            </ButtonAnchor>
            <Link
              to={catPath({ id: row.cat_id, name: row.cat_name, cat_code: row.cat_code })}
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
