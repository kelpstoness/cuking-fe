import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader, ConfirmDelete, Th, Td } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { DocumentIcon, EditIcon, TrashIcon } from '@/components/ui/icons';
import { tanggalSingkat } from '@/lib/format';
import type { Article } from '@/types/domain';

export function AdminArticlesPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [target, setTarget] = useState<Article | null>(null);

  const articles = useQuery({ queryKey: ['articles', 'all'], queryFn: () => api.articles.listAll() });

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
      {articles.isError ? <ErrorState description="Artikel gagal dimuat." onRetry={() => void articles.refetch()} /> : null}
      {articles.data && articles.data.length === 0 ? (
        <EmptyState
          icon={<DocumentIcon size={34} />}
          title="Belum ada artikel"
          description="Tulis artikel pertama. Artikel dipakai untuk menjawab pertanyaan yang sering masuk soal adopsi."
          action={<ButtonLink to="/admin/artikel/baru">Tulis artikel</ButtonLink>}
        />
      ) : null}

      {articles.data && articles.data.length > 0 ? (
        <div className="card-flat overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse">
            <thead>
              <tr>
                <Th>Judul</Th>
                <Th>Status</Th>
                <Th>Diperbarui</Th>
                <Th className="text-right">Aksi</Th>
              </tr>
            </thead>
            <tbody>
              {articles.data.map((row) => (
                <tr key={row.id}>
                  <Td>
                    <p className="font-semibold">{row.title}</p>
                    <p className="text-xs text-brown-muted">/{row.slug}</p>
                  </Td>
                  <Td>
                    <span
                      className={
                        row.status === 'Terbit'
                          ? 'rounded-full bg-tosca px-3 py-1 text-xs font-bold text-brown'
                          : 'rounded-full bg-sand px-3 py-1 text-xs font-bold text-brown-muted'
                      }
                    >
                      {row.status}
                    </span>
                  </Td>
                  <Td>{tanggalSingkat(row.updated_at)}</Td>
                  <Td>
                    <div className="flex justify-end gap-1">
                      <Link
                        to={`/admin/artikel/${row.id}`}
                        className="grid size-11 place-items-center rounded-full text-brown hover:bg-sand"
                        aria-label={`Ubah artikel ${row.title}`}
                      >
                        <EditIcon size={17} />
                      </Link>
                      <Button
                        variant="ghost"
                        className="size-11 rounded-full px-0"
                        onClick={() => setTarget(row)}
                        aria-label={`Hapus artikel ${row.title}`}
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
        title="Hapus artikel?"
        description="Artikel akan hilang dari daftar dan dari halaman publik."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
