import type { ReactNode } from 'react'
import { Button, type ButtonProps, type ButtonSize } from './Button'
import { cn } from './cn'

export interface IconButtonProps extends Omit<ButtonProps, 'children'> {
  children: ReactNode
  'aria-label': string
  title?: string
}

const dimensions: Record<ButtonSize, string> = { xs: 'h-7 w-7', sm: 'h-8 w-8', md: 'h-10 w-10' }

export function IconButton({ size = 'sm', className, ...props }: IconButtonProps) {
  return <Button {...props} size={size} className={cn('shrink-0 p-0!', dimensions[size], className)} />
}
