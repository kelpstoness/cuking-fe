import { Link } from 'react-router-dom';
import { quizStore } from '@/features/quiz/quizStore';
import { ButtonLink } from '@/components/ui/Button';
import { CatStatusPill } from '@/components/ui/StatusPill';
import { scoreLabel } from '@/lib/format';
import { PawIcon } from '@/components/ui/icons';
import { mascotFor } from '@/lib/mascots';

export function ResultPage() {
  const snapshot = quizStore.read();

  if (!snapshot?.result || snapshot.result.recommendations.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <PawIcon size={44} />
        <h1 className="mt-4 text-4xl text-brown">Belum ada hasil kuis</h1>
        <p className="mx-auto mt-3 max-w-md text-brown-muted">
          Hasil muncul setelah kamu menyelesaikan enam pertanyaan. Datanya disimpan di tab ini saja.
        </p>
        <ButtonLink to="/kuis" className="mt-6">
          Isi kuis kecocokan
        </ButtonLink>
      </div>
    );
  }

  const { preferences, result } = snapshot;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-sm font-medium text-brown-muted">Hasil kuis</p>
      <h1 className="mt-2 text-4xl text-brown sm:text-5xl">Ini yang paling cocok</h1>
      <p className="mt-3 max-w-2xl text-brown-muted">
        Urut dari skor tertinggi. Skornya dari sifat kucing, energi, sama kondisi rumahmu. Keputusan akhir
        tetap di pengelola.
      </p>

      <div className="mt-8 flex flex-col gap-5">
        {result.recommendations.map((item) => {
          const photo = item.cat.photos[0]?.photo_url;
          return (
            <article key={item.cat.id} className="card-flat grid gap-5 p-4 sm:grid-cols-[10rem_1fr] sm:p-5">
              <div className="relative">
                <div className="arch-frame aspect-square w-full bg-tosca-soft sm:aspect-4/5">
                  {photo ? <img src={photo} alt={`Foto ${item.cat.name}`} className="size-full object-cover" /> : null}
                </div>
                <span className="absolute bottom-2 right-2 grid size-14 place-items-center rounded-full bg-cream/95 ring-1 ring-brown/10">
                  <img src={mascotFor(item.cat.id)} alt="" aria-hidden="true" className="max-h-[62%] w-auto" />
                </span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="grid size-7 place-items-center rounded-full bg-brown text-xs font-bold text-cream">
                    {item.rank_order}
                  </span>
                  <h2 className="text-3xl text-brown">{item.cat.name}</h2>
                  <CatStatusPill status={item.cat.status} />
                </div>
                <p className="mt-1 text-sm text-brown-muted">
                  {item.cat.gender} · {item.cat.age_display} · {item.cat.personality_tags.join(', ')}
                </p>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-brown">{scoreLabel(item.match_score)}</span>
                    <span className="text-sm font-bold tabular-nums text-brown">
                      {item.match_score.toFixed(1)}
                      <span className="ml-1 font-normal text-brown-muted">dari 100</span>
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-sand"
                    role="img"
                    aria-label={`Skor kecocokan ${item.match_score.toFixed(1)} dari 100`}
                  >
                    <div className="h-full rounded-full bg-tosca-deep" style={{ width: `${item.match_score}%` }} />
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-brown">{item.match_reason}</p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to={`/kucing/${item.cat.id}`}
                    className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] border border-brown/25 px-4 text-sm font-semibold text-brown hover:bg-cream"
                  >
                    Lihat profil {item.cat.name}
                  </Link>
                  <ButtonLink to={`/adopsi/${item.cat.id}`} size="sm" className="px-4">
                    Ajukan adopsi
                  </ButtonLink>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <section className="mt-10 rounded-[var(--radius-card)] border border-brown/15 bg-paper p-6">
        <h2 className="text-2xl text-brown">Jawabanmu</h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-brown-muted">Kondisi rumah</dt>
            <dd className="font-semibold text-brown">{preferences.living_condition}</dd>
          </div>
          <div>
            <dt className="text-brown-muted">Alergi di rumah</dt>
            <dd className="font-semibold text-brown">{preferences.allergy_status}</dd>
          </div>
          <div>
            <dt className="text-brown-muted">Izin penghuni</dt>
            <dd className="font-semibold text-brown">{preferences.family_permission}</dd>
          </div>
          <div>
            <dt className="text-brown-muted">Waktu luang</dt>
            <dd className="font-semibold text-brown">{preferences.daily_free_time}</dd>
          </div>
          <div>
            <dt className="text-brown-muted">Pengalaman</dt>
            <dd className="font-semibold text-brown">{preferences.cat_experience}</dd>
          </div>
          <div>
            <dt className="text-brown-muted">Sifat yang dicari</dt>
            <dd className="font-semibold text-brown">{preferences.preferred_traits.join(', ') || '-'}</dd>
          </div>
        </dl>
        <ButtonLink to="/kuis" variant="ghost" className="mt-4 px-0">
          Ulangi kuis dengan jawaban berbeda
        </ButtonLink>
      </section>
    </div>
  );
}
