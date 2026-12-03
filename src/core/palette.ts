import { assertInteger, assertRgba, cloneJson } from './types'
import type { PaletteRamp, StyleContract } from './types'

export type RgbaColor = readonly [number, number, number, number]
export interface RampLookup {
  ramp: PaletteRamp
  indices: number[]
  darkestIndex: number
  colorOffset: number
}
export interface FlatPalette {
  /** Always 256 slots; null means transparent/unallocated. */
  colors: (string | null)[]
  rgba: RgbaColor[]
  getRampForIndex(index: number): RampLookup | undefined
}

export function parseHex(hex: string): RgbaColor {
  if (typeof hex !== 'string' || !/^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(hex)) {
    throw new TypeError(`Invalid hex color: ${hex}`)
  }
  let digits = hex.slice(1)
  if (digits.length <= 4) digits = [...digits].map(char => char + char).join('')
  return [parseInt(digits.slice(0, 2), 16), parseInt(digits.slice(2, 4), 16),
    parseInt(digits.slice(4, 6), 16), digits.length === 8 ? parseInt(digits.slice(6, 8), 16) : 255]
}

export function toHex(color: RgbaColor): string {
  return '#' + color.slice(0, color[3] === 255 ? 3 : 4).map(channel => Math.round(channel).toString(16).padStart(2, '0')).join('')
}

export function luminance(color: RgbaColor): number {
  return 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2]
}

