import { describe, expect, it } from 'vitest'
import { executeCommand, HistoryManager } from '../command-bus'
import type { Command } from '../command-bus'
import { bytes, command, pixels, project, style } from './fixtures'
import { flattenRamps } from '../palette'

describe('command validation and immutable failure', () => {
  const invalid: Command[] = [
    command('CREATE_ASSET', { id: 'asset', name: 'Duplicate', width: 8, height: 8 }),
    command('CREATE_FOLDER', { id: 'f', name: 'Folder', parentId: 'missing' }),
    command('CREATE_FOLDER', { id: 'f', name: 'Folder', parentId: 'f' }),
    command('DELETE_FOLDER', { id: 'missing' }),
    command('DELETE_ASSET', {}, { assetId: 'missing' }),
    command('UPDATE_ASSET_META', { folderId: 'missing' }),
    command('UPDATE_ASSET_META', { pivot: { x: -1, y: 0 } }),
    command('UPDATE_CLIP', { fps: 0 }),
    command('UPDATE_LAYER', { opacity: 1.1 }),
    command('ADD_LAYER', { id: 'layer', name: 'Duplicate' }),
    command('ADD_FRAME', { id: 'frame' }),
    command('CLONE_FRAME', { id: 'clone', sourceIndex: 99 }),
    command('REORDER_FRAME', { fromIndex: 0, toIndex: 1 }),
    command('SET_PIXELS', { pixels: [{ x: 0, y: 0, colorIndex: 255 }] }),
  ]
  it.each(invalid)('rejects invalid $type atomically', cmd => {
    const state = project(); const before = bytes(state)
    expect(() => executeCommand(state, cmd)).toThrow()
    expect(bytes(state)).toBe(before)
  })

  it('rejects malformed JSON, unknown actors/types, and invalid targets', () => {
    const state = project()
    const base = command('SET_PIXELS', { pixels: [] })
    for (const extra of [{ actor: 'other' }, { type: 'unknown' }, { frameIndex: -1 }, { layerId: 'missing' },
      { payload: null }, { payload: { pixels: [], other: undefined } }, { payload: { pixels: [], other: Infinity } },
      { payload: { pixels: [], other: new Date(0) } }]) {
      expect(() => executeCommand(state, { ...base, ...extra } as Command)).toThrow()
    }
    const cycle: Record<string, unknown> = {}; cycle.self = cycle
    expect(() => executeCommand(state, { ...base, payload: cycle } as Command)).toThrow(/cycles/)
  })

  it('ignores unknown external metadata keys so IDs and buffers stay protected', () => {
    const state = project()
    const cmd = command('UPDATE_ASSET_META', { name: 'Renamed', id: 'hijacked', clips: [] } as never)
    const next = executeCommand(state, cmd).nextState
    expect(next.assets[0].id).toBe('asset')
    expect(next.assets[0].name).toBe('Renamed')
    expect(next.assets[0].clips).toEqual(state.assets[0].clips)
  })

  it('resizes every layer using rows, clips without byte corruption, and undoes exactly', () => {
    const state = project()
    pixels(state)[7] = 2; pixels(state)[63] = 6
    const result = executeCommand(state, command('UPDATE_ASSET_META', { width: 128, height: 128 }))
    expect(pixels(result.nextState)[7]).toBe(2)
    expect(pixels(result.nextState)[7 * 128 + 7]).toBe(6)
    expect(pixels(result.nextState)).toHaveLength(16384)
    expect(bytes(executeCommand(result.nextState, result.inverseCommand).nextState)).toBe(bytes(state))
    const small = executeCommand(result.nextState, command('UPDATE_ASSET_META', { width: 8, height: 8 })).nextState
    expect(pixels(small)).toEqual(pixels(state))
  })
})

describe('project-wide live palette history', () => {
  it('recolors multiple assets/clips/frames without rewriting bytes and restores exact states', () => {
    let state = project(128, 128)
    pixels(state)[16383] = 6
    state = executeCommand(state, command('CLONE_FRAME', { id: 'second-frame' })).nextState
    state = executeCommand(state, command('CREATE_CLIP', { id: 'run', name: 'Run' })).nextState
    state = executeCommand(state, command('CREATE_ASSET', { id: 'second-asset', name: 'Other', width: 128, height: 128 })).nextState
    state = executeCommand(state, command('SET_PIXELS', { pixels: [{ x: 127, y: 127, colorIndex: 6 }] }, { assetId: 'second-asset', clipId: 'test:CREATE_ASSET:clip', layerId: 'test:CREATE_ASSET:layer' })).nextState
    const original = bytes(state)
    const history = new HistoryManager()
    const requested = style(); requested.ramps[1].colors[2] = '#ffffff'; requested.ramps[0].colors.push('#ffeedd')
    requested.ramps.push({ id: 'extra', name: 'Extra', colors: ['#252525'] })
    const next = history.execute(state, command('UPDATE_STYLE_CONTRACT', requested, { actor: 'agent' }))
    for (let a = 0; a < state.assets.length; a++) {
      expect(next.assets[a]).toBe(state.assets[a])
      for (let c = 0; c < state.assets[a].clips.length; c++) for (let f = 0; f < state.assets[a].clips[c].frames.length; f++) {
        expect(next.assets[a].clips[c].frames[f].layers[0].pixels).toBe(state.assets[a].clips[c].frames[f].layers[0].pixels)
      }
    }
    const palette = flattenRamps(next.styleContract.ramps)
    expect(palette.colors[6]).toBe('#ffffff')
    expect(next.styleContract.ramps.map(ramp => ramp.indices)).toEqual([[1, 2, 3, 7], [4, 5, 6], [8]])
    const changed = bytes(next)
    expect(bytes(history.undo(next))).toBe(original)
    state = history.redo(state)
    expect(bytes(state)).toBe(changed)
    expect(bytes(history.undo(state))).toBe(original)
  })

  it('leaves failed edits out of history', () => {
    const history = new HistoryManager()
    expect(() => history.execute(project(), command('UPDATE_CLIP', { fps: -1 }))).toThrow()
    expect(history.undoCount).toBe(0)
    expect(history.redoCount).toBe(0)
  })
})
