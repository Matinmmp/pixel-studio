import { assertBuffer, assertDimensions, assertInteger, assertRegion } from './types'
import type { Frame, Pixel, Point, Region, SymmetryConfig } from './types'
import { luminance } from './palette'
import type { FlatPalette } from './palette'

function validateSymmetry(symmetry?: SymmetryConfig): void {
  if (symmetry && (!['x', 'y', 'both'].includes(symmetry.axis) || !['even', 'odd'].includes(symmetry.centerMode))) {
    throw new Error('Invalid symmetry configuration')
  }
}

function validatePoint(point: Point): void {
  assertInteger(point.x, 'x', -65536, 65536)
  assertInteger(point.y, 'y', -65536, 65536)
}

export function symmetryPoints(point: Point, width: number, height: number, symmetry?: SymmetryConfig): Point[] {
  validateSymmetry(symmetry)
  const result = [{ ...point }]
  if (!symmetry) return result
  const mirrorX = symmetry.centerMode === 'even' ? width - 1 - point.x : 2 * Math.floor(width / 2) - point.x
  const mirrorY = symmetry.centerMode === 'even' ? height - 1 - point.y : 2 * Math.floor(height / 2) - point.y
  if (symmetry.axis !== 'y') result.push({ x: mirrorX, y: point.y })
  if (symmetry.axis !== 'x') result.push({ x: point.x, y: mirrorY })
  if (symmetry.axis === 'both') result.push({ x: mirrorX, y: mirrorY })
  return result.filter((p, i) => result.findIndex(q => p.x === q.x && p.y === q.y) === i)
}

function plot(pixels: Uint8Array, width: number, height: number, x: number, y: number, color: number, symmetry?: SymmetryConfig): void {
  for (const point of symmetryPoints({ x, y }, width, height, symmetry)) {
    if (point.x >= 0 && point.y >= 0 && point.x < width && point.y < height) pixels[point.y * width + point.x] = color
  }
}

function prepare(pixels: Uint8Array, width: number, height: number, color: number, symmetry?: SymmetryConfig): void {
  assertBuffer(pixels, width, height)
  assertInteger(color, 'colorIndex', 0, 255)
  validateSymmetry(symmetry)
}

export function setPixels(pixels: Uint8Array, width: number, height: number, points: Pixel[], symmetry?: SymmetryConfig): Uint8Array {
  assertBuffer(pixels, width, height)
  validateSymmetry(symmetry)
  for (const point of points) { validatePoint(point); assertInteger(point.colorIndex, 'colorIndex', 0, 255) }
  pixels = pixels.slice()
  for (const point of points) plot(pixels, width, height, point.x, point.y, point.colorIndex, symmetry)
  return pixels
}

export function drawLine(pixels: Uint8Array, width: number, height: number, from: Point, to: Point, colorIndex: number, symmetry?: SymmetryConfig): Uint8Array {
  prepare(pixels, width, height, colorIndex, symmetry)
  validatePoint(from); validatePoint(to)
  pixels = pixels.slice()
  let { x, y } = from
  const dx = Math.abs(to.x - x); const sx = x < to.x ? 1 : -1
  const dy = -Math.abs(to.y - y); const sy = y < to.y ? 1 : -1
  let error = dx + dy
  while (true) {
    plot(pixels, width, height, x, y, colorIndex, symmetry)
    if (x === to.x && y === to.y) break
    const twice = 2 * error
    if (twice >= dy) { error += dy; x += sx }
    if (twice <= dx) { error += dx; y += sy }
  }
  return pixels
}

export function drawRect(pixels: Uint8Array, width: number, height: number, rect: Region, colorIndex: number, filled = false, symmetry?: SymmetryConfig): Uint8Array {
  prepare(pixels, width, height, colorIndex, symmetry)
  assertRegion(rect)
  pixels = pixels.slice()
  for (let y = Math.max(0, rect.y); y < Math.min(height, rect.y + rect.h); y++) {
    for (let x = Math.max(0, rect.x); x < Math.min(width, rect.x + rect.w); x++) {
      if (filled || x === rect.x || y === rect.y || x === rect.x + rect.w - 1 || y === rect.y + rect.h - 1) {
        plot(pixels, width, height, x, y, colorIndex, symmetry)
      }
    }
  }
  return pixels
}

