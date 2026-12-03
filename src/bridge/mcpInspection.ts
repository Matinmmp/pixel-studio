import { serializeRegionToAscii } from '../core/ascii'
import { flattenRamps } from '../core/palette'
import { lintAsset } from '../core/linter'
import { activeProject, optionalId, parseRoi, resolveAsset, resolveTarget } from './mcpTargets'
import type { Params } from './mcpTargets'

export function paletteLegend() {
  const palette = flattenRamps(activeProject().styleContract.ramps)
  return palette.colors.flatMap((color, index) => color ? [{
    index, color, rampId: palette.getRampForIndex(index)!.ramp.id,
    rampName: palette.getRampForIndex(index)!.ramp.name,
  }] : [])
}

export function inspectRegion(params: Params) {
  const { asset, clip, frameIndex, layer } = resolveTarget(params)
  return {
    assetId: asset.id, clipId: clip.id, frameIndex, layerId: layer.id,
    ascii: serializeRegionToAscii(layer.pixels, asset.width, asset.height, parseRoi(params.roi)),
    legend: paletteLegend(),
  }
}

export function lintTarget(params: Params) {
  const asset = resolveAsset(params)
  // Lint the entire clip first so pivot drift retains its baseline across frames.
  let issues = lintAsset(asset, activeProject().styleContract)
  if (params.clipId !== undefined || params.frameIndex !== undefined) {
    const target = resolveTarget(params)
    issues = issues.filter(issue => issue.clipId === target.clip.id &&
      (params.frameIndex === undefined || issue.frameIndex === target.frameIndex))
  }
  return issues
}

export function folderManifest(params: Params) {
  if (params.folderId !== undefined && params.folderId !== null) optionalId(params, 'folderId')
  return activeProject().assets.filter(asset => params.folderId === undefined || asset.folderId === params.folderId)
    .map(({ id, name, width, height, clips, summary }) => ({ id, name, width, height, clips: clips.map(clip => clip.name), summary }))
}
