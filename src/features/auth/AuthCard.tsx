import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

const cats = {
  face: { src: '/illustrations/cat-face.webp', size: 'w-28 sm:w-32' },
  maya: { src: '/illustrations/maya.webp', size: 'w-16 sm:w-20' },
  dusty: { src: '/illustrations/dusty.webp', size: 'w-32 sm:w-36' },
  petsy: { src: '/illustrations/petsy.webp', size: 'w-18 sm:w-22' },
};

export function AuthCard({
  title,
  description,
  cat,
  children,
}: {
  title: string;
  description: ReactNode;
  cat: keyof typeof cats;
  children: ReactNode;
}) {
  return (
    <div className="relative isolate px-5 pt-36 pb-20 sm:pt-44 sm:pb-32">
      <img
        src="/illustrations/paw-halftone.svg"
        alt=""
        className="pointer-events-none absolute top-40 left-[8%] -z-10 hidden w-64 -rotate-[16deg] opacity-20 lg:block"
      />
      <img
        src="/illustrations/paw-halftone.svg"
        alt=""
        className="pointer-events-none absolute right-[10%] bottom-24 -z-10 hidden w-48 rotate-[18deg] opacity-20 lg:block"
      />
      <div className="relative mx-auto max-w-[29rem]">
        <img
          src={cats[cat].src}
          alt=""
          className={cn('absolute right-7 bottom-full z-10 translate-y-[18%]', cats[cat].size)}
        />
        <div className="rounded-card border border-line bg-white p-5 shadow-raised sm:p-8">
          <h1 className="text-3xl leading-tight text-ink sm:text-4xl">{title}</h1>
          <p className="mt-2.5 leading-relaxed text-body">{description}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

export function MockNote({ children }: { children: ReactNode }) {
  return (
    <p className="mt-6 rounded-control bg-track px-4 py-3 text-[13px] leading-relaxed text-body">
      {children}
    </p>
  );
}
