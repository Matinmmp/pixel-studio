import type { HTMLAttributes } from 'react'
import { cn } from './cn'

export type BadgeVariant = 'neutral' | 'accent' | 'success' | 'warning' | 'danger'
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> { variant?: BadgeVariant }

const variants: Record<BadgeVariant, string> = {
  neutral: 'border-studio-border bg-studio-elevated text-studio-muted',
  accent: 'border-accent/30 bg-accent/10 text-accent',
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/25 bg-warning/5 text-warning',
  danger: 'border-danger/30 bg-danger/10 text-danger',
}

export function Badge({ variant = 'neutral', className, ...props }: BadgeProps) {
  return <span className={cn('inline-flex min-h-5 items-center justify-center gap-1.5 rounded-full border px-2 text-[13px] font-medium leading-5', variants[variant], className)} {...props} />
}
