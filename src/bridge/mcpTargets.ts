import { useStudioStore } from '../store/useStudioStore'
import { assertInteger, assertRegion } from '../core/types'
import type { Region } from '../core/types'

export type Params = Record<string, unknown>
export function record(value: unknown, name: string): Params {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(value))) throw new TypeError(`${name} must be an object`)
  return value as Params
}

export function optionalId(params: Params, key: string): string | undefined {
  const value = params[key]
  if (value === undefined) return undefined
  if (typeof value !== 'string' || !value.trim()) throw new TypeError(`${key} must be a nonempty string`)
  return value
}

export function activeProject() {
  const project = useStudioStore.getState().project
  if (!project) throw new Error('No active project. Create or open a project first.')
  return project
}

export function resolveAsset(params: Params) {
  const project = activeProject()
  const id = optionalId(params, 'assetId') ?? useStudioStore.getState().activeAssetId
  const asset = project.assets.find(item => item.id === id)
  if (!asset) throw new Error('Target asset not found')
  return asset
}

export function resolveTarget(params: Params) {
  const state = useStudioStore.getState()
  const asset = resolveAsset(params)
  const clipId = optionalId(params, 'clipId') ?? (asset.id === state.activeAssetId ? state.activeClipId : asset.clips[0]?.id)
  const clip = asset.clips.find(item => item.id === clipId)
  if (!clip) throw new Error('Target clip not found')
  const frameIndex = params.frameIndex === undefined ? (clip.id === state.activeClipId ? state.activeFrameIndex : 0) : params.frameIndex
  assertInteger(frameIndex as number, 'frameIndex', 0, clip.frames.length - 1)
  const frame = clip.frames[frameIndex as number]
  const layerId = optionalId(params, 'layerId') ??
    (clip.id === state.activeClipId && frameIndex === state.activeFrameIndex ? state.activeLayerId : frame.layers.at(-1)?.id)
  const layer = frame.layers.find(item => item.id === layerId)
  if (!layer) throw new Error('Target layer not found')
  return { asset, clip, frameIndex: frameIndex as number, frame, layer }
}

export function parseRoi(value: unknown): Region | undefined {
  if (value === undefined) return undefined
  const roi = record(value, 'roi') as unknown as Region
  assertRegion(roi)
  return { x: roi.x, y: roi.y, w: roi.w, h: roi.h }
}
