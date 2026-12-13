import type { Reservation } from '@/types/domain';
import { StatusTag } from '@/components/ui/StatusTag';
import { hariTanggal, jamSingkat } from '@/lib/format';

export function ReservationTicket({ reservation }: { reservation: Reservation }) {
  const details = [
    ['Tanggal', hariTanggal(reservation.reservation_date)],
    ['Jam', jamSingkat(reservation.reservation_time)],
    ['Tamu', `${reservation.guest_count} orang`],
    ['Area', reservation.table_area ?? 'Bebas'],
  ];

  return (
    <div className="rounded-card border border-line bg-white shadow-raised">
      <div className="p-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[13px] font-medium text-mute">Kode reservasi</p>
          <StatusTag status={reservation.status} />
        </div>
        <p className="mt-2 font-display text-[1.75rem] leading-tight font-extrabold tracking-tight sm:text-4xl">
          {reservation.reservation_code}
        </p>
      </div>
      <dl className="mx-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-dashed border-field py-5 sm:mx-6">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[13px] font-medium text-mute">{label}</dt>
            <dd className="mt-0.5 font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
