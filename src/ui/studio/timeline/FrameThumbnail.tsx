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
  return <button ref={button} className="group relative grid h-[62px] w-16 shrink-0 place-items-center rounded-[5px] border border-studio-border-strong/60 bg-[repeating-conic-gradient(#1e2633_0%_25%,#171e29_0%_50%)] bg-size-[12px_12px] p-0 hover:border-studio-subtle aria-pressed:border-2 aria-pressed:border-accent aria-pressed:shadow-[0_0_0_1px_#b6f36a25]" aria-label={label} title={label} aria-pressed={selected}
    data-frame-id={frame.id} onClick={() => onSelect(index)}>
    <canvas ref={canvas} className="pointer-events-none pixelated" width={width} height={height} aria-hidden="true"
      style={{ width: 46 * width / Math.max(width, height), height: 46 * height / Math.max(width, height) }} />
    <span className="absolute right-0.5 bottom-0.5 min-w-[18px] rounded-[2px] bg-studio-bg/90 px-[3px] text-[13px] leading-[17px] text-studio-text group-aria-pressed:text-accent">{index + 1}</span>
  </button>
})
