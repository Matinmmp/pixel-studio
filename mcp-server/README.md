# @matinmmp1381/pixel-studio-mcp

Local stdio MCP server for Pixel Studio. It connects AI agents to the Pixel Studio
browser through the loopback WebSocket bridge at `ws://127.0.0.1:43110`. Keep the
Pixel Studio app open while using the agent. Node.js 18 or newer is required.

Every client launches the package with `npx -y`; no repository clone or local
build is needed. Add the relevant configuration to your MCP client.

## OpenCode

Add to `opencode.json` under `mcp.servers`:

```json
{
  "type": "local",
  "command": ["npx", "-y", "@matinmmp1381/pixel-studio-mcp"]
}
```

## Claude Code / Claude Desktop

For Claude Code, run:

```sh
claude mcp add --transport stdio pixel-studio -- npx -y @matinmmp1381/pixel-studio-mcp
```

For Claude Desktop, add this entry under `mcpServers` in its configuration:

```json
{
  "pixel-studio": {
    "command": "npx",
    "args": ["-y", "@matinmmp1381/pixel-studio-mcp"]
  }
}
```

## Cursor / Windsurf

Add this entry under `mcpServers` in the client's MCP configuration:

```json
{
  "pixel-studio": {
    "command": "npx",
    "args": ["-y", "@matinmmp1381/pixel-studio-mcp"]
  }
}
```

## Generic MCP client

Choose local stdio transport and use:

```json
{
  "command": "npx",
  "args": ["-y", "@matinmmp1381/pixel-studio-mcp"]
}
```

## Environment variables

- `PIXEL_STUDIO_HOST` — bridge bind address; defaults to `127.0.0.1`.
- `PIXEL_STUDIO_PORT` — bridge port; defaults to `43110`.

If you change the port, configure the Pixel Studio browser bridge to use the same
port, then reconnect. The bridge is local and the server writes protocol data to
stdout and diagnostics to stderr.
