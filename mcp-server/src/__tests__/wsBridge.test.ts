import { once } from 'node:events'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { WebSocket } from 'ws'
import { WsBridge } from '../wsBridge.js'

describe('WsBridge', () => {
  let bridge: WsBridge
  const clients = new Set<WebSocket>()

  beforeEach(async () => {
    bridge = new WsBridge(0)
    await bridge.ready
  })

  afterEach(async () => {
    for (const client of clients) client.terminate()
    clients.clear()
    await bridge.close()
  })

  async function connect() {
    const client = new WebSocket(`ws://127.0.0.1:${bridge.port}`)
    clients.add(client)
    await once(client, 'open')
    return client
  }

  it('gives actionable guidance without a browser', async () => {
    expect(bridge.isBrowserConnected()).toBe(false)
    await expect(bridge.requestBrowser('get_project_brief')).rejects.toThrow('Open Pixel Studio in your browser')
  })

  it.each(['https://pixel-studio.pages.dev', 'https://art.example.com', 'http://localhost:5173', 'null'])(
    'accepts and serves browser RPC from Origin %s', async origin => {
      const client = new WebSocket(`ws://127.0.0.1:${bridge.port}`, { origin })
      clients.add(client)
      await once(client, 'open')
      client.once('message', data => {
        const { id } = JSON.parse(data.toString())
        client.send(JSON.stringify({ id, ok: true, result: origin }))
      })
      await expect(bridge.requestBrowser('get_active_context')).resolves.toBe(origin)
    },
  )

  it('correlates concurrent responses even when replies arrive out of order', async () => {
    const client = await connect()
    const requests: { id: string; method: string; params?: unknown }[] = []
    client.on('message', data => {
      requests.push(JSON.parse(data.toString()))
      if (requests.length !== 2) return
      for (const request of [...requests].reverse()) {
        client.send(JSON.stringify({ id: request.id, ok: true, result: { method: request.method } }))
      }
    })
    const results = await Promise.all([
      bridge.requestBrowser<{ method: string }>('get_folder_manifest', { folderId: null }),
      bridge.requestBrowser<{ method: string }>('get_active_context'),
    ])
    expect(results).toEqual([{ method: 'get_folder_manifest' }, { method: 'get_active_context' }])
    expect(requests[0].params).toEqual({ folderId: null })
    expect(requests[1]).not.toHaveProperty('params')
    expect(requests[0].id).not.toBe(requests[1].id)
    expect(bridge.isBrowserConnected()).toBe(true)
  })

  it.each(['Layer is locked', { code: 'INVALID_COMMAND', message: 'Unknown asset' }])(
    'propagates browser errors: %j', async error => {
      const client = await connect()
      client.once('message', data => {
        const { id } = JSON.parse(data.toString())
        client.send(JSON.stringify({ id, ok: false, error }))
      })
      await expect(bridge.requestBrowser('execute_command')).rejects.toThrow(
        typeof error === 'string' ? error : JSON.stringify(error),
      )
    },
  )

  it('ignores malformed and unknown replies and times out without losing the connection', async () => {
    const client = await connect()
    client.once('message', data => {
      const { id } = JSON.parse(data.toString())
      client.send('not JSON')
      client.send(JSON.stringify({ id, result: 'missing ok' }))
      client.send(JSON.stringify({ id: 'unknown', ok: true }))
    })
    await expect(bridge.requestBrowser('inspect_region_ascii', {}, 40)).rejects.toThrow('timed out')
    client.once('message', data => {
      const { id } = JSON.parse(data.toString())
      client.send(JSON.stringify({ id, ok: true, result: 'recovered' }))
    })
    await expect(bridge.requestBrowser('get_reference_draft')).resolves.toBe('recovered')
  })

  it('rejects in-flight requests immediately on disconnect', async () => {
    const client = await connect()
    const received = once(client, 'message')
    const failed = expect(bridge.requestBrowser('lint_asset')).rejects.toThrow('browser disconnected')
    await received
    client.close()
    await failed
    expect(bridge.isBrowserConnected()).toBe(false)
    await expect(bridge.requestBrowser('lint_asset')).rejects.toThrow('Open Pixel Studio')
  })

  it('replaces old sockets and cancels requests belonging to the old browser', async () => {
    const previous = await connect()
    const received = once(previous, 'message')
    const failed = expect(bridge.requestBrowser('get_project_brief')).rejects.toThrow('replaced')
    await received
    const previousClosed = once(previous, 'close')
    const active = await connect()
    await failed
    await previousClosed
    active.once('message', data => {
      const { id } = JSON.parse(data.toString())
      active.send(JSON.stringify({ id, ok: true, result: 'new project' }))
    })
    expect(bridge.isBrowserConnected()).toBe(true)
    await expect(bridge.requestBrowser('get_project_brief')).resolves.toBe('new project')
  })

  it('closes sockets, cancels pending work, and permits repeated shutdown', async () => {
    const client = await connect()
    const received = once(client, 'message')
    const failed = expect(bridge.requestBrowser('get_active_context')).rejects.toThrow('hub closed')
    await received
    await Promise.all([bridge.close(), bridge.close()])
    await failed
    expect(bridge.isBrowserConnected()).toBe(false)
  })

  it('reports bind failures and can clean up a failed startup', async () => {
    const conflict = new WsBridge(bridge.port)
    await expect(conflict.ready).rejects.toThrow('EADDRINUSE')
    await conflict.close()
  })
})
