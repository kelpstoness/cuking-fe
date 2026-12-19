import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CalendarCheckIcon,
  CatIcon,
  CheckIcon,
  HeartIcon,
  UserCircleIcon,
} from '@phosphor-icons/react';
import { useAuth } from '@/features/auth/AuthContext';
import { SignInMethods } from '@/features/account/SignInMethods';
import { localCatPhoto } from '@/features/home/heroCats';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import { StatusTag } from '@/components/ui/StatusTag';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Field';
import { PageHead } from '@/components/ui/PageHead';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { hariTanggal, initials, jamSingkat, tanggal } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import { cn } from '@/lib/cn';
import { CANCELLABLE_TICKET } from '@/types/domain';
import type { AdoptionApplication, ApplicationStatus, Reservation } from '@/types/domain';

const tabs = [
  { id: 'pengajuan', label: 'Pengajuan adopsi', Icon: HeartIcon },
  { id: 'reservasi', label: 'Reservasi', Icon: CalendarCheckIcon },
  { id: 'profil', label: 'Profil', Icon: UserCircleIcon },
] as const;

// Nama tahap kedua sama dengan label status "Menunggu konfirmasi WA" di sebelahnya.
const STAGES = ['Dikirim', 'Konfirmasi WA', 'Wawancara', 'Keputusan'];

/** Posisi tiket di alur adopsi. Tiket yang berhenti tidak diberi stepper. */
const stageOf: Partial<Record<ApplicationStatus, number>> = {
  'Menunggu Konfirmasi WA': 1,
  'Jadwal Wawancara Disepakati': 2,
  'Wawancara Selesai': 3,
  'Disetujui (Diadopsi)': 4,
};

