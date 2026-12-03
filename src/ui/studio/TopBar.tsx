import { useState } from 'react'
import { ArrowLeft, BookOpen, Download, Hexagon, Radio, Redo2, Undo2 } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { AgentModal } from '../components/AgentModal'
import { ReferenceControls } from './ReferenceControls'
import { ViewportControls } from './ViewportControls'
import { ProjectImportButton } from '../components/ProjectImportButton'
import { ExportModal } from './export/ExportModal'

export function TopBar() {
  const { t, language, setLanguage } = useTranslation()
  const s = useStudioStore()
  const [showAgent, setShowAgent] = useState(false)
  const [showExport, setShowExport] = useState(false)
  return <>
    <header className="studio-topbar h-13">
      <div className="toolbar-group studio-project-heading">
        <button className="studio-icon" aria-label={t('backHome')} title={t('backHome')} onClick={() => s.setView('home')}><ArrowLeft size={18} className="directional-icon" /></button>
        <Hexagon size={20} className="studio-brand-icon" />
        <strong title={s.project?.name} aria-label={t('projectName')}>{s.project?.name}</strong>
        <button className="studio-icon" aria-label={t('docs')} title={t('docs')} onClick={() => s.setView('docs')}><BookOpen size={17} /></button>
      </div>
      <div className="toolbar-group history-controls">
        <button className="studio-icon" aria-label={t('undo')} title={`${t('undo')} · Ctrl+Z`} disabled={!s.canUndo} onClick={s.undo}><Undo2 size={18} className="directional-icon" /></button>
        <button className="studio-icon" aria-label={t('redo')} title={`${t('redo')} · Ctrl+Shift+Z`} disabled={!s.canRedo} onClick={s.redo}><Redo2 size={18} className="directional-icon" /></button>
      </div>
      <ViewportControls />
      <ReferenceControls />
      <div className="toolbar-group export-actions">
        <ProjectImportButton studio />
        <button className="studio-button primary" disabled={!s.project} onClick={() => { s.setIsPlaying(false); setShowExport(true) }}><Download size={16} />{t('export')}</button>
      </div>
      <div className="studio-global-actions">
        <div className="language-toggle" role="group" aria-label={t('languageLabel')} dir="ltr">
          <button aria-pressed={language === 'en'} className={language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')}>EN</button>
          <span aria-hidden="true">|</span>
          <button aria-pressed={language === 'fa'} className={language === 'fa' ? 'selected' : ''} onClick={() => setLanguage('fa')}>فا</button>
        </div>
        <button className={`status-pill ${s.mcpConnected ? 'online' : ''}`} onClick={() => setShowAgent(true)}><Radio size={14} /><span>MCP: {s.mcpConnected ? t('connected') : t('offline')}</span></button>
      </div>
    </header>
    <AgentModal open={showAgent} onClose={() => setShowAgent(false)} />
    {showExport && s.project && <ExportModal onClose={() => setShowExport(false)} />}
  </>
}
