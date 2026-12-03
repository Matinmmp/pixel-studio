import type { FlatPalette } from '../../../core/palette'
import type { Asset, Frame } from '../../../core/types'
import { canvasRgba } from './canvasBuffer'
import type { CanvasGhost } from './canvasBuffer'
import { canvasOrigin } from './canvasGeometry'
import type { CanvasView } from './canvasGeometry'
import { drawOverlays } from './canvasOverlays'
import type { CanvasOverlays } from './canvasOverlays'

export interface CanvasRenderOptions extends CanvasView, CanvasOverlays {
  asset: Asset
  frame: Frame
  previous?: Frame
  palette: FlatPalette
  ghost: CanvasGhost | null
  dpr: number
}

function prepare(canvas: HTMLCanvasElement, options: CanvasRenderOptions): CanvasRenderingContext2D | null {
  const width = Math.max(1, Math.round(options.width * options.dpr))
  const height = Math.max(1, Math.round(options.height * options.dpr))
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.setTransform(options.dpr, 0, 0, options.dpr, 0, 0)
    ctx.clearRect(0, 0, options.width, options.height)
    ctx.imageSmoothingEnabled = false
  }
  return ctx
}

/** No store access: callers provide indexed project data and disposable canvases. */
export function renderCanvas(canvas: HTMLCanvasElement, offscreen: HTMLCanvasElement, options: CanvasRenderOptions): void {
  const ctx = prepare(canvas, options)
  if (!ctx) return
  const { asset, frame, previous, palette, ghost, zoom } = options
  offscreen.width = asset.width; offscreen.height = asset.height
  const bufferCtx = offscreen.getContext('2d')
  if (!bufferCtx) return
  bufferCtx.imageSmoothingEnabled = false
  const image = bufferCtx.createImageData(asset.width, asset.height)
  new Uint32Array(image.data.buffer).set(canvasRgba(frame, asset.width, asset.height, palette, previous, ghost))
  bufferCtx.putImageData(image, 0, 0)
  const origin = canvasOrigin(options, asset)
  ctx.drawImage(offscreen, origin.x, origin.y, asset.width * zoom, asset.height * zoom)
}

export function renderCanvasOverlays(canvas: HTMLCanvasElement, options: CanvasRenderOptions, time = 0): void {
  const ctx = prepare(canvas, options)
  if (ctx) drawOverlays(ctx, options.asset, canvasOrigin(options, options.asset), options.zoom, options, time, options.dpr)
}
