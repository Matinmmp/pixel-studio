import { ChevronDown, FileImage, Folder, Trash2 } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'

export function FolderBranch({ parentId }: { parentId: string | null }) {
  const { t } = useTranslation()
  const { project, activeAssetId, selectAsset, dispatchCommand } = useStudioStore()
  if (!project) return null
  return <ul className="folder-branch">
    {project.folders.filter(folder => folder.parentId === parentId).map(folder => <li key={folder.id}>
      <details open className="tree-folder">
        <summary title={folder.name} aria-label={folder.name}><ChevronDown size={14} /><Folder size={16} /><span className="tree-name">{folder.name}</span></summary>
        <FolderBranch parentId={folder.id} />
      </details>
      <button className="studio-icon tree-delete danger-hover" aria-label={`${t('deleteFolder')}: ${folder.name}`} title={t('deleteFolder')}
        onClick={() => dispatchCommand({ id: crypto.randomUUID(), type: 'DELETE_FOLDER', actor: 'human', payload: { id: folder.id } })}><Trash2 size={14} /></button>
    </li>)}
    {project.assets.filter(asset => asset.folderId === parentId).map(asset => <li key={asset.id} className={`tree-asset ${asset.id === activeAssetId ? 'selected' : ''}`}>
      <button className="asset-select" title={asset.name} aria-label={asset.name} aria-current={asset.id === activeAssetId ? 'true' : undefined} onClick={() => selectAsset(asset.id)}>
        <FileImage size={17} /><span><strong className="tree-name">{asset.name}</strong><small><bdi>{asset.width}×{asset.height}</bdi><span> · {asset.clips.length} {asset.clips.length === 1 ? t('clipSingular') : t('clips')}</span></small></span>
      </button>
      <button className="studio-icon tree-delete danger-hover" aria-label={`${t('deleteAsset')}: ${asset.name}`} title={t('deleteAsset')}
        onClick={() => dispatchCommand({ id: crypto.randomUUID(), type: 'DELETE_ASSET', actor: 'human', assetId: asset.id, payload: {} })}><Trash2 size={14} /></button>
    </li>)}
  </ul>
}
