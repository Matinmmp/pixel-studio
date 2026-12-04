import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { ExternalLink, Hexagon, Radio } from 'lucide-react'
import { useStudioStore } from '../../store/useStudioStore'
import { useTranslation, setLanguage } from '../../i18n'
import { Button } from '../primitives'
import { AgentModal } from './AgentModal'

export function GlobalHeader() {
  const { t, language } = useTranslation()
  const [showAgent, setShowAgent] = useState(false)
  const mcpConnected = useStudioStore(state => state.mcpConnected)
  const nav = [{ to: '/', label: t('home') }, { to: '/new', label: t('newProject') }, { to: '/docs', label: t('docs') }]
  return (
    <>
      <header className="global-header">
        <Link className="brand" to="/" aria-label={t('home')}>
          <span className="brand-mark"><Hexagon size={20} strokeWidth={2.4} /></span><span>{t('brand')}</span>
        </Link>
        <nav className="main-nav" aria-label={t('mainNavigation')}>
          {nav.map(item => <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>{item.label}</NavLink>)}
        </nav>
        <div className="header-actions">
          <a className="github-link" href="https://github.com/Matinmmp/pixel-studio" target="_blank" rel="noreferrer"><ExternalLink size={16} /><span>{t('github')}</span></a>
          <div className="language-toggle" aria-label={t('languageLabel')}>
             <Button size="xs" variant="ghost" className={language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')}>EN</Button>
            <span aria-hidden="true">|</span>
             <Button size="xs" variant="ghost" className={language === 'fa' ? 'selected' : ''} onClick={() => setLanguage('fa')}>فا</Button>
          </div>
           <Button size="sm" variant="ghost" className={`status-pill ${mcpConnected ? 'online' : ''}`} onClick={() => setShowAgent(true)}>
             <Radio size={14} /><span>MCP: {mcpConnected ? t('connected') : t('offline')}</span>
           </Button>
        </div>
      </header>
      <AgentModal open={showAgent} onClose={() => setShowAgent(false)} />
    </>
  )
}