export function colorDistance(a: RgbaColor, b: RgbaColor): number {
  return 0.2126 * (a[0] - b[0]) ** 2 + 0.7152 * (a[1] - b[1]) ** 2 +
    0.0722 * (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2
}

export function flattenRamps(ramps: PaletteRamp[]): FlatPalette {
  if (!Array.isArray(ramps) || !ramps.length) throw new RangeError('At least one palette ramp is required')
  const colors: (string | null)[] = Array(256).fill(null)
  const rgba: RgbaColor[] = Array.from({ length: 256 }, () => [0, 0, 0, 0])
  const reverse: (RampLookup | undefined)[] = Array(256)
  const reserved = new Set<number>()
  const ids = new Set<string>()
  let count = 0
  for (const ramp of ramps) {
    if (!ramp.id || ids.has(ramp.id)) throw new Error('Ramp IDs must be nonempty and unique')
    ids.add(ramp.id)
    if (typeof ramp.name !== 'string' || !ramp.colors.length) throw new Error('Ramps need a name and at least one color')
    count += ramp.colors.length
    if (count > 255) throw new RangeError('Palette exceeds 255 colors')
    if (ramp.indices) {
      if (ramp.indices.length !== ramp.colors.length) throw new Error('Palette indices must align with ramp colors')
      for (const index of ramp.indices) {
        assertInteger(index, 'palette index', 1, 255)
        if (reserved.has(index)) throw new Error('Palette indices must be unique')
        reserved.add(index)
      }
    }
  }
  let next = 1
  for (const ramp of ramps) {
    const indices = ramp.indices?.slice() ?? ramp.colors.map(() => {
      while (reserved.has(next)) next++
      reserved.add(next)
      return next++
    })
    ramp.colors.forEach((hex, offset) => {
      const color = parseHex(hex)
      if (!color[3]) throw new Error('Only palette index 0 may be fully transparent')
      const index = indices[offset]
      colors[index] = toHex(color)
      rgba[index] = color
      reverse[index] = { ramp, indices: indices.slice(), darkestIndex: indices[0], colorOffset: offset }
    })
  }
  return { colors, rgba, getRampForIndex: index => reverse[index] }
}

export function validateStyleContract(style: StyleContract): void {
  const fields = {
    perspective: ['top-down-3/4', 'top-down', 'isometric', 'side-scroller', 'custom'],
    outlineRule: ['none', 'black', 'colored-sel-out'],
    lightDirection: ['top-left', 'top', 'top-right', 'left', 'right'],
    shadingStyle: ['flat', 'cel', 'soft'],
  } as const
  for (const field of Object.keys(fields) as (keyof typeof fields)[]) {
    if (!(fields[field] as readonly string[]).includes(style[field])) throw new Error(`Invalid ${field}`)
  }
  if (![8, 16, 32, 64, 128].includes(style.baseTileSize)) throw new RangeError('Invalid base tile size')
  if (typeof style.promptNotes !== 'string') throw new TypeError('promptNotes must be a string')
  flattenRamps(style.ramps)
}

/** Existing swatches are identified by ramp ID + offset, never by editable hex. */
export function stabilizeStyleContract(previous: StyleContract, requested: StyleContract): StyleContract {
  const oldPalette = flattenRamps(previous.ramps)
  const next = cloneJson(requested)
  const occupied = new Set<number>()
  const oldIndices = previous.ramps.map(ramp => ramp.colors.map((_, offset) => {
    for (let index = 1; index <= 255; index++) {
      const entry = oldPalette.getRampForIndex(index)
      if (entry?.ramp.id === ramp.id && entry.colorOffset === offset) return index
    }
    throw new Error('Missing palette allocation')
  }))
  previous.ramps.forEach((ramp, r) => {
    const replacement = next.ramps[r]
    if (!replacement || replacement.id !== ramp.id || replacement.colors.length < ramp.colors.length) {
      throw new Error('Live updates cannot remove/reorder existing ramps or swatches')
    }
    oldIndices[r].forEach(index => occupied.add(index))
  })
  let available = 1
  next.ramps.forEach((ramp, r) => {
    const old = oldIndices[r] ?? []
    ramp.indices = ramp.colors.map((_, offset) => {
      if (offset < old.length) {
        if (ramp.indices?.[offset] !== undefined && ramp.indices[offset] !== old[offset]) {
          throw new Error('Existing palette indices cannot be reassigned')
        }
        return old[offset]
      }
      while (occupied.has(available)) available++
      if (available > 255) throw new RangeError('Palette exceeds 255 colors')
      occupied.add(available)
      return available++
    })
  })
  validateStyleContract(next)
  return next
}

export function nearestPaletteIndex(color: RgbaColor, palette: FlatPalette): number {
  if (color[3] < 128) return 0
  let best = 0
  let distance = Infinity
  for (let index = 1; index <= 255; index++) {
    if (palette.colors[index] === null) continue
    const candidate = colorDistance(color, palette.rgba[index])
    if (candidate < distance) { best = index; distance = candidate }
  }
  return best
}

interface WeightedColor { color: RgbaColor; count: number }

/** Deterministic weighted median-cut, followed by hue-family grouping. */
export function extractRampsFromRgba(rgba: Uint8ClampedArray, width: number, height: number, maxColors: number): PaletteRamp[] {
  assertRgba(rgba, width, height)
  assertInteger(maxColors, 'maxColors', 1, 255)
  const histogram = new Map<string, WeightedColor>()
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) continue
    const color: RgbaColor = [rgba[i], rgba[i + 1], rgba[i + 2], rgba[i + 3]]
    const key = toHex(color)
    const entry = histogram.get(key)
    if (entry) entry.count++
    else histogram.set(key, { color, count: 1 })
  }
  if (!histogram.size) return []
  const boxes: WeightedColor[][] = [[...histogram.values()].sort((a, b) => toHex(a.color).localeCompare(toHex(b.color))) ]
  const spread = (box: WeightedColor[]) => [0, 1, 2, 3].map(channel => {
    let min = 255; let max = 0
    for (const item of box) { min = Math.min(min, item.color[channel]); max = Math.max(max, item.color[channel]) }
    return max - min
  })
  while (boxes.length < maxColors) {
    let selected = -1; let score = -1; let channel = 0
    boxes.forEach((box, index) => {
      if (box.length < 2) return
      const ranges = spread(box)
      const range = Math.max(...ranges)
      const candidate = range * Math.sqrt(box.reduce((sum, item) => sum + item.count, 0))
      if (candidate > score) { selected = index; score = candidate; channel = ranges.indexOf(range) }
    })
    if (selected < 0) break
    const box = boxes[selected].slice().sort((a, b) => a.color[channel] - b.color[channel] || toHex(a.color).localeCompare(toHex(b.color)))
    const half = box.reduce((sum, item) => sum + item.count, 0) / 2
    let sum = 0; let split = 0
    do { sum += box[split++].count } while (sum < half && split < box.length - 1)
    boxes.splice(selected, 1, box.slice(0, split), box.slice(split))
  }
  const families = new Map<number, string[]>()
  for (const box of boxes) {
    const total = box.reduce((sum, item) => sum + item.count, 0)
    const color = [0, 1, 2, 3].map(channel => Math.round(box.reduce((sum, item) => sum + item.color[channel] * item.count, 0) / total)) as unknown as RgbaColor
    const [r, g, b] = color
    const max = Math.max(r, g, b); const min = Math.min(r, g, b); const delta = max - min
    let hue = delta === 0 ? 0 : max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4
    hue = (hue * 60 + 360) % 360
    const family = delta < 20 ? 6 : Math.floor((hue + 30) % 360 / 60)
    const colors = families.get(family) ?? []
    const hex = toHex(color)
    if (!colors.includes(hex)) colors.push(hex)
    families.set(family, colors)
  }
  const names = ['Crimson', 'Amber', 'Leaf', 'Cyan', 'Azure', 'Violet', 'Neutral']
  return [...families.entries()].sort(([a], [b]) => a - b).map(([family, colors]) => ({
    id: `extracted-${family}`, name: names[family],
    colors: colors.sort((a, b) => luminance(parseHex(a)) - luminance(parseHex(b)) || a.localeCompare(b)),
  }))
}
