import { cn } from '@/lib/utils';
import {
  type InputHTMLAttributes,
  forwardRef,
} from 'react';

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, type = 'text', ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      'w-full h-10 px-4 rounded-xl bg-surface-container',
      'text-on-surface placeholder:text-outline',
      'border-0 shadow-inner',
      'focus:outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-high',
      'transition-all duration-150 text-body-sm',
      className,
    )}
    {...props}
  />
));
Input.displayName = 'Input';
