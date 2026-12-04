import { useEffect, useMemo, useRef } from 'react'
import { Archive } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { canvasContext, renderFrameCanvas, renderSheetCanvas } from './exportCanvas'
import type { ExportRequest } from './exportDownload'

export function ExportPreview({ asset, clipId, frameIndex, palette, scale, format, zoom }: ExportRequest & { zoom: 'fit' | 1 | 2 | 4 }) {
  const { t } = useTranslation()
  const canvas = useRef<HTMLCanvasElement>(null)
  const result = useMemo(() => {
    if (format === 'project' || !asset || !clipId) return null
    try {
      return { source: format === 'frame' || format === 'zip'
        ? renderFrameCanvas(asset, frameIndex, palette, scale, clipId)
        : renderSheetCanvas(asset, palette, scale, format === 'clip' ? clipId : undefined) }
    } catch { return { source: null } }
  }, [asset, clipId, frameIndex, palette, scale, format])
  const source = result?.source
  const canvasStyle = source && zoom !== 'fit' ? { width: source.width * zoom, height: source.height * zoom } : undefined
  useEffect(() => {
    const target = canvas.current
    if (!target || !source) return
    target.width = source.width; target.height = source.height
    canvasContext(target).drawImage(source, 0, 0)
  }, [source])
  return <figure className="export-preview">
    <div className="export-preview-stage" dir="ltr">
      {source ? <canvas ref={canvas} style={canvasStyle} role="img" aria-label={t('exportPreview')} />
        : <div className="export-preview-empty"><Archive size={32} /><span>{t(format === 'project' ? 'projectBackupHint' : 'exportPreviewError')}</span></div>}
    </div>
    <figcaption>{t('exportPreview')}{source && <span dir="ltr">{source.width} × {source.height} px · {scale}x</span>}</figcaption>
  </figure>
}
