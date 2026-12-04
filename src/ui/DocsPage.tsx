import { ArrowLeft, BookOpen, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { GlobalHeader } from './components/GlobalHeader'
import { useTranslation } from '../i18n'
import { useStudioStore } from '../store/useStudioStore'

export function DocsPage() {
  const { t, language } = useTranslation()
  const project = useStudioStore(state => state.project)
  return <div className="min-h-screen overflow-clip bg-studio-bg text-studio-text"><GlobalHeader /><main className="relative mx-auto flex min-h-[min(690px,calc(100vh-76px))] w-full max-w-[1160px] flex-col items-center justify-center overflow-hidden px-5 py-[70px] text-center max-[620px]:min-h-[calc(100vh-110px)]">
    <title>{language === 'fa' ? 'مستندات — پیکسل استودیو' : 'Documentation — Pixel Studio'}</title>
    <meta name="description" content={language === 'fa' ? 'راهنمای پیکسل استودیو و جریان کاری ساخت پیکسل‌آرت.' : 'Pixel Studio documentation and workflow guide.'} />
    <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(580px,85vw)] -translate-x-1/2 -translate-y-1/2" aria-hidden="true"><span className="absolute inset-0 rounded-full border border-accent/5" /><span className="absolute inset-[12%] rounded-full border border-[#a592ff]/5" /><span className="absolute inset-1/4 rounded-full border border-accent/5" /></div>
    <div className="z-[1] grid size-[54px] place-items-center rounded-[14px] border border-accent/20 bg-accent/5 text-accent shadow-[0_0_50px_#b6f36a0b]"><BookOpen size={22} /></div><p className="z-[1] mt-6 text-[13px] font-medium uppercase tracking-widest text-studio-muted">{t('fieldGuide')}</p><h1 className="z-[1] mt-3 text-[clamp(38px,6vw,54px)] font-semibold">{t('docsTitle')}</h1>
    <p className="z-[1] mt-[17px] flex max-w-[550px] items-start gap-2.5 rounded-lg border border-studio-border bg-studio-surface/90 px-[15px] py-[13px] text-start text-sm leading-[1.7] text-studio-muted"><Sparkles size={16} className="mt-[3px] shrink-0 text-accent" />{t('docsNotice')}</p>
    {project && <Link className="z-[1] mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-studio-border bg-studio-elevated px-4 text-sm font-semibold text-studio-text transition-colors hover:border-studio-border-strong hover:bg-studio-hover" to={`/studio/${project.id}`}><ArrowLeft size={16} className="rtl:scale-x-[-1]" />{t('studioDocs')}</Link>}
  </main></div>
}
