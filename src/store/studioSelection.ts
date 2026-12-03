import type { Project } from '../core/types'

interface Selection {
  activeAssetId: string | null
  activeClipId: string | null
  activeFrameIndex: number
  activeLayerId: string | null
}

/** Keep command deletion and history from leaving dangling UI targets. */
export function reconcileSelection(project: Project, selection: Partial<Selection> = {}): Selection {
  const asset = project.assets.find(item => item.id === selection.activeAssetId) ?? project.assets[0]
  const clip = asset?.clips.find(item => item.id === selection.activeClipId) ?? asset?.clips[0]
  const index = Math.max(0, Math.min(selection.activeFrameIndex ?? 0, (clip?.frames.length ?? 1) - 1))
  const frame = clip?.frames[index]
  const layer = frame?.layers.find(item => item.id === selection.activeLayerId) ?? frame?.layers.at(-1)
  return { activeAssetId: asset?.id ?? null, activeClipId: clip?.id ?? null,
    activeFrameIndex: index, activeLayerId: layer?.id ?? null }
}
