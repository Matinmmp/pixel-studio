import { useStudioStore } from '../../store/useStudioStore'

export function useActiveContext() {
  const state = useStudioStore()
  const asset = state.project?.assets.find(item => item.id === state.activeAssetId)
  const clip = asset?.clips.find(item => item.id === state.activeClipId)
  const frame = clip?.frames[state.activeFrameIndex]
  const layer = frame?.layers.find(item => item.id === state.activeLayerId)
  const target = { assetId: asset?.id, clipId: clip?.id, frameIndex: state.activeFrameIndex, layerId: layer?.id }
  return { state, asset, clip, frame, layer, target }
}
