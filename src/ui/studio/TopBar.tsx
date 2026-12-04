import { Download, Hexagon, Radio, Redo2, Undo2 } from 'lucide-react'
import { Link } from 'react-router'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { ReferenceControls } from './ReferenceControls'
import { ViewportControls } from './ViewportControls'
import type { StudioModal } from './useStudioActions'
import { Button, IconButton } from '../primitives'

export function TopBar({ openModal }: { openModal(modal: StudioModal): void }) {
  const { t, language, setLanguage } = useTranslation()
  const s = useStudioStore()
  return <header className="studio-topbar" aria-label={t('quickToolbar')}>
    <div className="toolbar-group studio-project-heading">
      <Link to="/" className="studio-home-link" aria-label={t('home')}><Hexagon size={19} className="studio-brand-icon" /></Link>
      <strong title={s.project?.name} aria-label={t('projectName')}>{s.project?.name}</strong>
    </div>
    <div className="toolbar-group history-controls">
       <IconButton size="xs" variant="ghost" className="studio-icon" aria-label={t('undo')} title={`${t('undo')} · Ctrl+Z`} disabled={!s.canUndo} onClick={s.undo}><Undo2 size={17} className="directional-icon" /></IconButton>
       <IconButton size="xs" variant="ghost" className="studio-icon" aria-label={t('redo')} title={`${t('redo')} · Ctrl+Y`} disabled={!s.canRedo} onClick={s.redo}><Redo2 size={17} className="directional-icon" /></IconButton>
    </div>
    <ViewportControls />
    <ReferenceControls />
     <Button size="xs" variant="primary" className="studio-button primary" title={`${t('export')} · Ctrl+E`} disabled={!s.project}
       onClick={() => openModal('export')}><Download size={15} />{t('export')}</Button>
    <div className="studio-global-actions">
      <div className="language-toggle" role="group" aria-label={t('languageLabel')} dir="ltr">
         <Button size="xs" variant="ghost" aria-pressed={language === 'en'} className={language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')}>EN</Button>
        <span aria-hidden="true">|</span>
         <Button size="xs" variant="ghost" aria-pressed={language === 'fa'} className={language === 'fa' ? 'selected' : ''} onClick={() => setLanguage('fa')}>فا</Button>
      </div>
       <Button size="xs" variant="ghost" className={`status-pill ${s.mcpConnected ? 'online' : ''}`} aria-label={t('mcpSetup')}
         title={`${t('mcpSetup')} · ${s.mcpConnected ? t('connected') : t('offline')}`} onClick={() => openModal('agent')}>
         <Radio size={14} /><span>MCP</span><span className="mcp-status-dot" aria-hidden="true" />
       </Button>
    </div>
  </header>
}
