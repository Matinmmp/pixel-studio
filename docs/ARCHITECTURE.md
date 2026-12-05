# Pixel Studio — Technical Architecture

## 1. Pure Core and Data Hierarchy

`src/core` is pure TypeScript using ES libraries only: no React, DOM, Canvas, browser globals, network, clock, or random ID generation. The same engine runs in the UI and a Node MCP process. All UI and agent mutations pass through serializable commands.

Project -> Folders / Assets -> Clips -> Frames -> Layers.

- Project: `id`, `name`, `createdAt`, `updatedAt`, `styleContract`, `folders`, `assets`.
- Folder: `id`, `name`, `parentId: string | null`; virtual organization, never individual frame files.
- Asset: `id`, `name`, `folderId`, independent integer `width` and `height` in **8..128**, `pivot: { x, y }`, `summary`, optional `isAnchor`, `clips`.
- Clip: `id`, `name`, positive `fps`, `loop`, `frames`; static assets start with a default clip and one frame.
- Frame: `id`, ordered `layers` (bottom to top).
- Layer: `id`, `name`, `visible`, `opacity` in `0..1`, `locked`, `pixels: Uint8Array` of exactly `width * height` bytes. Index `0` is transparent, `1..255` references the project palette.
- JSON commands serialize pixel bytes to number arrays; portable `.pxproj` files use compact Base64 pixel strings. Both hydrate native `Uint8Array` buffers. Never store PNG/WebP/Base64 in project state or IndexedDB.

## 2. Live Style Contract and Palette

Every project owns a `StyleContract`:

- `perspective`: `top-down-3/4 | top-down | isometric | side-scroller | custom`.
- `outlineRule`: `none | black | colored-sel-out`.
- `lightDirection`: `top-left | top | top-right | left | right`.
- `shadingStyle`: `flat | cel | soft`.
- `baseTileSize`: **8 | 16 | 32 | 64 | 128**.
- `promptNotes`: actionable silhouette, contrast, shading, and pixel-density rules for agents.
- `ramps`: `{ id, name, colors: string[], indices?: number[] }[]`, ordered dark to light. Optional indices are serializable allocation metadata maintained by the command bus.

Flatten ramps into a 256-slot hex/RGBA table with slot `0` transparent and reverse lookup to each ramp's darkest index. Initially allocate colors in ramp order. On contract updates retain existing assignments; appended colors use free slots even when appended to an earlier ramp. Existing ramp IDs, swatch positions, and allocations cannot be removed/reordered by a live update. In-place hex edits recolor every reference across the project without changing a single pixel byte. Maximum 255 occupied slots.

Pure RGBA quantization extracts at most 255 colors, groups them by hue/chroma, and sorts each ramp by luminance. References remain volatile and never enter persisted project state. There are 21 curated presets, including monochrome and 128px RTS styles, with deterministic contract-driven 16x16 character/ground previews.

## 3. Dual-Actor Command Bus

Commands carry `id`, `type`, `actor: human | agent`, optional asset/clip/frame/layer targets, JSON `payload`, and an optional caller-supplied `timestamp`. Core execution never reads a clock; without a timestamp `updatedAt` stays unchanged.

`executeCommand(project, command)` validates and returns `{ nextState, inverseCommand }` without mutating inputs. Structural commands manage folders, assets, clips, frames, layers, and style. Raster commands invoke the DSL. Drawing into locked layers is rejected. Folder deletion reparents direct child folders and assets to the deleted folder's parent. Assets always retain at least one clip, frame, and layer. Inverses use JSON patches, including byte arrays for exact layer restoration, asset positions for structural restoration, and the prior timestamp. A bounded `HistoryManager` supports both actors, undo/redo, branch invalidation, and history eviction.

## 4. Raster DSL and Agent Tools

Buffer helpers accept integer dimensions `1..128` (assets enforce `8..128`). Operations are clipped to bounds and return new buffers without mutating their input. The command bus preserves all prior project states.

- Batch pixels, exact Bresenham lines, outlined/filled rectangles, Midpoint circles, scanline polygons, iterative four-way flood fill.
- Even symmetry mirrors around the gap between central pixels; odd symmetry uses the central pixel column/row (the right/lower central pixel for an even extent). `x` reflects x coordinates, `y` reflects y, `both` reflects both.
- Snapshot-based 1px external four-neighbor outline, using a black index or the adjacent ramp's darkest index.
- Region shift clears the source and moves a snapshot; wrap is within the selected region. Clipped moves discard pixels outside the canvas.
- Indexed compositing traverses visible layers bottom to top, skipping transparent indices and zero-opacity layers. Positive opacity is retained in metadata; partial alpha blending belongs to the RGBA renderer since an index buffer cannot encode blended colors.
- Linter: empty frames, pivot alignment drift across animation frames, missing outline coverage, and 2x2 L-shaped doubles.
- ASCII ROI has absolute X/Y rulers, one-character tokens, and a legend when indices exceed the 61 directly representable colors. Reference preprocessing uses nearest-neighbor sampling and nearest RGBA palette distance.

