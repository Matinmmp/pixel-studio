import { readFile } from 'node:fs/promises'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

export const MANUAL_URI = 'pixel://manual/workflow'

export async function readAgentManual(moduleUrl: string | URL = import.meta.url): Promise<string> {
  try {
    return await readFile(new URL('./AGENT_MANUAL.md', moduleUrl), 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    return readFile(new URL('../../docs/AGENT_MANUAL.md', moduleUrl), 'utf8')
  }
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
