import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { clampDockSize, copyLayout, defaultLayout, DOCK_ZONES, reconcileDocks, restoreLayout } from './layoutState'
import type { DockZone, LayoutPreset, PanelId, WorkspaceLayout } from './layoutState'
export type { DockZone, LayoutPreset, PanelId } from './layoutState'

interface LayoutActions {
  togglePanel(panelId: PanelId): void
  setActivePanel(zone: DockZone, panelId: PanelId): void
  movePanel(panelId: PanelId, targetZone: DockZone, targetIndex?: number): void
  setDockSize(zone: DockZone, size: number): void
  applyLayoutPreset(preset: LayoutPreset): void
  resetLayout(): void
}

export const useLayoutStore = create<WorkspaceLayout & LayoutActions>()(persist((set) => ({
  ...defaultLayout(),
  togglePanel: panelId => set(state => {
    const next = copyLayout(state)
    const zone = DOCK_ZONES.find(key => next[key].panelIds.includes(panelId))
    if (!zone) return state
    if (next.hiddenPanels.includes(panelId)) {
      next.hiddenPanels = next.hiddenPanels.filter(id => id !== panelId)
      next[zone].activePanelId = panelId
    } else next.hiddenPanels.push(panelId)
    return reconcileDocks(next)
  }),
  setActivePanel: (zone, panelId) => set(state => {
    if (!state[zone].panelIds.includes(panelId) || state.hiddenPanels.includes(panelId)) return state
    return { [zone]: { ...state[zone], activePanelId: panelId } }
  }),
  movePanel: (panelId, targetZone, targetIndex) => set(state => {
    const next = copyLayout(state)
    if (!DOCK_ZONES.some(zone => next[zone].panelIds.includes(panelId))) return state
    for (const zone of DOCK_ZONES) next[zone].panelIds = next[zone].panelIds.filter(id => id !== panelId)
    const panels = next[targetZone].panelIds
    const index = targetIndex === undefined || !Number.isFinite(targetIndex) ? panels.length
      : Math.max(0, Math.min(panels.length, Math.trunc(targetIndex)))
    panels.splice(index, 0, panelId)
    next.hiddenPanels = next.hiddenPanels.filter(id => id !== panelId)
    next[targetZone].activePanelId = panelId
    return reconcileDocks(next)
  }),
  setDockSize: (zone, size) => set(state => Number.isFinite(size)
    ? { [zone]: { ...state[zone], size: clampDockSize(zone, size) } } : state),
  applyLayoutPreset: preset => {
    const next = defaultLayout()
    if (preset === 'focus') { next.hiddenPanels = ['project', 'timeline']; next.left.activePanelId = 'tools' }
    if (preset === 'animation') next.bottom.size = 220
    set(reconcileDocks(next))
  },
  resetLayout: () => set(defaultLayout()),
}), {
  name: 'pixel_studio_layout_v1',
  storage: createJSONStorage(() => localStorage),
  partialize: state => copyLayout(state),
  merge: (saved, current) => ({ ...current, ...restoreLayout(saved) }),
}))
