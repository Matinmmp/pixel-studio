import { useState } from 'react'
import { ExternalLink, Hexagon, Radio } from 'lucide-react'
import { useStudioStore } from '../../store/useStudioStore'
import { useTranslation, setLanguage } from '../../i18n'
import { AgentModal } from './AgentModal'

export function GlobalHeader() {
  const { t, language } = useTranslation()
  const [showAgent, setShowAgent] = useState(false)
  const activeView = useStudioStore(state => state.activeView)
  const setView = useStudioStore(state => state.setView)
  const mcpConnected = useStudioStore(state => state.mcpConnected)
  const nav = [{ view: 'home' as const, label: t('home') }, { view: 'wizard' as const, label: t('newProject') }, { view: 'docs' as const, label: t('docs') }]
  return (
    <>
      <header className="global-header">
        <button className="brand" onClick={() => setView('home')} aria-label={t('home')}>
          <span className="brand-mark"><Hexagon size={20} strokeWidth={2.4} /></span><span>{t('brand')}</span>
        </button>
        <nav className="main-nav" aria-label={t('mainNavigation')}>
          {nav.map(item => <button key={item.view} className={`nav-link ${activeView === item.view ? 'active' : ''}`} onClick={() => setView(item.view)}>{item.label}</button>)}
        </nav>
        <div className="header-actions">
          <a className="github-link" href="https://github.com/Matinmmp/pixel-studio" target="_blank" rel="noreferrer"><ExternalLink size={16} /><span>{t('github')}</span></a>
          <div className="language-toggle" aria-label={t('languageLabel')}>
            <button className={language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')}>EN</button>
            <span aria-hidden="true">|</span>
            <button className={language === 'fa' ? 'selected' : ''} onClick={() => setLanguage('fa')}>فا</button>
          </div>
          <button className={`status-pill ${mcpConnected ? 'online' : ''}`} onClick={() => setShowAgent(true)}>
            <Radio size={14} /><span>MCP: {mcpConnected ? t('connected') : t('offline')}</span>
          </button>
        </div>
      </header>
      <AgentModal open={showAgent} onClose={() => setShowAgent(false)} />
    </>
  )
}
