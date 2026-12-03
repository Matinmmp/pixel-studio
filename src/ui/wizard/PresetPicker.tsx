import { useState } from 'react'
import { Check, Search } from 'lucide-react'
import { STYLE_PRESETS } from '../../core/presets'
import type { StyleContract } from '../../core/types'
import { getPresetLabel, useTranslation } from '../../i18n'
import { applyStylePreset, hasCustomNotes } from './presetSelection'
import { perspectiveLabels } from './contractLabels'

interface Props { contract: StyleContract; onChange: (contract: StyleContract) => void }

export function PresetPicker({ contract, onChange }: Props) {
  const { t, language } = useTranslation()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(STYLE_PRESETS[0].id)
  const previous = STYLE_PRESETS.find(preset => preset.id === selected)!
  const custom = hasCustomNotes(contract.promptNotes, previous.styleContract.promptNotes)
  const filtered = STYLE_PRESETS.filter(preset => `${preset.name} ${getPresetLabel(preset.id, preset.name)}`
    .toLocaleLowerCase(language).includes(query.toLocaleLowerCase(language)))
  function apply(preset: typeof STYLE_PRESETS[number]) {
    onChange(applyStylePreset(contract, preset.styleContract, previous.styleContract.promptNotes))
    setSelected(preset.id)
  }
  return <div className="preset-picker">
    <div className="field-label-row"><h3>{t('chooseStyle')}</h3><span className="count-badge">{STYLE_PRESETS.length}</span></div>
    <label className="search-field"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)}
      placeholder={t('search')} aria-label={t('search')} /></label>
    <div className="preset-grid">{filtered.map(preset => <button type="button"
      className={`preset-card ${selected === preset.id ? 'selected' : ''}`} key={preset.id} onClick={() => apply(preset)}
      aria-pressed={selected === preset.id} aria-label={`${t('selectPreset')}: ${getPresetLabel(preset.id, preset.name)}`}>
      <span className="preset-colors">{preset.styleContract.ramps.slice(0, 4).map(ramp =>
        <i key={ramp.id} style={{ background: ramp.colors[Math.floor(ramp.colors.length / 2)] }} />)}</span>
      <span className="preset-card-name">{getPresetLabel(preset.id, preset.name)}</span>
      <span className="preset-card-size">{preset.styleContract.baseTileSize}px · {t(perspectiveLabels[preset.styleContract.perspective])}</span>
      {selected === preset.id && <span className="preset-check"><Check size={12} /></span>}
    </button>)}{!filtered.length && <p className="muted empty-search">{t('noStyleResults')}</p>}</div>
    {custom && <div className="preset-notes-action"><span className="muted tiny">{t('customNotesKept')}</span>
      <button type="button" className="button button-secondary button-small"
        onClick={() => onChange({ ...contract, promptNotes: previous.styleContract.promptNotes })}>{t('loadPresetNotes')}</button></div>}
  </div>
}
