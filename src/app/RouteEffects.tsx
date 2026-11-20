import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePageMeta } from '@/lib/usePageMeta';

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function DefaultMeta() {
  usePageMeta(
    'Bilik Kucing, cat cafe dan program adopsi di Depok',
    'Menu, jam buka, profil kucing, dan program adopsi Bilik Kucing di Kukusan, Beji, Depok.',
  );
  return null;
}
