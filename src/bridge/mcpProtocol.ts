import { handleMcpRequest } from './mcpHandlers'
import { record } from './mcpTargets'

/** Ignore unrelated/malformed envelopes; valid request IDs always receive a correlated reply. */
export function mcpReply(data: unknown): string | undefined {
  let request: Record<string, unknown>
  try {
    if (typeof data !== 'string') return
    request = record(JSON.parse(data), 'request')
  } catch { return }
  const { id, method } = request
  if (typeof id !== 'string' || !id || typeof method !== 'string' || !method) return
  try {
    const params = request.params === undefined ? {} : record(request.params, 'params')
    return JSON.stringify({ id, ok: true, result: handleMcpRequest(method, params) })
  } catch (error) {
    return JSON.stringify({ id, ok: false, error: error instanceof Error ? error.message : String(error) })
  }
}
