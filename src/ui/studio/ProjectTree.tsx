import { useState } from 'react'
import { FilePlus2, FolderPlus, FolderTree } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { FolderBranch } from './FolderBranch'
import { FolderForm } from './FolderForm'
import { NewAssetModal } from './NewAssetModal'
import { Badge, Button } from '../primitives'
import { compactButton, panelBadge, panelEmpty, panelHeader, panelTitle } from './studioVariants'

export function ProjectTree() {
  const { t } = useTranslation()
  const project = useStudioStore(state => state.project)
  const [showFolder, setShowFolder] = useState(false)
  const [showAsset, setShowAsset] = useState(false)
  return <aside className="flex min-h-full w-full flex-[1_0_100%] flex-col bg-studio-dock" aria-label={t('projectTree')}>
    <header className={panelHeader}><h2 className={panelTitle}><FolderTree size={17} />{t('projectTree')}</h2><Badge className={panelBadge}>{project?.assets.length ?? 0}</Badge></header>
    <div className="flex shrink-0 flex-wrap gap-1.5 border-b border-studio-border/65 px-3 pb-[13px]">
      <Button size="xs" className={`${compactButton} flex-1 px-1.5! whitespace-normal`} onClick={() => setShowFolder(!showFolder)}><FolderPlus size={16} />{t('addFolder')}</Button>
      <Button size="xs" className={`${compactButton} flex-1 px-1.5! whitespace-normal`} onClick={() => setShowAsset(true)}><FilePlus2 size={16} />{t('addAsset')}</Button>
    </div>
    {showFolder && <FolderForm onClose={() => setShowFolder(false)} />}
    <nav className="min-h-20 flex-1 overflow-auto px-2 py-[15px]" aria-label={t('assets')}>
      <p className="flex items-center gap-[7px] px-1.5 pb-[11px] text-[13px] text-studio-subtle"><FolderTree size={14} className="shrink-0" /><span className="truncate">{project?.name}</span></p>
      <FolderBranch parentId={null} />
      {!project?.assets.length && <p className={panelEmpty}>{t('noAssets')}</p>}
    </nav>
    <footer className="flex shrink-0 items-center gap-2 border-t border-studio-border p-3 text-[13px] text-studio-subtle"><span className="size-1.5 shrink-0 rounded-full bg-accent shadow-studio-live" />{t('liveRuleset')}<Badge className={`${panelBadge} ms-auto`}>{project?.styleContract.baseTileSize}px</Badge></footer>
    {showAsset && <NewAssetModal onClose={() => setShowAsset(false)} />}
  </aside>
}
