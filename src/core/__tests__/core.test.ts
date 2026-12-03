import { describe, expect, it } from 'vitest'
import { assertBuffer, assertDimensions, hydrateProject, serializeProject } from '../types'
import { extractRampsFromRgba, flattenRamps, luminance, parseHex, stabilizeStyleContract, validateStyleContract } from '../palette'
import { project, style } from './fixtures'

describe('headless project schema and palette', () => {
  it('round-trips 128x128 index buffers through JSON, without encoded images', () => {
    const state = project(128, 128)
    const buffer = state.assets[0].clips[0].frames[0].layers[0].pixels
    buffer[16383] = 6
    const json = JSON.stringify(serializeProject(state))
    const restored = hydrateProject(JSON.parse(json))
    expect(restored).toEqual(state)
    expect(restored.assets[0].clips[0].frames[0].layers[0].pixels).toBeInstanceOf(Uint8Array)
    expect(json).not.toMatch(/base64|data:image/)
  })

  it.each([8, 16, 32, 64, 128])('supports %ix128 assets', width => {
    expect(() => assertDimensions(width, 128, 8)).not.toThrow()
    expect(() => assertBuffer(new Uint8Array(width * 128), width, 128)).not.toThrow()
  })

  it.each([[7, 8], [129, 8], [8, 129], [8.5, 8], [NaN, 8], [8, 0]])('rejects invalid asset dimensions %s', (w, h) => {
    expect(() => assertDimensions(w, h, 8)).toThrow()
  })

  it('rejects bad buffer lengths and lossy byte hydration', () => {
    expect(() => assertBuffer(new Uint8Array(63), 8, 8)).toThrow()
    const json = serializeProject(project())
    json.assets[0].clips[0].frames[0].layers[0].pixels[0] = 256
    expect(() => hydrateProject(json)).toThrow()
  })

  it('flattens exactly 256 slots and reverse maps each ramp and darkest index', () => {
    const palette = flattenRamps(style().ramps)
    expect(palette.colors).toHaveLength(256)
    expect(palette.rgba).toHaveLength(256)
    expect(palette.colors[0]).toBeNull()
    expect(palette.rgba[0]).toEqual([0, 0, 0, 0])
    expect(palette.colors[6]).toBe('#88bbff')
    expect(palette.colors[7]).toBeNull()
    expect(palette.getRampForIndex(0)).toBeUndefined()
    expect(palette.getRampForIndex(6)).toMatchObject({ darkestIndex: 4, colorOffset: 2, indices: [4, 5, 6] })
    expect(palette.getRampForIndex(6)?.ramp.id).toBe('blue')
  })

  it('handles all 255 allocated colors including explicit sparse indices', () => {
    const full = flattenRamps([{ id: 'all', name: 'All', colors: Array(255).fill('#123456') }])
    expect(full.getRampForIndex(255)?.darkestIndex).toBe(1)
    const sparse = flattenRamps([{ id: 'a', name: 'A', colors: ['#abc'], indices: [255] },
      { id: 'b', name: 'B', colors: ['#1234'] }])
    expect(sparse.colors[255]).toBe('#aabbcc')
    expect(sparse.rgba[1]).toEqual([17, 34, 51, 68])
  })

  it('rejects overflow, duplicate IDs/indices, empty ramps, and transparent swatches', () => {
    for (const ramps of [[], [{ id: 'x', name: 'X', colors: [] }],
      [{ id: 'x', name: 'X', colors: Array(256).fill('#fff') }],
      [{ id: 'x', name: 'X', colors: ['#00000000'] }],
      [{ id: 'x', name: 'X', colors: ['#000'], indices: [0] }],
      [{ id: 'x', name: 'X', colors: ['#000', '#fff'], indices: [1, 1] }],
      [{ id: 'x', name: 'X', colors: ['#000'], indices: [] }],
      [{ id: 'x', name: 'X', colors: ['#000'] }, { id: 'x', name: 'X', colors: ['#fff'] }]]) {
      expect(() => flattenRamps(ramps)).toThrow()
    }
    expect(() => parseHex('red')).toThrow()
  })

  it('appends into earlier ramps without shifting later ramp indices', () => {
    const previous = style(); const requested = style()
    requested.ramps[0].colors.push('#fff')
    requested.ramps.push({ id: 'green', name: 'Green', colors: ['#050', '#afa'] })
    const stable = stabilizeStyleContract(previous, requested)
    expect(stable.ramps.map(ramp => ramp.indices)).toEqual([[1, 2, 3, 7], [4, 5, 6], [8, 9]])
    expect(previous).toEqual(style())
    expect(requested.ramps[0].indices).toBeUndefined()
    const edited = structuredClone(stable)
    edited.ramps[1].colors[1] = '#fff'
    expect(stabilizeStyleContract(stable, edited).ramps.map(ramp => ramp.indices)).toEqual(stable.ramps.map(ramp => ramp.indices))
  })

  it('rejects destructive allocation changes and invalid style fields', () => {
    const changed = style(); changed.ramps.reverse()
    expect(() => stabilizeStyleContract(style(), changed)).toThrow(/remove\/reorder/)
    const removed = style(); removed.ramps[0].colors.pop()
    expect(() => stabilizeStyleContract(style(), removed)).toThrow()
    const wrongSlot = style(); wrongSlot.ramps[0].indices = [7, 2, 3]
    expect(() => stabilizeStyleContract(style(), wrongSlot)).toThrow(/reassigned/)
    expect(() => validateStyleContract({ ...style(), baseTileSize: 48 } as never)).toThrow()
    expect(() => validateStyleContract({ ...style(), perspective: 'unknown' } as never)).toThrow()
  })
})

