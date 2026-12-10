import { cn } from '@/lib/utils';
import { type HTMLAttributes, forwardRef } from 'react';

export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-2xl bg-surface-container-low shadow-lg transition-colors',
        'hover:bg-surface-container',
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = 'Card';
