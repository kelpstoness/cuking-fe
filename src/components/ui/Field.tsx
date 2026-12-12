import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { useId } from 'react';
import { cn } from '@/lib/cn';

const control =
  'w-full rounded-[var(--radius-field)] border border-ink/45 bg-paper px-3.5 py-3 text-base text-ink placeholder:text-ink-muted/70 transition-colors hover:border-ink/60';

interface BaseProps {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
}

export function Input({
  label,
  hint,
  error,
  className,
  ...props
}: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const reactId = useId();
  const id = props.id ?? `input-${reactId}`;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {props.required ? <span className="text-clay-deep"> *</span> : null}
      </label>
      {hint ? <p className="text-xs text-ink-muted">{hint}</p> : null}
      <input
        id={id}
        className={cn(control, error && 'border-clay-deep')}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        {...props}
      />
      {error ? (
        <p id={`${id}-err`} className="text-xs font-semibold text-clay-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Textarea({
  label,
  hint,
  error,
  className,
  ...props
}: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const reactId = useId();
  const id = props.id ?? `textarea-${reactId}`;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {props.required ? <span className="text-clay-deep"> *</span> : null}
      </label>
      {hint ? <p className="text-xs text-ink-muted">{hint}</p> : null}
      <textarea
        id={id}
        className={cn(control, 'min-h-28 resize-y leading-relaxed', error && 'border-clay-deep')}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        {...props}
      />
      {error ? (
        <p id={`${id}-err`} className="text-xs font-semibold text-clay-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Select({
  label,
  hint,
  error,
  className,
  children,
  ...props
}: BaseProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const reactId = useId();
  const id = props.id ?? `select-${reactId}`;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      {hint ? <p className="text-xs text-ink-muted">{hint}</p> : null}
      <select
        id={id}
        className={cn(
          control,
          'appearance-none bg-[right_1rem_center] pr-10',
          error && 'border-clay-deep',
        )}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='9' viewBox='0 0 14 9'><path d='M1 1.5 7 7.2 13 1.5' fill='none' stroke='%23512E2D' stroke-width='1.8' stroke-linecap='round'/></svg>\")",
          backgroundRepeat: 'no-repeat',
        }}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p id={`${id}-err`} className="text-xs font-semibold text-clay-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Checkbox({
  label,
  description,
  error,
  ...props
}: {
  label: string;
  description?: ReactNode;
  error?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  const reactId = useId();
  const id = props.id ?? `check-${reactId}`;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          className="mt-0.5 size-5 shrink-0 rounded-[2px] border border-ink/35 accent-[#512E2D]"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          {...props}
        />
        <label htmlFor={id} className="text-sm leading-relaxed text-ink">
          {label}
          {description ? <span className="block text-xs text-ink-muted">{description}</span> : null}
        </label>
      </div>
      {error ? (
        <p id={`${id}-err`} className="text-xs font-semibold text-clay-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}
