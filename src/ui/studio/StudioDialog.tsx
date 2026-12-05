import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { IconButton } from '../primitives'
import { compactIcon } from './studioVariants'

export function StudioDialog({ title, onClose, children, wide = false }: { title: string; onClose(): void; children: ReactNode; wide?: boolean }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    dialog?.showModal()
    return () => { dialog?.close(); if (previous instanceof HTMLElement) previous.focus() }
  }, [])
  return <dialog ref={ref} className={`m-auto max-h-[calc(100dvh-48px)] overflow-y-auto rounded-xl border border-studio-border-strong/70 bg-studio-dialog p-0 text-studio-text shadow-studio-dialog backdrop:bg-[#05070b]/75 backdrop:backdrop-blur-sm motion-safe:animate-modal-in ${wide ? 'w-[min(560px,calc(100%-32px))]' : 'w-[min(440px,calc(100%-32px))]'}`} aria-labelledby="studio-dialog-title"
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <section className="p-[22px]">
      <header className="mb-5 flex items-center justify-between gap-3"><h2 id="studio-dialog-title" className="text-xl font-medium leading-tight">{title}</h2><IconButton size="xs" variant="ghost" className={compactIcon} aria-label={t('close')} onClick={onClose}><X size={18} /></IconButton></header>
      {children}
    </section>
  </dialog>
}
