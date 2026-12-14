/**
 * Jam buka disimpan sebagai satu kalimat di site_settings. Dua hal yang diambil
 * dari situ: rentang jam, dan hari tutup. Status buka dihitung dari jam asli,
 * bukan dari tebakan.
 */
export type OpeningStatus = { label: string; open: boolean; hours: string } | null;

const NAMA_HARI = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];

function jam(hours: string) {
  const cocok = hours.match(/(\d{1,2})[.:](\d{2})\s*(?:sampai|-|s\/d)\s*(\d{1,2})[.:](\d{2})/i);
  if (!cocok) return null;
  return {
    buka: Number(cocok[1]) + Number(cocok[2]) / 60,
    tutup: Number(cocok[3]) + Number(cocok[4]) / 60,
    teks: `${cocok[1]}.${cocok[2]} sampai ${cocok[3]}.${cocok[4]}`,
  };
}

/** Aturan untuk formulir reservasi: jam mulai, jam tutup, dan indeks hari libur. */
export function openingRules(openingHours: string | undefined) {
  const rentang = openingHours ? jam(openingHours) : null;
  const tutup = openingHours?.match(/([a-z]+)\s*tutup/i)?.[1]?.toLowerCase();
  return {
    openHour: rentang ? Math.ceil(rentang.buka) : 12,
    closeHour: rentang ? Math.floor(rentang.tutup) : 21,
    closedDay: tutup ? NAMA_HARI.indexOf(tutup) : -1,
  };
}

export function openingStatus(openingHours: string | undefined, now = new Date()): OpeningStatus {
  const rentang = openingHours ? jam(openingHours) : null;
  if (!openingHours || !rentang) return null;

  const hariIni = NAMA_HARI[now.getDay()];
  const hariTutup = openingHours.match(/([a-z]+)\s*tutup/i)?.[1]?.toLowerCase();

  if (hariTutup && hariIni === hariTutup) {
    return { label: 'Tutup hari ini', open: false, hours: rentang.teks };
  }

  const menit = now.getHours() + now.getMinutes() / 60;
  const buka = menit >= rentang.buka && menit < rentang.tutup;
  return { label: buka ? 'Buka sekarang' : 'Tutup sekarang', open: buka, hours: rentang.teks };
}

const SCHEMA_HARI = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Jam buka dalam format schema.org. Null kalau kalimatnya tidak bisa dibaca. */
export function openingSpec(openingHours: string | undefined) {
  const rentang = openingHours ? jam(openingHours) : null;
  if (!openingHours || !rentang) return null;
  const { closedDay } = openingRules(openingHours);
  const pad = (value: number) =>
    `${String(Math.floor(value)).padStart(2, '0')}:${String(Math.round((value % 1) * 60)).padStart(2, '0')}`;
  return {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: SCHEMA_HARI.filter((_, index) => index !== closedDay),
    opens: pad(rentang.buka),
    closes: pad(rentang.tutup),
  };
}
