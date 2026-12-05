import { useState } from 'react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { Button, Input, Select } from '../primitives'
import { compactButton } from './studioVariants'

export function FolderForm({ onClose }: { onClose(): void }) {
  const { t } = useTranslation()
  const { project, dispatchCommand } = useStudioStore()
  const [name, setName] = useState('')
  const [parentId, setParentId] = useState('')
  return <form className="grid max-h-[50vh] shrink-0 gap-3.5 overflow-y-auto border-b border-studio-border bg-studio-elevated p-3 text-sm" onSubmit={event => {
    event.preventDefault()
    if (!name.trim()) return
    dispatchCommand({ id: crypto.randomUUID(), type: 'CREATE_FOLDER', actor: 'human', payload: { id: crypto.randomUUID(), name: name.trim(), parentId: parentId || null } })
    onClose()
  }}>
    <label className="grid gap-[5px]"><span>{t('folderName')}</span><Input autoFocus required maxLength={100} value={name} onChange={e => setName(e.target.value)} /></label>
    <label className="grid gap-[5px]"><span>{t('parentFolder')}</span><Select value={parentId} onChange={e => setParentId(e.target.value)}>
      <option value="">{t('rootFolder')}</option>{project?.folders.map(folder => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
    </Select></label>
    <footer className="flex justify-end gap-2"><Button size="xs" className={compactButton} onClick={onClose}>{t('cancel')}</Button><Button type="submit" size="xs" variant="primary" className={compactButton} disabled={!name.trim()}>{t('createFolder')}</Button></footer>
  </form>
}
