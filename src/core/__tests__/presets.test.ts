import { describe, expect, it } from 'vitest'
import { generateStylePreviewPixels, STYLE_PRESETS } from '../presets'
import { flattenRamps, luminance, validateStyleContract } from '../palette'
import { style } from './fixtures'

const names = ['Dark Medieval 32px', 'Cozy Farming RPG 16px', 'Cyberpunk Neon 32px', 'Game Boy Classic 16px',
  'NES 8-Bit Retro 16px', 'SNES 16-Bit JRPG 32px', 'Gothic Metroidvania 64px', 'Isometric Tactics 64px',
  'Top-Down Action Adventure 16px', 'Roguelike Dungeon Crawler 32px', 'Sci-Fi Space Shooter 32px',
  'Chibi Anime Platformer 32px', 'Post-Apocalyptic Wasteland 32px', 'Steampunk Victorian 32px',
  'Nordic Viking Frost 32px', 'Desert Arabian Nights 32px', 'Pirate Archipelago 32px', 'Eldritch Horror 32px',
  '1-Bit Minimalist Indie 16px', 'Modern Indie Mountain Platformer 32px', 'High-Fantasy RTS 128px']

describe('21 curated production style presets', () => {
  it('ships every required name, unique ID, and distinct curated palette', () => {
    expect(STYLE_PRESETS.map(preset => preset.name)).toEqual(names)
    expect(new Set(STYLE_PRESETS.map(preset => preset.id)).size).toBe(21)
    expect(new Set(STYLE_PRESETS.map(preset => JSON.stringify(preset.styleContract.ramps))).size).toBe(21)
    expect(STYLE_PRESETS.at(-1)?.styleContract.baseTileSize).toBe(128)
    expect(STYLE_PRESETS.find(p => p.id === 'game-boy')?.styleContract.ramps.flatMap(r => r.colors)).toHaveLength(4)
    expect(STYLE_PRESETS.find(p => p.id === 'one-bit')?.styleContract.ramps.flatMap(r => r.colors)).toHaveLength(2)
  })

  it.each(STYLE_PRESETS)('$name validates with ordered ramps and actionable notes', preset => {
    const contract = preset.styleContract
    expect(() => validateStyleContract(contract)).not.toThrow()
    expect(contract.ramps.length).toBeGreaterThanOrEqual(2)
    for (const ramp of contract.ramps) {
      const palette = flattenRamps([ramp])
      const values = palette.rgba.slice(1, ramp.colors.length + 1).map(luminance)
      expect(values).toEqual(values.slice().sort((a, b) => a - b))
    }
    expect(contract.promptNotes.length).toBeGreaterThan(300)
    expect(contract.promptNotes).toMatch(/silhouette|weapon gap/i)
    expect(contract.promptNotes).toMatch(/contrast|value|bright|legib|readable|nearly black|black contour/i)
    expect(contract.promptNotes).toMatch(/shade|shading|light|lit|cluster/i)
    expect(contract.promptNotes).toMatch(/pixel|\dpx/i)
  })

  it.each(STYLE_PRESETS)('$name produces deterministic palette-only sprites with ground and transparency', preset => {
    const before = JSON.stringify(preset)
    const pixels = generateStylePreviewPixels(preset.styleContract)
    expect(pixels).toHaveLength(256)
    expect(pixels).toEqual(generateStylePreviewPixels(preset.styleContract))
    expect(JSON.stringify(preset)).toBe(before)
    const palette = flattenRamps(preset.styleContract.ramps)
    for (const index of pixels) if (index) expect(palette.colors[index]).not.toBeNull()
    expect(pixels.slice(2 * 16, 12 * 16).some(Boolean)).toBe(true)
    expect(pixels.slice(13 * 16).some(Boolean)).toBe(true)
    expect(pixels.some(value => value === 0)).toBe(true)
  })
})

describe('contract-driven sample behavior', () => {
  it('uses the darkest available color on black outer contours', () => {
    const contract = style(); contract.outlineRule = 'black'
    contract.ramps.unshift({ id: 'black', name: 'Black', colors: ['#000'] })
    const pixels = generateStylePreviewPixels(contract)
    expect(pixels[2 * 16 + 6]).toBe(1)
    expect(pixels[7 * 16 + 4]).toBe(0)
    expect(pixels[8 * 16 + 4]).toBe(1)
    const noOutline = generateStylePreviewPixels({ ...contract, outlineRule: 'none' })
    expect(noOutline[2 * 16 + 6]).toBe(0)
    expect(noOutline[8 * 16 + 4]).toBe(0)
  })

  it('uses adjacent material ramp shadows for selective outlines', () => {
    const pixels = generateStylePreviewPixels(style())
    expect(pixels[2 * 16 + 6]).toBe(1)
    expect(pixels[14 * 16 + 1]).toBe(4)
  })

  it('moves highlights with all five light directions and honors flat shading', () => {
    const base = style(); base.outlineRule = 'none'; base.shadingStyle = 'soft'
    const variants = ['top-left', 'top', 'top-right', 'left', 'right'].map(lightDirection =>
      generateStylePreviewPixels({ ...base, lightDirection: lightDirection as typeof base.lightDirection }))
    expect(new Set(variants.map(buffer => Array.from(buffer).join(','))).size).toBe(5)
    expect(variants[3][4 * 16 + 6]).toBeGreaterThan(variants[3][4 * 16 + 9])
    expect(variants[4][4 * 16 + 6]).toBeLessThan(variants[4][4 * 16 + 9])
    const flat = generateStylePreviewPixels({ ...base, shadingStyle: 'flat' })
    expect(flat[4 * 16 + 6]).toBe(flat[4 * 16 + 9])
  })

  it('uses allocated slots, including those appended to an earlier ramp', () => {
    const contract = style()
    contract.ramps[0].indices = [20, 30, 40]
    contract.ramps[1].indices = [100, 120, 255]
    const palette = flattenRamps(contract.ramps)
    const pixels = generateStylePreviewPixels(contract)
    for (const index of pixels) if (index) expect(palette.colors[index]).not.toBeNull()
    expect(pixels.includes(20)).toBe(true)
    expect(pixels.includes(255)).toBe(true)
  })
})
