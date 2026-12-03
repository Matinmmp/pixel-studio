import { compositeFrame } from './dsl'
import { flattenRamps, luminance } from './palette'
import type { Asset, Point, StyleContract } from './types'

export type LintCode = 'EMPTY_FRAME' | 'PIVOT_DRIFT' | 'BROKEN_OUTLINE' | 'DOUBLES_DETECTED'
export interface LintIssue {
  code: LintCode
  assetId: string
  clipId: string
  frameIndex: number
  message: string
  points: Point[]
}
export interface LintOptions { pivotTolerance?: number; blackIndex?: number }

/** Diagnostics are advisory; no linter mutates or "fixes" a pixel. */
export function lintAsset(asset: Asset, styleContract: StyleContract, options: LintOptions = {}): LintIssue[] {
  const palette = flattenRamps(styleContract.ramps)
  const tolerance = options.pivotTolerance ?? 0
  if (!Number.isFinite(tolerance) || tolerance < 0) throw new RangeError('pivotTolerance must be nonnegative')
  let black = options.blackIndex ?? 0
  if (!black) for (let i = 1; i <= 255; i++) {
    if (palette.colors[i] && (!black || luminance(palette.rgba[i]) < luminance(palette.rgba[black]))) black = i
  }
  if (!palette.colors[black]) throw new Error('Unknown black outline index')
  const issues: LintIssue[] = []
  for (const clip of asset.clips) {
    let baseline: Point | undefined
    clip.frames.forEach((frame, frameIndex) => {
      const pixels = compositeFrame(frame, asset.width, asset.height)
      const report = (code: LintCode, message: string, points: Point[] = []) => {
        issues.push({ code, assetId: asset.id, clipId: clip.id, frameIndex, message, points })
      }
      let minX = asset.width; let maxX = -1; let maxY = -1
      for (let y = 0; y < asset.height; y++) for (let x = 0; x < asset.width; x++) {
        if (pixels[y * asset.width + x]) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y) }
      }
      if (maxX < 0) { report('EMPTY_FRAME', 'No visible nontransparent pixels'); return }
      const anchor = { x: (minX + maxX) / 2 - asset.pivot.x, y: maxY + 1 - asset.pivot.y }
      if (!Number.isFinite(asset.pivot.x) || !Number.isFinite(asset.pivot.y) || asset.pivot.x < 0 || asset.pivot.x > asset.width || asset.pivot.y < 0 || asset.pivot.y > asset.height) {
        report('PIVOT_DRIFT', 'Pivot lies outside the asset bounds', [{ ...asset.pivot }])
      } else if (baseline && (Math.abs(anchor.x - baseline.x) > tolerance || Math.abs(anchor.y - baseline.y) > tolerance)) {
        report('PIVOT_DRIFT', 'Occupied foot anchor moved relative to the first nonempty frame in this clip', [{ x: (minX + maxX) / 2, y: maxY + 1 }])
      }
      baseline ??= anchor
      const broken: Point[] = []; const doubles: Point[] = []
      for (let y = 0; y < asset.height; y++) for (let x = 0; x < asset.width; x++) {
        const index = pixels[y * asset.width + x]
        if (index && styleContract.outlineRule !== 'none') {
          const boundary = x === 0 || y === 0 || x === asset.width - 1 || y === asset.height - 1 ||
            !pixels[y * asset.width + x - 1] || !pixels[y * asset.width + x + 1] ||
            !pixels[(y - 1) * asset.width + x] || !pixels[(y + 1) * asset.width + x]
          const expected = styleContract.outlineRule === 'black' ? black : palette.getRampForIndex(index)?.darkestIndex
          if (boundary && index !== expected) broken.push({ x, y })
        }
        if (x + 1 < asset.width && y + 1 < asset.height) {
          const block = [index, pixels[y * asset.width + x + 1], pixels[(y + 1) * asset.width + x], pixels[(y + 1) * asset.width + x + 1]]
          const occupied = block.filter(Boolean)
          if (occupied.length === 3 && occupied.every(color => color === occupied[0])) doubles.push({ x, y })
        }
      }
      if (broken.length) report('BROKEN_OUTLINE', 'Boundary pixels violate the style outline rule', broken)
      if (doubles.length) report('DOUBLES_DETECTED', 'Three same-color pixels form an L-shaped 2x2 jaggy', doubles)
    })
  }
  return issues
}
