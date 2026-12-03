import { describe, expect, it } from 'vitest'
import { executeCommand, HistoryManager } from '../command-bus'
import { hydrateProject, serializeProject } from '../types'
import type { Command } from '../command-bus'
import type { Project } from '../types'

function fixture(width = 8, height = 8): Project {
  const state: Project = { id: 'p', name: 'Test', createdAt: 'start', updatedAt: 'start', folders: [], assets: [],
    styleContract: { perspective: 'top-down', outlineRule: 'black', lightDirection: 'top-left', shadingStyle: 'cel',
      baseTileSize: 8, promptNotes: '', ramps: [{ id: 'r', name: 'Red', colors: ['#000000', '#ff0000'] }] } }
  return executeCommand(state, { id: 'create', actor: 'human', type: 'CREATE_ASSET', payload: { id: 'a', name: 'Asset', width, height } }).nextState
}
const bytes = (state: Project) => state.assets[0].clips[0].frames[0].layers[0].pixels
const drawing: Command[] = [
  { id: 'pixels', actor: 'human', type: 'SET_PIXELS', payload: { pixels: [{ x: 0, y: 0, colorIndex: 2 }], symmetry: { axis: 'both', centerMode: 'even' } } },
  { id: 'line', actor: 'agent', type: 'DRAW_LINE', payload: { from: { x: 1, y: 1 }, to: { x: 6, y: 6 }, colorIndex: 2 } },
  { id: 'rect', actor: 'human', type: 'DRAW_RECT', payload: { region: { x: 1, y: 1, w: 4, h: 3 }, colorIndex: 2, filled: true } },
  { id: 'circle', actor: 'agent', type: 'DRAW_CIRCLE', payload: { center: { x: 4, y: 4 }, radius: 2, colorIndex: 2 } },
  { id: 'polygon', actor: 'human', type: 'FILL_POLYGON', payload: { vertices: [{ x: 1, y: 1 }, { x: 6, y: 1 }, { x: 3, y: 6 }], colorIndex: 2 } },
  { id: 'fill', actor: 'agent', type: 'FLOOD_FILL', payload: { start: { x: 0, y: 0 }, colorIndex: 2 } },
  { id: 'outline', actor: 'human', type: 'AUTO_OUTLINE', payload: { mode: 'black', colorIndex: 1 } },
  { id: 'shift', actor: 'agent', type: 'SHIFT_REGION', payload: { region: { x: 1, y: 1, w: 6, h: 6 }, dx: 1, dy: -1, wrap: true } },
]
const structural: Command[] = [
  { id: 'root', actor: 'human', type: 'CREATE_FOLDER', payload: { id: 'root', name: 'Root' } },
  { id: 'child', actor: 'agent', type: 'CREATE_FOLDER', payload: { id: 'child', name: 'Child', parentId: 'root' } },
  { id: 'grand', actor: 'human', type: 'CREATE_FOLDER', payload: { id: 'grand', name: 'Grandchild', parentId: 'child' } },
  { id: 'meta', actor: 'agent', type: 'UPDATE_ASSET_META', payload: { name: 'Hero', folderId: 'child', width: 16, height: 8 } },
  { id: 'second', actor: 'human', type: 'CREATE_ASSET', payload: { id: 'z', name: 'Second', width: 8, height: 8 } },
  { id: 'run', actor: 'agent', type: 'CREATE_CLIP', payload: { id: 'run', name: 'Run' } },
  { id: 'fps', actor: 'human', type: 'UPDATE_CLIP', clipId: 'run', payload: { fps: 24, loop: false } },
  { id: 'frame', actor: 'agent', type: 'ADD_FRAME', clipId: 'run', payload: { id: 'f2' } },
  { id: 'clone', actor: 'human', type: 'CLONE_FRAME', clipId: 'run', payload: { id: 'clone', sourceIndex: 0, index: 1 } },
  { id: 'order', actor: 'agent', type: 'REORDER_FRAME', clipId: 'run', payload: { fromIndex: 0, toIndex: 2 } },
  { id: 'drop-frame', actor: 'human', type: 'DELETE_FRAME', clipId: 'run', frameIndex: 1, payload: {} },
  { id: 'layer', actor: 'agent', type: 'ADD_LAYER', clipId: 'run', payload: { id: 'top', name: 'Top', opacity: 0.5 } },
  { id: 'lock', actor: 'human', type: 'UPDATE_LAYER', clipId: 'run', layerId: 'top', payload: { locked: true, visible: false } },
  { id: 'drop-layer', actor: 'agent', type: 'DELETE_LAYER', clipId: 'run', layerId: 'top', payload: {} },
  { id: 'drop-clip', actor: 'human', type: 'DELETE_CLIP', clipId: 'run', payload: {} },
  { id: 'drop-folder', actor: 'agent', type: 'DELETE_FOLDER', payload: { id: 'child' } },
  { id: 'drop-asset', actor: 'human', type: 'DELETE_ASSET', assetId: 'z', payload: {} },
]

