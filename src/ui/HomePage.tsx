import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { ArrowDown, ArrowRight, Bot, Braces, Layers3, Palette, Sparkles } from 'lucide-react'
import { ArrowDown, ArrowRight, Braces, Layers3, Palette, Sparkles } from 'lucide-react'
import { GlobalHeader } from './components/GlobalHeader'
import { SavedProjects } from './SavedProjects'
import { deleteSavedProject } from '../store/useStudioStore'
import { useTranslation } from '../i18n'
import { ProjectImportButton } from './components/ProjectImportButton'
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal'
import type { Project } from '../core/types'

const features = [
  { icon: Layers3, key: 'capabilityHierarchy', number: '01' },
  { icon: Palette, key: 'capabilityPalette', number: '02' },
  { icon: Braces, key: 'capabilityStyle', number: '03' },
  // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
  // { icon: Bot, key: 'capabilityAgents', number: '04' },
] as const

export function HomePage() {
  const { t, language } = useTranslation()
  const navigate = useNavigate()
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null)
  const [savedProjectsVersion, setSavedProjectsVersion] = useState(0)
  const confirmDelete = async () => {
    if (!pendingDelete) return
    await deleteSavedProject(pendingDelete.id)
    setPendingDelete(null)
    setSavedProjectsVersion(version => version + 1)
  }
  return (
    <div className="min-h-screen overflow-clip bg-studio-bg text-studio-text">
      <title>{language === 'fa' ? 'پیکسل استودیو — پیکسل‌آرت و پویانمایی' : 'Pixel Studio — Code-Native Pixel Art & Animation'}</title>
      <meta name="description" content={language === 'fa' ? 'ساخت پیکسل‌آرت و پویانمایی با جریان کاری شاخص‌دار.' : 'A code-native workspace for pixel art and animation.'} />
      <GlobalHeader />
      <main className="relative mx-auto w-[min(1160px,calc(100%_-_64px))] max-[700px]:w-[min(calc(100%_-_36px),560px)]">
        <section className="relative grid min-h-[545px] grid-cols-[1fr_.94fr] items-center gap-10 px-4 pb-[70px] pt-[55px] max-[900px]:gap-[22px] max-[900px]:px-0 max-[620px]:min-h-0 max-[620px]:grid-cols-1 max-[620px]:gap-7 max-[620px]:py-[56px] max-[620px]:pb-[60px]">
          <div className="pointer-events-none absolute -end-[18%] top-10 h-[90%] w-3/4 bg-[radial-gradient(ellipse,#27352342_0%,#11151b1c_43%,transparent_72%)] max-[620px]:-end-[15%] max-[620px]:top-[16%] max-[620px]:h-[65%] max-[620px]:w-[120%]" />
          <div className="relative z-10 max-w-[560px]"><p className="flex items-center gap-2.5 text-[13px] text-studio-muted"><span className="size-[7px] rounded-full bg-accent shadow-[0_0_12px_#b6f36a70]" />{t('heroEyebrow')}</p><h1 className="mt-[19px] max-w-[520px] text-[clamp(42px,5.1vw,65px)] font-semibold leading-[1.08] tracking-[-.055em] max-[620px]:text-[clamp(40px,11vw,56px)]">{t('heroTitle')}</h1><p className="mt-5 max-w-[470px] text-base leading-[1.8] text-studio-muted">{t('heroBody')}</p>
            <div className="mt-7 flex items-center gap-3 max-[620px]:flex-wrap">
              <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-accent-ink shadow-[0_5px_20px_#a4e7561c] transition hover:-translate-y-px hover:bg-accent-hover" to="/new">{t('newProject')} <ArrowRight size={17} /></Link><ProjectImportButton /><Link className="inline-flex min-h-10 items-center justify-center rounded-md px-4 text-sm font-semibold text-studio-muted transition-colors hover:bg-studio-hover hover:text-studio-text" to="/docs">{t('viewDocs')}</Link></div>
            <div className="mt-[31px] flex items-center gap-2 text-[13px] text-studio-subtle"><Sparkles size={14} className="text-accent" /><span>{t('heroFootnote')}</span></div>
          </div>
          <div className="relative grid min-h-[340px] place-items-center overflow-hidden rounded-3xl border border-studio-border/70 bg-[radial-gradient(ellipse_at_52%_46%,#27312679_0%,#11161f53_48%,#0b0d1288_78%),repeating-linear-gradient(0deg,transparent_0_31px,#ffffff05_32px),repeating-linear-gradient(90deg,transparent_0_31px,#ffffff05_32px)] after:pointer-events-none after:absolute after:inset-0 after:bg-[linear-gradient(140deg,#a5ef4f06,transparent_42%,#9b89ff0a)] after:content-[''] max-[900px]:min-h-[300px] max-[620px]:min-h-[260px]" aria-hidden="true">
            <div className="absolute size-[270px] rounded-full border border-[#a7cb8e]/10 [transform:scaleX(1.4)_rotate(-26deg)]" /><div className="absolute size-[205px] rounded-full border border-[#a7cb8e]/10 [transform:scaleX(1.4)_rotate(34deg)]" />
            <div className="absolute end-[105px] top-[62px] size-[38px] rounded-full border border-[#f3ca775c] bg-[#e9ba5b40] shadow-[0_0_38px_#f2c96b37]" />
            <div className="relative z-[1] h-[126px] w-[188px] translate-y-[21px] pixelated before:absolute before:start-[15px] before:top-11 before:h-14 before:w-[158px] before:[clip-path:polygon(0_20%,50%_0,100%_22%,100%_69%,50%_100%,0_70%)] before:bg-[#222d32] before:content-[''] after:absolute after:start-[18px] after:top-[17px] after:h-16 after:w-[153px] after:[clip-path:polygon(50%_0,100%_35%,50%_71%,0_35%)] after:bg-[#536d50] after:content-['']"><span className="absolute start-[62px] top-[30px] z-[2] h-[35px] w-[61px] [clip-path:polygon(50%_0,100%_34%,52%_68%,0_34%)] bg-[#82975e]" /><i className="absolute start-[89px] top-[57px] z-[2] h-[57px] w-[34px] [clip-path:polygon(0_0,100%_0,100%_72%,0_100%)] bg-[#353d39]" /><b className="absolute start-[103px] top-1 z-[2] h-9 w-4 [clip-path:polygon(44%_0,100%_40%,72%_100%,0_100%,25%_38%)] bg-[linear-gradient(90deg,#3f6750_0_30%,#86a465_31%_63%,#607d52_64%)]" /></div>
            <div className="absolute start-[92px] top-[85px] z-[2] text-lg text-[#d4e88c] [text-shadow:0_0_16px_#d4e88c88]">✦</div><div className="absolute end-[105px] bottom-[101px] z-[2] text-2xl text-[#a892ff] [text-shadow:0_0_16px_#d4e88c88]">✧</div><div className="absolute end-[22px] bottom-[18px] font-sans text-[13px] tracking-widest text-studio-muted">{t('styleStudy')}</div>
          </div>
          <a className="absolute bottom-[17px] start-[17px] flex items-center gap-2 font-sans text-[13px] tracking-widest text-studio-muted max-[620px]:bottom-[17px]" href="#capabilities"><ArrowDown size={14} />{t('scrollExplore')}</a>
        </section>
         <section className="border-t border-white/5 px-4 py-[42px] pb-[68px] max-[620px]:px-0 max-[620px]:py-8 max-[620px]:pb-12" id="capabilities"><div className="mb-[21px] flex items-end justify-between"><div><p className="mb-[7px] text-[13px] font-medium uppercase tracking-widest text-studio-muted">{t('toolsEyebrow')}</p><h2 className="text-[22px] font-semibold">{t('capabilities')}</h2></div><span className="font-mono text-[13px] text-studio-muted">01 — 03</span></div>
            <div className="grid grid-cols-3 gap-3 max-[900px]:grid-cols-2 max-[620px]:gap-[9px]">{features.map(({ icon: Icon, key, number }) => <article className="relative min-h-[145px] rounded-lg border border-studio-border/70 bg-[linear-gradient(145deg,#151923,#10131a)] p-[18px] transition duration-200 hover:-translate-y-[3px] hover:border-accent/30 hover:shadow-[0_9px_26px_#0003,0_0_20px_#b6f36a09] max-[620px]:min-h-[139px] max-[620px]:p-3.5" key={key}><div className="flex items-center justify-between"><span className="grid size-[34px] place-items-center rounded-lg border border-accent/10 bg-accent/5 text-accent"><Icon size={18} /></span><span className="font-mono text-[13px] text-studio-muted">{number}</span></div><h3 className="mt-[17px] max-w-[190px] text-sm font-medium leading-snug text-studio-text">{t(key)}</h3><span className="absolute inset-x-[18px] bottom-[18px] h-px bg-[linear-gradient(90deg,#b6f36a35,transparent_80%)] max-[620px]:inset-x-3.5" /></article>)}</div>
        </section>
          <SavedProjects refreshKey={savedProjectsVersion} onDelete={setPendingDelete} onOpen={id => navigate(`/studio/${id}`)} />
      </main>
      <footer className="mx-auto flex max-w-[1160px] justify-between gap-3 border-t border-white/5 px-4 py-[18px] pb-[23px] text-[13px] text-studio-muted max-[620px]:px-0"><span>{t('brand')} <i className="mx-1 text-accent not-italic">·</i> {t('footerTagline')}</span><span>{t('footerIndex')}</span></footer>
      {pendingDelete && <ConfirmDeleteModal projectName={pendingDelete.name} onCancel={() => setPendingDelete(null)}
        onConfirm={() => { void confirmDelete() }} />}
    </div>
  )
}
