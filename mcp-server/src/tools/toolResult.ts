import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import type { WsBridge } from '../wsBridge.js'

export function toolResult(value: unknown): CallToolResult {
  const result = value ?? null
  const structuredContent = typeof result === 'object' && result !== null && !Array.isArray(result)
    ? result as Record<string, unknown> : { result }
  return {
    content: [{ type: 'text', text: typeof result === 'string' ? result : JSON.stringify(result) }],
    structuredContent,
  }
}

export function toolError(error: unknown): CallToolResult {
  return { isError: true, content: [{ type: 'text', text: error instanceof Error ? error.message : String(error) }] }
}

export async function browserResult(bridge: WsBridge, method: string, params?: unknown): Promise<CallToolResult> {
  try { return toolResult(await bridge.requestBrowser<unknown>(method, params)) }
  catch (error) { return toolError(error) }
}
