import { useState } from 'react'
import { Check, Search, WandSparkles } from 'lucide-react'
import { STYLE_PRESETS } from '../../core/presets'
import type { PaletteRamp, StyleContract } from '../../core/types'
import { getPresetLabel, useTranslation } from '../../i18n'
import { ContractControls } from './ContractControls'
import { ReferenceImageInput } from './ReferenceImageInput'

interface Props { contract: StyleContract; onContractChange: (contract: StyleContract) => void; onRamps: (ramps: PaletteRamp[]) => void; onPreview: (url: string) => void; previewUrl: string | null }

export function ManualWizardTab({ contract, onContractChange, onRamps, onPreview, previewUrl }: Props) {
  const { t, language } = useTranslation()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(STYLE_PRESETS[0].id)
  const filtered = STYLE_PRESETS.filter(preset => `${preset.name} ${getPresetLabel(preset.id, preset.name)}`.toLocaleLowerCase(language).includes(query.toLocaleLowerCase(language)))
  const apply = (preset: typeof STYLE_PRESETS[number]) => {
    setSelected(preset.id)
    onContractChange(structuredClone(preset.styleContract))
  }
  return (
    <div className="manual-tab-content">
      <div className="manual-notice"><WandSparkles size={16} /><span>{t('manualNotice')}</span></div>
      <div className="field-label-row"><h3>{t('chooseStyle')}</h3><span className="count-badge">21</span></div>
      <label className="search-field"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={t('search')} aria-label={t('search')} /></label>
      <div className="preset-grid">{filtered.map(preset => <button className={`preset-card ${selected === preset.id ? 'selected' : ''}`} key={preset.id} onClick={() => apply(preset)} aria-label={`${t('selectPreset')}: ${getPresetLabel(preset.id, preset.name)}`}>
        <span className="preset-colors">{preset.styleContract.ramps.slice(0, 4).map(ramp => <i key={ramp.id} style={{ background: ramp.colors[Math.floor(ramp.colors.length / 2)] }} />)}</span>
        <span className="preset-card-name">{getPresetLabel(preset.id, preset.name)}</span><span className="preset-card-size">{preset.styleContract.baseTileSize}px · {t(preset.styleContract.perspective === 'isometric' ? 'perspectiveIso' : preset.styleContract.perspective === 'side-scroller' ? 'perspectiveSide' : 'perspectiveTopDown')}</span>{selected === preset.id && <span className="preset-check"><Check size={12} /></span>}
      </button>)}{!filtered.length && <p className="muted empty-search">{t('noStyleResults')}</p>}</div>
      <div className="manual-divider" /><ContractControls contract={contract} onChange={onContractChange} />
      <ReferenceImageInput onExtract={onRamps} onPreview={onPreview} previewUrl={previewUrl} />
    </div>
  )
}
