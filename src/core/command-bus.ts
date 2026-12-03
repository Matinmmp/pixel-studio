import { autoOutline, drawCircle, drawLine, drawRect, fillPolygon, floodFill, setPixels, shiftRegion } from './dsl'
import { flattenRamps, luminance, stabilizeStyleContract, validateStyleContract } from './palette'
import { assertBuffer, assertDimensions, assertInteger, cloneJson, hydrateAsset, serializeAsset } from './types'
import type { Asset, Clip, Folder, Frame, Layer, Pixel, Point, Project, Region, SerializedAsset, SerializedLayer, StyleContract, SymmetryConfig } from './types'

interface AssetPatch { id: string; index: number; asset: SerializedAsset | null }
interface LayerPatch { assetId: string; clipId: string; frameIndex: number; layerId: string; pixels: number[] }
export interface StatePatch {
  updatedAt: string
  styleContract?: StyleContract
  folders?: Folder[]
  assets?: AssetPatch[]
  layers?: LayerPatch[]
}
type WithSymmetry = { symmetry?: SymmetryConfig }
export interface CommandPayloads {
  CREATE_FOLDER: { id: string; name: string; parentId?: string | null }
  DELETE_FOLDER: { id: string }
  CREATE_ASSET: Omit<SerializedAsset, 'folderId' | 'pivot' | 'summary' | 'clips'> & {
    folderId?: string | null; pivot?: Point; summary?: string; clips?: SerializedAsset['clips']
  }
  DELETE_ASSET: Record<string, never>
  UPDATE_ASSET_META: Partial<Pick<Asset, 'name' | 'folderId' | 'width' | 'height' | 'pivot' | 'summary' | 'isAnchor'>>
  CREATE_CLIP: { id: string; name: string; fps?: number; loop?: boolean }
  DELETE_CLIP: Record<string, never>
  UPDATE_CLIP: Partial<Pick<Clip, 'name' | 'fps' | 'loop'>>
  ADD_FRAME: { id: string; index?: number; layers?: SerializedLayer[] }
  CLONE_FRAME: { id: string; sourceIndex?: number; index?: number }
  DELETE_FRAME: Record<string, never>
  REORDER_FRAME: { fromIndex: number; toIndex: number }
  ADD_LAYER: { id: string; name: string; index?: number; visible?: boolean; opacity?: number; locked?: boolean; pixels?: number[] }
  DELETE_LAYER: Record<string, never>
  UPDATE_LAYER: Partial<Pick<Layer, 'name' | 'visible' | 'opacity' | 'locked'>>
  UPDATE_STYLE_CONTRACT: Partial<StyleContract>
  SET_PIXELS: WithSymmetry & { pixels: Pixel[] }
  DRAW_LINE: WithSymmetry & { from: Point; to: Point; colorIndex: number }
  DRAW_RECT: WithSymmetry & { region: Region; colorIndex: number; filled?: boolean }
  DRAW_CIRCLE: WithSymmetry & { center: Point; radius: number; colorIndex: number; filled?: boolean }
  FILL_POLYGON: WithSymmetry & { vertices: Point[]; colorIndex: number }
  FLOOD_FILL: WithSymmetry & { start: Point; colorIndex: number }
  AUTO_OUTLINE: WithSymmetry & { mode?: 'black' | 'colored-sel-out'; colorIndex?: number }
  SHIFT_REGION: WithSymmetry & { region: Region; dx: number; dy: number; wrap?: boolean }
  /** Internal transport-safe inverse, also executable by the same pure reducer. */
  RESTORE_PATCH: StatePatch
}
export type CommandType = keyof CommandPayloads
export type Command<T extends CommandType = CommandType> = {
  [K in T]: {
    id: string
    type: K
    actor: 'human' | 'agent'
    assetId?: string
    clipId?: string
    frameIndex?: number
    layerId?: string
    /** Deterministic caller-owned timestamp; the core never reads a clock. */
    timestamp?: string
    payload: CommandPayloads[K]
  }
}[T]

function assertText(value: unknown, name: string, allowEmpty = false): asserts value is string {
  if (typeof value !== 'string' || (!allowEmpty && !value.trim())) throw new TypeError(`${name} must be a string${allowEmpty ? '' : ' with content'}`)
}

function assertBoolean(value: unknown, name: string): void {
  if (typeof value !== 'boolean') throw new TypeError(`${name} must be boolean`)
}

