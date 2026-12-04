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
    <div className="grid gap-2"><label className="flex min-h-6 items-center gap-2 text-sm font-medium" htmlFor="reference-image">{t('referenceImage')}</label>
      <label className="flex min-h-[55px] cursor-pointer items-center gap-3 rounded-md border border-dashed border-studio-border-strong bg-studio-bg px-3 py-2 text-sm text-studio-muted transition-colors hover:border-accent/50 hover:bg-accent/5">{previewUrl || preview ? <img className="size-[42px] rounded border border-studio-border-strong object-cover" src={previewUrl || preview || ''} alt={t('referenceAlt')} /> : <span className="grid size-[34px] place-items-center rounded-md bg-accent/5 text-accent"><ImagePlus size={18} /></span>}<span>{t('uploadReference')}</span><input className="sr-only" ref={input} id="reference-image" type="file" accept="image/*" onChange={handleFile} /></label>
      {(previewUrl || preview) && <><button type="button" className="min-h-[34px] justify-self-start rounded-md px-2.5 text-[13px] font-medium text-studio-muted transition-colors hover:bg-studio-hover hover:text-studio-text" onClick={clearReference}>{t('clearReference')}</button><p className="text-sm leading-relaxed text-studio-muted">{t('clearReferenceNote')}</p></>}
      {error && <span className="text-[13px] text-danger">{t('imageError')}</span>}
    </div>
  )
}
