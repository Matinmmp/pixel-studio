import { Check } from 'lucide-react'
import { useTranslation } from '../../i18n'
import type { StudioMenu } from './studioMenus'

export function MenuDropdown({ menu, id, onClose }: { menu: StudioMenu; id: string; onClose(): void }) {
  const { t } = useTranslation()
  return <div className="absolute start-0 top-[calc(100%+2px)] max-h-[calc(100dvh-44px)] w-max min-w-[258px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-[5px] border border-studio-border-strong/60 bg-studio-dropdown p-[5px] shadow-studio-menu" role="menu" id={id} aria-labelledby={`${id}-trigger`}>
    {menu.items.map((entry, index) => {
      if ('separator' in entry) return <div className="mx-1 my-[5px] h-px bg-studio-border" role="separator" key={index} />
      if ('heading' in entry) return <div className="pe-[9px] ps-[29px] pt-[5px] pb-[3px] text-[13px] text-studio-muted" role="presentation" key={entry.heading}>{t(entry.heading)}</div>
      const checked = entry.checked !== undefined
      return <button key={entry.label} className="flex min-h-[29px] w-full items-center gap-2 rounded-[3px] border-0 bg-transparent px-[9px] py-1 text-start text-[13px] whitespace-nowrap text-studio-text enabled:hover:bg-accent/10 enabled:hover:text-accent focus-visible:bg-accent/10 focus-visible:text-accent focus-visible:outline-none disabled:cursor-default disabled:opacity-35" tabIndex={-1}
        aria-label={t(entry.label)} aria-keyshortcuts={entry.shortcut?.replace('Ctrl', 'Control').replace('Esc', 'Escape')}
        role={checked ? entry.radio ? 'menuitemradio' : 'menuitemcheckbox' : 'menuitem'}
        aria-checked={checked ? entry.checked : undefined} disabled={entry.disabled}
        onClick={() => { onClose(); entry.run() }}>
        <span className="inline-flex w-[15px] shrink-0 text-accent" aria-hidden="true">{entry.checked && <Check size={14} />}</span>
        <span>{t(entry.label)}</span>{entry.shortcut && <kbd className="ms-auto ps-[26px] font-sans text-[13px] text-studio-muted" dir="ltr">{entry.shortcut}</kbd>}
      </button>
    })}
  </div>
}
