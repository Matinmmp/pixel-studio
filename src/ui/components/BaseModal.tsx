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
    <div className="base-modal-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <section ref={dialogRef} className={`modal-card base-modal-card ${className}`} role="dialog" aria-modal="true"
        aria-labelledby={labelledBy ?? (title ? titleId : undefined)} aria-label={ariaLabel} tabIndex={-1}>
        {title ? <header className="base-modal-header"><h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-button base-modal-header-close" onClick={onClose} aria-label={t('close')}><X size={18} /></button>
        </header> : <button type="button" className="icon-button modal-close" onClick={onClose} aria-label={t('close')}><X size={18} /></button>}
        {children}
      </section>
    </div>, document.body)
}
