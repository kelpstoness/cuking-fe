import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LinkProps } from 'react-router-dom';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'link' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

const variants: Record<Variant, string> = {
  primary: 'bg-brown text-cream border border-transparent hover:bg-[#3d211f] active:translate-y-px',
  secondary: 'bg-tosca text-brown border border-transparent hover:bg-tosca-mid active:translate-y-px',
  link: 'bg-transparent text-brown border-0 px-0 underline decoration-brown/35 decoration-2 underline-offset-[6px] hover:decoration-brown',
  ghost: 'bg-transparent text-brown border-0 hover:bg-sand',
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
