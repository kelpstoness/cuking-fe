import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useBlocker, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { XIcon } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { PageHeader, Panel } from '@/features/admin/AdminUI';
import { ImageField } from '@/components/ui/ImageField';
import { useToast } from '@/components/ui/Toast';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Checkbox, FormError, Input, Textarea } from '@/components/ui/Field';
import { Dialog } from '@/components/ui/Dialog';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { ArticleBody } from '@/features/articles/ArticleBody';
import { SUPPORTED_TAGS } from '@/features/articles/articleSchema';
import { RichTextEditor, type LinkSuggestion } from '@/features/admin/articles/RichTextEditor';
import { SearchPreview, SeoChecklist, SharePreview } from '@/features/admin/articles/SeoPanel';
import {
  META_DESCRIPTION_GUIDE,
  META_TITLE_GUIDE,
  analyzeArticleSeo,
  backendSlug,
} from '@/features/admin/articles/seoAnalysis';
import { errorCode, withReportCode } from '@/lib/api/errorCodes';
import { catPath } from '@/lib/catPath';
import { looksLikeHtml, tanggal, toParagraphs } from '@/lib/format';
import { ApiError } from '@/types/api';
import type { Article } from '@/types/domain';

interface Draft {
  title: string;
  slug: string;
  excerpt: string;
  cover_image_url: string;
  content: string;
  meta_title: string;
  meta_description: string;
  focus_keyword: string;
  tags: string[];
  is_noindex: boolean;
}

const empty: Draft = {
  title: '',
  slug: '',
  excerpt: '',
  cover_image_url: '',
  content: '',
  meta_title: '',
  meta_description: '',
  focus_keyword: '',
  tags: [],
  is_noindex: false,
};

const MAX_TAGS = 10;
const STATIC_LINKS: LinkSuggestion[] = [
  { path: '/kucing', label: 'Galeri kucing' },
  { path: '/kuis', label: 'Screening adopsi' },
  { path: '/reservasi', label: 'Reservasi kunjungan' },
  { path: '/menu', label: 'Menu kafe' },
  { path: '/artikel', label: 'Semua artikel' },
  { path: '/tentang', label: 'Tentang kafe' },
];

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Artikel lama berupa teks biasa (paragraf dipisah baris kosong) diubah jadi HTML untuk editor. */
const toEditorHtml = (content: string) =>
  looksLikeHtml(content)
    ? content
    : toParagraphs(content)
        .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
        .join('');

/** Tag HTML di artikel lama yang tidak dikenali editor dan akan hilang saat disimpan. */
function unsupportedTags(content: string): string[] {
  if (!looksLikeHtml(content)) return [];
  const doc = new DOMParser().parseFromString(content, 'text/html');
  const found = new Set<string>();
  doc.body.querySelectorAll('*').forEach((element) => {
    if (!SUPPORTED_TAGS.has(element.tagName)) found.add(element.tagName.toLowerCase());
  });
  return [...found];
}

const plainText = (html: string) =>
  new DOMParser().parseFromString(html, 'text/html').body.textContent?.trim() ?? '';

const draftFrom = (article: Article): Draft => ({
  title: article.title,
  slug: article.slug,
  excerpt: article.excerpt ?? '',
  cover_image_url: article.cover_image_url ?? '',
  content: toEditorHtml(article.content),
  meta_title: article.meta_title ?? '',
  meta_description: article.meta_description ?? '',
  focus_keyword: article.focus_keyword ?? '',
  tags: article.tags,
  is_noindex: article.is_noindex,
});

interface StoredDraft {
  draft: Draft;
  savedAt: string;
}

const storageKey = (id: string | undefined) => `cuking.article-draft.${id ?? 'baru'}`;

function readStored(key: string): StoredDraft | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as StoredDraft) : null;
  } catch {
    return null;
  }
}

