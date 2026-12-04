import { useState } from 'react'
import { Check, Copy, Radio, Sparkles } from 'lucide-react'
import type { StyleContract } from '../../core/types'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { getMcpBridgeUrl } from '../../bridge/mcpClient'
import { HelpTooltip } from '../components/HelpTooltip'
import { outlineLabels, perspectiveLabels } from './contractLabels'

interface Props { contract: StyleContract; onChange: (contract: StyleContract) => void; hasReference: boolean }

export function AgentWizardPanel({ contract, onChange, hasReference }: Props) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState(false)
  const connected = useStudioStore(state => state.mcpConnected)
  async function copyPrompt() {
    const prompt = [
      `Help refine the current Pixel Studio wizard draft through your Pixel Studio MCP tools.`,
      `The browser bridge URL is ${getMcpBridgeUrl()}; the agent uses the stdio MCP server, not this socket directly.`,
      `Read get_wizard_draft first, then use update_wizard_draft for agreed style changes.`,
      `Reference image uploaded in this wizard: ${hasReference ? 'yes; inspect the current extracted palette ramps in the style contract' : 'no'}.`,
      `Preserve allocated palette indices. Edit colors in place and only append swatches or ramps.`,
      `Respect the locked tile size, perspective and outline below unless I explicitly ask to change them.`,
      `Keep silhouette, contrast, lighting, shading and pixel density consistent. Confirm the resulting contract.`,
      JSON.stringify({ name: useStudioStore.getState().wizardDraft.name, styleContract: contract }, null, 2),
    ].join('\n')
    try { await navigator.clipboard.writeText(prompt); setCopied(true); setError(false) }
    catch { setCopied(false); setError(true) }
  }
  return <section className="agent-wizard-panel" aria-labelledby="agent-setup-title">
    <div className="agent-intro"><div className="agent-icon"><Sparkles size={20} /></div>
      <div><h3 id="agent-setup-title">{t('agentSetup')}</h3><p>{t('agentSteps')}</p></div></div>
    <div className="agent-status-row" role="status"><span className={`status-pill ${connected ? 'online' : ''}`}>
      <Radio size={14} />MCP: {connected ? t('connected') : t('offline')}</span></div>
    <p className="muted tiny reference-draft-status" role="status"><strong>{t('referenceDraft')}: </strong>
      {t(hasReference ? 'referenceDraftReady' : 'referenceDraftEmpty')}</p>
    <dl className="agent-contract-strip" aria-label={t('lockedRules')}>
      <div><dt>{t('baseTileSize')}</dt><dd>{contract.baseTileSize}px</dd></div>
      <div><dt>{t('perspective')}</dt><dd>{t(perspectiveLabels[contract.perspective])}</dd></div>
      <div><dt>{t('outlineRule')}</dt><dd>{t(outlineLabels[contract.outlineRule])}</dd></div>
    </dl>
    <div className="field-group"><p className="prompt-language-note">{t('promptEnglishNote')}</p><label className="field-label" htmlFor="agent-notes">{t('promptNotes')}
      <HelpTooltip helpKey="promptNotesHelp" /></label><textarea id="agent-notes" rows={5} value={contract.promptNotes}
      onChange={event => { onChange({ ...contract, promptNotes: event.target.value }); setCopied(false) }}
      placeholder={t('promptNotesHelp')} dir="ltr" /></div>
    <button type="button" className="button button-secondary copy-prompt" onClick={() => void copyPrompt()}>
      {copied ? <Check size={15} /> : <Copy size={15} />}{copied ? t('copied') : t('copyPrompt')}</button>
    {error && <p role="status" className="field-error">{t('mcpCopyError')}</p>}
  </section>
}