/** Reject typed arrays, functions, cycles, NaN, and silently lossy JSON values. */
function assertJson(value: unknown, parents = new Set<object>()): void {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return
  if (typeof value === 'number' && Number.isFinite(value)) return
  if (typeof value !== 'object') throw new TypeError('Commands must contain JSON values only')
  if (parents.has(value)) throw new TypeError('Commands cannot contain cycles')
  if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) {
    throw new TypeError('Commands must contain plain JSON objects and arrays')
  }
  parents.add(value)
  for (const child of Object.values(value)) assertJson(child, parents)
  parents.delete(value)
}

function uniqueIds(items: { id: string }[], label: string): void {
  const ids = new Set<string>()
  for (const item of items) {
    assertText(item.id, `${label} id`)
    if (ids.has(item.id)) throw new Error(`Duplicate ${label} id: ${item.id}`)
    ids.add(item.id)
  }
}

export function validateProject(project: Project): void {
  assertText(project.id, 'Project id'); assertText(project.name, 'Project name')
  assertText(project.createdAt, 'createdAt'); assertText(project.updatedAt, 'updatedAt')
  validateStyleContract(project.styleContract)
  const palette = flattenRamps(project.styleContract.ramps)
  uniqueIds(project.folders, 'folder'); uniqueIds(project.assets, 'asset')
  const folderMap = new Map(project.folders.map(folder => [folder.id, folder]))
  for (const folder of project.folders) {
    assertText(folder.name, 'Folder name')
    const visited = new Set([folder.id])
    let parent = folder.parentId
    while (parent !== null) {
      if (visited.has(parent)) throw new Error('Folder cycle')
      visited.add(parent)
      const node = folderMap.get(parent)
      if (!node) throw new Error('Unknown parent folder')
      parent = node.parentId
    }
  }
  for (const asset of project.assets) {
    assertDimensions(asset.width, asset.height, 8)
    assertText(asset.name, 'Asset name'); assertText(asset.summary, 'Asset summary', true)
    if (asset.folderId !== null && !folderMap.has(asset.folderId)) throw new Error('Unknown asset folder')
    if (!Number.isFinite(asset.pivot.x) || !Number.isFinite(asset.pivot.y) || asset.pivot.x < 0 || asset.pivot.x > asset.width || asset.pivot.y < 0 || asset.pivot.y > asset.height) {
      throw new RangeError('Pivot must be inside the asset bounds')
    }
    if (asset.isAnchor !== undefined) assertBoolean(asset.isAnchor, 'isAnchor')
    if (!asset.clips.length) throw new Error('An asset must retain at least one clip')
    uniqueIds(asset.clips, 'clip')
    for (const clip of asset.clips) {
      assertText(clip.name, 'Clip name'); assertBoolean(clip.loop, 'loop')
      if (!Number.isFinite(clip.fps) || clip.fps <= 0 || clip.fps > 240) throw new RangeError('FPS must be in (0, 240]')
      if (!clip.frames.length) throw new Error('A clip must retain at least one frame')
      uniqueIds(clip.frames, 'frame')
      for (const frame of clip.frames) {
        if (!frame.layers.length) throw new Error('A frame must retain at least one layer')
        uniqueIds(frame.layers, 'layer')
        for (const layer of frame.layers) {
          assertText(layer.name, 'Layer name')
          assertBoolean(layer.visible, 'visible'); assertBoolean(layer.locked, 'locked')
          if (!Number.isFinite(layer.opacity) || layer.opacity < 0 || layer.opacity > 1) throw new RangeError('Opacity must be 0..1')
          assertBuffer(layer.pixels, asset.width, asset.height)
          for (const index of layer.pixels) if (index && !palette.colors[index]) throw new Error(`Unknown palette index: ${index}`)
        }
      }
    }
  }
}

function findAsset(state: Project, id?: string): Asset {
  const asset = state.assets.find(item => item.id === id)
  if (!asset) throw new Error(`Unknown asset: ${id}`)
  return asset
}

function findClip(asset: Asset, id?: string): Clip {
  const clip = id === undefined ? asset.clips[0] : asset.clips.find(item => item.id === id)
  if (!clip) throw new Error(`Unknown clip: ${id}`)
  return clip
}

function findFrame(clip: Clip, index = 0): Frame {
  assertInteger(index, 'frameIndex', 0, clip.frames.length - 1)
  return clip.frames[index]
}

