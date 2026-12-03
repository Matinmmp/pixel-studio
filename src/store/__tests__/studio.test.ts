import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Project } from '../../core/types'
import { flattenRamps } from '../../core/palette'
import { STYLE_PRESETS } from '../../core/presets'
import { loadProject, saveProject } from '../db'
import { useStudioStore } from '../useStudioStore'
import { saveProjectNow } from '../projectPersistence'

vi.mock('../db', () => {
  const records = new Map<string, Project>()
  return {
    saveProject: vi.fn(async (project: Project) => { records.set(project.id, structuredClone(project)) }),
    loadProject: vi.fn(async (id: string) => records.get(id)),
    deleteProject: vi.fn(async (id: string) => { records.delete(id) }),
  }
})

const state = () => useStudioStore.getState()
const target = () => ({ assetId: state().activeAssetId!, clipId: state().activeClipId!, frameIndex: 0, layerId: state().activeLayerId! })
beforeEach(async () => {
  vi.useFakeTimers()
  state().closeProject()
  await state().createNewProject('Studio test', structuredClone(STYLE_PRESETS[0].styleContract))
})
afterEach(() => { vi.runAllTimers(); state().closeProject(); vi.useRealTimers() })

it('reconciles layer and asset selection through deletion and history', () => {
  expect(state().canUndo).toBe(false)
  state().dispatchCommand({ id: 'add', type: 'ADD_LAYER', actor: 'human', ...target(), payload: { id: 'top', name: 'Top' } })
  state().setActiveLayer('top')
  state().dispatchCommand({ id: 'delete', type: 'DELETE_LAYER', actor: 'human', ...target(), payload: {} })
  expect(state().activeLayerId).not.toBe('top')
  expect(state().canUndo).toBe(true)
  state().undo()
  expect(state().canRedo).toBe(true)
  state().setActiveLayer('top')
  const assetId = state().activeAssetId!
  state().dispatchCommand({ id: 'delete-asset', type: 'DELETE_ASSET', actor: 'human', assetId, payload: {} })
  expect(state().activeAssetId).toBeNull()
  expect(state().activeLayerId).toBeNull()
  state().undo()
  expect(state().activeAssetId).toBe(assetId)
  expect(state().activeLayerId).toBe('top')
  state().redo()
  expect(state().activeClipId).toBeNull()
})

it('keeps live recolors and appended colors on commands with identical pixel bytes', () => {
  state().dispatchCommand({ id: 'pixel', type: 'SET_PIXELS', actor: 'human', ...target(), payload: { pixels: [{ x: 0, y: 0, colorIndex: 1 }] } })
  const before = state().project!
  const pixels = before.assets[0].clips[0].frames[0].layers[0].pixels
  const ramps = before.styleContract.ramps.map((ramp, r) => r === 0 ? { ...ramp, colors: ramp.colors.map((hex, c) => c === 0 ? '#ff00aa' : hex) } : ramp)
  state().dispatchCommand({ id: 'recolor', type: 'UPDATE_STYLE_CONTRACT', actor: 'human', payload: { ramps } })
  expect(flattenRamps(state().project!.styleContract.ramps).colors[1]).toBe('#ff00aa')
  expect(state().project!.assets[0].clips[0].frames[0].layers[0].pixels).toBe(pixels)
  const allocated = flattenRamps(state().project!.styleContract.ramps).colors
  const current = state().project!.styleContract.ramps
  state().dispatchCommand({ id: 'append', type: 'UPDATE_STYLE_CONTRACT', actor: 'human', payload: {
    ramps: current.map((ramp, r) => r === 0 ? { ...ramp, colors: [...ramp.colors, '#ffffff'] } : ramp),
  } })
  allocated.forEach((hex, index) => { if (hex) expect(flattenRamps(state().project!.styleContract.ramps).colors[index]).toBe(hex) })
  state().undo(); state().undo()
  expect(flattenRamps(state().project!.styleContract.ramps).colors[1]).not.toBe('#ff00aa')
  expect(pixels[0]).toBe(1)
})

it('maps volatile references, clamps controls, and persists only indexed project data', async () => {
  const project = state().project!
  state().setZoom(1000); state().setPan({ x: 20, y: -5 }); state().setActiveTool('bucket')
  expect(state().zoom).toBe(48)
  state().setZoom(-100)
  expect(state().zoom).toBe(1)
  state().setReferenceFromImage(new Uint8ClampedArray([255, 255, 255, 255]), 1, 1, 'https://example.test/reference')
  expect(state().referenceOverlay?.draftPixels).toBeInstanceOf(Uint8Array)
  expect(state().referenceOverlay?.draftPixels?.length).toBe(project.assets[0].width * project.assets[0].height)
  expect(state().referenceOverlay?.asciiDraft).toContain('X')
  state().updateReferenceOverlay({ opacity: 2, visible: false })
  expect(state().referenceOverlay?.opacity).toBe(1)
  state().dispatchCommand({ id: 'folder', type: 'CREATE_FOLDER', actor: 'human', payload: { id: 'folder', name: 'Folder' } })
  await vi.runAllTimersAsync()
  const saved = vi.mocked(saveProject).mock.calls.at(-1)![0]
  expect(saved).not.toHaveProperty('referenceOverlay')
  expect(saved.assets[0].clips[0].frames[0].layers[0].pixels).toBeInstanceOf(Uint8Array)
  await state().openProject(project.id)
  expect(loadProject).toHaveBeenCalledWith(project.id)
  expect(state().referenceOverlay).toBeNull()
  expect(state().activeTool).toBe('pencil')
  expect(state().canUndo).toBe(false)
})

it('does not cancel one project save when another project is edited', async () => {
  const firstId = state().project!.id
  state().dispatchCommand({ id: 'first', type: 'CREATE_FOLDER', actor: 'human', payload: { id: 'first', name: 'First' } })
  await state().createNewProject('Second', structuredClone(STYLE_PRESETS[0].styleContract))
  const secondId = state().project!.id
  state().dispatchCommand({ id: 'second', type: 'CREATE_FOLDER', actor: 'human', payload: { id: 'second', name: 'Second' } })
  await vi.runAllTimersAsync()
  expect((await loadProject(firstId))?.folders.some(folder => folder.id === 'first')).toBe(true)
  expect((await loadProject(secondId))?.folders.some(folder => folder.id === 'second')).toBe(true)
})

it('flushes the latest project immediately without replaying an older pending save', async () => {
  state().dispatchCommand({ id: 'save-first', type: 'CREATE_FOLDER', actor: 'human', payload: { id: 'a', name: 'A' } })
  state().dispatchCommand({ id: 'save-latest', type: 'CREATE_FOLDER', actor: 'human', payload: { id: 'b', name: 'B' } })
  const calls = vi.mocked(saveProject).mock.calls.length
  await saveProjectNow(state().project!)
  expect(vi.mocked(saveProject).mock.calls.length).toBe(calls + 1)
  expect((await loadProject(state().project!.id))?.folders.some(folder => folder.id === 'b')).toBe(true)
  await vi.runAllTimersAsync()
  expect(vi.mocked(saveProject).mock.calls.length).toBe(calls + 1)
})
