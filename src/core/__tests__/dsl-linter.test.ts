import { describe, expect, it } from 'vitest'
import { autoOutline, compositeFrame, drawCircle, drawLine, drawRect, fillPolygon, floodFill, setPixels, shiftRegion, symmetryPoints } from '../dsl'
import { serializeRegionToAscii } from '../ascii'
import { lintAsset } from '../linter'
import { flattenRamps } from '../palette'
import { mapRgbaToPalette } from '../reference'
import type { Asset, StyleContract } from '../types'

const style: StyleContract = {
  perspective: 'top-down', outlineRule: 'black', lightDirection: 'top-left', shadingStyle: 'cel', baseTileSize: 8, promptNotes: '',
  ramps: [{ id: 'red', name: 'Red', colors: ['#000000', '#ff0000'] }, { id: 'green', name: 'Green', colors: ['#003300', '#00ff00'] }],
}
function lintFixture(frames: number[][][]): Asset {
  return { id: 'a', name: 'Asset', folderId: null, width: 8, height: 8, pivot: { x: 4, y: 8 }, summary: '',
    clips: [{ id: 'c', name: 'Clip', fps: 12, loop: true, frames: frames.map((points, i) => ({ id: `f${i}`, layers: [{
      id: 'l', name: 'Layer', visible: true, opacity: 1, locked: false,
      pixels: setPixels(new Uint8Array(64), 8, 8, points.map(([x, y, colorIndex]) => ({ x, y, colorIndex }))),
    }] })) }] }
}

describe('raster DSL', () => {
  it('clips batch pixels and draws exact Bresenham diagonals', () => {
    const input = new Uint8Array(25)
    const batch = setPixels(input, 5, 5, [{ x: -1, y: 0, colorIndex: 2 }, { x: 4, y: 0, colorIndex: 2 }])
    const pixels = drawLine(batch, 5, 5, { x: -1, y: -1 }, { x: 5, y: 5 }, 1)
    expect(input).toEqual(new Uint8Array(25))
    expect([...pixels]).toEqual([1, 0, 0, 0, 2, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1])
    expect(() => setPixels(pixels, 5, 5, [{ x: 0, y: 0, colorIndex: 256 }])).toThrow()
  })
  it.each([false, true])('draws outlined/filled rectangles and midpoint circles (filled=%s)', filled => {
    const rect = drawRect(new Uint8Array(36), 6, 6, { x: 1, y: 1, w: 4, h: 4 }, 2, filled)
    expect(rect.filter(Boolean)).toHaveLength(filled ? 16 : 12)
    expect(rect[14]).toBe(filled ? 2 : 0)
    const circle = drawCircle(new Uint8Array(49), 7, 7, { x: 3, y: 3 }, 2, 3, filled)
    expect([circle[10], circle[22], circle[26], circle[38]]).toEqual([3, 3, 3, 3])
    expect(circle[24]).toBe(filled ? 3 : 0)
    expect(circle.filter(Boolean)).toHaveLength(filled ? 21 : 12)
  })
  it('fills scanline polygons and rejects fewer than three vertices', () => {
    const vertices = [{ x: 1, y: 1 }, { x: 5, y: 1 }, { x: 5, y: 5 }, { x: 1, y: 5 }]
    const pixels = fillPolygon(new Uint8Array(36), 6, 6, vertices, 2)
    expect(pixels.filter(Boolean)).toHaveLength(16)
    expect(pixels[7]).toBe(2)
    expect(pixels[35]).toBe(0)
    expect(() => fillPolygon(pixels, 6, 6, vertices.slice(0, 2), 2)).toThrow()
  })
  it('flood-fills 128x128 iteratively and preserves diagonal-only islands', () => {
    expect(floodFill(new Uint8Array(16384), 128, 128, { x: 0, y: 0 }, 3)).toEqual(new Uint8Array(16384).fill(3))
    const pixels = Uint8Array.from([1, 0, 0, 0, 1, 0, 0, 0, 1])
    expect([...floodFill(pixels, 3, 3, { x: 0, y: 0 }, 2)]).toEqual([2, 0, 0, 0, 1, 0, 0, 0, 1])
    expect([...pixels]).toEqual([1, 0, 0, 0, 1, 0, 0, 0, 1])
  })
  it.each([
    { axis: 'x', centerMode: 'even', expected: [10, 13] }, { axis: 'x', centerMode: 'odd', expected: [10, 14] },
    { axis: 'y', centerMode: 'even', expected: [10, 50] }, { axis: 'y', centerMode: 'odd', expected: [10, 58] },
    { axis: 'both', centerMode: 'even', expected: [10, 13, 50, 53] },
    { axis: 'both', centerMode: 'odd', expected: [10, 14, 58, 62] },
  ] as const)('mirrors $axis around the $centerMode center', ({ axis, centerMode, expected }) => {
    const pixels = setPixels(new Uint8Array(64), 8, 8, [{ x: 2, y: 1, colorIndex: 1 }], { axis, centerMode })
    expect([...pixels.keys()].filter(i => pixels[i])).toEqual(expected)
  })
  it('deduplicates odd central pixels and clips off-canvas reflections', () => {
    expect(symmetryPoints({ x: 4, y: 4 }, 9, 9, { axis: 'both', centerMode: 'odd' })).toEqual([{ x: 4, y: 4 }])
    expect(setPixels(new Uint8Array(64), 8, 8, [{ x: 0, y: 0, colorIndex: 1 }], { axis: 'both', centerMode: 'odd' }).filter(Boolean)).toHaveLength(1)
  })
  it('outlines a snapshot by adjacent ramp, keeping interiors and diagonals untouched', () => {
    const source = setPixels(new Uint8Array(49), 7, 7, [{ x: 2, y: 3, colorIndex: 2 }, { x: 4, y: 3, colorIndex: 4 }])
    const pixels = autoOutline(source, 7, 7, { mode: 'colored-sel-out', palette: flattenRamps(style.ramps) })
    expect(source.filter(Boolean)).toHaveLength(2)
    expect([pixels[23], pixels[25], pixels[22], pixels[26], pixels[24], pixels[15]]).toEqual([2, 4, 1, 3, 1, 0])
    const black = autoOutline(setPixels(new Uint8Array(25), 5, 5, [{ x: 2, y: 2, colorIndex: 4 }]), 5, 5, { mode: 'black', colorIndex: 1 })
    expect(black.filter(index => index === 1)).toHaveLength(4)
  })
  it('shifts snapshots, wraps within the ROI, and clips off-canvas moves', () => {
    expect([...shiftRegion(Uint8Array.from([1, 2, 3, 9]), 4, 1, { x: 0, y: 0, w: 3, h: 1 }, { dx: -1, dy: 0 }, true)]).toEqual([2, 3, 1, 9])
    expect([...shiftRegion(Uint8Array.from([1, 2, 0, 0]), 4, 1, { x: 0, y: 0, w: 2, h: 1 }, { dx: 3, dy: 0 })]).toEqual([0, 0, 0, 1])
  })
  it('composites visible nontransparent layers in bottom-to-top order', () => {
    const frame = lintFixture([[[1, 1, 1]]]).clips[0].frames[0]
    const base = frame.layers[0]
    frame.layers.push({ ...base, id: 'top', pixels: new Uint8Array(64).fill(2), opacity: 0 })
    expect(compositeFrame(frame, 8, 8)[9]).toBe(1)
    frame.layers[1].opacity = 0.5
    expect(compositeFrame(frame, 8, 8)[9]).toBe(2)
    frame.layers[1].visible = false
    expect(compositeFrame(frame, 8, 8)[9]).toBe(1)
  })
})

