import { useState } from 'react'
import { useTranslation } from '../../i18n'
import type { PaletteRamp } from '../../core/types'

export function NewRampForm({ available, onAdd, onClose }: { available: number; onAdd(ramp: PaletteRamp): void; onClose(): void }) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const colors = ['#202a3a', '#6a819c', '#dbe6eb'].slice(0, available)
  return <form className="studio-form new-ramp-form" onSubmit={event => {
    event.preventDefault()
    if (!name.trim() || !available) return
    onAdd({ id: crypto.randomUUID(), name: name.trim(), colors }); onClose()
  }}>
    <label className="field-group"><span>{t('rampName')}</span><input autoFocus required maxLength={80} placeholder={t('newRamp')} value={name} onChange={e => setName(e.target.value)} /></label>
    <footer><button type="button" className="studio-button" onClick={onClose}>{t('cancel')}</button><button className="studio-button primary" disabled={!name.trim() || !available}>{t('addRamp')}</button></footer>
  </form>
}
