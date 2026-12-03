import { useId, useState } from 'react'
import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation, type TranslationKey } from '../../i18n'

interface Props { helpKey: TranslationKey; placement?: 'top' }

export function HelpTooltip({ helpKey, placement }: Props) {
  const { t, language } = useTranslation()
  const id = useId()
  const [position, setPosition] = useState<CSSProperties | null>(null)
  const show = (element: HTMLElement) => {
    if (placement !== 'top') return
    const rect = element.getBoundingClientRect()
    setPosition({ position: 'fixed', top: 'auto', bottom: window.innerHeight - rect.top + 9,
      insetInlineStart: 'auto', left: Math.max(12, Math.min(rect.left, window.innerWidth - 292)),
      opacity: 1, transform: 'none', pointerEvents: 'none' })
  }
  return (
    <span className={`help-wrap ${language === 'fa' ? 'tooltip-rtl' : 'tooltip-ltr'}`}
      onMouseEnter={event => show(event.currentTarget)} onMouseLeave={() => setPosition(null)}
      onFocus={event => show(event.currentTarget)} onBlur={() => setPosition(null)}>
      <button className="help-button" type="button" aria-label={t('help')} aria-describedby={id}>?</button>
      {placement === 'top' ? position && createPortal(<span id={id} className="help-popover" role="tooltip" style={position}>{t(helpKey)}</span>, document.body)
        : <span id={id} className="help-popover" role="tooltip">{t(helpKey)}</span>}
    </span>
  )
}
