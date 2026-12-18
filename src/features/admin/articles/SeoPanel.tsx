import { useState } from 'react';
import { CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import type { SeoCheck } from '@/features/admin/articles/seoAnalysis';

const SITE_HOST = 'bilikkucing.com';

const clip = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;

export function SearchPreview({
  title,
  description,
  slug,
}: {
  title: string;
  description: string;
  slug: string;
}) {
  const [device, setDevice] = useState<'hp' | 'desktop'>('hp');
  const max = device === 'hp' ? { title: 55, description: 120 } : { title: 60, description: 155 };
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-ink">Pratinjau di Google</h3>
        <div role="group" aria-label="Ukuran layar pratinjau" className="flex gap-1">
          {(['hp', 'desktop'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={device === value}
              onClick={() => setDevice(value)}
              className={cn(
                'min-h-11 rounded-control px-3 text-[13px] font-semibold sm:min-h-8',
                device === value ? 'bg-ink text-white' : 'text-body hover:bg-track',
              )}
            >
              {value === 'hp' ? 'HP' : 'Desktop'}
            </button>
          ))}
        </div>
      </div>
      {/* Warna mengikuti hasil pencarian Google supaya admin mengenali bentuknya. */}
      <div
        className={cn(
          'mt-2 rounded-control border border-line bg-white p-3.5',
          device === 'hp' ? 'max-w-sm' : 'max-w-full',
        )}
      >
        <p className="truncate text-[13px] text-[#4d5156]">
          {SITE_HOST} › artikel › {slug || '…'}
        </p>
        <p className="mt-1 text-lg leading-snug text-[#1a0dab]">
          {clip(title || 'Judul artikel', max.title)}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[#4d5156]">
          {description ? clip(description, max.description) : 'Deskripsi belum diisi.'}
        </p>
      </div>
    </div>
  );
}

export function SharePreview({
  title,
  description,
  image,
}: {
  title: string;
  description: string;
  image: string | null;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-ink">Pratinjau saat dibagikan ke WhatsApp</h3>
      <div className="mt-2 max-w-sm overflow-hidden rounded-control border border-line bg-cream">
        {image ? (
          <img src={image} alt="" className="aspect-[1.91/1] w-full object-cover" />
        ) : (
          <div className="grid aspect-[1.91/1] place-items-center bg-track px-4 text-center text-[13px] text-mute">
            Tanpa gambar sampul, gambar umum Bilik Kucing yang dipakai.
          </div>
        )}
        <div className="p-3">
          <p className="line-clamp-2 text-[15px] font-semibold text-ink">
            {title || 'Judul artikel'}
          </p>
          <p className="mt-0.5 line-clamp-2 text-[13px] text-body">{description}</p>
          <p className="mt-1 text-xs text-mute">{SITE_HOST}</p>
        </div>
      </div>
    </div>
  );
}

export function SeoChecklist({ checks }: { checks: SeoCheck[] }) {
  const done = checks.filter((check) => check.ok).length;
  return (
    <div>
      <h3 className="text-sm font-semibold text-ink">
        Daftar cek{' '}
        <span className="font-normal text-mute">
          ({done} dari {checks.length} terpenuhi)
        </span>
      </h3>
      <p className="mt-1 text-[13px] text-mute">
        Panduan saja. Artikel tetap bisa disimpan walau ada yang belum terpenuhi.
      </p>
      <ul className="mt-3 grid gap-2.5">
        {checks.map((check) => (
          <li key={check.id} className="flex gap-2.5 text-sm leading-snug">
            {check.ok ? (
              <CheckCircleIcon
                size={20}
                weight="fill"
                className="mt-px shrink-0 text-green"
                role="img"
                aria-label="Terpenuhi"
              />
            ) : (
              <WarningCircleIcon
                size={20}
                weight="fill"
                className="mt-px shrink-0 text-amber"
                role="img"
                aria-label="Belum terpenuhi"
              />
            )}
            <span>
              <span className={check.ok ? 'text-body' : 'font-medium text-ink'}>{check.label}</span>
              {check.fix ? <span className="mt-0.5 block text-mute">{check.fix}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
