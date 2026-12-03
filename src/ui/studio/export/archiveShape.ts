import type { Project } from '../../../core/types'

/** Only schema fields cross the portable archive boundary. No volatile UI or render data. */
export function archiveProjectShape(source: Project): Project {
  const style = source.styleContract
  return {
    id: source.id, name: source.name, createdAt: source.createdAt, updatedAt: source.updatedAt,
    styleContract: {
      perspective: style.perspective, outlineRule: style.outlineRule, lightDirection: style.lightDirection,
      shadingStyle: style.shadingStyle, baseTileSize: style.baseTileSize, promptNotes: style.promptNotes,
      ramps: style.ramps.map(ramp => ({ id: ramp.id, name: ramp.name, colors: ramp.colors,
        ...(ramp.indices === undefined ? {} : { indices: ramp.indices }) })),
    },
    folders: source.folders.map(folder => ({ id: folder.id, name: folder.name, parentId: folder.parentId })),
    assets: source.assets.map(asset => ({
      id: asset.id, name: asset.name, folderId: asset.folderId, width: asset.width, height: asset.height,
      pivot: { x: asset.pivot.x, y: asset.pivot.y }, summary: asset.summary,
      ...(asset.isAnchor === undefined ? {} : { isAnchor: asset.isAnchor }),
      clips: asset.clips.map(clip => ({
        id: clip.id, name: clip.name, fps: clip.fps, loop: clip.loop,
        frames: clip.frames.map(frame => ({ id: frame.id, layers: frame.layers.map(layer => ({
          id: layer.id, name: layer.name, visible: layer.visible, opacity: layer.opacity,
          locked: layer.locked, pixels: layer.pixels,
        })) })),
      })),
    })),
  }
}