function TagsField({
  tags,
  onChange,
  suggestions,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  suggestions: string[];
}) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  const add = (raw: string) => {
    const tag = raw.trim().replace(/\s+/g, ' ');
    if (!tag) return;
    if (tag.length > 50) return setError('Satu tag maksimal 50 karakter.');
    if (tags.length >= MAX_TAGS) return setError(`Maksimal ${MAX_TAGS} tag.`);
    if (tags.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      setValue('');
      return setError(null);
    }
    onChange([...tags, tag]);
    setValue('');
    setError(null);
  };

  return (
    <div>
      <Input
        label="Tag"
        value={value}
        list={`${id}-list`}
        placeholder="Mis. adopsi kucing"
        hint={
          error ??
          `Tekan Enter atau koma untuk menambah. ${tags.length} dari ${MAX_TAGS}. Tag tampil di halaman artikel.`
        }
        onChange={(event) => {
          const next = event.target.value;
          if (next.includes(',')) {
            next.split(',').slice(0, -1).forEach(add);
            setValue(next.split(',').at(-1) ?? '');
          } else {
            setValue(next);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            add(value);
          }
        }}
        onBlur={() => add(value)}
      />
      <datalist id={`${id}-list`}>
        {suggestions
          .filter((item) => !tags.some((tag) => tag.toLowerCase() === item.toLowerCase()))
          .map((item) => (
            <option key={item} value={item} />
          ))}
      </datalist>
      {tags.length > 0 ? (
        <ul className="mt-2.5 flex flex-wrap gap-2" aria-label="Tag terpasang">
          {tags.map((tag) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1 rounded-control bg-cream py-0.5 pr-0.5 pl-3 text-sm text-ink"
            >
              {tag}
              <button
                type="button"
                aria-label={`Hapus tag ${tag}`}
                onClick={() => onChange(tags.filter((item) => item !== tag))}
                className="grid size-11 place-items-center rounded-control text-body hover:bg-track sm:size-9"
              >
                <XIcon size={14} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function AdminArticleEditorPage() {
  const { id } = useParams();
  const editing = Boolean(id) && id !== 'baru';
  const articleId = editing ? id : undefined;
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const editorLabelId = useId();

  const [draft, setDraft] = useState<Draft>(empty);
  const [baseline, setBaseline] = useState<Draft>(empty);
  const [editorKey, setEditorKey] = useState(0);
  const [ready, setReady] = useState(!editing);
  const [slugTouched, setSlugTouched] = useState(false);
  const [cover, setCover] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [restorable, setRestorable] = useState<StoredDraft | null>(null);
  const [dropped, setDropped] = useState<string[]>([]);
  const leaving = useRef(false);

  const all = useQuery({ queryKey: ['articles', 'all'], queryFn: () => api.articles.listAll() });
  const cats = useQuery({
    queryKey: ['cats', 'tautan-artikel'],
    queryFn: () => api.cats.list({ status: 'semua', per_page: 100 }),
  });

  const existing: Article | undefined = editing
    ? all.data?.find((row) => row.id === articleId)
    : undefined;
  const published = Boolean(existing && (existing.status === 'Terbit' || existing.published_at));
  const key = storageKey(articleId);

  // Isi awal: dari server untuk artikel yang ada, kosong untuk artikel baru.
  // Draf lokal yang belum tersimpan ditawarkan, tidak langsung dipakai.
  useEffect(() => {
    if (ready) return;
    if (!existing) return;
    const loaded = draftFrom(existing);
    setDraft(loaded);
    setBaseline(loaded);
    setSlugTouched(true);
    setDropped(unsupportedTags(existing.content));
    setEditorKey((value) => value + 1);
    setReady(true);
  }, [existing, ready]);

  useEffect(() => {
    if (!ready) return;
    const stored = readStored(key);
    if (stored && JSON.stringify(stored.draft) !== JSON.stringify(baseline)) {
      setRestorable(stored);
    }
    // Hanya saat isi awal siap; perubahan berikutnya ditangani autosave.
  }, [ready]);

  const dirty = ready && (JSON.stringify(draft) !== JSON.stringify(baseline) || Boolean(cover));

  // Draf disimpan di browser setiap jeda mengetik, supaya tidak hilang kalau tab tertutup.
  useEffect(() => {
    if (!dirty || restorable) return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(
          key,
          JSON.stringify({ draft, savedAt: new Date().toISOString() } satisfies StoredDraft),
        );
      } catch {
        // Penyimpanan penuh atau diblokir: editor tetap jalan tanpa draf lokal.
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [draft, dirty, key, restorable]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname,
  );

  const set = <K extends keyof Draft>(field: K, value: Draft[K]) =>
    setDraft((prev) => ({ ...prev, [field]: value }));

  const others = useMemo(
    () => (all.data ?? []).filter((row) => row.id !== articleId),
    [all.data, articleId],
  );

  // Slug yang akan dipakai server: dari isian slug, atau dari judul; ditambah -2, -3 kalau bentrok.
  const slugPreview = useMemo(() => {
    if (published && existing) return existing.slug;
    const base = backendSlug(draft.slug || draft.title);
    if (!base) return '';
    const taken = new Set(others.map((row) => row.slug));
    if (!taken.has(base)) return base;
    let counter = 2;
    while (taken.has(`${base}-${counter}`)) counter += 1;
    return `${base}-${counter}`;
  }, [draft.slug, draft.title, others, published, existing]);

  const coverPreview = useMemo(
    () => (cover ? URL.createObjectURL(cover) : draft.cover_image_url || null),
    [cover, draft.cover_image_url],
  );
  useEffect(
    () => () => {
      if (coverPreview?.startsWith('blob:')) URL.revokeObjectURL(coverPreview);
    },
    [coverPreview],
  );

  const checks = useMemo(
    () =>
      analyzeArticleSeo(
        {
          title: draft.title,
          slug: slugPreview,
          excerpt: draft.excerpt,
          metaTitle: draft.meta_title,
          metaDescription: draft.meta_description,
          content: draft.content,
          hasCover: Boolean(coverPreview),
          keyword: draft.focus_keyword,
        },
        others,
      ),
    [draft, slugPreview, coverPreview, others],
  );

  const linkSuggestions = useMemo<LinkSuggestion[]>(
    () => [
      ...STATIC_LINKS,
      ...(cats.data?.items ?? []).map((cat) => ({
        path: catPath(cat),
        label: `Kucing: ${cat.name}`,
      })),
      ...others
        .filter((row) => row.status === 'Terbit')
        .map((row) => ({ path: `/artikel/${row.slug}`, label: `Artikel: ${row.title}` })),
    ],
    [cats.data, others],
  );

  const tagSuggestions = useMemo(
    () => [...new Set(others.flatMap((row) => row.tags))].sort((a, b) => a.localeCompare(b, 'id')),
    [others],
  );

  const validate = () => {
    if (draft.title.trim().length < 4) return 'Judul minimal 4 karakter.';
    const hasImage = /<img\b/i.test(draft.content);
    if (plainText(draft.content).length < 40 && !hasImage) {
      return 'Isi artikel minimal satu paragraf.';
    }
    return null;
  };

  const requestSave = (status: 'Draf' | 'Terbit') => {
    setError(null);
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    if (status === 'Terbit' && !published) {
      setConfirmPublish(true);
      return;
    }
    void save(status);
  };

  const save = async (status: 'Draf' | 'Terbit') => {
    setConfirmPublish(false);
    setSaving(true);
    setError(null);
    try {
      const payload: Partial<Article> & Pick<Article, 'title' | 'content'> = {
        title: draft.title.trim(),
        // Slug artikel terbit tidak dikirim: server menolak perubahan slug setelah terbit.
        slug: published ? undefined : draft.slug.trim() || undefined,
        excerpt: draft.excerpt,
        cover_image_url: draft.cover_image_url || null,
        content: draft.content,
        meta_title: draft.meta_title.trim() || null,
        meta_description: draft.meta_description.trim() || null,
        focus_keyword: draft.focus_keyword.trim() || null,
        tags: draft.tags,
        is_noindex: draft.is_noindex,
        status,
      };
      if (editing && articleId) await api.articles.update(articleId, payload, cover);
      else await api.articles.create(payload, cover);
      localStorage.removeItem(key);
      toast.show(status === 'Terbit' ? 'Artikel diterbitkan.' : 'Draf disimpan.');
      void queryClient.invalidateQueries({ queryKey: ['articles'] });
      void queryClient.invalidateQueries({ queryKey: ['article'] });
      leaving.current = true;
      navigate('/admin/artikel');
    } catch (cause) {
      if (errorCode(cause) === 'SLUG_LOCKED') {
        setError(
          'Alamat artikel tidak bisa diubah setelah terbit, supaya tautan yang sudah dibagikan tetap jalan.',
        );
      } else if (cause instanceof ApiError && cause.status === 400) {
        setError(`Data artikel ditolak server: ${cause.message}`);
      } else {
        setError(withReportCode('Gagal menyimpan artikel. Coba lagi.', cause));
      }
    } finally {
      setSaving(false);
    }
  };

  const restore = () => {
    if (!restorable) return;
    setDraft(restorable.draft);
    setSlugTouched(Boolean(restorable.draft.slug));
    setEditorKey((value) => value + 1);
    setRestorable(null);
  };

  const discardStored = () => {
    localStorage.removeItem(key);
    setRestorable(null);
  };

  if (editing && all.isPending) return <LoadingState label="Memuat artikel" rows={4} />;
  if (editing && all.isError) {
    return (
      <ErrorState
        description="Artikel gagal dimuat."
        onRetry={() => void all.refetch()}
        error={all.error}
      />
    );
  }
  if (editing && !existing) {
    return (
      <ErrorState
        title="Artikel tidak ditemukan"
        description="Artikel ini mungkin sudah dihapus."
        onRetry={() => void all.refetch()}
      />
    );
  }

  const metaTitleLength = (draft.meta_title || draft.title).length;
  const metaDescriptionLength = (draft.meta_description || draft.excerpt).length;

  return (
    <div>
      <PageHeader
        title={editing ? 'Ubah artikel' : 'Tulis artikel'}
        description={
          existing
            ? `${existing.status === 'Terbit' ? 'Terbit' : 'Draf'}, terakhir diubah ${tanggal(existing.updated_at)}.`
            : 'Draf tersimpan otomatis di browser ini sampai artikel disimpan.'
        }
        action={
          <ButtonLink to="/admin/artikel" variant="secondary">
            Semua artikel
          </ButtonLink>
        }
      />

      {restorable ? (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-card border border-tang bg-cream px-4 py-3"
        >
          <p className="text-[15px] text-ink">
            Ada draf yang belum disimpan dari{' '}
            {new Date(restorable.savedAt).toLocaleString('id-ID', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
            .
          </p>
          <div className="flex gap-2">
            <Button size="sm" onClick={restore}>
              Pulihkan draf
            </Button>
            <Button size="sm" variant="secondary" onClick={discardStored}>
              Buang
            </Button>
          </div>
        </div>
      ) : null}

      {dropped.length > 0 ? (
        <p
          role="note"
          className="mb-5 rounded-card border border-line bg-white px-4 py-3 text-[15px] text-body"
        >
          Artikel ini memakai format yang tidak didukung editor ({dropped.join(', ')}). Teksnya
          tetap ada, tapi formatnya hilang saat disimpan. Cek pratinjau sebelum menyimpan.
        </p>
      ) : null}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <Panel className="grid min-w-0 gap-5">
          <Input
            label="Judul"
            required
            value={draft.title}
            maxLength={200}
            onChange={(event) => set('title', event.target.value)}
          />

          <div className="grid gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span id={editorLabelId} className="text-sm font-semibold text-ink">
                Isi artikel <span className="text-brick">*</span>
              </span>
              <div role="group" aria-label="Mode tampilan" className="flex gap-1">
                <Button
                  size="sm"
                  variant={preview ? 'ghost' : 'secondary'}
                  aria-pressed={!preview}
                  onClick={() => setPreview(false)}
                >
                  Tulis
                </Button>
                <Button
                  size="sm"
                  variant={preview ? 'secondary' : 'ghost'}
                  aria-pressed={preview}
                  onClick={() => setPreview(true)}
                >
                  Pratinjau
                </Button>
              </div>
            </div>
            {/* Editor tetap terpasang saat pratinjau, supaya riwayat batal/ulang tidak hilang. */}
            <div className={preview ? 'hidden' : undefined}>
              {ready ? (
                <RichTextEditor
                  key={editorKey}
                  labelId={editorLabelId}
                  initialHtml={draft.content}
                  onChange={(html) => set('content', html)}
                  uploadImage={(file) => api.articles.uploadContentImage(file)}
                  linkSuggestions={linkSuggestions}
                />
              ) : null}
            </div>
            {preview ? (
              <div className="rounded-control border border-line bg-white px-4 py-6 sm:px-8">
                <h2 className="text-4xl leading-[1.08] text-ink">{draft.title || 'Tanpa judul'}</h2>
                <div className="mt-6 flow-root max-w-[65ch] space-y-5 text-lg leading-[1.75] text-body">
                  {draft.excerpt ? (
                    <p className="text-xl leading-relaxed font-medium text-ink">{draft.excerpt}</p>
                  ) : null}
                  <ArticleBody content={draft.content} />
                </div>
              </div>
            ) : null}
          </div>
        </Panel>

        <div className="grid min-w-0 gap-5">
          <Panel title="Simpan">
            <FormError>{error}</FormError>
            <div className="grid gap-2.5">
              <Button onClick={() => requestSave('Terbit')} busy={saving}>
                {published ? 'Simpan perubahan' : 'Terbitkan'}
              </Button>
              {published ? null : (
                <Button variant="secondary" onClick={() => requestSave('Draf')} disabled={saving}>
                  Simpan sebagai draf
                </Button>
              )}
            </div>
          </Panel>

          <Panel title="Alamat dan tampilan" className="grid gap-5">
            {published ? (
              <div className="grid gap-1.5">
                <span className="text-sm font-semibold text-ink">Alamat artikel</span>
                <p className="rounded-control border border-line bg-track px-3.5 py-3 text-[15px] break-all text-ink">
                  bilikkucing.com/artikel/{existing?.slug}
                </p>
                <p className="text-[13px] text-mute">
                  Alamat artikel tidak bisa diubah setelah terbit, supaya tautan yang sudah
                  dibagikan tetap jalan.
                </p>
              </div>
            ) : (
              <Input
                label="Alamat (slug)"
                value={draft.slug}
                placeholder={backendSlug(draft.title) || 'dibuat-dari-judul'}
                onChange={(event) => {
                  setSlugTouched(true);
                  set('slug', event.target.value);
                }}
                hint={`Akan menjadi bilikkucing.com/artikel/${slugPreview || '…'}${
                  slugTouched && draft.slug ? '' : ' (dari judul)'
                }. Setelah terbit tidak bisa diubah.`}
              />
            )}
            <Textarea
              label="Cuplikan"
              rows={3}
              maxLength={300}
              value={draft.excerpt}
              onChange={(event) => set('excerpt', event.target.value)}
              hint={`${draft.excerpt.length} karakter. Satu dua kalimat untuk daftar artikel; panduan sekitar 160.`}
            />
            <ImageField
              label="Gambar sampul"
              url={draft.cover_image_url}
              onUrlChange={(url) => set('cover_image_url', url)}
              file={cover}
              onFileChange={setCover}
            />
            <TagsField
              tags={draft.tags}
              onChange={(tags) => set('tags', tags)}
              suggestions={tagSuggestions}
            />
          </Panel>

          <Panel title="SEO" className="grid gap-5">
            <Input
              label="Kata kunci fokus"
              value={draft.focus_keyword}
              maxLength={100}
              placeholder="Mis. adopsi kucing depok"
              onChange={(event) => set('focus_keyword', event.target.value)}
              hint="Frasa yang diharapkan dicari orang di Google. Tidak tampil di halaman."
            />
            <Input
              label="Meta title"
              value={draft.meta_title}
              maxLength={200}
              placeholder={draft.title}
              onChange={(event) => set('meta_title', event.target.value)}
              hint={`${metaTitleLength} karakter, panduan maksimal ${META_TITLE_GUIDE}. Kosong: memakai judul.`}
            />
            <Textarea
              label="Meta description"
              rows={3}
              maxLength={300}
              value={draft.meta_description}
              placeholder={draft.excerpt}
              onChange={(event) => set('meta_description', event.target.value)}
              hint={`${metaDescriptionLength} karakter, panduan 70 sampai ${META_DESCRIPTION_GUIDE}. Kosong: memakai cuplikan.`}
            />
            <SearchPreview
              title={draft.meta_title || draft.title}
              description={draft.meta_description || draft.excerpt}
              slug={slugPreview}
            />
            <SharePreview
              title={draft.meta_title || draft.title}
              description={draft.meta_description || draft.excerpt}
              image={coverPreview}
            />
            <SeoChecklist checks={checks} />
            <Checkbox
              label="Sembunyikan dari Google"
              description="Artikel tetap bisa dibuka lewat tautan, tapi tidak masuk sitemap dan diberi tanda noindex. Cocok untuk pengumuman sementara."
              checked={draft.is_noindex}
              onChange={(event) => set('is_noindex', event.target.checked)}
            />
          </Panel>
        </div>
      </div>

      <Dialog
        open={confirmPublish}
        onClose={() => setConfirmPublish(false)}
        title="Terbitkan artikel?"
        description="Setelah terbit, alamat artikel tidak bisa diubah lagi."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmPublish(false)}>
              Periksa lagi
            </Button>
            <Button onClick={() => void save('Terbit')} busy={saving}>
              Terbitkan sekarang
            </Button>
          </>
        }
      >
        <p className="rounded-control border border-line bg-track px-3.5 py-3 text-[15px] break-all text-ink">
          bilikkucing.com/artikel/{slugPreview}
        </p>
        {draft.is_noindex ? (
          <p className="mt-3 text-[15px] text-body">
            Artikel ini ditandai tersembunyi dari Google.
          </p>
        ) : null}
      </Dialog>

      <Dialog
        open={blocker.state === 'blocked'}
        onClose={() => blocker.reset?.()}
        title="Tinggalkan halaman?"
        description="Perubahan yang belum disimpan tetap tersimpan sebagai draf di browser ini dan bisa dipulihkan saat artikel dibuka lagi."
        footer={
          <>
            <Button variant="secondary" onClick={() => blocker.reset?.()}>
              Tetap di sini
            </Button>
            <Button onClick={() => blocker.proceed?.()}>Tinggalkan</Button>
          </>
        }
      />
    </div>
  );
}
