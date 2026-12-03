import { describe, expect, it } from 'vitest'
import { executeCommand, validateProject } from '../command-bus'
import { extractRampsFromRgba, flattenRamps, luminance, parseHex, validateStyleContract } from '../palette'
import { generateStylePreviewPixels, STYLE_PRESETS } from '../presets'
import type { Project, StyleContract } from '../types'

const style = (): StyleContract => ({
  perspective: 'top-down', outlineRule: 'colored-sel-out', lightDirection: 'top-left',
  shadingStyle: 'cel', baseTileSize: 128, promptNotes: 'Keep silhouettes readable.',
  ramps: [{ id: 'gray', name: 'Gray', colors: ['#111111', '#eeeeee'] },
    { id: 'red', name: 'Red', colors: ['#770000', '#ff7777'] }],
})
const project = (): Project => ({
  id: 'p', name: 'Test', createdAt: 'start', updatedAt: 'start', styleContract: style(), folders: [], assets: [],
})
const asset = (width = 128, height = 128) => executeCommand(project(), {
  id: 'create', actor: 'human', type: 'CREATE_ASSET', payload: { id: 'a', name: 'Asset', width, height },
}).nextState

describe('curated style presets', () => {
  it('contains exactly 21 distinct presets including monochrome and 128px RTS', () => {
    expect(STYLE_PRESETS).toHaveLength(21)
    expect(new Set(STYLE_PRESETS.map(preset => preset.id)).size).toBe(21)
    expect(new Set(STYLE_PRESETS.map(preset => preset.name)).size).toBe(21)
    expect(STYLE_PRESETS.find(preset => preset.id === 'one-bit')?.styleContract.ramps.flatMap(r => r.colors)).toHaveLength(2)
    expect(STYLE_PRESETS.find(preset => preset.id === 'fantasy-rts')?.styleContract.baseTileSize).toBe(128)
  })
  it.each(STYLE_PRESETS)('$id validates and produces a deterministic indexed 16x16 preview', ({ styleContract }) => {
    expect(() => validateStyleContract(styleContract)).not.toThrow()
    expect(styleContract.promptNotes.length).toBeGreaterThan(100)
    const before = JSON.stringify(styleContract)
    const preview = generateStylePreviewPixels(styleContract)
    const palette = flattenRamps(styleContract.ramps)
    expect(preview).toBeInstanceOf(Uint8Array)
    expect(preview).toHaveLength(256)
    expect(preview.some(Boolean)).toBe(true)
    expect([...preview].every(index => index === 0 || palette.colors[index] !== null)).toBe(true)
    expect(generateStylePreviewPixels(styleContract)).toEqual(preview)
    expect(JSON.stringify(styleContract)).toBe(before)
  })
})