export function drawCircle(pixels: Uint8Array, width: number, height: number, center: Point, radius: number, colorIndex: number, filled = false, symmetry?: SymmetryConfig): Uint8Array {
  prepare(pixels, width, height, colorIndex, symmetry)
  validatePoint(center); assertInteger(radius, 'radius', 0, 65536)
  pixels = pixels.slice()
  let x = radius; let y = 0; let decision = 1 - radius
  const span = (left: number, right: number, row: number) => {
    for (let col = Math.max(0, left); col <= Math.min(width - 1, right); col++) plot(pixels, width, height, col, row, colorIndex, symmetry)
  }
  while (x >= y) {
    if (filled) {
      span(center.x - x, center.x + x, center.y + y)
      span(center.x - x, center.x + x, center.y - y)
      span(center.x - y, center.x + y, center.y + x)
      span(center.x - y, center.x + y, center.y - x)
    } else {
      for (const [ox, oy] of [[x, y], [y, x], [-y, x], [-x, y], [-x, -y], [-y, -x], [y, -x], [x, -y]]) {
        plot(pixels, width, height, center.x + ox, center.y + oy, colorIndex, symmetry)
      }
    }
    y++
    if (decision < 0) decision += 2 * y + 1
    else { x--; decision += 2 * (y - x) + 1 }
  }
  return pixels
}

/** Even/odd scanline fill samples pixel centers with half-open edge coverage. */
export function fillPolygon(pixels: Uint8Array, width: number, height: number, vertices: Point[], colorIndex: number, symmetry?: SymmetryConfig): Uint8Array {
  prepare(pixels, width, height, colorIndex, symmetry)
  if (vertices.length < 3) throw new RangeError('A polygon requires at least three vertices')
  vertices.forEach(validatePoint)
  pixels = pixels.slice()
  for (let y = 0; y < height; y++) {
    const intersections: number[] = []
    const scanY = y + 0.5
    for (let i = 0; i < vertices.length; i++) {
      const a = vertices[i]; const b = vertices[(i + 1) % vertices.length]
      if ((a.y <= scanY && b.y > scanY) || (b.y <= scanY && a.y > scanY)) {
        intersections.push(a.x + (scanY - a.y) * (b.x - a.x) / (b.y - a.y))
      }
    }
    intersections.sort((a, b) => a - b)
    for (let i = 0; i + 1 < intersections.length; i += 2) {
      const left = Math.max(0, Math.ceil(intersections[i] - 0.5))
      const right = Math.min(width - 1, Math.ceil(intersections[i + 1] - 0.5) - 1)
      for (let x = left; x <= right; x++) plot(pixels, width, height, x, y, colorIndex, symmetry)
    }
  }
  return pixels
}

export function floodFill(pixels: Uint8Array, width: number, height: number, start: Point, colorIndex: number, symmetry?: SymmetryConfig): Uint8Array {
  prepare(pixels, width, height, colorIndex, symmetry)
  validatePoint(start)
  const original = pixels
  pixels = pixels.slice()
  if (start.x < 0 || start.y < 0 || start.x >= width || start.y >= height) return pixels
  const target = original[start.y * width + start.x]
  if (target === colorIndex) return pixels
  const visited = new Uint8Array(pixels.length)
  const queue = new Int32Array(pixels.length)
  let read = 0; let write = 1
  queue[0] = start.y * width + start.x
  visited[queue[0]] = 1
  while (read < write) {
    const index = queue[read++]; const x = index % width; const y = Math.floor(index / width)
    plot(pixels, width, height, x, y, colorIndex, symmetry)
    for (const neighbor of [x > 0 ? index - 1 : -1, x < width - 1 ? index + 1 : -1, y > 0 ? index - width : -1, y < height - 1 ? index + width : -1]) {
      if (neighbor >= 0 && !visited[neighbor] && original[neighbor] === target) {
        visited[neighbor] = 1; queue[write++] = neighbor
      }
    }
  }
  return pixels
}

