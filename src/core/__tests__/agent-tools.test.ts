import { describe, expect, it } from 'vitest'
import { serializeRegionToAscii } from '../ascii'
import { autoOutline, setPixels } from '../dsl'
import { lintAsset } from '../linter'
import { flattenRamps } from '../palette'
import { mapRgbaToPalette } from '../reference'
import { asset, frame, style } from './fixtures'

describe('agent diagnostic boundaries', () => {
  it('suppresses hidden layers and resets pivot baselines between clips', () => {
    const input = asset()
    input.clips[0].frames[0].layers[0].visible = false
    input.clips[0].frames[0].layers[0].pixels[0] = 1
    expect(lintAsset(input, style()).map(issue => issue.code)).toEqual(['EMPTY_FRAME'])
    input.clips[0].frames[0] = frame(setPixels(new Uint8Array(64), 8, 8, [{ x: 2, y: 2, colorIndex: 1 }]))
    input.clips.push({ ...input.clips[0], id: 'other', frames: [frame(setPixels(new Uint8Array(64), 8, 8, [{ x: 5, y: 5, colorIndex: 1 }]))] })
    expect(lintAsset(input, { ...style(), outlineRule: 'none' })).toEqual([])
    input.pivot.x = -1
    expect(lintAsset(input, style()).filter(issue => issue.code === 'PIVOT_DRIFT')).toHaveLength(2)
  })

  it('distinguishes all L rotations from solid 2x2 blocks', () => {
    for (let missing = 0; missing < 4; missing++) {
      const input = asset()
      const points = [{ x: 2, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 3 }, { x: 3, y: 3 }]
      input.clips[0].frames[0] = frame(setPixels(new Uint8Array(64), 8, 8, points.filter((_, i) => i !== missing).map(p => ({ ...p, colorIndex: 1 }))))
      expect(lintAsset(input, style()).find(issue => issue.code === 'DOUBLES_DETECTED')?.points).toContainEqual({ x: 2, y: 2 })
    }
    const input = asset()
    input.clips[0].frames[0].layers[0].pixels.set([1, 1], 2 * 8 + 2)
    input.clips[0].frames[0].layers[0].pixels.set([1, 1], 3 * 8 + 2)
    expect(lintAsset(input, style()).some(issue => issue.code === 'DOUBLES_DETECTED')).toBe(false)
  })

  it('accepts selective outline coverage for both material ramps', () => {
    const input = asset()
    const source = setPixels(new Uint8Array(64), 8, 8, [{ x: 2, y: 2, colorIndex: 3 }, { x: 5, y: 5, colorIndex: 6 }])
    input.clips[0].frames[0] = frame(autoOutline(source, 8, 8, { mode: 'colored-sel-out', palette: flattenRamps(style().ramps) }))
    expect(lintAsset(input, style()).some(issue => issue.code === 'BROKEN_OUTLINE')).toBe(false)
  })
})

describe('ASCII transport and RGBA mapping boundaries', () => {
  it('uses direct tokens, absolute rulers, and clipped negative ROIs', () => {
    const pixels = Uint8Array.from([0, 1, 9, 10, 35, 36, 61, 0])
    const text = serializeRegionToAscii(pixels, 8, 1)
    expect(text.split('\n')[1].trim().split(/\s+/)).toEqual(['0', '|', '.', '1', '9', 'A', 'Z', 'a', 'z', '.'])
    const clipped = serializeRegionToAscii(pixels, 8, 1, { x: -1, y: 0, w: 3, h: 1 })
    expect(clipped.split('\n')[0].trim().split(/\s+/)).toEqual(['Y\\X', '|', '0', '1'])
    expect(() => serializeRegionToAscii(pixels, 8, 1, { x: 8, y: 0, w: 1, h: 1 })).toThrow()
  })

  it('represents all 255 colors with reversible single-character legend pages', () => {
    const pixels = Uint8Array.from({ length: 256 }, (_, index) => index)
    const ascii = serializeRegionToAscii(pixels, 128, 2)
    const indices = [...ascii.matchAll(/(?:^|\s)[1-9A-Za-z]=(\d+)/gm)].map(match => Number(match[1]))
    expect(indices.sort((a, b) => a - b)).toEqual(Array.from({ length: 255 }, (_, i) => i + 1))
    expect(ascii).toContain('Palette page 5/5')
  })

  it('maps 128x128 opaque RGBA to its allocated exact index without input mutation', () => {
    const palette = flattenRamps([{ id: 'red', name: 'Red', colors: ['#ff0000'], indices: [255] }])
    const rgba = new Uint8ClampedArray(128 * 128 * 4)
    for (let i = 0; i < rgba.length; i += 4) { rgba[i] = 255; rgba[i + 3] = 255 }
    const before = rgba.slice()
    const result = mapRgbaToPalette(rgba, 128, 128, 128, 128, palette)
    expect(result.pixels.every(index => index === 255)).toBe(true)
    expect(result.asciiDraft).toContain('1=255')
    expect(rgba).toEqual(before)
  })

  it('uses nearest RGBA distance and a deterministic transparency threshold', () => {
    const palette = flattenRamps([{ id: 'r', name: 'R', colors: ['#ff0000', '#00ff00', '#ff000080'] }])
    const rgba = Uint8ClampedArray.from([250, 5, 1, 255, 0, 249, 0, 255, 255, 0, 0, 128, 255, 0, 0, 127])
    expect(mapRgbaToPalette(rgba, 4, 1, 4, 1, palette).pixels).toEqual(Uint8Array.from([1, 2, 3, 0]))
    expect(() => mapRgbaToPalette(rgba, 4, 1, 129, 1, palette)).toThrow()
  })
})
