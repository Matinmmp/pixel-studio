export const MCP_PACKAGE_NAME = '@matinmmp1381/pixel-studio-mcp'
export type McpAgent = 'opencode' | 'claude' | 'cursor' | 'generic'

function npxServer() {
  return { command: 'npx', args: ['-y', MCP_PACKAGE_NAME] }
}

export function openCodeConfig(): string {
  return JSON.stringify({
    $schema: 'https://opencode.ai/config.json',
    mcp: { servers: { 'pixel-studio': { type: 'local', command: ['npx', '-y', MCP_PACKAGE_NAME] } } },
  }, null, 2)
}

export function agentConfig(agent: McpAgent): string {
  if (agent === 'opencode') return openCodeConfig()
  const server = npxServer()
  return JSON.stringify(agent === 'generic' ? server : { mcpServers: { 'pixel-studio': server } }, null, 2)
}

export function claudeMcpCommand(): string {
  return `claude mcp add --transport stdio pixel-studio -- npx -y ${MCP_PACKAGE_NAME}`
}
