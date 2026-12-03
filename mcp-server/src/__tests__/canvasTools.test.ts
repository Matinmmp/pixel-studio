import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createToolFixture } from './toolFixture.js'

describe('canvas MCP tools', () => {
  let fixture: Awaited<ReturnType<typeof createToolFixture>>
  beforeEach(async () => {
    fixture = await createToolFixture()
    await fixture.connectBrowser()
  })
  afterEach(async () => { await fixture.close() })

  it('preserves explicit inspection targets, ROI, coordinate rulers, and palette legends', async () => {
    const args = { assetId: 'hero', clipId: 'walk', frameIndex: 2, layerId: 'body',
      roi: { x: 16, y: 8, w: 8, h: 16 } }
    const ascii = 'Legend: A=255\nY\\X | 16 17\n  8 | A .'
    fixture.setRespond(() => ascii)
    const result = await fixture.client.callTool({ name: 'inspect_region_ascii', arguments: args })
    expect(result.content).toEqual([{ type: 'text', text: ascii }])
    expect(fixture.requests[0]).toMatchObject({ method: 'inspect_region_ascii', params: args })
  })

  it('leaves omitted targets for the browser to resolve from live selection', async () => {
    await fixture.client.callTool({ name: 'inspect_region_ascii', arguments: {} })
    expect(fixture.requests[0].params).toEqual({})
  })

  it.each([{ roi: { x: 0, y: 0, w: 0, h: 8 } }, { frameIndex: -1 }, { frameIndex: 0.5 }])(
    'rejects invalid region/targets %j before forwarding', async args => {
      const result = await fixture.client.callTool({ name: 'inspect_region_ascii', arguments: args })
      expect(result.isError).toBe(true)
      expect(fixture.requests).toEqual([])
    },
  )

  it('returns reference ASCII and missing-reference errors from the live browser', async () => {
    fixture.setRespond(() => ({ ascii: 'Y\\X | 0\n  0 | A', paletteLegend: ['A=1'] }))
    const result = await fixture.client.callTool({ name: 'get_reference_draft' })
    expect(result.structuredContent).toMatchObject({ ascii: expect.stringContaining('Y\\X') })
    fixture.setRespond(() => { throw new Error('Upload a reference image in Pixel Studio first') })
    const missing = await fixture.client.callTool({ name: 'get_reference_draft' })
    expect(missing.isError).toBe(true)
  })

  it.each([undefined, 'human', 'agent'])('forces actor=agent for caller actor %s', async actor => {
    const command = { id: 'paint-1', type: 'SET_PIXELS', assetId: 'hero', clipId: 'idle',
      frameIndex: 0, layerId: 'body', timestamp: '2026-12-03T00:00:00Z',
      payload: { pixels: [{ x: 127, y: 7, colorIndex: 255 }], symmetry: { axis: 'x', centerMode: 'even' } },
      ...(actor ? { actor } : {}) }
    const response = { ok: true, summary: 'Painted hero', asciiPreview: 'Y\\X | 127\n  7 | A' }
    fixture.setRespond(() => response)
    const result = await fixture.client.callTool({ name: 'execute_command', arguments: { command } })
    expect(result.structuredContent).toEqual(response)
    expect(fixture.requests[0]).toMatchObject({ method: 'execute_command',
      params: { command: { ...command, actor: 'agent' } } })
  })

  it('keeps JSON pixel arrays intact for structural commands', async () => {
    const pixels = Array.from({ length: 64 }, (_, i) => i % 2 ? 255 : 0)
    const command = { id: 'layer-1', type: 'ADD_LAYER', assetId: 'hero', clipId: 'idle', frameIndex: 0,
      payload: { id: 'fx', name: 'FX', pixels } }
    await fixture.client.callTool({ name: 'execute_command', arguments: { command } })
    expect(fixture.requests[0].params).toEqual({ command: { ...command, actor: 'agent' } })
  })

  it.each([
    { id: 'bad', type: 'DITHER_FILL', payload: {} },
    { id: 'bad', type: 'SET_PIXELS', payload: { colorIndex: NaN } },
    { id: '', type: 'SET_PIXELS', payload: {} },
  ])('rejects invalid command envelopes %j', async command => {
    const result = await fixture.client.callTool({ name: 'execute_command', arguments: { command } })
    expect(result.isError).toBe(true)
    expect(fixture.requests).toEqual([])
  })

  it('forwards linter targets and returns all structured finding codes', async () => {
    const findings = ['EMPTY_FRAME', 'PIVOT_DRIFT', 'BROKEN_OUTLINE', 'DOUBLES_DETECTED'].map(code => ({
      code, assetId: 'hero', clipId: 'idle', frameIndex: 0, message: code, points: [],
    }))
    fixture.setRespond(() => findings)
    const args = { assetId: 'hero', clipId: 'idle', frameIndex: 0 }
    const result = await fixture.client.callTool({ name: 'lint_asset', arguments: args })
    expect(result.structuredContent).toEqual({ result: findings })
    expect(fixture.requests[0]).toMatchObject({ method: 'lint_asset', params: args })
  })

  it('exposes command bus failures as MCP tool errors', async () => {
    fixture.setRespond(() => { throw new Error('Cannot draw into a locked layer') })
    const result = await fixture.client.callTool({ name: 'execute_command', arguments: {
      command: { id: 'paint', type: 'SET_PIXELS', payload: { pixels: [] } },
    } })
    expect(result.isError).toBe(true)
    expect(result.content).toEqual([{ type: 'text', text: 'Cannot draw into a locked layer' }])
  })
})
