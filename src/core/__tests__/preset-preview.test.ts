import { describe, expect, it } from 'vitest'
import { flattenRamps } from '../palette'
import { getPresetPreviewSlug, PRESET_PREVIEW_DIMENSIONS, quantizeSceneRgba } from '../presetPreview'
import { STYLE_PRESETS } from '../presets'

describe('preset scene preview quantization', () => {
  it('maps all supported tile sizes to 16:9 virtual resolutions', () => {
    expect(PRESET_PREVIEW_DIMENSIONS).toEqual({
      8: { width: 96, height: 54 }, 16: { width: 160, height: 90 }, 32: { width: 240, height: 135 },
      64: { width: 320, height: 180 }, 128: { width: 480, height: 270 },
    })
  })

  it('maps each curated preset to its raw-asset slug', () => {
    expect(STYLE_PRESETS.map(preset => getPresetPreviewSlug(preset.id))).toEqual([
      'dark-medieval-32px', 'cozy-farming-rpg-16px', 'cyberpunk-neon-32px', 'game-boy-classic-16px',
      'nes-8bit-retro-16px', 'snes-16bit-jrpg-32px', 'gothic-metroidvania-64px', 'isometric-tactics-64px',
      'top-down-action-adventure-16px', 'roguelike-dungeon-crawler-32px', 'scifi-space-shooter-32px',
      'chibi-anime-platformer-32px', 'post-apocalyptic-wasteland-32px', 'steampunk-victorian-32px',
      'nordic-viking-frost-32px', 'desert-arabian-nights-32px', 'pirate-archipelago-32px',
      'eldritch-horror-32px', '1bit-minimalist-indie-16px', 'modern-indie-mountain-platformer-32px',
      'high-fantasy-rts-128px',
    ])
    expect(() => getPresetPreviewSlug('not-a-preset')).toThrow(RangeError)
  })

  it('uses Redmean perceptual distance rather than Euclidean RGB', () => {
    const palette = flattenRamps([{ id: 'test', name: 'test', colors: ['#0b0000', '#00000a'] }])
    const source = new Uint8ClampedArray([0, 0, 0, 255])
    expect(quantizeSceneRgba(source, 1, 1, 1, 1, palette, 'flat')).toEqual(new Uint8Array([1]))
  })

  it('box-filters every covered source pixel while downsampling', () => {
    const palette = flattenRamps([{ id: 'gray', name: 'gray', colors: ['#282828', '#969696', '#fafafa'] }])
    const source = new Uint8ClampedArray([50, 50, 50, 255, 250, 250, 250, 255])
    expect(quantizeSceneRgba(source, 2, 1, 1, 1, palette, 'flat')).toEqual(new Uint8Array([2]))
  })

  it('applies a subtle ordered Bayer 4x4 pattern only for soft shading', () => {
    const palette = flattenRamps([{ id: 'gray', name: 'gray', colors: ['#5f5f5f', '#696969'] }])
    const source = new Uint8ClampedArray(Array.from({ length: 16 }, () => [100, 100, 100, 255]).flat())
    const flat = quantizeSceneRgba(source, 4, 4, 4, 4, palette, 'flat')
    const soft = quantizeSceneRgba(source, 4, 4, 4, 4, palette, 'soft')
    expect(new Set(flat).size).toBe(1)
    expect(new Set(soft)).toEqual(new Set([1, 2]))
  })

  it('reproduces the full-detail view from the original master after lower resolutions', () => {
    const palette = flattenRamps([{ id: 'gray', name: 'gray', colors: ['#000000', '#ffffff'] }])
    const master = new Uint8ClampedArray(480 * 270 * 4)
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const offset = (y * 480 + x) * 4; const value = (x * 13 + y * 7) % 256
      master.set([value, value, value, 255], offset)
    }
    const fullBefore = quantizeSceneRgba(master, 480, 270, 480, 270, palette, 'flat')
    quantizeSceneRgba(master, 480, 270, 160, 90, palette, 'flat')
    const fullAfter = quantizeSceneRgba(master, 480, 270, 480, 270, palette, 'flat')
    expect(fullAfter).toEqual(fullBefore)
  })
})
