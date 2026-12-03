import { useEffect } from 'react'
import { DocsPage } from './ui/DocsPage'
import { HomePage } from './ui/HomePage'
import { StudioWorkspace } from './ui/studio/StudioWorkspace'
import { StyleWizard } from './ui/wizard/StyleWizard'
import { useStudioStore } from './store/useStudioStore'
import { startMcpBridge } from './bridge/mcpClient'

export default function App() {
  useEffect(() => startMcpBridge(), [])
  const activeView = useStudioStore(state => state.activeView)
  const undo = useStudioStore(state => state.undo)
  const redo = useStudioStore(state => state.redo)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || activeView !== 'studio') return
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest('input, textarea, select, dialog, [role="dialog"]'))) return
      if (document.querySelector('dialog[open], [role="dialog"]')) return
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
  if (activeView === 'studio') return <StudioWorkspace />
  return <HomePage />
}
