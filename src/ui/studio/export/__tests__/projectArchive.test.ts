import { describe, expect, it } from 'vitest'
import { project } from '../../../../core/__tests__/fixtures'
import { serializeProject } from '../../../../core/types'
import { deserializePxprojToProject, serializeProjectToPxproj } from '../projectArchive'

describe('portable project archives', () => {
  it.each([[8, 128], [128, 8], [128, 128]])('round trips %ix%i native index buffers and allocated palette slots', async (width, height) => {
    const source = project(width, height)
    source.styleContract.ramps[0].indices = [1, 100, 255]
    source.styleContract.ramps[1].indices = [2, 4, 6]
    source.folders = [{ id: 'parent', name: 'Parent', parentId: null }, { id: 'child', name: 'Child', parentId: 'parent' }]
    const asset = source.assets[0]
    asset.folderId = 'child'; asset.isAnchor = true; asset.pivot = { x: 3.5, y: height }
    const layer = asset.clips[0].frames[0].layers[0]
    layer.pixels = Uint8Array.from({ length: width * height }, (_, index) => [0, 1, 100, 255, 6][index % 5])
    layer.opacity = 0.5; layer.locked = true
    asset.clips.push({ ...structuredClone(asset.clips[0]), id: 'walk', name: 'راه رفتن', fps: 23, loop: false })
    asset.clips[1].frames.push({ ...structuredClone(asset.clips[1].frames[0]), id: 'second' })
    const before = serializeProject(source)
    const text = await serializeProjectToPxproj(source).text()
    expect(text).toContain('\n  "format": "pixel-studio"')
    expect(typeof JSON.parse(text).assets[0].clips[0].frames[0].layers[0].pixels).toBe('string')
    const restored = deserializePxprojToProject(text)
    expect(restored.id).not.toBe(source.id)
    expect(serializeProject({ ...restored, id: source.id })).toEqual(before)
    expect(serializeProject(source)).toEqual(before)
    for (const clip of restored.assets[0].clips) for (const frame of clip.frames) {
      expect(frame.layers[0].pixels).toBeInstanceOf(Uint8Array)
      expect(frame.layers[0].pixels).toEqual(layer.pixels)
    }
    expect(restored.assets[0].clips[0].frames[0].layers[0].pixels).not.toBe(layer.pixels)
  })

  it('assigns IDs when absent and discards non-schema render/UI fields', async () => {
    const raw = JSON.parse(await serializeProjectToPxproj(project()).text())
    delete raw.id
    raw.preview = 'data:image/png;base64,ignore'
    raw.assets[0].clips[0].frames[0].layers[0].preview = 'ignore'
    const restored = deserializePxprojToProject(JSON.stringify(raw))
    expect(restored.id).toBeTruthy()
    expect(restored).not.toHaveProperty('preview')
    expect(restored.assets[0].clips[0].frames[0].layers[0]).not.toHaveProperty('preview')
  })

  it.each([
    ['invalid base64', (raw: Record<string, unknown>) => { raw.pixels = '!!==' }],
    ['noncanonical base64', (raw: Record<string, unknown>) => { raw.pixels = 'AB==' }],
    ['wrong buffer length', (raw: Record<string, unknown>) => { raw.pixels = 'AA==' }],
    ['number array pixels', (raw: Record<string, unknown>) => { raw.pixels = Array(64).fill(0) }],
    ['unknown palette index', (raw: Record<string, unknown>) => { raw.pixels = btoa(String.fromCharCode(...Array(64).fill(255))) }],
    ['invalid visibility', (raw: Record<string, unknown>) => { raw.visible = 'true' }],
    ['invalid opacity', (raw: Record<string, unknown>) => { raw.opacity = 2 }],
  ])('rejects %s', async (_, mutate) => {
    const raw = JSON.parse(await serializeProjectToPxproj(project()).text())
    mutate(raw.assets[0].clips[0].frames[0].layers[0])
    expect(() => deserializePxprojToProject(JSON.stringify(raw))).toThrow()
  })

  it('rejects broken references, duplicate frame IDs, unsupported versions and dimensions', async () => {
    const text = await serializeProjectToPxproj(project()).text()
    for (const mutate of [
      (raw: ReturnType<typeof JSON.parse>) => { raw.assets[0].folderId = 'missing' },
      (raw: ReturnType<typeof JSON.parse>) => { raw.assets[0].width = 129 },
      (raw: ReturnType<typeof JSON.parse>) => { raw.version = 2 },
      (raw: ReturnType<typeof JSON.parse>) => { raw.assets[0].clips[0].frames.push(raw.assets[0].clips[0].frames[0]) },
      (raw: ReturnType<typeof JSON.parse>) => { raw.folders = [{ id: 'cycle', name: 'Cycle', parentId: 'cycle' }] },
      (raw: ReturnType<typeof JSON.parse>) => { raw.styleContract.ramps[0].indices = [1, 1, 2] },
    ]) {
      const raw = JSON.parse(text); mutate(raw)
      expect(() => deserializePxprojToProject(JSON.stringify(raw))).toThrow()
    }
    for (const malformed of ['null', '[]', '{}', '{bad']) expect(() => deserializePxprojToProject(malformed)).toThrow()
  })
})
