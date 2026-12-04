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
    <span ref={wrapperRef} className={`help-wrap ${language === 'fa' ? 'tooltip-rtl' : 'tooltip-ltr'}`}
      onMouseEnter={() => { setPosition(null); setOpen(true) }}
      onMouseLeave={() => { if (!wrapperRef.current?.contains(document.activeElement)) setOpen(false) }}
      onFocus={() => { setPosition(null); setOpen(true) }}
      onBlur={() => { if (!wrapperRef.current?.matches(':hover')) setOpen(false) }}>
      <button className="help-button" type="button" aria-label={t('help')} aria-describedby={id}>?</button>
      {open && createPortal(<span ref={popoverRef} id={id} dir={language === 'fa' ? 'rtl' : 'ltr'}
        className="help-popover" role="tooltip" style={position ?? { position: 'fixed', visibility: 'hidden' }}>{t(helpKey)}</span>, document.body)}
    </span>
  )
}
