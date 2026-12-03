export const clampFps = (fps: number) => Number.isFinite(fps) ? Math.max(1, Math.min(60, fps)) : 12

/** Retain fractional frame time so refresh rate and delayed callbacks never cause drift. */
export function createPlaybackClock(fps: number, startedAt: number) {
  const duration = 1000 / clampFps(fps)
  let previous = startedAt
  let remainder = 0
  return (now: number) => {
    remainder += Math.max(0, now - previous)
    previous = now
    const steps = Math.floor((remainder + 1e-7) / duration)
    remainder -= steps * duration
    return steps
  }
}
