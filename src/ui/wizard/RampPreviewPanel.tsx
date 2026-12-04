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
    <aside className="preview-panel">
      <div className="preview-heading"><div><p className="eyebrow">{t('contractRender')}</p><h3>{t('preview')}</h3></div>
        <div className="preview-heading-actions"><div className="preview-mode" role="group" aria-label={t('preview')}>
           <Button size="xs" variant="ghost" aria-pressed={view === 'scene'} disabled={scene.available === false} onClick={() => setView('scene')}>{t('scene')}</Button>
           <Button size="xs" variant="ghost" aria-pressed={view === 'sprite'} onClick={() => setView('sprite')}>{t('sprite')}</Button>
        </div><span className="preview-live"><i /> {t('live')}</span></div></div>
      <div className={`preview-stage ${view === 'scene' ? 'scene-stage' : 'sprite-stage'}`}>
        <canvas ref={sceneCanvas} className="scene-preview-canvas" width={scene.width} height={scene.height}
          aria-label={t('preview')} hidden={view !== 'scene'} />
        <canvas ref={spriteCanvas} className="sprite-preview-canvas" width={16} height={16}
          aria-label={t('preview')} hidden={view !== 'sprite'} />
        <span>{view === 'scene' ? `${scene.width} × ${scene.height} · ${contract.baseTileSize}px`
          : `${contract.baseTileSize} × ${contract.baseTileSize}`}</span></div>
       <div className="ramp-heading"><h3>{t('paletteRamps')}</h3><IconButton size="xs" variant="ghost" className="icon-button accent-hover" onClick={addRamp} aria-label={t('addRamp')}><Plus size={16} /></IconButton></div>
      <div className="ramp-list">{contract.ramps.map(ramp => <div className="ramp-card" key={ramp.id}>
         <div className="ramp-name-row"><Input className="ramp-name" value={getRampLabel(ramp.id, ramp.name)} aria-label={t('rampName')} onChange={event => patchRamp(ramp, item => { item.name = event.target.value })} />
           <IconButton size="xs" variant="ghost" className="icon-button danger-hover ramp-remove" onClick={() => change(draft => { if (draft.ramps.length > 1) draft.ramps = draft.ramps.filter(item => item.id !== ramp.id) })} aria-label={t('removeRamp')}><Trash2 size={14} /></IconButton></div>
        <div className="swatch-row">{ramp.colors.map((color, index) => <label className="swatch-control" key={`${ramp.id}-${index}`} title={color}><input type="color" value={/^#[\da-f]{6}$/i.test(color) ? color : color.slice(0, 7)} aria-label={`${ramp.name} ${index + 1}`} onChange={event => patchRamp(ramp, item => { item.colors[index] = event.target.value })} /></label>)}
             <Button size="xs" variant="ghost" className="swatch-add" onClick={() => patchRamp(ramp, item => item.colors.push(suggestSwatchColor(item.colors)))} aria-label={t('addRamp')}>+</Button></div>
      </div>)}</div>
      <p className="ramp-footnote">{t('toolRamp')}</p>
    </aside>
  )
}
