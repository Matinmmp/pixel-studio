import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { executeCommand, HistoryManager } from '../core/command-bus'
import { STYLE_PRESETS } from '../core/presets'
import type { Command } from '../core/command-bus'
import type { Project, Region, StyleContract } from '../core/types'
import { deleteProject as removeSavedProject, loadProject, saveProject } from './db'

export type ActiveView = 'home' | 'wizard' | 'docs' | 'studio'
export interface StudioState {
  activeView: ActiveView
  project: Project | null
  activeAssetId: string | null
  activeClipId: string | null
  activeFrameIndex: number
  activeLayerId: string | null
  selectionBox: Region | null
  mcpConnected: boolean
  wizardDraft: { name: string; styleContract: StyleContract; referencePreviewUrl: string | null }
  setView(view: ActiveView): void
  updateWizardDraft(patch: Partial<StudioState['wizardDraft']>): void
  createNewProject(name: string, styleContract: StyleContract): Promise<void>
  openProject(id: string): Promise<void>
  closeProject(): void
  dispatchCommand(command: Command): void
  undo(): void
  redo(): void
}

const history = new HistoryManager()
let saveTimer: ReturnType<typeof setTimeout> | undefined
const starterStyle = structuredClone(STYLE_PRESETS[0].styleContract)
const newId = () => crypto.randomUUID()
const scheduleSave = (project: Project) => {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => void saveProject(project), 300)
}

export const useStudioStore = create<StudioState>()(immer((set, get) => ({
  activeView: 'home', project: null, activeAssetId: null, activeClipId: null,
  activeFrameIndex: 0, activeLayerId: null, selectionBox: null, mcpConnected: false,
  wizardDraft: { name: '', styleContract: starterStyle, referencePreviewUrl: null },
  setView: activeView => set(state => { state.activeView = activeView }),
  updateWizardDraft: patch => set(state => { Object.assign(state.wizardDraft, patch) }),
  async createNewProject(name, styleContract) {
    const timestamp = new Date().toISOString()
    let project: Project = { id: newId(), name: name.trim() || 'Untitled Project', createdAt: timestamp,
      updatedAt: timestamp, styleContract: structuredClone(styleContract), folders: [], assets: [] }
    history.clear()
    const apply = (command: Command) => {
      const result = executeCommand(project, command)
      history.push(command, result.inverseCommand)
      project = result.nextState
    }
    const folders = ['icons', 'environment', 'characters'].map(folderName => ({ id: newId(), folderName }))
    folders.forEach(({ id, folderName }) => apply({ id: newId(), type: 'CREATE_FOLDER', actor: 'human', payload: { id, name: folderName } }))
    const assetId = newId()
    apply({ id: newId(), type: 'CREATE_ASSET', actor: 'human', payload: {
      id: assetId, name: 'Starter Tile', folderId: folders[0].id,
      width: styleContract.baseTileSize, height: styleContract.baseTileSize,
    } })
    const asset = project.assets.find(item => item.id === assetId)!
    apply({ id: newId(), type: 'UPDATE_CLIP', actor: 'human', assetId, clipId: asset.clips[0].id, payload: { name: 'idle' } })
    const clip = project.assets.find(item => item.id === assetId)!.clips[0]
    set(state => {
      state.project = project; state.activeView = 'studio'; state.activeAssetId = assetId
      state.activeClipId = clip.id; state.activeFrameIndex = 0; state.activeLayerId = clip.frames[0].layers[0].id
    })
    history.clear()
    await saveProject(project)
  },
  async openProject(id) {
    const project = await loadProject(id)
    if (!project) return
    history.clear()
    const asset = project.assets[0]; const clip = asset?.clips[0]; const layer = clip?.frames[0]?.layers[0]
    set(state => {
      state.project = project; state.activeView = 'studio'; state.activeAssetId = asset?.id ?? null
      state.activeClipId = clip?.id ?? null; state.activeFrameIndex = 0; state.activeLayerId = layer?.id ?? null
    })
  },
  closeProject() {
    history.clear()
    set(state => { state.project = null; state.activeView = 'home'; state.activeAssetId = null; state.activeClipId = null; state.activeLayerId = null })
  },
  dispatchCommand(command) {
    const project = get().project
    if (!project) return
    const appliedCommand = command.timestamp ? command : { ...command, timestamp: new Date().toISOString() } as Command
    const result = executeCommand(project, appliedCommand)
    history.push(appliedCommand, result.inverseCommand)
    set(state => { state.project = result.nextState })
    scheduleSave(result.nextState)
  },
  undo() {
    const project = get().project
    if (!project || !history.canUndo) return
    const next = history.undo(project)
    set(state => { state.project = next }); scheduleSave(next)
  },
  redo() {
    const project = get().project
    if (!project || !history.canRedo) return
    const next = history.redo(project)
    set(state => { state.project = next }); scheduleSave(next)
  },
})))

export async function deleteSavedProject(id: string): Promise<void> {
  await removeSavedProject(id)
}
