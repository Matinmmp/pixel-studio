import { useStudioStore } from '../../store/useStudioStore'

export function fitCanvas(): void {
  const state = useStudioStore.getState()
  const viewport = document.querySelector('[data-canvas-stage]')
  const asset = state.project?.assets.find(item => item.id === state.activeAssetId)
  if (!viewport || !asset) return
  state.setZoom(Math.min((viewport.clientWidth - 64) / asset.width, (viewport.clientHeight - 64) / asset.height))
  state.setPan({ x: 0, y: 0 })
}

export function actualCanvasSize(): void {
  const state = useStudioStore.getState()
  state.setZoom(1); state.setPan({ x: 0, y: 0 })
}
