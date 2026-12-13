import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { useId } from 'react';
import { CaretDownIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';

const control = (error?: string) =>
  cn(
    'w-full rounded-control border bg-white px-3.5 py-3 text-base text-ink placeholder:text-mute sm:text-[15px]',
    'focus:border-green focus:ring-1 focus:ring-green focus:outline-none',
    'disabled:bg-track disabled:text-mute',
    error ? 'border-brick ring-1 ring-brick' : 'border-field',
  );

interface BaseProps {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
}

function Shell({
  id,
  label,
  hint,
  error,
  className,
  required,
  children,
}: BaseProps & { id: string; required?: boolean; children: ReactNode }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
        {required ? <span className="text-brick"> *</span> : null}
      </label>
      {children}
      {error || hint ? (
        <p id={`${id}-help`} className={cn('text-[13px]', error ? 'text-brick' : 'text-mute')}>
          {error ?? hint}
        </p>
      ) : null}
    </div>
  );
}

const aria = (id: string, hint?: string, error?: string) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': hint || error ? `${id}-help` : undefined,
});

export function Input({
  label,
  hint,
  error,
  className,
  icon,
  ...props
}: BaseProps & InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode }) {
  const auto = useId();
  const id = props.id ?? auto;
  const input = (
    <input
      {...props}
      id={id}
      className={cn(control(error), icon ? 'pl-10' : undefined)}
      {...aria(id, hint, error)}
    />
  );
  return (
    <Shell {...{ id, label, hint, error, className }} required={props.required}>
      {icon ? (
        <div className="relative">
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-mute"
          >
            {icon}
          </span>
          {input}
        </div>
      ) : (
        input
      )}
    </Shell>
  );
}

export function Textarea({
  label,
  hint,
  error,
  className,
  ...props
}: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const id = props.id ?? auto;
  return (
    <Shell {...{ id, label, hint, error, className }} required={props.required}>
      <textarea
        rows={4}
        {...props}
        id={id}
        className={cn(control(error), 'resize-y leading-relaxed')}
        {...aria(id, hint, error)}
      />
    </Shell>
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
  const auto = useId();
  const id = props.id ?? auto;
  return (
    <Shell {...{ id, label, hint, error, className }} required={props.required}>
      <div className="relative">
        <select
          {...props}
          id={id}
          className={cn(control(error), 'appearance-none pr-10')}
          {...aria(id, hint, error)}
        >
          {children}
        </select>
        <CaretDownIcon
          size={16}
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-mute"
        />
      </div>
    </Shell>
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
  const auto = useId();
  const id = props.id ?? auto;
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          {...props}
          id={id}
          type="checkbox"
          className="mt-0.5 size-5 shrink-0 accent-green"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-help` : undefined}
        />
        <label htmlFor={id} className="text-[15px] leading-snug text-ink">
          {label}
          {description ? (
            <span className="mt-0.5 block text-[13px] text-mute">{description}</span>
          ) : null}
        </label>
      </div>
      {error ? (
        <p id={`${id}-help`} className="mt-1.5 text-[13px] text-brick">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SearchField({
  label,
  className,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={cn('relative w-full sm:w-72', className)}>
      <MagnifyingGlassIcon
        size={18}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-mute"
      />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        className={cn(control(), 'min-h-11 py-2 pl-10')}
        {...props}
      />
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="grid min-h-11 shrink-0 place-items-center disabled:opacity-60 sm:min-h-9"
    >
      <span
        className={cn(
          'flex h-6 w-10 items-center rounded-full p-[3px] transition-colors',
          checked ? 'bg-green' : 'bg-field',
        )}
      >
        <span
          className={cn(
            'size-[18px] rounded-full bg-white transition-transform',
            checked && 'translate-x-4',
          )}
        />
      </span>
    </button>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return children ? (
    <p role="alert" className="text-sm font-semibold text-brick">
      {children}
    </p>
  ) : null;
}
