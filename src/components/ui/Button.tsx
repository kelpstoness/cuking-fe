import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LinkProps } from 'react-router-dom';
import { CircleNotchIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'light';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-ink hover:bg-primary-dark',
  secondary: 'border-[1.5px] border-ink bg-white text-ink hover:bg-track',
  ghost: 'text-ink underline-offset-4 hover:underline',
  danger: 'bg-brick text-white hover:bg-brick-dark',
  light: 'bg-white text-green hover:bg-mint',
};

const sizes: Record<Size, string> = {
  sm: 'min-h-11 px-3.5 text-sm sm:min-h-9',
  md: 'min-h-11 px-5 text-[15px]',
  lg: 'min-h-12 px-6 text-base',
};

interface StyleProps {
  variant?: Variant;
  size?: Size;
  className?: string;
}

const buttonClass = ({ variant = 'primary', size = 'md', className }: StyleProps) =>
  cn(
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap transition-colors',
    'disabled:border-transparent disabled:bg-track disabled:text-mute disabled:no-underline',
    variants[variant],
    sizes[size],
    className,
  );

interface ButtonProps extends StyleProps, ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  busy?: boolean;
}

export function Button({
  variant,
  size,
  className,
  children,
  busy,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, size, className })}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy ? <CircleNotchIcon size={18} className="animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, className, ...props }: StyleProps & LinkProps) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}

/** Tautan ke luar situs: WhatsApp, Instagram, Google Maps. */
export function ButtonAnchor({
  variant,
  size,
  className,
  ...props
}: StyleProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      className={buttonClass({ variant, size, className })}
      target="_blank"
      rel="noreferrer"
      {...props}
    />
  );
}

const iconButtonClass = (danger?: boolean) =>
  cn(
    'grid size-11 shrink-0 place-items-center rounded-lg border border-field bg-white transition-colors hover:bg-track sm:size-9',
    danger ? 'text-brick' : 'text-body',
  );

export function IconButton({
  label,
  danger,
  children,
  ...props
}: {
  label: string;
  danger?: boolean;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={iconButtonClass(danger)}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconLink({
  label,
  children,
  to,
  newTab,
}: {
  label: string;
  children: ReactNode;
  to: string;
  newTab?: boolean;
}) {
  return (
    <Link
      to={to}
      target={newTab ? '_blank' : undefined}
      aria-label={label}
      title={label}
      className={iconButtonClass()}
    >
      {children}
    </Link>
  );
}
