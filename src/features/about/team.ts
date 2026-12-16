/**
 * Tim capstone Asah 2026 (A26-CS044) yang membuat situs ini. Peran sesuai Project Plan.
 * Foto di public/media/tim/: persegi 168 px (3x ukuran tampil 56 px), webp. Kalau `photo`
 * kosong, kartu menampilkan inisial.
 */
export interface TeamMember {
  name: string;
  role: string;
  photo: string | null;
}

export const team: TeamMember[] = [
  { name: 'Azra Hudaya', role: 'AI Full-Stack Developer', photo: '/media/tim/azra-hudaya.webp' },
  {
    name: 'Muhamad Danendra Prawiraamijoyo',
    role: 'AI Full-Stack Developer',
    photo: '/media/tim/muhamad-danendra-prawiraamijoyo.webp',
  },
  {
    name: 'Zahwa Annisa Hendajani',
    role: 'Data Science Specialist',
    photo: '/media/tim/zahwa-annisa-hendajani.webp',
  },
  { name: 'Adam Kevin', role: 'Data Science Specialist', photo: '/media/tim/adam-kevin.webp' },
  {
    name: 'Yazid Hilmi Allamsyah',
    role: 'Next-Gen AI Engineer',
    photo: '/media/tim/yazid-hilmi-allamsyah.webp',
  },
  {
    name: 'Aldi Kurnia Fadillah',
    role: 'Next-Gen AI Engineer',
    photo: '/media/tim/aldi-kurnia-fadillah.webp',
  },
];

export function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? '';
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : '';
  return (first + last).toUpperCase();
}
