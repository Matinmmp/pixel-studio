import { Radio } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { reconnectMcpBridge } from '../../bridge/mcpClient'
import { AgentSetup } from './AgentSetup'
import { BridgeSettings } from './BridgeSettings'
import { BaseModal } from './BaseModal'
import '../../styles/agent.css'
import { Badge, Button } from '../primitives'

interface Props { open: boolean; onClose: () => void }

export function AgentModal({ open, onClose }: Props) {
  const { t } = useTranslation()
  const connected = useStudioStore(state => state.mcpConnected)
  if (!open) return null
  return (
    <BaseModal onClose={onClose} labelledBy="agent-modal-title" className="agent-modal">
        <div className="modal-icon"><Radio size={21} /></div>
        <p className="eyebrow">{t('localBridge')}</p>
        <h2 id="agent-modal-title">{t('mcpTitle')}</h2>
        <p className="muted">{t('mcpBody')} {t('mcpWizard')}</p>
        <div className="agent-connection"><Badge variant={connected ? 'success' : 'neutral'} className={`status-pill ${connected ? 'online' : ''}`} role="status">
          <span className="agent-status-dot" />{connected ? t('connected') : t('offline')}</Badge>
          <Button variant="secondary" className="button button-secondary" onClick={reconnectMcpBridge}>{t('mcpReconnect')}</Button></div>
        <BridgeSettings />
        <AgentSetup />
        <Button variant="primary" className="button button-primary modal-action" onClick={onClose}>{t('close')}</Button>
    </BaseModal>
  )
}
