import { useState } from 'react'
import { useLayoutStore } from '../../../store/useLayoutStore'
import { ChevronDown, ChevronUp, Film } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { HelpTooltip } from '../../components/HelpTooltip'
import { useActiveContext } from '../useActiveContext'
import { ClipSelectorBar } from './ClipSelectorBar'
import { FrameThumbnailStrip } from './FrameThumbnailStrip'
import { FrameToolbar } from './FrameToolbar'
import '../../../styles/studio-timeline.css'

export function TimelinePanel({ docked = false }: { docked?: boolean }) {
  const { t } = useTranslation()
  const { state: s, clip } = useActiveContext()
  const [collapsed, setCollapsed] = useState(false)
    return <section className={`timeline-panel ${collapsed ? 'is-collapsed' : 'h-48'}`} aria-label={t('timeline')}>
    <header className="timeline-header">
      <h2><Film size={15} />{t('timeline')}</h2><HelpTooltip helpKey="helpTimeline" placement="top" />
      {clip && <span className="timeline-count" dir="ltr">{s.activeFrameIndex + 1} / {clip.frames.length}</span>}
      {!collapsed && <FrameToolbar />}
      <button className="studio-icon timeline-collapse" aria-label={t(collapsed ? 'expandTimeline' : 'collapseTimeline')}
        title={t(collapsed ? 'expandTimeline' : 'collapseTimeline')} aria-expanded={!collapsed} aria-controls="timeline-content"
        onClick={() => docked ? useLayoutStore.getState().togglePanel('timeline') : setCollapsed(!collapsed)}>{collapsed ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button>
    </header>
    {!collapsed && <div id="timeline-content" className="timeline-content"><ClipSelectorBar /><FrameThumbnailStrip /></div>}
  </section>
}
