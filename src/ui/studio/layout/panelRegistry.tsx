import type { ReactNode } from 'react'
import { Film, FolderTree, Layers, Palette, Pencil } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TranslationKey } from '../../../i18n'
import type { PanelId } from '../../../store/useLayoutStore'
import { LayersPanel } from '../LayersPanel'
import { PaletteRampsPanel } from '../PaletteRampsPanel'
import { ProjectTree } from '../ProjectTree'
import { TimelinePanel } from '../timeline/TimelinePanel'
import { ToolsPanel } from '../ToolsPanel'

interface PanelDefinition {
  icon: LucideIcon
  label: TranslationKey
  render(): ReactNode
}

export const panelRegistry: Record<PanelId, PanelDefinition> = {
  project: { icon: FolderTree, label: 'panelProject', render: () => <ProjectTree /> },
  tools: { icon: Pencil, label: 'tools', render: () => <ToolsPanel /> },
  palette: { icon: Palette, label: 'paletteRamps', render: () => <PaletteRampsPanel /> },
  layers: { icon: Layers, label: 'layers', render: () => <LayersPanel /> },
  timeline: { icon: Film, label: 'panelTimeline', render: () => <TimelinePanel docked /> },
}
