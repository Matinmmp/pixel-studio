import { useStudioStore } from '../store/useStudioStore'
import { mcpReply } from './mcpProtocol'
import { createMcpTransport } from './mcpTransport'
import type { McpTransport } from './mcpTransport'

export const MCP_PORT_KEY = 'pixel-studio-mcp-port'
const delays = [2000, 5000, 10000]
let socket: McpTransport | undefined
let timer: ReturnType<typeof setTimeout> | undefined
let attempt = 0
let mounts = 0

export function getMcpBridgeUrl(): string {
  let port = 43110
  try {
    const value = localStorage.getItem(MCP_PORT_KEY)
    if (value && /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 65535) port = Number(value)
  } catch { /* Storage may be blocked; use the loopback default. */ }
  return `ws://127.0.0.1:${port}`
}

function offline() { useStudioStore.getState().setMcpConnected(false) }
function clearRetry() { if (timer !== undefined) clearTimeout(timer); timer = undefined }
function retireSocket() {
  const previous = socket
  socket = undefined
  if (!previous) return
  previous.onmessage = null; previous.onclose = null
  previous.onopen = null; previous.close()
}

function scheduleRetry() {
  if (!mounts || timer !== undefined) return
  const delay = delays[Math.min(attempt++, delays.length - 1)]
  timer = setTimeout(() => { timer = undefined; connect() }, delay)
}

function connect() {
  if (!mounts) return
  clearRetry()
  let current: McpTransport
  try { current = createMcpTransport(getMcpBridgeUrl()) } catch { offline(); scheduleRetry(); return }
  socket = current
  current.onopen = () => {
    if (socket !== current || !mounts) return
    attempt = 0
    useStudioStore.getState().setMcpConnected(true)
  }
  current.onclose = () => {
    if (socket !== current) return
    socket = undefined
    offline(); scheduleRetry()
  }
  current.onmessage = event => {
    if (socket !== current || !mounts || current.readyState !== 1) return
    const reply = mcpReply(event.data)
    if (reply !== undefined) {
      try { current.send(reply) } catch { current.close(); socket = undefined; offline(); scheduleRetry() }
    }
  }
}

export function reconnectMcpBridge() {
  if (!mounts) return
  clearRetry(); retireSocket(); offline(); attempt = 0; connect()
}

/** Reference-counted singleton remains safe under StrictMode and repeated mounts. */
export function startMcpBridge(): () => void {
  if (++mounts === 1) { attempt = 0; connect() }
  let stopped = false
  return () => {
    if (stopped) return
    stopped = true
    if (--mounts === 0) { clearRetry(); retireSocket(); offline() }
  }
}
