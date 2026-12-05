import { useState } from 'react'
import { useTranslation } from '../../i18n'
import type { PaletteRamp } from '../../core/types'
import { Button, Input } from '../primitives'
import { compactButton } from './studioVariants'

export function NewRampForm({ available, onAdd, onClose }: { available: number; onAdd(ramp: PaletteRamp): void; onClose(): void }) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const colors = ['#202a3a', '#6a819c', '#dbe6eb'].slice(0, available)
  return <form className="mx-3.5 mt-4 grid gap-3.5 rounded-md border border-studio-border-strong/60 bg-studio-tab p-3 text-sm" onSubmit={event => {
    event.preventDefault()
    if (!name.trim() || !available) return
    onAdd({ id: crypto.randomUUID(), name: name.trim(), colors }); onClose()
  }}>
    <label className="grid gap-[5px]"><span>{t('rampName')}</span><Input autoFocus required maxLength={80} placeholder={t('newRamp')} value={name} onChange={e => setName(e.target.value)} /></label>
    <footer className="flex justify-end gap-2"><Button size="xs" className={compactButton} onClick={onClose}>{t('cancel')}</Button><Button type="submit" size="xs" variant="primary" className={compactButton} disabled={!name.trim() || !available}>{t('addRamp')}</Button></footer>
  </form>
}
