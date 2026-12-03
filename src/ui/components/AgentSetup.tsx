import { useState } from 'react'
import { Copy } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { MCP_BUILD_COMMAND, openCodeConfig } from '../../bridge/mcpConfig'

export function AgentSetup() {
  const { t } = useTranslation()
  const [repoPath, setRepoPath] = useState('')
  const [version, setVersion] = useState<'v1' | 'v2'>('v1')
  const [copied, setCopied] = useState('')
  const [error, setError] = useState(false)
  const config = openCodeConfig(repoPath, version)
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
    <label className="field-group"><span className="field-label">{t('mcpConfigVersion')}</span><select value={version}
      onChange={event => { setVersion(event.target.value as 'v1' | 'v2'); setCopied('') }}>
      <option value="v1">{t('mcpLegacyConfig')}</option><option value="v2">OpenCode V2</option></select></label>
    <pre className="agent-config" dir="ltr"><code>{config}</code></pre>
    <button className="button button-primary" onClick={() => void copy(config, 'config')}>
      <Copy size={15} />{copied === 'config' ? t('copied') : t('mcpCopyConfig')}</button>
    <p className="muted agent-config-hint">{t('mcpMergeHint')}</p>
    <p role="status" aria-live="polite" className="agent-copy-status">{error ? t('mcpCopyError') : copied ? t('copied') : ''}</p>
  </div>
}
