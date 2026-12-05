import { expect, it } from 'vitest'
import { MCP_PACKAGE_NAME, agentConfig, claudeMcpCommand, openCodeConfig } from '../mcpConfig'

it('produces current OpenCode mcp.servers config using npx', () => {
  const config = JSON.parse(openCodeConfig())
  expect(config.mcp.servers['pixel-studio']).toEqual({ type: 'local',
    command: ['npx', '-y', MCP_PACKAGE_NAME] })
})

it('includes the published schema without deprecated fields', () => {
  const config = JSON.parse(openCodeConfig())
  expect(config.$schema).toBe('https://opencode.ai/config.json')
  expect(config.mcp.servers['pixel-studio']).toEqual({ type: 'local', command: ['npx', '-y', MCP_PACKAGE_NAME] })
  expect(JSON.stringify(config)).not.toContain('enabled')
})

it.each(['claude', 'cursor'] as const)('generates zero-clone mcpServers JSON for %s', agent => {
  expect(JSON.parse(agentConfig(agent))).toEqual({
    mcpServers: { 'pixel-studio': { command: 'npx', args: ['-y', MCP_PACKAGE_NAME] } },
  })
})

it('exposes the npx command for generic MCP clients and Claude Code', () => {
  expect(JSON.parse(agentConfig('generic'))).toEqual({ command: 'npx', args: ['-y', MCP_PACKAGE_NAME] })
  expect(claudeMcpCommand()).toBe(`claude mcp add --transport stdio pixel-studio -- npx -y ${MCP_PACKAGE_NAME}`)
})
