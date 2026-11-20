import { Link } from 'react-router-dom';
import { useArticles } from '@/features/articles/useArticles';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { tanggal } from '@/lib/format';

export function ArticlesPage() {
  const articles = useArticles();
  const [featured, ...rest] = articles.data ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="max-w-2xl">
        <h1 className="text-5xl text-brown sm:text-6xl">Artikel</h1>
        <p className="mt-3 text-brown-muted">
          Catatan pengelola kafe soal adopsi, perawatan kucing rescue, dan hal-hal praktis sebelum membawa
          kucing pulang.
        </p>
      </header>

      <div className="mt-8">
        {articles.isPending ? <LoadingState label="Memuat artikel" rows={3} /> : null}
        {articles.isError ? (
          <ErrorState
            description="Artikel gagal dimuat dari server. Coba muat ulang."
            onRetry={() => void articles.refetch()}
          />
        ) : null}
        {articles.data && articles.data.length === 0 ? (
          <p className="card-flat px-6 py-10 text-center text-brown-muted">
            Belum ada artikel yang terbit. Pantau Instagram @bilik.kucing untuk kabar terbaru.
          </p>
        ) : null}
      </div>

      {featured ? (
        <article className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          {featured.cover_image_url ? (
            <Link to={`/artikel/${featured.slug}`} className="block overflow-hidden rounded-[var(--radius-card)]">
              <img
                src={featured.cover_image_url}
                alt={featured.title}
                className="aspect-video w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
              />
            </Link>
          ) : null}
          <div>
            <p className="text-xs font-semibold text-brown-muted">{tanggal(featured.published_at)}</p>
            <h2 className="mt-2 text-3xl text-brown sm:text-4xl">
              <Link to={`/artikel/${featured.slug}`} className="hover:underline decoration-tosca-mid underline-offset-4">
                {featured.title}
              </Link>
            </h2>
            <p className="mt-3 text-brown-muted">{featured.excerpt}</p>
            <Link
              to={`/artikel/${featured.slug}`}
              className="mt-4 inline-block text-sm font-bold text-brown underline decoration-tosca-mid decoration-2 underline-offset-4"
            >
              Baca artikel
            </Link>
          </div>
        </article>
      ) : null}

      {rest.length > 0 ? (
        <div className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2">
          {rest.map((article) => (
            <article key={article.id} className="border-t border-brown/15 pt-5">
              <p className="text-xs font-semibold text-brown-muted">{tanggal(article.published_at)}</p>
              <h2 className="mt-1.5 text-2xl text-brown">
                <Link to={`/artikel/${article.slug}`} className="hover:underline decoration-tosca-mid underline-offset-4">
                  {article.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-brown-muted">{article.excerpt}</p>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
