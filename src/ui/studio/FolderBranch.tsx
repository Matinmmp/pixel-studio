import { ChevronDown, FileImage, Folder, Trash2 } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { IconButton } from '../primitives'
import { compactIcon, dangerIcon } from './studioVariants'

const focusedName = 'truncate group-focus-visible:relative group-focus-visible:z-[2] group-focus-visible:overflow-visible group-focus-visible:whitespace-normal group-focus-visible:[overflow-wrap:anywhere] group-focus-visible:bg-studio-tab group-focus-visible:shadow-[0_0_0_4px_var(--color-studio-tab)]'

export function FolderBranch({ parentId }: { parentId: string | null }) {
  const { t } = useTranslation()
  const { project, activeAssetId, selectAsset, dispatchCommand } = useStudioStore()
  if (!project) return null
  return <ul className={parentId ? 'ms-[15px] list-none border-s border-studio-border/70 ps-[5px]' : 'm-0 list-none p-0'}>
    {project.folders.filter(folder => folder.parentId === parentId).map(folder => <li key={folder.id} className="relative">
      <details open className="[&>summary>svg:first-child]:-rotate-90 open:[&>summary>svg:first-child]:rotate-0 rtl:[&>summary>svg:first-child]:rotate-90 rtl:open:[&>summary>svg:first-child]:rotate-0">
        <summary className="group flex min-h-9 cursor-pointer list-none items-center gap-1.5 pe-8 ps-1 text-sm text-studio-muted [&::-webkit-details-marker]:hidden" title={folder.name} aria-label={folder.name}><ChevronDown size={14} className="shrink-0 text-studio-subtle" /><Folder size={16} className="shrink-0 text-studio-subtle" /><span className={focusedName}>{folder.name}</span></summary>
        <FolderBranch parentId={folder.id} />
      </details>
      <IconButton size="xs" variant="ghost" className={`${compactIcon} ${dangerIcon} absolute end-px top-[3px] h-7! w-[26px]!`} aria-label={`${t('deleteFolder')}: ${folder.name}`} title={t('deleteFolder')}
        onClick={() => dispatchCommand({ id: crypto.randomUUID(), type: 'DELETE_FOLDER', actor: 'human', payload: { id: folder.id } })}><Trash2 size={14} /></IconButton>
    </li>)}
    {project.assets.filter(asset => asset.folderId === parentId).map(asset => <li key={asset.id} className={`relative min-h-[57px] rounded-[5px] border hover:bg-white/[.02] ${asset.id === activeAssetId ? 'border-accent/15 bg-accent/5' : 'border-transparent'}`}>
      <button className="group flex min-h-[55px] w-full items-center gap-[9px] border-0 bg-transparent p-[7px] pe-8 text-start text-studio-muted" title={asset.name} aria-label={asset.name} aria-current={asset.id === activeAssetId ? 'true' : undefined} onClick={() => selectAsset(asset.id)}>
        <FileImage size={17} className={`shrink-0 ${asset.id === activeAssetId ? 'text-accent' : 'text-studio-subtle'}`} /><span className="min-w-0"><strong className={`block text-sm font-medium text-studio-text ${focusedName}`}>{asset.name}</strong><small className="block text-[13px] text-studio-subtle"><bdi>{asset.width}×{asset.height}</bdi><span> · {asset.clips.length} {asset.clips.length === 1 ? t('clipSingular') : t('clips')}</span></small></span>
      </button>
      <IconButton size="xs" variant="ghost" className={`${compactIcon} ${dangerIcon} absolute end-px top-3 h-7! w-[26px]!`} aria-label={`${t('deleteAsset')}: ${asset.name}`} title={t('deleteAsset')}
        onClick={() => dispatchCommand({ id: crypto.randomUUID(), type: 'DELETE_ASSET', actor: 'human', assetId: asset.id, payload: {} })}><Trash2 size={14} /></IconButton>
    </li>)}
  </ul>
}
