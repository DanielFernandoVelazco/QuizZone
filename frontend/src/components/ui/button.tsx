import { cn } from '@/lib/utils';
import { type ButtonHTMLAttributes, forwardRef } from 'react';

type Variant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'ghost'
  | 'outline'
  | 'danger';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary:
    'bg-primary !text-on-primary hover:bg-primary-container shadow-[0_0_24px_-2px_rgba(192,193,255,0.5)] hover:shadow-[0_0_32px_0_rgba(192,193,255,0.7)]',
  secondary:
    'bg-secondary-container !text-on-secondary hover:brightness-110',
  tertiary:
    'bg-tertiary !text-on-tertiary hover:bg-tertiary-container shadow-[0_0_24px_-2px_rgba(255,185,95,0.4)]',
  ghost: 'bg-transparent text-on-surface hover:bg-surface-container-high',
  outline:
    'bg-transparent text-on-surface border border-outline-variant hover:bg-surface-container',
  danger: 'bg-error !text-on-error hover:brightness-110',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-label-sm rounded-lg',
  md: 'h-10 px-4 text-label-md rounded-xl',
  lg: 'h-12 px-6 text-label-lg rounded-xl',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200',
        'disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = 'Button';
