import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import {
  ConfirmDelete,
  PageHeader,
  RowActions,
  Table,
  Td,
  Toolbar,
  Tr,
} from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { StatusTag } from '@/components/ui/StatusTag';
import { ButtonLink, IconButton, IconLink } from '@/components/ui/Button';
import { SearchField } from '@/components/ui/Field';
import { FilterChips } from '@/components/ui/FilterChips';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { catPhotoThumb, primaryPhoto, sizedPhoto } from '@/lib/catPhoto';
import { tanggalSingkat, usia } from '@/lib/format';
import { ApiError } from '@/types/api';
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
    onError: (error) => {
      setTarget(null);
      // Kucing yang punya riwayat pengajuan dikunci database supaya riwayatnya
      // tidak hilang. Backend saat ini membalas 500 untuk kasus ini (nanti 409).
      toast.show(
        error instanceof ApiError && (error.status === 409 || error.status === 500)
          ? 'Kucing ini punya riwayat pengajuan adopsi, jadi tidak bisa dihapus. Ubah statusnya saja.'
          : 'Gagal menghapus data kucing.',
        'gagal',
      );
    },
  });

  return (
    <div>
      <PageHeader
        title="Kucing"
        description="Hanya kucing berstatus Tersedia yang bisa diajukan untuk adopsi."
        action={<ButtonLink to="/admin/kucing/baru">Tambah kucing</ButtonLink>}
      />

      <Toolbar>
        <FilterChips<CatStatus | 'semua'>
          label="Status kucing"
          options={[
            { value: 'semua', label: 'Semua' },
            { value: 'Tersedia', label: 'Tersedia' },
            { value: 'Dalam proses', label: 'Dalam proses' },
            { value: 'Hanya di Kafe', label: 'Hanya di kafe' },
            { value: 'Diadopsi', label: 'Diadopsi' },
          ]}
          value={status}
          onChange={setStatus}
        />
        <SearchField
          label="Cari nama atau sifat"
          value={q}
          onChange={(event) => setQ(event.target.value)}
        />
      </Toolbar>

      {cats.isPending ? <LoadingState label="Memuat data kucing" rows={5} /> : null}
      {cats.isError ? (
        <ErrorState
          description="Data kucing gagal dimuat."
          onRetry={() => void cats.refetch()}
          error={cats.error}
        />
      ) : null}
      {cats.data && cats.data.items.length === 0 ? (
        <EmptyState
          title="Tidak ada kucing"
          description="Ubah saringan, atau tambahkan profil kucing baru."
        />
      ) : null}

      {cats.data && cats.data.items.length > 0 ? (
        <Table label="Daftar kucing" head={['Nama', 'Status', 'Usia', 'Energi', 'Diperbarui', '']}>
          {cats.data.items.map((cat) => {
            const photo = primaryPhoto(cat);
            return (
              <Tr key={cat.id}>
                <Td>
                  <div className="flex items-center gap-3">
                    {photo ? (
                      <img
                        src={sizedPhoto(catPhotoThumb(photo), 160)}
                        alt=""
                        className="size-12 rounded-photo object-cover"
                      />
                    ) : (
                      <span className="size-12 rounded-photo bg-track" />
                    )}
                    <div>
                      <p className="font-semibold">{cat.name}</p>
                      <p className="text-[13px] text-mute">
                        {[cat.gender, ...cat.personality_tags.slice(0, 2)].join(', ')}
                      </p>
                    </div>
                  </div>
                </Td>
                <Td>
                  <StatusTag status={cat.status} />
                </Td>
                <Td className="whitespace-nowrap">
                  {usia(cat.age_months)
                    ? `${cat.age_category}, ${usia(cat.age_months)}`
                    : cat.age_display}
                </Td>
                <Td className="whitespace-nowrap tabular-nums">
                  {cat.energy_level ??
                    (cat.energy_score != null ? `${cat.energy_score} dari 5` : '-')}
                </Td>
                <Td className="whitespace-nowrap">{tanggalSingkat(cat.updated_at)}</Td>
                <Td>
                  <RowActions>
                    <IconLink to={`/admin/kucing/${cat.id}`} label={`Ubah ${cat.name}`}>
                      <PencilSimpleIcon size={18} />
                    </IconLink>
                    <IconButton danger label={`Hapus ${cat.name}`} onClick={() => setTarget(cat)}>
                      <TrashIcon size={18} />
                    </IconButton>
                  </RowActions>
                </Td>
              </Tr>
            );
          })}
        </Table>
      ) : null}

      <ConfirmDelete
        open={Boolean(target)}
        title={target ? `Hapus ${target.name}?` : 'Hapus kucing?'}
        description="Profilnya hilang dari galeri publik."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
