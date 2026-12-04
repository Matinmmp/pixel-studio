import type { Ref, SelectHTMLAttributes } from 'react'
import { cn } from './cn'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  ref?: Ref<HTMLSelectElement>
}

export function Select({ ref, className, ...props }: SelectProps) {
  return <select ref={ref} className={cn('min-h-9 w-full rounded-md border border-studio-border bg-studio-surface px-3 py-2 text-[13px] text-studio-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:cursor-not-allowed disabled:opacity-60', className)} {...props} />
}
