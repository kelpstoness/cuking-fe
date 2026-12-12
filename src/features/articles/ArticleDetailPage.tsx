import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useArticle, useArticles } from '@/features/articles/useArticles';
import { usePageMeta } from '@/lib/usePageMeta';
import { tanggal, toParagraphs } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { ChapterHead } from '@/components/ui/Editorial';
import { ArrowLeftIcon, ArrowRightIcon, WhatsAppIcon } from '@/components/ui/icons';

/**
 * Halaman baca. Teks dikunci ke lebar baca yang nyaman, sementara foto
 * pembuka memakai lebar penuh supaya terasa seperti halaman majalah.
 */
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
      <div className="wrap py-10 sm:py-14">
        <div className="max-w-3xl">
          <LoadingState label="Memuat artikel" rows={4} />
        </div>
      </div>
    );
  }

  if (article.isError || !article.data) {
    return (
      <div className="wrap py-16">
        <div className="mx-auto max-w-2xl">
          <ErrorState
            title="Artikel tidak ditemukan"
            description="Alamat artikel mungkin salah, atau artikelnya sudah ditarik dari publikasi."
            onRetry={() => void article.refetch()}
          />
          <p className="mt-6">
            <Link
              to="/artikel"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-ink underline underline-offset-4"
            >
              Kembali ke daftar artikel
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const data = article.data;
  const paragraphs = toParagraphs(data.content);

  return (
    <article className="wrap py-8 sm:py-12">
      <Link
        to="/artikel"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink hover:underline"
      >
        <ArrowLeftIcon size={16} /> Semua artikel
      </Link>

      <header className="mt-5 border-t border-ink/20 pt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-xs text-ink-muted">
          <span>{tanggal(data.published_at)}</span>
          <span>Catatan pengelola</span>
        </div>
        <h1 className="display-xl mt-5 max-w-4xl text-ink">{data.title}</h1>
        {data.excerpt ? (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">{data.excerpt}</p>
        ) : null}
      </header>

      {data.cover_image_url ? (
        <figure className="mt-8">
          <img
            src={data.cover_image_url}
            alt={data.title}
            className="aspect-[16/9] w-full rounded-[var(--radius-card)] object-cover"
          />
          <figcaption className="mt-2.5 border-t border-ink/15 pt-2 text-xs text-ink-muted">
            {data.title} · Bilik Kucing
          </figcaption>
        </figure>
      ) : null}

      <div className="mx-auto mt-10 max-w-2xl">
        <div className="flex flex-col gap-5 text-lg leading-[1.8] text-ink">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className={index === 0 ? 'dropcap' : undefined}>
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-ink/15 pt-5">
          <p className="text-sm font-semibold text-ink">Bagikan</p>
          <Button variant="link" size="sm" className="px-0!" onClick={() => void share()}>
            {copied ? 'Tautan tersalin' : 'Salin tautan'}
          </Button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${data.title} ${window.location.href}`)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-ink/25 px-3 text-sm font-semibold text-ink hover:bg-paper"
          >
            <WhatsAppIcon size={16} /> Kirim ke WhatsApp
          </a>
        </div>
      </div>

      {others.data && others.data.length > 1 ? (
        <section className="mt-14 border-t border-ink/20 pt-8 sm:mt-20">
          <ChapterHead
            label="Artikel lain"
            title="Bacaan berikutnya"
            action={
              <Link
                to="/artikel"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
              >
                Semua artikel
              </Link>
            }
          />
          <ul className="mt-6 border-t border-ink/15">
            {others.data
              .filter((item) => item.id !== data.id)
              .slice(0, 3)
              .map((item) => (
                <li key={item.id} className="border-b border-ink/15">
                  <Link
                    to={`/artikel/${item.slug}`}
                    className="group flex items-baseline justify-between gap-6 py-4"
                  >
                    <span>
                      <span className="block font-display text-2xl leading-tight text-ink group-hover:text-tosca-deep">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-xs text-ink-muted">
                        {tanggal(item.published_at)}
                      </span>
                    </span>
                    <ArrowRightIcon
                      size={18}
                      className="shrink-0 text-ink-muted group-hover:text-ink"
                    />
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