function findLayer(frame: Frame, id?: string): Layer {
  const layer = id === undefined ? frame.layers[0] : frame.layers.find(item => item.id === id)
  if (!layer) throw new Error(`Unknown layer: ${id}`)
  return layer
}

function blankLayer(id: string, width: number, height: number, name = 'Layer 1'): Layer {
  return { id, name, visible: true, opacity: 1, locked: false, pixels: new Uint8Array(width * height) }
}

function snapshotAsset(state: Project, id: string): AssetPatch {
  const index = state.assets.findIndex(asset => asset.id === id)
  return { id, index: index < 0 ? state.assets.length : index, asset: index < 0 ? null : serializeAsset(state.assets[index]) }
}

function capturePatch(state: Project, template: StatePatch): StatePatch {
  const patch: StatePatch = { updatedAt: state.updatedAt }
  if (template.styleContract) patch.styleContract = cloneJson(state.styleContract)
  if (template.folders) patch.folders = cloneJson(state.folders)
  if (template.assets) patch.assets = template.assets.map(item => snapshotAsset(state, item.id))
  if (template.layers) patch.layers = template.layers.map(item => {
    const layer = findLayer(findFrame(findClip(findAsset(state, item.assetId), item.clipId), item.frameIndex), item.layerId)
    return { ...item, pixels: Array.from(layer.pixels) }
  })
  return patch
}

function editAsset(state: Project, id?: string): Asset {
  const original = findAsset(state, id)
  const copy = hydrateAsset(serializeAsset(original))
  state.assets[state.assets.indexOf(original)] = copy
  return copy
}

/** Drawing copies only the path to the target layer, plus its buffer. */
function editLayer(state: Project, target: Pick<Command, 'assetId' | 'clipId' | 'frameIndex' | 'layerId'>): Layer {
  const asset = findAsset(state, target.assetId)
  const clip = findClip(asset, target.clipId)
  const frame = findFrame(clip, target.frameIndex)
  const layer = findLayer(frame, target.layerId)
  const nextLayer = { ...layer, pixels: layer.pixels.slice() }
  const nextFrame = { ...frame, layers: frame.layers.map(item => item === layer ? nextLayer : item) }
  const nextClip = { ...clip, frames: clip.frames.map(item => item === frame ? nextFrame : item) }
  state.assets[state.assets.indexOf(asset)] = { ...asset, clips: asset.clips.map(item => item === clip ? nextClip : item) }
  return nextLayer
}

function applyPatch(state: Project, patch: StatePatch): void {
  state.updatedAt = patch.updatedAt
  if (patch.styleContract) state.styleContract = cloneJson(patch.styleContract)
  if (patch.folders) state.folders = cloneJson(patch.folders)
  if (patch.assets) {
    const ids = new Set(patch.assets.map(item => item.id))
    state.assets = state.assets.filter(asset => !ids.has(asset.id))
    for (const item of patch.assets.slice().sort((a, b) => a.index - b.index)) {
      assertInteger(item.index, 'asset index', 0)
      if (item.asset) {
        if (item.asset.id !== item.id) throw new Error('Asset patch ID mismatch')
        state.assets.splice(item.index, 0, hydrateAsset(item.asset))
      }
    }
  }
  for (const item of patch.layers ?? []) {
    item.pixels.forEach(value => assertInteger(value, 'pixel', 0, 255))
    editLayer(state, item).pixels = Uint8Array.from(item.pixels)
  }
}

const DRAWING_TYPES = new Set<CommandType>(['SET_PIXELS', 'DRAW_LINE', 'DRAW_RECT', 'DRAW_CIRCLE', 'FILL_POLYGON', 'FLOOD_FILL', 'AUTO_OUTLINE', 'SHIFT_REGION'])

