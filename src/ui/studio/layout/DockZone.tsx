import { useCallback, useEffect, useState, type DragEvent } from 'react'
import { X } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { PANEL_IDS } from '../../../store/layoutState'
import { useLayoutStore, type DockZone as Zone, type PanelId } from '../../../store/useLayoutStore'
import { dockLabels } from '../panelLabels'
import { panelRegistry } from './panelRegistry'
import { DockMoveMenu } from './DockMoveMenu'
import { cn } from '../../primitives'

const tabAction = 'grid w-[21px] shrink-0 place-items-center border-0 bg-studio-menu p-0 text-studio-subtle hover:bg-white/5 hover:text-danger focus-visible:outline-1 focus-visible:outline-accent focus-visible:outline-offset-[-2px]'

const dragEvent = 'pixel-studio-panel-drag'
const panelType = 'application/x-pixel-studio-panel'
function publishDrag(active: boolean) { window.dispatchEvent(new CustomEvent(dragEvent, { detail: active })) }
function draggedPanel(data: DataTransfer): PanelId | null {
  const value = data.getData(panelType) || data.getData('text/plain')
  return PANEL_IDS.includes(value as PanelId) ? value as PanelId : null
}

export function DockZone({ zone }: { zone: Zone }) {
  const { t } = useTranslation()
  const layout = useLayoutStore()
  const [dragging, setDragging] = useState(false)
  const [over, setOver] = useState(false)
  const [menu, setMenu] = useState<{ panelId: PanelId; anchor: HTMLButtonElement } | null>(null)
  const closeMenu = useCallback(() => setMenu(null), [])
  useEffect(() => {
    const listen = (event: Event) => setDragging((event as CustomEvent<boolean>).detail)
    window.addEventListener(dragEvent, listen)
    return () => window.removeEventListener(dragEvent, listen)
  }, [])

  const dock = layout[zone]
  const visible = dock.panelIds.filter(id => !layout.hiddenPanels.includes(id))
  const active = (visible.includes(dock.activePanelId as PanelId) ? dock.activePanelId : visible[0]) ?? 'project'
  const acceptDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    setOver(true)
  }
  const dropPanel = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    setOver(false)
    const panel = draggedPanel(event.dataTransfer)
    if (panel) layout.movePanel(panel, zone)
    publishDrag(false)
  }
  if (!visible.length && !dragging) return null

  return <section data-dock={zone} aria-label={t(dockLabels[zone])}
    className={cn('relative flex min-h-0 min-w-0 shrink-0 flex-col bg-studio-dock',
      zone === 'left' && 'border-e border-studio-dock-border', zone === 'right' && 'border-s border-studio-dock-border',
      zone === 'bottom' && 'w-full border-t border-studio-dock-border has-data-[timeline-collapsed=true]:h-[72px]!',
      over && 'outline-1 -outline-offset-1 outline-accent shadow-studio-drop',
      !visible.length && 'basis-2.5 border-0 bg-transparent', !visible.length && zone === 'bottom' && 'h-2.5')}
    style={visible.length ? zone === 'bottom' ? { height: dock.size } : { width: dock.size } : undefined}
    onDragEnter={acceptDrop} onDragOver={acceptDrop}
    onDragLeave={event => {
      if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setOver(false)
    }} onDrop={dropPanel}>
    {!visible.length ? <div className="absolute inset-0 rounded-[3px] border border-dashed border-accent/35 bg-accent/5" title={t(dockLabels[zone])} aria-label={t(dockLabels[zone])} /> : <>
      <header className="flex h-8 min-w-0 shrink-0 items-stretch border-b border-studio-dock-border bg-studio-dock-header">
        <div className="flex min-w-0 flex-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none]" role="tablist" aria-label={t(dockLabels[zone])}>
          {visible.map(id => {
            const panel = panelRegistry[id]
            const Icon = panel.icon
            return <div className="relative flex min-w-0 flex-[0_1_auto] items-stretch border-e border-studio-border/70" key={id}>
              <button id={`${zone}-dock-tab-${id}`} type="button" role="tab" draggable
                className="flex min-w-0 flex-1 items-center gap-[5px] overflow-hidden border-0 border-t border-t-transparent bg-studio-menu px-1.5 py-[3px] text-[13px] text-studio-muted hover:text-studio-text aria-selected:border-t-accent aria-selected:bg-studio-tab aria-selected:text-studio-text focus-visible:outline-1 focus-visible:outline-accent focus-visible:outline-offset-[-2px]"
                aria-selected={id === active} aria-controls={`dock-panel-${zone}`} tabIndex={id === active ? 0 : -1}
                title={t(panel.label)} onClick={() => layout.setActivePanel(zone, id)}
                onDragStart={event => {
                  event.dataTransfer.setData(panelType, id)
                  event.dataTransfer.setData('text/plain', id)
                  event.dataTransfer.effectAllowed = 'move'
                  publishDrag(true)
                }} onDragEnd={() => { setOver(false); publishDrag(false) }}
                onKeyDown={event => {
                  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
                  event.preventDefault()
                  const rtl = document.documentElement.dir === 'rtl'
                  const step = (event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1)
                  const index = event.key === 'Home' ? 0 : event.key === 'End' ? visible.length - 1
                    : (visible.indexOf(id) + step + visible.length) % visible.length
                  const next = visible[index]
                  layout.setActivePanel(zone, next)
                  document.getElementById(`${zone}-dock-tab-${next}`)?.focus()
                }}>
                <Icon size={13} className="shrink-0" aria-hidden="true" /><span className="truncate">{t(panel.label)}</span>
              </button>
              <button id={`${zone}-dock-tab-${id}-close`} type="button" className={tabAction} aria-label={`${t('hidePanel')}: ${t(panel.label)}`}
                title={t('hidePanel')} onClick={() => layout.togglePanel(id)}><X size={12} /></button>
              <div className="relative flex w-[21px] shrink-0">
                <button type="button" className={`${tabAction} text-lg leading-none aria-expanded:bg-white/5 aria-expanded:text-danger`} aria-haspopup="menu"
                  aria-controls={`move-menu-${zone}-${id}`} aria-expanded={menu?.panelId === id}
                  aria-label={`${t('movePanel')}: ${t(panel.label)}`} title={t('movePanel')}
                  onClick={event => {
                    const anchor = event.currentTarget
                    setMenu(current => current?.panelId === id ? null : { panelId: id, anchor })
                  }}>⋮</button>
              </div>
            </div>
          })}
        </div>
      </header>
      <div className="flex min-h-0 min-w-0 w-full flex-1 flex-col overflow-x-hidden overflow-y-auto" role="tabpanel"
        id={`dock-panel-${zone}`} aria-labelledby={`${zone}-dock-tab-${active}`}>
        {panelRegistry[active].render()}
      </div>
    </>}
    {menu && visible.includes(menu.panelId) && <DockMoveMenu panelId={menu.panelId} zone={zone} anchor={menu.anchor}
      onMove={target => layout.movePanel(menu.panelId, target)} onHide={() => layout.togglePanel(menu.panelId)} onClose={closeMenu} />}
  </section>
}
