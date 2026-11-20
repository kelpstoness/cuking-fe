import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader, ConfirmDelete, Th, Td } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { CatStatusPill } from '@/components/ui/StatusPill';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { EditIcon, PawIcon, TrashIcon } from '@/components/ui/icons';
import { tanggalSingkat } from '@/lib/format';
import type { Cat, CatStatus } from '@/types/domain';

export function AdminCatsPage() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<CatStatus | 'semua'>('semua');
  const [target, setTarget] = useState<Cat | null>(null);
  const queryClient = useQueryClient();
  const toast = useToast();

  const cats = useQuery({
    queryKey: ['cats', 'admin', q, status],
    queryFn: () => api.cats.list({ q, status, per_page: 100 }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.cats.remove(id),
    onSuccess: () => {
      toast.show('Data kucing dihapus.');
      setTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['cats'] });
    },
    onError: () => toast.show('Gagal menghapus data kucing.', 'gagal'),
  });

  return (
    <div>
      <PageHeader
        title="Kucing"
        description="Profil yang tampil di katalog publik. Status menentukan apakah tombol ajukan adopsi muncul."
        action={<ButtonLink to="/admin/kucing/baru">Tambah kucing</ButtonLink>}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-[1.6fr_1fr]">
        <Input label="Cari nama atau sifat" value={q} onChange={(event) => setQ(event.target.value)} />
        <Select label="Status" value={status} onChange={(event) => setStatus(event.target.value as CatStatus | 'semua')}>
          <option value="semua">Semua status</option>
          <option value="Tersedia">Tersedia</option>
          <option value="Hanya di Kafe">Hanya di kafe</option>
          <option value="Diadopsi">Diadopsi</option>
        </Select>
      </div>

      {cats.isPending ? <LoadingState label="Memuat data kucing" rows={5} /> : null}
      {cats.isError ? (
        <ErrorState description="Data kucing gagal dimuat." onRetry={() => void cats.refetch()} />
      ) : null}

      {cats.data && cats.data.items.length === 0 ? (
        <EmptyState
          icon={<PawIcon size={36} />}
          title="Belum ada data kucing"
          description="Tambahkan profil kucing pertama supaya muncul di katalog publik."
          action={<ButtonLink to="/admin/kucing/baru">Tambah kucing</ButtonLink>}
        />
      ) : null}

      {cats.data && cats.data.items.length > 0 ? (
        <div className="card-flat overflow-x-auto">
          <p className="border-b border-brown/10 px-3 py-2 text-xs text-brown-muted">
            {cats.data.items.length} profil ditampilkan
          </p>
          <table className="w-full min-w-[46rem] border-collapse">
            <thead>
              <tr>
                <Th>Nama</Th>
                <Th>Status</Th>
                <Th>Usia</Th>
                <Th>Energi (1-5)</Th>
                <Th>Diperbarui</Th>
                <Th className="text-right">Aksi</Th>
              </tr>
            </thead>
            <tbody>
              {cats.data.items.map((cat) => (
                <tr key={cat.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <img
                        src={cat.photos[0]?.photo_url ?? '/media/cats/tuna.webp'}
                        alt=""
                        className="size-10 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-semibold">{cat.name}</p>
                        <p className="text-xs text-brown-muted">
                          {cat.gender} · {cat.personality_tags.slice(0, 2).join(', ')}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <CatStatusPill status={cat.status} />
                  </Td>
                  <Td>{cat.age_display}</Td>
                  <Td className="tabular-nums">{cat.energy_score}/5</Td>
                  <Td>{tanggalSingkat(cat.updated_at)}</Td>
                  <Td>
                    <div className="flex justify-end gap-1">
                      <Link
                        to={`/admin/kucing/${cat.id}`}
                        className="grid size-11 place-items-center rounded-full text-brown hover:bg-sand"
                        aria-label={`Ubah data ${cat.name}`}
                      >
                        <EditIcon size={17} />
                      </Link>
                      <Button
                        variant="ghost"
                        className="size-11 rounded-full px-0"
                        onClick={() => setTarget(cat)}
                        aria-label={`Hapus data ${cat.name}`}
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
        title={target ? `Hapus ${target.name}?` : 'Hapus kucing?'}
        description="Profil akan hilang dari katalog publik."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
