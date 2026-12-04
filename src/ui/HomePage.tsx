import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowDown, ArrowRight, Bot, Braces, Layers3, Palette, Sparkles } from 'lucide-react'
import { GlobalHeader } from './components/GlobalHeader'
import { SavedProjects } from './SavedProjects'
import { deleteSavedProject } from '../store/useStudioStore'
import { useTranslation } from '../i18n'
import { ProjectImportButton } from './components/ProjectImportButton'
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal'
import type { Project } from '../core/types'
import { Badge } from './primitives'

const features = [
  { icon: Layers3, key: 'capabilityHierarchy', number: '01' },
  { icon: Palette, key: 'capabilityPalette', number: '02' },
  { icon: Braces, key: 'capabilityStyle', number: '03' },
  { icon: Bot, key: 'capabilityAgents', number: '04' },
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
    <div className="app-page home-page">
      <title>{language === 'fa' ? 'پیکسل استودیو — پیکسل‌آرت و پویانمایی' : 'Pixel Studio — Code-Native Pixel Art & Animation'}</title>
      <meta name="description" content={language === 'fa' ? 'ساخت پیکسل‌آرت و پویانمایی با جریان کاری شاخص‌دار.' : 'A code-native workspace for pixel art and animation.'} />
      <GlobalHeader />
      <main>
        <section className="hero-section">
          <div className="hero-copy"><p className="eyebrow"><span className="live-dot" />{t('heroEyebrow')}</p><h1>{t('heroTitle')}</h1><p className="hero-body">{t('heroBody')}</p>
            <div className="hero-actions"><Link className="button button-primary button-large" to="/new">{t('newProject')} <ArrowRight size={17} /></Link><ProjectImportButton /><Link className="button button-quiet" to="/docs">{t('viewDocs')}</Link></div>
            <div className="hero-footnote"><Sparkles size={14} /><span>{t('heroFootnote')}</span></div>
          </div>
          <div className="hero-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-sun" /><div className="art-island"><span /><i /><b /></div><div className="art-spark spark-a">✦</div><div className="art-spark spark-b">✧</div><div className="art-label">{t('styleStudy')}</div></div>
          <a className="scroll-cue" href="#capabilities"><ArrowDown size={14} />{t('scrollExplore')}</a>
        </section>
        <section className="capabilities-section" id="capabilities"><div className="section-heading"><div><p className="eyebrow">{t('toolsEyebrow')}</p><h2>{t('capabilities')}</h2></div><span className="section-index">01 — 04</span></div>
           <div className="feature-grid">{features.map(({ icon: Icon, key, number }) => <article className="feature-card" key={key}><div className="feature-top"><span className="feature-icon"><Icon size={18} /></span><Badge className="feature-number">{number}</Badge></div><h3>{t(key)}</h3><span className="feature-line" /></article>)}</div>
        </section>
          <SavedProjects refreshKey={savedProjectsVersion} onDelete={setPendingDelete} onOpen={id => navigate(`/studio/${id}`)} />
      </main>
      <footer className="site-footer"><span>{t('brand')} <i>·</i> {t('footerTagline')}</span><span>{t('footerIndex')}</span></footer>
      {pendingDelete && <ConfirmDeleteModal projectName={pendingDelete.name} onCancel={() => setPendingDelete(null)}
        onConfirm={() => { void confirmDelete() }} />}
    </div>
  )
}
