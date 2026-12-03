import type { FlatPalette, RgbaColor } from '../../../core/palette'
import type { Frame, Pixel } from '../../../core/types'

export interface CanvasGhost { layerId: string; pixels: Pixel[] }

// ImageData uses native byte order; pack words correctly on either endianness.
const littleEndian = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1
const shifts = littleEndian ? [0, 8, 16, 24] : [24, 16, 8, 0]
const pack = (rgba: RgbaColor) => rgba.reduce((word, channel, i) => word | channel << shifts[i], 0) >>> 0
const channel = (word: number, index: number) => (word >>> shifts[index]) & 255

function blend(below: number, above: number, opacity = 1): number {
  const alpha = channel(above, 3) / 255 * opacity
  if (!alpha) return below
  if (alpha === 1) return above
  const lowerAlpha = channel(below, 3) / 255 * (1 - alpha)
  const combined = alpha + lowerAlpha
  const rgb = [0, 1, 2].map(i => Math.round((channel(above, i) * alpha + channel(below, i) * lowerAlpha) / combined))
  return pack([rgb[0], rgb[1], rgb[2], Math.round(combined * 255)])
}

/** Derived render buffers only: project Uint8Array layers are never written. */
export function frameRgba(frame: Frame, width: number, height: number, palette: FlatPalette, ghost?: CanvasGhost | null): Uint32Array {
  const result = new Uint32Array(width * height)
  const colors = palette.rgba.map(pack)
  const overrides = new Map(ghost?.pixels.map(p => [p.y * width + p.x, p.colorIndex]))
  for (const layer of frame.layers) {
    if (!layer.visible || layer.opacity === 0) continue
    const preview = ghost?.layerId === layer.id
    for (let i = 0; i < result.length; i++) {
      const index = preview && overrides.has(i) ? overrides.get(i)! : layer.pixels[i]
      if (index) result[i] = blend(result[i], colors[index], layer.opacity)
    }
  }
  return result
}

export function canvasRgba(frame: Frame, width: number, height: number, palette: FlatPalette,
  previous?: Frame, ghost?: CanvasGhost | null): Uint32Array {
  const result = new Uint32Array(width * height)
  const dark = pack([23, 29, 39, 255]); const light = pack([31, 39, 51, 255])
  const checkerSize = Math.max(1, Math.floor(Math.min(width, height) / 8))
  const onion = previous ? frameRgba(previous, width, height, palette) : null
  const current = frameRgba(frame, width, height, palette, ghost)
  for (let i = 0; i < result.length; i++) {
    const x = i % width; const y = Math.floor(i / width)
    let word = (Math.floor(x / checkerSize) + Math.floor(y / checkerSize)) % 2 ? light : dark
    if (onion) word = blend(word, onion[i], 0.25)
    result[i] = blend(word, current[i])
  }
  return result
}