function applyDrawing(state: Project, command: Command): StatePatch {
  const asset = findAsset(state, command.assetId)
  const clip = findClip(asset, command.clipId)
  const frameIndex = command.frameIndex ?? 0
  const layer = findLayer(findFrame(clip, frameIndex), command.layerId)
  if (layer.locked) throw new Error('Cannot draw into a locked layer')
  const inverse: StatePatch = { updatedAt: state.updatedAt, layers: [{ assetId: asset.id, clipId: clip.id, frameIndex, layerId: layer.id, pixels: Array.from(layer.pixels) }] }
  const target = editLayer(state, command)
  const pixels = target.pixels
  const w = asset.width; const h = asset.height
  switch (command.type) {
    case 'SET_PIXELS': target.pixels = setPixels(pixels, w, h, command.payload.pixels, command.payload.symmetry); break
    case 'DRAW_LINE': {
      const p = command.payload; target.pixels = drawLine(pixels, w, h, p.from, p.to, p.colorIndex, p.symmetry); break
    }
    case 'DRAW_RECT': {
      const p = command.payload; target.pixels = drawRect(pixels, w, h, p.region, p.colorIndex, p.filled, p.symmetry); break
    }
    case 'DRAW_CIRCLE': {
      const p = command.payload; target.pixels = drawCircle(pixels, w, h, p.center, p.radius, p.colorIndex, p.filled, p.symmetry); break
    }
    case 'FILL_POLYGON': {
      const p = command.payload; target.pixels = fillPolygon(pixels, w, h, p.vertices, p.colorIndex, p.symmetry); break
    }
    case 'FLOOD_FILL': {
      const p = command.payload; target.pixels = floodFill(pixels, w, h, p.start, p.colorIndex, p.symmetry); break
    }
    case 'AUTO_OUTLINE': {
      const p = command.payload; const mode = p.mode ?? state.styleContract.outlineRule
      if (mode === 'none') break
      const palette = flattenRamps(state.styleContract.ramps)
      let black = p.colorIndex
      if (black === undefined) for (let i = 1; i <= 255; i++) {
        if (palette.colors[i] && (black === undefined || luminance(palette.rgba[i]) < luminance(palette.rgba[black]))) black = i
      }
      target.pixels = autoOutline(pixels, w, h, { mode, colorIndex: black, palette, symmetry: p.symmetry }); break
    }
    case 'SHIFT_REGION': {
      const p = command.payload; target.pixels = shiftRegion(pixels, w, h, p.region, { dx: p.dx, dy: p.dy }, p.wrap, p.symmetry); break
    }
    default: throw new Error('Unknown drawing command')
  }
  return inverse
}

