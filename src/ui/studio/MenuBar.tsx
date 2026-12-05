import { useEffect, useRef, useState } from 'react'
import { useTranslation } from '../../i18n'
import { MenuDropdown } from './MenuDropdown'
import { useStudioMenus } from './studioMenus'
import type { StudioActions } from './useStudioActions'

export function MenuBar({ actions }: { actions: StudioActions }) {
  const { t, language } = useTranslation()
  const menus = useStudioMenus(actions)
  const [open, setOpen] = useState<number | null>(null)
  const root = useRef<HTMLElement>(null)
  const triggers = useRef<(HTMLButtonElement | null)[]>([])
  const close = (restore = false) => { setOpen(null); if (restore && open !== null) triggers.current[open]?.focus() }
  const openMenu = (index: number, edge?: 'first' | 'last') => {
    setOpen(index)
    if (edge) requestAnimationFrame(() => {
      const items = root.current?.querySelectorAll<HTMLButtonElement>('[role="menu"] button:not(:disabled)')
      items?.[edge === 'first' ? 0 : items.length - 1]?.focus()
    })
  }
  useEffect(() => {
    const outside = (event: Event) => { if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(null) }
    const focusMenu = (event: KeyboardEvent) => {
      if (event.key !== 'F10' || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return
      if (document.querySelector('dialog[open], [role="dialog"]')) return
      event.preventDefault(); triggers.current[0]?.focus()
    }
    document.addEventListener('pointerdown', outside); document.addEventListener('focusin', outside)
    window.addEventListener('keydown', focusMenu)
    return () => {
      document.removeEventListener('pointerdown', outside); document.removeEventListener('focusin', outside)
      window.removeEventListener('keydown', focusMenu)
    }
  }, [])
  return <nav ref={root} className="relative z-30 flex h-8 shrink-0 items-center border-b border-studio-border/80 bg-studio-menu pe-3.5 ps-2 [&_button:focus-visible]:outline-1 [&_button:focus-visible]:outline-accent [&_button:focus-visible]:outline-offset-[-2px]" aria-label={t('menuBar')}
    onKeyDown={event => {
      const triggerIndex = triggers.current.findIndex(element => element === event.target)
      const current = open ?? Math.max(0, triggerIndex)
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); return }
      if (event.key === 'Tab') { close(); return }
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault(); event.stopPropagation()
        const step = (event.key === 'ArrowRight' ? 1 : -1) * (language === 'fa' ? -1 : 1)
        const next = (current + step + menus.length) % menus.length
        triggers.current[next]?.focus()
        if (open !== null) openMenu(next, triggerIndex === -1 ? 'first' : undefined)
        return
      }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
      event.preventDefault(); event.stopPropagation()
      if (triggerIndex !== -1) { openMenu(triggerIndex, event.key === 'ArrowUp' || event.key === 'End' ? 'last' : 'first'); return }
      const items = Array.from(root.current?.querySelectorAll<HTMLButtonElement>('[role="menu"] button:not(:disabled)') ?? [])
      const index = items.indexOf(event.target as HTMLButtonElement)
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
        : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
      items[next]?.focus()
    }}>
    <div className="flex h-full items-center gap-0.5" role="menubar" aria-label={t('menuBar')}>
      {menus.map((menu, index) => {
        const id = `studio-menu-${index}`
        return <div className="relative h-full" key={menu.label} onMouseEnter={() => { if (open !== null) setOpen(index) }}>
          <button ref={element => { triggers.current[index] = element }} id={`${id}-trigger`} role="menuitem"
            tabIndex={open === null ? index === 0 ? 0 : -1 : index === open ? 0 : -1}
            className="h-full rounded-[3px] border-0 bg-transparent px-[11px] text-[13px] text-studio-muted hover:bg-studio-hover hover:text-studio-text aria-expanded:bg-studio-hover aria-expanded:text-studio-text max-[760px]:px-[9px]" aria-haspopup="menu" aria-expanded={open === index} aria-controls={open === index ? id : undefined}
            onClick={() => open === index ? close() : openMenu(index)}>{t(menu.label)}</button>
          {open === index && <MenuDropdown menu={menu} id={id} onClose={() => close(true)} />}
        </div>
      })}
    </div>
    <span className="ms-auto text-[13px] tracking-[.14em] text-studio-subtle max-[760px]:hidden" aria-hidden="true">PIXEL STUDIO</span>
  </nav>
}
