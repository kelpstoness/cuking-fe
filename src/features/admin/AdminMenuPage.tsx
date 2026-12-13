import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SheetImport } from '@/features/admin/SheetImport';
import { api } from '@/lib/api';
import {
  ConfirmDelete,
  PageHeader,
  Panel,
  RowActions,
  Table,
  Td,
  Tr,
} from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { Button, IconButton } from '@/components/ui/Button';
import { Input, Select, Switch } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { TrashIcon } from '@phosphor-icons/react';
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
    mutationFn: () =>
      api.menus.create({ name, category, price: Number(price), is_available: true }),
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
      <PageHeader
        title="Menu"
        description="Harga dan ketersediaan yang tampil di halaman menu publik."
        action={
          <SheetImport
            noun="menu"
            queryKey="menus"
            template={() => api.menus.template()}
            importFile={(file) => api.menus.importFile(file)}
          />
        }
      />

      <Panel className="mb-5">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim() || Number(price) <= 0) {
              toast.show('Nama dan harga wajib diisi.', 'gagal');
              return;
            }
            create.mutate();
          }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_0.8fr_auto] lg:items-end"
        >
          <Input
            label="Nama menu"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <Select
            label="Kategori"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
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
          <Button type="submit" busy={create.isPending} className="min-h-12">
            Tambah menu
          </Button>
        </form>
      </Panel>

      {menus.isPending ? <LoadingState label="Memuat menu" rows={6} /> : null}
      {menus.isError ? (
        <ErrorState description="Menu gagal dimuat." onRetry={() => void menus.refetch()} />
      ) : null}
      {menus.data && menus.data.length === 0 ? (
        <EmptyState
          title="Menu masih kosong"
          description="Tambahkan menu pertama lewat formulir di atas."
        />
      ) : null}

      {menus.data && menus.data.length > 0 ? (
        <Table head={['Nama', 'Kategori', 'Harga', 'Tersedia', '']} minWidth="38rem">
          {menus.data.map((row) => (
            <Tr key={row.id}>
              <Td className="font-semibold">{row.name}</Td>
              <Td>{row.category}</Td>
              <Td className="whitespace-nowrap tabular-nums">{rupiah(row.price)}</Td>
              <Td>
                <Switch
                  label={`${row.name} tersedia`}
                  checked={row.is_available}
                  onChange={() => toggle.mutate(row)}
                />
              </Td>
              <Td>
                <RowActions>
                  <IconButton danger label={`Hapus ${row.name}`} onClick={() => setTarget(row)}>
                    <TrashIcon size={18} />
                  </IconButton>
                </RowActions>
              </Td>
            </Tr>
          ))}
        </Table>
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
