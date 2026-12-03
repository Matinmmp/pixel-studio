import { describe, expect, it } from 'vitest'
import { autoOutline, compositeFrame, floodFill, setPixels, shiftRegion } from '../dsl'
import { flattenRamps } from '../palette'
import { frame, occupied, style } from './fixtures'

describe('outlining and region transforms', () => {
  it('outlines a snapshot exactly one pixel thick without replacing interior pixels', () => {
    const source = setPixels(new Uint8Array(64), 8, 8, [{ x: 3, y: 3, colorIndex: 3 }])
    const result = autoOutline(source, 8, 8, { mode: 'black', colorIndex: 1 })
    expect(occupied(result)).toEqual([19, 26, 27, 28, 35])
    expect(result[27]).toBe(3)
    expect(occupied(source)).toEqual([27])
    const edge = autoOutline(Uint8Array.from([2, 0, 0, 0]), 2, 2, { mode: 'black', colorIndex: 1 })
    expect(edge).toEqual(Uint8Array.from([2, 1, 1, 0]))
  })

  it('selects the darkest color of each adjacent ramp, resolving collisions by luminance', () => {
    const palette = flattenRamps(style().ramps)
    const source = setPixels(new Uint8Array(64), 8, 8, [{ x: 2, y: 3, colorIndex: 3 }, { x: 4, y: 3, colorIndex: 6 }])
    const result = autoOutline(source, 8, 8, { mode: 'colored-sel-out', palette })
    expect(result[3 * 8 + 1]).toBe(1)
    expect(result[3 * 8 + 5]).toBe(4)
    expect(result[3 * 8 + 3]).toBe(1)
    expect(() => autoOutline(source, 8, 8, { mode: 'colored-sel-out' })).toThrow()
    source[0] = 255
    expect(() => autoOutline(source, 8, 8, { mode: 'colored-sel-out', palette })).toThrow()
  })

  it('shifts overlapping regions from a snapshot and clears vacated pixels', () => {
    const source = Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8])
    expect(shiftRegion(source, 8, 1, { x: 1, y: 0, w: 3, h: 1 }, { dx: 1, dy: 0 })).toEqual(Uint8Array.from([1, 0, 2, 3, 4, 6, 7, 8]))
    expect(shiftRegion(source, 8, 1, { x: 0, y: 0, w: 8, h: 1 }, { dx: -2, dy: 0 })).toEqual(Uint8Array.from([3, 4, 5, 6, 7, 8, 0, 0]))
    expect(source).toEqual(Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8]))
  })

  it('wraps inside the selected region for negative offsets and full 128x128 shifts', () => {
    const source = Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8])
    expect(shiftRegion(source, 8, 1, { x: 1, y: 0, w: 3, h: 1 }, { dx: -1, dy: 0 }, true)).toEqual(Uint8Array.from([1, 3, 4, 2, 5, 6, 7, 8]))
    const large = new Uint8Array(16384); large[0] = 255
    const region = { x: 0, y: 0, w: 128, h: 128 }
    expect(shiftRegion(large, 128, 128, region, { dx: -1, dy: -1 }, true)[16383]).toBe(255)
  })

  it('mirrors flood-fill footprints, outlines, and shifted selections', () => {
    const symmetry = { axis: 'x', centerMode: 'even' } as const
    const source = new Uint8Array(64); source[2 * 8 + 1] = 3
    const filled = floodFill(source, 8, 8, { x: 1, y: 2 }, 5, symmetry)
    expect(filled[2 * 8 + 6]).toBe(5)
    const outline = autoOutline(source, 8, 8, { mode: 'black', colorIndex: 1, symmetry })
    expect(outline[1 * 8 + 6]).toBe(1)
    const shifted = shiftRegion(source, 8, 8, { x: 1, y: 2, w: 1, h: 1 }, { dx: 1, dy: 0 }, false, symmetry)
    expect(shifted[2 * 8 + 2]).toBe(3)
    expect(shifted[2 * 8 + 5]).toBe(3)
    expect(shifted[2 * 8 + 1]).toBe(0)
  })

  it('composites bottom to top, honoring visibility, transparent indices, and zero opacity', () => {
    const input = frame(Uint8Array.from([1, 2, 3, 4]))
    input.layers.push({ ...input.layers[0], id: 'top', pixels: Uint8Array.from([0, 5, 0, 6]) })
    expect(compositeFrame(input, 2, 2)).toEqual(Uint8Array.from([1, 5, 3, 6]))
    input.layers[1].visible = false
    expect(compositeFrame(input, 2, 2)).toEqual(input.layers[0].pixels)
    input.layers[1].visible = true; input.layers[1].opacity = 0
    expect(compositeFrame(input, 2, 2)).toEqual(input.layers[0].pixels)
    input.layers[1].opacity = 0.5
    expect(compositeFrame(input, 2, 2)[1]).toBe(5)
    input.layers[1].opacity = 2
    expect(() => compositeFrame(input, 2, 2)).toThrow()
  })
})
