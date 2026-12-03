import { useRef } from 'react'
import { useTranslation } from '../../i18n'

interface Props { color: string; index: number; selected: boolean; onSelect(): void; onEdit(color: string): void }

export function PaletteSwatch({ color, index, selected, onSelect, onEdit }: Props) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  return <div className={`palette-swatch ${selected ? 'selected' : ''}`}>
    <button className="swatch-select" style={{ background: color }} aria-label={`${t('activeColor')} #${index}: ${color}`}
      aria-pressed={selected} title={`${color} · #${index}`} onClick={onSelect} onDoubleClick={() => input.current?.click()}>
      <span>{index}</span>
    </button>
    <input ref={input} type="color" value={color.slice(0, 7)} aria-label={`${t('editColor')} #${index}`} title={`${t('editColor')} #${index}`}
      onChange={event => onEdit(event.target.value)} />
  </div>
}
