import { X, Radio, Terminal } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { getMcpBridgeUrl, reconnectMcpBridge } from '../../bridge/mcpClient'
import { AgentSetup } from './AgentSetup'
import '../../styles/agent.css'

interface Props { open: boolean; onClose: () => void }

export function AgentModal({ open, onClose }: Props) {
  const { t } = useTranslation()
  const connected = useStudioStore(state => state.mcpConnected)
  if (!open) return null
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <section className="modal-card agent-modal" role="dialog" aria-modal="true" aria-labelledby="agent-modal-title">
        <button className="icon-button modal-close" onClick={onClose} aria-label={t('close')}><X size={18} /></button>
        <div className="modal-icon"><Radio size={21} /></div>
        <p className="eyebrow">{t('localBridge')}</p>
        <h2 id="agent-modal-title">{t('mcpTitle')}</h2>
        <p className="muted">{t('mcpBody')} {t('mcpWizard')}</p>
        <div className="agent-connection"><span className={`status-pill ${connected ? 'online' : ''}`} role="status">
          <span className="agent-status-dot" />{connected ? t('connected') : t('offline')}</span>
          <button className="button button-secondary" onClick={reconnectMcpBridge}>{t('mcpReconnect')}</button></div>
        <div className="connection-url" dir="ltr"><Terminal size={16} /><code>{getMcpBridgeUrl()}</code></div>
        <AgentSetup />
        <button className="button button-primary modal-action" onClick={onClose}>{t('close')}</button>
      </section>
    </div>
  )
}
