import type { Point, Region } from '../../../core/types'
import type { StudioSymmetry } from '../../../store/studioUiState'
import type { CanvasSize } from './canvasGeometry'

export interface CanvasOverlays {
  showGrid: boolean
  symmetry: StudioSymmetry
  showPivot: boolean
  selectionBox: Region | null
}

export function drawOverlays(ctx: CanvasRenderingContext2D, asset: CanvasSize & { pivot: Point },
  origin: Point, zoom: number, options: CanvasOverlays, time: number, dpr: number): void {
  const width = asset.width * zoom; const height = asset.height * zoom
  const snap = (n: number) => (Math.floor(n * dpr) + 0.5) / dpr
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.moveTo(snap(origin.x + x1), snap(origin.y + y1))
    ctx.lineTo(snap(origin.x + x2), snap(origin.y + y2))
  }
  ctx.save()
  ctx.lineWidth = 1 / dpr
  if (options.showGrid && zoom >= 6) {
    ctx.beginPath(); ctx.strokeStyle = '#00000040'
    for (let x = 1; x < asset.width; x++) line(x * zoom, 0, x * zoom, height)
    for (let y = 1; y < asset.height; y++) line(0, y * zoom, width, y * zoom)
    ctx.stroke()
  }
  ctx.beginPath(); ctx.strokeStyle = '#7d8ba366'
  ctx.rect(snap(origin.x), snap(origin.y), Math.round(width * dpr) / dpr, Math.round(height * dpr) / dpr)
  ctx.stroke()
  if (options.symmetry !== 'none') {
    ctx.beginPath(); ctx.strokeStyle = '#b6f36acc'; ctx.setLineDash([5, 4])
    if (options.symmetry === 'y') line(0, height / 2, width, height / 2)
    else {
      const x = (options.symmetry === 'x-odd' ? Math.floor(asset.width / 2) + 0.5 : asset.width / 2) * zoom
      line(x, 0, x, height)
    }
    ctx.stroke(); ctx.setLineDash([])
  }
  if (options.showPivot) {
    const x = asset.pivot.x * zoom; const y = asset.pivot.y * zoom
    ctx.beginPath(); line(x - 7, y, x + 7, y); line(x, y - 7, x, y + 7)
    ctx.strokeStyle = '#080b11'; ctx.lineWidth = 3 / dpr; ctx.stroke()
    ctx.strokeStyle = '#ffd37a'; ctx.lineWidth = 1 / dpr; ctx.stroke()
  }
  const box = options.selectionBox
  if (box) {
    const x = snap(origin.x + box.x * zoom); const y = snap(origin.y + box.y * zoom)
    ctx.strokeStyle = '#080b11'; ctx.strokeRect(x, y, box.w * zoom, box.h * zoom)
    ctx.setLineDash([4, 4]); ctx.lineDashOffset = -time / 90
    ctx.strokeStyle = '#ffffff'; ctx.strokeRect(x, y, box.w * zoom, box.h * zoom)
  }
  ctx.restore()
}
