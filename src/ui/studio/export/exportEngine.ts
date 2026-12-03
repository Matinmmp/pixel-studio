import { strToU8, zipSync } from 'fflate'
import type { FlatPalette } from '../../../core/palette'
import type { Asset } from '../../../core/types'
import { canvasToPng, renderFrameCanvas, renderSheetCanvas, type PngResult } from './exportCanvas'
import { clipExportNames, createSheetLayout, safeExportName, type AnimationMeta, type ExportScale } from './exportLayout'

export interface SpriteSheetResult extends PngResult { metadata: AnimationMeta; json: Blob }
const jsonBlob = (metadata: AnimationMeta) => new Blob([JSON.stringify(metadata, null, 2)], { type: 'application/json' })

/** Defaults to the first clip; callers can explicitly select any active clip via clipId. */
export async function renderFrameToPngBytes(asset: Asset, frameIndex: number, flatPalette: FlatPalette,
  scale: ExportScale, clipId?: string): Promise<PngResult> {
  return canvasToPng(renderFrameCanvas(asset, frameIndex, flatPalette, scale, clipId))
}

async function spriteSheet(asset: Asset, palette: FlatPalette, scale: ExportScale, clipId?: string): Promise<SpriteSheetResult> {
  const metadata = createSheetLayout(asset, scale, clipId)
  const png = await canvasToPng(renderSheetCanvas(asset, palette, scale, clipId))
  return { ...png, metadata, json: jsonBlob(metadata) }
}

export function exportActiveClipSpriteSheet(asset: Asset, clipId: string, flatPalette: FlatPalette,
  scale: ExportScale): Promise<SpriteSheetResult> {
  return spriteSheet(asset, flatPalette, scale, clipId)
}

export function exportFullAssetSpriteSheet(asset: Asset, flatPalette: FlatPalette,
  scale: ExportScale): Promise<SpriteSheetResult> {
  return spriteSheet(asset, flatPalette, scale)
}

export async function exportAssetClipZip(asset: Asset, flatPalette: FlatPalette, scale: ExportScale): Promise<Blob> {
  const metadata = createSheetLayout(asset, scale)
  const names = clipExportNames(asset)
  const files: Record<string, Uint8Array> = Object.create(null)
  for (const [row, clip] of asset.clips.entries()) {
    const folder = `${safeExportName(asset.name)}/${names[row]}`
    for (const [index] of clip.frames.entries()) {
      const path = `${folder}/${names[row]}_${String(index).padStart(2, '0')}.png`
      const png = await renderFrameToPngBytes(asset, index, flatPalette, scale, clip.id)
      files[path] = png.bytes
      Object.assign(metadata.clips[row].frames[index], { file: path, x: 0, y: 0 })
    }
  }
  files['animation_meta.json'] = strToU8(JSON.stringify(metadata, null, 2))
  return new Blob([zipSync(files).slice().buffer], { type: 'application/zip' })
}
