import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { MANUAL_URI, readAgentManual } from '../manual.js'
import { createToolFixture } from './toolFixture.js'

describe('project MCP tools and manual resource', () => {
  let fixture: Awaited<ReturnType<typeof createToolFixture>>
  beforeEach(async () => { fixture = await createToolFixture() })
  afterEach(async () => { await fixture.close() })

  it('discovers all ten tools with JSON schemas', async () => {
    const { tools } = await fixture.client.listTools()
    expect(tools.map(tool => tool.name).sort()).toEqual([
      'execute_command', 'get_active_context', 'get_folder_manifest', 'get_project_brief',
      'get_reference_draft', 'get_wizard_draft', 'init_agent_session', 'inspect_region_ascii',
      'lint_asset', 'update_wizard_draft',
    ])
    expect(tools.every(tool => tool.inputSchema.type === 'object')).toBe(true)
  })

  it('serves the manual resource and initializes while the browser is disconnected', async () => {
    expect((await fixture.client.listResources()).resources[0].uri).toBe(MANUAL_URI)
    const { contents } = await fixture.client.readResource({ uri: MANUAL_URI })
    expect(contents[0]).toMatchObject({ mimeType: 'text/markdown', text: await readAgentManual() })
    const result = await fixture.client.callTool({ name: 'init_agent_session' })
    expect(result.structuredContent).toEqual({
      manual: await readAgentManual(), browserConnected: false, projectBrief: null,
    })
    expect(fixture.requests).toEqual([])
  })

  it('loads a module-bundled manual with an unrelated working directory', async () => {
    const previousDirectory = process.cwd()
    const directory = mkdtempSync(join(tmpdir(), 'pixel-studio-mcp-'))
    const modulePath = join(directory, 'dist', 'manual.js')
    const manualPath = join(directory, 'dist', 'AGENT_MANUAL.md')
    try {
      mkdirSync(join(directory, 'dist'))
      copyFileSync(new URL('../../../docs/AGENT_MANUAL.md', import.meta.url), manualPath)
      writeFileSync(modulePath, '')
      process.chdir(tmpdir())
      expect(await readAgentManual(pathToFileURL(modulePath)))
        .toContain('AI Agent Workflow Manual')
    } finally {
      process.chdir(previousDirectory)
      rmSync(directory, { recursive: true, force: true })
    }
  })

  it('initializes with the connected project brief', async () => {
    await fixture.connectBrowser()
    const brief = { name: 'Hero', styleContract: {}, paletteLegend: [], folders: [], assets: [] }
    fixture.setRespond(() => brief)
    const result = await fixture.client.callTool({ name: 'init_agent_session' })
    expect(result.structuredContent).toMatchObject({ browserConnected: true, projectBrief: brief })
    expect(fixture.requests[0].method).toBe('get_project_brief')
  })

  it('preserves manual access when the browser has no active project', async () => {
    await fixture.connectBrowser()
    fixture.setRespond(() => { throw new Error('No active project') })
    const result = await fixture.client.callTool({ name: 'init_agent_session' })
    expect(result.structuredContent).toMatchObject({ projectBrief: null, browserError: 'No active project' })
    expect(result.isError).not.toBe(true)
  })

  it.each(['get_project_brief', 'get_active_context', 'get_wizard_draft'])(
    'forwards %s and returns the browser data', async name => {
      await fixture.connectBrowser()
      const response = { name: 'test', selected: 'asset-1' }
      fixture.setRespond(() => response)
      const result = await fixture.client.callTool({ name })
      expect(result.structuredContent).toEqual(response)
      expect(fixture.requests[0].method).toBe(name)
    },
  )

  it.each([{}, { folderId: null }, { folderId: 'characters' }])('preserves manifest filters %j', async args => {
    await fixture.connectBrowser()
    await fixture.client.callTool({ name: 'get_folder_manifest', arguments: args })
    expect(fixture.requests[0]).toMatchObject({ method: 'get_folder_manifest', params: args })
  })

  it('forwards partial wizard edits including notes and 128px tiles', async () => {
    await fixture.connectBrowser()
    const patch = { name: 'RTS', styleContract: { baseTileSize: 128, promptNotes: 'Strong silhouettes' } }
    await fixture.client.callTool({ name: 'update_wizard_draft', arguments: patch })
    expect(fixture.requests[0]).toMatchObject({ method: 'update_wizard_draft', params: patch })
  })

  it('rejects invalid wizard enums before reaching the browser', async () => {
    await fixture.connectBrowser()
    const result = await fixture.client.callTool({
      name: 'update_wizard_draft', arguments: { styleContract: { baseTileSize: 24 } },
    })
    expect(result.isError).toBe(true)
    expect(fixture.requests).toEqual([])
  })

  it('returns actionable disconnected tool errors', async () => {
    const result = await fixture.client.callTool({ name: 'get_active_context' })
    expect(result.isError).toBe(true)
    expect(result.content).toEqual([{ type: 'text', text: expect.stringContaining('Open Pixel Studio') }])
  })
})
