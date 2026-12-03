import { describe, expect, it } from 'vitest'
import { drawCircle, drawLine, drawRect, fillPolygon, floodFill, setPixels, symmetryPoints } from '../dsl'
import { occupied } from './fixtures'
import type { Point, SymmetryConfig } from '../types'

describe('pure raster primitives', () => {
  it('plots batches, clips edges, accepts index 255, and preserves inputs', () => {
    const input = new Uint8Array(128 * 128)
    const result = setPixels(input, 128, 128, [{ x: 127, y: 127, colorIndex: 255 }, { x: -1, y: 0, colorIndex: 2 }])
    expect(result[16383]).toBe(255)
    expect(occupied(result)).toEqual([16383])
    expect(occupied(input)).toEqual([])
    expect(() => setPixels(input, 128, 128, [{ x: 0.5, y: 0, colorIndex: 1 }])).toThrow()
    expect(() => setPixels(input, 128, 128, [{ x: 0, y: 0, colorIndex: 256 }])).toThrow()
  })

  it('matches exact Bresenham pixels, including endpoints and clipping', () => {
    const result = drawLine(new Uint8Array(64), 8, 8, { x: 0, y: 0 }, { x: 5, y: 2 }, 2)
    expect(occupied(result)).toEqual([0, 1, 10, 11, 20, 21])
    expect(occupied(drawLine(new Uint8Array(64), 8, 8, { x: -2, y: 0 }, { x: 2, y: 0 }, 1))).toEqual([0, 1, 2])
    expect(occupied(drawLine(new Uint8Array(64), 8, 8, { x: 4, y: 4 }, { x: 4, y: 4 }, 1))).toEqual([36])
    expect(occupied(drawLine(new Uint8Array(16384), 128, 128, { x: 0, y: 0 }, { x: 127, y: 127 }, 1))).toHaveLength(128)
  })

  it.each([{ x: 7, y: 3 }, { x: 3, y: 7 }, { x: 0, y: 3 }, { x: 3, y: 0 }, { x: 7, y: 7 }, { x: 0, y: 7 }, { x: 7, y: 0 }, { x: 0, y: 0 }])('draws connected lines into octant $x/$y', end => {
    const start = { x: 3, y: 3 }
    const result = drawLine(new Uint8Array(64), 8, 8, start, end, 1)
    expect(result[start.y * 8 + start.x]).toBe(1)
    expect(result[end.y * 8 + end.x]).toBe(1)
    expect(occupied(result)).toHaveLength(Math.max(Math.abs(end.x - 3), Math.abs(end.y - 3)) + 1)
  })

  it('draws rectangle borders, fills, one-pixel rectangles, and clipped fills', () => {
    const region = { x: 2, y: 2, w: 4, h: 3 }
    expect(occupied(drawRect(new Uint8Array(64), 8, 8, region, 1))).toHaveLength(10)
    expect(occupied(drawRect(new Uint8Array(64), 8, 8, region, 1, true))).toHaveLength(12)
    expect(occupied(drawRect(new Uint8Array(64), 8, 8, { x: 0, y: 0, w: 1, h: 1 }, 1))).toEqual([0])
    expect(occupied(drawRect(new Uint8Array(64), 8, 8, { x: -1, y: -1, w: 3, h: 3 }, 1, true))).toEqual([0, 1, 8, 9])
  })

  it('uses Midpoint circle coverage with cardinal points and filled spans', () => {
    const circle = drawCircle(new Uint8Array(81), 9, 9, { x: 4, y: 4 }, 2, 1)
    expect(occupied(circle)).toEqual([21, 22, 23, 29, 33, 38, 42, 47, 51, 57, 58, 59])
    expect(circle[40]).toBe(0)
    expect(drawCircle(new Uint8Array(81), 9, 9, { x: 4, y: 4 }, 2, 1, true)[40]).toBe(1)
    expect(occupied(drawCircle(new Uint8Array(64), 8, 8, { x: 0, y: 0 }, 0, 1))).toEqual([0])
    expect(() => drawCircle(new Uint8Array(64), 8, 8, { x: 0, y: 0 }, -1, 1)).toThrow()
  })

  it('scanline-fills convex and concave polygons with half-open edges', () => {
    const square = [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 4, y: 4 }, { x: 1, y: 4 }]
    const result = fillPolygon(new Uint8Array(64), 8, 8, square, 2)
    expect(occupied(result)).toEqual([9, 10, 11, 17, 18, 19, 25, 26, 27])
    expect(fillPolygon(new Uint8Array(64), 8, 8, square.slice().reverse(), 2)).toEqual(result)
    const concave = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 4 }, { x: 0, y: 4 }]
    expect(occupied(fillPolygon(new Uint8Array(64), 8, 8, concave, 1))).toEqual([0, 1, 2, 3, 8, 16, 24])
    expect(() => fillPolygon(new Uint8Array(64), 8, 8, [], 1)).toThrow()
  })

  it('iteratively flood-fills a full 128x128 buffer without recursion', () => {
    const input = new Uint8Array(16384)
    const result = floodFill(input, 128, 128, { x: 64, y: 64 }, 255)
    expect(result.every(color => color === 255)).toBe(true)
    expect(input.every(color => color === 0)).toBe(true)
    expect(floodFill(result, 128, 128, { x: 0, y: 0 }, 255)).toEqual(result)
    expect(floodFill(input, 128, 128, { x: -1, y: 0 }, 2)).toEqual(input)
    const blocked = Uint8Array.from([0, 1, 1, 0])
    expect(floodFill(blocked, 2, 2, { x: 0, y: 0 }, 2)).toEqual(Uint8Array.from([2, 1, 1, 0]))
  })
})

