import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader, ConfirmDelete, Th, Td } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { BowlIcon, TrashIcon } from '@/components/ui/icons';
import { rupiah } from '@/lib/format';
import type { Menu } from '@/types/domain';

const categories = ['Kopi Signature', 'Espresso', 'Tea & Fruity', 'Makanan', 'Snack & Dessert'];

export function AdminMenuPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [name, setName] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [price, setPrice] = useState('');
  const [target, setTarget] = useState<Menu | null>(null);

  const menus = useQuery({ queryKey: ['menus'], queryFn: () => api.menus.list() });

  const create = useMutation({
    mutationFn: () => api.menus.create({ name, category, price: Number(price), is_available: true }),
    onSuccess: () => {
      toast.show('Menu ditambahkan.');
      setName('');
      setPrice('');
      void queryClient.invalidateQueries({ queryKey: ['menus'] });
    },
    onError: () => toast.show('Gagal menambah menu.', 'gagal'),
  });

  const toggle = useMutation({
    mutationFn: (row: Menu) => api.menus.update(row.id, { is_available: !row.is_available }),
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
      <PageHeader title="Menu" description="Harga dan ketersediaan yang tampil di halaman menu publik." />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim() || Number(price) <= 0) {
            toast.show('Nama dan harga wajib diisi.', 'gagal');
            return;
          }
          create.mutate();
        }}
        className="card-flat mb-5 grid gap-3 p-4 sm:grid-cols-[1.4fr_1fr_0.8fr_auto] sm:items-end"
      >
        <Input label="Nama menu" value={name} onChange={(event) => setName(event.target.value)} required />
        <Select label="Kategori" value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
        <Input
          label="Harga (Rp)"
          type="number"
          min={1000}
          step={1000}
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          required
        />
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? 'Menyimpan' : 'Tambah'}
        </Button>
      </form>

      {menus.isPending ? <LoadingState label="Memuat menu" rows={6} /> : null}
      {menus.isError ? <ErrorState description="Menu gagal dimuat." onRetry={() => void menus.refetch()} /> : null}
      {menus.data && menus.data.length === 0 ? (
        <EmptyState
          icon={<BowlIcon size={36} />}
          title="Menu masih kosong"
          description="Tambahkan menu pertama lewat form di atas. Data ini yang tampil di halaman menu publik."
        />
      ) : null}

      {menus.data && menus.data.length > 0 ? (
        <div className="card-flat overflow-x-auto">
          <table className="w-full min-w-[32rem] border-collapse">
            <thead>
              <tr>
                <Th>Nama</Th>
                <Th>Kategori</Th>
                <Th>Harga</Th>
                <Th>Ketersediaan</Th>
                <Th className="text-right">Aksi</Th>
              </tr>
            </thead>
            <tbody>
              {menus.data.map((row) => (
                <tr key={row.id}>
                  <Td className="font-semibold">{row.name}</Td>
                  <Td>{row.category}</Td>
                  <Td className="tabular-nums">{rupiah(row.price)}</Td>
                  <Td>
                    <button
                      type="button"
                      onClick={() => toggle.mutate(row)}
                      className={
                        row.is_available
                          ? 'rounded-full bg-tosca px-3 py-1 text-xs font-bold text-brown'
                          : 'rounded-full bg-sand px-3 py-1 text-xs font-bold text-brown-muted'
                      }
                    >
                      {row.is_available ? 'Tersedia' : 'Habis'}
                    </button>
                  </Td>
                  <Td>
                    <div className="text-right">
                      <Button
                        variant="ghost"
                        className="size-11 rounded-full px-0"
                        onClick={() => setTarget(row)}
                        aria-label={`Hapus ${row.name}`}
                      >
                        <TrashIcon size={17} />
                      </Button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <ConfirmDelete
        open={Boolean(target)}
        title={target ? `Hapus ${target.name}?` : 'Hapus menu?'}
        description="Menu akan hilang dari halaman publik."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
