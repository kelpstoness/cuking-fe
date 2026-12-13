import { useEffect, useState } from 'react';
import { CatIcon, ChatCircleTextIcon, PawPrintIcon, SmileyIcon } from '@phosphor-icons/react';

const words = [
  { text: 'teman', icon: CatIcon },
  { text: 'kucing', icon: PawPrintIcon },
  { text: 'cerita', icon: ChatCircleTextIcon },
  { text: 'senyum', icon: SmileyIcon },
];

const HOLD_MS = 2200;

/** Hiasan visual. Pembaca layar mendapat kalimat tetap dari judul. */
export function RotatingWord() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((value) => (value + 1) % words.length);
    }, HOLD_MS);
    return () => window.clearInterval(timer);
  }, []);

  const { text, icon: Icon } = words[index];

  return (
    <span className="inline-flex h-[1.16em] items-center overflow-hidden rounded-full bg-tang pr-[0.3em] pl-[0.22em] align-middle">
      <span
        key={text}
        className="inline-flex animate-word-in items-center gap-[0.14em] pb-[0.08em]"
      >
        <Icon weight="fill" className="mt-[0.08em] size-[0.66em]" />
        {text}
      </span>
    </span>
  );
}