export function executeCommand(state: Project, input: Command): { nextState: Project; inverseCommand: Command<'RESTORE_PATCH'> } {
  assertJson(input)
  assertText(input.id, 'Command id')
  if (!['human', 'agent'].includes(input.actor)) throw new Error('Invalid command actor')
  if (!input.payload || Array.isArray(input.payload) || typeof input.payload !== 'object') throw new TypeError('Command payload must be an object')
  if (input.timestamp !== undefined) assertText(input.timestamp, 'timestamp')
  validateProject(state)
  const command = cloneJson(input)
  const next: Project = { ...state, assets: state.assets.slice(), folders: state.folders.slice() }
  let patch: StatePatch = { updatedAt: state.updatedAt }
  if (DRAWING_TYPES.has(command.type)) patch = applyDrawing(next, command)
  else switch (command.type) {
    case 'RESTORE_PATCH': {
      patch = capturePatch(state, command.payload)
      applyPatch(next, command.payload)
      break
    }
    case 'UPDATE_STYLE_CONTRACT': {
      patch.styleContract = cloneJson(state.styleContract)
      next.styleContract = stabilizeStyleContract(state.styleContract, { ...state.styleContract, ...command.payload })
      break
    }
    case 'CREATE_FOLDER': {
      patch.folders = cloneJson(state.folders)
      const p = command.payload
      next.folders.push({ id: p.id, name: p.name, parentId: p.parentId ?? null })
      break
    }
    case 'DELETE_FOLDER': {
      const folder = state.folders.find(item => item.id === command.payload.id)
      if (!folder) throw new Error('Unknown folder')
      patch.folders = cloneJson(state.folders)
      patch.assets = state.assets.filter(asset => asset.folderId === folder.id).map(asset => snapshotAsset(state, asset.id))
      next.folders = next.folders.filter(item => item.id !== folder.id).map(item => item.parentId === folder.id ? { ...item, parentId: folder.parentId } : item)
      next.assets = next.assets.map(asset => asset.folderId === folder.id ? { ...asset, folderId: folder.parentId } : asset)
      break
    }
    case 'CREATE_ASSET': {
      const p = command.payload
      assertDimensions(p.width, p.height, 8)
      if (state.assets.some(asset => asset.id === p.id)) throw new Error('Duplicate asset id')
      patch.assets = [snapshotAsset(state, p.id)]
      const asset: Asset = { id: p.id, name: p.name, folderId: p.folderId ?? null, width: p.width, height: p.height,
        pivot: p.pivot ?? { x: p.width / 2, y: p.height }, summary: p.summary ?? '',
        clips: [{ id: `${command.id}:clip`, name: 'default', fps: 12, loop: true,
          frames: [{ id: `${command.id}:frame`, layers: [blankLayer(`${command.id}:layer`, p.width, p.height)] }] }] }
      if (p.isAnchor !== undefined) asset.isAnchor = p.isAnchor
      if (p.clips) asset.clips = hydrateAsset({ ...asset, clips: p.clips }).clips
      next.assets.push(asset)
      break
    }
    case 'DELETE_ASSET': {
      const asset = findAsset(state, command.assetId)
      patch.assets = [snapshotAsset(state, asset.id)]
      next.assets = next.assets.filter(item => item.id !== asset.id)
      break
    }
    case 'UPDATE_ASSET_META': {
      const original = findAsset(state, command.assetId)
      patch.assets = [snapshotAsset(state, original.id)]
      const asset = editAsset(next, original.id); const p = command.payload
      const width = p.width ?? asset.width; const height = p.height ?? asset.height
      assertDimensions(width, height, 8)
      if (width !== asset.width || height !== asset.height) {
        for (const clip of asset.clips) for (const frame of clip.frames) for (const layer of frame.layers) {
          const pixels = new Uint8Array(width * height)
          for (let y = 0; y < Math.min(height, asset.height); y++) {
            pixels.set(layer.pixels.subarray(y * asset.width, y * asset.width + Math.min(width, asset.width)), y * width)
          }
          layer.pixels = pixels
        }
        asset.pivot = { x: Math.min(asset.pivot.x, width), y: Math.min(asset.pivot.y, height) }
      }
      // Whitelist fields so untyped external callers cannot overwrite IDs or buffers.
      for (const key of ['name', 'folderId', 'width', 'height', 'pivot', 'summary', 'isAnchor'] as const) {
        if (key in p) Object.assign(asset, { [key]: p[key] })
      }
      break
    }
    case 'CREATE_CLIP': case 'DELETE_CLIP': case 'UPDATE_CLIP':
    case 'ADD_FRAME': case 'CLONE_FRAME': case 'DELETE_FRAME': case 'REORDER_FRAME':
    case 'ADD_LAYER': case 'DELETE_LAYER': case 'UPDATE_LAYER': {
      const original = findAsset(state, command.assetId)
      patch.assets = [snapshotAsset(state, original.id)]
      const asset = editAsset(next, original.id)
      applyStructure(asset, command)
      break
    }
    default: throw new Error(`Unknown command type: ${command.type}`)
  }
  if (command.type !== 'RESTORE_PATCH') next.updatedAt = command.timestamp ?? state.updatedAt
  validateProject(next)
  return { nextState: next, inverseCommand: { id: `${command.id}:inverse`, type: 'RESTORE_PATCH', actor: command.actor, payload: patch } }
}

