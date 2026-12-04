import { BaseModal } from './BaseModal'
import { useTranslation } from '../../i18n'
import { Button } from '../primitives'

interface Props {
  projectName: string
  onCancel(): void
  onConfirm(): void
}

export function ConfirmDeleteModal({ projectName, onCancel, onConfirm }: Props) {
  const { t } = useTranslation()
  return <BaseModal title={t('confirmDeleteTitle')} onClose={onCancel} className="!p-[22px]">
    <p className="text-sm leading-relaxed">{t('confirmDeleteBody')}</p>
    <p className="mt-2 [overflow-wrap:anywhere] rounded-md border border-studio-border bg-studio-bg px-3 py-2.5 text-studio-text" dir="auto"><strong>{projectName}</strong></p>
    <p className="mt-3 text-sm leading-relaxed text-studio-muted">{t('confirmDeleteWarning')}</p>
    <footer className="mt-5 flex justify-end gap-2">
      <Button variant="ghost" onClick={onCancel}>{t('cancel')}</Button>
      <Button variant="danger" onClick={onConfirm}>{t('confirmDelete')}</Button>
    </footer>
  </BaseModal>
}
