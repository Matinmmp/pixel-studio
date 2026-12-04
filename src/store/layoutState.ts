export const PANEL_IDS = ['project', 'tools', 'palette', 'layers', 'timeline'] as const
export const DOCK_ZONES = ['left', 'right', 'bottom'] as const
export type PanelId = typeof PANEL_IDS[number]
export type DockZone = typeof DOCK_ZONES[number]
export type LayoutPreset = 'default' | 'focus' | 'animation'
export interface DockState { panelIds: PanelId[]; activePanelId: PanelId | null; size: number }
export type WorkspaceLayout = Record<DockZone, DockState> & { hiddenPanels: PanelId[] }

export function defaultLayout(): WorkspaceLayout {
  return {
    left: { panelIds: ['project', 'tools'], activePanelId: 'project', size: 260 },
    right: { panelIds: ['palette', 'layers'], activePanelId: 'palette', size: 280 },
      bottom: { panelIds: ['timeline'], activePanelId: 'timeline', size: 210 },
    hiddenPanels: [],
  }
}

export function clampDockSize(zone: DockZone, size: number): number {
  return Math.round(Math.max(zone === 'bottom' ? 120 : 180, Math.min(zone === 'bottom' ? 360 : 480, size)))
}

export function reconcileDocks(layout: WorkspaceLayout): WorkspaceLayout {
  for (const zone of DOCK_ZONES) {
    const dock = layout[zone]
    const visible = dock.panelIds.filter(id => !layout.hiddenPanels.includes(id))
    if (!dock.activePanelId || !visible.includes(dock.activePanelId)) dock.activePanelId = visible[0] ?? null
  }
  return layout
}

export function copyLayout(state: WorkspaceLayout): WorkspaceLayout {
  return { left: { ...state.left, panelIds: [...state.left.panelIds] },
    right: { ...state.right, panelIds: [...state.right.panelIds] },
    bottom: { ...state.bottom, panelIds: [...state.bottom.panelIds] }, hiddenPanels: [...state.hiddenPanels] }
}

/** Treat local storage as untrusted; retain each known panel exactly once. */
export function restoreLayout(saved: unknown): WorkspaceLayout {
  const layout = defaultLayout()
  if (!saved || typeof saved !== 'object') return layout
  const source = saved as Partial<WorkspaceLayout>
  const seen = new Set<PanelId>()
  for (const zone of DOCK_ZONES) {
    const dock = source[zone]
    layout[zone].panelIds = Array.isArray(dock?.panelIds) ? dock.panelIds.filter(id => {
      if (!PANEL_IDS.includes(id) || seen.has(id)) return false
      seen.add(id); return true
    }) : []
    layout[zone].activePanelId = PANEL_IDS.includes(dock?.activePanelId as PanelId) ? dock!.activePanelId : null
    if (typeof dock?.size === 'number' && Number.isFinite(dock.size)) layout[zone].size = clampDockSize(zone, dock.size)
  }
  const defaults = defaultLayout()
  for (const id of PANEL_IDS) {
    if (!seen.has(id)) layout[DOCK_ZONES.find(zone => defaults[zone].panelIds.includes(id))!].panelIds.push(id)
  }
  layout.hiddenPanels = Array.isArray(source.hiddenPanels)
    ? [...new Set(source.hiddenPanels.filter(id => PANEL_IDS.includes(id)))] : []
  return reconcileDocks(layout)
}
