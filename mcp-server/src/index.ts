#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { createMcpServer } from './server.js'
import { WsBridge } from './wsBridge.js'

const bridge = new WsBridge()
const server = createMcpServer(bridge)
let closing: Promise<void> | undefined

function report(error: unknown): void {
  console.error('[Pixel Studio MCP]', error instanceof Error ? error.message : String(error))
}

function shutdown(): Promise<void> {
  closing ??= Promise.resolve().then(async () => {
    await Promise.all([server.close(), bridge.close()])
  })
  return closing
}

function stop(): void {
  void shutdown().catch(error => { report(error); process.exitCode = 1 })
}

process.once('SIGINT', stop)
process.once('SIGTERM', stop)
process.stdin.once('end', stop)
server.server.onclose = stop
server.server.onerror = report

try {
  await bridge.ready
  await server.connect(new StdioServerTransport())
  console.error(`[Pixel Studio MCP] Browser RPC hub listening on ws://127.0.0.1:${bridge.port}`)
} catch (error) {
  report(error)
  process.exitCode = 1
  await shutdown().catch(report)
}
