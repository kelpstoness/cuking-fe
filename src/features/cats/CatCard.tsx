import { Link } from 'react-router-dom';
import type { Cat } from '@/types/domain';
import { CatStatusPill } from '@/components/ui/StatusPill';

export function CatCard({ cat }: { cat: Cat }) {
  const photo = cat.photos.find((item) => item.is_primary)?.photo_url ?? cat.photos[0]?.photo_url;

  return (
    <article className="group flex flex-col">
      <Link
        to={`/kucing/${cat.id}`}
        className="arch-frame block aspect-[5/6] overflow-hidden bg-tosca-soft"
        aria-label={`Lihat profil ${cat.name}`}
      >
        {photo ? (
          <img
            src={photo}
            alt={`Foto ${cat.name}`}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : null}
      </Link>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-2xl text-brown">
            <Link to={`/kucing/${cat.id}`} className="hover:underline decoration-tosca-mid underline-offset-4">
              {cat.name}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-brown-muted">
            {cat.gender} · {cat.age_category} · {cat.is_sterilized ? 'sudah steril' : 'belum steril'}
          </p>
        </div>
        <CatStatusPill status={cat.status} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-brown-muted">
        {cat.personality_tags.join(', ')}
      </p>
    </article>
  );
}
