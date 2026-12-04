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
  if (!asset || !clip || !palette) return <div className="timeline-empty">{t('noActiveAsset')}</div>
    return <div id="timeline-frames" className="timeline-frame-scroll min-h-[100px] items-center py-2 overflow-x-auto overflow-y-hidden"
      dir="ltr" role="group" aria-label={t('frameStrip')}>
    {clip.frames.map((frame, index) => <FrameThumbnail key={frame.id} frame={frame} width={asset.width} height={asset.height}
      palette={palette} index={index} selected={s.activeFrameIndex === index} label={`${t('frame')} ${index + 1}`}
      onSelect={s.setActiveFrameIndex} />)}
  </div>
}
