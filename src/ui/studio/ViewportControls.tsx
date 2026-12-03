import { CircleDot, Grid2X2, Layers2, Minus, Plus } from 'lucide-react'
import { useTranslation } from '../../i18n'
import type { StudioSymmetry } from '../../store/studioUiState'
import { HelpTooltip } from '../components/HelpTooltip'
import { useStudioStore } from '../../store/useStudioStore'

export function ViewportControls() {
  const { t } = useTranslation()
  const s = useStudioStore()
  const fit = () => {
    const viewport = document.querySelector('[data-studio-viewport]')
    const asset = s.project?.assets.find(item => item.id === s.activeAssetId)
    if (!viewport || !asset) return
    s.setZoom(Math.min((viewport.clientWidth - 64) / asset.width, (viewport.clientHeight - 64) / asset.height))
    s.setPan({ x: 0, y: 0 })
  }
  return <div className="viewport-controls" aria-label={t('viewportSettings')}>
    <div className="toolbar-group zoom-controls">
      <button className="studio-icon" aria-label={t('zoomOut')} title={t('zoomOut')} onClick={() => s.setZoom(s.zoom / 1.25)}><Minus size={16} /></button>
      <output className="zoom-value" dir="ltr" aria-live="polite">{Math.round(s.zoom * 100)}%</output>
      <button className="studio-icon" aria-label={t('zoomIn')} title={t('zoomIn')} onClick={() => s.setZoom(s.zoom * 1.25)}><Plus size={16} /></button>
      <button className="studio-button" onClick={() => { s.setZoom(1); s.setPan({ x: 0, y: 0 }) }}>{t('actualSize')}</button>
      <button className="studio-button" onClick={fit} disabled={!s.activeAssetId}>{t('fit')}</button>
      <HelpTooltip helpKey="helpZoom" />
    </div>
    <div className="toolbar-group">
      <button className="studio-icon" aria-label={t('grid')} title={t('grid')} aria-pressed={s.showGrid} onClick={() => s.setShowGrid(!s.showGrid)}><Grid2X2 size={17} /></button>
      <HelpTooltip helpKey="helpGrid" />
    </div>
    <div className="toolbar-group">
      <select aria-label={t('symmetry')} title={t('symmetry')} value={s.symmetry} onChange={e => s.setSymmetry(e.target.value as StudioSymmetry)}>
        <option value="none">{t('symmetryNone')}</option><option value="x-even">{t('symmetryXEven')}</option>
        <option value="x-odd">{t('symmetryXOdd')}</option><option value="y">{t('symmetryY')}</option>
      </select>
      <HelpTooltip helpKey="helpSymmetry" />
    </div>
    <div className="toolbar-group">
      <button className="studio-icon" aria-label={t('onionSkin')} title={t('onionSkin')} aria-pressed={s.onionSkin} onClick={() => s.setOnionSkin(!s.onionSkin)}><Layers2 size={17} /></button>
      <HelpTooltip helpKey="helpOnion" />
      <button className="studio-icon" aria-label={t('pivot')} title={t('pivot')} aria-pressed={s.showPivot} onClick={() => s.setShowPivot(!s.showPivot)}><CircleDot size={17} /></button>
      <HelpTooltip helpKey="helpPivot" />
    </div>
  </div>
}
