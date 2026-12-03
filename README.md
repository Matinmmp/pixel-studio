# Pixel Studio

A dark pixel-art workspace for game artists and AI agents, built with React,
TypeScript, and Vite. Phase 1 (Milestones 1–5) is complete; the Final Docs &
Screenshots Pass is next.

## Features

- English (LTR) and Persian (RTL) throughout Home, project setup, Docs, and Studio.
- 21 style presets, live previews, reference palette extraction, and editable style contracts.
- Independent 8–128px asset dimensions; folders, assets, animation clips, frames, and layers.
- Indexed `Uint8Array` pixels, 255 stable palette slots, and instant project-wide swatch recoloring.
- Eight manual tools, symmetry, grid, onion skin, pivot controls, and shared human/agent undo/redo.
- Animation playback at 1–60 FPS, frame duplication/reordering, and clip controls.
- PNG and sprite sheets at 1x/2x/4x/8x, clip ZIPs with animation metadata, and `.pxproj` backup/import.
- IndexedDB autosave and a local MCP/WebSocket bridge for live agent editing and inspection.

## Run locally

Install Node.js and npm, then run from the repository root:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Projects autosave in that browser's IndexedDB;
download a `.pxproj` backup to transfer or retain a portable copy.

## Quality gates

```sh
npx vitest run
npm run lint
npm run build
```

The build checks the ES-only headless core and application TypeScript before
producing `dist/`. Run `npm run preview` to serve the production bundle locally.

## Local MCP server and OpenCode

Install the server's separate dependencies and compile it:

```sh
npm --prefix mcp-server ci
npm run mcp:build
```

Merge this OpenCode V2 configuration into your project's `opencode.json` or
`opencode.jsonc`, replacing the absolute path:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "pixel-studio": {
        "type": "local",
        "command": ["node", "/absolute/path/to/pixel-studio/mcp-server/dist/index.js"]
      }
    }
  }
}
```

On Windows, use a path such as `D:/Projects/pixel-studio/mcp-server/dist/index.js`.
The browser's MCP badge opens bilingual setup instructions, live connection
status, Reconnect, and copy controls; choose **OpenCode V2** for the config above.

OpenCode launches the compiled server over stdio and reloads saved configuration
automatically. Check it with `/mcps` or `opencode mcp list`. Keep the app tab open:
its badge changes to Connected when the server's loopback hub is available at
`ws://127.0.0.1:43110`. One server process owns that port.

For a standalone launch, use `npm run mcp:start`. Stop that process before
connecting through OpenCode. MCP clients should launch `node` directly, as shown
above, so stdout contains only protocol messages.

Begin an agent workflow with `init_agent_session`, then inspect the project brief
and active context. `execute_command` sends serializable agent commands through
the same command bus and undo history as manual edits. Tools also expose wizard
updates, manifests, ASCII regions, volatile reference drafts, and asset linting.

## Project documentation

- [Architecture](docs/ARCHITECTURE.md) and [roadmap](docs/ROADMAP.md)
- [Project state and verification](docs/PROJECT_STATE.md)
- [Agent workflow manual](docs/AGENT_MANUAL.md)
- [MCP server setup and RPC contract](mcp-server/README.md)
- [OpenCode MCP configuration](https://opencode.ai/docs/mcp-servers)
