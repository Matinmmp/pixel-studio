import type { StyleContract } from '../../core/types'
import { useTranslation, type TranslationKey } from '../../i18n'
import { HelpTooltip } from '../components/HelpTooltip'

interface Props { contract: StyleContract; onChange: (contract: StyleContract) => void }
type Choice<T extends string | number> = { value: T; label: string }

export function ContractControls({ contract, onChange }: Props) {
  const { t } = useTranslation()
  const fields: { key: 'perspective' | 'baseTileSize' | 'outlineRule' | 'lightDirection' | 'shadingStyle'; help: TranslationKey; options: Choice<string | number>[] }[] = [
    { key: 'perspective', help: 'toolPerspective', options: [['top-down-3/4', 'perspectiveTopDown'], ['top-down', 'perspectiveTop'], ['isometric', 'perspectiveIso'], ['side-scroller', 'perspectiveSide'], ['custom', 'perspectiveCustom']] .map(([value, label]) => ({ value, label: label as TranslationKey })) },
    { key: 'baseTileSize', help: 'toolTile', options: [8, 16, 32, 64, 128].map(value => ({ value, label: `${value} × ${value}` })) },
    { key: 'outlineRule', help: 'toolOutline', options: [['none', 'outlineNone'], ['black', 'outlineBlack'], ['colored-sel-out', 'outlineColored']].map(([value, label]) => ({ value, label: label as TranslationKey })) },
    { key: 'lightDirection', help: 'toolLight', options: [['top-left', 'lightTopLeft'], ['top', 'lightTop'], ['top-right', 'lightTopRight'], ['left', 'lightLeft'], ['right', 'lightRight']].map(([value, label]) => ({ value, label: label as TranslationKey })) },
    { key: 'shadingStyle', help: 'toolShading', options: [['flat', 'shadeFlat'], ['cel', 'shadeCel'], ['soft', 'shadeSoft']].map(([value, label]) => ({ value, label: label as TranslationKey })) },
  ]
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-3.5 max-[460px]:grid-cols-1">{fields.map(field => <div className="grid min-w-0 gap-1.5" key={field.key}>
      <label className="flex min-h-6 items-center gap-2 text-sm font-medium" htmlFor={`contract-${field.key}`}>{t(field.key)} <HelpTooltip helpKey={field.help} /></label>
      <select className="min-h-[41px] w-full rounded-md border border-studio-border bg-studio-surface px-3 py-[7px] text-[13px] text-studio-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60" id={`contract-${field.key}`} value={contract[field.key]} onChange={event => onChange({ ...contract, [field.key]: field.key === 'baseTileSize' ? Number(event.target.value) as StyleContract['baseTileSize'] : event.target.value } as StyleContract)}>
        {field.options.map(option => <option key={option.value} value={option.value}>{field.key === 'baseTileSize' ? option.label : t(option.label as TranslationKey)}</option>)}
      </select>
    </div>)}
    </div>
  )
}
