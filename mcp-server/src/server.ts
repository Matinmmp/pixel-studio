import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { registerManualResource } from './manual.js'
import { registerCanvasTools } from './tools/canvasTools.js'
import { registerProjectTools } from './tools/projectTools.js'
import type { WsBridge } from './wsBridge.js'

export function createMcpServer(bridge: WsBridge): McpServer {
  const server = new McpServer({ name: 'pixel-studio', version: '0.1.0' }, {
    instructions: 'Start with init_agent_session. Use palette indices and the browser Command Bus for all edits. '
      + 'Inspect the active context before drawing and run lint_asset after changes.',
  })
  registerManualResource(server)
  registerProjectTools(server, bridge)
  registerCanvasTools(server, bridge)
  return server
}
