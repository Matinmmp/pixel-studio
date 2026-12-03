import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { readAgentManual } from '../manual.js'
import { styleContractSchema } from '../schemas/style.js'
import type { WsBridge } from '../wsBridge.js'
import { browserResult, toolError, toolResult } from './toolResult.js'

const readOnly = { readOnlyHint: true, openWorldHint: false }

export function registerProjectTools(server: McpServer, bridge: WsBridge): void {
  server.registerTool('init_agent_session', {
    description: 'Read the agent workflow manual, browser connection status, and active project brief when connected.',
    inputSchema: {}, annotations: readOnly,
  }, async () => {
    try {
      const manual = await readAgentManual()
      let projectBrief: unknown = null
      let browserError: string | undefined
      if (bridge.isBrowserConnected()) {
        try { projectBrief = await bridge.requestBrowser<unknown>('get_project_brief') }
        catch (error) { browserError = error instanceof Error ? error.message : String(error) }
      }
      return toolResult({ manual, browserConnected: bridge.isBrowserConnected(), projectBrief,
        ...(browserError ? { browserError } : {}) })
    } catch (error) { return toolError(error) }
  })

  server.registerTool('get_project_brief', {
    description: 'Return the active StyleContract, flattened palette ramp legend, and Folder -> Asset tree '
      + '(IDs, names, dimensions, clip names). Never includes pixel buffers.',
    inputSchema: {}, annotations: readOnly,
  }, () => browserResult(bridge, 'get_project_brief'))

  server.registerTool('get_active_context', {
    description: 'Return activeView, activeAssetId, activeClipId, activeFrameIndex, activeLayerId, and selectionBox.',
    inputSchema: {}, annotations: readOnly,
  }, () => browserResult(bridge, 'get_active_context'))

  server.registerTool('get_folder_manifest', {
    description: 'Return compact batch summaries: id | name | WxH | clips | summary. '
      + 'Omit folderId for all assets; null selects root assets. No pixel data.',
    inputSchema: { folderId: z.string().min(1).nullable().optional() }, annotations: readOnly,
  }, params => browserResult(bridge, 'get_folder_manifest', params))

  server.registerTool('get_wizard_draft', {
    description: 'Read the live Style Wizard name, styleContract, promptNotes, and reference-image-loaded status.',
    inputSchema: {}, annotations: readOnly,
  }, () => browserResult(bridge, 'get_wizard_draft'))

  server.registerTool('update_wizard_draft', {
    description: 'Patch the live Style Wizard form and preview before project creation. '
      + 'Send only changed contract fields; promptNotes is inside styleContract. Does not create a project.',
    inputSchema: {
      name: z.string().optional(),
      styleContract: styleContractSchema.partial().optional(),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  }, params => browserResult(bridge, 'update_wizard_draft', params))
}
