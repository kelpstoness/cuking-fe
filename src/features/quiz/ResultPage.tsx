import { Link } from 'react-router-dom';
import { quizStore } from '@/features/quiz/quizStore';
import { ButtonLink } from '@/components/ui/Button';
import { StatusLabel } from '@/components/ui/StatusPill';
import { ChapterHead } from '@/components/ui/Editorial';
import { scoreLabel } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import { PawIcon } from '@/components/ui/icons';

export function ResultPage() {
  const snapshot = quizStore.read();

  usePageMeta(
    'Hasil kuis, Bilik Kucing',
    'Rekomendasi kucing yang paling cocok dengan rumahmu, dari jawaban kuis Bilik Kucing.',
    { index: false },
  );

  if (!snapshot?.result || snapshot.result.recommendations.length === 0) {
    return (
      <div className="wrap py-16 sm:py-24">
        <div className="mx-auto max-w-xl">
          <PawIcon size={40} />
          <h1 className="display-xl mt-4 text-ink">Belum ada catatan rumah</h1>
          <p className="mt-3 text-ink-muted">
            Catatan ini muncul setelah kamu menjawab pertanyaan soal rumah. Datanya disimpan di tab
            ini saja.
          </p>
          <ButtonLink to="/kuis" className="mt-6">
            Cerita soal rumahmu
          </ButtonLink>
        </div>
      </div>
    );
  }

  const { preferences, result } = snapshot;

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="border-t border-ink/20 pt-5">
        <p className="chapter">
          <span className="chapter-num">Hasil</span>
          Tiga yang paling dekat
        </p>
        <h1 className="display-xl mt-5 max-w-3xl text-ink">Yang paling pas dengan rumahmu</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">
          Diurutkan dari yang paling cocok, dilihat dari sifat kucing, energinya, dan kondisi
          rumahmu. Ini bahan obrolan dengan pengelola, bukan keputusan otomatis.
        </p>
      </header>

      <ol className="mt-10 border-t border-ink/25">
        {result.recommendations.map((item, index) => {
          const photo = item.cat.photos[0]?.photo_url;
          return (
            <li key={item.cat.id} className="border-b border-ink/20">
              <article className="grid grid-cols-[2rem_1fr] gap-x-4 gap-y-5 py-6 sm:grid-cols-[3rem_10rem_1fr] sm:gap-x-6 sm:py-8 lg:grid-cols-[4rem_14rem_1fr]">
                <p className="font-display text-3xl leading-none text-tosca-deep sm:text-4xl">
                  {String(index + 1).padStart(2, '0')}
                </p>

                <div className="col-start-2 self-start sm:col-start-2">
                  <div className="photo-frame aspect-square w-full bg-shell sm:aspect-4/5">
                    {photo ? (
                      <img
                        src={photo}
                        alt={`Foto ${item.cat.name}`}
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    ) : null}
                  </div>
                </div>

                <div className="col-start-2 min-w-0 sm:col-start-3">
                  <p className="text-xs font-semibold text-ink-muted">
                    {scoreLabel(item.match_score)}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
                    <h2 className="display-lg text-ink">{item.cat.name}</h2>
                    <StatusLabel status={item.cat.status} />
                  </div>
                  <p className="mt-1.5 text-sm text-ink-muted">
                    {item.cat.gender} · {item.cat.age_category} {item.cat.age_months} bulan
                    {item.cat.personality_tags.length > 0
                      ? ` · ${item.cat.personality_tags.join(', ')}`
                      : ''}
                  </p>

                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink">
                    {item.match_reason}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                    {item.cat.status === 'Tersedia' ? (
                      <ButtonLink to={`/adopsi/${item.cat.id}`} size="sm">
                        Ajukan adopsi
                      </ButtonLink>
                    ) : null}
                    <Link
                      to={`/kucing/${item.cat.id}`}
                      className="inline-flex min-h-11 items-center text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
                    >
                      Lihat profil {item.cat.name}
                    </Link>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      <section className="mt-12 grid gap-8 border-t border-ink/20 pt-8 md:grid-cols-12">
        <div className="md:col-span-4">
          <ChapterHead label="Jawabanmu" title="Yang tadi kamu isi" />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
            Jawaban ini ikut terkirim kalau kamu mengajukan adopsi dari hasil kuis.
          </p>
          <ButtonLink to="/kuis" variant="ghost" className="mt-4 px-0!">
            Ubah jawaban
          </ButtonLink>
        </div>

        <dl className="grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2 md:col-span-8">
          <div className="border-t border-ink/15 pt-3">
            <dt className="text-ink-muted">Kondisi rumah</dt>
            <dd className="mt-1 font-semibold text-ink">{preferences.living_condition}</dd>
          </div>
          <div className="border-t border-ink/15 pt-3">
            <dt className="text-ink-muted">Alergi di rumah</dt>
            <dd className="mt-1 font-semibold text-ink">{preferences.allergy_status}</dd>
          </div>
          <div className="border-t border-ink/15 pt-3">
            <dt className="text-ink-muted">Izin penghuni</dt>
            <dd className="mt-1 font-semibold text-ink">{preferences.family_permission}</dd>
          </div>
          <div className="border-t border-ink/15 pt-3">
            <dt className="text-ink-muted">Waktu luang</dt>
            <dd className="mt-1 font-semibold text-ink">{preferences.daily_free_time}</dd>
          </div>
          <div className="border-t border-ink/15 pt-3">
            <dt className="text-ink-muted">Pengalaman</dt>
            <dd className="mt-1 font-semibold text-ink">{preferences.cat_experience}</dd>
          </div>
          <div className="border-t border-ink/15 pt-3">
            <dt className="text-ink-muted">Sifat yang dicari</dt>
            <dd className="mt-1 font-semibold text-ink">
              {preferences.preferred_traits.join(', ') || '-'}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
