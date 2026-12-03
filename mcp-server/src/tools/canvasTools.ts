import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { commandSchema } from '../schemas/command.js'
import { frameTarget, regionSchema } from '../schemas/style.js'
import type { WsBridge } from '../wsBridge.js'
import { browserResult } from './toolResult.js'

const readOnly = { readOnlyHint: true, openWorldHint: false }

export function registerCanvasTools(server: McpServer, bridge: WsBridge): void {
  server.registerTool('inspect_region_ascii', {
    description: 'Inspect a frame/layer as a coordinate-ruler ASCII grid plus palette legend. '
      + 'Omitted targets use the active selection; use ROI for canvases larger than 16x16.',
    inputSchema: {
      ...frameTarget,
      layerId: z.string().min(1).optional(),
      roi: regionSchema.optional(),
    },
    annotations: readOnly,
  }, params => browserResult(bridge, 'inspect_region_ascii', params))

  server.registerTool('get_reference_draft', {
    description: 'Read the palette-mapped ASCII draft from the browser session reference image, if uploaded. '
      + 'References are volatile and are never stored in project state.',
    inputSchema: {}, annotations: readOnly,
  }, () => browserResult(bridge, 'get_reference_draft'))

  server.registerTool('execute_command', {
    description: 'Execute a serializable core Command through the live browser Command Bus and shared history. '
      + 'The server sets actor=agent. Returns { ok, summary, asciiPreview? }; palette indices only.',
    inputSchema: { command: commandSchema },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
  }, ({ command }) => browserResult(bridge, 'execute_command', { command: { ...command, actor: 'agent' } }))

  server.registerTool('lint_asset', {
    description: 'Return structured EMPTY_FRAME, PIVOT_DRIFT, BROKEN_OUTLINE, and DOUBLES_DETECTED findings. '
      + 'Omitted targets use the active asset/clip/frame. Advisory only; does not change pixels.',
    inputSchema: frameTarget, annotations: readOnly,
  }, params => browserResult(bridge, 'lint_asset', params))
}
