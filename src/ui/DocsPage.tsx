import { ArrowLeft, BookOpen, Sparkles } from 'lucide-react'
import { GlobalHeader } from './components/GlobalHeader'
import { useTranslation } from '../i18n'
import { useStudioStore } from '../store/useStudioStore'

export function DocsPage() {
  const { t } = useTranslation()
  const project = useStudioStore(state => state.project)
  const setView = useStudioStore(state => state.setView)
  return <div className="app-page docs-page"><GlobalHeader /><main className="docs-main">
    <div className="docs-decoration" aria-hidden="true"><span /><span /><span /></div>
    <div className="docs-icon"><BookOpen size={22} /></div><p className="eyebrow">{t('fieldGuide')}</p><h1>{t('docsTitle')}</h1>
    <p className="docs-notice"><Sparkles size={16} />{t('docsNotice')}</p>
    {project && <button className="button button-secondary" style={{ marginTop: 20, zIndex: 1 }} onClick={() => setView('studio')}><ArrowLeft size={16} className="directional-icon" />{t('studioDocs')}</button>}
  </main></div>
}
