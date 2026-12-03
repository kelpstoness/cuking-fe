import { Link } from 'react-router-dom';
import { quizStore } from '@/features/quiz/quizStore';
import { ButtonLink } from '@/components/ui/Button';
import { StatusLabel } from '@/components/ui/StatusPill';
import { scoreLabel } from '@/lib/format';
import { PawIcon } from '@/components/ui/icons';
import { mascotFor } from '@/lib/mascots';

export function ResultPage() {
  const snapshot = quizStore.read();

  if (!snapshot?.result || snapshot.result.recommendations.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <PawIcon size={44} />
        <h1 className="mt-4 text-4xl text-brown">Belum ada catatan rumah</h1>
        <p className="mx-auto mt-3 max-w-md text-brown-muted">
          Catatannya muncul setelah kamu menjawab pertanyaan soal rumah. Datanya disimpan di tab ini saja.
        </p>
        <ButtonLink to="/kuis" className="mt-6">
          Cerita soal rumahmu
        </ButtonLink>
      </div>
    );
  }

  const { preferences, result } = snapshot;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl text-brown sm:text-5xl">Yang paling pas sama rumahmu</h1>
      <p className="mt-3 max-w-2xl text-brown-muted">
        Urut dari yang paling pas, dilihat dari sifat kucing, energinya, dan kondisi rumahmu. Ini
        bahan obrolan sama pengelola, bukan keputusan otomatis.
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
                  <h2 className="text-3xl text-brown">{item.cat.name}</h2>
                  <StatusLabel status={item.cat.status} />
                </div>
                <p className="mt-1 text-sm text-brown-muted">
                  {item.cat.gender} · {item.cat.age_display} · {item.cat.personality_tags.join(', ')}
                </p>

                <p className="mt-3 text-sm text-brown-muted">{scoreLabel(item.match_score)}</p>

                <p className="mt-4 text-sm leading-relaxed text-brown">{item.match_reason}</p>

                <div className="mt-5">
                  <Link
                    to={`/kucing/${item.cat.id}`}
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-brown underline decoration-tosca-mid decoration-2 underline-offset-[6px]"
                  >
                    Lihat profil {item.cat.name}
                  </Link>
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
          Ubah jawaban
        </ButtonLink>
      </section>
    </div>
  );
}
