import { useState } from 'react'
import { Copy } from 'lucide-react'
import { useTranslation, type TranslationKey } from '../../i18n'
import { MCP_BUILD_COMMAND, agentConfig, claudeMcpCommand, type McpAgent } from '../../bridge/mcpConfig'
import { Button, Input, Select } from '../primitives'

const agents: { id: McpAgent; label: string; hint: TranslationKey }[] = [
  { id: 'opencode', label: 'OpenCode', hint: 'mcpOpenCodeHint' },
  { id: 'claude', label: 'Claude Code / Desktop', hint: 'mcpClaudeHint' },
  { id: 'cursor', label: 'Cursor / Windsurf', hint: 'mcpCursorHint' },
  { id: 'generic', label: 'Generic MCP (stdio)', hint: 'mcpGenericHint' },
]

export function AgentSetup() {
  const { t } = useTranslation()
  const [repoPath, setRepoPath] = useState('')
  const [agent, setAgent] = useState<McpAgent>('opencode')
  const [shell, setShell] = useState<'posix' | 'powershell'>('posix')
  const [copied, setCopied] = useState('')
  const [error, setError] = useState(false)
  const config = agentConfig(repoPath, agent)
  const cli = claudeMcpCommand(repoPath, shell)
  async function copy(text: string, key: string) {
    try { await navigator.clipboard.writeText(text); setCopied(key); setError(false) }
    catch { setCopied(''); setError(true) }
  }
  return <div className="mt-4 grid gap-3">
    <ol className="m-0 list-decimal ps-[22px] text-sm leading-relaxed text-studio-muted"><li>{t('mcpInstallStep')}</li><li>{t('mcpConfigStep')}</li><li>{t('mcpConnectStep')}</li></ol>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-studio-border bg-studio-bg p-2.5" dir="ltr"><code className="font-mono text-[13px]">{MCP_BUILD_COMMAND}</code>
      <Button variant="secondary" onClick={() => void copy(MCP_BUILD_COMMAND, 'build')}>
        <Copy size={14} />{copied === 'build' ? t('copied') : t('mcpCopyBuild')}</Button></div>
    <label className="grid min-w-0 gap-2"><span className="flex min-h-6 items-center gap-2 text-sm font-medium">{t('mcpRepoPath')}</span><Input dir="ltr" value={repoPath}
      placeholder="<path-to-repo>" onChange={event => { setRepoPath(event.target.value); setCopied('') }} /></label>
    <div className="grid grid-cols-2 gap-1.5" role="tablist" aria-label={t('mcpClient')}>{agents.map(item =>
      <Button key={item.id} size="sm" variant="secondary" className={`min-h-[38px]! p-[7px]! font-normal! ${agent === item.id ? 'border-accent! bg-accent/5! text-studio-text!' : 'bg-studio-bg! text-studio-subtle!'}`} id={`mcp-tab-${item.id}`} role="tab" aria-selected={agent === item.id}
        aria-controls={`mcp-panel-${agent}`} onClick={() => { setAgent(item.id); setCopied(''); setError(false) }}>
        {item.label}</Button>)}</div>
    <div role="tabpanel" id={`mcp-panel-${agent}`} aria-labelledby={`mcp-tab-${agent}`} className="mt-0 grid min-w-0 gap-2.5">
      <p className="text-sm leading-relaxed text-studio-muted">{t(agents.find(item => item.id === agent)!.hint)}</p>
      <pre className="m-0 max-h-[220px] overflow-auto rounded-md border border-studio-border bg-studio-bg p-3 text-left font-mono text-[13px] leading-relaxed" dir="ltr"><code>{config}</code></pre>
      <Button variant="primary" className="justify-self-start" onClick={() => void copy(config, 'config')}>
        <Copy size={15} />{copied === 'config' ? t('copied') : t('mcpCopyConfig')}</Button>
      {agent === 'claude' && <>
        <label className="grid min-w-0 gap-2"><span className="flex min-h-6 items-center gap-2 text-sm font-medium">{t('mcpShell')}</span><Select value={shell}
          onChange={event => { setShell(event.target.value as typeof shell); setCopied('') }}>
          <option value="posix">Bash / zsh</option><option value="powershell">PowerShell</option></Select></label>
        <pre className="m-0 max-h-[220px] overflow-auto rounded-md border border-studio-border bg-studio-bg p-3 text-left font-mono text-[13px] leading-relaxed" dir="ltr"><code>{cli}</code></pre>
        <Button variant="secondary" className="justify-self-start" onClick={() => void copy(cli, 'cli')}>
          <Copy size={14} />{copied === 'cli' ? t('copied') : t('mcpCopyCli')}</Button>
      </>}
    </div>
    <p className="text-sm leading-relaxed text-studio-muted">{t('mcpMergeHintStart')} <code dir="ltr" className="font-mono text-[#d5e8b8]">43110</code> {t('mcpMergeHintEnd')}</p>
    <p role="status" aria-live="polite" className="text-sm leading-relaxed text-studio-muted">{error ? t('mcpCopyError') : copied ? t('copied') : ''}</p>
  </div>
}
