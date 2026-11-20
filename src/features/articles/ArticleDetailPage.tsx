import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useArticle, useArticles } from '@/features/articles/useArticles';
import { usePageMeta } from '@/lib/usePageMeta';
import { tanggal, toParagraphs } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { ArrowLeftIcon, WhatsAppIcon } from '@/components/ui/icons';

export function ArticleDetailPage() {
  const { slug } = useParams();
  const article = useArticle(slug);
  const others = useArticles();
  const [copied, setCopied] = useState(false);

  usePageMeta(
    article.data?.meta_title ?? article.data?.title ?? 'Artikel',
    article.data?.meta_description ?? article.data?.excerpt ?? undefined,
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
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <LoadingState label="Memuat artikel" rows={4} />
      </div>
    );
  }

  if (article.isError || !article.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="Artikel tidak ditemukan"
          description="Alamat artikel mungkin salah, atau artikelnya sudah ditarik dari publikasi."
          onRetry={() => void article.refetch()}
        />
        <div className="mt-6 text-center">
          <Link to="/artikel" className="text-sm font-semibold underline underline-offset-4">
            Kembali ke daftar artikel
          </Link>
        </div>
      </div>
    );
  }

  const data = article.data;
  const paragraphs = toParagraphs(data.content);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link to="/artikel" className="inline-flex items-center gap-2 text-sm font-semibold text-brown hover:underline">
        <ArrowLeftIcon size={16} /> Semua artikel
      </Link>

      <header className="mt-5">
        <p className="text-sm text-brown-muted">{tanggal(data.published_at)}</p>
        <h1 className="mt-2 text-4xl text-brown sm:text-5xl">{data.title}</h1>
        {data.excerpt ? <p className="mt-4 text-lg leading-relaxed text-brown-muted">{data.excerpt}</p> : null}
      </header>

      {data.cover_image_url ? (
        <img
          src={data.cover_image_url}
          alt={data.title}
          className="mt-7 aspect-video w-full rounded-[var(--radius-card)] object-cover"
        />
      ) : null}

      <div className="mt-8 flex flex-col gap-5 text-[1.02rem] leading-[1.75] text-brown">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-brown/15 pt-6">
        <p className="text-sm font-semibold text-brown">Bagikan</p>
        <Button variant="outline" size="sm" onClick={() => void share()}>
          {copied ? 'Tautan tersalin' : 'Salin tautan'}
        </Button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${data.title} ${window.location.href}`)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-brown/25 px-3 text-sm font-semibold text-brown hover:bg-paper"
        >
          <WhatsAppIcon size={16} /> Kirim ke WhatsApp
        </a>
      </div>

      {others.data && others.data.length > 1 ? (
        <section className="mt-12">
          <h2 className="text-2xl text-brown">Artikel lain</h2>
          <ul className="mt-4 divide-y divide-brown/12 border-y border-brown/12">
            {others.data
              .filter((item) => item.id !== data.id)
              .slice(0, 3)
              .map((item) => (
                <li key={item.id} className="py-3">
                  <Link to={`/artikel/${item.slug}`} className="font-semibold text-brown hover:underline">
                    {item.title}
                  </Link>
                  <p className="text-xs text-brown-muted">{tanggal(item.published_at)}</p>
                </li>
              ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
