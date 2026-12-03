import { ArrowLeft, Check, Grid2X2, Layers3, Palette, ScanEye } from 'lucide-react'
import { GlobalHeader } from '../components/GlobalHeader'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'

export function StudioShell() {
  const { t } = useTranslation()
  const project = useStudioStore(state => state.project)
  const closeProject = useStudioStore(state => state.closeProject)
  if (!project) return null
  const contract = project.styleContract
  const badges = [
    { icon: Grid2X2, label: t(contract.perspective === 'isometric' ? 'perspectiveIso' : contract.perspective === 'side-scroller' ? 'perspectiveSide' : contract.perspective === 'top-down' ? 'perspectiveTop' : contract.perspective === 'custom' ? 'perspectiveCustom' : 'perspectiveTopDown') },
    { icon: ScanEye, label: t(contract.outlineRule === 'none' ? 'outlineNone' : contract.outlineRule === 'black' ? 'outlineBlack' : 'outlineColored') },
    { icon: Layers3, label: t(contract.shadingStyle === 'flat' ? 'shadeFlat' : contract.shadingStyle === 'cel' ? 'shadeCel' : 'shadeSoft') },
    { icon: Palette, label: `${contract.baseTileSize} × ${contract.baseTileSize}` },
  ]
  return <div className="app-page studio-page"><GlobalHeader /><main className="studio-main">
    <button className="back-link" onClick={closeProject}><ArrowLeft size={15} />{t('backHome')}</button>
    <div className="studio-title"><div><p className="eyebrow">{t('workspace')}</p><h1>{project.name}</h1></div><span className="project-ready"><Check size={14} />{t('ready')}</span></div>
    <section className="contract-summary"><div className="summary-header"><span className="summary-icon"><Palette size={17} /></span><div><p className="eyebrow">{t('liveRuleset')}</p><h2>{t('styleSummary')}</h2></div></div>
      <div className="summary-badges">{badges.map(({ icon: Icon, label }, index) => <span className="summary-badge" key={`${label}-${index}`}><Icon size={14} />{label}</span>)}</div>
      <p className="summary-notes">{contract.promptNotes}</p>
    </section>
    <div className="milestone-notice"><span className="notice-marker">M3</span><div><h3>{t('studioNotice')}</h3><p>{project.assets.length} {t('assets')} · {project.folders.length} folders · {project.assets[0]?.width} × {project.assets[0]?.height}</p></div></div>
  </main></div>
}
