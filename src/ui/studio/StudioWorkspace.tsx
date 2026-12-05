import { useTranslation } from '../../i18n'
// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { AgentModal } from '../components/AgentModal'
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

export function StudioWorkspace() {
  usePlaybackTimer()
  const { t, language } = useTranslation()
  const projectName = useStudioStore(state => state.project?.name ?? '')
  const actions = useStudioActions()
  const layout = useLayoutStore()
  const hasPanels = (zone: Zone) => layout[zone].panelIds.some(id => !layout.hiddenPanels.includes(id))
  return <div className="flex h-dvh w-full flex-col overflow-hidden bg-studio-workspace text-sm text-studio-text" dir={language === 'fa' ? 'rtl' : 'ltr'} aria-label={t('studioTitle')}>
    <title>{`${projectName} — Pixel Studio`}</title>
    <meta name="description" content={`${projectName} — Pixel Studio project workspace.`} />
    <MenuBar actions={actions} />
    <TopBar openModal={actions.openModal} />
    <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
      <DockZone zone="left" />
      {hasPanels('left') && <ResizeHandle zone="left" size={layout.left.size} />}
      <PixelCanvas />
      {hasPanels('right') && <ResizeHandle zone="right" size={layout.right.size} />}
      <DockZone zone="right" />
    </div>
    <div className="flex min-w-0 shrink-0 flex-col">
      {hasPanels('bottom') && <ResizeHandle zone="bottom" size={layout.bottom.size} />}
      <DockZone zone="bottom" />
    </div>
    <ProjectImportButton menuOnly inputRef={actions.importInput} />
    {actions.toast && <div className={`pointer-events-none fixed end-[18px] top-[88px] z-[45] rounded-[5px] border px-[13px] py-2 text-[13px] shadow-studio-toast ${actions.toast.key === 'saveFailed' ? 'border-danger/60 bg-studio-error text-danger' : 'border-accent/25 bg-studio-success text-accent'}`}
      role="status" aria-live="polite">{t(actions.toast.key)}</div>}
    {/* // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
    <AgentModal open={actions.modal === 'agent'} onClose={actions.closeModal} /> */}
    {actions.modal === 'export' && <ExportModal onClose={actions.closeModal} />}
    {actions.modal === 'shortcuts' && <ShortcutsModal onClose={actions.closeModal} />}
  </div>
}
