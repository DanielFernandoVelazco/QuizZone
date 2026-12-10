import { cn } from '@/lib/utils';
import { type HTMLAttributes } from 'react';

type Tone =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'error'
  | 'neutral'
  | 'success';

const tones: Record<Tone, string> = {
  primary: 'bg-primary-container/20 text-primary',
  secondary: 'bg-secondary-container/30 text-secondary',
  tertiary: 'bg-tertiary-container/30 text-tertiary',
  error: 'bg-error-container/40 text-error',
  neutral: 'bg-surface-container-highest text-on-surface-variant',
  success: 'bg-emerald-500/15 text-emerald-400',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-label-sm font-semibold',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
