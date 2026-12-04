import { useState } from 'react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { BaseModal } from '../components/BaseModal'
import { Button, Input, Select } from '../primitives'

export function NewAssetModal({ onClose }: { onClose(): void }) {
  const { t } = useTranslation()
  const s = useStudioStore()
  const [name, setName] = useState('')
  const [folderId, setFolderId] = useState(s.project?.folders[0]?.id ?? '')
  const [width, setWidth] = useState(String(s.project?.styleContract.baseTileSize ?? 32))
  const [height, setHeight] = useState(width)
  const valid = name.trim() && [width, height].every(value => Number.isInteger(Number(value)) && Number(value) >= 8 && Number(value) <= 128)
  return <BaseModal title={t('newAsset')} onClose={onClose} className="new-asset-modal">
    <form className="studio-form" onSubmit={event => {
      event.preventDefault()
      if (!valid) return
      const id = crypto.randomUUID()
      s.dispatchCommand({ id: crypto.randomUUID(), type: 'CREATE_ASSET', actor: 'human',
        payload: { id, name: name.trim(), folderId: folderId || null, width: Number(width), height: Number(height) } })
      s.selectAsset(id); onClose()
    }}>
       <label className="field-group"><span>{t('assetName')}</span><Input data-autofocus required maxLength={100} value={name} onChange={e => setName(e.target.value)} /></label>
       <label className="field-group"><span>{t('targetFolder')}</span><Select value={folderId} onChange={e => setFolderId(e.target.value)}>
         <option value="">{t('rootFolder')}</option>{s.project?.folders.map(folder => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
       </Select></label>
      <div className="dimension-fields">
         <label className="field-group"><span>{t('width')}</span><Input type="number" required min="8" max="128" step="1" value={width} onChange={e => setWidth(e.target.value)} /></label>
         <label className="field-group"><span>{t('height')}</span><Input type="number" required min="8" max="128" step="1" value={height} onChange={e => setHeight(e.target.value)} /></label>
      </div>
       <footer><Button size="xs" variant="secondary" className="studio-button" onClick={onClose}>{t('cancel')}</Button><Button size="xs" variant="primary" className="studio-button primary" disabled={!valid}>{t('createAsset')}</Button></footer>
    </form>
  </BaseModal>
}
