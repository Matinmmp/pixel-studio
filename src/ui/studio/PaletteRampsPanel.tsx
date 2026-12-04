import { useState } from 'react'
import { Palette, Plus } from 'lucide-react'
import { flattenRamps } from '../../core/palette'
import type { PaletteRamp } from '../../core/types'
import { getRampLabel, useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { HelpTooltip } from '../components/HelpTooltip'
import { NewRampForm } from './NewRampForm'
import { PaletteSwatch } from './PaletteSwatch'

export function PaletteRampsPanel() {
  const { t } = useTranslation()
  const s = useStudioStore()
  const [adding, setAdding] = useState(false)
  if (!s.project) return null
  const ramps = s.project.styleContract.ramps
  const palette = flattenRamps(ramps)
  const count = ramps.reduce((total, ramp) => total + ramp.colors.length, 0)
  const updateRamps = (next: PaletteRamp[]) => s.dispatchCommand({ id: crypto.randomUUID(), type: 'UPDATE_STYLE_CONTRACT', actor: 'human', payload: { ramps: next } })
  const swatches = Array.from({ length: 255 }, (_,offset) => ({ index: offset + 1, entry: palette.getRampForIndex(offset + 1) }))
  return <section className="studio-panel palette-panel" aria-label={t('paletteRamps')}>
    <header className="studio-panel-title"><h2><Palette size={17} />{t('paletteRamps')}</h2><HelpTooltip helpKey="helpPaletteLive" /><span className="studio-badge">{count}/255</span></header>
    <div className="ramps-list">
      {ramps.map(ramp => <section className="studio-ramp" key={ramp.id} aria-label={getRampLabel(ramp.id, ramp.name)}>
        <header><h3>{getRampLabel(ramp.id, ramp.name)}</h3><button className="studio-icon" aria-label={`${t('addColor')}: ${getRampLabel(ramp.id, ramp.name)}`} title={count === 255 ? t('paletteFull') : t('addColor')} disabled={count === 255}
          onClick={() => updateRamps(ramps.map(item => item.id === ramp.id ? { ...item, colors: [...item.colors, '#ffffff'] } : item))}><Plus size={16} /></button></header>
        <div className="ramp-swatches" dir="ltr">
          {swatches.filter(swatch => swatch.entry?.ramp.id === ramp.id).sort((a, b) => a.entry!.colorOffset - b.entry!.colorOffset).map(({ index, entry }) => <PaletteSwatch key={index}
            color={palette.colors[index]!} index={index} selected={s.activeColorIndex === index} onSelect={() => s.setActiveColorIndex(index)}
            onEdit={color => {
              if (color === palette.colors[index]) return
              updateRamps(ramps.map(item => item.id === ramp.id ? { ...item, colors: item.colors.map((hex, offset) => offset === entry!.colorOffset ? color : hex) } : item))
            }} />)}
        </div>
      </section>)}
    </div>
    {adding ? <NewRampForm available={255 - count} onClose={() => setAdding(false)} onAdd={ramp => updateRamps([...ramps, ramp])} />
      : <button className="studio-button add-ramp" disabled={count === 255} onClick={() => setAdding(true)}><Plus size={16} />{t('addRamp')}</button>}
    {count === 255 && <p className="panel-empty">{t('paletteFull')}</p>}
  </section>
}
