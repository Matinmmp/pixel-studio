import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { useTranslation } from '../../i18n'

export function StudioDialog({ title, onClose, children }: { title: string; onClose(): void; children: ReactNode }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    dialog?.showModal()
    return () => { dialog?.close(); if (previous instanceof HTMLElement) previous.focus() }
  }, [])
  return <dialog ref={ref} className="studio-dialog" aria-labelledby="studio-dialog-title"
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <section className="studio-dialog-content">
      <header><h2 id="studio-dialog-title">{title}</h2><button type="button" className="studio-icon" aria-label={t('close')} onClick={onClose}><X size={18} /></button></header>
      {children}
    </section>
  </dialog>
}
