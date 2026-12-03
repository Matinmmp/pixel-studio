import { useEffect } from 'react'
import { Circle, Eraser, PaintBucket, Pencil, Pipette, RectangleHorizontal, Scan, Slash, WandSparkles } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { HelpTooltip } from '../components/HelpTooltip'
import { useActiveContext } from './useActiveContext'

const tools = [
  { id: 'pencil', key: 'B', icon: Pencil }, { id: 'eraser', key: 'E', icon: Eraser },
  { id: 'bucket', key: 'G', icon: PaintBucket }, { id: 'line', key: 'L', icon: Slash },
  { id: 'rect', key: 'R', icon: RectangleHorizontal }, { id: 'circle', key: 'C', icon: Circle },
  { id: 'eyedropper', key: 'I', icon: Pipette }, { id: 'marquee', key: 'M', icon: Scan },
] as const

export function ToolsPanel() {
  const { t } = useTranslation()
  const { state: s, layer, target } = useActiveContext()
  const setActiveTool = s.setActiveTool
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return
      const element = event.target
      if (element instanceof HTMLElement && (element.isContentEditable || element.closest('input, textarea, select, dialog, [role="dialog"]'))) return
      if (document.querySelector('dialog[open], [role="dialog"]')) return
      const tool = tools.find(item => item.key.toLowerCase() === event.key.toLowerCase())
      if (tool) { event.preventDefault(); setActiveTool(tool.id) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setActiveTool])
  const rule = s.project?.styleContract.outlineRule
  return <section className="studio-panel tools-panel" aria-label={t('tools')}>
    <header className="studio-panel-title"><h2><Pencil size={17} />{t('tools')}</h2><span className="studio-badge" title={t('toolShortcuts')}>B—M</span></header>
    <div className="tools-grid">
      {tools.map(({ id, key, icon: Icon }) => <button key={id} className="tool-button" aria-pressed={s.activeTool === id}
        aria-label={`${t(id)} [${key}]`} aria-keyshortcuts={key} title={`${t(id)} [${key}]`} onClick={() => s.setActiveTool(id)}>
        <Icon size={18} /><span>{t(id)}</span><kbd>{key}</kbd>
      </button>)}
    </div>
    <div className="outline-action"><button className="studio-button" disabled={!layer || layer.locked || !rule || rule === 'none'} onClick={() => {
      if (!layer || layer.locked || !rule || rule === 'none') return
      s.dispatchCommand({ id: crypto.randomUUID(), type: 'AUTO_OUTLINE', actor: 'human', ...target, payload: { mode: rule, colorIndex: s.activeColorIndex } })
    }}><WandSparkles size={16} />{t('autoOutline')}</button><HelpTooltip helpKey="helpOutlineAction" /></div>
  </section>
}
