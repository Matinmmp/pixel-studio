import { useState } from 'react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'

export function FolderForm({ onClose }: { onClose(): void }) {
  const { t } = useTranslation()
  const { project, dispatchCommand } = useStudioStore()
  const [name, setName] = useState('')
  const [parentId, setParentId] = useState('')
  return <form className="folder-form studio-form" onSubmit={event => {
    event.preventDefault()
    if (!name.trim()) return
    dispatchCommand({ id: crypto.randomUUID(), type: 'CREATE_FOLDER', actor: 'human', payload: { id: crypto.randomUUID(), name: name.trim(), parentId: parentId || null } })
    onClose()
  }}>
    <label className="field-group"><span>{t('folderName')}</span><input autoFocus required maxLength={100} value={name} onChange={e => setName(e.target.value)} /></label>
    <label className="field-group"><span>{t('parentFolder')}</span><select value={parentId} onChange={e => setParentId(e.target.value)}>
      <option value="">{t('rootFolder')}</option>{project?.folders.map(folder => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
    </select></label>
    <footer><button type="button" className="studio-button" onClick={onClose}>{t('cancel')}</button><button className="studio-button primary" disabled={!name.trim()}>{t('createFolder')}</button></footer>
  </form>
}
