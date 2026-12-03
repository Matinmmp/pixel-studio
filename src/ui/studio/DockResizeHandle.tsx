import { useRef } from 'react'
import { useTranslation } from '../../i18n'
import { useLayoutStore, type DockZone } from '../../store/useLayoutStore'
import { dockLabels } from './panelLabels'

export function DockResizeHandle({ zone, size }: { zone: DockZone; size: number }) {
  const { t, language } = useTranslation()
  const origin = useRef({ point: 0, size: 0 })
  const bottom = zone === 'bottom'
  const factor = bottom ? -1 : (zone === 'left' ? 1 : -1) * (language === 'fa' ? -1 : 1)
  const resize = useLayoutStore(state => state.setDockSize)
  return <div className={`dock-resizer dock-resizer-${zone}`} role="separator" tabIndex={0}
    aria-label={`${t('resizeDock')}: ${t(dockLabels[zone])}`} aria-orientation={bottom ? 'horizontal' : 'vertical'}
    aria-valuemin={bottom ? 120 : 180} aria-valuemax={bottom ? 360 : 480} aria-valuenow={size}
    onPointerDown={event => {
      event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId)
      origin.current = { point: bottom ? event.clientY : event.clientX, size }
    }}
    onPointerMove={event => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
      resize(zone, origin.current.size + ((bottom ? event.clientY : event.clientX) - origin.current.point) * factor)
    }}
    onPointerUp={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId) }}
    onKeyDown={event => {
      const delta = bottom ? { ArrowUp: 10, ArrowDown: -10 } : { ArrowLeft: -10 * factor, ArrowRight: 10 * factor }
      const step = delta[event.key as keyof typeof delta]
      if (step) { event.preventDefault(); event.stopPropagation(); resize(zone, size + step) }
    }} />
}
