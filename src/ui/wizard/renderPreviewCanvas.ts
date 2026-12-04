import type { FlatPalette } from '../../core/palette'

export function renderPreviewCanvas(canvas: HTMLCanvasElement, pixels: Uint8Array, width: number, height: number,
  palette: FlatPalette): void {
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return
  context.imageSmoothingEnabled = false
  const image = context.createImageData(width, height)
  for (let i = 0; i < pixels.length; i++) {
    const index = pixels[i]
    if (index === 0) continue
    const [r, g, b, a] = palette.rgba[index]
    image.data.set([r, g, b, a], i * 4)
  }
  context.putImageData(image, 0, 0)
}