describe('palette allocation and live recolor', () => {
  it('flattens ramps with transparent slot zero and reverse darkest-index lookup', () => {
    const palette = flattenRamps(style().ramps)
    expect(palette.colors).toHaveLength(256)
    expect(palette.rgba[0]).toEqual([0, 0, 0, 0])
    expect(palette.colors.slice(0, 5)).toEqual([null, '#111111', '#eeeeee', '#770000', '#ff7777'])
    expect(palette.getRampForIndex(4)).toMatchObject({ darkestIndex: 3, colorOffset: 1, indices: [3, 4] })
    expect(palette.getRampForIndex(0)).toBeUndefined()
    expect(flattenRamps([{ id: 's', name: 'Sparse', colors: ['#123'], indices: [255] }]).colors[255]).toBe('#112233')
  })
  it('recolors every reference without changing pixel bytes or existing allocations', () => {
    let state = asset()
    state = executeCommand(state, { id: 'paint', actor: 'agent', type: 'SET_PIXELS', assetId: 'a',
      payload: { pixels: [{ x: 127, y: 127, colorIndex: 2 }] } }).nextState
    state = executeCommand(state, { id: 'clone', actor: 'human', type: 'CLONE_FRAME', assetId: 'a', payload: { id: 'f2' } }).nextState
    const before = state.assets[0].clips[0].frames.map(frame => frame.layers[0].pixels.slice())
    const requested = style()
    requested.ramps[0].colors[1] = '#00ff00'
    requested.ramps[0].colors.push('#ffffff')
    const result = executeCommand(state, { id: 'recolor', actor: 'human', type: 'UPDATE_STYLE_CONTRACT', payload: requested })
    const palette = flattenRamps(result.nextState.styleContract.ramps)
    expect(palette.colors[2]).toBe('#00ff00')
    expect(palette.colors[3]).toBe('#770000')
    expect(result.nextState.styleContract.ramps.map(ramp => ramp.indices)).toEqual([[1, 2, 5], [3, 4]])
    expect(result.nextState.assets).toEqual(state.assets)
    result.nextState.assets[0].clips[0].frames.forEach((frame, i) => expect(frame.layers[0].pixels).toEqual(before[i]))
    expect(flattenRamps(state.styleContract.ramps).colors[2]).toBe('#eeeeee')
    expect(executeCommand(result.nextState, JSON.parse(JSON.stringify(result.inverseCommand))).nextState).toEqual(state)
  })
  it.each(['remove', 'reorder', 'reassign'] as const)('rejects live swatch allocation changes: %s', action => {
    const requested = style()
    if (action === 'remove') requested.ramps[0].colors.pop()
    if (action === 'reorder') requested.ramps.reverse()
    if (action === 'reassign') requested.ramps[0].indices = [2, 1]
    expect(() => executeCommand(asset(), { id: 'bad', actor: 'agent', type: 'UPDATE_STYLE_CONTRACT', payload: requested })).toThrow()
  })
  it('rejects overflowing, duplicate, reserved, or fully transparent allocations', () => {
    for (const ramp of [
      { colors: Array(256).fill('#111111') }, { colors: ['#111111', '#eeeeee'], indices: [1, 1] },
      { colors: ['#111111'], indices: [0] }, { colors: ['#00000000'] },
    ]) expect(() => flattenRamps([{ id: 'bad', name: 'Bad', ...ramp }])).toThrow()
  })
  it('quantizes deterministically, ignores transparency, and sorts extracted ramps by luminance', () => {
    const rgba = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255, 240, 0, 0, 255, 0, 255, 0, 0])
    const ramps = extractRampsFromRgba(rgba, 4, 1, 2)
    expect(ramps).toEqual(extractRampsFromRgba(rgba, 4, 1, 2))
    expect(ramps.flatMap(ramp => ramp.colors).length).toBeLessThanOrEqual(2)
    for (const ramp of ramps) {
      const values = ramp.colors.map(hex => luminance(parseHex(hex)))
      expect(values).toEqual(values.slice().sort((a, b) => a - b))
    }
    expect(extractRampsFromRgba(new Uint8ClampedArray(4), 1, 1, 255)).toEqual([])
    expect(() => extractRampsFromRgba(rgba, 4, 1, 256)).toThrow()
  })
})

describe('asset dimensions', () => {
  it.each([[8, 128], [128, 8], [128, 128], [9, 17]])('accepts independent %ix%i dimensions', (width, height) => {
    const state = asset(width, height)
    expect(() => validateProject(state)).not.toThrow()
    expect(state.assets[0].clips[0].frames[0].layers[0].pixels).toHaveLength(width * height)
  })
  it.each([[7, 128], [128, 129], [8.5, 16], [16, 0]])('rejects invalid %ix%i assets', (width, height) => {
    expect(() => asset(width, height)).toThrow()
  })
  it('rejects mismatched byte buffers and unknown palette indices', () => {
    const state = asset()
    state.assets[0].clips[0].frames[0].layers[0].pixels = new Uint8Array(128)
    expect(() => validateProject(state)).toThrow(/length/)
    state.assets[0].clips[0].frames[0].layers[0].pixels = new Uint8Array(16384).fill(255)
    expect(() => validateProject(state)).toThrow(/palette index/)
  })
})