function applyStructure(asset: Asset, command: Command): void {
  if (command.type === 'CREATE_CLIP') {
    const p = command.payload
    asset.clips.push({ id: p.id, name: p.name, fps: p.fps ?? 12, loop: p.loop ?? true,
      frames: [{ id: `${command.id}:frame`, layers: [blankLayer(`${command.id}:layer`, asset.width, asset.height)] }] })
    return
  }
  const clip = findClip(asset, command.clipId)
  switch (command.type) {
    case 'DELETE_CLIP': asset.clips.splice(asset.clips.indexOf(clip), 1); return
    case 'UPDATE_CLIP': {
      for (const key of ['name', 'fps', 'loop'] as const) if (key in command.payload) Object.assign(clip, { [key]: command.payload[key] })
      return
    }
    case 'ADD_FRAME': {
      const p = command.payload; const index = p.index ?? clip.frames.length
      assertInteger(index, 'frame insertion index', 0, clip.frames.length)
      let layers = [blankLayer(`${command.id}:layer`, asset.width, asset.height)]
      if (p.layers) layers = hydrateAsset({ ...serializeAsset(asset), clips: [{ id: 'transport', name: 'transport', fps: 1, loop: false, frames: [{ id: p.id, layers: p.layers }] }] }).clips[0].frames[0].layers
      clip.frames.splice(index, 0, { id: p.id, layers })
      return
    }
    case 'CLONE_FRAME': {
      const p = command.payload; const sourceIndex = p.sourceIndex ?? command.frameIndex ?? 0
      const source = findFrame(clip, sourceIndex)
      const index = p.index ?? sourceIndex + 1
      assertInteger(index, 'frame insertion index', 0, clip.frames.length)
      clip.frames.splice(index, 0, { id: p.id, layers: source.layers.map(layer => ({ ...layer, id: `${p.id}:${layer.id}`, pixels: layer.pixels.slice() })) })
      return
    }
    case 'DELETE_FRAME': {
      const frame = findFrame(clip, command.frameIndex)
      clip.frames.splice(clip.frames.indexOf(frame), 1)
      return
    }
    case 'REORDER_FRAME': {
      const p = command.payload
      const frame = findFrame(clip, p.fromIndex)
      assertInteger(p.toIndex, 'toIndex', 0, clip.frames.length - 1)
      clip.frames.splice(p.fromIndex, 1); clip.frames.splice(p.toIndex, 0, frame)
      return
    }
    case 'ADD_LAYER': {
      const frame = findFrame(clip, command.frameIndex); const p = command.payload
      const index = p.index ?? frame.layers.length
      assertInteger(index, 'layer insertion index', 0, frame.layers.length)
      const layer = blankLayer(p.id, asset.width, asset.height, p.name)
      if (p.visible !== undefined) layer.visible = p.visible
      if (p.opacity !== undefined) layer.opacity = p.opacity
      if (p.locked !== undefined) layer.locked = p.locked
      if (p.pixels) {
        p.pixels.forEach(value => assertInteger(value, 'pixel', 0, 255))
        layer.pixels = Uint8Array.from(p.pixels)
      }
      frame.layers.splice(index, 0, layer)
      return
    }
    case 'DELETE_LAYER': {
      const frame = findFrame(clip, command.frameIndex)
      const layer = findLayer(frame, command.layerId)
      frame.layers.splice(frame.layers.indexOf(layer), 1)
      return
    }
    case 'UPDATE_LAYER': {
      const layer = findLayer(findFrame(clip, command.frameIndex), command.layerId)
      for (const key of ['name', 'visible', 'opacity', 'locked'] as const) if (key in command.payload) Object.assign(layer, { [key]: command.payload[key] })
      return
    }
    default: throw new Error('Unknown structural command')
  }
}

interface HistoryEntry { forward: Command; inverse: Command }

/** One ordered history for both actors. New edits discard the redo branch. */
export class HistoryManager {
  private readonly capacity: number
  private undoStack: HistoryEntry[] = []
  private redoStack: HistoryEntry[] = []

  constructor(capacity = 100) {
    assertInteger(capacity, 'history capacity', 1, 1000)
    this.capacity = capacity
  }

  get canUndo(): boolean { return this.undoStack.length > 0 }
  get canRedo(): boolean { return this.redoStack.length > 0 }
  get undoCount(): number { return this.undoStack.length }
  get redoCount(): number { return this.redoStack.length }

  push(command: Command, inverseCommand: Command): void {
    assertJson(command); assertJson(inverseCommand)
    this.undoStack.push({ forward: cloneJson(command), inverse: cloneJson(inverseCommand) })
    if (this.undoStack.length > this.capacity) this.undoStack.shift()
    this.redoStack = []
  }

  execute(state: Project, command: Command): Project {
    const result = executeCommand(state, command)
    this.push(command, result.inverseCommand)
    return result.nextState
  }

  undo(state: Project): Project {
    const entry = this.undoStack.at(-1)
    if (!entry) return state
    const result = executeCommand(state, entry.inverse)
    this.undoStack.pop()
    this.redoStack.push({ forward: result.inverseCommand, inverse: entry.inverse })
    return result.nextState
  }

  redo(state: Project): Project {
    const entry = this.redoStack.at(-1)
    if (!entry) return state
    const result = executeCommand(state, entry.forward)
    this.redoStack.pop()
    this.undoStack.push({ forward: entry.forward, inverse: result.inverseCommand })
    return result.nextState
  }

  clear(): void { this.undoStack = []; this.redoStack = [] }
}
