import { sizedPhoto } from '@/lib/catPhoto';
import { Link } from 'react-router-dom';
import { useArticles } from '@/features/articles/useArticles';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { PageHead } from '@/components/ui/PageHead';
import { tanggal } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';

export function ArticlesPage() {
  usePageMeta(
    'Artikel soal kucing dan adopsi, Bilik Kucing',
    'Catatan soal kucing rescue, adopsi, dan keseharian di Bilik Kucing.',
  );

  const articles = useArticles();
  const [featured, ...rest] = articles.data ?? [];

  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead
        title="Catatan dari kafe"
        description="Tulisan pengelola soal kucing rescue, adopsi, dan keseharian di Kukusan."
      />

      <div className="mt-10">
        {articles.isPending ? <LoadingState label="Memuat artikel" /> : null}
        {articles.isError ? (
          <ErrorState
            title="Artikel gagal dimuat"
            description="Cek koneksi internetmu, lalu coba lagi."
            onRetry={() => void articles.refetch()}
          />
        ) : null}
        {articles.data && !featured ? (
          <EmptyState
            title="Belum ada tulisan"
            description="Kabar terbaru kafe ada di Instagram @bilik.kucing."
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
              <div className="grid aspect-3/2 place-items-center rounded-photo bg-green">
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
          <ul className="mt-14 border-b border-line">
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
