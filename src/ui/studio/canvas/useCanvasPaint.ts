import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { renderCanvas, renderCanvasOverlays } from './canvasRenderer'
import type { CanvasRenderOptions } from './canvasRenderer'

export function useCanvasSize(stage: RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0, dpr: 1 })
  useEffect(() => {
    const element = stage.current
    if (!element) return
    const measure = () => {
      const { width, height } = element.getBoundingClientRect()
      setSize({ width, height, dpr: window.devicePixelRatio || 1 })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    window.addEventListener('resize', measure)
    return () => { observer.disconnect(); window.removeEventListener('resize', measure) }
  }, [stage])
  return size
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
