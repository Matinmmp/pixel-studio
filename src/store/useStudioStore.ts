import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { executeCommand, HistoryManager } from '../core/command-bus'
import { STYLE_PRESETS } from '../core/presets'
import { flattenRamps } from '../core/palette'
import type { Command } from '../core/command-bus'
import type { Project, Region, StyleContract } from '../core/types'
import { getLanguage } from '../i18n'
import { deleteProject as removeSavedProject, loadProject, saveProject } from './db'
import { createStudioUi, studioUiDefaults } from './studioUiState'
import type { StudioUiState } from './studioUiState'
import { reconcileSelection } from './studioSelection'
import { scheduleSave } from './projectPersistence'
import { createStudioPlayback } from './studioPlaybackState'
import type { StudioPlaybackState } from './studioPlaybackState'

export type ActiveView = 'home' | 'wizard' | 'docs' | 'studio'
export interface StudioState extends StudioUiState, StudioPlaybackState {
  activeView: ActiveView
  project: Project | null
  activeAssetId: string | null
  activeClipId: string | null
  activeFrameIndex: number
  activeLayerId: string | null
  selectionBox: Region | null
  mcpConnected: boolean
  canUndo: boolean
  canRedo: boolean
  wizardDraft: { name: string; styleContract: StyleContract; referencePreviewUrl: string | null }
  setView(view: ActiveView): void
  setMcpConnected(connected: boolean): void
  updateWizardDraft(patch: Partial<StudioState['wizardDraft']>): void
  createNewProject(name: string, styleContract: StyleContract): Promise<void>
  openProject(id: string): Promise<boolean>
  closeProject(): void
  selectAsset(id: string): void
  setActiveLayer(id: string): void
  dispatchCommand(command: Command): void
  undo(): void
  redo(): void
}

const history = new HistoryManager()
const starterStyle = structuredClone(STYLE_PRESETS[0].styleContract)
const newId = () => crypto.randomUUID()
let projectLoadToken = 0

export const useStudioStore = create<StudioState>()(immer((set, get, api) => {
  const adoptProject = (project: Project) => {
    const previous = get()
    const selection = reconcileSelection(project, previous)
    const oldAsset = previous.project?.assets.find(item => item.id === previous.activeAssetId)
    const asset = project.assets.find(item => item.id === selection.activeAssetId)
    if (oldAsset?.id !== asset?.id || oldAsset?.width !== asset?.width || oldAsset?.height !== asset?.height) previous.clearReference()
    const palette = flattenRamps(project.styleContract.ramps)
    set(state => {
      state.project = project; Object.assign(state, selection)
      if (previous.activeAssetId !== selection.activeAssetId || previous.activeClipId !== selection.activeClipId) state.isPlaying = false
      state.canUndo = history.canUndo; state.canRedo = history.canRedo
      if (previous.activeAssetId !== selection.activeAssetId) state.selectionBox = null
      if (!palette.colors[state.activeColorIndex]) state.activeColorIndex = palette.colors.findIndex((color, index) => index > 0 && color !== null)
    })
    scheduleSave(project)
  }
  return {
    ...createStudioUi(set, get, api),
    ...createStudioPlayback(set, get, api),
    activeView: 'home', project: null, activeAssetId: null, activeClipId: null,
    activeFrameIndex: 0, activeLayerId: null, selectionBox: null, mcpConnected: false,
    canUndo: false, canRedo: false,
    wizardDraft: { name: '', styleContract: starterStyle, referencePreviewUrl: null },
      setView: activeView => set(state => { state.activeView = activeView; state.isPlaying = false }),
      setMcpConnected: mcpConnected => set({ mcpConnected }),
    updateWizardDraft: patch => set(state => { Object.assign(state.wizardDraft, patch) }),
    async createNewProject(name, styleContract) {
      projectLoadToken++
      get().clearReference()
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
      if (getLanguage() === 'fa') {
        apply({ id: newId(), type: 'UPDATE_ASSET_META', actor: 'human', assetId, payload: { name: 'تایل آغازین' } })
        apply({ id: newId(), type: 'UPDATE_LAYER', actor: 'human', assetId, clipId: clip.id, frameIndex: 0,
          layerId: clip.frames[0].layers[0].id, payload: { name: 'لایه ۱' } })
      }
      set(state => {
        Object.assign(state, studioUiDefaults())
        state.canUndo = false; state.canRedo = false; state.selectionBox = null
        state.project = project; state.activeView = 'studio'; state.activeAssetId = assetId
        state.activeClipId = clip.id; state.activeFrameIndex = 0; state.activeLayerId = clip.frames[0].layers[0].id
      })
      history.clear()
      await saveProject(project)
    },
    async openProject(id) {
      const request = ++projectLoadToken
      const project = await loadProject(id)
      if (request !== projectLoadToken || !project) return false
      get().clearReference()
      history.clear()
      const asset = project.assets[0]; const clip = asset?.clips[0]; const layer = clip?.frames[0]?.layers[0]
      set(state => {
        Object.assign(state, studioUiDefaults())
        state.canUndo = false; state.canRedo = false; state.selectionBox = null
        state.project = project; state.activeView = 'studio'; state.activeAssetId = asset?.id ?? null
        state.activeClipId = clip?.id ?? null; state.activeFrameIndex = 0; state.activeLayerId = layer?.id ?? null
      })
      return true
    },
    closeProject() {
      projectLoadToken++
      get().clearReference()
      history.clear()
      set(state => {
        Object.assign(state, studioUiDefaults())
        state.project = null; state.activeView = 'home'; state.activeAssetId = null; state.activeClipId = null
        state.activeLayerId = null; state.activeFrameIndex = 0; state.selectionBox = null; state.canUndo = false; state.canRedo = false
      })
    },
    selectAsset(id) {
      const project = get().project
      if (!project?.assets.some(asset => asset.id === id)) return
      if (id !== get().activeAssetId) get().clearReference()
      set(state => { Object.assign(state, reconcileSelection(project, { activeAssetId: id })); state.selectionBox = null; state.isPlaying = false })
    },
    setActiveLayer(id) {
      const state = get()
      const asset = state.project?.assets.find(item => item.id === state.activeAssetId)
      const frame = asset?.clips.find(item => item.id === state.activeClipId)?.frames[state.activeFrameIndex]
      if (frame?.layers.some(layer => layer.id === id)) set({ activeLayerId: id })
    },
    dispatchCommand(command) {
      const project = get().project
      if (!project) return
      const appliedCommand = command.timestamp ? command : { ...command, timestamp: new Date().toISOString() } as Command
      const result = executeCommand(project, appliedCommand)
      history.push(appliedCommand, result.inverseCommand)
      adoptProject(result.nextState)
    },
    undo() {
      get().setIsPlaying(false)
      const project = get().project
      if (!project || !history.canUndo) return
      const next = history.undo(project)
      adoptProject(next)
    },
    redo() {
      get().setIsPlaying(false)
      const project = get().project
      if (!project || !history.canRedo) return
      const next = history.redo(project)
      adoptProject(next)
    },
  }
}))

export async function deleteSavedProject(id: string): Promise<void> {
  await removeSavedProject(id)
}
