import { expect, it } from 'vitest'
import { canvasOrigin, dragRegion, pixelAt, zoomAt } from '../canvasGeometry'

it('maps physical left-to-right coordinates on rectangular assets, including boundaries', () => {
  const asset = { width: 128, height: 8 }
  const view = { width: 960, height: 500, zoom: 6, pan: { x: -25, y: 31 } }
  const origin = canvasOrigin(view, asset)
  expect(pixelAt(origin, view, asset)).toEqual({ x: 0, y: 0 })
  expect(pixelAt({ x: origin.x + 767.9, y: origin.y + 47.9 }, view, asset)).toEqual({ x: 127, y: 7 })
  expect(pixelAt({ x: origin.x + 768, y: origin.y }, view, asset)).toBeNull()
  expect(pixelAt({ x: origin.x - 0.1, y: origin.y }, view, asset)).toBeNull()
  expect(pixelAt({ x: origin.x - 200, y: origin.y + 900 }, view, asset, true)).toEqual({ x: 0, y: 7 })
})

it('keeps the cursor anchored within half a screen pixel through smooth zoom', () => {
  const asset = { width: 32, height: 64 }
  const point = { x: 352.25, y: 210.75 }
  const view = { width: 700, height: 600.4375, zoom: 12, pan: { x: 16, y: -24 } }
  const origin = canvasOrigin(view, asset)
  const local = { x: (point.x - origin.x) / view.zoom, y: (point.y - origin.y) / view.zoom }
  for (const zoom of [2, 7.375, 21.25, 48]) {
    const pan = zoomAt(point, view, asset, zoom)
    const next = canvasOrigin({ ...view, zoom, pan }, asset)
    expect(Math.abs(next.x + local.x * zoom - point.x)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(next.y + local.y * zoom - point.y)).toBeLessThanOrEqual(0.5)
  }
})

it('normalizes backwards drags into inclusive pixel regions', () => {
  expect(dragRegion({ x: 7, y: 6 }, { x: 2, y: 1 })).toEqual({ x: 2, y: 1, w: 6, h: 6 })
  expect(dragRegion({ x: 3, y: 4 }, { x: 3, y: 4 })).toEqual({ x: 3, y: 4, w: 1, h: 1 })
})
