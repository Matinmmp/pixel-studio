import { useState } from 'react'
import { Copy } from 'lucide-react'
import { useTranslation, type TranslationKey } from '../../i18n'
import { MCP_BUILD_COMMAND, agentConfig, claudeMcpCommand, type McpAgent } from '../../bridge/mcpConfig'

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
  return <div className="agent-setup">
    <ol className="agent-steps"><li>{t('mcpInstallStep')}</li><li>{t('mcpConfigStep')}</li><li>{t('mcpConnectStep')}</li></ol>
    <div className="agent-copy-row" dir="ltr"><code>{MCP_BUILD_COMMAND}</code>
      <button className="button button-secondary" onClick={() => void copy(MCP_BUILD_COMMAND, 'build')}>
        <Copy size={14} />{copied === 'build' ? t('copied') : t('mcpCopyBuild')}</button></div>
    <label className="field-group"><span className="field-label">{t('mcpRepoPath')}</span><input dir="ltr" value={repoPath}
      placeholder="<path-to-repo>" onChange={event => { setRepoPath(event.target.value); setCopied('') }} /></label>
    <div className="agent-config-tabs" role="tablist" aria-label={t('mcpClient')}>{agents.map(item =>
      <button key={item.id} type="button" id={`mcp-tab-${item.id}`} role="tab" aria-selected={agent === item.id}
        aria-controls={`mcp-panel-${agent}`} onClick={() => { setAgent(item.id); setCopied(''); setError(false) }}>
        {item.label}</button>)}</div>
    <div role="tabpanel" id={`mcp-panel-${agent}`} aria-labelledby={`mcp-tab-${agent}`} className="agent-config-panel">
      <p className="muted agent-config-hint">{t(agents.find(item => item.id === agent)!.hint)}</p>
      <pre className="agent-config font-mono" dir="ltr"><code>{config}</code></pre>
      <button className="button button-primary" onClick={() => void copy(config, 'config')}>
        <Copy size={15} />{copied === 'config' ? t('copied') : t('mcpCopyConfig')}</button>
      {agent === 'claude' && <>
        <label className="field-group"><span className="field-label">{t('mcpShell')}</span><select value={shell}
          onChange={event => { setShell(event.target.value as typeof shell); setCopied('') }}>
          <option value="posix">Bash / zsh</option><option value="powershell">PowerShell</option></select></label>
        <pre className="agent-config font-mono" dir="ltr"><code>{cli}</code></pre>
        <button className="button button-secondary" onClick={() => void copy(cli, 'cli')}>
          <Copy size={14} />{copied === 'cli' ? t('copied') : t('mcpCopyCli')}</button>
      </>}
    </div>
    <p className="muted agent-config-hint">{t('mcpMergeHintStart')} <code dir="ltr" className="inline-code">43110</code> {t('mcpMergeHintEnd')}</p>
    <p role="status" aria-live="polite" className="agent-copy-status">{error ? t('mcpCopyError') : copied ? t('copied') : ''}</p>
  </div>
}
