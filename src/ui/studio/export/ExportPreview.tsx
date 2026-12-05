import { useEffect, useRef } from 'react'
import { Archive } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { canvasContext, renderFrameCanvas, renderSheetCanvas } from './exportCanvas'
import type { ExportRequest } from './exportDownload'
import { createSheetLayout } from './exportLayout'

export function ExportPreview({ asset, clipId, frameIndex, palette, scale, format, zoom }: ExportRequest & { zoom: 'fit' | 1 | 2 | 4 }) {
  const { t } = useTranslation()
  const canvas = useRef<HTMLCanvasElement>(null)
  const size = !asset || !clipId || format === 'project' ? null
    : format === 'frame' || format === 'zip'
      ? { width: asset.width * scale, height: asset.height * scale }
      : createSheetLayout(asset, scale, format === 'clip' ? clipId : undefined)
  const previewSize = size && { width: 'sheetWidth' in size ? size.sheetWidth : size.width,
    height: 'sheetHeight' in size ? size.sheetHeight : size.height }
  const canvasStyle = previewSize && zoom !== 'fit'
    ? { width: previewSize.width * zoom, height: previewSize.height * zoom } : undefined
  useEffect(() => {
    const target = canvas.current
    if (!target || !asset || !clipId || format === 'project') return
    try {
      const source = format === 'frame' || format === 'zip'
        ? renderFrameCanvas(asset, frameIndex, palette, scale, clipId)
        : renderSheetCanvas(asset, palette, scale, format === 'clip' ? clipId : undefined)
      target.width = source.width; target.height = source.height
      canvasContext(target).drawImage(source, 0, 0)
    } catch { target.width = 1; target.height = 1 }
  }, [asset, clipId, frameIndex, palette, scale, format])
  return <figure className="m-0 min-w-0">
    <div className="flex max-h-60 min-h-[200px] items-start justify-start overflow-auto rounded-lg border border-studio-border p-3 bg-[repeating-conic-gradient(#191f2a_0%_25%,#131923_0%_50%)] bg-size-[16px_16px] [@media(max-height:760px)]:max-h-[200px]" dir="ltr">
      {previewSize ? <canvas ref={canvas} width={previewSize.width} height={previewSize.height} className={`m-auto block shrink-0 object-contain pixelated ${zoom === 'fit' ? 'max-h-[214px] max-w-full [@media(max-height:760px)]:max-h-[174px]' : 'max-h-none max-w-none'}`} style={canvasStyle} role="img" aria-label={t('exportPreview')} />
        : <div className="grid max-w-[280px] justify-items-center gap-3.5 text-center text-sm leading-[1.7] text-studio-muted"><Archive size={32} /><span>{t(format === 'project' ? 'projectBackupHint' : 'exportPreviewError')}</span></div>}
    </div>
    <figcaption className="mt-2 flex flex-wrap justify-between gap-1.5 text-[13px] text-studio-subtle">{t('exportPreview')}{previewSize && <span dir="ltr">{previewSize.width} × {previewSize.height} px · {scale}x</span>}</figcaption>
  </figure>
}
