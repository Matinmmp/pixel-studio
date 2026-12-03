import { expect, it } from 'vitest'
import { clampFps, createPlaybackClock } from '../playbackClock'

it('keeps 24 fps exact across 60 Hz callbacks without fractional drift', () => {
  const clock = createPlaybackClock(24, 0)
  let frames = 0
  for (let tick = 1; tick <= 600; tick++) frames += clock(tick * 1000 / 60)
  expect(frames).toBe(240)
})

it('catches up delayed callbacks while preserving the remaining time', () => {
  const clock = createPlaybackClock(10, 100)
  expect(clock(149)).toBe(0)
  expect(clock(450)).toBe(3)
  expect(clock(499)).toBe(0)
  expect(clock(500)).toBe(1)
})

it('bounds transport FPS to 1..60 and handles invalid values', () => {
  expect(clampFps(0)).toBe(1)
  expect(clampFps(200)).toBe(60)
  expect(clampFps(NaN)).toBe(12)
  expect(createPlaybackClock(200, 0)(1000)).toBe(60)
  expect(createPlaybackClock(0, 0)(1000)).toBe(1)
})
