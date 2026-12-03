import { expect, it } from 'vitest'
import { executeCommand, HistoryManager } from '../../../../core/command-bus'
import { frame, pixels, project } from '../../../../core/__tests__/fixtures'
import { appendStroke, commandGhost, dragCommand, sampleFrame, symmetryConfig } from '../canvasCommands'
import type { DragTool, DrawDrag } from '../canvasCommands'

function drag(tool: DragTool): DrawDrag {
  return { id: 'draw', tool, from: { x: 1, y: 1 }, to: { x: 1, y: 1 }, colorIndex: tool === 'eraser' ? 0 : 2,
    target: { assetId: 'asset', clipId: 'clip', frameIndex: 0, layerId: 'layer' }, pixels: new Map() }
}

it.each(['pencil', 'eraser', 'line', 'rect', 'circle'] as const)('%s preview matches JSON command output in every symmetry mode', tool => {
  for (const mode of ['none', 'x-even', 'x-odd', 'y'] as const) {
    const d = drag(tool)
    d.symmetry = symmetryConfig(mode)
    if (tool === 'pencil' || tool === 'eraser') appendStroke(d, { x: 5, y: 3 }, 8, 8)
    else d.to = { x: 5, y: 3 }
    const command = dragCommand(d)
    expect(JSON.parse(JSON.stringify(command))).toEqual(command)
    const initial = project()
    if (tool === 'eraser') pixels(initial).fill(1)
    const actual = pixels(executeCommand(initial, command).nextState)
    const expected = pixels(initial).slice()
    const ghost = commandGhost(command, 8, 8)
    expect(ghost.length).toBeGreaterThan(0)
    for (const p of ghost) expected[p.y * 8 + p.x] = p.colorIndex
    expect(actual).toEqual(expected)
  }
})

it('interpolates fast pencil movement and commits the complete stroke as one history entry', () => {
  const d = drag('pencil')
  appendStroke(d, { x: 6, y: 1 }, 8, 8)
  appendStroke(d, { x: 6, y: 6 }, 8, 8)
  expect(d.pixels.size).toBe(11)
  const before = project()
  const command = dragCommand(d)
  const { nextState, inverseCommand } = executeCommand(before, command)
  const history = new HistoryManager()
  history.push(command, inverseCommand)
  const undone = history.undo(nextState)
  expect([...pixels(undone)]).toEqual(Array(64).fill(0))
  expect(history.canUndo).toBe(false)
  expect(pixels(history.redo(undone))).toEqual(pixels(nextState))
})

it('samples the topmost visible positive-opacity non-zero index', () => {
  const f = frame(new Uint8Array([1, 1, 1, 0]))
  f.layers.push({ ...f.layers[0], id: 'top', pixels: new Uint8Array([2, 0, 2, 0]), opacity: 0.25 })
  f.layers.push({ ...f.layers[0], id: 'hidden', visible: false, pixels: new Uint8Array([3, 3, 3, 3]) })
  expect(sampleFrame(f, 4, { x: 0, y: 0 })).toBe(2)
  expect(sampleFrame(f, 4, { x: 1, y: 0 })).toBe(1)
  expect(sampleFrame(f, 4, { x: 3, y: 0 })).toBe(0)
  f.layers[1].opacity = 0
  expect(sampleFrame(f, 4, { x: 0, y: 0 })).toBe(1)
})