export interface OutlineOptions {
  mode: 'black' | 'colored-sel-out'
  colorIndex?: number
  palette?: FlatPalette
  symmetry?: SymmetryConfig
}

export function autoOutline(pixels: Uint8Array, width: number, height: number, options: OutlineOptions): Uint8Array {
  assertBuffer(pixels, width, height)
  validateSymmetry(options.symmetry)
  if (!['black', 'colored-sel-out'].includes(options.mode)) throw new Error('Invalid outline mode')
  if (options.mode === 'black') assertInteger(options.colorIndex ?? 1, 'outline index', 1, 255)
  if (options.mode === 'colored-sel-out' && !options.palette) throw new Error('Selective outline requires a palette')
  const source = pixels
  pixels = pixels.slice()
  const candidates = new Map<number, number>()
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const index = source[y * width + x]
    if (!index) continue
    const entry = options.palette?.getRampForIndex(index)
    if (options.mode === 'colored-sel-out' && !entry) throw new Error(`Unknown palette index ${index}`)
    const outline = options.mode === 'black' ? options.colorIndex ?? 1 : entry!.darkestIndex
    for (const point of [{ x: x - 1, y }, { x: x + 1, y }, { x, y: y - 1 }, { x, y: y + 1 }]) {
      for (const mirrored of symmetryPoints(point, width, height, options.symmetry)) {
        if (mirrored.x < 0 || mirrored.y < 0 || mirrored.x >= width || mirrored.y >= height) continue
        const offset = mirrored.y * width + mirrored.x
        if (source[offset]) continue
        const previous = candidates.get(offset)
        if (previous === undefined || (options.palette && luminance(options.palette.rgba[outline]) < luminance(options.palette.rgba[previous]))) {
          candidates.set(offset, outline)
        }
      }
    }
  }
  for (const [offset, index] of candidates) pixels[offset] = index
  return pixels
}

export function shiftRegion(pixels: Uint8Array, width: number, height: number, region: Region, offset: { dx: number; dy: number }, wrap = false, symmetry?: SymmetryConfig): Uint8Array {
  assertBuffer(pixels, width, height); assertRegion(region); validateSymmetry(symmetry)
  assertInteger(offset.dx, 'dx'); assertInteger(offset.dy, 'dy')
  const source = pixels
  pixels = pixels.slice()
  const points: { x: number; y: number; color: number }[] = []
  for (let y = Math.max(0, region.y); y < Math.min(height, region.y + region.h); y++) {
    for (let x = Math.max(0, region.x); x < Math.min(width, region.x + region.w); x++) {
      points.push({ x, y, color: source[y * width + x] })
      plot(pixels, width, height, x, y, 0, symmetry)
    }
  }
  for (const point of points) {
    let x = point.x + offset.dx; let y = point.y + offset.dy
    if (wrap) {
      x = region.x + ((x - region.x) % region.w + region.w) % region.w
      y = region.y + ((y - region.y) % region.h + region.h) % region.h
    }
    plot(pixels, width, height, x, y, point.color, symmetry)
  }
  return pixels
}

export function compositeFrame(frame: Frame, width: number, height: number): Uint8Array {
  assertDimensions(width, height)
  const result = new Uint8Array(width * height)
  for (const layer of frame.layers) {
    assertBuffer(layer.pixels, width, height)
    if (!Number.isFinite(layer.opacity) || layer.opacity < 0 || layer.opacity > 1) throw new RangeError('Layer opacity must be 0..1')
    if (!layer.visible || layer.opacity === 0) continue
    for (let i = 0; i < result.length; i++) if (layer.pixels[i]) result[i] = layer.pixels[i]
  }
  return result
}
