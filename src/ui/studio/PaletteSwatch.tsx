import { useRef } from 'react'
import { useTranslation } from '../../i18n'

interface Props { color: string; index: number; selected: boolean; onSelect(): void; onEdit(color: string): void }

export function PaletteSwatch({ color, index, selected, onSelect, onEdit }: Props) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  return <div className={`flex w-[37px] flex-col gap-[3px] rounded border p-0.5 ${selected ? 'border-accent bg-accent/10' : 'border-transparent'}`}>
    <button className="flex size-[31px] items-end justify-center rounded-[3px] border border-white/15 p-0" style={{ background: color }} aria-label={`${t('activeColor')} #${index}: ${color}`}
      aria-pressed={selected} title={`${color} · #${index}`} onClick={onSelect} onDoubleClick={() => input.current?.click()}>
      <span className="w-full rounded-b-[2px] bg-black/60 text-center text-[13px] leading-tight text-white">{index}</span>
    </button>
    <input ref={input} className="block h-[19px] w-[31px] cursor-pointer rounded-[3px] border border-studio-border-strong/70 bg-studio-hover px-0.5 py-0" type="color" value={color.slice(0, 7)} aria-label={`${t('editColor')} #${index}`} title={`${t('editColor')} #${index}`}
      onChange={event => onEdit(event.target.value)} />
  </div>
}
