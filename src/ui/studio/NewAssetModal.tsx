import { useActionState, useState } from 'react'
import { useTranslation, type TranslationKey } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { BaseModal } from '../components/BaseModal'
import { Button, Input, Select } from '../primitives'
import { SubmitButton } from '../primitives/SubmitButton'

export function NewAssetModal({ onClose }: { onClose(): void }) {
  const { t } = useTranslation()
  const s = useStudioStore()
  const tileSize = s.project?.styleContract.baseTileSize ?? 32
  const [fields, setFields] = useState({ name: '', folderId: s.project?.folders[0]?.id ?? '', width: String(tileSize), height: String(tileSize) })
  const [error, formAction] = useActionState(async (_error: TranslationKey | null, data: FormData) => {
    const name = String(data.get('name') ?? '').trim()
    if (!name) return 'assetNameRequired'
    const width = Number(data.get('width'))
    const height = Number(data.get('height'))
    if (![width, height].every(value => Number.isInteger(value) && value >= 8 && value <= 128)) return 'assetDimensionsError'
    const id = crypto.randomUUID()
    const folderId = String(data.get('folderId') ?? '')
    s.dispatchCommand({ id: crypto.randomUUID(), type: 'CREATE_ASSET', actor: 'human',
      payload: { id, name, folderId: folderId || null, width, height } })
    s.selectAsset(id)
    onClose()
    return null
  }, null)
  const changeField = (field: keyof typeof fields, value: string) => setFields(current => ({ ...current, [field]: value }))
  return <BaseModal title={t('newAsset')} onClose={onClose} className="!p-[22px]">
    <form action={formAction} noValidate className="grid gap-3.5 text-sm">
       <label className="grid gap-1.5"><span className="text-sm font-medium">{t('assetName')}</span><Input name="name" data-autofocus required maxLength={100} value={fields.name} onChange={event => changeField('name', event.target.value)} /></label>
       <label className="grid gap-1.5"><span className="text-sm font-medium">{t('targetFolder')}</span><Select name="folderId" value={fields.folderId} onChange={event => changeField('folderId', event.target.value)}>
         <option value="">{t('rootFolder')}</option>{s.project?.folders.map(folder => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
       </Select></label>
      <div className="grid grid-cols-2 gap-3">
                  <label className="grid gap-1.5"><span className="text-sm font-medium">{t('width')}</span><Input name="width" dir="ltr" type="number" required min="8" max="128" step="1" value={fields.width} onChange={event => changeField('width', event.target.value)} /></label>
                  <label className="grid gap-1.5"><span className="text-sm font-medium">{t('height')}</span><Input name="height" dir="ltr" type="number" required min="8" max="128" step="1" value={fields.height} onChange={event => changeField('height', event.target.value)} /></label>
      </div>
         {error && <p role="alert" className="text-[13px] text-danger">{t(error)}</p>}
         <footer className="flex justify-end gap-2"><Button size="xs" variant="secondary" className="min-h-[30px] rounded-[5px] px-2 py-1 text-[13px]" onClick={onClose}>{t('cancel')}</Button><SubmitButton size="xs" variant="primary" className="min-h-[30px] rounded-[5px] px-2 py-1 text-[13px]">{t('createAsset')}</SubmitButton></footer>
    </form>
  </BaseModal>
}
