import { describe, expect, it } from 'vitest'
import { asset } from '../../../../core/__tests__/fixtures'
import { assertExportScale, clipExportNames, createSheetLayout, safeExportName } from '../exportLayout'

describe('sprite sheet metadata and clip paths', () => {
  it.each([1, 2, 4, 8] as const)('maps uneven clips to rows at %ix without changing the asset', scale => {
    const source = asset(128, 8)
    source.clips[0].frames.push({ ...structuredClone(source.clips[0].frames[0]), id: 'second' })
    source.clips.push({ ...structuredClone(source.clips[0]), id: 'walk', name: 'Walk', fps: 8, loop: false,
      frames: [structuredClone(source.clips[0].frames[0])] })
    source.pivot = { x: 64.5, y: 8 }
    const before = structuredClone(source)
    const meta = createSheetLayout(source, scale)
    expect(meta).toMatchObject({ assetName: 'Hero', width: 128, height: 8, scale, pivot: source.pivot,
      sheetWidth: 256 * scale, sheetHeight: 16 * scale })
    expect(meta.clips[0].frames[1]).toEqual({ index: 1, x: 128 * scale, y: 0, w: 128 * scale, h: 8 * scale })
    expect(meta.clips[1]).toMatchObject({ id: 'walk', row: 1, fps: 8, loop: false, pivot: source.pivot,
      frames: [{ index: 0, x: 0, y: 8 * scale, w: 128 * scale, h: 8 * scale }] })
    const active = createSheetLayout(source, scale, 'walk')
    expect(active.clips).toHaveLength(1)
    expect(active.clips[0].row).toBe(0)
    expect(active.clips[0].frames[0].y).toBe(0)
    expect(active.sheetWidth).toBe(128 * scale)
    expect(source).toEqual(before)
  })

  it('rejects missing clips and empty frames', () => {
    const source = asset()
    expect(() => createSheetLayout(source, 1, 'missing')).toThrow()
    source.clips[0].frames = []
    expect(() => createSheetLayout(source, 1)).toThrow()
  })

  it.each([0, 3, 1.5, NaN])('rejects unsupported scale %s', scale => {
    expect(() => assertExportScale(scale)).toThrow()
  })

  it.each(['../walk', 'Walk/Run', 'Walk\\Run', 'CON', '..', 'name:*?', 'کلیپ'])('sanitizes portable paths: %s', name => {
    const clean = safeExportName(name)
    expect(clean).toBeTruthy()
    expect(clean).not.toMatch(/[<>:"/\\|?*]/)
    expect(clean).not.toMatch(/^\.+$|[. ]$/)
    expect(clean).not.toMatch(/^(con|prn|aux|nul)$/i)
  })

  it('keeps Unicode names and prevents sanitized and case-insensitive collisions', () => {
    expect(safeExportName(`${'a'.repeat(79)}.suffix`)).toBe('a'.repeat(79))
    const source = asset()
    source.clips = ['idle', 'IDLE', 'idle_2', 'walk/run', 'walk\\run', 'کلیپ'].map((name, index) => ({
      ...structuredClone(source.clips[0]), id: String(index), name,
    }))
    expect(clipExportNames(source)).toEqual(['idle', 'IDLE_2', 'idle_2_2', 'walk_run', 'walk_run_2', 'کلیپ'])
  })
})
