import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircleIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { ApiError } from '@/types/api';
import { useAuth } from '@/features/auth/AuthContext';
import {
  ConfirmDelete,
  DetailDialog,
  PageHeader,
  RowActions,
  Table,
  Td,
  Toolbar,
  Tr,
  ViewButton,
} from '@/features/admin/AdminUI';
import { Button, IconButton } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormError, Input, SearchField, Select } from '@/components/ui/Field';
import { FilterChips } from '@/components/ui/FilterChips';
import { usePaged } from '@/lib/usePaged';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { initials, nomorLokal, tanggalSingkat } from '@/lib/format';
import type { Role, User, UserDraft } from '@/types/domain';

const PER_PAGE = 10;
const empty: UserDraft = {
  full_name: '',
  email: '',
  role: 'user',
  whatsapp_number: '',
  city_or_address: '',
  password: '',
};

function UserForm({ user, onClose }: { user: User | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<UserDraft>(
    user
      ? {
          full_name: user.full_name,
          email: user.email,
          role: user.role,
          whatsapp_number: user.whatsapp_number ?? '',
          city_or_address: user.city_or_address ?? '',
        }
      : empty,
  );
  const set = (patch: Partial<UserDraft>) => setDraft((prev) => ({ ...prev, ...patch }));

  const save = useMutation({
    mutationFn: () => (user ? api.users.update(user.id, draft) : api.users.create(draft)),
    onSuccess: () => {
      toast.show(user ? 'Pengguna diperbarui.' : 'Pengguna ditambahkan.');
      void queryClient.invalidateQueries({ queryKey: ['users'] });
      onClose();
    },
    onError: (cause) =>
      setError(
        cause instanceof ApiError && cause.status === 409
          ? 'Email ini sudah terdaftar.'
          : 'Pengguna gagal disimpan. Cek isian, lalu coba lagi.',
      ),
  });

  return (
    <Dialog
      open
      size="md"
      onClose={onClose}
      title={user ? `Ubah ${user.full_name}` : 'Tambah pengguna'}
    >
      <form
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.full_name.trim().length < 2) return setError('Nama minimal 2 karakter.');
          if (!/^\S+@\S+\.\S+$/.test(draft.email)) return setError('Format email belum benar.');
          if (!user && (draft.password ?? '').length < 6) {
            return setError('Kata sandi minimal 6 karakter.');
          }
          setError(null);
          save.mutate();
        }}
        noValidate
      >
        <Input
          label="Nama lengkap"
          required
          value={draft.full_name}
          onChange={(event) => set({ full_name: event.target.value })}
        />
        <Input
          label="Email"
          type="email"
          required
          value={draft.email}
          onChange={(event) => set({ email: event.target.value })}
        />
        <Select
          label="Peran"
          value={draft.role}
          onChange={(event) => set({ role: event.target.value as Role })}
        >
          <option value="user">Pengguna</option>
          <option value="admin">Admin</option>
        </Select>
        <Input
          label="Nomor WhatsApp"
          inputMode="tel"
          value={draft.whatsapp_number}
          onChange={(event) => set({ whatsapp_number: event.target.value })}
        />
        <Input
          label="Kota atau alamat"
          value={draft.city_or_address}
          onChange={(event) => set({ city_or_address: event.target.value })}
        />
        {!user ? (
          <Input
            label="Kata sandi awal"
            type="password"
            required
            autoComplete="new-password"
            hint="Minimal 6 karakter."
            value={draft.password}
            onChange={(event) => set({ password: event.target.value })}
          />
        ) : null}
        <div className="grid gap-4 sm:col-span-2">
          <FormError>{error}</FormError>
          <div className="flex justify-end gap-2.5">
            <Button variant="secondary" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" busy={save.isPending}>
              Simpan pengguna
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}

