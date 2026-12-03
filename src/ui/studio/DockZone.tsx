import { X } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { DOCK_ZONES } from '../../store/layoutState'
import { useLayoutStore, type DockZone as Zone } from '../../store/useLayoutStore'
import { ProjectTree } from './ProjectTree'
import { ToolsPanel } from './ToolsPanel'
import { PaletteRampsPanel } from './PaletteRampsPanel'
import { LayersPanel } from './LayersPanel'
import { TimelinePanel } from './timeline/TimelinePanel'
import { DockResizeHandle } from './DockResizeHandle'
import { dockLabels, panelLabels } from './panelLabels'

const panels = { project: ProjectTree, tools: ToolsPanel, palette: PaletteRampsPanel, layers: LayersPanel,
  timeline: () => <TimelinePanel docked /> }

export function DockZone({ zone }: { zone: Zone }) {
  const { t } = useTranslation()
  const layout = useLayoutStore()
  const dock = layout[zone]
  const visible = dock.panelIds.filter(id => !layout.hiddenPanels.includes(id))
  const active = dock.activePanelId
  if (!active || !visible.length) return null
  const Panel = panels[active]
  return <section className={`studio-dock studio-dock-${zone}`} data-dock={zone} aria-label={t(dockLabels[zone])}
    style={zone === 'bottom' ? { height: dock.size } : { width: dock.size }}>
    <DockResizeHandle zone={zone} size={dock.size} />
    <header className="dock-header">
      <div className="dock-tabs" role="tablist" aria-label={t(dockLabels[zone])}>
        {visible.map(id => <button key={id} id={`dock-tab-${id}`} role="tab" aria-selected={id === active}
          aria-controls={`dock-panel-${zone}`} tabIndex={id === active ? 0 : -1} title={t(panelLabels[id])}
          onClick={() => layout.setActivePanel(zone, id)} onKeyDown={event => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
            event.preventDefault()
            const rtl = event.currentTarget.closest('[dir="rtl"]') !== null
            const step = (event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1)
            const index = event.key === 'Home' ? 0 : event.key === 'End' ? visible.length - 1
              : (visible.indexOf(id) + step + visible.length) % visible.length
            layout.setActivePanel(zone, visible[index]); document.getElementById(`dock-tab-${visible[index]}`)?.focus()
          }}>{t(panelLabels[id])}</button>)}
      </div>
      <select className="dock-move" aria-label={`${t('movePanel')}: ${t(panelLabels[active])}`} title={t('movePanel')}
        value="" onChange={event => layout.movePanel(active, event.target.value as Zone)}>
        <option value="" disabled>↗</option>
        {DOCK_ZONES.filter(target => target !== zone).map(target => <option key={target} value={target}>{t(dockLabels[target])}</option>)}
      </select>
      <button className="studio-icon dock-close" aria-label={`${t('hidePanel')}: ${t(panelLabels[active])}`}
        title={t('hidePanel')} onClick={() => layout.togglePanel(active)}><X size={13} /></button>
    </header>
    <div className="dock-content" role="tabpanel" id={`dock-panel-${zone}`} aria-labelledby={`dock-tab-${active}`}><Panel /></div>
  </section>
}
