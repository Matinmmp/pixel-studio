import { beforeEach, expect, it, vi } from 'vitest'
import { defaultLayout, DOCK_ZONES, PANEL_IDS, restoreLayout } from '../layoutState'
import { useLayoutStore } from '../useLayoutStore'

const { records } = vi.hoisted(() => {
  const records = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, value: string) => { records.set(key, value) }, removeItem: (key: string) => { records.delete(key) } })
  return { records }
})
const state = () => useLayoutStore.getState()
beforeEach(() => {
  records.clear(); state().resetLayout()
})

it('starts with the five panels in their requested docks and sizes', () => {
  expect(state()).toMatchObject(defaultLayout())
})

it('hides and focuses panels, picking a visible successor or null', () => {
  state().togglePanel('project')
  expect(state().left.activePanelId).toBe('tools')
  state().togglePanel('tools')
  expect(state().left.activePanelId).toBeNull()
  state().setActivePanel('left', 'project')
  expect(state().left.activePanelId).toBeNull()
  state().togglePanel('project')
  expect(state().left.activePanelId).toBe('project')
  state().setActivePanel('right', 'layers')
  expect(state().right.activePanelId).toBe('layers')
  state().setActivePanel('left', 'palette')
  expect(state().left.activePanelId).toBe('project')
})

it('moves, reorders and reveals a panel without duplicates or stale active IDs', () => {
  state().togglePanel('project')
  state().movePanel('project', 'right', 1)
  expect(state().right.panelIds).toEqual(['palette', 'project', 'layers'])
  expect(state().right.activePanelId).toBe('project')
  expect(state().hiddenPanels).toEqual([])
  state().movePanel('project', 'bottom', -10)
  expect(state().right.activePanelId).toBe('palette')
  state().movePanel('timeline', 'bottom', 0)
  expect(state().bottom.panelIds).toEqual(['timeline', 'project'])
  state().movePanel('tools', 'right', Infinity)
  expect(state().left.activePanelId).toBeNull()
  expect(DOCK_ZONES.flatMap(zone => state()[zone].panelIds).sort()).toEqual([...PANEL_IDS].sort())
})

it('clamps sizes and ignores invalid numbers', () => {
  for (const zone of DOCK_ZONES) {
    state().setDockSize(zone, -1)
    expect(state()[zone].size).toBe(zone === 'bottom' ? 120 : 180)
    state().setDockSize(zone, 900)
    expect(state()[zone].size).toBe(zone === 'bottom' ? 360 : 480)
    state().setDockSize(zone, NaN)
    expect(Number.isFinite(state()[zone].size)).toBe(true)
  }
})

it('applies deterministic presets and resets moved, hidden and resized panels', () => {
  state().applyLayoutPreset('focus')
  expect(state().hiddenPanels).toEqual(['project', 'timeline'])
  expect(state().left.activePanelId).toBe('tools')
  expect(state().bottom.activePanelId).toBeNull()
  state().applyLayoutPreset('animation')
  expect(state().bottom).toMatchObject({ activePanelId: 'timeline', size: 220 })
  expect(state().right.panelIds).toEqual(['palette', 'layers'])
  expect(state().hiddenPanels).toEqual([])
  state().movePanel('palette', 'left'); state().setDockSize('left', 400)
  state().applyLayoutPreset('default')
  expect(state()).toMatchObject(defaultLayout())
  state().togglePanel('project'); state().resetLayout()
  expect(state()).toMatchObject(defaultLayout())
})

it('persists and restores panel positions, focus, visibility and sizes only', async () => {
  state().movePanel('palette', 'bottom'); state().togglePanel('tools'); state().setDockSize('right', 333)
  const saved = records.get('pixel_studio_layout_v1')!
  expect(saved).not.toContain('togglePanel')
  useLayoutStore.setState(defaultLayout())
  records.set('pixel_studio_layout_v1', saved)
  await useLayoutStore.persist.rehydrate()
  expect(state().bottom.activePanelId).toBe('palette')
  expect(state().hiddenPanels).toEqual(['tools'])
  expect(state().right.size).toBe(333)
})

it('repairs malformed persisted layouts and restores missing panels', () => {
  const restored = restoreLayout({ left: { panelIds: ['tools', 'tools', 'invalid'], size: 999, activePanelId: 'invalid' },
    right: null, bottom: { panelIds: 'bad' }, hiddenPanels: ['tools', 'tools', 'invalid'] })
  expect(DOCK_ZONES.flatMap(zone => restored[zone].panelIds).sort()).toEqual([...PANEL_IDS].sort())
  expect(restored.left).toMatchObject({ size: 480, activePanelId: 'project' })
  expect(restored.hiddenPanels).toEqual(['tools'])
  expect(restoreLayout(null)).toEqual(defaultLayout())
})
