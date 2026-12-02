import * as React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-10 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-[#111315] placeholder:text-zinc-400 focus:border-[#f96b07] focus:outline-none focus:ring-2 focus:ring-[#f96b07]/20 disabled:cursor-not-allowed disabled:bg-zinc-100',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-[#111315] focus:border-[#f96b07] focus:outline-none focus:ring-2 focus:ring-[#f96b07]/20 disabled:cursor-not-allowed disabled:bg-zinc-100',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = 'Select';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-zinc-400 focus:border-[#f96b07] focus:outline-none focus:ring-2 focus:ring-[#f96b07]/20 disabled:cursor-not-allowed disabled:bg-zinc-100',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';
