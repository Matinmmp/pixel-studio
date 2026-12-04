import type { InputHTMLAttributes, Ref } from 'react'
import { cn } from './cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>
}

export function Input({ ref, className, ...props }: InputProps) {
  return <input ref={ref} className={cn('min-h-9 w-full rounded-md border border-studio-border bg-studio-surface px-3 py-2 text-[13px] text-studio-text placeholder:text-studio-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:cursor-not-allowed disabled:opacity-60', className)} {...props} />
}
