import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { STYLE_PRESETS } from '../../core/presets'
import { useStudioStore } from '../../store/useStudioStore'
import { handleMcpRequest as rpc } from '../mcpHandlers'

vi.mock('../../store/db', () => ({ saveProject: vi.fn(), loadProject: vi.fn(), deleteProject: vi.fn() }))
const state = () => useStudioStore.getState()
const pixels = () => state().project!.assets[0].clips[0].frames[0].layers[0].pixels
beforeEach(async () => {
  vi.useFakeTimers()
  state().closeProject()
  state().updateWizardDraft({ name: '', styleContract: structuredClone(STYLE_PRESETS[0].styleContract), referencePreviewUrl: null })
  await state().createNewProject('Bridge test', structuredClone(STYLE_PRESETS[0].styleContract))
})
afterEach(() => { vi.runAllTimers(); state().closeProject(); vi.useRealTimers(); vi.restoreAllMocks() })

it('returns a lightweight palette/tree and detached context without pixel buffers', () => {
  const brief = rpc('get_project_brief', {}) as { paletteLegend: { index: number; color: string }[]; name: string }
  expect(brief.paletteLegend[0]).toMatchObject({ index: 1 })
  expect(JSON.stringify(brief)).not.toMatch(/pixels|frames|Uint8Array/)
  brief.name = 'Changed'
  expect(state().project!.name).toBe('Bridge test')
  expect(rpc('get_active_context', {})).toEqual({ activeView: 'studio', activeAssetId: state().activeAssetId,
    activeClipId: state().activeClipId, activeFrameIndex: 0, activeLayerId: state().activeLayerId, selectionBox: null })
  expect(rpc('get_folder_manifest', {})).toHaveLength(1)
  expect(rpc('get_folder_manifest', { folderId: null })).toEqual([])
  expect(rpc('get_folder_manifest', { folderId: state().project!.folders[0].id })).toHaveLength(1)
})

it('merges and validates partial wizard styles atomically with live store notifications', () => {
  const listener = vi.fn()
  const unsubscribe = useStudioStore.subscribe(listener)
  const original = state().wizardDraft.styleContract
  rpc('update_wizard_draft', { name: 'Agent world', styleContract: { baseTileSize: 128, shadingStyle: 'flat' } })
  expect(state().wizardDraft.name).toBe('Agent world')
  expect(state().wizardDraft.styleContract).toMatchObject({ ...original, baseTileSize: 128, shadingStyle: 'flat' })
  expect(listener).toHaveBeenCalledTimes(1)
  const before = state().wizardDraft
  expect(() => rpc('update_wizard_draft', { name: 'Invalid', styleContract: { baseTileSize: 3 } })).toThrow()
  expect(state().wizardDraft).toBe(before)
  expect(rpc('get_wizard_draft', {})).toMatchObject({ name: 'Agent world', hasReferenceImage: false })
  state().updateWizardDraft({ referencePreviewUrl: 'blob:reference' })
  expect(rpc('get_wizard_draft', {})).toMatchObject({ hasReferenceImage: true })
  unsubscribe()
})

it('forces agent identity and defaults drawing targets into one undo/redo history entry', () => {
  const dispatch = vi.spyOn(state(), 'dispatchCommand')
  state().setIsPlaying(true)
  expect(rpc('execute_command', { command: { id: 'draw', type: 'DRAW_RECT', actor: 'human',
    payload: { region: { x: 2, y: 3, w: 2, h: 2 }, colorIndex: 1, filled: true } } })).toEqual({ ok: true, id: 'draw' })
  expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ actor: 'agent', assetId: state().activeAssetId }))
  expect(pixels().filter(Boolean)).toHaveLength(4)
  expect(state().isPlaying).toBe(false)
  state().undo()
  expect(pixels().every(value => value === 0)).toBe(true)
  expect(state().canUndo).toBe(false)
  state().redo()
  expect(pixels().filter(Boolean)).toHaveLength(4)
})

it('serializes absolute ROI rulers and legend, preserves explicit targets, and reports lint issues', () => {
  rpc('execute_command', { command: { id: 'pixel', type: 'SET_PIXELS', payload: { pixels: [{ x: 3, y: 4, colorIndex: 1 }] } } })
  const inspection = rpc('inspect_region_ascii', { roi: { x: 3, y: 4, w: 2, h: 1 } }) as { ascii: string; legend: unknown[] }
  expect(inspection.ascii).toBe('Y\\X | 3 4\n  4 | 1 .')
  expect(inspection.legend.length).toBeGreaterThan(0)
  expect(() => rpc('inspect_region_ascii', { assetId: 'missing' })).toThrow('asset not found')
  expect(() => rpc('inspect_region_ascii', { clipId: 'missing' })).toThrow('clip not found')
  expect(() => rpc('inspect_region_ascii', { frameIndex: -1 })).toThrow()
  expect(() => rpc('inspect_region_ascii', { layerId: 'missing' })).toThrow('layer not found')
  expect(() => rpc('inspect_region_ascii', { roi: { x: 0, y: 0, w: 0, h: 2 } })).toThrow()
  state().undo()
  expect(rpc('lint_asset', {})).toEqual([expect.objectContaining({ code: 'EMPTY_FRAME', frameIndex: 0 })])
  expect(rpc('get_reference_draft', {})).toEqual({ available: false, asciiDraft: null })
  state().setReferenceFromImage(new Uint8ClampedArray([255, 0, 0, 255]), 1, 1, 'blob:reference')
  expect(rpc('get_reference_draft', {})).toMatchObject({ available: true, asciiDraft: expect.any(String) })
})

it('rejects invalid envelopes and locked drawing without changing project or history', () => {
  const before = state().project
  for (const command of [{}, { id: 'x', type: 'UNKNOWN', payload: {} },
    { id: 'x', type: 'SET_PIXELS', payload: { pixels: [{ x: 0, y: 0, colorIndex: 256 }] } }]) {
    expect(() => rpc('execute_command', { command })).toThrow()
    expect(state().project).toBe(before)
    expect(state().canUndo).toBe(false)
  }
  rpc('execute_command', { command: { id: 'lock', type: 'UPDATE_LAYER', payload: { locked: true } } })
  expect(() => rpc('execute_command', { command: { id: 'draw', type: 'SET_PIXELS', payload: { pixels: [] } } })).toThrow()
  expect(() => rpc('unknown', {})).toThrow('Unknown MCP method')
  expect(() => rpc('get_active_context', null as never)).toThrow()
  state().closeProject()
  expect(rpc('get_project_brief', {})).toBeNull()
  expect(() => rpc('execute_command', { command: {} })).toThrow('No active project')
})
