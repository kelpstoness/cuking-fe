import type { ReactNode } from 'react';
import { CheckIcon } from '@phosphor-icons/react';
import { quizSteps } from '@/features/quiz/steps';
import { cn } from '@/lib/cn';

/** Dipakai di halaman screening dan sebagai pertanyaan pertama di beranda. */
export function QuestionCard({
  index,
  selected,
  onSelect,
  headingLevel: Heading = 'h2',
  children,
}: {
  index: number;
  selected: string[];
  onSelect: (option: string) => void;
  headingLevel?: 'h1' | 'h2' | 'h3';
  children?: ReactNode;
}) {
  const step = quizSteps[index];
  const headingId = `pertanyaan-${step.key}`;

  return (
    <div className="relative rounded-card border border-line bg-white p-5 shadow-raised sm:p-8">
      <div className="flex flex-col gap-x-5 gap-y-2 sm:flex-row sm:items-center">
        <p className="shrink-0 text-sm font-medium text-mute">
          Pertanyaan {index + 1} dari {quizSteps.length}
        </p>
        <div className="flex flex-1 gap-1" aria-hidden>
          {quizSteps.map((item, position) => (
            <span
              key={item.key}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-colors',
                position <= index ? 'bg-green' : 'bg-line',
              )}
            />
          ))}
        </div>
      </div>

      <Heading id={headingId} className="mt-6 text-2xl leading-tight text-ink sm:text-3xl">
        {step.question}
      </Heading>
      {step.helper ? <p className="mt-2 text-[15px] text-body">{step.helper}</p> : null}

      <div
        role="group"
        aria-labelledby={headingId}
        className={cn(
          'mt-5 grid gap-3',
          step.options.length === 3 ? 'md:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4',
        )}
      >
        {step.options.map((option) => {
          const active = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(option.value)}
              className={cn(
                'flex min-h-14 items-center justify-between gap-3 rounded-control border px-4 py-3 text-left font-semibold transition-colors',
                active
                  ? 'border-green bg-green text-white'
                  : 'border-field bg-white text-ink hover:bg-track',
              )}
            >
              {option.label}
              {active ? (
                <CheckIcon size={18} weight="bold" className="shrink-0" aria-hidden />
              ) : null}
            </button>
          );
        })}
      </div>
      {children}
    </div>
  );
}
