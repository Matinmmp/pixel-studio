import { readFile } from 'node:fs/promises'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

export const MANUAL_URI = 'pixel://manual/workflow'

export function readAgentManual(): Promise<string> {
  return readFile(new URL('../../docs/AGENT_MANUAL.md', import.meta.url), 'utf8')
}

export function registerManualResource(server: McpServer): void {
  server.registerResource('workflow-manual', MANUAL_URI, {
    title: 'Pixel Studio agent workflow',
    description: 'Palette discipline, command workflow, reference handling, and pixel QA.',
    mimeType: 'text/markdown',
  }, async uri => ({
    contents: [{ uri: uri.href, mimeType: 'text/markdown', text: await readAgentManual() }],
  }))
}
