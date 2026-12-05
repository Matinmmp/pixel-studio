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

const hudNumber = 'text-[13px] whitespace-nowrap [unicode-bidi:isolate]'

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
    <div className="relative min-h-[120px] w-full flex-1 touch-none overflow-hidden outline-none select-none focus-visible:shadow-[inset_0_0_0_1px_#b6f36a66]" data-canvas-stage ref={stage} dir="ltr" tabIndex={0}
      role="region" aria-label={t('pixelCanvas')} aria-describedby="canvas-gestures" style={{ cursor }} {...interaction.handlers}>
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 block size-full pixelated" data-pixel-canvas aria-label={t('pixelCanvas')} />
      {reference?.visible && <img className="pointer-events-none absolute z-[1] block object-fill pixelated" src={reference.imageUrl} alt={t('referenceAlt')} draggable={false}
        style={{ left: origin.x, top: origin.y, width: asset.width * s.zoom, height: asset.height * s.zoom, opacity: reference.opacity }} />}
      <canvas ref={overlay} className="pointer-events-none absolute inset-0 z-[2] block size-full" aria-hidden="true" />
    </div>
    <footer className="flex w-full shrink-0 items-center gap-3 border-t border-white/5 bg-studio-canvas-hud px-3.5 py-[9px] text-[13px] text-studio-muted" aria-label={t('canvasStatus')}>
      <span dir="ltr" className={hudNumber} aria-label={t('coordinates')}>X: {interaction.hovered?.x ?? '—'} · Y: {interaction.hovered?.y ?? '—'}</span>
      <span dir="ltr" className={hudNumber} aria-label={t('dimensions')}>{asset.width} × {asset.height}</span>
      <span dir="ltr" className={hudNumber} aria-label={t('zoomLevel')}>{Math.round(s.zoom * 100)}%</span>
      <span className="ms-auto inline-flex min-w-0 items-center gap-[5px] text-studio-subtle">{layer?.locked && <LockKeyhole size={13} className="shrink-0" />}<bdi className="truncate">{layer?.name}</bdi></span>
    </footer>
    <p id="canvas-gestures" className="w-full shrink-0 bg-studio-canvas-hint px-3.5 py-1.5 text-[13px] leading-normal text-studio-subtle">{t('canvasGestures')}</p>
  </>
}

export function PixelCanvas() {
  const { t } = useTranslation()
  const { state: s, asset, clip, frame } = useActiveContext()
  return <main className="relative flex min-h-0 min-w-0 flex-1 flex-col items-center overflow-hidden bg-studio-canvas bg-[radial-gradient(ellipse_at_50%_32%,#1b243222,transparent_65%)]" data-studio-viewport aria-label={t('viewport')}>
    <div className="flex min-h-[43px] w-full shrink-0 items-center justify-between gap-3 border-b border-white/[.025] bg-studio-menu px-[18px] text-[13px] text-studio-muted"><span className="flex min-w-0 items-center gap-2 [overflow-wrap:anywhere]"><FrameIcon size={16} className="shrink-0" />{asset?.name ?? t('noActiveAsset')}</span>
      <span className="text-[13px] whitespace-nowrap text-studio-subtle">{t(s.activeTool)}</span></div>
    {asset && clip && frame ? <CanvasSurface key={`${s.project?.id}:${asset.id}:${asset.width}:${asset.height}:${clip.id}`}
      asset={asset} clip={clip} frame={frame} /> : <div className="grid flex-1 place-items-center p-6 text-studio-subtle">{t('noActiveAsset')}</div>}
  </main>
}
