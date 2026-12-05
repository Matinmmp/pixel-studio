import { Input } from '../../primitives'
import { timelineField } from './timelineVariants'

interface Props {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onCommit(value: number): void
}

export function TimelineNumberInput({ label, value, min, max, step = 1, onCommit }: Props) {
  return <label className="inline-flex items-center gap-[5px] text-[13px] whitespace-nowrap text-studio-muted"><span>{label}</span>
    <Input className={`${timelineField} w-[57px]!`} key={value} type="number" aria-label={label} defaultValue={value} min={min} max={max} step={step} dir="ltr"
      onBlur={event => {
        const input = event.currentTarget
        const number = input.valueAsNumber
        const next = Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : value
        input.value = String(next)
        if (next !== value) onCommit(next)
      }} onKeyDown={event => {
        if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur() }
        if (event.key === 'Escape') { event.currentTarget.value = String(value); event.currentTarget.blur() }
      }} />
  </label>
}