describe('pure RGBA ramp extraction', () => {
  it('groups hues into separate dark-to-light ramps deterministically', () => {
    const input = Uint8ClampedArray.from([40, 0, 0, 255, 240, 30, 30, 255, 0, 0, 40, 255, 30, 30, 240, 255])
    const before = input.slice()
    const ramps = extractRampsFromRgba(input, 4, 1, 4)
    expect(ramps).toHaveLength(2)
    expect(ramps.flatMap(ramp => ramp.colors)).toHaveLength(4)
    for (const ramp of ramps) expect(ramp.colors.map(hex => luminance(parseHex(hex)))).toEqual(ramp.colors.map(hex => luminance(parseHex(hex))).sort((a, b) => a - b))
    expect(extractRampsFromRgba(input, 4, 1, 4)).toEqual(ramps)
    expect(input).toEqual(before)
    expect(flattenRamps(ramps).colors.filter(Boolean)).toHaveLength(4)
  })

  it('uses weighted quantization, ignores transparent RGB, and bounds the color budget', () => {
    const rgba = new Uint8ClampedArray(128 * 128 * 4)
    for (let i = 0; i < 128 * 128; i++) rgba.set([i % 256, Math.floor(i / 64), i % 127, 255], i * 4)
    expect(extractRampsFromRgba(rgba, 128, 128, 12).flatMap(r => r.colors).length).toBeLessThanOrEqual(12)
    expect(extractRampsFromRgba(Uint8ClampedArray.from([255, 0, 0, 0]), 1, 1, 3)).toEqual([])
    const weighted = extractRampsFromRgba(Uint8ClampedArray.from([0, 0, 0, 255, 0, 0, 0, 255, 240, 240, 240, 255]), 3, 1, 1)
    expect(weighted[0].colors).toEqual(['#505050'])
  })

  it('rejects bad RGBA sizes and invalid maxColors', () => {
    expect(() => extractRampsFromRgba(new Uint8ClampedArray(3), 1, 1, 4)).toThrow()
    for (const count of [0, 256, 1.5]) expect(() => extractRampsFromRgba(new Uint8ClampedArray(4), 1, 1, count)).toThrow()
  })
})
