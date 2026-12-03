import { X, Radio, Terminal } from 'lucide-react'
import { useTranslation } from '../../i18n'

interface Props { open: boolean; onClose: () => void }

export function AgentModal({ open, onClose }: Props) {
  const { t } = useTranslation()
  if (!open) return null
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="agent-modal-title">
        <button className="icon-button modal-close" onClick={onClose} aria-label={t('close')}><X size={18} /></button>
        <div className="modal-icon"><Radio size={21} /></div>
        <p className="eyebrow">{t('localBridge')}</p>
        <h2 id="agent-modal-title">{t('mcpTitle')}</h2>
        <p className="muted">{t('mcpBody')} {t('mcpWizard')}</p>
        <div className="connection-url"><Terminal size={16} /><code>ws://localhost:43110</code></div>
        <button className="button button-primary modal-action" onClick={onClose}>{t('close')}</button>
      </section>
    </div>
  )
}
