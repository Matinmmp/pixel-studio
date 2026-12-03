import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { HelpTooltip } from '../../components/HelpTooltip'
import { useActiveContext } from '../useActiveContext'
import { TimelineNumberInput } from './TimelineNumberInput'
import { clampFps } from './playbackClock'

export function PlaybackControls() {
  const { t } = useTranslation()
  const { state: s, clip, target } = useActiveContext()
  if (!clip) return null
  return <div className="timeline-control-group" role="group" aria-label={t('helpPlayback')}>
    <div className="timeline-transport" dir="ltr">
      <button className="studio-icon" aria-label={t('previousFrame')} title={t('previousFrame')} disabled={s.activeFrameIndex === 0}
        onClick={() => s.setActiveFrameIndex(s.activeFrameIndex - 1)}><SkipBack size={15} /></button>
      <button className="studio-button timeline-play" aria-label={t(s.isPlaying ? 'pause' : 'play')} title={`${t(s.isPlaying ? 'pause' : 'play')} (Enter)`}
        aria-pressed={s.isPlaying} onClick={() => s.setIsPlaying(!s.isPlaying)}>{s.isPlaying ? <Pause size={15} /> : <Play size={15} />}</button>
      <button className="studio-icon" aria-label={t('nextFrame')} title={t('nextFrame')} disabled={s.activeFrameIndex === clip.frames.length - 1}
        onClick={() => s.setActiveFrameIndex(s.activeFrameIndex + 1)}><SkipForward size={15} /></button>
    </div>
    <HelpTooltip helpKey="helpPlayback" placement="top" />
    <TimelineNumberInput key={clip.id} label={t('fps')} value={clampFps(clip.fps)} min={1} max={60} step={0.1}
      onCommit={fps => s.dispatchCommand({ id: crypto.randomUUID(), actor: 'human', ...target, type: 'UPDATE_CLIP', payload: { fps } })} />
    <label className="timeline-loop"><input type="checkbox" checked={clip.loop} onChange={event => s.dispatchCommand({
      id: crypto.randomUUID(), actor: 'human', ...target, type: 'UPDATE_CLIP', payload: { loop: event.target.checked },
    })} />{t('loop')}</label><HelpTooltip helpKey="helpLoop" placement="top" />
  </div>
}
