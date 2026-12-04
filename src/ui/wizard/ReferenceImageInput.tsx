import { useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus } from 'lucide-react'
import { extractRampsFromRgba } from '../../core/palette'
import type { PaletteRamp } from '../../core/types'
import { useTranslation } from '../../i18n'

interface Props { onExtract: (ramps: PaletteRamp[]) => void; onPreview?: (url: string | null) => void; previewUrl?: string | null }

export function ReferenceImageInput({ onExtract, onPreview, previewUrl }: Props) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState(false)
  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    onPreview?.(url)
    setPreview(previous => { if (previous) URL.revokeObjectURL(previous); return url })
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth; canvas.height = image.naturalHeight
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (!context) { setError(true); return }
      context.drawImage(image, 0, 0)
      try {
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
        const ramps = extractRampsFromRgba(imageData.data, canvas.width, canvas.height, 64)
        if (!ramps.length) { setError(true); return }
        setError(false); onExtract(ramps)
      } catch { setError(true) }
    }
    image.onerror = () => setError(true)
    image.src = url
  }
  const clearReference = () => {
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null); setError(false); onPreview?.(null)
    if (input.current) input.current.value = ''
  }
  return (
    <div className="reference-upload"><label className="field-label" htmlFor="reference-image">{t('referenceImage')}</label>
      <label className="upload-control" htmlFor="reference-image">{previewUrl || preview ? <img src={previewUrl || preview || ''} alt={t('referenceAlt')} /> : <span className="upload-icon"><ImagePlus size={18} /></span>}<span>{t('uploadReference')}</span><input ref={input} id="reference-image" type="file" accept="image/*" onChange={handleFile} /></label>
      {(previewUrl || preview) && <><button type="button" className="button button-quiet clear-reference" onClick={clearReference}>{t('clearReference')}</button><p className="reference-clear-note">{t('clearReferenceNote')}</p></>}
      {error && <span className="field-error">{t('imageError')}</span>}
    </div>
  )
}
