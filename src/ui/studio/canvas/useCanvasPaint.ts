import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { renderCanvas, renderCanvasOverlays } from './canvasRenderer'
import type { CanvasRenderOptions } from './canvasRenderer'

export function useCanvasSize() {
  const [size, setSize] = useState({ width: 0, height: 0, dpr: 1 })
  const stageRef = useRef<HTMLDivElement | null>(null)
  // A stable callback ref prevents ResizeObserver from reconnecting on every measured-size render.
  const attachStage = useCallback((element: HTMLDivElement | null) => {
    if (!element) { stageRef.current = null; return }
    stageRef.current = element
    const measure = () => {
      const { width, height } = element.getBoundingClientRect()
      setSize({ width, height, dpr: window.devicePixelRatio || 1 })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    window.addEventListener('resize', measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      if (stageRef.current === element) stageRef.current = null
    }
  }, [stageRef])
  return [size, stageRef, attachStage] as const
}

export function useCanvasPaint(canvas: RefObject<HTMLCanvasElement | null>, overlay: RefObject<HTMLCanvasElement | null>,
  options: CanvasRenderOptions): void {
  useEffect(() => {
    if (canvas.current) renderCanvas(canvas.current, document.createElement('canvas'), options)
  }, [canvas, options])
  useEffect(() => {
    const element = overlay.current
    if (!element) return
    let animation = 0
    const paint = (time: number) => {
      renderCanvasOverlays(element, options, time)
      if (options.selectionBox) animation = requestAnimationFrame(paint)
    }
    paint(performance.now())
    return () => cancelAnimationFrame(animation)
  }, [overlay, options])
}
