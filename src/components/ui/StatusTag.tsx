import type {
  ApplicationStatus,
  CatStatus,
  ReservationStatus,
  RiskLevel,
  SentimentLabel,
} from '@/types/domain';
import { cn } from '@/lib/cn';

type Tone = 'leaf' | 'tang' | 'ink' | 'brick' | 'outline' | 'quiet';
type Status =
  | CatStatus
  | ApplicationStatus
  | ReservationStatus
  | RiskLevel
  | SentimentLabel
  | 'warn'
  | 'error'
  | 'Terbit'
  | 'Draf';

const tones: Record<Tone, string> = {
  leaf: 'bg-leaf text-ink',
  tang: 'bg-tang text-ink',
  ink: 'bg-ink text-white',
  brick: 'bg-brick text-white',
  outline: 'bg-white text-ink ring-1 ring-ink ring-inset',
  quiet: 'bg-white text-mute ring-1 ring-field ring-inset',
};

const toneOf: Record<Status, Tone> = {
  Tersedia: 'leaf',
  'Dalam proses': 'tang',
  'Hanya di Kafe': 'outline',
  Diadopsi: 'ink',
  Baru: 'tang',
  Ditinjau: 'outline',
  Diterima: 'leaf',
  Ditolak: 'brick',
  Dikembalikan: 'quiet',
  'Menunggu Konfirmasi WA': 'tang',
  'Jadwal Wawancara Disepakati': 'outline',
  'Wawancara Selesai': 'outline',
  'Disetujui (Diadopsi)': 'leaf',
  'Menunggu Konfirmasi': 'tang',
  Dikonfirmasi: 'leaf',
  Selesai: 'ink',
  Dibatalkan: 'quiet',
  'Tidak Hadir': 'brick',
  Positif: 'leaf',
  Netral: 'quiet',
  Negatif: 'brick',
  Aman: 'leaf',
  'Perlu Konfirmasi': 'tang',
  'Red Flag': 'brick',
  warn: 'tang',
  error: 'brick',
  Terbit: 'leaf',
  Draf: 'quiet',
};

export function StatusTag({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-xs font-semibold whitespace-nowrap',
        tones[toneOf[status]],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </span>
  );
}
