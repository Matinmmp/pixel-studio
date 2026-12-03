import { afterEach, expect, it, vi } from 'vitest'
import { createMcpTransport } from '../mcpTransport'

afterEach(() => vi.unstubAllGlobals())
it('relays worker socket events and disposes offline/retired transports', () => {
  const worker = { postMessage: vi.fn(), terminate: vi.fn(),
    onmessage: null as ((event: { data: { type: string; data?: string } }) => void) | null,
    onerror: null as (() => void) | null }
  vi.stubGlobal('Worker', class { constructor() { return worker } })
  const transport = createMcpTransport('ws://127.0.0.1:43110')
  transport.onopen = vi.fn(); transport.onclose = vi.fn(); transport.onmessage = vi.fn()
  expect(worker.postMessage).toHaveBeenCalledWith({ type: 'connect', url: 'ws://127.0.0.1:43110' })
  worker.onmessage?.({ data: { type: 'open' } })
  expect(transport.readyState).toBe(1)
  expect(transport.onopen).toHaveBeenCalledOnce()
  transport.send('request')
  expect(worker.postMessage).toHaveBeenCalledWith({ type: 'send', data: 'request' })
  worker.onmessage?.({ data: { type: 'message', data: 'reply' } })
  expect(transport.onmessage).toHaveBeenCalledWith({ data: 'reply' })
  worker.onmessage?.({ data: { type: 'close' } })
  expect(transport.onclose).toHaveBeenCalledOnce()
  expect(worker.terminate).toHaveBeenCalledOnce()
  worker.onmessage?.({ data: { type: 'open' } })
  expect(transport.readyState).toBe(3)
  expect(transport.onopen).toHaveBeenCalledOnce()
})
