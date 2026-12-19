import { sizedPhoto } from '@/lib/catPhoto';
import { useUrlSearch } from '@/lib/useUrlSearch';
import { Link } from 'react-router-dom';
import { useArticles } from '@/features/articles/useArticles';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';
import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import type { Article } from '@/types/domain';
import { PageHead } from '@/components/ui/PageHead';
import { tanggal } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import pageMeta from '@/seo/pages.json';

/** Tag diketik bebas oleh admin, jadi "Adopsi" dan "adopsi" dihitung satu topik. */
function topicsOf(articles: Article[]) {
  const topics = new Map<string, { key: string; label: string; count: number }>();
  articles.forEach((article) => {
    new Map(article.tags.map((label) => [label.toLowerCase(), label])).forEach((label, key) => {
      const seen = topics.get(key);
      if (seen) seen.count += 1;
      else topics.set(key, { key, label, count: 1 });
    });
  });
  return [...topics.values()].sort((a, b) => a.label.localeCompare(b.label, 'id'));
}

export function ArticlesPage() {
  const { params, q, typed, search, write, reset } = useUrlSearch();
  const tag = params.get('tag')?.trim() || null;
  const filtered = Boolean(tag || q.trim());
  // Daftar hasil saringan isinya sedikit dan mirip daftar utama, jadi tidak diajukan ke mesin pencari.
  usePageMeta(
    tag ? `Artikel tentang ${tag} | Bilik Kucing` : pageMeta['/artikel'].title,
    pageMeta['/artikel'].description,
    { index: !filtered },
  );

  const articles = useArticles();
  const all = articles.data ?? [];
  const topics = topicsOf(all);
  const topic = tag ? topics.find((item) => item.key === tag.toLowerCase()) : undefined;
  const needle = q.trim().toLowerCase();
  const shown = all.filter(
    (article) =>
      (!tag || article.tags.some((item) => item.toLowerCase() === tag.toLowerCase())) &&
      [article.title, article.excerpt ?? '', ...article.tags].some((text) =>
        text.toLowerCase().includes(needle),
      ),
  );
  // Sorotan artikel terbaru hanya untuk daftar utuh; hasil saringan tampil sebagai daftar biasa.
  const featured = filtered ? undefined : shown[0];
  const rest = filtered ? shown : shown.slice(1);

  const pickTopic = (value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set('tag', value);
    else next.delete('tag');
    write(next);
  };

  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead
        title={tag ? `Artikel tentang ${tag}` : 'Catatan dari kafe'}
        description="Tulisan pengelola soal kucing rescue, adopsi, dan keseharian di Kukusan."
      />
      {all.length > 0 ? (
        <>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-end">
            <Input
              className="sm:w-80"
              label="Cari artikel"
              type="search"
              icon={<MagnifyingGlassIcon size={18} />}
              value={typed}
              onChange={(event) => search(event.target.value)}
            />
            {topics.length > 0 ? (
              <Select
                className="sm:w-64"
                label="Topik"
                value={topic?.label ?? tag ?? ''}
                onChange={(event) => pickTopic(event.target.value)}
              >
                <option value="">Semua topik</option>
                {tag && !topic ? <option value={tag}>{tag}</option> : null}
                {topics.map((item) => (
                  <option key={item.key} value={item.label}>
                    {item.label} ({item.count})
                  </option>
                ))}
              </Select>
            ) : null}
          </div>
          <div className="mt-4 flex min-h-11 flex-wrap items-center justify-between gap-x-4">
            <p className="text-[15px] text-body" aria-live="polite">
              {filtered ? `${shown.length} artikel ditemukan` : `${all.length} artikel`}
            </p>
            {filtered ? (
              <Button variant="ghost" className="gap-1.5 px-0!" onClick={reset}>
                <XIcon size={16} weight="bold" aria-hidden />
                Hapus saringan
              </Button>
            ) : null}
          </div>
        </>
      ) : null}

      <div className="mt-6">
        {articles.isPending ? <LoadingState label="Memuat artikel" /> : null}
        {articles.isError ? (
          <ErrorState
            title="Artikel gagal dimuat"
            description="Cek koneksi internetmu, lalu coba lagi."
            onRetry={() => void articles.refetch()}
            error={articles.error}
          />
        ) : null}
        {articles.data && all.length === 0 ? (
          <EmptyState
            title="Belum ada tulisan"
            description="Kabar terbaru kafe ada di Instagram @bilik.kucing."
          />
        ) : null}
        {all.length > 0 && shown.length === 0 ? (
          <EmptyState
            title="Tidak ada artikel yang cocok"
            description="Coba kata lain, atau pilih semua topik."
            action={
              <Button variant="secondary" onClick={reset}>
                Hapus saringan
              </Button>
            }
          />
        ) : null}

        {featured ? (
          <article className="group relative grid items-center gap-x-12 gap-y-5 md:grid-cols-[1.3fr_1fr]">
            {featured.cover_image_url ? (
              <img
                src={sizedPhoto(featured.cover_image_url, 1200)}
                onError={(event) => {
                  event.currentTarget.src = '/illustrations/maya.webp';
                }}
                alt=""
                className="aspect-3/2 w-full rounded-photo object-cover"
              />
            ) : (
              <div className="grid aspect-3/2 place-items-center rounded-photo bg-primary">
                <img src="/illustrations/maya.webp" alt="" className="h-3/5 w-auto" />
              </div>
            )}
            <div>
              <p className="text-sm text-mute">{tanggal(featured.published_at)}</p>
              <h2 className="mt-2 text-3xl leading-[1.12] text-ink lg:text-[2.75rem]">
                <Link
                  to={`/artikel/${featured.slug}`}
                  className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                >
                  {featured.title}
                </Link>
              </h2>
              <p className="mt-3 leading-relaxed text-body lg:text-lg">{featured.excerpt}</p>
            </div>
          </article>
        ) : null}

        {rest.length > 0 ? (
          <ul className={cn('border-b border-line', featured && 'mt-14')}>
            {rest.map((article) => (
              <li
                key={article.id}
                className="group relative grid gap-x-12 gap-y-1.5 border-t border-line py-6 md:grid-cols-[1fr_1.1fr_auto] md:items-baseline"
              >
                <h2 className="text-2xl leading-snug text-ink">
                  <Link
                    to={`/artikel/${article.slug}`}
                    className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                  >
                    {article.title}
                  </Link>
                </h2>
                <p className="leading-relaxed text-body">{article.excerpt}</p>
                <p className="text-sm whitespace-nowrap text-mute">
                  {tanggal(article.published_at)}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
