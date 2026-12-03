import { expect, it } from 'vitest'
import { MCP_BUILD_COMMAND, openCodeConfig } from '../mcpConfig'

it('produces the requested enabled local config and safely quotes Windows repository paths', () => {
  const config = JSON.parse(openCodeConfig(' D:\\My Work\\pixel-studio\\ '))
  expect(config).toEqual({ mcp: { 'pixel-studio': { type: 'local',
    command: ['node', 'D:/My Work/pixel-studio/mcp-server/dist/index.js'], enabled: true } } })
  expect(JSON.parse(openCodeConfig('')).mcp['pixel-studio'].command[1]).toBe('<path-to-repo>/mcp-server/dist/index.js')
  expect(MCP_BUILD_COMMAND).toBe('npm run mcp:build')
})

it('also offers the current V2 shape without deprecated fields', () => {
  const config = JSON.parse(openCodeConfig('/repo/', 'v2'))
  expect(config.$schema).toBe('https://opencode.ai/config.json')
  expect(config.mcp.servers['pixel-studio']).toEqual({ type: 'local', command: ['node', '/repo/mcp-server/dist/index.js'] })
  expect(JSON.stringify(config)).not.toContain('enabled')
})
