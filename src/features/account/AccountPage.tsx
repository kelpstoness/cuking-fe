import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthContext';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import { ApplicationStatusPill } from '@/components/ui/StatusPill';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { tanggal } from '@/lib/format';
import { TicketIcon } from '@/components/ui/icons';

export function AccountPage() {
  const { user, updateProfile, logout } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState(user?.full_name ?? '');
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp_number ?? '');
  const [city, setCity] = useState(user?.city_or_address ?? '');
  const [saving, setSaving] = useState(false);

  const applications = useQuery({
    queryKey: ['applications', 'mine'],
    queryFn: () => api.applications.mine(),
    enabled: Boolean(user),
  });

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-4xl text-brown">Belum masuk</h1>
        <p className="mt-3 text-brown-muted">Masuk untuk melihat status pengajuan adopsimu.</p>
        <ButtonLink to="/masuk" className="mt-6">
          Masuk
        </ButtonLink>
      </div>
    );
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ full_name: fullName, whatsapp_number: whatsapp, city_or_address: city });
      toast.show('Profil tersimpan.');
    } catch {
      toast.show('Profil gagal disimpan.', 'gagal');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl text-brown sm:text-5xl">Akun saya</h1>
          <p className="mt-2 text-brown-muted">{user.email}</p>
        </div>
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

      <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={save} className="card-flat flex flex-col gap-4 p-5">
          <h2 className="text-2xl text-brown">Data kontak</h2>
          <p className="-mt-2 text-sm text-brown-muted">
            Data ini dipakai untuk mengisi otomatis form adopsi.
          </p>
          <Input label="Nama lengkap" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          <Input
            label="Nomor WhatsApp"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            inputMode="tel"
            placeholder="08xxxxxxxxxx"
          />
          <Input label="Kota atau alamat" value={city} onChange={(e) => setCity(e.target.value)} />
          <Button type="submit" disabled={saving}>
            {saving ? 'Menyimpan' : 'Simpan perubahan'}
          </Button>
        </form>

        <section>
          <h2 className="text-2xl text-brown">Pengajuan adopsi</h2>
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
                description="Mulai dari kuis kecocokan, lalu ajukan adopsi dari profil kucing yang cocok."
                action={<ButtonLink to="/kuis">Isi kuis kecocokan</ButtonLink>}
              />
            ) : null}
            {applications.data && applications.data.length > 0 ? (
              <ul className="flex flex-col gap-3">
                {applications.data.map((application) => (
                  <li key={application.id} className="card-flat flex flex-wrap items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-brown">{application.cat_name}</p>
                      <p className="text-xs text-brown-muted">
                        Diajukan {tanggal(application.created_at)} · {application.city_or_address}
                      </p>
                    </div>
                    <ApplicationStatusPill status={application.status} />
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-4 text-xs text-brown-muted">
              Butuh ubah pengajuan? Hubungi pengelola lewat{' '}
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
