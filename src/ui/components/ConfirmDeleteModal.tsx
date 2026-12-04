import { BaseModal } from './BaseModal'
import { useTranslation } from '../../i18n'

interface Props {
  projectName: string
  onCancel(): void
  onConfirm(): void
}

export function ConfirmDeleteModal({ projectName, onCancel, onConfirm }: Props) {
  const { t } = useTranslation()
  return <BaseModal title={t('confirmDeleteTitle')} onClose={onCancel} className="confirm-delete-modal">
    <p>{t('confirmDeleteBody')}</p>
    <p className="confirm-delete-name" dir="auto"><strong>{projectName}</strong></p>
    <p className="muted">{t('confirmDeleteWarning')}</p>
    <footer className="confirm-delete-actions">
      <button type="button" className="button button-quiet" onClick={onCancel}>{t('cancel')}</button>
      <button type="button" className="button button-danger" onClick={onConfirm}>{t('confirmDelete')}</button>
    </footer>
  </BaseModal>
}
