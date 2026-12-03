import { Crosshair, Frame, Layers, Palette } from 'lucide-react'
import { flattenRamps } from '../../core/palette'
import { useTranslation } from '../../i18n'
import { useActiveContext } from './useActiveContext'

export function ViewportPlaceholder() {
  const { t } = useTranslation()
  const { state, asset, layer } = useActiveContext()
  const color = state.project ? flattenRamps(state.project.styleContract.ramps).colors[state.activeColorIndex] : null
  return <main className="studio-viewport" data-studio-viewport aria-label={t('viewport')}>
    <div className="viewport-heading"><span><Frame size={16} />{asset?.name ?? t('noActiveAsset')}</span>
      {asset && <span className="studio-dimensions" dir="ltr">{asset.width}×{asset.height}</span>}</div>
    <div className="viewport-stage" dir="ltr">
      <div className="placeholder-art" aria-hidden="true"><div className="placeholder-cross"><Crosshair size={32} /></div></div>
    </div>
    <section className="viewport-description">
      <p className="studio-kicker">{t('workspace')}</p>
      <h1>{asset?.name ?? t('noActiveAsset')}</h1>
      <div className="viewport-details">
        {asset && <span><Frame size={16} />{t('dimensions')}: <bdi>{asset.width}×{asset.height}</bdi></span>}
        <span><Layers size={16} />{t('activeLayer')}: {layer?.name ?? '—'}</span>
        <span><Palette size={16} />{t('activeColor')}: <i className="color-chip" style={{ background: color ?? 'transparent' }} /><bdi>#{state.activeColorIndex}</bdi></span>
      </div>
      <p className="canvas-coming">{t('canvasComing')}</p><p className="muted">{t('canvasComingBody')}</p>
    </section>
    <footer className="viewport-footer"><span>{t('saveLocal')}</span><span dir="ltr">{Math.round(state.zoom * 100)}%</span></footer>
  </main>
}
