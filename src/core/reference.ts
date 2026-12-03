import { serializeRegionToAscii } from './ascii'
import { nearestPaletteIndex } from './palette'
import type { FlatPalette, RgbaColor } from './palette'
import { assertDimensions, assertRgba } from './types'

/** Volatile reference preprocessing; no image objects or encoded images enter state. */
export function mapRgbaToPalette(rgba: Uint8ClampedArray, srcW: number, srcH: number, targetW: number, targetH: number,
  flatPalette: FlatPalette): { pixels: Uint8Array; asciiDraft: string } {
  assertRgba(rgba, srcW, srcH)
  assertDimensions(targetW, targetH)
  if (!flatPalette.colors.slice(1).some(color => color !== null)) throw new Error('Reference mapping requires at least one palette color')
  const pixels = new Uint8Array(targetW * targetH)
  const cache = new Map<string, number>()
  for (let y = 0; y < targetH; y++) for (let x = 0; x < targetW; x++) {
    const sx = Math.min(srcW - 1, Math.floor((x + 0.5) * srcW / targetW))
    const sy = Math.min(srcH - 1, Math.floor((y + 0.5) * srcH / targetH))
    const offset = (sy * srcW + sx) * 4
    const color: RgbaColor = [rgba[offset], rgba[offset + 1], rgba[offset + 2], rgba[offset + 3]]
    const key = color.join(',')
    let index = cache.get(key)
    if (index === undefined) { index = nearestPaletteIndex(color, flatPalette); cache.set(key, index) }
    pixels[y * targetW + x] = index
  }
  return { pixels, asciiDraft: serializeRegionToAscii(pixels, targetW, targetH) }
}
