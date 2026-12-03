import type { StateCreator } from 'zustand'
import { flattenRamps } from '../core/palette'
import { mapRgbaToPalette } from '../core/reference'
import type { Point, Region } from '../core/types'
import type { StudioState } from './useStudioStore'
import { playbackDefaults } from './studioPlaybackState'

export type StudioTool = 'pencil' | 'eraser' | 'bucket' | 'line' | 'rect' | 'circle' | 'eyedropper' | 'marquee'
export type StudioSymmetry = 'none' | 'x-even' | 'x-odd' | 'y'
export interface ReferenceOverlay {
  imageUrl: string
  opacity: number
  visible: boolean
  draftPixels: Uint8Array | null
  asciiDraft: string | null
}
export interface StudioUiState {
  activeTool: StudioTool
  activeColorIndex: number
  zoom: number
  pan: Point
  showGrid: boolean
  symmetry: StudioSymmetry
  onionSkin: boolean
  showPivot: boolean
  referenceOverlay: ReferenceOverlay | null
  setActiveTool(tool: StudioTool): void
  setActiveColorIndex(index: number): void
  setZoom(zoom: number): void
  setPan(pan: Point): void
  setSelectionBox(box: Region | null): void
  setShowGrid(show: boolean): void
  setSymmetry(symmetry: StudioSymmetry): void
  setOnionSkin(show: boolean): void
  setShowPivot(show: boolean): void
  updateReferenceOverlay(patch: Partial<Pick<ReferenceOverlay, 'opacity' | 'visible'>>): void
  clearReference(): void
  setReferenceFromImage(rgba: Uint8ClampedArray, srcW: number, srcH: number, imageUrl: string): void
}

export const studioUiDefaults = () => ({
  ...playbackDefaults(),
  activeTool: 'pencil' as const, activeColorIndex: 1, zoom: 12, pan: { x: 0, y: 0 },
  showGrid: true, symmetry: 'none' as const, onionSkin: false, showPivot: true,
  referenceOverlay: null,
})

export const createStudioUi: StateCreator<StudioState, [['zustand/immer', never]], [], StudioUiState> = (set, get) => ({
  ...studioUiDefaults(),
  setActiveTool: activeTool => set({ activeTool }),
  setActiveColorIndex: activeColorIndex => {
    const ramps = get().project?.styleContract.ramps
    if (Number.isInteger(activeColorIndex) && ramps && flattenRamps(ramps).colors[activeColorIndex]) set({ activeColorIndex })
  },
  setZoom: zoom => { if (Number.isFinite(zoom)) set({ zoom: Math.max(2, Math.min(48, zoom)) }) },
  setPan: pan => { if (Number.isFinite(pan.x) && Number.isFinite(pan.y)) set({ pan }) },
  setSelectionBox: selectionBox => set({ selectionBox }),
  setShowGrid: showGrid => set({ showGrid }),
  setSymmetry: symmetry => set({ symmetry }),
  setOnionSkin: onionSkin => set({ onionSkin }),
  setShowPivot: showPivot => set({ showPivot }),
  updateReferenceOverlay: patch => set(state => {
    if (!state.referenceOverlay) return
    if (patch.visible !== undefined) state.referenceOverlay.visible = patch.visible
    if (patch.opacity !== undefined && Number.isFinite(patch.opacity)) state.referenceOverlay.opacity = Math.max(0, Math.min(1, patch.opacity))
  }),
  clearReference: () => {
    const url = get().referenceOverlay?.imageUrl
    if (url?.startsWith('blob:')) URL.revokeObjectURL(url)
    set({ referenceOverlay: null })
  },
  setReferenceFromImage: (rgba, srcW, srcH, imageUrl) => {
    const { project, activeAssetId } = get()
    const asset = project?.assets.find(item => item.id === activeAssetId)
    if (!project || !asset) return
    const draft = mapRgbaToPalette(rgba, srcW, srcH, asset.width, asset.height, flattenRamps(project.styleContract.ramps))
    get().clearReference()
    set({ referenceOverlay: { imageUrl, opacity: 0.5, visible: true, draftPixels: draft.pixels, asciiDraft: draft.asciiDraft } })
  },
})
