import { Circle, Eraser, PaintBucket, Pencil, Pipette, RectangleHorizontal, Scan, Slash, WandSparkles } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { HelpTooltip } from '../components/HelpTooltip'
import { useActiveContext } from './useActiveContext'
import { Badge, Button } from '../primitives'

const tools = [
  { id: 'pencil', key: 'B', icon: Pencil }, { id: 'eraser', key: 'E', icon: Eraser },
  { id: 'bucket', key: 'G', icon: PaintBucket }, { id: 'line', key: 'L', icon: Slash },
  { id: 'rect', key: 'R', icon: RectangleHorizontal }, { id: 'circle', key: 'C', icon: Circle },
  { id: 'eyedropper', key: 'I', icon: Pipette }, { id: 'marquee', key: 'M', icon: Scan },
] as const

export function ToolsPanel() {
  const { t } = useTranslation()
  const { state: s, layer, target } = useActiveContext()
  const rule = s.project?.styleContract.outlineRule
  return <section className="studio-panel tools-panel" aria-label={t('tools')}>
     <header className="studio-panel-title"><h2><Pencil size={17} />{t('tools')}</h2><Badge className="studio-badge" title={t('toolShortcuts')}>B—M</Badge></header>
    <div className="tools-grid">
       {tools.map(({ id, key, icon: Icon }) => <Button key={id} size="sm" variant="ghost" className="tool-button" active={s.activeTool === id} aria-pressed={s.activeTool === id}
         aria-label={`${t(id)} [${key}]`} aria-keyshortcuts={key} title={`${t(id)} [${key}]`} onClick={() => s.setActiveTool(id)}>
         <Icon size={18} /><span>{t(id)}</span><kbd>{key}</kbd>
       </Button>)}
    </div>
     <div className="outline-action"><Button size="xs" variant="secondary" className="studio-button" disabled={!layer || layer.locked || !rule || rule === 'none'} onClick={() => {
       if (!layer || layer.locked || !rule || rule === 'none') return
       s.dispatchCommand({ id: crypto.randomUUID(), type: 'AUTO_OUTLINE', actor: 'human', ...target, payload: { mode: rule, colorIndex: s.activeColorIndex } })
     }}><WandSparkles size={16} />{t('autoOutline')}</Button><HelpTooltip helpKey="helpOutlineAction" /></div>
  </section>
}
