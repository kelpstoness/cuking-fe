import { sizedPhoto } from '@/lib/catPhoto';
import { FilterChips } from '@/components/ui/FilterChips';
import { MenuForm } from '@/features/admin/MenuForm';
import { usePaged } from '@/lib/usePaged';
import { Pagination } from '@/components/ui/Pagination';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SheetImport } from '@/features/admin/SheetImport';
import { api } from '@/lib/api';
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
import { useToast } from '@/components/ui/Toast';
import { Button, IconButton } from '@/components/ui/Button';
import { SearchField, Switch } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { ForkKnifeIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { rupiah } from '@/lib/format';
import type { Menu } from '@/types/domain';

// Dipakai hanya kalau menu masih kosong. Selebihnya kategori diambil dari data.
const starterCategories = ['Minuman', 'Makanan', 'Paket Catroom'];

export function AdminMenuPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [target, setTarget] = useState<Menu | null>(null);
  const [viewing, setViewing] = useState<Menu | null>(null);
  const [editing, setEditing] = useState<Menu | 'baru' | null>(null);
  const [category, setCategory] = useState('semua');
  const [q, setQ] = useState('');

  const menus = useQuery({ queryKey: ['menus'], queryFn: () => api.menus.list() });
  const all = menus.data ?? [];
  const used = [...new Set(all.map((row) => row.category))].filter(Boolean);
  const bestSellerCount = all.filter((row) => row.is_best_seller).length;
  const needle = q.trim().toLowerCase();
  const rows = all.filter(
    (row) =>
      (category === 'semua' ||
        (category === '__best_seller__'
          ? Boolean(row.is_best_seller)
          : row.category === category)) &&
      [row.name, row.description ?? ''].some((text) => text.toLowerCase().includes(needle)),
  );
  // Menu kafe jarang lebih dari 50 item. Satu halaman penuh memudahkan menandai menu habis.
  const paged = usePaged(rows, `${category}|${q}`, 50);

  const toggle = useMutation({
    mutationFn: (row: Menu) => api.menus.update(row.id, { is_available: !row.is_available }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['menus'] }),
  });

  const toggleBestSeller = useMutation({
    mutationFn: (row: Menu) => api.menus.toggleBestSeller(row.id, !row.is_best_seller),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['menus'] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.menus.remove(id),
    onSuccess: () => {
      toast.show('Menu dihapus.');
      setTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['menus'] });
    },
  });

  return (
    <div>
      <PageHeader
        title="Menu"
        description="Harga dan ketersediaan yang tampil di halaman menu publik."
        action={
          <>
            <SheetImport
              noun="menu"
              queryKey="menus"
              template={() => api.menus.template()}
              importFile={(file) => api.menus.importFile(file)}
            />
            <Button onClick={() => setEditing('baru')}>Tambah menu</Button>
          </>
        }
      />

      {all.length > 0 ? (
        <Toolbar>
          <FilterChips
            label="Kategori menu"
            options={[
              { value: 'semua', label: 'Semua', count: all.length },
              ...(bestSellerCount > 0
                ? [{ value: '__best_seller__', label: 'Best seller', count: bestSellerCount }]
                : []),
              ...used.map((value) => ({
                value,
                label: value,
                count: all.filter((row) => row.category === value).length,
              })),
            ]}
            value={category}
            onChange={setCategory}
          />
          <SearchField label="Cari menu" value={q} onChange={(event) => setQ(event.target.value)} />
        </Toolbar>
      ) : null}

      {menus.isPending ? <LoadingState label="Memuat menu" rows={6} /> : null}
      {menus.isError ? (
        <ErrorState
          description="Menu gagal dimuat."
          onRetry={() => void menus.refetch()}
          error={menus.error}
        />
      ) : null}
      {menus.data && menus.data.length === 0 ? (
        <EmptyState
          title="Menu masih kosong"
          description="Tambahkan menu pertama, lengkap dengan harga dan fotonya."
          action={<Button onClick={() => setEditing('baru')}>Tambah menu</Button>}
        />
      ) : null}

      {all.length > 0 && rows.length === 0 ? (
        <EmptyState
          title="Tidak ada menu yang cocok"
          description="Ubah kata kunci atau kategorinya."
        />
      ) : null}

      {rows.length > 0 ? (
        <Table
          label="Daftar menu"
          head={['Nama', 'Kategori', 'Harga', 'Best seller', 'Tersedia', '']}
          minWidth="44rem"
        >
          {paged.items.map((row) => (
            <Tr key={row.id}>
              <Td>
                <div className="flex items-center gap-3">
                  {row.image_url ? (
                    <img
                      src={sizedPhoto(row.image_url, 160)}
                      alt=""
                      loading="lazy"
                      className="size-12 shrink-0 rounded-photo bg-track object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="grid size-12 shrink-0 place-items-center rounded-photo bg-track text-mute"
                    >
                      <ForkKnifeIcon size={20} />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold">{row.name}</p>
                    {row.description ? (
                      <p className="line-clamp-2 text-[13px] text-mute">{row.description}</p>
                    ) : null}
                  </div>
                </div>
              </Td>
              <Td>{row.category}</Td>
              <Td className="tabular-nums">
                <p className="whitespace-nowrap">{rupiah(row.price)}</p>
                {(row.variants?.length ?? 0) > 0 ? (
                  <p className="mt-0.5 text-xs text-mute">
                    {row.variants!.map((v) => `${v.label} ${rupiah(v.price)}`).join(' · ')}
                  </p>
                ) : null}
              </Td>
              <Td>
                <Switch
                  label={`${row.name} best seller`}
                  checked={Boolean(row.is_best_seller)}
                  onChange={() => toggleBestSeller.mutate(row)}
                />
              </Td>
              <Td>
                <Switch
                  label={`${row.name} tersedia`}
                  checked={row.is_available}
                  onChange={() => toggle.mutate(row)}
                />
              </Td>
              <Td>
                <RowActions>
                  <ViewButton name={row.name} onClick={() => setViewing(row)} />
                  <IconButton label={`Ubah ${row.name}`} onClick={() => setEditing(row)}>
                    <PencilSimpleIcon size={18} />
                  </IconButton>
                  <IconButton danger label={`Hapus ${row.name}`} onClick={() => setTarget(row)}>
                    <TrashIcon size={18} />
                  </IconButton>
                </RowActions>
              </Td>
            </Tr>
          ))}
        </Table>
      ) : null}

      <Pagination {...paged.pagination} />

      {viewing ? (
        <DetailDialog
          title={viewing.name}
          image={viewing.image_url}
          rows={[
            ['Kategori', viewing.category],
            ['Harga', rupiah(viewing.price)],
            ...(viewing.variants && viewing.variants.length > 0
              ? [
                  [
                    'Varian',
                    viewing.variants.map((v) => `${v.label}: ${rupiah(v.price)}`).join('\n'),
                  ] as [string, string],
                ]
              : []),
            ['Best seller', viewing.is_best_seller ? 'Ya' : 'Tidak'],
            ['Status', viewing.is_available ? 'Tersedia' : 'Habis'],
            ['Keterangan', viewing.description || '-'],
          ]}
          publicPath="/menu"
          onClose={() => setViewing(null)}
        />
      ) : null}
      {editing ? (
        <MenuForm
          menu={editing === 'baru' ? null : editing}
          categories={used.length > 0 ? used : starterCategories}
          onClose={() => setEditing(null)}
        />
      ) : null}
      <ConfirmDelete
        open={Boolean(target)}
        title={target ? `Hapus ${target.name}?` : 'Hapus menu?'}
        description="Menu hilang dari halaman publik."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