## 5. Bilingual Application and Persistence

All application surfaces — Homepage, Two-Tab Wizard, Docs, Studio — support **EN** (default, `dir="ltr"`) and **FA** (`dir="rtl"`). Translate navigation, forms, validation, help, and accessible labels; persist locale. Canvas coordinates and pixel algorithms remain direction-independent. Use Dark Mode throughout.

Zustand + Immer connects commands to selection and project state. IndexedDB (`idb`) stores index buffers and contracts. The two wizard tabs are curated presets and reference/custom palette extraction, with shared contract controls and a live deterministic preview. The Docs shell ships in Milestone 2; complete bilingual documentation and screenshots follow Milestone 5.

## 6. Studio, Animation, and Export

React/Vite/TypeScript/Tailwind/Lucide provide the workspace. Canvas 2D resolves the active palette on every redraw using RGBA `ImageData` and disables image smoothing. The workspace includes folder/assets, tools, layers, editable ramps, zoom/pan/grid/symmetry/pivot, onion skin, and volatile references.

The timeline manages clips, frames, FPS, playback, cloning, and reordering. Export uses disposable canvases with smoothing disabled at 1x/2x/4x/8x, including layer opacity and palette alpha. PNG encoding happens only on download; live export previews remain canvases. Active clips pack horizontally; full assets pack clips as rows, leaving unused cells transparent. `animation_meta.json` records scaled PNG rectangles, original dimensions/pivot, FPS and loop settings.

`fflate` bundles clip-grouped PNGs (`<asset>/<clip>/<clip>_00.png`) and root metadata into ZIPs. Filenames preserve Unicode and avoid unsafe paths/collisions. Versioned `.pxproj` JSON archives use Base64 only at the file boundary; validated imports restore native index buffers and retain palette allocations. Home/Studio imports receive fresh project identities, save directly through IndexedDB, and open with reset history/playback.

## 7. MCP and Live Bridge

Milestone 5 adds a local Node MCP server (`@modelcontextprotocol/sdk`, `ws`) on `ws://localhost:43110`. Both actors execute the same core commands. The browser publishes active asset/clip/frame/layer and ROI selection. Lightweight manifests (`id | size | clips | summary`) avoid pixel/context overload. Tools expose project brief, context, manifests, ASCII inspection, reference drafts, execution, and linting. Studio includes bridge status and copyable OpenCode configuration.

## 8. Delivery and Verification

Phase 1 has exactly five milestones: (1) Headless Core, (2) Store/i18n/Homepage/Docs Shell/Two-Tab Wizard, (3) Studio Canvas & Live Palette Workspace, (4) Animation Timeline & Export Pipeline, (5) MCP Server/Live WebSocket Bridge/Playwright QA; then a final Docs + Screenshots pass. See `docs/ROADMAP.md` for scope.

Run Vitest and the production TypeScript/Vite build. A dedicated ES-only TypeScript configuration enforces the headless boundary. Verify UI milestones with Playwright and zero console errors. Track atomic work in Beads and update `docs/PROJECT_STATE.md` at milestone completion.

Repository: https://github.com/Matinmmp/pixel-studio

## 9. Modern Frontend Architecture (React 19, Compiler, Router v7 & Tailwind v4)

React 19 uses `@vitejs/plugin-react` v6 with `react({ compiler: true })` in `vite.config.ts`, the OXC React transform (`oxc-transform-react`), and `babel-plugin-react-compiler`. UI code relies on compiler memoization rather than manual `useMemo`, `useCallback`, or `memo`.

React 19 form Actions and `useActionState` handle validated `FormData` submissions, while `useFormStatus` owns submit pending feedback. Callback-ref cleanup keeps canvas observers and modal focus/listener lifetimes attached to their DOM nodes.

React Router v7 owns route transitions. Tailwind v4 is the sole styling system, with studio design tokens declared through `@theme` in `src/index.css`. Locale remains a `useSyncExternalStore` subscription, so no context or `use()` wrapper is needed. `useOptimistic` and TanStack Query are intentionally omitted: there is no remote mutation latency or backend cache in this local IndexedDB + Zustand application.
