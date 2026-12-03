import { compositeFrame } from '../../../core/dsl'
import type { FlatPalette } from '../../../core/palette'
import type { Asset, Frame } from '../../../core/types'
import { frameRgba } from '../canvas/canvasBuffer'
import { assertExportScale, createSheetLayout, type ExportScale } from './exportLayout'

export interface PngResult { bytes: Uint8Array<ArrayBuffer>; blob: Blob; width: number; height: number }

export function exportCanvas(width: number, height: number): HTMLCanvasElement {
  if (width < 1 || height < 1 || width > 16384 || height > 16384 || width * height > 67108864) {
    throw new RangeError('Export exceeds canvas capacity')
  }
  const canvas = document.createElement('canvas')
  canvas.width = width; canvas.height = height
  canvasContext(canvas)
  return canvas
}

export function canvasContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas rendering unavailable')
  context.imageSmoothingEnabled = false
  return context
}

function drawFrame(target: HTMLCanvasElement, frame: Frame, asset: Asset, palette: FlatPalette,
  scale: ExportScale, x = 0, y = 0): void {
  const { width, height } = asset
  const indices = compositeFrame(frame, width, height)
  const source = exportCanvas(width, height)
  const context = canvasContext(source)
  const image = context.createImageData(width, height)
  const blended = frame.layers.some(layer => layer.visible && layer.opacity > 0 && layer.opacity < 1)
    || palette.rgba.some(color => color[3] > 0 && color[3] < 255)
  if (blended) image.data.set(new Uint8ClampedArray(frameRgba(frame, width, height, palette).buffer))
  else indices.forEach((index, pixel) => image.data.set(palette.rgba[index], pixel * 4))
  context.putImageData(image, 0, 0)
  canvasContext(target).drawImage(source, x, y, width * scale, height * scale)
}

export function renderFrameCanvas(asset: Asset, frameIndex: number, palette: FlatPalette, scale: ExportScale,
  clipId = asset.clips[0]?.id): HTMLCanvasElement {
  assertExportScale(scale)
  const frame = asset.clips.find(clip => clip.id === clipId)?.frames[frameIndex]
  if (!frame) throw new RangeError('Unknown export frame')
  const canvas = exportCanvas(asset.width * scale, asset.height * scale)
  drawFrame(canvas, frame, asset, palette, scale)
  return canvas
}

export function renderSheetCanvas(asset: Asset, palette: FlatPalette, scale: ExportScale, clipId?: string): HTMLCanvasElement {
  const layout = createSheetLayout(asset, scale, clipId)
  const canvas = exportCanvas(layout.sheetWidth, layout.sheetHeight)
  for (const clip of layout.clips) {
    const source = asset.clips.find(item => item.id === clip.id)!
    clip.frames.forEach(frame => drawFrame(canvas, source.frames[frame.index], asset, palette, scale, frame.x, frame.y))
  }
  return canvas
}

/** PNG encoding is called only by explicit downloads, never by persistence or previews. */
export async function canvasToPng(canvas: HTMLCanvasElement): Promise<PngResult> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(result => result ? resolve(result) : reject(new Error('PNG encoding failed')), 'image/png')
  })
  return { bytes: new Uint8Array(await blob.arrayBuffer()), blob, width: canvas.width, height: canvas.height }
}
