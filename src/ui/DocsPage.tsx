import { ArrowLeft, BookOpen, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { GlobalHeader } from './components/GlobalHeader'
import { useTranslation } from '../i18n'
import { useStudioStore } from '../store/useStudioStore'

export function DocsPage() {
  const { t, language } = useTranslation()
  const project = useStudioStore(state => state.project)
  return <div className="app-page docs-page"><GlobalHeader /><main className="docs-main">
    <title>{language === 'fa' ? 'مستندات — پیکسل استودیو' : 'Documentation — Pixel Studio'}</title>
    <meta name="description" content={language === 'fa' ? 'راهنمای پیکسل استودیو و جریان کاری ساخت پیکسل‌آرت.' : 'Pixel Studio documentation and workflow guide.'} />
    <div className="docs-decoration" aria-hidden="true"><span /><span /><span /></div>
    <div className="docs-icon"><BookOpen size={22} /></div><p className="eyebrow">{t('fieldGuide')}</p><h1>{t('docsTitle')}</h1>
    <p className="docs-notice"><Sparkles size={16} />{t('docsNotice')}</p>
    {project && <Link className="button button-secondary" style={{ marginTop: 20, zIndex: 1 }} to={`/studio/${project.id}`}><ArrowLeft size={16} className="directional-icon" />{t('studioDocs')}</Link>}
  </main></div>
}
