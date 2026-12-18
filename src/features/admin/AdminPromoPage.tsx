import { usePaged } from '@/lib/usePaged';
import { Pagination } from '@/components/ui/Pagination';
import { sizedPhoto } from '@/lib/catPhoto';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PromoForm } from '@/features/admin/PromoForm';
import { SheetImport } from '@/features/admin/SheetImport';
import { api } from '@/lib/api';
import { ConfirmDelete, DetailDialog, PageHeader, ViewButton } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { Button, IconButton } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { localDate, tanggal } from '@/lib/format';
import type { Promo } from '@/types/domain';

const isRunning = (promo: Promo) => {
  const today = localDate(new Date());
  return promo.is_active && promo.start_date <= today && promo.end_date >= today;
};

/** Status yang menjelaskan dampaknya: tampil di situs atau tidak, dan kenapa. */
function promoState(promo: Promo) {
  const today = localDate(new Date());
  if (!promo.is_active) return 'Nonaktif, tidak tampil di situs';
  if (promo.end_date.slice(0, 10) < today) return 'Sudah berakhir';
  if (promo.start_date.slice(0, 10) > today) return `Aktif mulai ${tanggal(promo.start_date)}`;
  return 'Tampil di halaman menu';
}

export function AdminPromoPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [target, setTarget] = useState<Promo | null>(null);
  const [editing, setEditing] = useState<Promo | 'baru' | null>(null);
  const [viewing, setViewing] = useState<Promo | null>(null);

  const promos = useQuery({ queryKey: ['promos', 'admin'], queryFn: () => api.promos.list(false) });

  const paged = usePaged(promos.data ?? [], '', 9);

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
        action={
          <>
            <SheetImport
              noun="promo"
              queryKey="promos"
              template={() => api.promos.template()}
              importFile={(file) => api.promos.importFile(file)}
            />
            <Button onClick={() => setEditing('baru')}>Tambah promo</Button>
          </>
        }
      />

      {promos.isPending ? <LoadingState label="Memuat promo" rows={3} /> : null}
      {promos.isError ? (
        <ErrorState
          description="Promo gagal dimuat."
          onRetry={() => void promos.refetch()}
          error={promos.error}
        />
      ) : null}
      {promos.data && promos.data.length === 0 ? (
        <EmptyState
          title="Belum ada promo"
          description="Promo yang aktif tampil di atas halaman menu publik."
          action={<Button onClick={() => setEditing('baru')}>Tambah promo</Button>}
        />
      ) : null}

      {promos.data && promos.data.length > 0 ? (
        <ul className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {paged.items.map((row) => (
            <li
              key={row.id}
              className="flex flex-col overflow-hidden rounded-card border border-line bg-white"
            >
              <img
                src={sizedPhoto(row.image_url, 640)}
                alt=""
                className="aspect-video w-full object-cover"
              />
              <div className="flex-1 p-5">
                <p className="text-lg leading-snug font-semibold">{row.title}</p>
                <p className="mt-1 text-sm text-body">
                  {tanggal(row.start_date)} sampai {tanggal(row.end_date)}
                </p>
              </div>
              <div className="flex items-center gap-2.5 border-t border-line px-5 py-3 text-sm">
                <Switch
                  label={`Promo ${row.title} aktif`}
                  checked={row.is_active}
                  onChange={() => toggle.mutate(row)}
                />
                <span className="flex-1">{promoState(row)}</span>
                <ViewButton name={`promo ${row.title}`} onClick={() => setViewing(row)} />
                <IconButton label={`Ubah promo ${row.title}`} onClick={() => setEditing(row)}>
                  <PencilSimpleIcon size={18} />
                </IconButton>
                <IconButton
                  danger
                  label={`Hapus promo ${row.title}`}
                  onClick={() => setTarget(row)}
                >
                  <TrashIcon size={18} />
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <Pagination {...paged.pagination} />

      {viewing ? (
        <DetailDialog
          title={viewing.title}
          image={viewing.image_url}
          rows={[
            ['Berlaku', `${tanggal(viewing.start_date)} sampai ${tanggal(viewing.end_date)}`],
            ['Status', promoState(viewing)],
            ['Keterangan', viewing.description || '-'],
          ]}
          publicPath={isRunning(viewing) ? '/menu' : undefined}
          onClose={() => setViewing(null)}
        />
      ) : null}

      {editing ? (
        <PromoForm promo={editing === 'baru' ? null : editing} onClose={() => setEditing(null)} />
      ) : null}

      <ConfirmDelete
        open={Boolean(target)}
        title="Hapus promo?"
        description="Promo hilang dari halaman publik."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
