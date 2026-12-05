import { Radio } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { reconnectMcpBridge } from '../../bridge/mcpClient'
import { AgentSetup } from './AgentSetup'
import { BridgeSettings } from './BridgeSettings'
import { BaseModal } from './BaseModal'
import { Badge, Button } from '../primitives'

interface Props { open: boolean; onClose: () => void }

export function AgentModal({ open, onClose }: Props) {
  const { t } = useTranslation()
  const connected = useStudioStore(state => state.mcpConnected)
  if (!open) return null
  return (
    <BaseModal onClose={onClose} labelledBy="agent-modal-title" className="w-[min(610px,100%)]!">
        <div className="grid size-[42px] place-items-center rounded-[10px] border border-accent/20 bg-accent/5 text-accent"><Radio size={21} /></div>
        <p className="mt-5 text-[13px] font-medium uppercase tracking-widest text-studio-muted">{t('localBridge')}</p>
        <h2 id="agent-modal-title" className="mt-2 text-2xl font-semibold">{t('mcpTitle')}</h2>
        <p className="mt-2.5 text-sm leading-[1.7] text-studio-muted">{t('mcpBody')} {t('mcpWizard')}</p>
        <div className="mt-[18px] flex items-center justify-between gap-3"><Badge variant={connected ? 'accent' : 'warning'} className="min-h-[31px]! px-2.5!" role="status">
          <span className={`size-[7px] rounded-full bg-current ${connected ? 'motion-safe:animate-agent-pulse' : ''}`} />{connected ? t('connected') : t('offline')}</Badge>
          <Button variant="secondary" onClick={reconnectMcpBridge}>{t('mcpReconnect')}</Button></div>
        <BridgeSettings />
        <AgentSetup />
        <Button variant="primary" className="mt-5 w-full" onClick={onClose}>{t('close')}</Button>
    </BaseModal>
  )
}
