import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useTranslation } from '../../i18n'

interface Props {
  children: ReactNode
  onClose(): void
  title?: string
  labelledBy?: string
  ariaLabel?: string
  className?: string
}

const focusable = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])'

export function BaseModal({ children, onClose, title, labelledBy, ariaLabel, className = '' }: Props) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLElement>(null)
  const closeRef = useRef(onClose)
  const titleId = useId()
  useLayoutEffect(() => { closeRef.current = onClose }, [onClose])

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusables = () => Array.from(dialog?.querySelectorAll<HTMLElement>(focusable) ?? [])
      .filter(element => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden')
    const first = focusables().find(element => element.hasAttribute('data-autofocus')) ?? focusables()[0]
    ;(first ?? dialog)?.focus({ preventScroll: true })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const items = focusables()
      if (!items.length) {
        event.preventDefault()
        dialog?.focus()
        return
      }
      const active = document.activeElement
      if (event.shiftKey && (active === items[0] || !dialog?.contains(active))) {
        event.preventDefault()
        items.at(-1)?.focus()
      } else if (!event.shiftKey && (active === items.at(-1) || !dialog?.contains(active))) {
        event.preventDefault()
        items[0].focus()
      }
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#05060b]/75 p-4 backdrop-blur-sm motion-safe:animate-fade-in" role="presentation" onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <section ref={dialogRef} className={`relative m-auto max-h-[calc(100dvh-32px)] w-[min(440px,100%)] overscroll-contain overflow-y-auto rounded-[13px] border border-studio-border bg-studio-surface p-[30px] text-studio-text shadow-[0_28px_80px_#0009] motion-safe:animate-modal-in ${className}`} role="dialog" aria-modal="true"
        aria-labelledby={labelledBy ?? (title ? titleId : undefined)} aria-label={ariaLabel} tabIndex={-1}>
        {title ? <header className="mb-5 flex items-center justify-between gap-3"><h2 id={titleId} className="text-xl font-semibold leading-tight">{title}</h2>
          <button type="button" className="grid size-8 shrink-0 place-items-center rounded-md text-studio-muted transition-colors hover:bg-studio-hover hover:text-studio-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60" onClick={onClose} aria-label={t('close')}><X size={18} /></button>
        </header> : <button type="button" className="absolute end-3.5 top-3.5 grid size-8 place-items-center rounded-md text-studio-muted transition-colors hover:bg-studio-hover hover:text-studio-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60" onClick={onClose} aria-label={t('close')}><X size={18} /></button>}
        {children}
      </section>
    </div>, document.body)
}
