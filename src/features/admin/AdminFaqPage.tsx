import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { withReportCode } from '@/lib/api/errorCodes';
import { ConfirmDelete, PageHeader, Toolbar } from '@/features/admin/AdminUI';
import { Button, IconButton } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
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
import { FAQ_CATEGORIES } from '@/types/domain';
import type { Faq, FaqCategory } from '@/types/domain';

function FaqForm({
  faq,
  nextOrder,
  onClose,
}: {
  faq: Faq | null;
  nextOrder: number;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [question, setQuestion] = useState(faq?.question ?? '');
  const [answer, setAnswer] = useState(faq?.answer ?? '');
  const [category, setCategory] = useState<FaqCategory>(faq?.category ?? 'Umum');
  const [order, setOrder] = useState(String(faq?.display_order ?? nextOrder));
  const [active, setActive] = useState(faq?.is_active ?? true);
  const [error, setError] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: () => {
      const body = {
        question: question.trim(),
        answer: answer.trim(),
        category,
        display_order: Number(order),
        is_active: active,
      };
      return faq ? api.faqs.update(faq.id, body) : api.faqs.create(body);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['faqs'] });
      toast.show(faq ? 'FAQ diperbarui.' : 'FAQ ditambahkan.');
      onClose();
    },
    onError: (cause) => setError(withReportCode('FAQ gagal disimpan. Coba lagi.', cause)),
  });

  return (
    <Dialog open size="md" onClose={onClose} title={faq ? 'Ubah FAQ' : 'Tambah FAQ'}>
      <form
        className="grid gap-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          // Batas mengikuti createFaqSchema di cuking-be.
          if (question.trim().length < 5) return setError('Pertanyaan minimal 5 karakter.');
          if (answer.trim().length < 5) return setError('Jawaban minimal 5 karakter.');
          const position = Number(order);
          if (!Number.isInteger(position) || position < 0) {
            return setError('Urutan berupa angka bulat 0 atau lebih.');
          }
          setError(null);
          save.mutate();
        }}
      >
        <Input
          label="Pertanyaan"
          required
          maxLength={300}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
        />
        <Textarea
          label="Jawaban"
          required
          rows={5}
          maxLength={5000}
          hint="Tampil di beranda dan dibaca chatbot."
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            label="Kategori"
            value={category}
            onChange={(event) => setCategory(event.target.value as FaqCategory)}
          >
            {FAQ_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Input
            label="Urutan"
            type="number"
            inputMode="numeric"
            min={0}
            hint="Angka kecil tampil lebih dulu."
            value={order}
            onChange={(event) => setOrder(event.target.value)}
          />
        </div>
        <Checkbox
          label="Aktif, tampilkan di beranda"
          checked={active}
          onChange={(event) => setActive(event.target.checked)}
        />
        <FormError>{error}</FormError>
        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" busy={save.isPending}>
            Simpan FAQ
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function AdminFaqPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [category, setCategory] = useState<FaqCategory | 'semua'>('semua');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Faq | 'baru' | null>(null);
  const [target, setTarget] = useState<Faq | null>(null);

  const faqs = useQuery({ queryKey: ['faqs', 'admin'], queryFn: () => api.faqs.list() });
  const all = [...(faqs.data ?? [])].sort((a, b) => a.display_order - b.display_order);
  const term = search.trim().toLowerCase();
  const rows = all.filter(
    (row) =>
      (category === 'semua' || row.category === category) &&
      (!term || `${row.question} ${row.answer}`.toLowerCase().includes(term)),
  );
  const nextOrder = all.reduce((max, row) => Math.max(max, row.display_order), 0) + 1;

  const toggle = useMutation({
    mutationFn: (row: Faq) => api.faqs.update(row.id, { is_active: !row.is_active }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['faqs'] }),
    onError: () => toast.show('Status FAQ gagal diubah.', 'gagal'),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.faqs.remove(id),
    onSuccess: () => {
      toast.show('FAQ dihapus.');
      setTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['faqs'] });
    },
    onError: () => toast.show('FAQ gagal dihapus.', 'gagal'),
  });

  return (
    <div>
      <PageHeader
        title="FAQ"
        description="Pertanyaan yang sering ditanyakan di beranda. FAQ aktif juga dibaca chatbot."
        action={<Button onClick={() => setEditing('baru')}>Tambah FAQ</Button>}
      />

      {all.length > 0 ? (
        <Toolbar>
          <FilterChips
            label="Kategori FAQ"
            options={[
              { value: 'semua' as const, label: 'Semua', count: all.length },
              ...FAQ_CATEGORIES.map((value) => ({
                value,
                label: value,
                count: all.filter((row) => row.category === value).length,
              })),
            ]}
            value={category}
            onChange={setCategory}
          />
          <SearchField
            label="Cari pertanyaan atau jawaban"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </Toolbar>
      ) : null}

      {faqs.isPending ? <LoadingState label="Memuat FAQ" rows={4} /> : null}
      {faqs.isError ? (
        <ErrorState
          description="FAQ gagal dimuat."
          onRetry={() => void faqs.refetch()}
          error={faqs.error}
        />
      ) : null}
      {faqs.data && all.length === 0 ? (
        <EmptyState
          title="Belum ada FAQ"
          description="Selama kosong, beranda memakai daftar pertanyaan bawaan situs."
          action={<Button onClick={() => setEditing('baru')}>Tambah FAQ</Button>}
        />
      ) : null}
      {all.length > 0 && rows.length === 0 ? (
        <EmptyState
          title="Tidak ada FAQ yang cocok"
          description="Ubah kata kunci atau kategorinya."
        />
      ) : null}

      {rows.length > 0 ? (
        <ul className="divide-y divide-line rounded-card border border-line bg-white">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{row.question}</p>
                <p className="mt-1 line-clamp-2 text-[15px] leading-relaxed text-body">
                  {row.answer}
                </p>
                <p className="mt-2 text-[13px] text-mute">
                  {row.category}. Urutan {row.display_order}.
                  {row.is_active ? '' : ' Tidak tampil di situs.'}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Switch
                  label={`FAQ ${row.question} aktif`}
                  checked={row.is_active}
                  onChange={() => toggle.mutate(row)}
                />
                <IconButton label={`Ubah FAQ ${row.question}`} onClick={() => setEditing(row)}>
                  <PencilSimpleIcon size={18} />
                </IconButton>
                <IconButton
                  danger
                  label={`Hapus FAQ ${row.question}`}
                  onClick={() => setTarget(row)}
                >
                  <TrashIcon size={18} />
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {editing ? (
        <FaqForm
          faq={editing === 'baru' ? null : editing}
          nextOrder={nextOrder}
          onClose={() => setEditing(null)}
        />
      ) : null}

      <ConfirmDelete
        open={Boolean(target)}
        title="Hapus FAQ?"
        description="Pertanyaan ini hilang dari beranda dan dari bacaan chatbot."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
