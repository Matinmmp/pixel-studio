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

  return <div className={`relative z-[8] basis-1 shrink-0 touch-none bg-transparent after:absolute after:inset-0 after:m-auto after:rounded-[3px] after:bg-accent after:opacity-0 after:transition-opacity after:duration-150 after:content-[''] hover:after:opacity-75 focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-accent focus-visible:after:opacity-75 ${bottom ? 'h-1 w-full cursor-row-resize after:h-0.5' : 'w-1 cursor-col-resize after:w-0.5'}`} role="separator" tabIndex={0}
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
