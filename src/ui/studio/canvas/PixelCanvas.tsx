import { useMemo, useRef } from 'react'
import { Frame as FrameIcon, LockKeyhole } from 'lucide-react'
import { flattenRamps } from '../../../core/palette'
import type { Asset, Clip, Frame } from '../../../core/types'
import { useTranslation } from '../../../i18n'
import { useStudioStore } from '../../../store/useStudioStore'
import { useActiveContext } from '../useActiveContext'
import { canvasOrigin } from './canvasGeometry'
import { useCanvasInteraction } from './useCanvasInteraction'
import { useCanvasPaint, useCanvasSize } from './useCanvasPaint'
import '../../../styles/studio-canvas.css'

function CanvasSurface({ asset, clip, frame }: { asset: Asset; clip: Clip; frame: Frame }) {
  const { t } = useTranslation()
  const s = useStudioStore()
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const overlay = useRef<HTMLCanvasElement>(null)
  const size = useCanvasSize(stage)
  const interaction = useCanvasInteraction(stage, size, asset, frame, clip.id, s.activeLayerId)
  const palette = useMemo(() => flattenRamps(s.project!.styleContract.ramps), [s.project])
  const layer = frame.layers.find(item => item.id === s.activeLayerId)
  const ghost = layer?.locked ? null : interaction.ghost
  const options = useMemo(() => ({
    ...size, asset, frame, palette, ghost, zoom: s.zoom, pan: s.pan,
    previous: s.onionSkin && s.activeFrameIndex > 0 ? clip.frames[s.activeFrameIndex - 1] : undefined,
    showGrid: s.showGrid, symmetry: s.symmetry, showPivot: s.showPivot, selectionBox: s.selectionBox,
  }), [size, asset, frame, palette, ghost, s.zoom, s.pan, s.onionSkin, s.activeFrameIndex, clip.frames,
    s.showGrid, s.symmetry, s.showPivot, s.selectionBox])
  useCanvasPaint(canvas, overlay, options)
  const origin = canvasOrigin(options, asset)
  const reference = s.referenceOverlay
  const cursor = interaction.panning ? 'grabbing' : interaction.space ? 'grab' : layer?.locked
    && !['eyedropper', 'marquee'].includes(s.activeTool) ? 'not-allowed' : 'crosshair'
  return <>
    <div className="pixel-canvas-stage" data-canvas-stage ref={stage} dir="ltr" tabIndex={0}
      role="region" aria-label={t('pixelCanvas')} aria-describedby="canvas-gestures" style={{ cursor }} {...interaction.handlers}>
      <canvas ref={canvas} className="pixel-canvas-art" data-pixel-canvas aria-label={t('pixelCanvas')} />
      {reference?.visible && <img className="canvas-reference" src={reference.imageUrl} alt={t('referenceAlt')} draggable={false}
        style={{ left: origin.x, top: origin.y, width: asset.width * s.zoom, height: asset.height * s.zoom, opacity: reference.opacity }} />}
      <canvas ref={overlay} className="pixel-canvas-overlays" aria-hidden="true" />
    </div>
    <footer className="canvas-hud" aria-label={t('canvasStatus')}>
      <span dir="ltr" className="canvas-numbers" aria-label={t('coordinates')}>X: {interaction.hovered?.x ?? '—'} · Y: {interaction.hovered?.y ?? '—'}</span>
      <span dir="ltr" className="canvas-numbers" aria-label={t('dimensions')}>{asset.width} × {asset.height}</span>
      <span dir="ltr" className="canvas-numbers" aria-label={t('zoomLevel')}>{Math.round(s.zoom * 100)}%</span>
      <span className="canvas-layer-status">{layer?.locked && <LockKeyhole size={13} />}<bdi>{layer?.name}</bdi></span>
    </footer>
    <p id="canvas-gestures" className="canvas-gesture-hint">{t('canvasGestures')}</p>
  </>
}

export function PixelCanvas() {
  const { t } = useTranslation()
  const { state: s, asset, clip, frame } = useActiveContext()
  return <main className="studio-viewport pixel-viewport" data-studio-viewport aria-label={t('viewport')}>
    <div className="viewport-heading"><span><FrameIcon size={16} />{asset?.name ?? t('noActiveAsset')}</span>
      <span className="studio-dimensions">{t(s.activeTool)}</span></div>
    {asset && clip && frame ? <CanvasSurface key={`${s.project?.id}:${asset.id}:${asset.width}:${asset.height}:${clip.id}:${frame.id}:${s.activeLayerId}`}
      asset={asset} clip={clip} frame={frame} /> : <div className="canvas-empty">{t('noActiveAsset')}</div>}
  </main>
}
