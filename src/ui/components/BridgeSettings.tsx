import { useActionState, useState } from 'react'
import { useTranslation, type TranslationKey } from '../../i18n'
import { DEFAULT_MCP_BRIDGE_URL, getMcpBridgeUrl, setMcpBridgeUrl } from '../../bridge/mcpClient'
import { Button, Input } from '../primitives'
import { SubmitButton } from '../primitives/SubmitButton'

interface Feedback { message: TranslationKey | null; error: boolean }
const initialFeedback: Feedback = { message: null, error: false }

export function BridgeSettings() {
  const { t } = useTranslation()
  const [url, setUrl] = useState(getMcpBridgeUrl)
  const [feedback, formAction, pending] = useActionState<Feedback, FormData>((_previous, data) => {
    const reset = data.get('intent') === 'reset'
    try {
      setMcpBridgeUrl(reset ? DEFAULT_MCP_BRIDGE_URL : String(data.get('bridgeUrl') ?? ''))
      setUrl(getMcpBridgeUrl())
      return { message: 'bridgeSaved', error: false }
    } catch (failure) {
      return { message: failure instanceof TypeError ? 'bridgeUrlError' : 'bridgeStorageError', error: true }
    }
  }, initialFeedback)
  const urlError = feedback.message === 'bridgeUrlError' && <>
    {t('bridgeUrlErrorStart')} <code dir="ltr" className="font-mono text-[#d5e8b8]">ws://</code> {t('bridgeUrlErrorMiddle')} <code dir="ltr" className="font-mono text-[#d5e8b8]">wss://</code> {t('bridgeUrlErrorEnd')}
  </>
  return <form action={formAction} noValidate className="mt-3.5 grid min-w-0 gap-2.5">
    <label className="grid min-w-0 gap-2"><span className="flex min-h-6 items-center gap-2 text-sm font-medium text-studio-text">{t('bridgeUrl')}</span>
      <Input name="bridgeUrl" className="font-mono" dir="ltr" value={url} spellCheck={false} autoCapitalize="none"
        aria-invalid={feedback.error} aria-describedby="bridge-url-note bridge-url-status"
        onChange={event => setUrl(event.target.value)} /></label>
    <div className="flex flex-wrap gap-2">
      <SubmitButton name="intent" value="save" variant="secondary" disabled={pending}>{t('bridgeSave')}</SubmitButton>
      <Button type="submit" name="intent" value="reset" variant="ghost" disabled={pending}>{t('bridgeReset')}</Button>
    </div>
    <p id="bridge-url-status" role="status" className={`text-[13px] ${feedback.error ? 'text-danger' : 'text-studio-muted'}`}>{urlError || (feedback.message ? t(feedback.message) : '')}</p>
    <p id="bridge-url-note" className="text-sm leading-relaxed text-studio-muted">{t('bridgeHostedStart')} <code dir="ltr" className="font-mono text-[#d5e8b8]">ws://127.0.0.1:43110</code> {t('bridgeHostedMiddle')} <code dir="ltr" className="font-mono text-[#d5e8b8]">wss://</code> {t('bridgeHostedEnd')}</p>
  </form>
}
