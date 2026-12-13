import { looksLikeHtml } from '@/lib/format';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader, Panel } from '@/features/admin/AdminUI';
import { ImageField } from '@/components/ui/ImageField';
import { useToast } from '@/components/ui/Toast';
import { Button, ButtonLink } from '@/components/ui/Button';
import { FormError, Input, Textarea } from '@/components/ui/Field';
import { LoadingState } from '@/components/ui/States';

interface Draft {
  title: string;
  slug: string;
  excerpt: string;
  cover_image_url: string;
  content: string;
  meta_title: string;
  meta_description: string;
}

const empty: Draft = {
  title: '',
  slug: '',
  excerpt: '',
  cover_image_url: '',
  content: '',
  meta_title: '',
  meta_description: '',
};

export function AdminArticleEditorPage() {
  const { id } = useParams();
  const editing = Boolean(id) && id !== 'baru';
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Draft>(empty);
  const [saving, setSaving] = useState(false);
  const [cover, setCover] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const existing = useQuery({
    queryKey: ['articles', 'all'],
    queryFn: () => api.articles.listAll(),
    enabled: editing,
  });

  useEffect(() => {
    if (!editing || !existing.data) return;
    const found = existing.data.find((row) => row.id === id);
    if (!found) return;
    setDraft({
      title: found.title,
      slug: found.slug,
      excerpt: found.excerpt ?? '',
      cover_image_url: found.cover_image_url ?? '',
      content: found.content,
      meta_title: found.meta_title ?? '',
      meta_description: found.meta_description ?? '',
    });
  }, [editing, existing.data, id]);

  const set = (key: keyof Draft, value: string) => setDraft((prev) => ({ ...prev, [key]: value }));

  const save = async (status: 'Draf' | 'Terbit') => {
    setError(null);
    if (draft.title.trim().length < 4) {
      setError('Judul minimal 4 karakter.');
      return;
    }
    if (draft.content.trim().length < 40) {
      setError('Isi artikel minimal satu paragraf. Pisahkan paragraf dengan baris kosong.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: draft.title,
        slug: draft.slug || undefined,
        excerpt: draft.excerpt,
        cover_image_url: draft.cover_image_url || null,
        content: draft.content,
        meta_title: draft.meta_title || null,
        meta_description: draft.meta_description || null,
        status,
      };
      if (editing && id) await api.articles.update(id, payload, cover);
      else await api.articles.create(payload, cover);
      toast.show(status === 'Terbit' ? 'Artikel diterbitkan.' : 'Draf disimpan.');
      void queryClient.invalidateQueries({ queryKey: ['articles'] });
      navigate('/admin/artikel');
    } catch {
      setError('Gagal menyimpan artikel.');
    } finally {
      setSaving(false);
    }
  };

  if (editing && existing.isPending) return <LoadingState label="Memuat artikel" rows={4} />;

  return (
    <div>
      <PageHeader
        title={editing ? 'Ubah artikel' : 'Tulis artikel'}
        description="Pisahkan paragraf dengan satu baris kosong. Format tebal dan tautan belum didukung."
        action={
          <ButtonLink to="/admin/artikel" variant="secondary">
            Semua artikel
          </ButtonLink>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Panel className="grid gap-5">
          <Input
            label="Judul"
            required
            value={draft.title}
            onChange={(event) => set('title', event.target.value)}
          />
          <Textarea
            label="Isi artikel"
            rows={16}
            required
            value={draft.content}
            onChange={(event) => set('content', event.target.value)}
            hint={
              looksLikeHtml(draft.content)
                ? 'Isi ini berformat HTML. Tag seperti <p>, <h2>, <strong>, dan <ul> ikut tampil di halaman artikel.'
                : 'Pisahkan paragraf dengan satu baris kosong. Hindari klaim angka tanpa sumber.'
            }
          />
        </Panel>

        <Panel className="grid gap-5">
          <Input
            label="Slug"
            hint="Kosongkan untuk dibuat otomatis dari judul."
            value={draft.slug}
            onChange={(event) => set('slug', event.target.value)}
          />
          <Textarea
            label="Cuplikan"
            rows={3}
            maxLength={300}
            value={draft.excerpt}
            onChange={(event) => set('excerpt', event.target.value)}
            hint="Satu dua baris untuk daftar artikel."
          />
          <ImageField
            label="Gambar sampul"
            url={draft.cover_image_url}
            onUrlChange={(url) => set('cover_image_url', url)}
            file={cover}
            onFileChange={setCover}
          />
          <Input
            label="Meta title"
            value={draft.meta_title}
            onChange={(event) => set('meta_title', event.target.value)}
            hint="Untuk judul di hasil pencarian."
          />
          <Textarea
            label="Meta description"
            rows={3}
            maxLength={300}
            value={draft.meta_description}
            onChange={(event) => set('meta_description', event.target.value)}
          />

          <FormError>{error}</FormError>

          <div className="grid gap-2.5">
            <Button onClick={() => void save('Terbit')} busy={saving}>
              Terbitkan
            </Button>
            <Button variant="secondary" onClick={() => void save('Draf')} disabled={saving}>
              Simpan sebagai draf
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
