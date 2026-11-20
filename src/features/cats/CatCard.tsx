import { Link } from 'react-router-dom';
import type { Cat } from '@/types/domain';
import { CatStatusPill } from '@/components/ui/StatusPill';
import { mascotFor } from '@/lib/mascots';

export function CatCard({ cat }: { cat: Cat }) {
  const photo = cat.photos.find((item) => item.is_primary)?.photo_url ?? cat.photos[0]?.photo_url;

  return (
    <article className="lift group flex flex-col">
      <div className="relative">
        <Link
          to={`/kucing/${cat.id}`}
          className="block overflow-hidden rounded-[20px] bg-tosca-soft"
          aria-label={`Lihat profil ${cat.name}`}
        >
          {photo ? (
            <img
              src={photo}
              alt={`Foto ${cat.name}`}
              loading="lazy"
              className="aspect-4/3 w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : null}
        </Link>
        <span className="pointer-events-none absolute bottom-3 left-3 grid size-14 place-items-center rounded-full bg-cream/95 ring-1 ring-brown/10 sm:size-16">
          <img
            src={mascotFor(cat.id)}
            alt=""
            aria-hidden="true"
            className="max-h-[62%] w-auto transition-transform duration-300 group-hover:-translate-y-0.5"
          />
        </span>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-2xl text-brown">
            <Link to={`/kucing/${cat.id}`} className="hover:underline decoration-tosca-mid underline-offset-4">
              {cat.name}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-brown-muted">
            {cat.gender} · {cat.age_category} · {cat.personality_tags.slice(0, 2).join(', ')}
          </p>
        </div>
        <CatStatusPill status={cat.status} />
      </div>
    </article>
  );
}
