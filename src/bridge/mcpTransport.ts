export interface McpTransport {
  readyState: number
  onopen: (() => void) | null
  onclose: (() => void) | null
  onmessage: ((event: { data: string }) => void) | null
  send(data: string): void
  close(): void
}

export function createMcpTransport(url: string): McpTransport {
  const worker = new Worker(new URL('./mcpSocket.worker.ts', import.meta.url), { type: 'module' })
  const transport: McpTransport = {
    readyState: 0, onopen: null, onclose: null, onmessage: null,
    send: data => worker.postMessage({ type: 'send', data }),
    close: () => { transport.readyState = 3; worker.terminate() },
  }
  worker.onmessage = (event: MessageEvent<{ type: string; data: string }>) => {
    if (transport.readyState === 3) return
    if (event.data.type === 'open') { transport.readyState = 1; transport.onopen?.() }
    if (event.data.type === 'close') {
      transport.close(); transport.onclose?.()
    }
    if (event.data.type === 'message') transport.onmessage?.({ data: event.data.data })
  }
  worker.onerror = () => { transport.close(); transport.onclose?.() }
  worker.postMessage({ type: 'connect', url })
  return transport
}
