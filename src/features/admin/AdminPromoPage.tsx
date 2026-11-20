import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader, ConfirmDelete } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';
import { Checkbox, Input } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { CalendarIcon, TrashIcon } from '@/components/ui/icons';
import { tanggal } from '@/lib/format';
import type { Promo } from '@/types/domain';

export function AdminPromoPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('/media/menu/drink-1.webp');
  const [start, setStart] = useState('2026-11-01');
  const [end, setEnd] = useState('2026-12-31');
  const [active, setActive] = useState(false);
  const [target, setTarget] = useState<Promo | null>(null);

  const promos = useQuery({ queryKey: ['promos', 'admin'], queryFn: () => api.promos.list(false) });

  const create = useMutation({
    mutationFn: () =>
      api.promos.create({
        title,
        image_url: imageUrl,
        start_date: start,
        end_date: end,
        is_active: active,
      }),
    onSuccess: () => {
      toast.show('Promo disimpan.');
      setTitle('');
      void queryClient.invalidateQueries({ queryKey: ['promos'] });
    },
    onError: () => toast.show('Gagal menyimpan promo.', 'gagal'),
  });

  const toggle = useMutation({
    mutationFn: (row: Promo) => api.promos.update(row.id, { is_active: !row.is_active }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['promos'] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.promos.remove(id),
    onSuccess: () => {
      toast.show('Promo dihapus.');
      setTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['promos'] });
    },
  });

  return (
    <div>
      <PageHeader
        title="Promo"
        description="Promo hanya tampil di halaman publik kalau statusnya aktif dan tanggal berakhirnya belum lewat."
      />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (title.trim().length < 4) {
            toast.show('Judul promo minimal 4 karakter.', 'gagal');
            return;
          }
          create.mutate();
        }}
        className="card-flat mb-5 grid gap-3 p-4 lg:grid-cols-2"
      >
        <Input label="Judul promo" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <Input label="URL gambar" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} />
        <Input label="Berlaku mulai" type="date" value={start} onChange={(event) => setStart(event.target.value)} />
        <Input label="Sampai" type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
        <Checkbox label="Aktifkan sekarang" checked={active} onChange={(event) => setActive(event.target.checked)} />
        <div className="flex items-end justify-end">
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? 'Menyimpan' : 'Tambah promo'}
          </Button>
        </div>
      </form>

      {promos.isPending ? <LoadingState label="Memuat promo" rows={3} /> : null}
      {promos.isError ? <ErrorState description="Promo gagal dimuat." onRetry={() => void promos.refetch()} /> : null}
      {promos.data && promos.data.length === 0 ? (
        <EmptyState
          icon={<CalendarIcon size={34} />}
          title="Belum ada promo"
          description="Halaman publik akan menampilkan pesan bahwa belum ada promo aktif. Tambahkan promo kalau sudah ada yang berjalan."
        />
      ) : null}

      {promos.data && promos.data.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {promos.data.map((row) => (
            <li key={row.id} className="overflow-hidden rounded-[10px] border border-brown/12 bg-paper">
              <img src={row.image_url} alt="" className="aspect-video w-full object-cover" />
              <div className="p-4">
                <p className="font-semibold text-brown">{row.title}</p>
                <p className="mt-1 text-xs text-brown-muted">
                  {tanggal(row.start_date)} sampai {tanggal(row.end_date)}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggle.mutate(row)}
                    className={
                      row.is_active
                        ? 'min-h-10 rounded-[4px] bg-tosca px-3 text-xs font-bold text-brown'
                        : 'min-h-10 rounded-[4px] bg-sand px-3 text-xs font-bold text-brown'
                    }
                  >
                    {row.is_active ? 'Aktif' : 'Nonaktif'}
                  </button>
                  <Button
                    variant="ghost"
                    className="ml-auto size-11 rounded-full px-0"
                    onClick={() => setTarget(row)}
                    aria-label={`Hapus promo ${row.title}`}
                  >
                    <TrashIcon size={17} />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <ConfirmDelete
        open={Boolean(target)}
        title="Hapus promo?"
        description="Promo akan hilang dari daftar dan halaman publik."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
