import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { HelpTooltip } from '../../components/HelpTooltip'
import { useActiveContext } from '../useActiveContext'
import { TimelineNumberInput } from './TimelineNumberInput'
import { clampFps } from './playbackClock'
import { Button, IconButton } from '../../primitives'
import { compactButton, compactIcon } from '../studioVariants'
import { controlGroup, transport } from './timelineVariants'

export function PlaybackControls() {
  const { t } = useTranslation()
  const { state: s, clip, target } = useActiveContext()
  if (!clip) return null
  return <div className={controlGroup} role="group" aria-label={t('helpPlayback')}>
    <div className={transport} dir="ltr">
      <IconButton size="xs" variant="ghost" className={compactIcon} aria-label={t('previousFrame')} title={t('previousFrame')} disabled={s.activeFrameIndex === 0}
        onClick={() => s.setActiveFrameIndex(s.activeFrameIndex - 1)}><SkipBack size={15} /></IconButton>
      <Button size="xs" className={`${compactButton} w-8 border-accent/25! bg-accent/5! p-0! text-accent! aria-pressed:bg-accent! aria-pressed:text-accent-ink!`} aria-label={t(s.isPlaying ? 'pause' : 'play')} title={`${t(s.isPlaying ? 'pause' : 'play')} (Enter)`}
        aria-pressed={s.isPlaying} onClick={() => s.setIsPlaying(!s.isPlaying)}>{s.isPlaying ? <Pause size={15} /> : <Play size={15} />}</Button>
      <IconButton size="xs" variant="ghost" className={compactIcon} aria-label={t('nextFrame')} title={t('nextFrame')} disabled={s.activeFrameIndex === clip.frames.length - 1}
        onClick={() => s.setActiveFrameIndex(s.activeFrameIndex + 1)}><SkipForward size={15} /></IconButton>
    </div>
    <HelpTooltip helpKey="helpPlayback" placement="top" />
    <TimelineNumberInput key={clip.id} label={t('fps')} value={clampFps(clip.fps)} min={1} max={60} step={0.1}
      onCommit={fps => s.dispatchCommand({ id: crypto.randomUUID(), actor: 'human', ...target, type: 'UPDATE_CLIP', payload: { fps } })} />
    <label className="inline-flex items-center gap-[5px] text-[13px] whitespace-nowrap text-studio-muted"><input className="accent-accent" type="checkbox" checked={clip.loop} onChange={event => s.dispatchCommand({
      id: crypto.randomUUID(), actor: 'human', ...target, type: 'UPDATE_CLIP', payload: { loop: event.target.checked },
    })} />{t('loop')}</label><HelpTooltip helpKey="helpLoop" placement="top" />
  </div>
}
