import { usePaged } from '@/lib/usePaged';
import { Pagination } from '@/components/ui/Pagination';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
  ViewLink,
} from '@/features/admin/AdminUI';
import { ArticleBody } from '@/features/articles/ArticleBody';
import { SearchField } from '@/components/ui/Field';
import { FilterChips } from '@/components/ui/FilterChips';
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
  const [preview, setPreview] = useState<Article | null>(null);
  const [status, setStatus] = useState<Article['status'] | 'semua'>('semua');
  const [q, setQ] = useState('');

  const articles = useQuery({
    queryKey: ['articles', 'all'],
    queryFn: () => api.articles.listAll(),
  });

  const all = articles.data ?? [];
  const needle = q.trim().toLowerCase();
  const rows = all.filter(
    (row) =>
      (status === 'semua' || row.status === status) &&
      [row.title, row.slug, ...row.tags].some((text) => text.toLowerCase().includes(needle)),
  );
  const paged = usePaged(rows, `${status}|${q}`);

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

      {all.length > 0 ? (
        <Toolbar>
          <FilterChips<Article['status'] | 'semua'>
            label="Status artikel"
            options={[
              { value: 'semua', label: 'Semua', count: all.length },
              ...(['Terbit', 'Draf'] as const).map((value) => ({
                value,
                label: value,
                count: all.filter((row) => row.status === value).length,
              })),
            ]}
            value={status}
            onChange={setStatus}
          />
          <SearchField
            label="Cari judul atau tag"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
        </Toolbar>
      ) : null}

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

      {all.length > 0 && rows.length === 0 ? (
        <EmptyState
          title="Tidak ada artikel yang cocok"
          description="Ubah kata kunci atau statusnya."
        />
      ) : null}

      {rows.length > 0 ? (
        <Table label="Daftar artikel" head={['Judul', 'Status', 'Diperbarui', '']} minWidth="38rem">
          {paged.items.map((row) => (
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
                  {row.status === 'Terbit' ? (
                    <ViewLink to={`/artikel/${row.slug}`} name={row.title} />
                  ) : (
                    <ViewButton name={`draf ${row.title}`} onClick={() => setPreview(row)} />
                  )}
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

      <Pagination {...paged.pagination} />

      {preview ? (
        <DetailDialog
          title={preview.title}
          image={preview.cover_image_url}
          rows={[['Status', 'Draf, belum tampil di situs']]}
          onClose={() => setPreview(null)}
        >
          <div className="mt-5 flow-root space-y-4 leading-relaxed text-body">
            <ArticleBody content={preview.content} />
          </div>
        </DetailDialog>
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
