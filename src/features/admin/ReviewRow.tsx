import type { ReactNode } from 'react';
import { StarIcon, TrashIcon } from '@phosphor-icons/react';
import { IconButton } from '@/components/ui/Button';
import { StatusTag } from '@/components/ui/StatusTag';
import { tanggal } from '@/lib/format';
import type { SentimentLabel } from '@/types/domain';

/** Dipakai ulasan kafe dan penilaian screening. `children` untuk kontrol yang hanya ada di satu jenis. */
export function ReviewRow({
  name,
  rating,
  sentiment,
  createdAt,
  comment,
  note,
  analyzing,
  onAnalyze,
  onRemove,
  children,
}: {
  name: string;
  rating: number;
  sentiment: SentimentLabel | null;
  createdAt: string;
  comment: string | null;
  note?: string;
  analyzing: boolean;
  onAnalyze: () => void;
  onRemove: () => void;
  children?: ReactNode;
}) {
  return (
    <li className="border-t border-line py-5 first:border-0">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="font-semibold">{name}</p>
        <span role="img" aria-label={`${rating} dari 5 bintang`} className="flex text-green">
          {[1, 2, 3, 4, 5].map((value) => (
            <StarIcon key={value} size={16} weight={value <= rating ? 'fill' : 'regular'} />
          ))}
        </span>
        {sentiment ? <StatusTag status={sentiment} /> : null}
        <span className="text-[13px] text-mute">{tanggal(createdAt)}</span>
      </div>
      {comment ? <p className="mt-2 max-w-3xl leading-relaxed text-body">{comment}</p> : null}
      {note ? <p className="mt-2 text-sm font-semibold text-brick">{note}</p> : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {children}
        <button
          type="button"
          onClick={onAnalyze}
          disabled={analyzing}
          aria-label={`Analisis ulang sentimen ${name}`}
          className="min-h-11 text-sm font-semibold text-green underline underline-offset-4 disabled:text-mute sm:min-h-9"
        >
          Analisis ulang
        </button>
        <span className="ml-auto">
          <IconButton danger label={`Hapus ulasan ${name}`} onClick={onRemove}>
            <TrashIcon size={18} />
          </IconButton>
        </span>
      </div>
    </li>
  );
}
