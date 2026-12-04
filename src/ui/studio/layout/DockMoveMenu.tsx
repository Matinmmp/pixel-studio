import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from '../../../i18n'
import { DOCK_ZONES, type DockZone, type PanelId } from '../../../store/layoutState'
import { dockLabels } from '../panelLabels'

interface Props {
  panelId: PanelId
  zone: DockZone
  anchor: HTMLButtonElement
  onMove(target: DockZone): void
  onHide(): void
  onClose(): void
}

export function DockMoveMenu({ panelId, zone, anchor, onMove, onHide, onClose }: Props) {
  const { t } = useTranslation()
  const menuRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<CSSProperties>({ position: 'fixed', visibility: 'hidden' })
  const placeMenu = useCallback(() => {
    const menu = menuRef.current
    if (!menu || !anchor.isConnected) return
    const bounds = menu.getBoundingClientRect()
    const trigger = anchor.getBoundingClientRect()
    const margin = 8
    const rtl = document.documentElement.dir === 'rtl'
    const intendedLeft = rtl ? trigger.left : trigger.right - bounds.width
    const left = Math.max(margin, Math.min(intendedLeft, innerWidth - bounds.width - margin))
    const below = trigger.bottom + 4
    const intendedTop = below + bounds.height > innerHeight - margin ? trigger.top - bounds.height - 4 : below
    const top = Math.max(margin, Math.min(intendedTop, innerHeight - bounds.height - margin))
    setPosition({ position: 'fixed', left, top, visibility: 'visible' })
  }, [anchor])

  useLayoutEffect(() => {
    placeMenu()
    const outside = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Node && !menuRef.current?.contains(target) && !anchor.contains(target)) onClose()
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      anchor.focus()
      onClose()
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', escape, true)
    window.addEventListener('resize', onClose)
    window.addEventListener('scroll', onClose, true)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('keydown', escape, true)
      window.removeEventListener('resize', onClose)
      window.removeEventListener('scroll', onClose, true)
    }
  }, [anchor, onClose, placeMenu])

  return createPortal(
    <div ref={menuRef} id={`move-menu-${zone}-${panelId}`} className="dock-tab-menu-items" role="menu"
      aria-label={`${t('movePanel')}: ${t(panelRegistryLabel(panelId))}`} style={position}>
      {DOCK_ZONES.map(target => <button type="button" role="menuitem" key={target}
        onClick={() => { onMove(target); onClose() }}>{t(dockLabels[target])}</button>)}
      <button type="button" role="menuitem" onClick={() => { onHide(); onClose() }}>{t('close')}</button>
    </div>, document.body)
}

function panelRegistryLabel(panelId: PanelId) {
  return ({ project: 'panelProject', tools: 'tools', palette: 'paletteRamps', layers: 'layers', timeline: 'panelTimeline' } as const)[panelId]
}
