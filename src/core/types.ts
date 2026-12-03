export const MIN_ASSET_SIZE = 8
export const MAX_ASSET_SIZE = 128
export const MAX_PALETTE_COLORS = 255

export interface Point { x: number; y: number }
export interface Region { x: number; y: number; w: number; h: number }
export interface PaletteRamp {
  id: string
  name: string
  colors: string[]
  /** Stable slots assigned by the command bus; omitted on a fresh contract. */
  indices?: number[]
}
export interface StyleContract {
  perspective: 'top-down-3/4' | 'top-down' | 'isometric' | 'side-scroller' | 'custom'
  outlineRule: 'none' | 'black' | 'colored-sel-out'
  lightDirection: 'top-left' | 'top' | 'top-right' | 'left' | 'right'
  shadingStyle: 'flat' | 'cel' | 'soft'
  baseTileSize: 8 | 16 | 32 | 64 | 128
  promptNotes: string
  ramps: PaletteRamp[]
}
export interface Layer {
  id: string
  name: string
  visible: boolean
  opacity: number
  locked: boolean
  pixels: Uint8Array
}
export interface Frame { id: string; layers: Layer[] }
export interface Clip { id: string; name: string; fps: number; loop: boolean; frames: Frame[] }
export interface Asset {
  id: string
  name: string
  folderId: string | null
  width: number
  height: number
  pivot: Point
  summary: string
  isAnchor?: boolean
  clips: Clip[]
}
export interface Folder { id: string; name: string; parentId: string | null }
export interface Project {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  styleContract: StyleContract
  folders: Folder[]
  assets: Asset[]
}
export interface SymmetryConfig { axis: 'x' | 'y' | 'both'; centerMode: 'even' | 'odd' }
export interface Pixel extends Point { colorIndex: number }
export type SerializedLayer = Omit<Layer, 'pixels'> & { pixels: number[] }
export type SerializedFrame = Omit<Frame, 'layers'> & { layers: SerializedLayer[] }
export type SerializedClip = Omit<Clip, 'frames'> & { frames: SerializedFrame[] }
export type SerializedAsset = Omit<Asset, 'clips'> & { clips: SerializedClip[] }
export type SerializedProject = Omit<Project, 'assets'> & { assets: SerializedAsset[] }

export function assertInteger(value: number, name: string, min = -Number.MAX_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER): void {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be an integer in ${min}..${max}`)
  }
}

export function assertDimensions(width: number, height: number, minimum = 1): void {
  assertInteger(width, 'width', minimum, MAX_ASSET_SIZE)
  assertInteger(height, 'height', minimum, MAX_ASSET_SIZE)
}

export function assertBuffer(pixels: Uint8Array, width: number, height: number): void {
  assertDimensions(width, height)
  if (!(pixels instanceof Uint8Array) || pixels.length !== width * height) {
    throw new RangeError('Pixel buffer length must equal width * height')
  }
}

export function assertRegion(region: Region): void {
  assertInteger(region.x, 'region.x')
  assertInteger(region.y, 'region.y')
  assertInteger(region.w, 'region.w', 1)
  assertInteger(region.h, 'region.h', 1)
}

export function assertRgba(rgba: Uint8ClampedArray, width: number, height: number): void {
  assertInteger(width, 'source width', 1)
  assertInteger(height, 'source height', 1)
  if (!(rgba instanceof Uint8ClampedArray) || rgba.length !== width * height * 4) {
    throw new RangeError('RGBA buffer length must equal width * height * 4')
  }
}

/** JSON transport uses byte arrays; the hydrated project always uses Uint8Array. */
export function serializeAsset(asset: Asset): SerializedAsset {
  return {
    ...asset, pivot: { ...asset.pivot },
    clips: asset.clips.map(clip => ({ ...clip, frames: clip.frames.map(frame => ({
      ...frame, layers: frame.layers.map(layer => ({ ...layer, pixels: Array.from(layer.pixels) })),
    })) })),
  }
}

export function hydrateAsset(asset: SerializedAsset): Asset {
  return {
    ...asset, pivot: { ...asset.pivot },
    clips: asset.clips.map(clip => ({ ...clip, frames: clip.frames.map(frame => ({
      ...frame, layers: frame.layers.map(layer => {
        if (!Array.isArray(layer.pixels)) throw new TypeError('Serialized pixels must be a JSON byte array')
        layer.pixels.forEach(value => assertInteger(value, 'pixel', 0, 255))
        return { ...layer, pixels: Uint8Array.from(layer.pixels) }
      }),
    })) })),
  }
}

export function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export function serializeProject(project: Project): SerializedProject {
  return cloneJson({ ...project, assets: project.assets.map(serializeAsset) })
}

export function hydrateProject(project: SerializedProject): Project {
  const copy = cloneJson(project)
  return { ...copy, assets: copy.assets.map(hydrateAsset) }
}
