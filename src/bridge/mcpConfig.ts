export const MCP_BUILD_COMMAND = 'npm run mcp:build'

export function openCodeConfig(repoPath: string, version: 'v1' | 'v2' = 'v1'): string {
  const root = repoPath.trim().replace(/\\/g, '/').replace(/\/+$/, '') || '<path-to-repo>'
  const server = { type: 'local', command: ['node', `${root}/mcp-server/dist/index.js`] }
  return JSON.stringify(version === 'v2' ? {
    $schema: 'https://opencode.ai/config.json', mcp: { servers: { 'pixel-studio': server } },
  } : { mcp: { 'pixel-studio': { ...server, enabled: true } } }, null, 2)
}
