import type { Command } from '../../../core/command-bus'
import { drawCircle, drawLine, drawRect, setPixels } from '../../../core/dsl'
import type { Frame, Pixel, Point, SymmetryConfig } from '../../../core/types'
import type { StudioSymmetry } from '../../../store/studioUiState'
import { dragRegion } from './canvasGeometry'

export type DragTool = 'pencil' | 'eraser' | 'line' | 'rect' | 'circle'
export type DrawCommand = Command<'SET_PIXELS' | 'DRAW_LINE' | 'DRAW_RECT' | 'DRAW_CIRCLE'>
export interface DrawDrag {
  id: string
  tool: DragTool
  target: { assetId: string; clipId: string; frameIndex: number; layerId: string }
  from: Point
  to: Point
  colorIndex: number
  symmetry?: SymmetryConfig
  pixels: Map<number, Pixel>
}

export function symmetryConfig(mode: StudioSymmetry): SymmetryConfig | undefined {
  if (mode === 'none') return undefined
  return { axis: mode === 'y' ? 'y' : 'x', centerMode: mode === 'x-odd' ? 'odd' : 'even' }
}

export function appendStroke(drag: DrawDrag, to: Point, width: number, height: number): void {
  const mask = drawLine(new Uint8Array(width * height), width, height, drag.to, to, 1)
  for (let i = 0; i < mask.length; i++) if (mask[i]) {
    drag.pixels.set(i, { x: i % width, y: Math.floor(i / width), colorIndex: drag.colorIndex })
  }
  drag.to = to
}

export function dragCommand(drag: DrawDrag): DrawCommand {
  const base = { id: drag.id, actor: 'human' as const, ...drag.target }
  const paint = { colorIndex: drag.colorIndex, ...(drag.symmetry ? { symmetry: drag.symmetry } : {}) }
  if (drag.tool === 'pencil' || drag.tool === 'eraser') return {
    ...base, type: 'SET_PIXELS', payload: { pixels: [...drag.pixels.values()], ...(drag.symmetry ? { symmetry: drag.symmetry } : {}) },
  }
  if (drag.tool === 'line') return { ...base, type: 'DRAW_LINE', payload: { from: drag.from, to: drag.to, ...paint } }
  if (drag.tool === 'rect') return { ...base, type: 'DRAW_RECT', payload: { region: dragRegion(drag.from, drag.to), ...paint } }
  return { ...base, type: 'DRAW_CIRCLE', payload: {
    center: drag.from, radius: Math.round(Math.hypot(drag.to.x - drag.from.x, drag.to.y - drag.from.y)), ...paint,
  } }
}

/** Rasterize a coverage mask with the exact same DSL used by the command bus. */
export function commandGhost(command: DrawCommand, width: number, height: number): Pixel[] {
  const empty = new Uint8Array(width * height)
  let mask: Uint8Array
  let colorIndex: number
  switch (command.type) {
    case 'SET_PIXELS': {
      const { pixels, symmetry } = command.payload
      mask = setPixels(empty, width, height, pixels.map(pixel => ({ ...pixel, colorIndex: 1 })), symmetry)
      colorIndex = pixels[0]?.colorIndex ?? 0
      break
    }
    case 'DRAW_LINE': {
      const p = command.payload
      mask = drawLine(empty, width, height, p.from, p.to, 1, p.symmetry); colorIndex = p.colorIndex
      break
    }
    case 'DRAW_RECT': {
      const p = command.payload
      mask = drawRect(empty, width, height, p.region, 1, p.filled, p.symmetry); colorIndex = p.colorIndex
      break
    }
    case 'DRAW_CIRCLE': {
      const p = command.payload
      mask = drawCircle(empty, width, height, p.center, p.radius, 1, p.filled, p.symmetry); colorIndex = p.colorIndex
      break
    }
  }
  return Array.from(mask, (value, i) => value ? { x: i % width, y: Math.floor(i / width), colorIndex } : null)
    .filter((pixel): pixel is Pixel => pixel !== null)
}

export function sampleFrame(frame: Frame, width: number, point: Point): number {
  for (const layer of [...frame.layers].reverse()) {
    const index = layer.pixels[point.y * width + point.x]
    if (layer.visible && layer.opacity > 0 && index) return index
  }
  return 0
}