function Stepper({ status }: { status: ApplicationStatus }) {
  const reached = stageOf[status];
  if (reached === undefined) return null;
  return (
    <ol aria-label="Tahap pengajuan" className="mt-3 grid max-w-md grid-cols-4">
      {STAGES.map((stage, index) => {
        const done = index < reached;
        const current = index === reached;
        return (
          <li
            key={stage}
            aria-current={current ? 'step' : undefined}
            className="relative flex flex-col items-center gap-1 text-center"
          >
            {/* Garis ke tahap berikutnya, dari tengah lingkaran ini ke tengah lingkaran sebelah. */}
            {index < STAGES.length - 1 ? (
              <span
                aria-hidden
                className={cn(
                  'absolute top-[11px] left-1/2 h-0.5 w-full',
                  index < reached ? 'bg-green' : 'bg-line',
                )}
              />
            ) : null}
            <span
              className={cn(
                'relative grid size-6 place-items-center rounded-full border-2 text-[11px] font-bold transition-colors',
                done && 'border-green bg-primary text-ink',
                current && 'border-green bg-white text-green',
                !done && !current && 'border-line bg-white text-mute',
              )}
            >
              {done ? <CheckIcon size={12} weight="bold" aria-hidden /> : index + 1}
            </span>
            <span
              className={cn(
                'text-[12px] leading-tight',
                done || current ? 'font-semibold text-ink' : 'text-mute',
              )}
            >
              {stage}
              <span className="sr-only">{done ? ', selesai' : current ? ', sekarang' : ''}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function CatThumb({ name }: { name: string }) {
  const photo = localCatPhoto(name, true);
  return photo ? (
    <img src={photo} alt="" className="size-14 shrink-0 rounded-photo object-cover" />
  ) : (
    <span className="grid size-14 shrink-0 place-items-center rounded-photo bg-track text-mute">
      <CatIcon size={26} aria-hidden />
    </span>
  );
}

type Tab = (typeof tabs)[number]['id'];

const row = 'flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line py-5';

function Applications() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [target, setTarget] = useState<AdoptionApplication | null>(null);
  const cancel = useMutation({
    mutationFn: (id: string) => api.applications.cancel(id),
    onSuccess: () => {
      toast.show('Pengajuan dibatalkan.');
      setTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
    onError: () => toast.show('Pengajuan gagal dibatalkan.', 'gagal'),
  });
  const applications = useQuery({
    queryKey: ['applications', 'mine'],
    queryFn: () => api.applications.mine(),
  });

  if (applications.isPending) return <LoadingState label="Memuat pengajuan" rows={2} />;
  if (applications.isError) {
    return (
      <ErrorState
        description="Pengajuanmu gagal dimuat."
        onRetry={() => void applications.refetch()}
        error={applications.error}
      />
    );
  }
  if (applications.data.length === 0) {
    return (
      <EmptyState
        title="Belum ada pengajuan"
        description="Buka profil kucing yang kamu suka, lalu kirim pengajuan dari sana."
        action={<ButtonLink to="/kucing?status=Tersedia">Lihat yang bisa diadopsi</ButtonLink>}
      />
    );
  }

  return (
    <>
      <ul className="border-b border-line">
        {applications.data.map((item) => {
          const interview = item.scheduled_interview_date
            ? `Wawancara ${hariTanggal(item.scheduled_interview_date)}${
                item.scheduled_interview_time
                  ? `, ${jamSingkat(item.scheduled_interview_time)}`
                  : ''
              }.`
            : null;
          return (
            <li key={item.id} className={cn(row, 'animate-rise')}>
              <CatThumb name={item.cat_name} />
              <div className="min-w-0 flex-1 basis-60">
                <Link
                  to={`/kucing/${item.cat_id}`}
                  className="font-display text-2xl font-extrabold underline-offset-4 hover:underline"
                >
                  {item.cat_name}
                </Link>
                <p className="mt-0.5 text-[15px] text-body">
                  Dikirim {tanggal(item.created_at)}
                  {item.ticket_code ? `. Kode ${item.ticket_code}` : ''}
                </p>
                {interview ? (
                  <p className="text-[15px] font-semibold text-ink">{interview}</p>
                ) : null}
                <Stepper status={item.status} />
              </div>
              <StatusTag status={item.status} />
              {CANCELLABLE_TICKET.includes(item.status) ? (
                <Button variant="secondary" size="sm" onClick={() => setTarget(item)}>
                  Batalkan
                </Button>
              ) : null}
            </li>
          );
        })}
      </ul>
      <Dialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={`Batalkan pengajuan ${target?.cat_name ?? ''}?`}
        description="Pengelola tidak akan memproses pengajuan ini lagi. Kamu bisa mengajukan ulang nanti."
        footer={
          <>
            <Button variant="secondary" onClick={() => setTarget(null)}>
              Kembali
            </Button>
            <Button
              variant="danger"
              busy={cancel.isPending}
              onClick={() => target && cancel.mutate(target.id)}
            >
              Batalkan pengajuan
            </Button>
          </>
        }
      />
    </>
  );
}

function Reservations() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [target, setTarget] = useState<Reservation | null>(null);
  const reservations = useQuery({
    queryKey: ['reservations', 'mine'],
    queryFn: () => api.reservations.mine(),
  });
  const cancel = useMutation({
    mutationFn: (id: string) => api.reservations.cancel(id),
    onSuccess: () => {
      toast.show('Reservasi dibatalkan.');
      setTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['reservations'] });
    },
    onError: () => toast.show('Reservasi gagal dibatalkan.', 'gagal'),
  });

  if (reservations.isPending) return <LoadingState label="Memuat reservasi" rows={2} />;
  if (reservations.isError) {
    return (
      <ErrorState
        description="Reservasimu gagal dimuat."
        onRetry={() => void reservations.refetch()}
        error={reservations.error}
      />
    );
  }
  if (reservations.data.length === 0) {
    return (
      <EmptyState
        title="Belum ada reservasi"
        description="Reservasi yang dibuat saat kamu masuk akan muncul di sini."
        action={<ButtonLink to="/reservasi">Reservasi meja</ButtonLink>}
      />
    );
  }

  return (
    <>
      <ul className="border-b border-line">
        {reservations.data.map((item) => (
          <li key={item.id} className={row}>
            <div className="min-w-0 flex-1 basis-64">
              <p className="font-display text-2xl font-extrabold">
                {hariTanggal(item.reservation_date)}, {jamSingkat(item.reservation_time)}
              </p>
              <p className="mt-0.5 text-[15px] text-body">
                {item.guest_count} orang{item.table_area ? `, ${item.table_area}` : ''}. Kode{' '}
                {item.reservation_code}
              </p>
            </div>
            <StatusTag status={item.status} />
            {item.status === 'Menunggu Konfirmasi' || item.status === 'Dikonfirmasi' ? (
              <Button variant="secondary" size="sm" onClick={() => setTarget(item)}>
                Batalkan
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
      <Dialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="Batalkan reservasi ini?"
        description={
          target
            ? `${hariTanggal(target.reservation_date)}, ${jamSingkat(target.reservation_time)} untuk ${target.guest_count} orang. Kamu bisa membuat reservasi baru kapan saja.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setTarget(null)}>
              Kembali
            </Button>
            <Button
              variant="danger"
              busy={cancel.isPending}
              onClick={() => target && cancel.mutate(target.id)}
            >
              Batalkan reservasi
            </Button>
          </>
        }
      />
    </>
  );
}

function Avatar() {
  const { user, uploadAvatar } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.show('Foto maksimal 2 MB.', 'gagal');
      return;
    }
    setBusy(true);
    try {
      await uploadAvatar(file);
      toast.show('Foto profil diganti.');
    } catch {
      toast.show('Foto profil gagal diunggah.', 'gagal');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      {user?.avatar_url ? (
        <img src={user.avatar_url} alt="" className="size-16 rounded-full object-cover" />
      ) : (
        <span className="grid size-16 place-items-center rounded-full bg-track font-display text-xl font-extrabold">
          {initials(user?.full_name ?? '')}
        </span>
      )}
      <label className="inline-flex min-h-11 cursor-pointer items-center rounded-control border-[1.5px] border-ink bg-white px-4 text-[15px] font-semibold hover:bg-track">
        {busy ? 'Mengunggah' : 'Ganti foto profil'}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={busy}
          onChange={(event) => void pick(event.target.files?.[0])}
        />
      </label>
    </div>
  );
}

function Profile() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [fullName, setFullName] = useState(user?.full_name ?? '');
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp_number ?? '');
  const [city, setCity] = useState(user?.city_or_address ?? '');
  const [saving, setSaving] = useState(false);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        full_name: fullName,
        whatsapp_number: whatsapp,
        city_or_address: city,
      });
      toast.show('Profil tersimpan.');
    } catch {
      toast.show('Profil gagal disimpan.', 'gagal');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid max-w-xl gap-12">
      <Avatar />
      <form onSubmit={(event) => void save(event)} className="grid gap-5">
        <p className="leading-relaxed text-body">
          Dipakai untuk mengisi formulir adopsi dan reservasi secara otomatis.
        </p>
        <Input
          label="Nama lengkap"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          autoComplete="name"
          minLength={2}
          required
        />
        <Input label="Email" value={user?.email ?? ''} disabled hint="Email tidak bisa diganti." />
        <Input
          label="Nomor WhatsApp"
          value={whatsapp}
          onChange={(event) => setWhatsapp(event.target.value)}
          inputMode="tel"
          autoComplete="tel"
        />
        <Input
          label="Kota atau alamat"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          autoComplete="address-level2"
        />
        <Button type="submit" busy={saving} className="justify-self-start">
          Simpan profil
        </Button>
      </form>
      <SignInMethods />
    </div>
  );
}

export function AccountPage() {
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  // Admin tidak mengajukan adopsi atau memesan meja, jadi yang tersisa hanya profilnya.
  const shown = user?.role === 'admin' ? tabs.filter((tab) => tab.id === 'profil') : tabs;
  const active: Tab = shown.find((tab) => tab.id === params.get('tab'))?.id ?? shown[0].id;

  usePageMeta('Akun saya, Bilik Kucing', undefined, { index: false });

  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead
        title={`Halo, ${user?.full_name.split(' ')[0] ?? ''}`}
        aside={
          <Button
            variant="secondary"
            onClick={() => {
              void logout().then(() => queryClient.clear());
            }}
          >
            Keluar
          </Button>
        }
      />

      <nav
        aria-label="Bagian akun"
        className="-mx-5 mt-8 flex [scrollbar-width:none] gap-7 overflow-x-auto border-b border-line px-5 md:mx-0 md:px-0"
      >
        {shown.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-current={active === tab.id ? 'page' : undefined}
            onClick={() => setParams({ tab: tab.id }, { replace: true })}
            className={cn(
              '-mb-px inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 font-semibold transition-colors',
              active === tab.id
                ? 'border-green text-green'
                : 'border-transparent text-body hover:text-ink',
            )}
          >
            <tab.Icon size={18} weight={active === tab.id ? 'fill' : 'regular'} aria-hidden />
            {tab.label}
          </button>
        ))}
      </nav>

      <div key={active} className="mt-8 animate-fade">
        {active === 'pengajuan' ? <Applications /> : null}
        {active === 'reservasi' ? <Reservations /> : null}
        {active === 'profil' ? <Profile /> : null}
      </div>
    </div>
  );
}
