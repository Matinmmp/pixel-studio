import { useTranslation, type TranslationKey } from '../../i18n'
import { PANEL_IDS } from '../../store/layoutState'
import { useLayoutStore } from '../../store/useLayoutStore'
import { useActiveContext } from './useActiveContext'
import { panelLabels } from './panelLabels'
import { actualCanvasSize, fitCanvas } from './studioViewport'
import type { StudioActions } from './useStudioActions'

export interface MenuItem {
  label: TranslationKey; run(): void; shortcut?: string; checked?: boolean; radio?: boolean; disabled?: boolean
}
export type MenuEntry = MenuItem | { separator: true } | { heading: TranslationKey }
export interface StudioMenu { label: TranslationKey; items: MenuEntry[] }
const divider = { separator: true } as const

export function useStudioMenus(actions: StudioActions): StudioMenu[] {
  const { language, setLanguage } = useTranslation()
  const { state: s, layer, target } = useActiveContext()
  const layout = useLayoutStore()
  const rule = s.project?.styleContract.outlineRule
  return [
    { label: 'menuFile', items: [
      { label: 'menuNewProject', run: () => { void actions.navigate('wizard') } },
      { label: 'menuOpenProject', run: () => { void actions.navigate('home') } },
      { label: 'saveNow', shortcut: 'Ctrl+S', run: () => { void actions.saveNow() } }, divider,
      { label: 'menuImport', run: actions.importProject },
      { label: 'menuExport', shortcut: 'Ctrl+E', run: () => actions.openModal('export') }, divider,
      { label: 'closeProject', run: () => { void actions.navigate('close') } },
    ] },
    { label: 'menuEdit', items: [
      { label: 'undo', shortcut: 'Ctrl+Z', disabled: !s.canUndo, run: s.undo },
      { label: 'redo', shortcut: 'Ctrl+Y', disabled: !s.canRedo, run: s.redo }, divider,
      { label: 'autoOutline', disabled: !layer || layer.locked || !rule || rule === 'none', run: () => {
        if (!layer || layer.locked || !rule || rule === 'none') return
        s.dispatchCommand({ id: crypto.randomUUID(), type: 'AUTO_OUTLINE', actor: 'human', ...target,
          payload: { mode: rule, colorIndex: s.activeColorIndex } })
      } },
      { label: 'clearSelection', shortcut: 'Esc', disabled: !s.selectionBox, run: () => s.setSelectionBox(null) },
    ] },
    { label: 'menuView', items: [
      { label: 'pixelGrid', checked: s.showGrid, run: () => s.setShowGrid(!s.showGrid) },
      { label: 'pivotMarker', checked: s.showPivot, run: () => s.setShowPivot(!s.showPivot) },
      { label: 'onionSkin', checked: s.onionSkin, run: () => s.setOnionSkin(!s.onionSkin) }, divider,
      { label: 'zoomIn', run: () => s.setZoom(s.zoom * 1.25) },
      { label: 'zoomOut', run: () => s.setZoom(s.zoom / 1.25) },
      { label: 'zoom100', run: actualCanvasSize },
      { label: 'fitToScreen', disabled: !s.activeAssetId, run: fitCanvas }, divider, { heading: 'symmetry' },
      ...(['none', 'x-even', 'x-odd', 'y'] as const).map((mode, index) => ({
        label: (['symmetryNone', 'symmetryXEven', 'symmetryXOdd', 'symmetryY'] as const)[index],
        checked: s.symmetry === mode, radio: true, run: () => s.setSymmetry(mode),
      })), divider,
      { label: 'switchLanguage', run: () => setLanguage(language === 'en' ? 'fa' : 'en') },
    ] },
    { label: 'menuWindow', items: [
      ...PANEL_IDS.map(id => ({ label: panelLabels[id], checked: !layout.hiddenPanels.includes(id), run: () => layout.togglePanel(id) })),
      divider, { heading: 'layoutPresets' },
      { label: 'layoutDefault', run: () => layout.applyLayoutPreset('default') },
      { label: 'layoutFocus', run: () => layout.applyLayoutPreset('focus') },
      { label: 'layoutAnimation', run: () => layout.applyLayoutPreset('animation') }, divider,
      { label: 'resetLayout', run: layout.resetLayout },
    ] },
    { label: 'menuHelp', items: [
      { label: 'menuDocumentation', run: () => { void actions.navigate('docs') } },
      // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
      // { label: 'mcpSetup', run: () => actions.openModal('agent') },
      { label: 'keyboardShortcuts', run: () => actions.openModal('shortcuts') },
    ] },
  ]
}
