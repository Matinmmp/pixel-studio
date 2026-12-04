import { useState } from 'react'
import { useTranslation, type TranslationKey } from '../../i18n'
import { DEFAULT_MCP_BRIDGE_URL, getMcpBridgeUrl, setMcpBridgeUrl } from '../../bridge/mcpClient'

export function BridgeSettings() {
  const { t } = useTranslation()
  const [url, setUrl] = useState(getMcpBridgeUrl)
  const [message, setMessage] = useState<TranslationKey | null>(null)
  const [error, setError] = useState(false)
  function save(value: string) {
    try {
      setMcpBridgeUrl(value)
      setUrl(getMcpBridgeUrl()); setError(false); setMessage('bridgeSaved')
    } catch (failure) {
      setError(true)
      setMessage(failure instanceof TypeError ? 'bridgeUrlError' : 'bridgeStorageError')
    }
  }
  const urlError = message === 'bridgeUrlError' && <>
    {t('bridgeUrlErrorStart')} <code dir="ltr" className="inline-code">ws://</code> {t('bridgeUrlErrorMiddle')} <code dir="ltr" className="inline-code">wss://</code> {t('bridgeUrlErrorEnd')}
  </>
  return <div className="bridge-settings">
    <label className="field-group"><span className="field-label">{t('bridgeUrl')}</span>
      <input className="font-mono" dir="ltr" value={url} spellCheck={false} autoCapitalize="none"
        aria-invalid={error} aria-describedby="bridge-url-note bridge-url-status"
        onChange={event => { setUrl(event.target.value); setMessage(null); setError(false) }} /></label>
    <div className="bridge-actions">
      <button className="button button-secondary" onClick={() => save(url)}>{t('bridgeSave')}</button>
      <button className="button button-quiet" onClick={() => save(DEFAULT_MCP_BRIDGE_URL)}>{t('bridgeReset')}</button>
    </div>
    <p id="bridge-url-status" role="status" className={error ? 'field-error' : 'muted tiny'}>{urlError || (message ? t(message) : '')}</p>
    <p id="bridge-url-note" className="muted agent-config-hint">{t('bridgeHostedStart')} <code dir="ltr" className="inline-code">ws://127.0.0.1:43110</code> {t('bridgeHostedMiddle')} <code dir="ltr" className="inline-code">wss://</code> {t('bridgeHostedEnd')}</p>
  </div>
}
