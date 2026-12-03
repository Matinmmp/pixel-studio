import { expect, it } from 'vitest'
import { MCP_BUILD_COMMAND, agentConfig, claudeMcpCommand, openCodeConfig, stdioConfig } from '../mcpConfig'

it('produces current OpenCode mcp.servers config and safely encodes Windows repository paths', () => {
  const config = JSON.parse(openCodeConfig(' D:\\My Work\\pixel-studio\\ '))
  expect(config.mcp.servers['pixel-studio']).toEqual({ type: 'local',
    command: ['node', 'D:/My Work/pixel-studio/mcp-server/dist/index.js'] })
  expect(JSON.parse(openCodeConfig('')).mcp.servers['pixel-studio'].command[1]).toBe('<path-to-repo>/mcp-server/dist/index.js')
  expect(MCP_BUILD_COMMAND).toBe('npm run mcp:build')
})

it('includes the published schema without deprecated fields', () => {
  const config = JSON.parse(agentConfig('/repo/', 'opencode'))
  expect(config.$schema).toBe('https://opencode.ai/config.json')
  expect(config.mcp.servers['pixel-studio']).toEqual({ type: 'local', command: ['node', '/repo/mcp-server/dist/index.js'] })
  expect(JSON.stringify(config)).not.toContain('enabled')
})

it.each(['claude', 'cursor'] as const)('generates portable mcpServers JSON for %s', agent => {
  expect(JSON.parse(agentConfig('/my repo', agent))).toEqual({
    mcpServers: { 'pixel-studio': { command: 'node', args: ['/my repo/mcp-server/dist/index.js'] } },
  })
})

it('exposes exact stdio command/args and quotes CLI paths for each shell', () => {
  expect(JSON.parse(agentConfig('/repo', 'generic'))).toEqual(stdioConfig('/repo'))
  expect(claudeMcpCommand('/my repo')).toBe("claude mcp add --transport stdio pixel-studio -- node '/my repo/mcp-server/dist/index.js'")
  expect(claudeMcpCommand("/it's/$repo", 'powershell')).toContain("'/it''s/$repo/mcp-server/dist/index.js'")
  expect(claudeMcpCommand("/it's/$repo")).toContain("'/it'\"'\"'s/$repo/mcp-server/dist/index.js'")
})
