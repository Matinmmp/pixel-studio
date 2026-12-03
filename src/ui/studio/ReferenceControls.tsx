import { useRef, useState } from 'react'
import { Eye, EyeOff, ImagePlus, X } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { HelpTooltip } from '../components/HelpTooltip'

export function ReferenceControls() {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const s = useStudioStore()
  const upload = async (file?: File) => {
    if (!file) return
    const assetId = s.activeAssetId
    const projectId = s.project?.id
    const url = URL.createObjectURL(file)
    setError(false); setLoading(true)
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      const canvas = document.createElement('canvas')
      const scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight))
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas unavailable')
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      const current = useStudioStore.getState()
      if (current.activeAssetId !== assetId || current.project?.id !== projectId) { URL.revokeObjectURL(url); return }
      current.setReferenceFromImage(context.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, url)
    } catch {
      URL.revokeObjectURL(url); setError(true)
    } finally {
      setLoading(false)
    }
  }
  const overlay = s.referenceOverlay
  return <div className="toolbar-group reference-controls">
    <input ref={input} type="file" accept="image/*" className="sr-only" aria-label={t('uploadReference')}
      onChange={event => { void upload(event.target.files?.[0]); event.target.value = '' }} />
    <button className="studio-icon" aria-label={t('uploadReference')} title={t('reference')} disabled={!s.activeAssetId || loading} onClick={() => input.current?.click()}><ImagePlus size={18} /></button>
    <HelpTooltip helpKey="helpReference" />
    {overlay && <>
      <input type="range" min="0" max="1" step="0.05" aria-label={t('referenceOpacity')} value={overlay.opacity} onChange={e => s.updateReferenceOverlay({ opacity: Number(e.target.value) })} />
      <button className="studio-icon" aria-label={t('referenceVisibility')} aria-pressed={overlay.visible} onClick={() => s.updateReferenceOverlay({ visible: !overlay.visible })}>{overlay.visible ? <Eye size={16} /> : <EyeOff size={16} />}</button>
      <button className="studio-icon" aria-label={t('removeReference')} onClick={s.clearReference}><X size={16} /></button>
    </>}
    {error && <span className="reference-error" role="alert">{t('referenceReadError')}</span>}
  </div>
}
