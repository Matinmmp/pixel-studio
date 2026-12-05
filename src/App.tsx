import { useEffect } from 'react'
import { AppRouter } from './router'
import { useStudioStore } from './store/useStudioStore'
// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { startMcpBridge } from './bridge/mcpClient'

export default function App() {
  // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
  // useEffect(() => startMcpBridge(), [])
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
  return <AppRouter />
}
