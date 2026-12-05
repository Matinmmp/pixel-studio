import { ArrowLeft, ArrowRight, Copy, Trash2 } from 'lucide-react'
import type { Command } from '../../../core/command-bus'
import { useTranslation } from '../../../i18n'
import { HelpTooltip } from '../../components/HelpTooltip'
import { useActiveContext } from '../useActiveContext'
import { Button, IconButton } from '../../primitives'
import { frameAction, frameIcon, transport } from './timelineVariants'

export function FrameToolbar() {
  const { t } = useTranslation()
  const { state: s, clip, target } = useActiveContext()
  if (!clip) return null
  const send = (command: Command, index: number) => {
    s.setIsPlaying(false)
    s.dispatchCommand(command)
    s.setActiveFrameIndex(index)
  }
  const base = () => ({ id: crypto.randomUUID(), actor: 'human' as const, ...target })
  const index = s.activeFrameIndex
  const move = (toIndex: number) => send({ ...base(), type: 'REORDER_FRAME', payload: { fromIndex: index, toIndex } }, toIndex)
  return <div className="ms-auto flex shrink-0 items-center gap-[5px]" role="group" aria-label={t('frameStrip')}>
    <Button size="xs" className={frameAction} onClick={() => send({ ...base(), type: 'ADD_FRAME', payload: { id: crypto.randomUUID() } }, clip.frames.length)}>
      {t('addFrame')}</Button>
    <Button size="xs" className={frameAction} onClick={() => send({ ...base(), type: 'CLONE_FRAME',
      payload: { id: crypto.randomUUID(), sourceIndex: index, index: index + 1 } }, index + 1)}><Copy size={14} />{t('cloneFrame')}</Button>
    <div className={transport} dir="ltr">
      <IconButton size="xs" variant="ghost" className={frameIcon} aria-label={t('moveFrameLeft')} title={t('moveFrameLeft')} disabled={index === 0} onClick={() => move(index - 1)}><ArrowLeft size={15} /></IconButton>
      <IconButton size="xs" variant="ghost" className={frameIcon} aria-label={t('moveFrameRight')} title={t('moveFrameRight')} disabled={index === clip.frames.length - 1} onClick={() => move(index + 1)}><ArrowRight size={15} /></IconButton>
    </div>
    <IconButton size="xs" variant="ghost" className={frameIcon} aria-label={t('deleteFrame')} title={t('deleteFrame')} disabled={clip.frames.length <= 1}
      onClick={() => send({ ...base(), type: 'DELETE_FRAME', payload: {} }, Math.min(index, clip.frames.length - 2))}><Trash2 size={15} /></IconButton>
    <HelpTooltip helpKey="helpFrames" placement="top" />
  </div>
}
