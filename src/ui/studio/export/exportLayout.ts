import type { Asset, Point } from '../../../core/types'

export const EXPORT_SCALES = [1, 2, 4, 8] as const
export type ExportScale = typeof EXPORT_SCALES[number]
export interface FrameMeta { index: number; x: number; y: number; w: number; h: number; file?: string }
export interface ClipMeta {
  id: string; name: string; row: number; fps: number; loop: boolean; pivot: Point; frames: FrameMeta[]
}
export interface AnimationMeta {
  assetName: string; width: number; height: number; scale: ExportScale; pivot: Point
  sheetWidth: number; sheetHeight: number; clips: ClipMeta[]
}

export function assertExportScale(scale: number): asserts scale is ExportScale {
  if (!(EXPORT_SCALES as readonly number[]).includes(scale)) throw new RangeError('Invalid export scale')
}

/** Frame rectangles use scaled PNG pixels; asset dimensions and pivot stay in source pixels. */
export function createSheetLayout(asset: Asset, scale: ExportScale, clipId?: string): AnimationMeta {
  assertExportScale(scale)
  const clips = clipId === undefined ? asset.clips : asset.clips.filter(clip => clip.id === clipId)
  if (!clips.length || clips.some(clip => !clip.frames.length)) throw new Error('No exportable frames')
  const w = asset.width * scale; const h = asset.height * scale
  return {
    assetName: asset.name, width: asset.width, height: asset.height, scale, pivot: { ...asset.pivot },
    sheetWidth: Math.max(...clips.map(clip => clip.frames.length)) * w, sheetHeight: clips.length * h,
    clips: clips.map((clip, row) => ({
      id: clip.id, name: clip.name, row, fps: clip.fps, loop: clip.loop, pivot: { ...asset.pivot },
      frames: clip.frames.map((_, index) => ({ index, x: index * w, y: row * h, w, h })),
    })),
  }
}

export function safeExportName(name: string): string {
  const clean = name.normalize('NFC').replace(/[<>:"/\\|?*\p{Cc}]/gu, '_').slice(0, 80).replace(/^[.\s]+|[.\s]+$/g, '')
  return !clean || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(clean) ? `_${clean || 'asset'}` : clean
}

/** Case-insensitive uniqueness also preserves files when ZIPs are unpacked on Windows. */
export function clipExportNames(asset: Asset): string[] {
  const used = new Set<string>()
  return asset.clips.map(clip => {
    const base = safeExportName(clip.name)
    let name = base; let suffix = 2
    while (used.has(name.toLowerCase())) name = `${base}_${suffix++}`
    used.add(name.toLowerCase())
    return name
  })
}
