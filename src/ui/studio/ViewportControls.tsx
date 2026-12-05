import { CircleDot, Grid2X2, Layers2, Minus, Plus } from 'lucide-react'
import { useTranslation } from '../../i18n'
import type { StudioSymmetry } from '../../store/studioUiState'
import { useStudioStore } from '../../store/useStudioStore'
import { fitCanvas } from './studioViewport'
import { Button, IconButton, Select } from '../primitives'
import { compactButton, compactIcon, toolbarGroup } from './studioVariants'

export function ViewportControls() {
  const { t } = useTranslation()
  const s = useStudioStore()
  return <div className="flex shrink-0 items-center gap-1.5 max-[760px]:order-1 max-[760px]:flex-wrap" aria-label={t('viewportSettings')}>
    <div className={toolbarGroup}>
      <IconButton size="xs" variant="ghost" className={compactIcon} aria-label={t('zoomOut')} title={t('zoomOut')} onClick={() => s.setZoom(s.zoom / 1.25)}><Minus size={16} /></IconButton>
      <output className="min-w-[55px] text-center text-[13px] whitespace-nowrap text-studio-muted [unicode-bidi:isolate]" dir="ltr" aria-live="polite">{Math.round(s.zoom * 100)}%</output>
      <IconButton size="xs" variant="ghost" className={compactIcon} aria-label={t('zoomIn')} title={t('zoomIn')} onClick={() => s.setZoom(s.zoom * 1.25)}><Plus size={16} /></IconButton>
      <Button size="xs" className={compactButton} title={t('fitToScreen')} onClick={fitCanvas} disabled={!s.activeAssetId}>{t('fit')}</Button>
    </div>
    <div className={toolbarGroup}>
      <IconButton size="xs" variant="ghost" className={compactIcon} aria-label={t('grid')} title={t('grid')} aria-pressed={s.showGrid} onClick={() => s.setShowGrid(!s.showGrid)}><Grid2X2 size={17} /></IconButton>
    </div>
    <div className={toolbarGroup}>
      <Select className="h-[30px] min-h-0! w-24! rounded-[5px] bg-studio-elevated! px-1.5! py-0!" aria-label={t('symmetry')} title={t('symmetry')} value={s.symmetry} onChange={e => s.setSymmetry(e.target.value as StudioSymmetry)}>
        <option value="none">{t('symmetryNone')}</option><option value="x-even">{t('symmetryXEven')}</option>
        <option value="x-odd">{t('symmetryXOdd')}</option><option value="y">{t('symmetryY')}</option>
      </Select>
    </div>
    <div className={toolbarGroup}>
      <IconButton size="xs" variant="ghost" className={compactIcon} aria-label={t('onionSkin')} title={t('onionSkin')} aria-pressed={s.onionSkin} onClick={() => s.setOnionSkin(!s.onionSkin)}><Layers2 size={17} /></IconButton>
      <IconButton size="xs" variant="ghost" className={compactIcon} aria-label={t('pivot')} title={t('pivot')} aria-pressed={s.showPivot} onClick={() => s.setShowPivot(!s.showPivot)}><CircleDot size={17} /></IconButton>
    </div>
  </div>
}
