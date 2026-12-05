import type { ButtonHTMLAttributes, Ref } from 'react'
import { cn } from './cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'xs' | 'sm' | 'md'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'size'> {
  variant?: ButtonVariant
  size?: ButtonSize
  active?: boolean
  ref?: Ref<HTMLButtonElement>
}

const variants: Record<ButtonVariant, string> = {
  primary: 'border-transparent bg-accent text-accent-ink hover:bg-accent-hover',
  secondary: 'border-studio-border bg-studio-elevated text-studio-text hover:border-studio-border-strong hover:bg-studio-hover',
  ghost: 'border-transparent bg-transparent text-studio-muted hover:bg-studio-hover hover:text-studio-text',
  danger: 'border-danger/40 bg-danger/10 text-danger hover:border-danger/70 hover:bg-danger/15',
}

const sizes: Record<ButtonSize, string> = {
  xs: 'min-h-7 rounded px-2 text-[13px]',
  sm: 'min-h-8 rounded-md px-3 text-[13px]',
  md: 'min-h-10 rounded-md px-4 text-sm',
}

export function Button({ variant = 'secondary', size = 'md', active = false, ref, type = 'button', className, ...props }: ButtonProps) {
  return <button ref={ref} type={type} data-active={active || undefined}
    className={cn('inline-flex items-center justify-center gap-2 border font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:pointer-events-none disabled:opacity-50', variants[variant], sizes[size], active && 'ring-1 ring-inset ring-accent/60', className)}
    {...props} />
}
