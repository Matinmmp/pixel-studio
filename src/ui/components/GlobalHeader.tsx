import { Link, NavLink } from 'react-router'
// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { useState } from 'react'
// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { ExternalLink, Hexagon, Radio } from 'lucide-react'
import { ExternalLink, Hexagon } from 'lucide-react'
// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { useStudioStore } from '../../store/useStudioStore'
import { useTranslation, setLanguage } from '../../i18n'
import { Button } from '../primitives'
// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { AgentModal } from './AgentModal'

export function GlobalHeader() {
  const { t, language } = useTranslation()
  // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
  // const [showAgent, setShowAgent] = useState(false)
  // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
  // const mcpConnected = useStudioStore(state => state.mcpConnected)
  const nav = [{ to: '/', label: t('home') }, { to: '/new', label: t('newProject') }, { to: '/docs', label: t('docs') }]
  return (
    <>
      <header className="relative z-10 mx-auto flex h-[76px] w-[min(1280px,calc(100%_-_56px))] items-center justify-between border-b border-white/5 max-[850px]:h-[68px] max-[850px]:w-[calc(100%_-_36px)] max-[620px]:h-auto max-[620px]:min-h-[65px] max-[620px]:flex-wrap max-[620px]:pt-3">
        <Link className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[15px] font-semibold tracking-tight text-studio-text" to="/" aria-label={t('home')}>
          <span className="inline-grid size-[31px] place-items-center rounded-lg border border-accent/25 bg-accent/5 text-accent"><Hexagon size={20} strokeWidth={2.4} /></span><span>{t('brand')}</span>
        </Link>
        <nav className="flex h-full items-center gap-1 max-[620px]:order-3 max-[620px]:h-[42px] max-[620px]:w-full max-[620px]:justify-center" aria-label={t('mainNavigation')}>
          {nav.map(item => <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `relative grid h-full items-center px-[13px] text-sm transition-colors hover:text-studio-text after:absolute after:inset-x-[13px] after:bottom-0 after:h-0.5 after:rounded-t after:bg-accent after:content-[''] ${isActive ? 'text-studio-text' : 'text-studio-subtle after:hidden'}`}>{item.label}</NavLink>)}
        </nav>
        <div className="flex items-center gap-3.5 max-[850px]:gap-2.5 max-[620px]:gap-2">
          <a className="inline-flex min-h-[34px] items-center gap-1.5 text-[13px] text-studio-muted transition-colors hover:text-studio-text" href="https://github.com/Matinmmp/pixel-studio" target="_blank" rel="noreferrer"><ExternalLink size={16} /><span className="max-[850px]:hidden">{t('github')}</span></a>
          <div className="flex items-center gap-1.5 text-[13px] text-studio-subtle" aria-label={t('languageLabel')}>
             <Button size="xs" variant="ghost" className={`min-h-0! border-0! px-0.5! py-[5px] font-normal! hover:text-accent! ${language === 'en' ? 'text-accent!' : 'text-studio-subtle!'}`} onClick={() => setLanguage('en')}>EN</Button>
            <span aria-hidden="true">|</span>
             <Button size="xs" variant="ghost" className={`min-h-0! border-0! px-0.5! py-[5px] font-normal! hover:text-accent! ${language === 'fa' ? 'text-accent!' : 'text-studio-subtle!'}`} onClick={() => setLanguage('fa')}>فا</Button>
          </div>
           {/* // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
           <Button size="sm" variant="secondary" className={`min-h-[31px]! gap-1.5! rounded-full! px-2.5! text-[13px] font-medium! whitespace-nowrap ${mcpConnected ? 'border-accent/30! bg-accent/5! text-accent!' : 'border-warning/25! bg-warning/5! text-warning!'} max-[620px]:min-h-[29px]! max-[620px]:px-2!`} onClick={() => setShowAgent(true)}>
             <Radio size={14} className={mcpConnected ? 'motion-safe:animate-agent-pulse' : ''} /><span>MCP: {mcpConnected ? t('connected') : t('offline')}</span>
           </Button> */}
        </div>
      </header>
      {/* // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
      <AgentModal open={showAgent} onClose={() => setShowAgent(false)} /> */}
    </>
  )
}
