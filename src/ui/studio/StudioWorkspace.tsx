import { useTranslation } from '../../i18n'
import { AgentModal } from '../components/AgentModal'
import { ProjectImportButton } from '../components/ProjectImportButton'
import { useLayoutStore, type DockZone as Zone } from '../../store/useLayoutStore'
import { DockZone } from './layout/DockZone'
import { ResizeHandle } from './layout/ResizeHandle'
import { MenuBar } from './MenuBar'
import { ShortcutsModal } from './ShortcutsModal'
import { TopBar } from './TopBar'
import { PixelCanvas } from './canvas/PixelCanvas'
import { ExportModal } from './export/ExportModal'
import { usePlaybackTimer } from './timeline/usePlaybackTimer'
import { useStudioStore } from '../../store/useStudioStore'
import { useStudioActions } from './useStudioActions'
import '../../styles/studio-menu.css'
import '../../styles/studio-docks.css'

export function StudioWorkspace() {
  usePlaybackTimer()
  const { t, language } = useTranslation()
  const projectName = useStudioStore(state => state.project?.name ?? '')
  const actions = useStudioActions()
  const layout = useLayoutStore()
  const hasPanels = (zone: Zone) => layout[zone].panelIds.some(id => !layout.hiddenPanels.includes(id))
  return <div className="studio-workspace h-screen w-screen overflow-hidden flex flex-col" dir={language === 'fa' ? 'rtl' : 'ltr'} aria-label={t('studioTitle')}>
    <title>{`${projectName} — Pixel Studio`}</title>
    <meta name="description" content={`${projectName} — Pixel Studio project workspace.`} />
    <MenuBar actions={actions} />
    <TopBar openModal={actions.openModal} />
    <div className="studio-body">
      <DockZone zone="left" />
      {hasPanels('left') && <ResizeHandle zone="left" size={layout.left.size} />}
      <PixelCanvas />
      {hasPanels('right') && <ResizeHandle zone="right" size={layout.right.size} />}
      <DockZone zone="right" />
    </div>
    <div className="studio-bottom-row">
      {hasPanels('bottom') && <ResizeHandle zone="bottom" size={layout.bottom.size} />}
      <DockZone zone="bottom" />
    </div>
    <ProjectImportButton menuOnly inputRef={actions.importInput} />
    {actions.toast && <div className={`studio-save-toast ${actions.toast.key === 'saveFailed' ? 'is-error' : ''}`}
      role="status" aria-live="polite">{t(actions.toast.key)}</div>}
    <AgentModal open={actions.modal === 'agent'} onClose={actions.closeModal} />
    {actions.modal === 'export' && <ExportModal onClose={actions.closeModal} />}
    {actions.modal === 'shortcuts' && <ShortcutsModal onClose={actions.closeModal} />}
  </div>
}
