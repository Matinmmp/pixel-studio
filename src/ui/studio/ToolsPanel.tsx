import { Circle, Eraser, PaintBucket, Pencil, Pipette, RectangleHorizontal, Scan, Slash, WandSparkles } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { HelpTooltip } from '../components/HelpTooltip'
import { useActiveContext } from './useActiveContext'
import { Badge, Button } from '../primitives'
import { compactButton, panel, panelBadge, panelHeader, panelTitle } from './studioVariants'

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
  return <section className={panel} aria-label={t('tools')}>
     <header className={panelHeader}><h2 className={panelTitle}><Pencil size={17} />{t('tools')}</h2><Badge className={panelBadge} title={t('toolShortcuts')}>B—M</Badge></header>
    <div className="grid grid-cols-1 gap-1.5 px-[13px]">
       {tools.map(({ id, key, icon: Icon }) => <Button key={id} size="sm" variant="ghost" className="min-h-[37px]! min-w-0 justify-start! gap-[7px]! rounded-[5px]! border-studio-border! bg-studio-dropdown! px-[7px]! py-[5px] text-start font-normal! text-studio-muted hover:border-studio-border-strong! aria-pressed:border-accent/40! aria-pressed:bg-accent/5! aria-pressed:text-accent!" aria-pressed={s.activeTool === id}
         aria-label={`${t(id)} [${key}]`} aria-keyshortcuts={key} title={`${t(id)} [${key}]`} onClick={() => s.setActiveTool(id)}>
         <Icon size={18} className="shrink-0" /><span className="min-w-0 truncate">{t(id)}</span><kbd className="ms-auto w-6 shrink-0 text-center font-sans text-[13px] text-studio-subtle">{key}</kbd>
       </Button>)}
    </div>
     <div className="flex items-center gap-2.5 px-3.5 pt-3"><Button size="xs" variant="secondary" className={`${compactButton} flex-1`} disabled={!layer || layer.locked || !rule || rule === 'none'} onClick={() => {
       if (!layer || layer.locked || !rule || rule === 'none') return
       s.dispatchCommand({ id: crypto.randomUUID(), type: 'AUTO_OUTLINE', actor: 'human', ...target, payload: { mode: rule, colorIndex: s.activeColorIndex } })
     }}><WandSparkles size={16} />{t('autoOutline')}</Button><HelpTooltip helpKey="helpOutlineAction" /></div>
  </section>
}
