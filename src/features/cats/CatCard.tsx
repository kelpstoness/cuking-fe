import { Link } from 'react-router-dom';
import type { Cat } from '@/types/domain';
import { StatusLabel } from '@/components/ui/StatusPill';
import { mascotFor } from '@/lib/mascots';

/**
 * Kartu kucing tanpa kotak: foto, nama, satu baris keterangan, dan maskot
 * kecil di ujung baris. Penanda status berupa teks, bukan pil.
 */
export function CatCard({ cat }: { cat: Cat }) {
  const photo = cat.photos.find((item) => item.is_primary)?.photo_url ?? cat.photos[0]?.photo_url;

  return (
    <article className="group flex flex-col">
      <Link
        to={`/kucing/${cat.id}`}
        className="block overflow-hidden rounded-[10px] bg-tosca-soft"
        aria-label={`Lihat profil ${cat.name}`}
      >
        {photo ? (
          <img
            src={photo}
            alt={`Foto ${cat.name}`}
            loading="lazy"
            className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : null}
      </Link>

      <div className="mt-3 flex items-end gap-3 border-t border-brown/12 pt-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-2xl leading-tight text-brown">
            <Link to={`/kucing/${cat.id}`} className="hover:underline decoration-brown/30 underline-offset-4">
              {cat.name}
            </Link>
          </h3>
          <p className="mt-1 truncate text-sm text-brown-muted">
            {cat.gender} · {cat.age_category} {cat.age_months} bulan
          </p>
          <div className="mt-1.5">
            <StatusLabel status={cat.status} />
          </div>
        </div>
        <span className="mb-0.5 mr-0.5 grid size-12 shrink-0 place-items-center">
          <img
            src={mascotFor(cat.id)}
            alt=""
            aria-hidden="true"
            className="max-h-12 max-w-12 rotate-[-3deg] object-contain transition-transform duration-300 group-hover:-translate-y-1"
          />
        </span>
      </div>
    </article>
  );
}
