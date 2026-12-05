/* // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
import { useState } from 'react'
import { Check, Copy, Radio, Sparkles } from 'lucide-react'
import type { StyleContract } from '../../core/types'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { getMcpBridgeUrl } from '../../bridge/mcpClient'
import { HelpTooltip } from '../components/HelpTooltip'
import { outlineLabels, perspectiveLabels } from './contractLabels'
import { Button } from '../primitives'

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
  return <section className="px-0.5 py-1" aria-labelledby="agent-setup-title">
    <div className="flex items-start gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-lg border border-[#a592ff]/20 bg-[#a592ff]/5 text-[#c0afff]"><Sparkles size={20} /></div>
      <div><h3 id="agent-setup-title" className="mt-px text-base font-semibold">{t('agentSetup')}</h3><p className="mt-1.5 max-w-[550px] text-sm leading-relaxed text-studio-muted">{t('agentSteps')}</p></div></div>
    <div className="mt-[17px] flex flex-wrap items-center gap-2.5" role="status"><span className={`inline-flex min-h-[31px] items-center gap-1.5 rounded-full border px-2.5 text-[13px] font-medium ${connected ? 'border-accent/25 bg-accent/5 text-accent' : 'border-studio-border bg-studio-elevated text-studio-muted'}`}>
      <Radio size={14} />MCP: {connected ? t('connected') : t('offline')}</span></div>
    <p className="mt-3 text-[13px] text-studio-muted" role="status"><strong>{t('referenceDraft')}: </strong>
      {t(hasReference ? 'referenceDraftReady' : 'referenceDraftEmpty')}</p>
    <dl className="my-4 flex flex-wrap gap-x-5 gap-y-3 rounded-md border border-studio-border bg-studio-bg px-3 py-2.5" aria-label={t('lockedRules')}>
      <div><dt className="text-sm text-studio-muted">{t('baseTileSize')}</dt><dd className="mt-0.5 text-[13px]">{contract.baseTileSize}px</dd></div>
      <div><dt className="text-sm text-studio-muted">{t('perspective')}</dt><dd className="mt-0.5 text-[13px]">{t(perspectiveLabels[contract.perspective])}</dd></div>
      <div><dt className="text-sm text-studio-muted">{t('outlineRule')}</dt><dd className="mt-0.5 text-[13px]">{t(outlineLabels[contract.outlineRule])}</dd></div>
    </dl>
    <div className="grid gap-2"><p className="text-sm leading-relaxed text-studio-muted">{t('promptEnglishNote')}</p><label className="flex min-h-6 items-center gap-2 text-sm font-medium" htmlFor="agent-notes">{t('promptNotes')}
      <HelpTooltip helpKey="promptNotesHelp" /></label><textarea className="min-h-28 w-full resize-y rounded-md border border-studio-border bg-studio-surface px-3 py-2.5 text-[13px] text-studio-text placeholder:text-studio-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60" id="agent-notes" rows={5} value={contract.promptNotes}
      onChange={event => { onChange({ ...contract, promptNotes: event.target.value }); setCopied(false) }}
      placeholder={t('promptNotesHelp')} dir="ltr" /></div>
    <Button type="button" variant="secondary" className="mt-3 text-[13px]" onClick={() => void copyPrompt()}>
      {copied ? <Check size={15} /> : <Copy size={15} />}{copied ? t('copied') : t('copyPrompt')}</Button>
    {error && <p role="status" className="text-[13px] text-danger">{t('mcpCopyError')}</p>}
  </section>
}
*/
