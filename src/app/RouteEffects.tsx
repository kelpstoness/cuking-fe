import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePageMeta } from '@/lib/usePageMeta';

export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      // Anchor seperti /#alur dipakai tautan dari halaman lain. Halaman tujuan
      // baru dirender setelah navigasi, jadi elemennya dicari beberapa frame.
      const id = hash.slice(1);
      let percobaan = 0;
      const cari = () => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'instant', block: 'start' });
          return;
        }
        if (percobaan < 30) {
          percobaan += 1;
          requestAnimationFrame(cari);
        }
      };
      cari();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
}

export function DefaultMeta() {
  usePageMeta(
    'Bilik Kucing, cat cafe dan program adopsi di Depok',
    'Menu, jam buka, profil kucing, dan program adopsi Bilik Kucing di Kukusan, Beji, Depok. Ini deskripsi bawaan untuk halaman yang tidak punya deskripsi sendiri.',
  );
  return null;
}
