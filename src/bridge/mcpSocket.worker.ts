// Keep network transport outside the UI thread, including native offline diagnostics.
let socket: WebSocket | undefined
self.onmessage = (event: MessageEvent<{ type: string; url?: string; data?: string }>) => {
  const message = event.data
  if (message.type === 'connect' && message.url) {
    let current: WebSocket
    try { current = new WebSocket(message.url) }
    catch { self.postMessage({ type: 'close' }); return }
    socket = current
    current.onopen = () => self.postMessage({ type: 'open' })
    current.onclose = () => self.postMessage({ type: 'close' })
    current.onerror = error => error.preventDefault()
    current.onmessage = reply => {
      if (typeof reply.data === 'string') self.postMessage({ type: 'message', data: reply.data })
    }
  } else if (message.type === 'send' && socket?.readyState === WebSocket.OPEN && message.data !== undefined) {
    try { socket.send(message.data) } catch { socket.close() }
  }
}
export {}
