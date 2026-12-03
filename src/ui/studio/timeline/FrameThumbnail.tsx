import { memo, useEffect, useRef } from 'react'
import { compositeFrame } from '../../../core/dsl'
import type { FlatPalette } from '../../../core/palette'
import type { Frame } from '../../../core/types'

interface Props {
  frame: Frame
  width: number
  height: number
  palette: FlatPalette
  selected: boolean
  index: number
  label: string
  onSelect(index: number): void
}

export const FrameThumbnail = memo(function FrameThumbnail({ frame, width, height, palette, selected, index, label, onSelect }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) return
    context.imageSmoothingEnabled = false
    const indices = compositeFrame(frame, width, height)
    const image = context.createImageData(width, height)
    indices.forEach((color, pixel) => image.data.set(palette.rgba[color], pixel * 4))
    context.putImageData(image, 0, 0)
  }, [frame, width, height, palette])
  useEffect(() => {
    if (selected) button.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [selected])
  return <button ref={button} className="timeline-frame" aria-label={label} title={label} aria-pressed={selected}
    data-frame-id={frame.id} onClick={() => onSelect(index)}>
    <canvas ref={canvas} width={width} height={height} aria-hidden="true"
      style={{ width: 46 * width / Math.max(width, height), height: 46 * height / Math.max(width, height) }} />
    <span className="timeline-frame-index">{index + 1}</span>
  </button>
})
