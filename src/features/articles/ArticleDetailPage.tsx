import { sizedPhoto } from '@/lib/catPhoto';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useArticle, useArticles } from '@/features/articles/useArticles';
import { usePageMeta } from '@/lib/usePageMeta';
import { useJsonLd } from '@/lib/useJsonLd';
import { articleSchema, breadcrumbSchema } from '@/lib/structuredData';
import { tanggal } from '@/lib/format';
import { ArticleBody } from './ArticleBody';
import { BackLink } from '@/components/ui/BackLink';
import { Button, ButtonAnchor } from '@/components/ui/Button';
import { ErrorState, LoadingState } from '@/components/ui/States';

export function ArticleDetailPage() {
  const { slug } = useParams();
  const article = useArticle(slug);
  const others = useArticles();
  const location = useLocation();
  const navigate = useNavigate();

  // Tautan sumber dari chatbot memakai id artikel. Ganti ke alamat slug tanpa menambah riwayat.
  const canonicalSlug = article.data?.slug;
  useEffect(() => {
    if (canonicalSlug && slug !== canonicalSlug) {
      navigate(
        { pathname: `/artikel/${canonicalSlug}`, search: location.search, hash: location.hash },
        { replace: true },
      );
    }
  }, [canonicalSlug, slug, location.search, location.hash, navigate]);
  const [copied, setCopied] = useState(false);

  usePageMeta(
    article.data?.meta_title ?? article.data?.title ?? 'Artikel',
    article.data?.meta_description ?? article.data?.excerpt ?? undefined,
    {
      image: article.data?.cover_image_url,
      type: 'article',
      index: !article.isError && !article.data?.is_noindex,
    },
  );
  useJsonLd('artikel', article.data ? articleSchema(article.data) : null);
  useJsonLd(
    'remah',
    article.data
      ? breadcrumbSchema([
          { name: 'Beranda', path: '/' },
          { name: 'Artikel', path: '/artikel' },
          { name: article.data.title, path: `/artikel/${article.data.slug}` },
        ])
      : null,
  );

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  if (article.isPending) {
    return (
      <div className="wrap min-h-dvh py-12">
        <LoadingState label="Memuat artikel" rows={4} />
      </div>
    );
  }

  if (article.isError) {
    return (
      <div className="wrap py-14">
        <ErrorState
          headingLevel="h1"
          title="Artikel tidak ditemukan"
          description="Alamatnya mungkin salah, atau artikelnya sudah ditarik."
          onRetry={() => void article.refetch()}
          error={article.error}
        />
        <div className="mt-5 text-center">
          <BackLink to="/artikel">Semua artikel</BackLink>
        </div>
      </div>
    );
  }

  const data = article.data;
  const rest = others.data?.filter((item) => item.id !== data.id).slice(0, 3) ?? [];

  return (
    <div className="wrap pt-6 pb-20 sm:pt-8 lg:pb-28">
      <article className="mx-auto max-w-3xl">
        <BackLink to="/artikel">Semua artikel</BackLink>
        <h1 className="mt-4 text-4xl leading-[1.08] text-ink sm:text-5xl">{data.title}</h1>
        <p className="mt-4 text-[15px] text-mute">{tanggal(data.published_at)}</p>
        {data.tags.length > 0 ? (
          <ul aria-label="Topik artikel" className="mt-3 flex flex-wrap gap-2">
            {data.tags.map((tag) => (
              <li key={tag}>
                <Link
                  to={`/artikel?tag=${encodeURIComponent(tag)}`}
                  className="inline-flex min-h-11 items-center rounded-control bg-cream px-3 text-sm font-medium text-ink underline-offset-4 hover:underline"
                >
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        {data.cover_image_url ? (
          <img
            src={sizedPhoto(data.cover_image_url, 1400)}
            onError={(event) => {
              event.currentTarget.src = '/illustrations/maya.webp';
            }}
            alt=""
            className="mt-7 aspect-3/2 w-full rounded-photo object-cover"
          />
        ) : null}

        <div className="mt-8 flow-root max-w-[65ch] space-y-5 text-lg leading-[1.75] text-body">
          {data.excerpt ? (
            <p className="text-xl leading-relaxed font-medium text-ink">{data.excerpt}</p>
          ) : null}
          <ArticleBody content={data.content} />
        </div>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-line pt-6">
          <Button variant="secondary" onClick={() => void share()}>
            <span aria-live="polite">{copied ? 'Tautan tersalin' : 'Salin tautan'}</span>
          </Button>
          <ButtonAnchor
            variant="secondary"
            href={`https://wa.me/?text=${encodeURIComponent(`${data.title} ${window.location.href}`)}`}
          >
            Kirim ke WhatsApp
          </ButtonAnchor>
        </div>
      </article>

      {rest.length > 0 ? (
        <section className="mx-auto mt-16 max-w-3xl">
          <h2 className="text-2xl text-ink sm:text-3xl">Baca juga</h2>
          <ul className="mt-4 border-b border-line">
            {rest.map((item) => (
              <li key={item.id} className="border-t border-line">
                <Link
                  to={`/artikel/${item.slug}`}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 text-lg font-semibold underline-offset-4 hover:underline"
                >
                  {item.title}
                  <span className="text-sm font-normal text-mute">
                    {tanggal(item.published_at)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
