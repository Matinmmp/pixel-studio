import { useMemo } from 'react'
import { flattenRamps } from '../../../core/palette'
import { useTranslation } from '../../../i18n'
import { useActiveContext } from '../useActiveContext'
import { FrameThumbnail } from './FrameThumbnail'

export function FrameThumbnailStrip() {
  const { t } = useTranslation()
  const { state: s, asset, clip } = useActiveContext()
  const ramps = s.project?.styleContract.ramps
  const palette = useMemo(() => ramps ? flattenRamps(ramps) : null, [ramps])
  if (!asset || !clip || !palette) return <div className="p-3.5 text-[13px] text-studio-subtle">{t('noActiveAsset')}</div>
  return <div id="timeline-frames" className="flex min-h-[100px] flex-[1_0_100px] items-center gap-[7px] overflow-x-auto overflow-y-hidden px-3 py-2"
      dir="ltr" role="group" aria-label={t('frameStrip')}>
    {clip.frames.map((frame, index) => <FrameThumbnail key={frame.id} frame={frame} width={asset.width} height={asset.height}
      palette={palette} index={index} selected={s.activeFrameIndex === index} label={`${t('frame')} ${index + 1}`}
      onSelect={s.setActiveFrameIndex} />)}
  </div>
}