describe('linter and agent serializers', () => {
  it.each([
    { code: 'EMPTY_FRAME', frames: [[]] }, { code: 'PIVOT_DRIFT', frames: [[[2, 2, 1]], [[3, 2, 1]]] },
    { code: 'BROKEN_OUTLINE', frames: [[[2, 2, 2]]] }, { code: 'DOUBLES_DETECTED', frames: [[[2, 2, 1], [3, 2, 1], [2, 3, 1]]] },
  ])('reports $code without mutating the source', ({ code, frames }) => {
    const asset = lintFixture(frames); const before = asset.clips[0].frames.map(frame => frame.layers[0].pixels.slice())
    expect(lintAsset(asset, style)).toEqual(expect.arrayContaining([expect.objectContaining({ code, assetId: 'a', clipId: 'c' })]))
    expect(asset.clips[0].frames.map(frame => frame.layers[0].pixels)).toEqual(before)
  })
  it('accepts a valid outline and applies configurable pivot tolerance', () => {
    expect(lintAsset(lintFixture([[[2, 2, 1]]]), style)).toEqual([])
    expect(lintAsset(lintFixture([[[2, 2, 1]], [[3, 2, 1]]]), style, { pivotTolerance: 1 })).toEqual([])
  })
  it('preserves absolute ASCII rulers at 128px and maps high indices with a legend', () => {
    const pixels = new Uint8Array(16384); pixels[126 * 128 + 126] = 255
    const lines = serializeRegionToAscii(pixels, 128, 128, { x: 126, y: 126, w: 8, h: 8 }).split('\n')
    expect(lines[1]).toContain('1=255')
    expect(lines[2].trim().split(/\s+/)).toEqual(['Y\\X', '|', '126', '127'])
    expect(lines[3].trim().split(/\s+/)).toEqual(['126', '|', '1', '.'])
    expect(lines[4].trim().split(/\s+/)).toEqual(['127', '|', '.', '.'])
    const many = Uint8Array.from({ length: 128 }, (_, i) => i < 64 ? i + 1 : i === 64 ? 255 : 0)
    expect(serializeRegionToAscii(many, 128, 1)).toContain('Palette page 2/2')
    expect(serializeRegionToAscii(many, 128, 1)).toContain('4=255')
  })
  it('resizes references by nearest neighbor and maps color/alpha to palette indices', () => {
    const rgba = new Uint8ClampedArray([250, 2, 0, 255, 0, 255, 0, 0]); const before = rgba.slice()
    const mapped = mapRgbaToPalette(rgba, 2, 1, 4, 2, flattenRamps(style.ramps))
    expect(mapped.pixels).toEqual(Uint8Array.from([2, 2, 0, 0, 2, 2, 0, 0]))
    expect(mapped.asciiDraft).toBe(serializeRegionToAscii(mapped.pixels, 4, 2))
    expect(rgba).toEqual(before)
    expect(() => mapRgbaToPalette(rgba, 3, 1, 4, 2, flattenRamps(style.ramps))).toThrow()
  })
})
