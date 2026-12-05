import type { Point } from '../../../core/types'
import { useTranslation } from '../../../i18n'
import { HelpTooltip } from '../../components/HelpTooltip'
import { useActiveContext } from '../useActiveContext'
import { TimelineNumberInput } from './TimelineNumberInput'
import { Button } from '../../primitives'
import { compactButton } from '../studioVariants'
import { controlGroup } from './timelineVariants'

export function PivotEditor() {
  const { t } = useTranslation()
  const { state: s, asset } = useActiveContext()
  if (!asset) return null
  const update = (pivot: Point) => s.dispatchCommand({ id: crypto.randomUUID(), type: 'UPDATE_ASSET_META', actor: 'human',
    assetId: asset.id, payload: { pivot } })
  return <div className={`${controlGroup} ms-auto`} role="group" aria-label={t('pivot')}>
    <TimelineNumberInput key={`${asset.id}:x`} label={t('pivotX')} value={asset.pivot.x} min={0} max={asset.width} step={0.5}
      onCommit={x => update({ ...asset.pivot, x })} />
    <TimelineNumberInput key={`${asset.id}:y`} label={t('pivotY')} value={asset.pivot.y} min={0} max={asset.height} step={0.5}
      onCommit={y => update({ ...asset.pivot, y })} />
    <Button size="xs" className={compactButton} onClick={() => update({ x: asset.width / 2, y: asset.height })}>{t('bottomCenter')}</Button>
    <HelpTooltip helpKey="helpPivotEditor" placement="top" />
  </div>
}
