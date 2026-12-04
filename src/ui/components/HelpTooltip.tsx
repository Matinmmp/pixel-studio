import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation, type TranslationKey } from '../../i18n'

interface Props { helpKey: TranslationKey; placement?: 'top' }

export function HelpTooltip({ helpKey, placement }: Props) {
  const { t, language } = useTranslation()
  const id = useId()
  const wrapperRef = useRef<HTMLSpanElement>(null)
  const popoverRef = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<CSSProperties | null>(null)
  const place = useCallback(() => {
    const anchor = wrapperRef.current?.getBoundingClientRect()
    const popover = popoverRef.current?.getBoundingClientRect()
    if (!anchor || !popover) return
    const margin = 12
    const rtl = language === 'fa'
    const intendedLeft = rtl ? anchor.right - popover.width : anchor.left
    const left = Math.max(margin, Math.min(intendedLeft, window.innerWidth - popover.width - margin))
    const below = anchor.bottom + 9
    const intendedTop = placement === 'top' ? anchor.top - popover.height - 9
      : below + popover.height > window.innerHeight - margin ? anchor.top - popover.height - 9 : below
    const top = Math.max(margin, Math.min(intendedTop, window.innerHeight - popover.height - margin))
    setPosition({ position: 'fixed', left, top, opacity: 1, transform: 'none', pointerEvents: 'none' })
  }, [language, placement])

  useLayoutEffect(() => {
    if (!open) return
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, place])

  return (
    <span ref={wrapperRef} className="relative inline-flex items-center"
      onMouseEnter={() => { setPosition(null); setOpen(true) }}
      onMouseLeave={() => { if (!wrapperRef.current?.contains(document.activeElement)) setOpen(false) }}
      onFocus={() => { setPosition(null); setOpen(true) }}
      onBlur={() => { if (!wrapperRef.current?.matches(':hover')) setOpen(false) }}>
      <button className="inline-grid size-5 place-items-center rounded-full border border-studio-border-strong bg-studio-elevated p-0 text-[13px] font-semibold leading-none text-studio-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60" type="button" aria-label={t('help')} aria-describedby={id}>?</button>
      {open && createPortal(<span ref={popoverRef} id={id} dir={language === 'fa' ? 'rtl' : 'ltr'}
        className="fixed z-[80] max-h-[calc(100dvh-24px)] w-max max-w-[min(280px,calc(100vw-24px))] overflow-auto rounded-md border border-studio-border-strong bg-studio-elevated px-3 py-2.5 text-[13px] leading-relaxed text-studio-text shadow-[0_12px_35px_#0009] transition duration-150"
        role="tooltip" style={position ?? { position: 'fixed', visibility: 'hidden' }}>{t(helpKey)}</span>, document.body)}
    </span>
  )
}
