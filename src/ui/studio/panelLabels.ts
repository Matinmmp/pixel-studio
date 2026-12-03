import type { TranslationKey } from '../../i18n'
import type { DockZone, PanelId } from '../../store/useLayoutStore'

export const panelLabels: Record<PanelId, TranslationKey> = {
  project: 'panelProject', tools: 'tools', palette: 'paletteRamps', layers: 'layers', timeline: 'panelTimeline',
}
export const dockLabels: Record<DockZone, TranslationKey> = {
  left: 'dockLeft', right: 'dockRight', bottom: 'dockBottom',
}
