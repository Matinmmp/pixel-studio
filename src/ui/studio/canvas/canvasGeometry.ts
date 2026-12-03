import type { Point, Region } from '../../../core/types'

export interface CanvasSize { width: number; height: number }
export interface CanvasView extends CanvasSize { zoom: number; pan: Point }

export function canvasOrigin(view: CanvasView, asset: CanvasSize): Point {
  return {
    x: Math.round((view.width - asset.width * view.zoom) / 2 + view.pan.x),
    y: Math.round((view.height - asset.height * view.zoom) / 2 + view.pan.y),
  }
}

/** Physical left/top coordinates deliberately ignore document direction. */
export function pixelAt(point: Point, view: CanvasView, asset: CanvasSize, clamp = false): Point | null {
  const origin = canvasOrigin(view, asset)
  const x = Math.floor((point.x - origin.x) / view.zoom)
  const y = Math.floor((point.y - origin.y) / view.zoom)
  if (clamp) return { x: Math.max(0, Math.min(asset.width - 1, x)), y: Math.max(0, Math.min(asset.height - 1, y)) }
  return x >= 0 && y >= 0 && x < asset.width && y < asset.height ? { x, y } : null
}

export function zoomAt(point: Point, view: CanvasView, asset: CanvasSize, zoom: number): Point {
  const origin = canvasOrigin(view, asset)
  return {
    x: point.x - view.width / 2 - ((point.x - origin.x) / view.zoom - asset.width / 2) * zoom,
    y: point.y - view.height / 2 - ((point.y - origin.y) / view.zoom - asset.height / 2) * zoom,
  }
}

export function dragRegion(from: Point, to: Point): Region {
  return { x: Math.min(from.x, to.x), y: Math.min(from.y, to.y), w: Math.abs(to.x - from.x) + 1, h: Math.abs(to.y - from.y) + 1 }
}
