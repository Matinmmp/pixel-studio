import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { MouseEvent, PointerEvent, RefObject } from 'react'
import type { Asset, Frame, Point, Region } from '../../../core/types'
import { useStudioStore } from '../../../store/useStudioStore'
import type { CanvasGhost } from './canvasBuffer'
import { appendStroke, commandGhost, dragCommand, sampleFrame, symmetryConfig } from './canvasCommands'
import type { DrawDrag } from './canvasCommands'
import { dragRegion, pixelAt } from './canvasGeometry'
import type { CanvasSize } from './canvasGeometry'
import { useCanvasKeys, useWheelZoom } from './useCanvasNavigation'

type Gesture = { pointerId: number } & (
  { kind: 'pan'; start: Point; pan: Point } |
  { kind: 'marquee'; from: Point; to: Point; previous: Region | null } |
  { kind: 'draw'; drag: DrawDrag }
)

export function useCanvasInteraction(stage: RefObject<HTMLDivElement | null>, size: CanvasSize,
  asset: Asset, frame: Frame, clipId: string, layerId: string | null) {
  const gesture = useRef<Gesture | null>(null)
  const [ghost, setGhost] = useState<CanvasGhost | null>(null)
  const [hovered, setHovered] = useState<Point | null>(null)
  const [panning, setPanning] = useState(false)
  const cancel = () => {
    const current = gesture.current
    gesture.current = null
    const s = useStudioStore.getState()
    const selectedFrame = s.project?.assets.find(a => a.id === s.activeAssetId)?.clips.find(c => c.id === s.activeClipId)?.frames[s.activeFrameIndex]
    if (current?.kind === 'marquee' && s.activeAssetId === asset.id && s.activeClipId === clipId && selectedFrame?.id === frame.id) s.setSelectionBox(current.previous)
    if (current && stage.current?.hasPointerCapture(current.pointerId)) stage.current.releasePointerCapture(current.pointerId)
    setGhost(null); setPanning(false)
  }
  const cancelForCleanup = useEffectEvent(cancel)
  useEffect(() => () => cancelForCleanup(), [layerId])
  const space = useCanvasKeys(cancel)
  useWheelZoom(stage, size, asset)
  const screenPoint = (event: PointerEvent<HTMLDivElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }
  const locate = (point: Point, clamp = false) => {
    const s = useStudioStore.getState()
    return pixelAt(point, { ...size, zoom: s.zoom, pan: s.pan }, asset, clamp)
  }
  const update = (current: Gesture, point: Point) => {
    const s = useStudioStore.getState()
    if (current.kind === 'pan') {
      s.setPan({ x: current.pan.x + point.x - current.start.x, y: current.pan.y + point.y - current.start.y })
      return
    }
    const pixel = locate(point, true)!
    if (current.kind === 'marquee') {
      current.to = pixel
      s.setSelectionBox(current.from.x === pixel.x && current.from.y === pixel.y ? null : dragRegion(current.from, pixel))
    } else {
      const drag = current.drag
      if (drag.tool === 'pencil' || drag.tool === 'eraser') appendStroke(drag, pixel, asset.width, asset.height)
      else drag.to = pixel
      setGhost({ layerId: drag.target.layerId, pixels: commandGhost(dragCommand(drag), asset.width, asset.height) })
    }
  }
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (gesture.current || !event.isPrimary || (event.button !== 0 && event.button !== 1)) return
    const s = useStudioStore.getState()
    const point = screenPoint(event)
    const pixel = locate(point)
    const pan = event.button === 1 || (event.button === 0 && space)
    if (!pan && !pixel) return
    event.preventDefault(); event.currentTarget.focus({ preventScroll: true })
    const pointerId = event.pointerId
    if (pan) {
      gesture.current = { kind: 'pan', pointerId, start: point, pan: s.pan }; setPanning(true)
    } else if (s.activeTool === 'eyedropper') {
      const index = sampleFrame(frame, asset.width, pixel!)
      if (index) s.setActiveColorIndex(index)
    } else if (s.activeTool === 'marquee') {
      gesture.current = { kind: 'marquee', pointerId, from: pixel!, to: pixel!, previous: s.selectionBox }
      s.setSelectionBox(null)
    } else {
      const layer = frame.layers.find(item => item.id === layerId)
      if (!layer || layer.locked) return
      s.setIsPlaying(false)
      const target = { assetId: asset.id, clipId, frameIndex: s.activeFrameIndex, layerId: layer.id }
      const symmetry = symmetryConfig(s.symmetry)
      if (s.activeTool === 'bucket') {
        s.dispatchCommand({ id: crypto.randomUUID(), type: 'FLOOD_FILL', actor: 'human', ...target,
          payload: { start: pixel!, colorIndex: s.activeColorIndex, ...(symmetry ? { symmetry } : {}) } })
      } else {
        gesture.current = { kind: 'draw', pointerId, drag: {
          id: crypto.randomUUID(), tool: s.activeTool, target, from: pixel!, to: pixel!, pixels: new Map(),
          colorIndex: s.activeTool === 'eraser' ? 0 : s.activeColorIndex, symmetry,
        } }
        update(gesture.current, point)
      }
    }
    if (gesture.current) event.currentTarget.setPointerCapture(pointerId)
    setHovered(pixel)
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const point = screenPoint(event)
    const current = gesture.current
    if (current && current.pointerId === event.pointerId) update(current, point)
    setHovered(locate(point))
  }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const current = gesture.current
    if (!current || current.pointerId !== event.pointerId) return
    update(current, screenPoint(event))
    gesture.current = null
    setGhost(null); setPanning(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (current.kind !== 'draw') return
    const s = useStudioStore.getState()
    const target = current.drag.target
    const layer = s.project?.assets.find(a => a.id === target.assetId)?.clips.find(c => c.id === target.clipId)
      ?.frames[target.frameIndex]?.layers.find(l => l.id === target.layerId)
    if (layer && !layer.locked && s.activeAssetId === target.assetId && s.activeClipId === target.clipId
      && s.activeFrameIndex === target.frameIndex && s.activeLayerId === target.layerId) s.dispatchCommand(dragCommand(current.drag))
  }
  return { ghost, hovered, space, panning, handlers: {
    onPointerDown, onPointerMove, onPointerUp, onPointerCancel: cancel, onLostPointerCapture: cancel,
    onPointerLeave: () => setHovered(null), onContextMenu: (event: MouseEvent) => event.preventDefault(),
    onAuxClick: (event: MouseEvent) => event.preventDefault(),
  } }
}
