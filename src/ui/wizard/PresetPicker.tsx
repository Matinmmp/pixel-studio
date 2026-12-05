import { useState } from 'react'
import { Check, Search } from 'lucide-react'
import { STYLE_PRESETS } from '../../core/presets'
import { getPresetPreviewSlug } from '../../core/presetPreview'
import type { StyleContract } from '../../core/types'
import { getPresetLabel, useTranslation } from '../../i18n'
import { applyStylePreset } from './presetSelection'
// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { hasCustomNotes } from './presetSelection'
import { perspectiveLabels } from './contractLabels'
// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { Button, Input } from '../primitives'
import { Input } from '../primitives'

interface Props { contract: StyleContract; onChange: (contract: StyleContract) => void; selected: string; onSelect: (id: string) => void }

export function PresetPicker({ contract, onChange, selected, onSelect }: Props) {
  const { t, language } = useTranslation()
  const [query, setQuery] = useState('')
  const previous = STYLE_PRESETS.find(preset => preset.id === selected)!
  // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
  // const custom = hasCustomNotes(contract.promptNotes, previous.styleContract.promptNotes)
  const filtered = STYLE_PRESETS.filter(preset => `${preset.name} ${getPresetLabel(preset.id, preset.name)}`
    .toLocaleLowerCase(language).includes(query.toLocaleLowerCase(language)))
  function apply(preset: typeof STYLE_PRESETS[number]) {
    onChange(applyStylePreset(contract, preset.styleContract, previous.styleContract.promptNotes))
    onSelect(preset.id)
  }
  return <div>
    <div className="mb-2.5 flex items-center gap-2"><h3 className="text-[15px] font-semibold">{t('chooseStyle')}</h3><span className="inline-grid h-[25px] min-w-[26px] place-items-center rounded-md border border-studio-border bg-white/[.02] font-mono text-[13px] text-studio-muted">{STYLE_PRESETS.length}</span></div>
    <label className="flex h-10 items-center gap-2 rounded-md border border-studio-border bg-studio-bg px-3 text-studio-muted transition focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/10"><Search size={16} /><Input className="min-h-0! border-0! bg-transparent! p-0! text-sm! focus-visible:ring-0!" value={query} onChange={event => setQuery(event.target.value)}
      placeholder={t('search')} aria-label={t('search')} /></label>
    <div className="mt-3 grid max-h-[286px] grid-cols-3 gap-2 overflow-y-auto p-[1px] pe-[3px] pb-[3px] ps-[1px] max-[920px]:grid-cols-2">{filtered.map(preset => <button type="button"
      className={`relative flex min-h-[120px] flex-col items-stretch justify-start gap-[5px] overflow-hidden rounded-md border p-[7px] text-start transition duration-150 hover:-translate-y-px hover:border-studio-border-strong hover:bg-studio-elevated ${selected === preset.id ? 'border-accent/60 bg-accent/5 shadow-[inset_0_0_0_1px_#b6f36a17]' : 'border-studio-border bg-studio-panel'}`} key={preset.id} onClick={() => apply(preset)}
      aria-pressed={selected === preset.id} aria-label={`${t('selectPreset')}: ${getPresetLabel(preset.id, preset.name)}`}>
      <img className="aspect-video w-full rounded object-cover pixelated" src={`/presets/thumbs/${getPresetPreviewSlug(preset.id)}.webp`} alt="" />
      <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-medium">{getPresetLabel(preset.id, preset.name)}</span>
      <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-sm text-studio-muted">{preset.styleContract.baseTileSize}px · {t(perspectiveLabels[preset.styleContract.perspective])}</span>
      {selected === preset.id && <span className="absolute end-[7px] top-[7px] grid size-[17px] place-items-center rounded-full bg-accent text-accent-ink"><Check size={12} /></span>}
    </button>)}{!filtered.length && <p className="col-span-full px-0.5 py-3 text-sm text-studio-muted">{t('noStyleResults')}</p>}</div>
    {/* // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
    {custom && <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="text-[13px] text-studio-muted">{t('customNotesKept')}</span>
      <Button type="button" size="xs" variant="secondary" onClick={() => onChange({ ...contract, promptNotes: previous.styleContract.promptNotes })}>{t('loadPresetNotes')}</Button></div>} */}
  </div>
}