export function AdminUsersPage() {
  const { user: me } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [role, setRole] = useState<Role | 'semua'>('semua');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<User | 'baru' | null>(null);
  const [target, setTarget] = useState<User | null>(null);
  const [viewing, setViewing] = useState<User | null>(null);

  const users = useQuery({ queryKey: ['users', 'all'], queryFn: () => api.users.all() });
  const all = users.data ?? [];
  const term = search.trim().toLowerCase();
  const rows = all.filter(
    (row) =>
      (role === 'semua' || row.role === role) &&
      (!term ||
        `${row.full_name} ${row.email} ${row.whatsapp_number ?? ''} ${row.city_or_address ?? ''}`
          .toLowerCase()
          .includes(term)),
  );
  const paged = usePaged(rows, `${role}|${term}`, PER_PAGE);
  const remove = useMutation({
    mutationFn: (id: string) => api.users.remove(id),
    onSuccess: () => {
      toast.show('Pengguna dihapus.');
      setTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => toast.show('Pengguna gagal dihapus.', 'gagal'),
  });

  return (
    <div>
      <PageHeader
        title="Pengguna"
        description={
          users.data ? `${all.length} akun pengunjung dan admin.` : 'Akun pengunjung dan admin.'
        }
        action={<Button onClick={() => setEditing('baru')}>Tambah pengguna</Button>}
      />

      {all.length > 0 ? (
        <Toolbar>
          <FilterChips
            label="Peran"
            options={[
              { value: 'semua' as const, label: 'Semua', count: all.length },
              {
                value: 'user' as const,
                label: 'Pengguna',
                count: all.filter((row) => row.role === 'user').length,
              },
              {
                value: 'admin' as const,
                label: 'Admin',
                count: all.filter((row) => row.role === 'admin').length,
              },
            ]}
            value={role}
            onChange={setRole}
          />
          <SearchField
            label="Cari nama, email, WhatsApp, atau kota"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </Toolbar>
      ) : null}

      {users.isPending ? <LoadingState label="Memuat pengguna" rows={4} /> : null}
      {users.isError ? (
        <ErrorState
          description="Pengguna gagal dimuat."
          onRetry={() => void users.refetch()}
          error={users.error}
        />
      ) : null}
      {users.data && rows.length === 0 ? (
        <EmptyState
          title={all.length === 0 ? 'Belum ada pengguna' : 'Tidak ada pengguna yang cocok'}
          description={
            all.length === 0
              ? 'Akun muncul di sini setelah pengunjung mendaftar.'
              : 'Ubah kata kunci atau saringan peran.'
          }
        />
      ) : null}
      {rows.length > 0 ? (
        <>
          <Table
            label="Daftar pengguna"
            minWidth="56rem"
            head={['Nama', 'Peran', 'WhatsApp', 'Kota', 'Email', 'Bergabung', '']}
          >
            {paged.items.map((row) => (
              <Tr key={row.id}>
                <Td>
                  <div className="flex items-center gap-3">
                    <span
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-track text-[13px] font-semibold"
                      aria-hidden
                    >
                      {initials(row.full_name)}
                    </span>
                    <div>
                      <p className="font-semibold">{row.full_name}</p>
                      <p className="text-[13px] text-mute">{row.email}</p>
                    </div>
                  </div>
                </Td>
                <Td className={row.role === 'admin' ? 'font-semibold text-green' : undefined}>
                  {row.role === 'admin' ? 'Admin' : 'Pengguna'}
                </Td>
                <Td className="whitespace-nowrap tabular-nums">
                  {row.whatsapp_number ? nomorLokal(row.whatsapp_number) : '-'}
                </Td>
                <Td>{row.city_or_address ?? '-'}</Td>
                <Td className="whitespace-nowrap">
                  {row.is_email_verified ? (
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircleIcon size={16} className="text-green" aria-hidden />
                      Terverifikasi
                    </span>
                  ) : (
                    <span className="text-mute">Belum verifikasi</span>
                  )}
                </Td>
                <Td className="whitespace-nowrap">{tanggalSingkat(row.created_at)}</Td>
                <Td>
                  <RowActions>
                    <ViewButton name={row.full_name} onClick={() => setViewing(row)} />
                    <IconButton label={`Ubah ${row.full_name}`} onClick={() => setEditing(row)}>
                      <PencilSimpleIcon size={18} />
                    </IconButton>
                    {row.id !== me?.id ? (
                      <IconButton
                        danger
                        label={`Hapus ${row.full_name}`}
                        onClick={() => setTarget(row)}
                      >
                        <TrashIcon size={18} />
                      </IconButton>
                    ) : null}
                  </RowActions>
                </Td>
              </Tr>
            ))}
          </Table>
          <Pagination {...paged.pagination} />
        </>
      ) : null}

      {viewing ? (
        <DetailDialog
          title={viewing.full_name}
          rows={[
            ['Email', viewing.email],
            ['Status email', viewing.is_email_verified ? 'Terverifikasi' : 'Belum verifikasi'],
            ['Peran', viewing.role === 'admin' ? 'Admin' : 'Pengguna'],
            ['WhatsApp', viewing.whatsapp_number ? nomorLokal(viewing.whatsapp_number) : '-'],
            ['Kota', viewing.city_or_address ?? '-'],
            ['Bergabung', tanggalSingkat(viewing.created_at)],
          ]}
          onClose={() => setViewing(null)}
        />
      ) : null}
      {editing ? (
        <UserForm user={editing === 'baru' ? null : editing} onClose={() => setEditing(null)} />
      ) : null}
      <ConfirmDelete
        open={Boolean(target)}
        title={`Hapus akun ${target?.full_name ?? ''}?`}
        description="Pemiliknya tidak bisa masuk lagi dengan akun ini."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
