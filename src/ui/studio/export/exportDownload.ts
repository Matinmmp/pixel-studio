import type { FlatPalette } from '../../../core/palette'
import type { Asset, Project } from '../../../core/types'
import { exportActiveClipSpriteSheet, exportAssetClipZip, exportFullAssetSpriteSheet, renderFrameToPngBytes } from './exportEngine'
import { safeExportName, type ExportScale } from './exportLayout'
import { serializeProjectToPxproj } from './projectArchive'

export const EXPORT_FORMATS = ['frame', 'clip', 'sheet', 'zip', 'project'] as const
export type ExportFormat = typeof EXPORT_FORMATS[number]
export interface ExportRequest {
  project: Project; asset?: Asset; clipId: string | null; frameIndex: number
  palette: FlatPalette; scale: ExportScale; format: ExportFormat
}

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url; link.download = filename
  document.body.append(link); link.click(); link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function downloadExport(request: ExportRequest): Promise<void> {
  const { project, asset, palette, scale, format, clipId, frameIndex } = request
  if (format === 'project') {
    download(serializeProjectToPxproj(project), `${safeExportName(project.name)}.pxproj`)
    return
  }
  if (!asset || !clipId) throw new Error('No active asset')
  const name = safeExportName(asset.name)
  if (format === 'frame') {
    const png = await renderFrameToPngBytes(asset, frameIndex, palette, scale, clipId)
    download(png.blob, `${name}_${String(frameIndex).padStart(2, '0')}@${scale}x.png`)
  } else if (format === 'zip') {
    download(await exportAssetClipZip(asset, palette, scale), `${name}@${scale}x.zip`)
  } else {
    const sheet = await (format === 'clip' ? exportActiveClipSpriteSheet(asset, clipId, palette, scale)
      : exportFullAssetSpriteSheet(asset, palette, scale))
    const clip = asset.clips.find(item => item.id === clipId)!
    download(sheet.blob, `${name}${format === 'clip' ? `_${safeExportName(clip.name)}` : ''}@${scale}x.png`)
    download(sheet.json, 'animation_meta.json')
  }
}
