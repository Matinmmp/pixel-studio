import { expect, it } from 'vitest'
import { frame } from '../../../../core/__tests__/fixtures'
import { flattenRamps } from '../../../../core/palette'
import { canvasRgba, frameRgba } from '../canvasBuffer'

const palette = flattenRamps([{ id: 'test', name: 'Test', colors: ['#ff0000', '#0000ff', '#00ff0080'] }])
const rgba = (words: Uint32Array) => Array.from(new Uint8Array(words.buffer))

it('composites bottom-to-top with layer opacity, palette alpha, transparent pixels, and hidden layers', () => {
  const bottom = frame(new Uint8Array([1, 1, 1, 0])).layers[0]
  const top = { ...bottom, id: 'top', opacity: 0.5, pixels: new Uint8Array([2, 0, 3, 0]) }
  const hidden = { ...bottom, id: 'hidden', visible: false, pixels: new Uint8Array([2, 2, 2, 2]) }
  const result = frameRgba({ id: 'f', layers: [bottom, top, hidden] }, 4, 1, palette)
  expect(rgba(result)).toEqual([128, 0, 128, 255, 255, 0, 0, 255, 191, 64, 0, 255, 0, 0, 0, 0])
  top.opacity = 0
  expect(rgba(frameRgba({ id: 'f', layers: [bottom, top] }, 4, 1, palette))).toEqual(rgba(frameRgba({ id: 'f', layers: [bottom] }, 4, 1, palette)))
})

it('erases a ghost within its layer, revealing lower layers while preserving the source bytes', () => {
  const bottom = frame(new Uint8Array([1, 1])).layers[0]
  const top = { ...bottom, id: 'top', pixels: new Uint8Array([2, 2]) }
  const ghost = { layerId: 'top', pixels: [{ x: 0, y: 0, colorIndex: 0 }] }
  expect(rgba(frameRgba({ id: 'f', layers: [bottom, top] }, 2, 1, palette, ghost))).toEqual([255, 0, 0, 255, 0, 0, 255, 255])
  expect([...top.pixels]).toEqual([2, 2])
  const beneath = { layerId: bottom.id, pixels: [{ x: 0, y: 0, colorIndex: 3 }] }
  expect(rgba(frameRgba({ id: 'f', layers: [bottom, top] }, 2, 1, palette, beneath)).slice(0, 4)).toEqual([0, 0, 255, 255])
})

it('places the previous frame at 25% under the active frame over an opaque checkerboard', () => {
  const current = frame(new Uint8Array([0, 2]))
  const previous = frame(new Uint8Array([1, 1]), 'previous')
  const plain = rgba(canvasRgba(current, 2, 1, palette))
  const onion = rgba(canvasRgba(current, 2, 1, palette, previous))
  expect(plain.slice(0, 4)).toEqual([23, 29, 39, 255])
  expect(onion.slice(0, 4)).toEqual([81, 22, 29, 255])
  expect(onion.slice(4)).toEqual([0, 0, 255, 255])
})

it('immediately resolves live palette edits without rewriting indexed frames', () => {
  const current = frame(new Uint8Array([1, 0]))
  const before = frameRgba(current, 2, 1, palette)
  const updated = flattenRamps([{ id: 'test', name: 'Test', colors: ['#00ffff', '#0000ff', '#00ff0080'] }])
  expect(rgba(frameRgba(current, 2, 1, updated)).slice(0, 4)).toEqual([0, 255, 255, 255])
  expect(rgba(before).slice(0, 4)).toEqual([255, 0, 0, 255])
  expect([...current.layers[0].pixels]).toEqual([1, 0])
})
