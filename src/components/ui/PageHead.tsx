import type { ReactNode } from 'react';

export function PageHead({
  title,
  description,
  aside,
}: {
  title: string;
  description?: string;
  aside?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
      <div className="max-w-2xl">
        <h1 className="text-4xl leading-[1.08] text-ink sm:text-5xl lg:text-[3.5rem]">{title}</h1>
        {description ? (
          <p className="mt-4 text-base leading-relaxed text-body sm:text-lg">{description}</p>
        ) : null}
      </div>
      {aside}
    </header>
  );
}
