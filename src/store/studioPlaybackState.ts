import type { StateCreator } from 'zustand'
import { reconcileSelection } from './studioSelection'
import type { StudioState } from './useStudioStore'

export interface StudioPlaybackState {
  isPlaying: boolean
  setIsPlaying(playing: boolean): void
  selectClip(id: string): void
  setActiveFrameIndex(index: number): void
  advancePlayback(steps: number): void
}

export const playbackDefaults = () => ({ isPlaying: false })
const activeClip = (s: StudioState) => s.project?.assets.find(a => a.id === s.activeAssetId)
  ?.clips.find(c => c.id === s.activeClipId)

export const createStudioPlayback: StateCreator<StudioState, [['zustand/immer', never]], [], StudioPlaybackState> = (set, get) => ({
  ...playbackDefaults(),
  setIsPlaying: playing => {
    const s = get()
    const clip = activeClip(s)
    if (!playing || !clip) { set({ isPlaying: false }); return }
    if (!clip.loop && s.activeFrameIndex === clip.frames.length - 1 && clip.frames.length > 1) s.setActiveFrameIndex(0)
    set({ isPlaying: true })
  },
  selectClip: id => {
    const s = get()
    const asset = s.project?.assets.find(a => a.id === s.activeAssetId)
    if (!s.project || !asset?.clips.some(c => c.id === id) || id === s.activeClipId) return
    const selection = reconcileSelection(s.project, { activeAssetId: asset.id, activeClipId: id, activeFrameIndex: 0 })
    set({ ...selection, isPlaying: false, selectionBox: null })
  },
  setActiveFrameIndex: index => {
    const s = get()
    const clip = activeClip(s)
    if (!s.project || !clip || !Number.isInteger(index) || index < 0 || index >= clip.frames.length) return
    set({ ...reconcileSelection(s.project, { ...s, activeFrameIndex: index }), isPlaying: false, selectionBox: null })
  },
  advancePlayback: steps => {
    const s = get()
    const clip = activeClip(s)
    if (!s.isPlaying || !s.project || !clip || !Number.isInteger(steps) || steps < 1) return
    const next = s.activeFrameIndex + steps
    const index = clip.loop ? next % clip.frames.length : Math.min(next, clip.frames.length - 1)
    set({ ...reconcileSelection(s.project, { ...s, activeFrameIndex: index }), selectionBox: null,
      isPlaying: clip.loop || next < clip.frames.length - 1 })
  },
})
