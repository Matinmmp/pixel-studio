import { once } from 'node:events'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { WebSocket } from 'ws'
import { createMcpServer } from '../server.js'
import { WsBridge } from '../wsBridge.js'

interface Request { id: string; method: string; params?: unknown }

export async function createToolFixture() {
  const bridge = new WsBridge(0)
  await bridge.ready
  const server = createMcpServer(bridge)
  const client = new Client({ name: 'pixel-studio-test', version: '1.0.0' })
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  await server.connect(serverTransport)
  await client.connect(clientTransport)
  const requests: Request[] = []
  let browser: WebSocket | undefined
  let respond: (request: Request) => unknown = request => ({ method: request.method, params: request.params })

  return {
    bridge, client, requests,
    setRespond(handler: (request: Request) => unknown) { respond = handler },
    async connectBrowser() {
      const socket = new WebSocket(`ws://127.0.0.1:${bridge.port}`)
      browser = socket
      socket.on('message', data => {
        const request: Request = JSON.parse(data.toString())
        requests.push(request)
        try { socket.send(JSON.stringify({ id: request.id, ok: true, result: respond(request) })) }
        catch (error) {
          socket.send(JSON.stringify({ id: request.id, ok: false,
            error: error instanceof Error ? error.message : String(error) }))
        }
      })
      await once(socket, 'open')
    },
    async close() {
      browser?.terminate()
      await Promise.all([client.close(), server.close(), bridge.close()])
    },
  }
}
