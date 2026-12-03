import { useState } from 'react'
import { FilePlus2, FolderPlus, FolderTree } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { FolderBranch } from './FolderBranch'
import { FolderForm } from './FolderForm'
import { NewAssetModal } from './NewAssetModal'

export function ProjectTree() {
  const { t } = useTranslation()
  const project = useStudioStore(state => state.project)
  const [showFolder, setShowFolder] = useState(false)
  const [showAsset, setShowAsset] = useState(false)
  return <aside className="project-tree" aria-label={t('projectTree')}>
    <header className="studio-panel-title"><h2><FolderTree size={17} />{t('projectTree')}</h2><span className="studio-badge">{project?.assets.length ?? 0}</span></header>
    <div className="tree-actions">
      <button className="studio-button" onClick={() => setShowFolder(!showFolder)}><FolderPlus size={16} />{t('addFolder')}</button>
      <button className="studio-button" onClick={() => setShowAsset(true)}><FilePlus2 size={16} />{t('addAsset')}</button>
    </div>
    {showFolder && <FolderForm onClose={() => setShowFolder(false)} />}
    <nav className="tree-scroll" aria-label={t('assets')}>
      <p className="tree-root"><FolderTree size={14} /><span>{project?.name}</span></p>
      <FolderBranch parentId={null} />
      {!project?.assets.length && <p className="panel-empty">{t('noAssets')}</p>}
    </nav>
    <footer className="tree-footer"><span className="live-dot" />{t('liveRuleset')}<span className="studio-badge">{project?.styleContract.baseTileSize}px</span></footer>
    {showAsset && <NewAssetModal onClose={() => setShowAsset(false)} />}
  </aside>
}
