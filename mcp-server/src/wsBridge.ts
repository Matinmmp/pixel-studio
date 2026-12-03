import { randomUUID } from 'node:crypto'
import { WebSocket, WebSocketServer } from 'ws'

const OPEN_STUDIO = 'Open Pixel Studio in your browser and keep its studio tab open, then retry.'
interface Pending {
  resolve: (result: unknown) => void
  reject: (error: Error) => void
  timer: ReturnType<typeof setTimeout>
}
interface Reply { id: string; ok: boolean; result?: unknown; error?: unknown }

function isReply(value: unknown): value is Reply {
  return typeof value === 'object' && value !== null &&
    'id' in value && typeof value.id === 'string' &&
    'ok' in value && typeof value.ok === 'boolean'
}

/** One browser owns all in-flight requests; replacing it cancels its pending RPCs. */
export class WsBridge {
  readonly ready: Promise<void>
  private readonly server: WebSocketServer
  private readonly pending = new Map<string, Pending>()
  private browser?: WebSocket
  private closed = false
  private closing?: Promise<void>

  constructor(port = Number(process.env.PIXEL_STUDIO_PORT ?? 43110), host = process.env.PIXEL_STUDIO_HOST || '127.0.0.1') {
    // ws accepts every Origin by default: hosted sites and local pages share this bridge.
    // Keep the default listener on loopback; no origin allowlist or verifyClient filter.
    this.server = new WebSocketServer({ host, port })
    this.ready = new Promise((resolve, reject) => {
      this.server.once('listening', resolve)
      this.server.once('error', reject)
    })
    this.server.on('connection', socket => this.connect(socket))
  }

  get port(): number {
    const address = this.server.address()
    if (!address || typeof address === 'string') throw new Error('WebSocket hub is not listening')
    return address.port
  }

  isBrowserConnected(): boolean {
    return !this.closed && this.browser?.readyState === WebSocket.OPEN
  }

  async requestBrowser<T>(method: string, params?: unknown, timeoutMs = 10000): Promise<T> {
    const socket = this.browser
    if (!this.isBrowserConnected() || !socket) {
      throw new Error(`No Pixel Studio browser tab is connected. ${OPEN_STUDIO}`)
    }
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new Error('RPC timeout must be positive')
    const id = randomUUID()
    const message = JSON.stringify({ id, method, params })
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.finish(id, new Error(`Pixel Studio browser RPC "${method}" timed out after ${timeoutMs}ms. ${OPEN_STUDIO}`))
      }, timeoutMs)
      this.pending.set(id, { resolve: result => resolve(result as T), reject, timer })
      try {
        socket.send(message, error => { if (error) this.finish(id, error) })
      } catch (error) {
        this.finish(id, error instanceof Error ? error : new Error(String(error)))
      }
    })
  }

  close(): Promise<void> {
    if (this.closing) return this.closing
    this.closed = true
    this.rejectPending(`Pixel Studio WebSocket hub closed. ${OPEN_STUDIO}`)
    this.browser = undefined
    for (const client of this.server.clients) client.terminate()
    this.closing = this.ready.then(() => new Promise<void>((resolve, reject) => {
      this.server.close(error => error ? reject(error) : resolve())
    }), () => undefined)
    return this.closing
  }

  private connect(socket: WebSocket): void {
    if (this.closed) { socket.terminate(); return }
    const previous = this.browser
    this.rejectPending('Pixel Studio browser connection was replaced. Retry the request in the active tab.')
    this.browser = socket
    previous?.terminate()
    socket.on('message', data => {
      if (this.browser !== socket) return
      let reply: unknown
      try { reply = JSON.parse(data.toString()) } catch { return }
      if (!isReply(reply)) return
      if (reply.ok) this.finish(reply.id, undefined, reply.result)
      else {
        const error = typeof reply.error === 'string' ? reply.error : JSON.stringify(reply.error)
        this.finish(reply.id, new Error(error || 'Pixel Studio browser rejected the request'))
      }
    })
    const disconnect = () => {
      if (this.browser !== socket) return
      this.browser = undefined
      this.rejectPending(`Pixel Studio browser disconnected. ${OPEN_STUDIO}`)
    }
    socket.on('close', disconnect)
    socket.on('error', () => { disconnect(); socket.terminate() })
  }

  private finish(id: string, error?: Error, result?: unknown): void {
    const pending = this.pending.get(id)
    if (!pending) return
    clearTimeout(pending.timer)
    this.pending.delete(id)
    if (error) pending.reject(error)
    else pending.resolve(result)
  }

  private rejectPending(message: string): void {
    for (const id of this.pending.keys()) this.finish(id, new Error(message))
  }
}
