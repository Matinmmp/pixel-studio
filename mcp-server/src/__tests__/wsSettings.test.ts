import { once } from 'node:events'
import { afterEach, expect, it, vi } from 'vitest'
import { WebSocket } from 'ws'
import { WsBridge } from '../wsBridge.js'

afterEach(() => vi.unstubAllEnvs())

it('uses PIXEL_STUDIO_HOST and PIXEL_STUDIO_PORT, including an ephemeral port', async () => {
  vi.stubEnv('PIXEL_STUDIO_HOST', '127.0.0.2')
  vi.stubEnv('PIXEL_STUDIO_PORT', '0')
  const bridge = new WsBridge()
  let socket: WebSocket | undefined
  try {
    await bridge.ready
    expect(bridge.port).toBeGreaterThan(0)
    socket = new WebSocket(`ws://127.0.0.2:${bridge.port}`, { origin: 'https://custom.example' })
    await once(socket, 'open')
    expect(bridge.isBrowserConnected()).toBe(true)
  } finally { socket?.terminate(); await bridge.close() }
})
