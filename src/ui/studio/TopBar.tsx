// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { Download, Hexagon, Radio, Redo2, Undo2 } from 'lucide-react'
import { Download, Hexagon, Redo2, Undo2 } from 'lucide-react'
import { Link } from 'react-router'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { ReferenceControls } from './ReferenceControls'
import { ViewportControls } from './ViewportControls'
import type { StudioModal } from './useStudioActions'
import { Button, IconButton } from '../primitives'
import { compactButton, compactIcon, toolbarGroup } from './studioVariants'

export function TopBar({ openModal }: { openModal(modal: StudioModal): void }) {
  const { t, language, setLanguage } = useTranslation()
  const s = useStudioStore()
  return <header className="relative z-10 flex h-11 min-h-11 shrink-0 items-center gap-[7px] border-b border-studio-border bg-studio-toolbar px-3 max-[1200px]:h-auto max-[1200px]:flex-wrap max-[1200px]:py-1.5" aria-label={t('quickToolbar')}>
    <div className={`${toolbarGroup} min-w-[100px] flex-[0_1_220px] gap-2! max-[760px]:flex-1`}>
      <Link to="/" className="flex shrink-0 items-center text-accent" aria-label={t('home')}><Hexagon size={19} /></Link>
      <strong className="truncate text-[13px] font-medium" title={s.project?.name} aria-label={t('projectName')}>{s.project?.name}</strong>
    </div>
    <div className={toolbarGroup}>
      <IconButton size="xs" variant="ghost" className={compactIcon} aria-label={t('undo')} title={`${t('undo')} · Ctrl+Z`} disabled={!s.canUndo} onClick={s.undo}><Undo2 size={17} className="rtl:-scale-x-100" /></IconButton>
      <IconButton size="xs" variant="ghost" className={compactIcon} aria-label={t('redo')} title={`${t('redo')} · Ctrl+Y`} disabled={!s.canRedo} onClick={s.redo}><Redo2 size={17} className="rtl:-scale-x-100" /></IconButton>
    </div>
    <ViewportControls />
    <ReferenceControls />
     <Button size="xs" variant="primary" className={compactButton} title={`${t('export')} · Ctrl+E`} disabled={!s.project}
       onClick={() => openModal('export')}><Download size={15} />{t('export')}</Button>
    <div className="ms-auto flex shrink-0 items-center gap-3 max-[760px]:gap-2">
      <div className="flex items-center gap-1.5 text-[13px] text-studio-subtle" role="group" aria-label={t('languageLabel')} dir="ltr">
         <Button size="xs" variant="ghost" aria-pressed={language === 'en'} className="min-h-0! border-0! px-0.5! py-[5px] font-normal! hover:text-accent! aria-pressed:text-accent!" onClick={() => setLanguage('en')}>EN</Button>
        <span aria-hidden="true">|</span>
         <Button size="xs" variant="ghost" aria-pressed={language === 'fa'} className="min-h-0! border-0! px-0.5! py-[5px] font-normal! hover:text-accent! aria-pressed:text-accent!" onClick={() => setLanguage('fa')}>فا</Button>
      </div>
        {/* // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
        <Button size="xs" variant="ghost" className={`gap-1.5! rounded-full! px-[9px]! font-medium! ${s.mcpConnected ? 'border-accent/20! bg-accent/5! text-accent!' : 'border-warning/25! bg-warning/5! text-warning!'}`} aria-label={t('mcpSetup')}
          title={`${t('mcpSetup')} · ${s.mcpConnected ? t('connected') : t('offline')}`} onClick={() => openModal('agent')}>
          <Radio size={14} className={s.mcpConnected ? 'motion-safe:animate-agent-pulse' : ''} /><span>MCP</span><span className="size-[5px] rounded-full bg-current" aria-hidden="true" />
        </Button> */}
    </div>
  </header>
}
