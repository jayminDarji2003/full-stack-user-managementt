import { forwardRef, InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        aria-invalid={hasError || undefined}
        className={cn(
          'flex h-9 w-full rounded-lg border bg-white px-3 py-1.5 text-sm text-slate-900 shadow-2xs transition-colors placeholder:text-slate-400 focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500',
          hasError
            ? 'border-rose-400 focus-visible:ring-rose-500/20 dark:border-rose-700'
            : 'border-slate-200 focus-visible:border-slate-400 focus-visible:ring-slate-900/10 dark:border-slate-700 dark:focus-visible:border-slate-500 dark:focus-visible:ring-slate-100/10',
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = 'Input';
