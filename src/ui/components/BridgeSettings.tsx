import { useState } from 'react'
import { useTranslation, type TranslationKey } from '../../i18n'
import { DEFAULT_MCP_BRIDGE_URL, getMcpBridgeUrl, setMcpBridgeUrl } from '../../bridge/mcpClient'
import { Button, Input } from '../primitives'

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
    {t('bridgeUrlErrorStart')} <code dir="ltr" className="font-mono text-[#d5e8b8]">ws://</code> {t('bridgeUrlErrorMiddle')} <code dir="ltr" className="font-mono text-[#d5e8b8]">wss://</code> {t('bridgeUrlErrorEnd')}
  </>
  return <div className="mt-3.5 grid min-w-0 gap-2.5">
    <label className="grid min-w-0 gap-2"><span className="flex min-h-6 items-center gap-2 text-sm font-medium text-studio-text">{t('bridgeUrl')}</span>
      <Input className="font-mono" dir="ltr" value={url} spellCheck={false} autoCapitalize="none"
        aria-invalid={error} aria-describedby="bridge-url-note bridge-url-status"
        onChange={event => { setUrl(event.target.value); setMessage(null); setError(false) }} /></label>
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={() => save(url)}>{t('bridgeSave')}</Button>
      <Button variant="ghost" onClick={() => save(DEFAULT_MCP_BRIDGE_URL)}>{t('bridgeReset')}</Button>
    </div>
    <p id="bridge-url-status" role="status" className={`text-[13px] ${error ? 'text-danger' : 'text-studio-muted'}`}>{urlError || (message ? t(message) : '')}</p>
    <p id="bridge-url-note" className="text-sm leading-relaxed text-studio-muted">{t('bridgeHostedStart')} <code dir="ltr" className="font-mono text-[#d5e8b8]">ws://127.0.0.1:43110</code> {t('bridgeHostedMiddle')} <code dir="ltr" className="font-mono text-[#d5e8b8]">wss://</code> {t('bridgeHostedEnd')}</p>
  </div>
}
