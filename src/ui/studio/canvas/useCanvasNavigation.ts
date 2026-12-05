import { useEffect, useEffectEvent, useState } from 'react'
import type { RefObject } from 'react'
import { useStudioStore } from '../../../store/useStudioStore'
import type { StudioTool } from '../../../store/studioUiState'
import { zoomAt } from './canvasGeometry'
import type { CanvasSize } from './canvasGeometry'

const shortcuts: Record<string, StudioTool> = {
  b: 'pencil', e: 'eraser', g: 'bucket', l: 'line', r: 'rect', c: 'circle', i: 'eyedropper', m: 'marquee',
}

function hasVisibleDialogOrMenu(): boolean {
  return Array.from(document.querySelectorAll<HTMLElement>('dialog[open], [role="dialog"], [role="menu"]'))
    .some(element => {
      const style = getComputedStyle(element)
      return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length > 0
    })
}

export function useCanvasKeys(cancel: () => void): boolean {
  const [space, setSpace] = useState(false)
  const cancelGesture = useEffectEvent(cancel)
  useEffect(() => {
    const release = () => { setSpace(false); cancelGesture() }
    const down = (event: KeyboardEvent) => {
      const element = event.target
      if (element instanceof HTMLElement && (element.isContentEditable || element.closest('input, textarea, select'))) return
      if (hasVisibleDialogOrMenu()) return
      if (event.key === 'Escape') { cancelGesture(); useStudioStore.getState().setSelectionBox(null); return }
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return
      if (event.code === 'Space') { event.preventDefault(); setSpace(true) }
      const tool = shortcuts[event.key.toLowerCase()]
      if (tool) { event.preventDefault(); useStudioStore.getState().setActiveTool(tool) }
    }
    const up = (event: KeyboardEvent) => { if (event.code === 'Space') setSpace(false) }
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', release)
    return () => {
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', release)
    }
  }, [])
  return space
}

export function useWheelZoom(stage: RefObject<HTMLDivElement | null>, size: CanvasSize, asset: CanvasSize): void {
  useEffect(() => {
    const element = stage.current
    if (!element) return
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      const s = useStudioStore.getState()
      const bounds = element.getBoundingClientRect()
      const point = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.height : 1)
      const zoom = Math.max(1, Math.min(48, s.zoom * Math.exp(-delta * 0.002)))
      const pan = zoomAt(point, { ...size, zoom: s.zoom, pan: s.pan }, asset, zoom)
      s.setZoom(zoom); s.setPan(pan)
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [stage, size, asset])
}
