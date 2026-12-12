import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthContext';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import { ApplicationStatusLabel } from '@/components/ui/StatusPill';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { tanggal } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import { TicketIcon } from '@/components/ui/icons';

export function AccountPage() {
  const { user, updateProfile, logout } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState(user?.full_name ?? '');
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp_number ?? '');
  const [city, setCity] = useState(user?.city_or_address ?? '');
  const [saving, setSaving] = useState(false);

  usePageMeta(
    'Akun saya, Bilik Kucing',
    'Data kontak dan riwayat pengajuan adopsi kamu di Bilik Kucing.',
    { index: false },
  );

  const applications = useQuery({
    queryKey: ['applications', 'mine'],
    queryFn: () => api.applications.mine(),
    enabled: Boolean(user),
  });

  if (!user) {
    return (
      <div className="wrap py-16">
        <div className="mx-auto max-w-xl">
          <h1 className="display-xl text-ink">Belum masuk</h1>
          <p className="mt-3 text-ink-muted">Masuk untuk melihat status pengajuan adopsimu.</p>
          <ButtonLink to="/masuk" className="mt-6">
            Masuk
          </ButtonLink>
        </div>
      </div>
    );
  }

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
    <div className="wrap py-10 sm:py-14">
      <header className="border-t border-ink/20 pt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="text-xs font-semibold text-ink-muted">Akun</p>
          <p className="text-xs text-ink-muted">{user.email}</p>
        </div>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h1 className="display-xl text-ink">Akun saya</h1>
          <Button
            variant="ghost"
            onClick={() => {
              void logout();
              void queryClient.clear();
            }}
          >
            Keluar
          </Button>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={save} className="card-flat flex flex-col gap-4 p-5">
          <h2 className="text-2xl text-ink">Data kontak</h2>
          <p className="-mt-2 text-sm text-ink-muted">
            Dipakai untuk mengisi formulir adopsi otomatis.
          </p>
          <Input
            label="Nama lengkap"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
            required
          />
          <Input
            label="Nomor WhatsApp"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            inputMode="tel"
            autoComplete="tel"
            placeholder="08xxxxxxxxxx"
          />
          <Input
            label="Kota atau alamat"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            autoComplete="address-level2"
          />
          <Button type="submit" disabled={saving}>
            {saving ? 'Menyimpan' : 'Simpan perubahan'}
          </Button>
        </form>

        <section>
          <h2 className="text-2xl text-ink">Pengajuan kamu</h2>
          <div className="mt-4">
            {applications.isPending ? <LoadingState label="Memuat pengajuan" rows={2} /> : null}
            {applications.isError ? (
              <ErrorState
                description="Riwayat pengajuan gagal dimuat."
                onRetry={() => void applications.refetch()}
              />
            ) : null}
            {applications.data && applications.data.length === 0 ? (
              <EmptyState
                icon={<TicketIcon size={36} />}
                title="Belum ada pengajuan"
                description="Ceritakan dulu soal rumahmu, lalu ajukan dari profil kucing yang muncul."
                action={<ButtonLink to="/kuis">Isi kuis kecocokan</ButtonLink>}
              />
            ) : null}
            {applications.data && applications.data.length > 0 ? (
              <ul className="flex flex-col gap-3">
                {applications.data.map((application) => (
                  <li
                    key={application.id}
                    className="card-flat flex flex-wrap items-center gap-3 p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink">{application.cat_name}</p>
                      <p className="text-xs text-ink-muted">
                        Diajukan {tanggal(application.created_at)} · {application.city_or_address}
                      </p>
                    </div>
                    <ApplicationStatusLabel status={application.status} />
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-4 text-xs text-ink-muted">
              Butuh mengubah pengajuan? Hubungi pengelola lewat{' '}
              <Link to="/tentang" className="underline underline-offset-4">
                halaman kontak
              </Link>
              .
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
