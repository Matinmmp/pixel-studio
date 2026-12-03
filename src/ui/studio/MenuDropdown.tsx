import { Check } from 'lucide-react'
import { useTranslation } from '../../i18n'
import type { StudioMenu } from './studioMenus'

export function MenuDropdown({ menu, id, onClose }: { menu: StudioMenu; id: string; onClose(): void }) {
  const { t } = useTranslation()
  return <div className="studio-menu-dropdown" role="menu" id={id} aria-labelledby={`${id}-trigger`}>
    {menu.items.map((entry, index) => {
      if ('separator' in entry) return <div className="studio-menu-divider" role="separator" key={index} />
      if ('heading' in entry) return <div className="studio-menu-heading" role="presentation" key={entry.heading}>{t(entry.heading)}</div>
      const checked = entry.checked !== undefined
      return <button key={entry.label} className="studio-menu-item" tabIndex={-1}
        aria-label={t(entry.label)} aria-keyshortcuts={entry.shortcut?.replace('Ctrl', 'Control').replace('Esc', 'Escape')}
        role={checked ? entry.radio ? 'menuitemradio' : 'menuitemcheckbox' : 'menuitem'}
        aria-checked={checked ? entry.checked : undefined} disabled={entry.disabled}
        onClick={() => { onClose(); entry.run() }}>
        <span className="studio-menu-check" aria-hidden="true">{entry.checked && <Check size={14} />}</span>
        <span>{t(entry.label)}</span>{entry.shortcut && <kbd dir="ltr">{entry.shortcut}</kbd>}
      </button>
    })}
  </div>
}
