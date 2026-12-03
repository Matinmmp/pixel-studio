import { BookOpen, Sparkles } from 'lucide-react'
import { GlobalHeader } from './components/GlobalHeader'
import { useTranslation } from '../i18n'

export function DocsPage() {
  const { t } = useTranslation()
  return <div className="app-page docs-page"><GlobalHeader /><main className="docs-main">
    <div className="docs-decoration" aria-hidden="true"><span /><span /><span /></div>
    <div className="docs-icon"><BookOpen size={22} /></div><p className="eyebrow">{t('fieldGuide')}</p><h1>{t('docsTitle')}</h1>
    <p className="docs-notice"><Sparkles size={16} />{t('docsNotice')}</p>
  </main></div>
}