describe('serializable command bus', () => {
  it('executes every structural command immutably with JSON-safe exact inverses', () => {
    let state = fixture()
    for (const command of structural) {
      const before = serializeProject(state)
      const result = executeCommand(state, { ...command, assetId: command.assetId ?? 'a' })
      expect(serializeProject(state)).toEqual(before)
      expect(executeCommand(result.nextState, JSON.parse(JSON.stringify(result.inverseCommand))).nextState).toEqual(state)
      state = result.nextState
    }
    expect(state.assets.map(asset => asset.id)).toEqual(['a'])
    expect(state.assets[0]).toMatchObject({ name: 'Hero', width: 16, height: 8, folderId: 'root' })
    expect(state.folders).toEqual([{ id: 'root', name: 'Root', parentId: null }, { id: 'grand', name: 'Grandchild', parentId: 'root' }])
    expect(state.updatedAt).toBe('start')
  })
  it.each(drawing)('$type copies the target buffer and restores all 128x128 bytes', command => {
    const state = executeCommand(fixture(128, 128), { id: 'seed', actor: 'agent', type: 'SET_PIXELS', assetId: 'a',
      payload: { pixels: [{ x: 3, y: 3, colorIndex: 2 }] } }).nextState
    const before = bytes(state).slice()
    const result = executeCommand(state, { ...command, assetId: 'a' })
    expect(bytes(state)).toEqual(before)
    expect(bytes(result.nextState)).not.toBe(bytes(state))
    expect(bytes(result.nextState)).not.toEqual(before)
    expect(bytes(executeCommand(result.nextState, result.inverseCommand).nextState)).toEqual(before)
  })
  it.each(drawing)('rejects $type on locked layers without mutation', command => {
    const state = executeCommand(fixture(), { id: 'lock', actor: 'human', type: 'UPDATE_LAYER', assetId: 'a', payload: { locked: true } }).nextState
    const before = serializeProject(state)
    expect(() => executeCommand(state, { ...command, assetId: 'a' })).toThrow(/locked/)
    expect(serializeProject(state)).toEqual(before)
  })
  it.each(['DELETE_CLIP', 'DELETE_FRAME', 'DELETE_LAYER'] as const)('retains the last child for %s', type => {
    expect(() => executeCommand(fixture(), { id: 'last', actor: 'human', type, assetId: 'a', payload: {} })).toThrow(/at least one/)
  })
  it('rejects non-JSON payloads and preserves indexed bytes through archive transport', () => {
    const state = fixture()
    const invalid = { ...drawing[0], assetId: 'a', payload: { pixels: new Uint8Array(4) } } as unknown as Command
    expect(() => executeCommand(state, invalid)).toThrow(/JSON/)
    const painted = executeCommand(state, { ...drawing[0], assetId: 'a' }).nextState
    const restored = hydrateProject(JSON.parse(JSON.stringify(serializeProject(painted))))
    expect(bytes(restored)).toBeInstanceOf(Uint8Array)
    expect(restored).toEqual(painted)
    expect(bytes(restored)).not.toBe(bytes(painted))
  })
})

describe('shared human/agent history', () => {
  it('undoes and redoes mixed commands byte-exactly, including structure, palette, and timestamps', () => {
    const history = new HistoryManager()
    let state = fixture(128, 128)
    const snapshots = [serializeProject(state)]
    const commands: Command[] = [...drawing,
      { id: 'clone', actor: 'human', type: 'CLONE_FRAME', payload: { id: 'f2' } },
      { id: 'remove', actor: 'agent', type: 'DELETE_FRAME', frameIndex: 0, payload: {} },
      { id: 'recolor', actor: 'human', type: 'UPDATE_STYLE_CONTRACT', payload: { ramps: [{ id: 'r', name: 'Red', colors: ['#000000', '#00ff00'] }] } },
    ]
    commands.forEach((command, i) => {
      state = history.execute(state, { ...command, assetId: 'a', timestamp: `time-${i}` })
      snapshots.push(serializeProject(state))
    })
    for (let i = commands.length - 1; i >= 0; i--) {
      state = history.undo(state)
      expect(serializeProject(state)).toEqual(snapshots[i])
      expect(bytes(state)).toBeInstanceOf(Uint8Array)
    }
    expect(history.canUndo).toBe(false)
    for (let i = 1; i < snapshots.length; i++) {
      state = history.redo(state)
      expect(serializeProject(state)).toEqual(snapshots[i])
      expect(bytes(state)).toEqual(Uint8Array.from(snapshots[i].assets[0].clips[0].frames[0].layers[0].pixels))
    }
    expect(history.canRedo).toBe(false)
    expect(history.redo(state)).toBe(state)
  })
  it('bounds history, discards redo branches, and clears both stacks', () => {
    const history = new HistoryManager(2)
    let state = fixture()
    for (const command of drawing.slice(0, 3)) state = history.execute(state, { ...command, assetId: 'a' })
    expect(history.undoCount).toBe(2)
    state = history.undo(history.undo(state))
    expect(history.undo(state)).toBe(state)
    expect(history.redoCount).toBe(2)
    history.execute(state, { ...drawing[0], assetId: 'a' })
    expect(history.canRedo).toBe(false)
    history.clear()
    expect([history.undoCount, history.redoCount]).toEqual([0, 0])
    expect(() => new HistoryManager(0)).toThrow()
  })
})
