import { Link } from 'react-router-dom';
import { useArticles } from '@/features/articles/useArticles';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { PageHead } from '@/components/ui/Editorial';
import { ArrowRightIcon } from '@/components/ui/icons';
import { tanggal } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';

/**
 * Indeks artikel disusun seperti daftar isi majalah: satu tulisan pembuka
 * dengan foto besar, sisanya baris bernomor yang mudah dipindai.
 */
export function ArticlesPage() {
  usePageMeta(
    'Artikel soal kucing dan adopsi, Bilik Kucing',
    'Catatan soal kucing rescue, adopsi, dan keseharian di Bilik Kucing.',
  );

  const articles = useArticles();
  const [featured, ...rest] = articles.data ?? [];

  return (
    <div className="wrap py-10 sm:py-14">
      <PageHead
        label="Artikel"
        title="Catatan dari kafe"
        description="Tulisan pengelola soal kucing rescue, adopsi, dan keseharian di Kukusan."
        aside={
          <p className="text-xs text-ink-muted">
            {articles.isPending
              ? 'Memuat tulisan'
              : articles.data
                ? `${articles.data.length} tulisan`
                : 'Gagal dimuat'}
          </p>
        }
      />

      <div className="mt-8">
        {articles.isPending ? <LoadingState label="Memuat artikel" rows={3} /> : null}
        {articles.isError ? (
          <ErrorState
            description="Artikel gagal dimuat dari server. Coba muat ulang."
            onRetry={() => void articles.refetch()}
          />
        ) : null}
        {articles.data && articles.data.length === 0 ? (
          <p className="mt-8 border-t border-ink/20 py-10 text-ink-muted">
            Belum ada tulisan. Pantau IG @bilik.kucing dulu.
          </p>
        ) : null}
      </div>

      {featured ? (
        <article className="mt-8 grid gap-6 md:grid-cols-12 md:items-center md:gap-10">
          <Link
            to={`/artikel/${featured.slug}`}
            className="group block md:col-span-7"
            aria-label={featured.title}
          >
            {featured.cover_image_url ? (
              <div className="overflow-hidden rounded-[var(--radius-card)]">
                <img
                  src={featured.cover_image_url}
                  alt=""
                  className="aspect-[3/2] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
            ) : (
              <div className="aspect-[3/2] w-full rounded-[var(--radius-card)] bg-shell" />
            )}
          </Link>
          <div className="md:col-span-5">
            <p className="chapter">
              <span className="chapter-num">01</span>
              Tulisan pembuka
            </p>
            <p className="mt-4 text-xs text-ink-muted">{tanggal(featured.published_at)}</p>
            <h2 className="display-lg mt-2 text-ink">
              <Link
                to={`/artikel/${featured.slug}`}
                className="link-wipe decoration-ink/40 underline-offset-4 hover:text-tosca-deep"
              >
                {featured.title}
              </Link>
            </h2>
            <p className="mt-3 max-w-md text-base leading-relaxed text-ink-muted">
              {featured.excerpt}
            </p>
            <Link
              to={`/artikel/${featured.slug}`}
              className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
            >
              Baca tulisan <ArrowRightIcon size={16} />
            </Link>
          </div>
        </article>
      ) : null}

      {rest.length > 0 ? (
        <section className="mt-12 sm:mt-16">
          <div className="flex items-baseline justify-between gap-4 border-b border-ink/25 pb-2">
            <h2 className="text-xs font-semibold text-ink">Tulisan lain</h2>
            <p className="text-xs text-ink-muted">Tanggal terbit</p>
          </div>
          <ol>
            {rest.map((article, index) => (
              <li key={article.id} className="border-b border-ink/15">
                <Link
                  to={`/artikel/${article.slug}`}
                  className="group grid grid-cols-[2rem_1fr] gap-x-4 gap-y-1 py-5 transition-colors hover:bg-paper sm:grid-cols-[3rem_1fr_10rem] sm:items-baseline sm:gap-x-6 sm:py-6"
                >
                  <span className="font-display text-2xl leading-none text-tosca-deep">
                    {String(index + 2).padStart(2, '0')}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-2xl leading-tight text-ink group-hover:text-tosca-deep sm:text-3xl">
                      {article.title}
                    </span>
                    <span className="mt-1.5 block max-w-xl text-sm leading-relaxed text-ink-muted">
                      {article.excerpt}
                    </span>
                  </span>
                  <span className="col-start-2 text-xs text-ink-muted sm:col-start-3 sm:text-right">
                    {tanggal(article.published_at)}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
