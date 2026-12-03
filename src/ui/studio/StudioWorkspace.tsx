import { useTranslation } from '../../i18n'
import { LayersPanel } from './LayersPanel'
import { PaletteRampsPanel } from './PaletteRampsPanel'
import { ProjectTree } from './ProjectTree'
import { ToolsPanel } from './ToolsPanel'
import { TopBar } from './TopBar'
import { PixelCanvas } from './canvas/PixelCanvas'
import { TimelinePanel } from './timeline/TimelinePanel'
import { usePlaybackTimer } from './timeline/usePlaybackTimer'

export function StudioWorkspace() {
  usePlaybackTimer()
  const { t, language } = useTranslation()
  return <div className="studio-workspace h-screen w-screen overflow-hidden flex flex-col" dir={language === 'fa' ? 'rtl' : 'ltr'} aria-label={t('studioTitle')}>
    <TopBar />
    <div className="studio-body">
      <ProjectTree />
      <PixelCanvas />
      <aside className="studio-end-column" aria-label={t('tools')}><ToolsPanel /><PaletteRampsPanel /><LayersPanel /></aside>
    </div>
    <TimelinePanel />
  </div>
}
