import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LinkProps } from 'react-router-dom';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

const variants: Record<Variant, string> = {
  primary:
    'bg-brown text-cream border border-transparent hover:bg-[#3d211f] active:translate-y-px',
  secondary:
    'bg-tosca text-brown border border-brown/20 hover:bg-tosca-mid hover:text-brown active:translate-y-px',
  outline:
    'bg-transparent text-brown border border-brown/55 hover:bg-paper hover:border-brown/70 active:translate-y-px',
  ghost: 'bg-transparent text-brown border border-transparent hover:bg-sand',
  danger: 'bg-clay-deep text-cream border border-transparent hover:bg-[#7a3333]',
};

const sizes: Record<Size, string> = {
  sm: 'px-3 text-sm gap-1.5',
  md: 'px-5 text-[0.95rem] gap-2',
};

const shared =
  'inline-flex items-center justify-center rounded-[var(--radius-field)] font-semibold transition-colors duration-150 min-h-11 disabled:opacity-55 disabled:pointer-events-none';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

export function Button({ variant = 'primary', size = 'md', className, children, ...props }: ButtonProps) {
  return (
    <button className={cn(shared, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
}

interface ButtonLinkProps extends LinkProps {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={cn(shared, variants[variant], sizes[size], className)} {...props}>
      {children}
    </Link>
  );
}
