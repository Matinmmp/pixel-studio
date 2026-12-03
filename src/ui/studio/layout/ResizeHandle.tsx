import { useRef } from 'react'
import { useTranslation } from '../../../i18n'
import { useLayoutStore, type DockZone } from '../../../store/useLayoutStore'
import { dockLabels } from '../panelLabels'

export function ResizeHandle({ zone, size }: { zone: DockZone; size: number }) {
  const { t } = useTranslation()
  const origin = useRef({ point: 0, size: 0 })
  const bottom = zone === 'bottom'
  const resize = useLayoutStore(state => state.setDockSize)
  const direction = () => document.documentElement.dir === 'rtl' ? -1 : 1
  const factor = () => bottom ? -1 : direction() * (zone === 'left' ? 1 : -1)

  return <div className={`dock-resizer dock-resizer-${zone}`} role="separator" tabIndex={0}
    aria-label={`${t('resizeDock')}: ${t(dockLabels[zone])}`} aria-orientation={bottom ? 'horizontal' : 'vertical'}
    aria-valuemin={bottom ? 120 : 180} aria-valuemax={bottom ? 360 : 480} aria-valuenow={size}
    onPointerDown={event => {
      event.preventDefault()
      event.currentTarget.setPointerCapture(event.pointerId)
      origin.current = { point: bottom ? event.clientY : event.clientX, size }
    }}
    onPointerMove={event => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
      const point = bottom ? event.clientY : event.clientX
      resize(zone, origin.current.size + (point - origin.current.point) * factor())
    }}
    onPointerUp={event => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    }}
    onKeyDown={event => {
      const step = bottom ? ({ ArrowUp: 10, ArrowDown: -10 }[event.key] ?? 0)
        : ({ ArrowRight: 10 * factor(), ArrowLeft: -10 * factor() }[event.key] ?? 0)
      if (step) { event.preventDefault(); resize(zone, size + step) }
    }} />
}
