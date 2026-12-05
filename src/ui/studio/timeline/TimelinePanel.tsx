import { useState } from 'react'
import { ChevronDown, ChevronUp, Film } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { HelpTooltip } from '../../components/HelpTooltip'
import { useActiveContext } from '../useActiveContext'
import { ClipSelectorBar } from './ClipSelectorBar'
import { FrameThumbnailStrip } from './FrameThumbnailStrip'
import { FrameToolbar } from './FrameToolbar'
import { IconButton } from '../../primitives'
import { frameIcon } from './timelineVariants'

export function TimelinePanel() {
  const { t } = useTranslation()
  const { state: s, clip } = useActiveContext()
  const [collapsed, setCollapsed] = useState(false)
  return <section data-timeline-collapsed={collapsed} className={`relative z-[4] flex w-full flex-col bg-studio-timeline ${collapsed ? 'h-9 min-h-9 shrink-0' : 'min-h-full flex-[1_0_100%]'}`} aria-label={t('timeline')}>
    <header className="flex min-h-[35px] shrink-0 basis-[35px] items-center gap-[9px] overflow-x-auto border-b border-white/5 pe-2 ps-[13px]">
      <h2 className="flex shrink-0 items-center gap-[7px] text-[13px] font-medium text-studio-text"><Film size={15} className="text-studio-subtle" />{t('timeline')}</h2><HelpTooltip helpKey="helpTimeline" placement="top" />
      {clip && <span className="text-[13px] whitespace-nowrap text-studio-subtle" dir="ltr">{s.activeFrameIndex + 1} / {clip.frames.length}</span>}
      {!collapsed && <FrameToolbar />}
      <IconButton size="xs" variant="ghost" className={`${frameIcon} ms-auto`} aria-label={t(collapsed ? 'expandTimeline' : 'collapseTimeline')}
        title={t(collapsed ? 'expandTimeline' : 'collapseTimeline')} aria-expanded={!collapsed} aria-controls="timeline-content"
        onClick={() => setCollapsed(!collapsed)}>{collapsed ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</IconButton>
    </header>
    <div id="timeline-content" className={`min-h-0 flex-1 flex-col ${collapsed ? 'hidden' : 'flex'}`} hidden={collapsed}><ClipSelectorBar /><FrameThumbnailStrip /></div>
  </section>
}
