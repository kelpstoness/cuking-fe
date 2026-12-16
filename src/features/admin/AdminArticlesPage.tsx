import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ConfirmDelete, PageHeader, RowActions, Table, Td, Tr } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { ButtonLink, IconButton, IconLink } from '@/components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { StatusTag } from '@/components/ui/StatusTag';
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { tanggalSingkat } from '@/lib/format';
import type { Article } from '@/types/domain';

export function AdminArticlesPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [target, setTarget] = useState<Article | null>(null);

  const articles = useQuery({
    queryKey: ['articles', 'all'],
    queryFn: () => api.articles.listAll(),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.articles.remove(id),
    onSuccess: () => {
      toast.show('Artikel dihapus.');
      setTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['articles'] });
    },
  });

  return (
    <div>
      <PageHeader
        title="Artikel"
        description="Draf tidak tampil di publik. Artikel terbit langsung muncul di halaman artikel."
        action={<ButtonLink to="/admin/artikel/baru">Tulis artikel</ButtonLink>}
      />

      {articles.isPending ? <LoadingState label="Memuat artikel" rows={4} /> : null}
      {articles.isError ? (
        <ErrorState
          description="Artikel gagal dimuat."
          onRetry={() => void articles.refetch()}
          error={articles.error}
        />
      ) : null}
      {articles.data && articles.data.length === 0 ? (
        <EmptyState
          title="Belum ada artikel"
          description="Tulis artikel pertama. Artikel dipakai untuk menjawab pertanyaan yang sering masuk soal adopsi."
          action={<ButtonLink to="/admin/artikel/baru">Tulis artikel</ButtonLink>}
        />
      ) : null}

      {articles.data && articles.data.length > 0 ? (
        <Table label="Daftar artikel" head={['Judul', 'Status', 'Diperbarui', '']} minWidth="38rem">
          {articles.data.map((row) => (
            <Tr key={row.id}>
              <Td>
                <p className="font-semibold">{row.title}</p>
                <p className="text-[13px] text-mute">/{row.slug}</p>
              </Td>
              <Td>
                <StatusTag status={row.status} />
              </Td>
              <Td className="whitespace-nowrap">{tanggalSingkat(row.updated_at)}</Td>
              <Td>
                <RowActions>
                  <IconLink to={`/admin/artikel/${row.id}`} label={`Ubah ${row.title}`}>
                    <PencilSimpleIcon size={18} />
                  </IconLink>
                  <IconButton danger label={`Hapus ${row.title}`} onClick={() => setTarget(row)}>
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
        title="Hapus artikel?"
        description="Artikel hilang dari halaman publik."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
