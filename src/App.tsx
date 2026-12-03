import { useEffect } from 'react'
import { DocsPage } from './ui/DocsPage'
import { HomePage } from './ui/HomePage'
import { StudioShell } from './ui/studio/StudioShell'
import { StyleWizard } from './ui/wizard/StyleWizard'
import { useStudioStore } from './store/useStudioStore'

export default function App() {
  const activeView = useStudioStore(state => state.activeView)
  const undo = useStudioStore(state => state.undo)
  const redo = useStudioStore(state => state.redo)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || activeView !== 'studio') return
      if (event.target instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return
      if (event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
      } else if (event.key.toLowerCase() === 'y') {
        event.preventDefault(); redo()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeView, undo, redo])
  if (activeView === 'wizard') return <StyleWizard />
  if (activeView === 'docs') return <DocsPage />
  if (activeView === 'studio') return <StudioShell />
  return <HomePage />
}
