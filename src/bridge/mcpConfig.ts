export const MCP_BUILD_COMMAND = 'npm run mcp:build'
export type McpAgent = 'opencode' | 'claude' | 'cursor' | 'generic'

export function stdioConfig(repoPath: string) {
  const root = repoPath.trim().replace(/\\/g, '/').replace(/\/+$/, '') || '<path-to-repo>'
  return { command: 'node', args: [`${root}/mcp-server/dist/index.js`] }
}

export function openCodeConfig(repoPath: string): string {
  const { command, args } = stdioConfig(repoPath)
  return JSON.stringify({
    $schema: 'https://opencode.ai/config.json',
    mcp: { servers: { 'pixel-studio': { type: 'local', command: [command, ...args] } } },
  }, null, 2)
}

export function agentConfig(repoPath: string, agent: McpAgent): string {
  if (agent === 'opencode') return openCodeConfig(repoPath)
  const server = stdioConfig(repoPath)
  return JSON.stringify(agent === 'generic' ? server : { mcpServers: { 'pixel-studio': server } }, null, 2)
}

export function claudeMcpCommand(repoPath: string, shell: 'posix' | 'powershell' = 'posix'): string {
  const path = stdioConfig(repoPath).args[0]
  const quoted = "'" + path.replace(/'/g, shell === 'powershell' ? "''" : "'\"'\"'") + "'"
  return `claude mcp add --transport stdio pixel-studio -- node ${quoted}`
}