describe('even and odd symmetry', () => {
  it('defines reflection axes for even and odd extents', () => {
    expect(symmetryPoints({ x: 1, y: 2 }, 8, 8, { axis: 'both', centerMode: 'even' })).toEqual([
      { x: 1, y: 2 }, { x: 6, y: 2 }, { x: 1, y: 5 }, { x: 6, y: 5 }])
    expect(symmetryPoints({ x: 1, y: 2 }, 8, 8, { axis: 'both', centerMode: 'odd' })).toContainEqual({ x: 7, y: 6 })
    expect(symmetryPoints({ x: 4, y: 4 }, 9, 9, { axis: 'both', centerMode: 'odd' })).toHaveLength(1)
  })

  const operations: [string, (buffer: Uint8Array, symmetry: SymmetryConfig) => Uint8Array][] = [
    ['pixels', (b, s) => setPixels(b, 128, 128, [{ x: 10, y: 11, colorIndex: 2 }], s)],
    ['line', (b, s) => drawLine(b, 128, 128, { x: 10, y: 11 }, { x: 16, y: 14 }, 2, s)],
    ['rect', (b, s) => drawRect(b, 128, 128, { x: 10, y: 11, w: 7, h: 5 }, 2, false, s)],
    ['circle', (b, s) => drawCircle(b, 128, 128, { x: 13, y: 13 }, 3, 2, false, s)],
    ['polygon', (b, s) => fillPolygon(b, 128, 128, [{ x: 10, y: 10 }, { x: 16, y: 10 }, { x: 13, y: 16 }], 2, s)],
  ]
  it.each(operations)('mirrors %s for every axis and center mode without mutating input', (_, operation) => {
    for (const axis of ['x', 'y', 'both'] as const) for (const centerMode of ['even', 'odd'] as const) {
      const input = new Uint8Array(16384)
      const result = operation(input, { axis, centerMode })
      expect(occupied(result).length).toBeGreaterThan(1)
      for (const index of occupied(result)) {
        const p: Point = { x: index % 128, y: Math.floor(index / 128) }
        for (const mirror of symmetryPoints(p, 128, 128, { axis, centerMode })) expect(result[mirror.y * 128 + mirror.x]).toBe(result[index])
      }
      expect(occupied(input)).toHaveLength(0)
    }
  })
})
