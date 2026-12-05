import { useState } from 'react'
import { Palette, Plus } from 'lucide-react'
import { flattenRamps } from '../../core/palette'
import type { PaletteRamp } from '../../core/types'
import { getRampLabel, useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { HelpTooltip } from '../components/HelpTooltip'
import { NewRampForm } from './NewRampForm'
import { PaletteSwatch } from './PaletteSwatch'
import { Badge, Button, IconButton } from '../primitives'
import { compactButton, compactIcon, panel, panelBadge, panelEmpty, panelHeader, panelTitle } from './studioVariants'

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
  return <section className={panel} aria-label={t('paletteRamps')}>
    <header className={panelHeader}><h2 className={panelTitle}><Palette size={17} />{t('paletteRamps')}</h2><HelpTooltip helpKey="helpPaletteLive" /><Badge className={panelBadge}>{count}/255</Badge></header>
    <div className="space-y-[13px] px-3.5">
      {ramps.map(ramp => <section key={ramp.id} aria-label={getRampLabel(ramp.id, ramp.name)}>
        <header className="mb-[5px] flex items-center justify-between gap-1.5"><h3 className="text-[13px] font-medium text-studio-muted [overflow-wrap:anywhere]">{getRampLabel(ramp.id, ramp.name)}</h3><IconButton size="xs" variant="ghost" className={`${compactIcon} size-6!`} aria-label={`${t('addColor')}: ${getRampLabel(ramp.id, ramp.name)}`} title={count === 255 ? t('paletteFull') : t('addColor')} disabled={count === 255}
          onClick={() => updateRamps(ramps.map(item => item.id === ramp.id ? { ...item, colors: [...item.colors, '#ffffff'] } : item))}><Plus size={16} /></IconButton></header>
        <div className="flex flex-wrap gap-[5px]" dir="ltr">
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
      : <Button size="xs" className={`${compactButton} mx-3.5 mt-4 w-[calc(100%-28px)] border-dashed`} disabled={count === 255} onClick={() => setAdding(true)}><Plus size={16} />{t('addRamp')}</Button>}
    {count === 255 && <p className={panelEmpty}>{t('paletteFull')}</p>}
  </section>
}
