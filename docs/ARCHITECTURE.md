# Pixel Studio — Technical Architecture

## 1. Core Data Hierarchy
Project -> Virtual Folders -> Assets -> Clips -> Frames -> Layers
- **Folder:** Virtual tree node for organizing assets (`icons/`, `environment/plants/`, `characters/`). Frames are NEVER separate files/folders in the studio.
- **Asset:** Independent entity (`id`, `name`, `folderId`, `width` 8..64, `height` 8..64, `pivot: { x, y }`, `summary: string`, `isAnchor?: boolean`, `clips: Clip[]`).
- **Clip:** Animation sequence (`id`, `name`, `fps`, `loop`, `frames: Frame[]`). Static assets have 1 clip (`default`) with 1 frame.
- **Frame:** Contains ordered `layers: Layer[]`.
- **Layer:** `{ id, name, visible, opacity, locked, pixels: Uint8Array }` where `pixels.length === width * height`. Index `0` is always transparent.

## 2. Style Contract & Palette Ramps
Every project holds a `StyleContract` enforced by both the UI preview and AI agents:
- `perspective`: `"top-down-3/4" | "top-down" | "isometric" | "side-scroller" | "custom"`
- `outlineRule`: `"none" | "black" | "colored-sel-out"`
- `lightDirection`: `"top-left" | "top" | "top-right" | "left" | "right"`
- `shadingStyle`: `"flat" | "cel" | "soft"`
- `baseTileSize`: number (e.g. 16, 32)
- `promptNotes`: freeform text instructions for connected AI agents
- `palette`: Named color ramps (`{ id, name, colors: string[] }[]`) mapped to flat indices `1..255` so agents shade along ramps rather than guessing hex codes.

## 3. Dual-Actor Command Bus (`src/core/command-bus.ts`)
- Command shape: `{ id, type, actor: "human" | "agent", assetId, clipId?, frameIndex?, layerId?, payload }`.
- Pure reducer returning `{ nextState, inverseCommand }` for deterministic Undo/Redo and live UI sync when an MCP agent executes commands.

## 4. Canvas DSL & Pixel Linter (`src/core`)
- **DSL Operations:** `SET_PIXELS`, `DRAW_LINE` (Bresenham), `DRAW_RECT`, `DRAW_CIRCLE` (Midpoint), `FILL_POLYGON`, `FLOOD_FILL`, `AUTO_OUTLINE` (single-color & selective colored outline), `CLONE_FRAME`, `SHIFT_REGION`.
- **Symmetry:** Supports both even-axis (between pixels) and odd-axis (on pixel column) mirroring.
- **Pixel Linter (Zero-Vision QA):** Fast buffer analyzer reporting: `EMPTY_FRAME`, `PIVOT_DRIFT`, `BROKEN_OUTLINE`, `DOUBLES_DETECTED` (2x2 jaggies).

## 5. Volatile Reference Image System
- Reference images uploaded during creation/editing are kept in session memory only (never saved into IndexedDB or `.pxproj`).
- Client-side pre-processor downscales the image to the active asset dimensions and maps pixels to the nearest color in the project's active palette ramps.
- Exposes a semi-transparent overlay for humans and an ASCII palette-mapped draft (`get_reference_draft`) for agents.

## 6. MCP & WebSocket Live Bridge (`mcp-server/`)
- Local Node.js MCP server (`@modelcontextprotocol/sdk` + `ws`) listening on `ws://localhost:43110`.
- Browser studio connects automatically to the local WebSocket bridge and pushes active selection state (`activeAssetId`, `activeClipId`, `activeFrameIndex`, `activeLayerId`, `selectionBox`).
- **Batch Generation Protocol:** Agents call `get_folder_manifest` (returns lightweight `id | size | clips | summary` without pixel data) to avoid duplicates and context overflow.

## 7. Tech Stack & Export
- **Frontend:** Vite, React, TypeScript, Tailwind CSS v4, Zustand + Immer, Lucide React, IndexedDB (`idb`).
- **Renderer:** HTML5 Canvas 2D using `Uint32Array` `ImageData` with `imageSmoothingEnabled = false`.
- **Export (`fflate`):** On-the-fly PNG encoding from `Uint8Array`: Sprite Sheet + `meta.json`, Clip-grouped ZIP (`<asset>/<clip>/<clip>_00.png`), and `.pxproj` JSON archive.
- **Repository:** `https://github.com/Matinmmp/pixel-studio`
