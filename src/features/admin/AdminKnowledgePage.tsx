import { usePaged } from '@/lib/usePaged';
import { Pagination } from '@/components/ui/Pagination';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import {
  ConfirmDelete,
  DetailDialog,
  PageHeader,
  Panel,
  Toolbar,
  ViewButton,
} from '@/features/admin/AdminUI';
import { Button } from '@/components/ui/Button';
import {
  Checkbox,
  FormError,
  Input,
  SearchField,
  Select,
  Switch,
  Textarea,
} from '@/components/ui/Field';
import { FilterChips } from '@/components/ui/FilterChips';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { tanggalSingkat } from '@/lib/format';
import { cn } from '@/lib/cn';
import { KNOWLEDGE_CATEGORIES } from '@/types/domain';
import type { Knowledge, KnowledgeCategory } from '@/types/domain';

function Editor({ doc, onClose }: { doc: Knowledge | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [title, setTitle] = useState(doc?.title ?? '');
  const [category, setCategory] = useState<KnowledgeCategory>(doc?.category ?? 'FAQ & Umum');
  const [content, setContent] = useState(doc?.content ?? '');
  const [tags, setTags] = useState(doc?.tags.join(', ') ?? '');
  const [active, setActive] = useState(doc?.is_active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const done = (message: string) => {
    toast.show(message);
    void queryClient.invalidateQueries({ queryKey: ['knowledge'] });
    onClose();
  };

  const save = useMutation({
    mutationFn: () => {
      const body = {
        title: title.trim(),
        category,
        content: content.trim(),
        tags: tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
        is_active: active,
      };
      return doc ? api.knowledge.update(doc.id, body, file) : api.knowledge.create(body, file);
    },
    onSuccess: () => done('Dokumen tersimpan.'),
    onError: () => setError('Dokumen gagal disimpan. Coba lagi.'),
  });
  const remove = useMutation({
    mutationFn: () => api.knowledge.remove(doc?.id ?? ''),
    onSuccess: () => done('Dokumen dihapus.'),
    onError: () => toast.show('Dokumen gagal dihapus.', 'gagal'),
  });

  return (
    <Panel title={doc ? 'Ubah dokumen' : 'Dokumen baru'} className="xl:sticky xl:top-6">
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (title.trim().length < 2) return setError('Judul minimal 2 karakter.');
          if (!file && content.trim().length < 5) return setError('Isi minimal 5 karakter.');
          setError(null);
          save.mutate();
        }}
      >
        <Input
          label="Judul"
          required
          maxLength={200}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <Select
          label="Kategori"
          value={category}
          onChange={(event) => setCategory(event.target.value as KnowledgeCategory)}
        >
          {KNOWLEDGE_CATEGORIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
        {file ? (
          <p className="rounded-control bg-track px-4 py-3 text-sm text-body">
            Isi diambil dari berkas <strong className="font-semibold text-ink">{file.name}</strong>.{' '}
            <button
              type="button"
              onClick={() => setFile(null)}
              className="font-semibold text-brick underline underline-offset-4"
            >
              Batal
            </button>
          </p>
        ) : (
          <Textarea
            label="Isi"
            required
            rows={8}
            hint="Tulis seperti menjawab pertanyaan pengunjung."
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />
        )}
        <label className="text-sm text-body">
          <span className="font-semibold text-ink">Atau unggah berkas .txt atau .md</span>
          <input
            type="file"
            accept=".txt,.md,text/plain,text/markdown"
            className="mt-1.5 block w-full text-sm file:mr-3 file:min-h-11 file:rounded-control file:border-[1.5px] file:border-ink file:bg-white file:px-4 file:font-semibold"
            onChange={(event) => {
              const picked = event.target.files?.[0] ?? null;
              if (picked && picked.size > 2 * 1024 * 1024) {
                setError('Berkas maksimal 2 MB.');
                return;
              }
              setFile(picked);
            }}
          />
        </label>
        <Input
          label="Tag"
          hint="Pisahkan dengan koma."
          value={tags}
          onChange={(event) => setTags(event.target.value)}
        />
        <Checkbox
          label="Aktif, dipakai chatbot"
          checked={active}
          onChange={(event) => setActive(event.target.checked)}
        />
        <FormError>{error}</FormError>
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Tutup
          </Button>
          <Button type="submit" busy={save.isPending}>
            Simpan
          </Button>
        </div>
        {doc ? (
          <Button variant="ghost" className="text-brick!" onClick={() => setConfirming(true)}>
            Hapus dokumen
          </Button>
        ) : null}
      </form>
      <ConfirmDelete
        open={confirming}
        title="Hapus dokumen ini?"
        description="Chatbot tidak bisa lagi menjawab dari dokumen ini."
        busy={remove.isPending}
        onCancel={() => setConfirming(false)}
        onConfirm={() => remove.mutate()}
      />
    </Panel>
  );
}

export function AdminKnowledgePage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [category, setCategory] = useState<KnowledgeCategory | 'semua'>('semua');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Knowledge | null>(null);

  const docs = useQuery({ queryKey: ['knowledge'], queryFn: () => api.knowledge.list() });
  const toggle = useMutation({
    mutationFn: (doc: Knowledge) => api.knowledge.update(doc.id, { is_active: !doc.is_active }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['knowledge'] }),
    onError: () => toast.show('Status dokumen gagal diubah.', 'gagal'),
  });

  const all = docs.data ?? [];
  const needle = search.trim().toLowerCase();
  const rows = all.filter(
    (doc) =>
      (category === 'semua' || doc.category === category) &&
      [doc.title, ...doc.tags].some((value) => value.toLowerCase().includes(needle)),
  );
  const paged = usePaged(rows, `${category}|${search}`);
  const selected = all.find((doc) => doc.id === editing) ?? null;

  return (
    <div>
      <PageHeader
        title="Basis pengetahuan chatbot"
        description="Chatbot hanya menjawab dari dokumen yang aktif."
        action={<Button onClick={() => setEditing('baru')}>Tambah dokumen</Button>}
      />
      <Toolbar>
        <FilterChips<KnowledgeCategory | 'semua'>
          label="Kategori dokumen"
          options={[
            { value: 'semua', label: 'Semua', count: all.length },
            ...KNOWLEDGE_CATEGORIES.map((value) => ({
              value,
              label: value,
              count: all.filter((doc) => doc.category === value).length,
            })),
          ]}
          value={category}
          onChange={setCategory}
        />
        <SearchField
          label="Cari judul atau tag"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </Toolbar>

      <div
        className={
          editing ? 'grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_26rem]' : undefined
        }
      >
        <div className="max-xl:order-last">
          {docs.isPending ? <LoadingState label="Memuat dokumen" /> : null}
          {docs.isError ? (
            <ErrorState
              description="Dokumen gagal dimuat."
              onRetry={() => void docs.refetch()}
              error={docs.error}
            />
          ) : null}
          {docs.data && rows.length === 0 ? (
            <EmptyState
              title="Belum ada dokumen di sini"
              description="Tambahkan jawaban untuk pertanyaan yang sering masuk."
            />
          ) : null}
          {rows.length > 0 ? (
            <ul className="overflow-hidden rounded-card border border-line bg-white">
              {paged.items.map((doc) => (
                <li
                  key={doc.id}
                  className={cn(
                    'flex items-center gap-4 border-t border-line px-5 py-4 first:border-0',
                    doc.id === editing && 'bg-track',
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => setEditing(doc.id)}
                      className={cn(
                        'text-left font-semibold underline-offset-4 hover:underline',
                        !doc.is_active && 'text-mute',
                      )}
                    >
                      {doc.title}
                    </button>
                    <p className="mt-1 text-[13px] text-mute">
                      {doc.category}. Diubah {tanggalSingkat(doc.updated_at)}.
                      {doc.tags.length > 0 ? ` Tag: ${doc.tags.join(', ')}` : ''}
                    </p>
                  </div>
                  <ViewButton name={doc.title} onClick={() => setViewing(doc)} />
                  <Switch
                    label={`${doc.title} aktif`}
                    checked={doc.is_active}
                    disabled={toggle.isPending}
                    onChange={() => toggle.mutate(doc)}
                  />
                </li>
              ))}
            </ul>
          ) : null}
          <Pagination {...paged.pagination} />
        </div>
        {editing && (editing === 'baru' || selected) ? (
          <Editor key={editing} doc={selected} onClose={() => setEditing(null)} />
        ) : null}
      </div>
      {viewing ? (
        <DetailDialog
          title={viewing.title}
          rows={[
            ['Kategori', viewing.category],
            ['Status', viewing.is_active ? 'Aktif, dipakai chatbot' : 'Nonaktif'],
            ['Tag', viewing.tags.join(', ') || '-'],
            ['Diubah', tanggalSingkat(viewing.updated_at)],
            ['Isi', viewing.content],
          ]}
          onClose={() => setViewing(null)}
        />
      ) : null}
    </div>
  );
}
