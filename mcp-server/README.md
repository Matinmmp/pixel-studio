# Pixel Studio local MCP server

Milestone 5 is complete: the Node.js stdio MCP server forwards tools through a
loopback WebSocket hub to the active browser. The browser connects automatically,
retries after disconnects, and executes agent edits through shared command history.
The manual resource and session initialization also work without a connected tab.

## Install and run

From the repository root:

```sh
npm --prefix mcp-server ci
npm run mcp:build
npm run mcp:start
```

Configure an MCP client to launch `node` with the absolute path to
`mcp-server/dist/index.js` as its argument. The working directory is arbitrary.
Launch Node directly for MCP stdio; npm's script banners also write to stdout.
The server reserves stdout for JSON-RPC and sends diagnostics to stderr.
One process owns the hub. Set `PIXEL_STUDIO_PORT` to override the default `43110`.
The hub binds only to `127.0.0.1`.

See the root [README](../README.md#local-mcp-server-and-opencode) for OpenCode V2
configuration. The browser MCP badge provides live status, Reconnect, and config
and build-command copy controls in EN/FA. Choose OpenCode V2 in its format selector.
If overriding the server port, set the browser's `pixel-studio-mcp-port`
localStorage value to the same port, then reconnect. One active browser owns RPC;
opening another app tab transfers ownership to that tab.

## Browser RPC contract

Connect to `ws://127.0.0.1:43110`. The newest socket becomes the active browser;
replacing or disconnecting it rejects its pending requests. No requests are replayed.

The server sends:

```json
{"id":"unique-request-id","method":"get_active_context"}
```

Requests with arguments also include `params`. The browser must reply with the
same string ID and one of:

```json
{"id":"unique-request-id","ok":true,"result":{"activeView":"studio"}}
{"id":"unique-request-id","ok":false,"error":"No active project"}
```

Errors may also be JSON objects. Unknown IDs and malformed messages are ignored.
Requests time out after 10 seconds. `WsBridge(0)`, `ready`, `port`, and `close()`
support isolated tests. Shutdown cancels pending requests and terminates sockets.
The stdio process also shuts down on stdin EOF, SIGINT, or SIGTERM.

## Tools and browser handlers

Except for `init_agent_session`, each tool calls the browser method with the same
name. The browser owns project selection, wizard state, rendering, and execution.
Tool results include readable text and structured JSON; scalar/array values are
wrapped as `{ result: ... }` in `structuredContent`. Browser errors become MCP
tool results with `isError: true`.

| Tool / method | Params | Browser result |
| --- | --- | --- |
| `get_project_brief` | none | Active StyleContract, flattened palette ramp legend, Folder -> Asset tree with IDs/names/dimensions/clip names; no pixel buffers |
| `get_active_context` | none | `{ activeView, activeAssetId, activeClipId, activeFrameIndex, activeLayerId, selectionBox }` |
| `get_folder_manifest` | `{ folderId? }` | Compact `id \| name \| WxH \| clips \| summary` entries; no pixels |
| `get_wizard_draft` | none | `{ name, styleContract, hasReferenceImage }`; notes are in `styleContract.promptNotes` |
| `update_wizard_draft` | `{ name?, styleContract? }` | Updated live wizard draft; merge supplied contract fields and redraw preview |
| `inspect_region_ascii` | `{ assetId?, clipId?, frameIndex?, layerId?, roi? }` | Coordinate-ruler ASCII and palette legend |
| `get_reference_draft` | none | `{ available, asciiDraft }` from the volatile browser session |
| `execute_command` | `{ command }` | `{ ok: true, id }`; inspect regions separately for ASCII |
| `lint_asset` | `{ assetId?, clipId?, frameIndex? }` | Structured core linter findings |

For manifests, omitted `folderId` means all assets and `null` means root assets.
For inspection, execution, and linting, resolve omitted targets using the live
browser selection. A region is `{ x, y, w, h }` with integer coordinates and
positive extents; the core clips inspection to canvas bounds.
Wizard `promptNotes` updates belong inside `styleContract`.

`init_agent_session` reads `docs/AGENT_MANUAL.md` and returns
`{ manual, browserConnected, projectBrief }`. It requests `get_project_brief` only
when connected; `projectBrief` is `null` without a project, and `browserError`
explains any failed brief request while retaining manual access.
The same manual is exposed as resource `pixel://manual/workflow`.

## Command discipline

`execute_command` accepts the core envelope: required `id`, `type`, and object
`payload`; optional `actor`, `assetId`, `clipId`, `frameIndex`, `layerId`, and
`timestamp`. The server always overwrites `actor` with `"agent"`.
Payloads contain JSON values, including number arrays for indexed pixel bytes.
The envelope's command names match `src/core/command-bus.ts`; the browser's
Command Bus validates payload semantics and executes through shared history.
Never mutate buffers directly or return full project/pixel snapshots in briefs.
Preserve stable palette allocations and keep uploaded references volatile.

## Verify

```sh
npm run mcp:build
npx vitest run
npm run lint
npm run build
```

The root test runner discovers RPC and tool protocol tests under `src/__tests__`
inside this package. Production compilation excludes test helpers.
