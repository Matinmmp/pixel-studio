import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useStudioStore } from '../../store/useStudioStore'
import { getMcpBridgeUrl, MCP_PORT_KEY, reconnectMcpBridge, startMcpBridge } from '../mcpClient'

vi.mock('../../store/db', () => ({ saveProject: vi.fn(), loadProject: vi.fn(), deleteProject: vi.fn() }))
vi.mock('../mcpTransport', () => ({ createMcpTransport: (url: string) => new WebSocket(url) }))
class FakeSocket {
  static CONNECTING = 0
  static OPEN = 1
  static instances: FakeSocket[] = []
  readyState = 0
  onopen: (() => void) | null = null
  onclose: (() => void) | null = null
  onerror: ((event: { preventDefault(): void }) => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  send = vi.fn()
  readonly url: string
  constructor(url: string) { this.url = url; FakeSocket.instances.push(this) }
  open() { this.readyState = 1; this.onopen?.() }
  close() { this.readyState = 3; this.onclose?.() }
  message(data: string) { this.onmessage?.({ data }) }
}
const stops: (() => void)[] = []
const latest = () => FakeSocket.instances.at(-1)!
const mount = () => { const stop = startMcpBridge(); stops.push(stop); return stop }
beforeEach(() => {
  vi.useFakeTimers()
  FakeSocket.instances = []
  vi.stubGlobal('WebSocket', FakeSocket)
  vi.stubGlobal('localStorage', { getItem: vi.fn(() => null) })
})
afterEach(() => {
  stops.splice(0).forEach(stop => stop())
  vi.clearAllTimers(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks()
})

it('retries at 2/5/10 seconds, caps the delay and resets after a successful open', () => {
  mount()
  expect(latest().url).toBe('ws://127.0.0.1:43110')
  for (const delay of [2000, 5000, 10000, 10000]) {
    latest().close()
    const count = FakeSocket.instances.length
    vi.advanceTimersByTime(delay - 1)
    expect(FakeSocket.instances).toHaveLength(count)
    vi.advanceTimersByTime(1)
    expect(FakeSocket.instances).toHaveLength(count + 1)
  }
  latest().open()
  expect(useStudioStore.getState().mcpConnected).toBe(true)
  latest().close()
  expect(useStudioStore.getState().mcpConnected).toBe(false)
  const count = FakeSocket.instances.length
  vi.advanceTimersByTime(2000)
  expect(FakeSocket.instances).toHaveLength(count + 1)
})

it('shares one socket, retires stale callbacks and makes cleanup idempotent', () => {
  const stop = mount()
  const old = latest()
  const stopOther = mount()
  expect(FakeSocket.instances).toHaveLength(1)
  stop(); stop()
  expect(old.readyState).toBe(0)
  stopOther()
  mount()
  expect(old.readyState).toBe(3)
  expect(useStudioStore.getState().mcpConnected).toBe(false)
  latest().open()
  expect(useStudioStore.getState().mcpConnected).toBe(true)
})

it('correlates replies, reports handler failures and ignores malformed messages', () => {
  mount(); latest().open()
  latest().message(JSON.stringify({ id: 'context', method: 'get_active_context' }))
  expect(JSON.parse(latest().send.mock.calls[0][0])).toMatchObject({ id: 'context', ok: true, result: { activeView: 'home' } })
  latest().message(JSON.stringify({ id: 'error', method: 'unknown' }))
  latest().message(JSON.stringify({ id: 'params', method: 'get_active_context', params: [] }))
  expect(JSON.parse(latest().send.mock.calls[1][0])).toMatchObject({ id: 'error', ok: false, error: expect.any(String) })
  expect(JSON.parse(latest().send.mock.calls[2][0])).toMatchObject({ id: 'params', ok: false })
  for (const message of ['{bad', 'null', '[]', '{}', '{"id":7,"method":"get_active_context"}']) latest().message(message)
  expect(latest().send).toHaveBeenCalledTimes(3)
})

it('honors validated port overrides and manual reconnect cancels pending retries', () => {
  const getItem = vi.mocked(localStorage.getItem)
  getItem.mockReturnValue('43210')
  expect(getMcpBridgeUrl()).toBe('ws://127.0.0.1:43210')
  expect(getItem).toHaveBeenCalledWith(MCP_PORT_KEY)
  for (const value of ['0', '65536', 'NaN', '43110/path', '-2']) {
    getItem.mockReturnValue(value)
    expect(getMcpBridgeUrl()).toBe('ws://127.0.0.1:43110')
  }
  getItem.mockImplementation(() => { throw new Error('Storage blocked') })
  expect(getMcpBridgeUrl()).toBe('ws://127.0.0.1:43110')
  mount(); latest().close()
  reconnectMcpBridge()
  expect(FakeSocket.instances).toHaveLength(2)
  vi.advanceTimersByTime(2000)
  expect(FakeSocket.instances).toHaveLength(2)
})
