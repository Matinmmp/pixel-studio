import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import type { TranslationKey } from '../../i18n'
import { saveProjectNow } from '../../store/projectPersistence'
import { useStudioStore, type ActiveView } from '../../store/useStudioStore'

export type StudioModal = 'export' | 'agent' | 'shortcuts'

export function useStudioActions() {
  const routeNavigate = useNavigate()
  const [modal, setModal] = useState<StudioModal | null>(null)
  const [toast, setToast] = useState<{ key: TranslationKey } | null>(null)
  const importInput = useRef<HTMLInputElement>(null)
  const openModal = useCallback((next: StudioModal) => {
    useStudioStore.getState().setIsPlaying(false); setModal(next)
  }, [])
  const saveNow = useCallback(async () => {
    const project = useStudioStore.getState().project
    if (!project) return false
    try { await saveProjectNow(project); setToast({ key: 'savedNow' }); return true }
    catch { setToast({ key: 'saveFailed' }); return false }
  }, [])
  const navigate = useCallback(async (view: ActiveView | 'close') => {
    if (!await saveNow()) return
    const state = useStudioStore.getState()
    if (view === 'close') { state.closeProject(); routeNavigate('/'); return }
    if (view === 'home') routeNavigate('/')
    else if (view === 'wizard') routeNavigate('/new')
    else if (view === 'docs') routeNavigate('/docs')
    else if (state.project) routeNavigate(`/studio/${state.project.id}`)
  }, [saveNow, routeNavigate])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2400)
    return () => window.clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    const shortcuts = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.isComposing) return
      const key = event.key.toLowerCase()
      if (key !== 's' && key !== 'e') return
      event.preventDefault(); event.stopPropagation()
      if (event.repeat) return
      if (key === 's') void saveNow()
      else if (!document.querySelector('dialog[open], [role="dialog"]')) openModal('export')
    }
    window.addEventListener('keydown', shortcuts, true)
    return () => window.removeEventListener('keydown', shortcuts, true)
  }, [saveNow, openModal])
  useEffect(() => {
    if (modal !== 'agent') return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setModal(null) }
    }
    window.addEventListener('keydown', close, true)
    return () => window.removeEventListener('keydown', close, true)
  }, [modal])
  return { modal, toast, importInput, openModal, saveNow, navigate, closeModal: () => setModal(null),
    importProject: () => { useStudioStore.getState().setIsPlaying(false); importInput.current?.click() } }
}

export type StudioActions = ReturnType<typeof useStudioActions>
