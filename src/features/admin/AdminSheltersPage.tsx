import { usePaged } from '@/lib/usePaged';
import { Pagination } from '@/components/ui/Pagination';
import { sizedPhoto } from '@/lib/catPhoto';
import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { HouseLineIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { ApiError } from '@/types/api';
import {
  ConfirmDelete,
  DetailDialog,
  PageHeader,
  Toolbar,
  ViewButton,
} from '@/features/admin/AdminUI';
import { Button, IconButton } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { ImageField } from '@/components/ui/ImageField';
import { Checkbox, FormError, Input, SearchField, Switch, Textarea } from '@/components/ui/Field';
import { FilterChips } from '@/components/ui/FilterChips';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import type { Shelter, ShelterDraft } from '@/types/domain';

type Filter = 'semua' | 'aktif' | 'nonaktif';

const empty: ShelterDraft = {
  name: '',
  story: '',
  contact_info: '',
  photo_url: '',
  is_active: true,
};

function ShelterForm({ shelter, onClose }: { shelter: Shelter | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [draft, setDraft] = useState<ShelterDraft>(shelter ?? empty);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const set = (patch: Partial<ShelterDraft>) => setDraft((prev) => ({ ...prev, ...patch }));

  const save = useMutation({
    mutationFn: () => {
      const body: ShelterDraft = {
        name: draft.name.trim(),
        story: draft.story.trim(),
        contact_info: draft.contact_info || null,
        photo_url: draft.photo_url || null,
        is_active: draft.is_active,
      };
      return shelter
        ? api.shelters.update(shelter.id, body, file)
        : api.shelters.create(body, file);
    },
    onSuccess: () => {
      toast.show(shelter ? 'Shelter diperbarui.' : 'Shelter ditambahkan.');
      void queryClient.invalidateQueries({ queryKey: ['shelters'] });
      onClose();
    },
    onError: () => setError('Shelter gagal disimpan. Cek isian, lalu coba lagi.'),
  });

  return (
    <Dialog
      open
      size="md"
      onClose={onClose}
      title={shelter ? `Ubah ${shelter.name}` : 'Tambah shelter'}
    >
      <form
        className="grid gap-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.name.trim().length < 2) return setError('Nama minimal 2 karakter.');
          if (draft.story.trim().length < 10) return setError('Cerita minimal 10 karakter.');
          setError(null);
          save.mutate();
        }}
      >
        <Input
          label="Nama"
          required
          maxLength={150}
          value={draft.name}
          onChange={(event) => set({ name: event.target.value })}
        />
        <Textarea
          label="Cerita"
          required
          hint="Tampil di halaman publik. Minimal 10 karakter."
          value={draft.story}
          onChange={(event) => set({ story: event.target.value })}
        />
        <Input
          label="Kontak"
          maxLength={150}
          value={draft.contact_info ?? ''}
          onChange={(event) => set({ contact_info: event.target.value })}
        />
        <ImageField
          label="Foto shelter"
          url={draft.photo_url ?? ''}
          onUrlChange={(url) => set({ photo_url: url })}
          file={file}
          onFileChange={setFile}
        />
        <Checkbox
          label="Shelter aktif"
          checked={draft.is_active}
          onChange={(event) => set({ is_active: event.target.checked })}
        />
        <FormError>{error}</FormError>
        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" busy={save.isPending}>
            Simpan shelter
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function AdminSheltersPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<Filter>('semua');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Shelter | 'baru' | null>(null);
  const [target, setTarget] = useState<Shelter | null>(null);
  const [viewing, setViewing] = useState<Shelter | null>(null);

  const shelters = useQuery({ queryKey: ['shelters'], queryFn: () => api.shelters.list() });
  const cats = useQuery({
    queryKey: ['cats', 'admin-all'],
    queryFn: () => api.cats.list({ sort: 'terbaru', per_page: 5000 }),
  });
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['shelters'] });

  const toggle = useMutation({
    mutationFn: (row: Shelter) => api.shelters.update(row.id, { is_active: !row.is_active }),
    onSuccess: refresh,
    onError: () => toast.show('Status shelter gagal diubah.', 'gagal'),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.shelters.remove(id),
    onSuccess: () => {
      toast.show('Shelter dihapus.');
      setTarget(null);
      refresh();
    },
    onError: () => toast.show('Shelter gagal dihapus.', 'gagal'),
  });
  const importFile = useMutation({
    mutationFn: (file: File) => api.shelters.importFile(file),
    onSuccess: (result) => {
      toast.show(`${result.imported_count} shelter diimpor.`);
      refresh();
    },
    onError: (error) =>
      toast.show(error instanceof ApiError ? error.message : 'Berkas gagal diimpor.', 'gagal'),
  });
  const template = useMutation({
    mutationFn: () => api.shelters.template(),
    onSuccess: ({ blob, name }) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      link.click();
      URL.revokeObjectURL(url);
    },
    onError: () => toast.show('Template gagal diunduh.', 'gagal'),
  });

  const all = shelters.data ?? [];
  const rows = all.filter(
    (row) =>
      (filter === 'semua' || row.is_active === (filter === 'aktif')) &&
      row.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const paged = usePaged(rows, `${filter}|${search}`, 9);
  const activeCount = all.filter((row) => row.is_active).length;

  return (
    <div>
      <PageHeader
        title="Shelter"
        description="Mitra asal kucing. Untuk menambah banyak sekaligus, isi template lalu impor."
        action={
          <>
            <Button variant="secondary" busy={template.isPending} onClick={() => template.mutate()}>
              Unduh template
            </Button>
            <Button
              variant="secondary"
              busy={importFile.isPending}
              onClick={() => fileRef.current?.click()}
            >
              Impor Excel
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              aria-label="Berkas impor shelter"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) importFile.mutate(file);
                event.target.value = '';
              }}
            />
            <Button onClick={() => setEditing('baru')}>Tambah shelter</Button>
          </>
        }
      />

      <Toolbar>
        <FilterChips<Filter>
          label="Status shelter"
          options={[
            { value: 'semua', label: 'Semua', count: all.length },
            { value: 'aktif', label: 'Aktif', count: activeCount },
            { value: 'nonaktif', label: 'Nonaktif', count: all.length - activeCount },
          ]}
          value={filter}
          onChange={setFilter}
        />
        <SearchField
          label="Cari nama shelter"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </Toolbar>

      {shelters.isPending ? <LoadingState label="Memuat shelter" /> : null}
      {shelters.isError ? (
        <ErrorState
          description="Shelter gagal dimuat."
          onRetry={() => void shelters.refetch()}
          error={shelters.error}
        />
      ) : null}
      {shelters.data && rows.length === 0 ? (
        <EmptyState
          title="Tidak ada shelter"
          description="Ubah saringan, atau tambahkan shelter baru."
        />
      ) : null}

      <ul className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {paged.items.map((row) => (
          <li
            key={row.id}
            className="flex flex-col overflow-hidden rounded-card border border-line bg-white"
          >
            {row.photo_url ? (
              <img
                src={sizedPhoto(row.photo_url, 640)}
                alt=""
                className="h-44 w-full object-cover"
              />
            ) : (
              <div className="flex h-44 flex-col items-center justify-center gap-1.5 bg-track text-[13px] text-mute">
                <HouseLineIcon size={28} aria-hidden />
                Belum ada foto
              </div>
            )}
            <div className="flex-1 p-5">
              <h2 className="font-sans text-lg leading-snug font-semibold tracking-normal">
                {row.name}
              </h2>
              {row.contact_info ? (
                <p className="mt-1 text-[13px] break-words text-mute">{row.contact_info}</p>
              ) : null}
              <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-body">{row.story}</p>
            </div>
            <div className="flex items-center gap-2 border-t border-line px-5 py-3">
              <p className="flex-1 text-sm font-semibold">
                {cats.data?.items.filter((cat) => cat.shelter_id === row.id).length ?? '-'} kucing
              </p>
              <Switch
                label={`${row.name} aktif`}
                checked={row.is_active}
                disabled={toggle.isPending}
                onChange={() => toggle.mutate(row)}
              />
              <ViewButton name={row.name} onClick={() => setViewing(row)} />
              <IconButton label={`Ubah ${row.name}`} onClick={() => setEditing(row)}>
                <PencilSimpleIcon size={18} />
              </IconButton>
              <IconButton danger label={`Hapus ${row.name}`} onClick={() => setTarget(row)}>
                <TrashIcon size={18} />
              </IconButton>
            </div>
          </li>
        ))}
      </ul>

      <Pagination {...paged.pagination} />

      {viewing ? (
        <DetailDialog
          title={viewing.name}
          image={viewing.photo_url}
          rows={[
            ['Status', viewing.is_active ? 'Aktif' : 'Nonaktif'],
            ['Kontak', viewing.contact_info || '-'],
            ['Cerita', viewing.story],
          ]}
          publicPath={viewing.is_active ? '/tentang' : undefined}
          onClose={() => setViewing(null)}
        />
      ) : null}
      {editing ? (
        <ShelterForm
          shelter={editing === 'baru' ? null : editing}
          onClose={() => setEditing(null)}
        />
      ) : null}
      <ConfirmDelete
        open={Boolean(target)}
        title={`Hapus ${target?.name ?? 'shelter'}?`}
        description="Kucing dari shelter ini tidak ikut terhapus."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
