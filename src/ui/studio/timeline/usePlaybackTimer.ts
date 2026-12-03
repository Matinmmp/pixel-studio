import { useEffect } from 'react'
import { useStudioStore } from '../../../store/useStudioStore'
import { useActiveContext } from '../useActiveContext'
import { clampFps, createPlaybackClock } from './playbackClock'

export function usePlaybackTimer() {
  const { state: s, clip } = useActiveContext()
  const fps = clampFps(clip?.fps ?? 12)
  const count = clip?.frames.length ?? 0
  useEffect(() => {
    if (!s.isPlaying || !count) return
    const elapsedFrames = createPlaybackClock(fps, performance.now())
    let handle = 0
    const tick = (now: number) => {
      const state = useStudioStore.getState()
      if (!state.isPlaying) return
      const steps = elapsedFrames(now)
      if (steps) state.advancePlayback(steps)
      if (useStudioStore.getState().isPlaying) handle = requestAnimationFrame(tick)
    }
    handle = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(handle)
  }, [s.isPlaying, s.activeAssetId, s.activeClipId, fps, count, clip?.loop])

  useEffect(() => {
    const toggle = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat || event.isComposing || event.defaultPrevented
        || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      const target = event.target
      if (document.querySelector('dialog[open], [role="dialog"], [role="menu"]')) return
      if (target instanceof Element && target.closest('input, textarea, select, button, [role="textbox"], [contenteditable]:not([contenteditable="false"])')) return
      const state = useStudioStore.getState()
      if (state.activeView !== 'studio') return
      event.preventDefault()
      state.setIsPlaying(!state.isPlaying)
    }
    window.addEventListener('keydown', toggle)
    return () => window.removeEventListener('keydown', toggle)
  }, [])
}
