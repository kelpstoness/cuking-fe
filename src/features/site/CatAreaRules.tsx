import { CheckIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import type { CatAreaRule } from '@/types/domain';

/** Daftar aturan Catroom Area dari pengaturan situs. Tidak merender apa pun kalau kosong. */
export function CatAreaRuleList({
  rules,
  className,
}: {
  rules: CatAreaRule[] | undefined;
  className?: string;
}) {
  if (!rules || rules.length === 0) return null;
  return (
    <ul className={cn('space-y-2.5', className)}>
      {rules.map((rule, index) => (
        <li key={`${rule.title}-${index}`} className="flex gap-2.5 text-sm leading-relaxed">
          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mint text-green">
            <CheckIcon size={12} weight="bold" aria-hidden />
          </span>
          <span>
            <span className="font-semibold text-ink">{rule.title}</span>
            {rule.description ? <span className="block text-body">{rule.description}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
