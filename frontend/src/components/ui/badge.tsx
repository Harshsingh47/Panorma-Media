import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'neutral' | 'live' | 'warn' | 'error' | 'brand' | 'dark';
}

const variantMap: Record<NonNullable<BadgeProps['variant']>, string> = {
  neutral: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  live: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warn: 'bg-amber-50 text-amber-800 border-amber-200',
  error: 'bg-red-50 text-red-700 border-red-200',
  brand: 'bg-[#fff4ec] text-[#d95600] border-[#f96b07]/25',
  dark: 'bg-[#111315] text-white border-zinc-700',
};

export function Badge({ className, variant = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5',
        variantMap[variant],
        className
      )}
      {...props}
    />
  );
}
