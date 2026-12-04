import { assertInteger, assertRgba } from './types'
import type { FlatPalette } from './palette'
import type { StyleContract } from './types'

export const PRESET_PREVIEW_DIMENSIONS: Record<StyleContract['baseTileSize'], { width: number; height: number }> = {
  8: { width: 96, height: 54 }, 16: { width: 160, height: 90 }, 32: { width: 240, height: 135 },
  64: { width: 320, height: 180 }, 128: { width: 480, height: 270 },
}

const PRESET_SLUGS: Record<string, string> = {
  'dark-medieval': 'dark-medieval-32px', 'cozy-farming': 'cozy-farming-rpg-16px',
  'cyberpunk-neon': 'cyberpunk-neon-32px', 'game-boy': 'game-boy-classic-16px',
  'nes-retro': 'nes-8bit-retro-16px', 'snes-jrpg': 'snes-16bit-jrpg-32px',
  'gothic-metroidvania': 'gothic-metroidvania-64px', 'isometric-tactics': 'isometric-tactics-64px',
  'action-adventure': 'top-down-action-adventure-16px', 'roguelike-dungeon': 'roguelike-dungeon-crawler-32px',
  'space-shooter': 'scifi-space-shooter-32px', 'chibi-anime': 'chibi-anime-platformer-32px',
  wasteland: 'post-apocalyptic-wasteland-32px', steampunk: 'steampunk-victorian-32px',
  'nordic-frost': 'nordic-viking-frost-32px', 'arabian-nights': 'desert-arabian-nights-32px',
  pirate: 'pirate-archipelago-32px', eldritch: 'eldritch-horror-32px',
  'one-bit': '1bit-minimalist-indie-16px', 'mountain-platformer': 'modern-indie-mountain-platformer-32px',
  'fantasy-rts': 'high-fantasy-rts-128px',
}

export function getPresetPreviewSlug(presetId: string): string {
  const slug = PRESET_SLUGS[presetId]
  if (!slug) throw new RangeError(`Unknown preset ID: ${presetId}`)
  return slug
}

const BAYER_4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const clamp = (value: number) => Math.max(0, Math.min(255, value))

function redmeanDistance(r: number, g: number, b: number, palette: FlatPalette, index: number): number {
  const [pr, pg, pb] = palette.rgba[index]
  const meanRed = (r + pr) / 2
  const dr = r - pr; const dg = g - pg; const db = b - pb
  return (2 + meanRed / 256) * dr * dr + 4 * dg * dg + (2 + (255 - meanRed) / 256) * db * db
}

function nearestIndex(r: number, g: number, b: number, palette: FlatPalette): number {
  let nearest = 0; let smallest = Infinity
  for (let index = 1; index <= 255; index++) {
    if (palette.colors[index] === null) continue
    const distance = redmeanDistance(r, g, b, palette, index)
    if (distance < smallest) { nearest = index; smallest = distance }
  }
  return nearest
}

function areaSample(src: Uint8ClampedArray, srcW: number, srcH: number, x: number, y: number, outW: number, outH: number) {
  const x0 = x * srcW / outW; const x1 = (x + 1) * srcW / outW
  const y0 = y * srcH / outH; const y1 = (y + 1) * srcH / outH
  let red = 0; let green = 0; let blue = 0; let alpha = 0
  for (let sy = Math.floor(y0); sy < Math.ceil(y1); sy++) for (let sx = Math.floor(x0); sx < Math.ceil(x1); sx++) {
    const weight = Math.max(0, Math.min(x1, sx + 1) - Math.max(x0, sx)) * Math.max(0, Math.min(y1, sy + 1) - Math.max(y0, sy))
    const offset = (sy * srcW + sx) * 4; const a = src[offset + 3] / 255
    red += src[offset] * a * weight; green += src[offset + 1] * a * weight
    blue += src[offset + 2] * a * weight; alpha += a * weight
  }
  const total = (x1 - x0) * (y1 - y0)
  return alpha / total < 128 / 255 || alpha === 0
    ? null : [red / alpha, green / alpha, blue / alpha] as const
}

/** Area-downsample an original master, then map to stable palette slots. */
export function quantizeSceneRgba(srcRgba: Uint8ClampedArray, srcW: number, srcH: number,
  targetW: number, targetH: number, flatPalette: FlatPalette, shadingStyle: StyleContract['shadingStyle']): Uint8Array {
  assertRgba(srcRgba, srcW, srcH)
  assertInteger(targetW, 'target width', 1); assertInteger(targetH, 'target height', 1)
  const result = new Uint8Array(targetW * targetH)
  for (let y = 0; y < targetH; y++) for (let x = 0; x < targetW; x++) {
    const color = areaSample(srcRgba, srcW, srcH, x, y, targetW, targetH)
    if (!color) continue
    let [r, g, b] = color
    if (shadingStyle === 'soft') {
      const offset = (BAYER_4[(y & 3) * 4 + (x & 3)] - 7.5) * 0.8
      r = clamp(r + offset); g = clamp(g + offset); b = clamp(b + offset)
    }
    result[y * targetW + x] = nearestIndex(r, g, b, flatPalette)
  }
  return result
}
