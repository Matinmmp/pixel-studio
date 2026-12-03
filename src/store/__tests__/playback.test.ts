import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { STYLE_PRESETS } from '../../core/presets'
import { saveProject } from '../db'
import { useStudioStore } from '../useStudioStore'

vi.mock('../db', () => ({ saveProject: vi.fn(async () => {}), loadProject: vi.fn(), deleteProject: vi.fn() }))
const state = () => useStudioStore.getState()
const asset = () => state().project!.assets.find(a => a.id === state().activeAssetId)!
const clip = () => asset().clips.find(c => c.id === state().activeClipId)!
const target = () => ({ assetId: asset().id, clipId: clip().id, frameIndex: state().activeFrameIndex })
const clone = (id: string) => state().dispatchCommand({ id, type: 'CLONE_FRAME', actor: 'human', ...target(), payload: { id } })

beforeEach(async () => {
  vi.useFakeTimers()
  state().closeProject()
  await state().createNewProject('Timeline', structuredClone(STYLE_PRESETS[0].styleContract))
})
afterEach(() => { vi.runAllTimers(); state().closeProject(); vi.useRealTimers() })

it('loops with delayed multi-frame ticks and selects valid layers without creating history', () => {
  clone('second'); clone('third')
  state().setActiveFrameIndex(0)
  state().setIsPlaying(true)
  state().advancePlayback(5)
  expect(state().activeFrameIndex).toBe(2)
  expect(state().activeLayerId).toBe(clip().frames[2].layers[0].id)
  expect(state().isPlaying).toBe(true)
  expect(state().canRedo).toBe(false)
  state().undo()
  expect(clip().frames).toHaveLength(2)
  expect(state().isPlaying).toBe(false)
  expect(state().activeFrameIndex).toBe(1)
})

it('stops non-looping clips on the last frame and restarts them from frame zero', () => {
  clone('second'); clone('third')
  state().dispatchCommand({ id: 'loop', type: 'UPDATE_CLIP', actor: 'human', ...target(), payload: { loop: false } })
  state().setIsPlaying(true)
  state().advancePlayback(20)
  expect(state().activeFrameIndex).toBe(2)
  expect(state().isPlaying).toBe(false)
  state().setIsPlaying(true)
  expect(state().activeFrameIndex).toBe(0)
  state().advancePlayback(1)
  expect(state().isPlaying).toBe(true)
  state().advancePlayback(1)
  expect(state().isPlaying).toBe(false)
})

it('handles a single non-looping frame and rejects invalid selections and ticks', () => {
  state().dispatchCommand({ id: 'loop', type: 'UPDATE_CLIP', actor: 'human', ...target(), payload: { loop: false } })
  state().setIsPlaying(true)
  state().advancePlayback(0.5)
  state().setActiveFrameIndex(-1); state().setActiveFrameIndex(99)
  state().selectClip('missing')
  expect(state().isPlaying).toBe(true)
  expect(state().activeFrameIndex).toBe(0)
  state().advancePlayback(1)
  expect(state().isPlaying).toBe(false)
})

it('pauses on clip/asset changes, manual frame selection, deletion, and project closure', () => {
  const idle = clip().id
  clone('second')
  state().dispatchCommand({ id: 'walk', type: 'CREATE_CLIP', actor: 'human', assetId: asset().id, payload: { id: 'walk', name: 'walk' } })
  state().setIsPlaying(true)
  state().selectClip('walk')
  expect(state().isPlaying).toBe(false)
  expect(state().activeFrameIndex).toBe(0)
  state().setIsPlaying(true)
  state().dispatchCommand({ id: 'delete-walk', type: 'DELETE_CLIP', actor: 'human', ...target(), payload: {} })
  expect(state().activeClipId).toBe(idle)
  expect(state().isPlaying).toBe(false)
  state().setIsPlaying(true); state().setActiveFrameIndex(1)
  expect(state().isPlaying).toBe(false)
  state().setIsPlaying(true); state().selectAsset(asset().id)
  expect(state().isPlaying).toBe(false)
  state().setIsPlaying(true); state().closeProject(); state().setIsPlaying(true)
  expect(state().isPlaying).toBe(false)
})

it('clones independent index buffers and preserves edits, pivot and ordering through history', async () => {
  const first = clip().frames[0]
  state().dispatchCommand({ id: 'draw', type: 'SET_PIXELS', actor: 'human', ...target(), layerId: first.layers[0].id,
    payload: { pixels: [{ x: 0, y: 0, colorIndex: 1 }] } })
  clone('second')
  state().setActiveFrameIndex(1)
  const copied = clip().frames[1].layers[0].pixels
  expect(copied).not.toBe(clip().frames[0].layers[0].pixels)
  state().dispatchCommand({ id: 'edit', type: 'SET_PIXELS', actor: 'human', ...target(), layerId: state().activeLayerId!,
    payload: { pixels: [{ x: 0, y: 0, colorIndex: 2 }] } })
  expect(clip().frames[0].layers[0].pixels[0]).toBe(1)
  expect(copied[0]).toBe(1)
  state().dispatchCommand({ id: 'move', type: 'REORDER_FRAME', actor: 'human', ...target(), payload: { fromIndex: 1, toIndex: 0 } })
  expect(clip().frames[0].id).toBe('second')
  state().dispatchCommand({ id: 'pivot', type: 'UPDATE_ASSET_META', actor: 'human', assetId: asset().id, payload: { pivot: { x: 2.5, y: 3 } } })
  state().undo()
  expect(asset().pivot).toEqual({ x: asset().width / 2, y: asset().height })
  state().redo()
  expect(asset().pivot).toEqual({ x: 2.5, y: 3 })
  state().setIsPlaying(true)
  await vi.runAllTimersAsync()
  const saved = vi.mocked(saveProject).mock.calls.at(-1)![0]
  expect(saved).not.toHaveProperty('isPlaying')
  expect(saved.assets[0].clips[0].frames[0].layers[0].pixels).toBeInstanceOf(Uint8Array)
})
