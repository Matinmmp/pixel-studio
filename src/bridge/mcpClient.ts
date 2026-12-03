import { useStudioStore } from '../store/useStudioStore'
import { mcpReply } from './mcpProtocol'
import { createMcpTransport } from './mcpTransport'
import type { McpTransport } from './mcpTransport'

export const MCP_BRIDGE_URL_KEY = 'pixel_studio_ws_url'
export const DEFAULT_MCP_BRIDGE_URL = 'ws://127.0.0.1:43110'
const delays = [2000, 5000, 10000]
let socket: McpTransport | undefined
let timer: ReturnType<typeof setTimeout> | undefined
let attempt = 0
let mounts = 0

function validateBridgeUrl(value: string): string {
  const trimmed = value.trim()
  const url = new URL(trimmed)
  if (!/^wss?:\/\//i.test(trimmed) || !url.hostname || url.hash || url.username || url.password) {
    throw new TypeError('Use a ws:// or wss:// URL without credentials or a fragment')
  }
  return trimmed
}

export function getMcpBridgeUrl(): string {
  try {
    const value = localStorage.getItem(MCP_BRIDGE_URL_KEY)
    if (value) return validateBridgeUrl(value)
  } catch { /* Invalid settings or blocked storage use the loopback default. */ }
  return DEFAULT_MCP_BRIDGE_URL
}

export function setMcpBridgeUrl(url: string): void {
  localStorage.setItem(MCP_BRIDGE_URL_KEY, validateBridgeUrl(url))
  reconnectMcpBridge()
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
