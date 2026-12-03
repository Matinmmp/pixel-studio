import { useEffect, useRef } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { flattenRamps } from '../../core/palette'
import { generateStylePreviewPixels } from '../../core/presets'
import type { PaletteRamp, StyleContract } from '../../core/types'
import { useTranslation } from '../../i18n'

interface Props { contract: StyleContract; onChange: (contract: StyleContract) => void }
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

export function RampPreviewPanel({ contract, onChange }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { t } = useTranslation()
  useEffect(() => {
    const node = canvas.current
    if (!node) return
    const context = node.getContext('2d')
    if (!context) return
    const pixels = generateStylePreviewPixels(contract)
    const palette = flattenRamps(contract.ramps)
    const image = context.createImageData(16, 16)
    pixels.forEach((index, i) => {
      if (!index) { image.data.set([0, 0, 0, 0], i * 4); return }
      const [r, g, b, a] = palette.rgba[index]
      image.data.set([r, g, b, a], i * 4)
    })
    context.imageSmoothingEnabled = false
    context.putImageData(image, 0, 0)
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
  const addRamp = () => change(draft => draft.ramps.push({ id: crypto.randomUUID(), name: `Ramp ${draft.ramps.length + 1}`, colors: ['#20283b', '#8794ae'], indices: [] }))
  return (
    <aside className="preview-panel">
      <div className="preview-heading"><div><p className="eyebrow">{t('contractRender')}</p><h3>{t('preview')}</h3></div><span className="preview-live"><i /> {t('live')}</span></div>
      <div className="preview-stage"><canvas ref={canvas} width={16} height={16} aria-label={t('preview')} /><span>16 × 16</span></div>
      <div className="ramp-heading"><h3>{t('paletteRamps')}</h3><button className="icon-button accent-hover" onClick={addRamp} aria-label={t('addRamp')}><Plus size={16} /></button></div>
      <div className="ramp-list">{contract.ramps.map(ramp => <div className="ramp-card" key={ramp.id}>
        <div className="ramp-name-row"><input className="ramp-name" value={ramp.name} aria-label={t('rampName')} onChange={event => patchRamp(ramp, item => { item.name = event.target.value })} />
          <button className="icon-button danger-hover ramp-remove" onClick={() => change(draft => { if (draft.ramps.length > 1) draft.ramps = draft.ramps.filter(item => item.id !== ramp.id) })} aria-label={t('removeRamp')}><Trash2 size={14} /></button></div>
        <div className="swatch-row">{ramp.colors.map((color, index) => <label className="swatch-control" key={`${ramp.id}-${index}`} title={color}><input type="color" value={/^#[\da-f]{6}$/i.test(color) ? color : color.slice(0, 7)} aria-label={`${ramp.name} ${index + 1}`} onChange={event => patchRamp(ramp, item => { item.colors[index] = event.target.value })} /></label>)}
          <button className="swatch-add" onClick={() => patchRamp(ramp, item => item.colors.push(item.colors.at(-1) ?? '#8892a8'))} aria-label={t('addRamp')}>+</button></div>
      </div>)}</div>
      <p className="ramp-footnote">{t('toolRamp')}</p>
    </aside>
  )
}
