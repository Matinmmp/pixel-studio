import { assertBuffer, assertRegion } from './types'
import type { Region } from './types'

export const ASCII_TOKENS = '123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

/** Absolute coordinates, including for clipped ROIs. Pages preserve all 255 indices. */
export function serializeRegionToAscii(pixels: Uint8Array, width: number, height: number, roi?: Region): string {
  assertBuffer(pixels, width, height)
  const region = roi ?? { x: 0, y: 0, w: width, h: height }
  assertRegion(region)
  const x0 = Math.max(0, region.x); const y0 = Math.max(0, region.y)
  const x1 = Math.min(width, region.x + region.w); const y1 = Math.min(height, region.y + region.h)
  if (x0 >= x1 || y0 >= y1) throw new RangeError('ROI does not intersect the buffer')
  const distinct = new Set<number>()
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (pixels[y * width + x]) distinct.add(pixels[y * width + x])
  const indices = [...distinct].sort((a, b) => a - b)
  const direct = indices.every(index => index <= ASCII_TOKENS.length)
  const pages = direct ? [indices] : Array.from({ length: Math.max(1, Math.ceil(indices.length / 61)) }, (_, page) => indices.slice(page * 61, (page + 1) * 61))
  const cellWidth = String(x1 - 1).length
  const margin = Math.max(3, String(y1 - 1).length)
  return pages.map((page, pageIndex) => {
    const map = new Map(page.map((index, i) => [index, ASCII_TOKENS[direct ? index - 1 : i]]))
    const rows: string[] = []
    if (!direct) {
      rows.push(`Palette page ${pageIndex + 1}/${pages.length} (. = transparent in this plane; combine pages)`)
      rows.push('Legend: ' + page.map(index => `${map.get(index)}=${index}`).join(' '))
    }
    rows.push('Y\\X'.padStart(margin) + ' | ' + Array.from({ length: x1 - x0 }, (_, i) => String(x0 + i).padStart(cellWidth)).join(' '))
    for (let y = y0; y < y1; y++) {
      const cells: string[] = []
      for (let x = x0; x < x1; x++) cells.push((map.get(pixels[y * width + x]) ?? '.').padStart(cellWidth))
      rows.push(String(y).padStart(margin) + ' | ' + cells.join(' '))
    }
    return rows.join('\n')
  }).join('\n\n')
}
