import { useState } from 'react'
import { Check, Copy, Radio, Sparkles } from 'lucide-react'
import type { PaletteRamp, StyleContract } from '../../core/types'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { ReferenceImageInput } from './ReferenceImageInput'
import { HelpTooltip } from '../components/HelpTooltip'

interface Props { contract: StyleContract; onRamps: (ramps: PaletteRamp[]) => void; onContractChange: (contract: StyleContract) => void; onPreview: (url: string) => void; previewUrl: string | null }

export function AgentWizardTab({ contract, onRamps, onContractChange, onPreview, previewUrl }: Props) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const mcpConnected = useStudioStore(state => state.mcpConnected)
  const notes = useStudioStore(state => state.wizardDraft.styleContract.promptNotes)
  const copyPrompt = async () => {
    const prompt = `Inspect the current Pixel Studio wizard draft via the local MCP bridge at ws://localhost:43110. Help refine its Style Contract for this game. Preserve allocated palette indices; edit existing colors in place and only append new swatches or ramps. Suggest actionable silhouette, contrast, lighting, shading and pixel-density rules in promptNotes. Apply changes through serializable Command Bus updates and confirm the resulting contract. Current draft name: ${useStudioStore.getState().wizardDraft.name}.`
    await navigator.clipboard.writeText(prompt)
    setCopied(true); window.setTimeout(() => setCopied(false), 1600)
  }
  return (
    <div className="agent-tab-content">
      <div className="agent-intro"><div className="agent-icon"><Sparkles size={20} /></div><div><h3>{t('agentReady')}</h3><p>{t('agentSteps')}</p></div></div>
      <div className="agent-status-row"><span className={`status-pill ${mcpConnected ? 'online' : ''}`}><Radio size={14} />MCP: {mcpConnected ? t('connected') : t('offline')}</span><span className="muted tiny">{t('mcpWizard')}</span></div>
      <ol className="setup-steps"><li>{t('setupStepOne')}</li><li>{t('setupStepTwo')}</li><li>{t('setupStepThree')}</li></ol>
      <ReferenceImageInput onExtract={onRamps} onPreview={onPreview} previewUrl={previewUrl} />
      <div className="field-group"><label className="field-label" htmlFor="agent-notes">{t('promptNotes')} <HelpTooltip helpKey="promptNotesHelp" /></label><textarea id="agent-notes" rows={5} value={notes} onChange={event => onContractChange({ ...contract, promptNotes: event.target.value })} placeholder={t('promptNotesHelp')} /></div>
      <button className="button button-secondary copy-prompt" onClick={() => void copyPrompt()}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? t('copied') : t('copyPrompt')}</button>
    </div>
  )
}
