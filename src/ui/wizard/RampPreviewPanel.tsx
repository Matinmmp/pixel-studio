import { useEffect, useRef, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { flattenRamps } from '../../core/palette'
import { generateStylePreviewPixels } from '../../core/presets'
import type { PaletteRamp, StyleContract } from '../../core/types'
import { getRampLabel, useTranslation } from '../../i18n'
import { renderPreviewCanvas } from './renderPreviewCanvas'
import { suggestSwatchColor } from './suggestSwatchColor'
import { useScenePreview } from './useScenePreview'
import { Button, IconButton, Input } from '../primitives'

interface Props { contract: StyleContract; onChange: (contract: StyleContract) => void; presetId: string }
const clone = (value: StyleContract) => structuredClone(value)

function retainIndices(previous: StyleContract, next: StyleContract): StyleContract {
  const used = new Set<number>()
  const prior = new Map(previous.ramps.map(ramp => [ramp.id, ramp]))
  let candidate = 1
  next.ramps = next.ramps.map(ramp => {
    const old = prior.get(ramp.id)
    const indices = ramp.colors.map((_, i) => {
      const retained = old?.indices?.[i]
      if (retained !== undefined && !used.has(retained)) { used.add(retained); return retained }
      while (used.has(candidate)) candidate++
      const fresh = candidate++
      used.add(fresh)
      return fresh
    })
    return { ...ramp, indices }
  })
  return next
}

export function RampPreviewPanel({ contract, onChange, presetId }: Props) {
  const sceneCanvas = useRef<HTMLCanvasElement>(null)
  const spriteCanvas = useRef<HTMLCanvasElement>(null)
  const [viewChoice, setViewChoice] = useState<{ presetId: string; mode: 'scene' | 'sprite' } | null>(null)
  const { t } = useTranslation()
  const scene = useScenePreview(presetId, contract)
  const view = scene.available === false ? 'sprite' : viewChoice?.presetId === presetId ? viewChoice.mode : 'scene'
  const setView = (mode: 'scene' | 'sprite') => setViewChoice({ presetId, mode })
  useEffect(() => {
    const node = sceneCanvas.current
    if (!node || !scene.pixels) return
    renderPreviewCanvas(node, scene.pixels, scene.width, scene.height, flattenRamps(contract.ramps))
  }, [scene.pixels, scene.width, scene.height, contract.ramps])
  useEffect(() => {
    const node = spriteCanvas.current
    if (!node) return
    const pixels = generateStylePreviewPixels(contract)
    renderPreviewCanvas(node, pixels, 16, 16, flattenRamps(contract.ramps))
  }, [contract])

  const change = (update: (draft: StyleContract) => void) => {
    const next = clone(contract)
    update(next)
    onChange(retainIndices(contract, next))
  }
  const patchRamp = (ramp: PaletteRamp, update: (item: PaletteRamp) => void) => change(draft => {
    const item = draft.ramps.find(value => value.id === ramp.id)
    if (item) update(item)
  })
  const addRamp = () => change(draft => {
    const existing = draft.ramps.flatMap(ramp => ramp.colors)
    const first = suggestSwatchColor(existing)
    const second = suggestSwatchColor([...existing, first])
    draft.ramps.push({ id: crypto.randomUUID(), name: `Ramp ${draft.ramps.length + 1}`, colors: [first, second], indices: [] })
  })
  return (
    <aside className="sticky top-[18px] min-w-0 rounded-[11px] border border-studio-border bg-studio-surface p-[17px] max-[920px]:p-[13px] max-[720px]:static">
      <div className="flex items-center justify-between gap-1.5"><div><p className="mb-1 text-[13px] font-medium uppercase tracking-widest text-studio-muted">{t('contractRender')}</p><h3 className="text-sm font-semibold">{t('preview')}</h3></div>
        <div className="flex items-center gap-2"><div className="flex rounded-md border border-studio-border bg-studio-bg p-0.5" role="group" aria-label={t('preview')}>
           <Button size="xs" variant="ghost" className={`min-h-0 rounded px-[7px] py-1 text-[13px] ${view === 'scene' ? 'bg-accent text-accent-ink hover:bg-accent' : 'text-studio-muted'}`} aria-pressed={view === 'scene'} disabled={scene.available === false} onClick={() => setView('scene')}>{t('scene')}</Button>
           <Button size="xs" variant="ghost" className={`min-h-0 rounded px-[7px] py-1 text-[13px] ${view === 'sprite' ? 'bg-accent text-accent-ink hover:bg-accent' : 'text-studio-muted'}`} aria-pressed={view === 'sprite'} onClick={() => setView('sprite')}>{t('sprite')}</Button>
        </div><span className="flex items-center gap-1.5 font-mono text-[13px] text-studio-muted"><i className="size-1.5 rounded-full bg-accent shadow-[0_0_12px_#b6f36a70]" />{t('live')}</span></div></div>
      <div className="relative mt-[13px] grid min-h-[198px] place-items-center overflow-hidden rounded-lg border border-studio-border bg-[#0c0f16] [background-image:linear-gradient(45deg,#171b24_25%,transparent_25%),linear-gradient(-45deg,#171b24_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#171b24_75%),linear-gradient(-45deg,transparent_75%,#171b24_75%)] [background-position:0_0,0_8px,8px_-8px,-8px_0] [background-size:16px_16px] max-[720px]:min-h-[180px]">
        <canvas ref={sceneCanvas} className="w-[min(100%,284px)] aspect-video object-contain pixelated" width={scene.width} height={scene.height}
          aria-label={t('preview')} hidden={view !== 'scene'} />
        <canvas ref={spriteCanvas} className="size-40 pixelated" width={16} height={16}
          aria-label={t('preview')} hidden={view !== 'sprite'} />
        <span className="absolute end-2 bottom-[7px] font-mono text-[13px] text-studio-muted" dir="ltr">{view === 'scene' ? `${scene.width} × ${scene.height} · ${contract.baseTileSize}px`
          : `${contract.baseTileSize} × ${contract.baseTileSize}`}</span></div>
       <div className="mt-4 flex items-center justify-between border-b border-studio-border pb-2"><h3 className="text-sm font-semibold">{t('paletteRamps')}</h3><IconButton size="xs" variant="ghost" className="border-transparent text-accent hover:border-accent/30 hover:bg-accent/5" onClick={addRamp} aria-label={t('addRamp')}><Plus size={16} /></IconButton></div>
      <div className="grid max-h-[260px] gap-[7px] overflow-y-auto pt-[9px]">{contract.ramps.map(ramp => <div className="rounded-md border border-studio-border bg-studio-bg p-2" key={ramp.id}>
         <div className="flex items-center justify-between"><Input className="min-h-0 w-full min-w-0 border-0 bg-transparent px-0.5 py-[3px] text-[13px] focus-visible:ring-0" value={getRampLabel(ramp.id, ramp.name)} aria-label={t('rampName')} onChange={event => patchRamp(ramp, item => { item.name = event.target.value })} />
           <IconButton size="xs" variant="ghost" className="h-[26px] w-[26px] shrink-0 border-transparent text-studio-muted hover:border-danger/30 hover:bg-danger/5 hover:text-danger" onClick={() => change(draft => { if (draft.ramps.length > 1) draft.ramps = draft.ramps.filter(item => item.id !== ramp.id) })} aria-label={t('removeRamp')}><Trash2 size={14} /></IconButton></div>
        <div className="mt-[7px] flex flex-wrap items-center gap-[5px]">{ramp.colors.map((color, index) => <label className="inline-grid size-[25px] cursor-pointer place-items-center overflow-hidden rounded border border-white/15 bg-[conic-gradient(#555_25%,#888_0_50%,#555_0_75%,#888_0)_0/8px_8px]" key={`${ramp.id}-${index}`} title={color}><input className="size-[34px] -translate-x-[5px] -translate-y-[5px] cursor-pointer border-0 p-0" type="color" value={/^#[\da-f]{6}$/i.test(color) ? color : color.slice(0, 7)} aria-label={`${ramp.name} ${index + 1}`} onChange={event => patchRamp(ramp, item => { item.colors[index] = event.target.value })} /></label>)}
             <Button size="xs" variant="ghost" className="size-[25px] border border-dashed border-studio-border-strong p-0 text-lg text-studio-muted hover:border-accent hover:text-accent" onClick={() => patchRamp(ramp, item => item.colors.push(suggestSwatchColor(item.colors)))} aria-label={t('addRamp')}>+</Button></div>
       </div>)}</div>
      <p className="mt-2.5 text-sm leading-relaxed text-studio-muted">{t('toolRamp')}</p>
    </aside>
  )
}
