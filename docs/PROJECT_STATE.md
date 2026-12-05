# Project State — Pixel Studio

## Current Phase
**Phase 1 (Milestones 1–5), Patches 1–4B, and Modernization Refactors 1–3 Complete** — including live browser/MCP integration, bilingual docks, live preset previews, and a fully Tailwind v4 interface with one source stylesheet.
Last verified: December 5, 2026.

## Completed
- [x] Vite + React + TypeScript project scaffolded
- [x] React/Vite/TypeScript, Vitest, store, persistence, export, and isolated MCP server dependencies installed
- [x] Governance and architecture documented in `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE.md`, and `docs/ROADMAP.md`
- [x] Git repository initialized and connected to `https://github.com/Matinmmp/pixel-studio.git`
- [x] `beads` (`bd`) initialized
- [x] Validated headless schema with independent 8..128 asset dimensions, 128px tiles, indexed `Uint8Array` layers, and JSON transport helpers
- [x] Stable palette allocations, ramp flattening/reverse lookup, project-wide swatch recolor, and deterministic RGBA quantization
- [x] 21 curated style presets, including monochrome and 128px fantasy RTS, with deterministic indexed 16x16 previews
- [x] Serializable human/agent commands for folders, assets, clips, frames, layers, style, and raster operations
- [x] Immutable raster operations, locked-layer enforcement, exact inverse patches, and bounded shared Undo/Redo
- [x] Raster primitives, even/odd symmetry, selective outline, region shifting, and visible-layer compositing
- [x] Four advisory linter rules, absolute ASCII ROI rulers/legend pages, and nearest-neighbor RGBA reference mapping
- [x] ES-only core type boundary and production TypeScript/Vite build
- [x] Permanent Small Atomic Edits (Anti-Timeout) rule in `AGENTS.md`, mirrored in `CLAUDE.md`
- [x] IndexedDB project persistence with native structured-clone `Uint8Array` buffers and Zustand + Immer command/history store
- [x] Starter project creation with `icons`, `environment`, `characters`, a tile-sized asset, `idle` clip, and blank layer
- [x] Persisted EN/FA language selection, RTL/LTR document direction, Inter typography, and global Vazirmatn font coverage
- [x] Shared bilingual Global Header, MCP connection information modal, and directional help tooltips
- [x] Dark bilingual Homepage with capability cards and open/delete Saved Projects; bilingual Docs shell
- [x] Unified bilingual Style Wizard with 21 searchable presets, optional AI toggle, preserved preset notes, reference palette extraction, contract controls, stable ramp editing, and deterministic live preview
- [x] Bilingual temporary Studio shell with Style Contract summary and global undo/redo keyboard shortcuts
- [x] Tailwind CSS v4 Vite plugin and CSS import configured; loaded Inter, Vazirmatn, and JetBrains Mono fonts
- [x] Full-screen StudioWorkspace with a compact 52px TopBar, mirrored EN/LTR and FA/RTL sidebars, and legible 13–14px controls
- [x] Studio tool, selected palette index, zoom/pan/grid/symmetry/onion/pivot state, reactive undo/redo availability, and valid selections after deletion/history
- [x] Volatile image reference upload, palette mapping and ASCII draft, opacity/visibility controls, and object URL cleanup; references never enter IndexedDB
- [x] Recursive virtual folders, parent selection, independent 8..128 asset dimensions, command-backed deletion/reparenting, and synchronized asset/clip/frame/layer selection
- [x] Eight tool selectors with guarded B/E/G/L/R/C/I/M shortcuts and command-backed Auto Outline respecting style rules and layer locks
- [x] Live in-place swatch editing, stable appended colors and named ramps, active-color preview, and the 255-slot capacity guard
- [x] Top-to-bottom layers with add/select/delete, visibility/lock toggles, and prevention of last-layer deletion
- [x] Interactive PixelCanvas replacing the 3A placeholder, with a bilingual coordinate/size/zoom HUD and gesture hints
- [x] Four store regression tests covering history selection, unchanged indexed pixel bytes, volatile reference persistence, and independent project save debounces
- [x] Disposable Uint32Array/ImageData renderer with checkerboard, live palette resolution, bottom-to-top alpha compositing, and previous-frame onion skin at 25%
- [x] Layer-aware pencil/eraser/shape ghosts, crisp screen-space grid at 6x+, even/odd/Y symmetry axes, pivot marker, and animated dashed selections
- [x] All eight manual tools through serializable commands, interpolated one-command strokes, shape previews, flood fill, visible-layer sampling, and marquee selection
- [x] Physical LTR pixel coordinates in both languages, cursor-centered 2x..48x wheel zoom, middle/Space pan, guarded shortcuts, layer locks, and gesture cancellation
- [x] Volatile reference overlay aligned to asset bounds with opacity/visibility controls and pointer passthrough; DPR-aware viewport buffers
- [x] Collapsible 160px timeline with command-backed multi-clip creation, inline rename, deletion, FPS/loop controls, and bounded fractional pivot editing
- [x] Palette-aware indexed composite canvas thumbnails, physical left-to-right frame sequence in EN/FA, blank/duplicate/delete/reorder actions, and last-clip/frame guards
- [x] Volatile playback state, fractional-time requestAnimationFrame clock, 1..60 FPS, loop/non-loop behavior, previous/next stepping, and guarded Enter shortcut
- [x] Playback pauses on asset/clip/manual-frame changes, drawing, history, and navigation; layer targets remain valid as frames advance
- [x] Stable canvas viewport across animation frames, cancellation of gestures on frame/layer changes, and portalled timeline help above scrollable controls
- [x] Disposable canvas PNG exports at 1x/2x/4x/8x with smoothing disabled, exact transparency, palette alpha, and visible-layer opacity compositing
- [x] Active-clip horizontal and full-asset row sprite sheets with scaled frame rectangles, FPS/loop metadata, original dimensions and fractional pivot
- [x] fflate clip-folder ZIPs with numbered PNGs, root animation_meta.json, Unicode filenames, and safe unique paths
- [x] Versioned formatted .pxproj JSON with compact Base64 only at the file boundary, strict schema/reference/palette validation, and exact native Uint8Array restoration
- [x] Bilingual Studio Export modal with five formats, live canvas previews, scale/help controls, and immediate downloads; project backups disable scale
- [x] Shared Home/Studio .pxproj import saves a fresh project identity, protects existing projects, and opens Studio with reset history/playback
- [x] Isolated ESM NodeNext `mcp-server/` package with SDK/ws/zod, reproducible dependency lock, and root MCP build/start scripts
- [x] Loopback WebSocket hub with correlated typed RPC, actionable disconnected errors, request timeouts, reconnect cancellation, and clean shutdown
- [x] Six project/context/wizard tools and four canvas/reference/QA tools forwarding JSON to the active browser; agent commands always carry `actor: agent`
- [x] CWD-independent agent workflow manual resource and session initialization, including manual access without a connected browser
- [x] Stdio MCP entrypoint with stderr-only diagnostics, EOF/signal cleanup, and documented browser RPC contract for Milestone 5B
- [x] Nine real-socket bridge tests and 28 MCP protocol tests covering schemas, tools, manual, partial wizard edits, actor enforcement, and browser errors
- [x] Reference-counted browser WebSocket lifecycle with worker transport, validated correlated replies, capped retries, configurable bridge URL and port, and cleanup
- [x] Detached lightweight project/context/manifest results, partial wizard updates, absolute ASCII regions, volatile reference drafts, and core linter handlers
- [x] Agent-only command dispatch with active target resolution, immediate live canvas rendering, playback pause, and exact shared undo/redo
- [x] Bilingual MCP connection setup with live status, Reconnect, configurable bridge URL, and ready-to-paste `npx` configs for OpenCode, Claude, Cursor/Windsurf, and generic clients; public npm package with executable entrypoint, bundled manual, setup README, scoped tarball, and EN/FA UI verification
- [x] Live compiled-server Playwright QA for disconnect/reconnect, wizard previews, agent drawing/history, EN/FA, timeline playback, and real export downloads
- [x] Root README replaced with project overview, features, local commands, quality gates, and OpenCode V2 MCP setup; server RPC documentation matches browser results
- [x] Patch 2A: 32px desktop menus with click/hover switching, keyboard navigation, Escape/outside dismissal, EN/FA mirroring and complete File/Edit/View/Window/Help actions
- [x] Persisted `pixel_studio_layout_v1` workspace: dock tabs, panel visibility/focus, moves, pointer/keyboard resizing, validated hydration, default/focus/animation presets and reset
- [x] Awaited IndexedDB Save Now / Ctrl+S with saved/error toast; Ctrl+E and shared export/agent/shortcuts dialogs; 100% zoom and guarded canvas/playback shortcuts
- [x] Uncluttered 44px quick toolbar with project badge, history, viewport/reference actions, export, language and MCP status; inline toolbar help icons removed
- [x] Patch 2B: icon-labeled panel registry, RTL-aware pointer/keyboard splitters, tab close/move controls, native drag-and-drop docking, collapsed-zone drop strips, and canvas auto-expansion
- [x] Patch 3: Redmean/Bayer area quantization, dynamic 16:9 scene resolutions, smart palette-index cache, Scene/Sprite preview, and live dimension badge
- [x] Built 21 master and 21 palette-quantized thumbnail WebPs from local raw preset images; raw source folders are ignored by Git
- [x] Patch 4A: portalled/clamped dock menus and tooltips, unified accessible modals, bilingual delete confirmation, unblocked tool shortcuts, and unclipped timeline frames
- [x] Patch 4B: bilingual ramp labels and bidi-safe bridge URLs, reference clearing, accessible tree/tool names, singular clip labels, readable typography/contrast, true timeline collapse, and zoomable scrollable export previews
- [x] Modernization Refactor 1: React Router v7 routes, lazy Wizard/Studio/Docs chunks, deep-link IndexedDB restore, route-synced MCP context, native localized document metadata, and SPA redirects; see `src/router.tsx`, `src/ui/studio/StudioRoute.tsx`, and `public/_redirects`
- [x] Modernization Refactor 2: Tailwind v4 `@theme` studio tokens and pixelated utility; composable React 19 Button, IconButton, Input, Select, and Badge primitives; targeted bilingual header, home, wizard, and Studio refactors
- [x] Modernization Refactor 2B-1: Tailwind-only primitives, Home/saved projects, Wizard, Docs, Global Header, Help Tooltip, and shared modal flows; removed Home/Wizard/Docs/Agent-only CSS
- [x] Modernization Refactor 2B-2: Tailwind-only Studio shell, menus, docks, panels, canvas HUD, timeline and export; Modernization Refactor 3: React Compiler activation, React 19 action forms and callback-ref cleanup, bilingual validation, and removal of redundant memoization

## Current Core Files
- `src/core/types.ts`: schema, validation helpers, and indexed JSON serialization/hydration
- `src/core/palette.ts`: palette allocation, live recolor stabilization, and extraction
- `src/core/presets.ts`: 21 contracts and deterministic sample generation
- `src/core/presetPreview.ts`: pure perceptual scene quantization, preview resolutions, and preset-to-asset slugs
- `scripts/build-preset-previews.mjs`: sharp/Vite preprocessing from local raw inputs to tracked WebP masters and thumbs
- `src/core/command-bus.ts`: validated mutations, inverse patches, and shared history
- `src/core/dsl.ts`: pure indexed raster operations and compositing
- `src/core/linter.ts`, `src/core/ascii.ts`, `src/core/reference.ts`: agent inspection and reference preprocessing
- `src/store/db.ts`, `src/store/useStudioStore.ts`: IndexedDB project persistence and command/history-backed app store
- `src/store/studioUiState.ts`, `studioSelection.ts`, `projectPersistence.ts`: volatile UI/reference slice, selection reconciliation, and per-project autosave scheduling
- `src/store/studioPlaybackState.ts`: volatile playback, clip/frame selection, and history-free animation advancement
- `src/store/useLayoutStore.ts`, `layoutState.ts`: persisted dock actions, panel types, defaults, size bounds and saved-layout validation
- `src/i18n/en.ts`, `src/i18n/fa.ts`, `src/i18n/index.ts`: typed bilingual dictionaries, locale persistence, RTL/font synchronization, and localized preset ramp names
- `src/ui/`: Global Header, Home, Docs with return-to-Studio navigation, Saved Projects, portalled help, and shared accessible `BaseModal`/delete confirmation
- `src/ui/primitives/`: typed class merger and React 19 Button, IconButton, Input, Select, Badge, and useFormStatus-backed SubmitButton components
- `src/ui/studio/`: StudioWorkspace, TopBar and viewport/reference controls, accessible recursive ProjectTree, single-column ToolsPanel, PaletteRampsPanel, and LayersPanel
- `src/ui/studio/MenuBar.tsx`, `MenuDropdown.tsx`, `studioMenus.ts`, `useStudioActions.ts`, `ShortcutsModal.tsx`: desktop menus, shared modal/navigation actions, immediate saves and shortcuts
- `src/ui/studio/layout/`: panel registry, portalled panel-move menus, tabbed drop-aware dock zones, and RTL-aware resize handles; `useLayoutStore.ts` / `layoutState.ts` persist and validate dock state
- `src/ui/studio/canvas/`: PixelCanvas, callback-ref ResizeObserver, canvasRenderer, canvasBuffer, canvasOverlays, canvasGeometry, canvasCommands, and small interaction/navigation/paint hooks
- `src/ui/studio/timeline/`: collapsible TimelinePanel, clip/transport/pivot controls, vertically unclipped frame strip, bounded numeric fields, and playback clock/timer
- `src/ui/studio/export/`: exportEngine, disposable exportCanvas, exportLayout metadata/paths, exportDownload, ExportModal, and zoomable scrollable ExportPreview
- `src/ui/studio/export/projectArchive.ts`, `archiveShape.ts`: validated Base64 archive boundary and schema-only portable project shape
- `src/ui/components/ProjectImportButton.tsx`: shared Home/Studio file picker, validation, indexed save and navigation
- `src/ui/wizard/`: unified wizard, optional AI panel, shared controls, preset selection, reference extraction, palette/preview panel, and wizard container
- `src/ui/wizard/useScenePreview.ts`, `scenePreviewAssets.ts`: structure-keyed indexed scene buffers and in-memory master RGBA cache
- `public/presets/master/`, `public/presets/thumbs/`: 21 source masters and 21 default-palette pixelated thumbnails
- `src/index.css`: sole source stylesheet (80 lines), containing Tailwind import, semantic theme/shadow/font tokens, base/RTL/scrollbar rules, pixelated utility and subtle keyframes; compact Studio utilities live in `studioVariants.ts` and `timeline/timelineVariants.ts`
- `src/core/__tests__/core.test.ts`, `palette-presets.test.ts`, `presets.test.ts`: schema, quantization, stable palette allocations, and all 21 presets
- `src/core/__tests__/dsl.test.ts`, `regions.test.ts`, `dsl-linter.test.ts`: exact raster coverage, symmetry, region transforms, compositing, and diagnostics
- `src/core/__tests__/command-bus.test.ts`, `command-validation.test.ts`, `agent-tools.test.ts`: structural/drawing inverses, invalid command isolation, multi-asset recolor history, all 255 ASCII indices, and 128px reference mapping; `fixtures.ts` supplies shared data
- `tsconfig.core.json`: ES2023-only libraries, no ambient browser/Node types; included in the build script
- `src/store/__tests__/studio.test.ts`: command/history, stable palette, volatile references, indexed saves, and cross-project save isolation
- `src/store/__tests__/playback.test.ts`, `src/ui/studio/timeline/__tests__/playbackClock.test.ts`: playback boundaries, valid selection, immutable clones/history/persistence, fractional timing, delayed callbacks, and FPS bounds
- `src/ui/studio/canvas/__tests__/`: RGBA/opacity/onion/ghost/recolor, fractional viewport geometry, and JSON command/preview/history/sampling regression suites
- `src/ui/studio/export/__tests__/`: rectangular/128px byte round trips, stable palette slots, malformed archive rejection, sheet coordinates and safe filenames
- `vitest.config.ts`: Node test environment scoped to core, store, canvas/timeline helpers, export/archive logic, and MCP server tests
- `mcp-server/src/wsBridge.ts`: loopback browser socket ownership, request correlation, cancellation, timeout and shutdown
- `mcp-server/src/index.ts`, `server.ts`, `manual.ts`, `package.json`, `scripts/copy-manual.mjs`, `README.md`: stdio lifecycle, bundled/fallback manual, public npm metadata, copy/chmod build, and zero-clone setup
- `mcp-server/src/tools/`, `schemas/`, `__tests__/`: ten tools, core-compatible input envelopes, and manual/socket/protocol tests
- `src/bridge/mcpClient.ts`, `mcpTransport.ts`, `mcpSocket.worker.ts`: singleton browser lifecycle, worker socket transport, live status, reconnect and retry cleanup
- `src/bridge/mcpProtocol.ts`, `mcpHandlers.ts`, `mcpTargets.ts`: validated JSON RPC, detached context/wizard results, and active/explicit target resolution
- `src/bridge/mcpCommands.ts`, `mcpInspection.ts`: agent command-bus dispatch, compact manifests, palette legend, ASCII/reference inspection, and linter results
- `src/bridge/mcpConfig.ts`, `src/ui/components/AgentSetup.tsx`, `BridgeSettings.tsx`, `AgentModal.tsx`: bilingual four-client configuration and bidi-safe bridge controls
- `src/bridge/__tests__/`: 12 lifecycle, worker transport, handler/history, and config tests; `src/App.tsx` mounts the bridge across application views

## Verification
- `npm ls vitest --depth=0`: Vitest 5.1.2 installed; `npx vitest run`: 29 files, 337 tests passing
- `npm run build`: ES-only core check, application TypeScript check, and production Vite bundle passing
- `npm run lint`: passing
- Playwright: English default `en/ltr`; Persian `fa/rtl` and Vazirmatn verified on Home, Wizard, Docs, and Studio; all 21 presets, 128 option, six help buttons, live color preview, and MCP modal verified with no console errors
- Playwright + IndexedDB: created and reopened a 128×128 project after reload; confirmed three starter folders, `idle` clip, and a 16,384-byte `Uint8Array` layer
- Preset preview buffers explicitly use `Uint8Array` annotations to match raster return types
- Milestone 3A Playwright: created folders, nested folders, 128×128 and 128×8 assets; validated dimensions, layer order/visibility/locks, last-layer protection, asset/folder deletion, reparenting, and undo/redo
- Milestone 3A Playwright: edited a swatch across two assets without changing index bytes; appending to the first ramp preserved indices 5..16 and allocated slot 17; a new ramp allocated slots 18..20
- Milestone 3A Playwright: reference file upload generated a 16,384-byte draft and ASCII; opacity/visibility and all viewport toggles worked; asset changes cleared the volatile reference
- Milestone 3A Playwright: reopening IndexedDB data retained colors, ramps, layers, and native Uint8Array buffers; reference and history reset; Auto Outline executed through the command bus
- Milestone 3A Playwright: MCP modal and Docs return navigation verified; FA mirrored sidebars, EN restored LTR; widths 760..1440 had no page overflow and no Studio text below 13px; zero runtime console errors
- Milestone 3B Playwright: pencil interpolation/ghost isolation, one-command Ctrl+Z/Ctrl+Y, line, outlined rect, bounded bucket, circle, eraser, eyedropper, and normalized marquee/click-clear verified
- Milestone 3B Playwright: existing swatch edit recolored canvas to exact RGBA without changing index bytes; reload restored 160 indexed pixels and the edited color from IndexedDB
- Milestone 3B Playwright: FA drawing retained physical left-origin coordinates; all six painting tools respected locks; input shortcut guards, both pan gestures, zoom bounds/anchor, Escape, and pointer cancellation verified
- Milestone 3B Playwright: all symmetry modes, animated marquee, reference bounds/opacity/visibility/passthrough, exact 25% onion RGBA, partial layer opacity, and eraser ghosts revealing lower layers verified
- Milestone 3B Playwright: grid threshold, pivot toggle, independent 128x8 dimensions, DPR 2 backing buffers, and disabled image smoothing verified; zero runtime console errors after clean navigation
- Milestone 4A Playwright: created/renamed `idle`/`walk`, drew on frame 0, cloned to frame 1, edited independently, and confirmed previous-frame onion ghosts and unsmoothed thumbnails
- Milestone 4A Playwright: add/delete/reorder selection, last-frame/clip guards, clip deletion/history, FPS/pivot clamping, fractional pivot, Bottom-Center, stepping, and Enter input guards verified
- Milestone 4A Playwright: 2 FPS produced 500ms frame intervals; looping, non-loop stops/replay, manual-stroke/clip/asset pauses, and playback while collapsed verified
- Milestone 4A Playwright: 60 FPS retained one full-size canvas through 90 animation callbacks with no 1x1 buffers; switching frames cancelled pencil/marquee gestures without committing stale pixels or carrying selections
- Milestone 4A Playwright: EN/LTR and FA/RTL controls, physical LTR frames, six unclipped help tooltips, and 760/1024/1440px layouts verified without page overflow; zero runtime console errors after clean navigation
- Milestone 4A Playwright: independent 128x8 thumbnail dimensions preserved; IndexedDB reload restored the exact project including clips, frame bytes, FPS and pivot as native Uint8Array buffers, with playback/history reset
- Milestone 4B Playwright: all four scales produced exact preview dimensions with smoothing disabled; downloaded 4x PNG decoded to crisp blocks, transparent pixels, 128 alpha, and exact half-opacity red/blue blending
- Milestone 4B Playwright: downloaded active/full sheets preserved uneven clip rows, scaled coordinates, FPS/loop, 64.5px pivot, and transparent unused cells; non-first active clip rendered correctly
- Milestone 4B Playwright: downloaded ZIP contained Hero/idle/idle_00.png, idle_01.png, Hero/walk/walk_00.png and root animation_meta.json; every PNG decoded at 256x16 for 2x
- Milestone 4B Playwright: downloaded .pxproj imported from Home and Studio; all assets, frames, bytes, dimensions and palette slots 1/7/100/255 matched in memory and IndexedDB, including after reload
- Milestone 4B Playwright: backups disabled scale, imports received fresh IDs and reset history/playback; invalid files showed translated errors without changing active/saved projects
- Milestone 4B Playwright: EN/LTR and FA/RTL, centered modal at 760/1024/1440px, directional help, downloads and previews verified; zero runtime console errors after clean navigation
- Milestone 5A: `npm run mcp:build`, full Vitest suite, app build, and lint pass; root test discovery includes the isolated Node server. npm release prep also passes 338 tests, lint/build, unrelated-cwd manual loading, and the package dry run
- Milestone 5A stdio smoke: compiled server launched from an external working directory; initialize, ten-tool discovery, manual, disconnected session, mock-browser agent execution, JSON-only stdout, and clean EOF exit verified
- Milestone 5A RPC: ephemeral ports, out-of-order replies, string/object browser errors, malformed replies, timeouts, disconnects, reconnect replacement, repeat shutdown and port conflicts verified
- Phase 1 — Patch 1 final quality gates: 26 Vitest files / 321 tests, `npm run lint`, `npm run build`, and `npm run mcp:build` pass
- Milestone 5B Playwright: reconnect/config flows, live server-to-browser RPC, wizard previews, Studio creation, exact draw/ASCII/undo/redo, EN/FA direction, playback, PNG/ZIP/.pxproj exports and byte round trips passed; zero console errors
- Temporary UI-hide verification: 338 tests, lint and build pass; EN/FA `/`, `/new`, `/studio/:projectId`, `/docs` and Help-menu body scans found no requested terms. Project creation, canvas paint/undo and ExportModal passed; zero browser console errors/warnings. Temporary QA project removed.
- Patches 2A–3: 329/335 tests, lint/build, EN/FA menus/docks, 21 bilingual previews, 128px scene/sprite updates, and live palette recoloring passed
- Patches 4A–4B and Refactor 1: 337 tests, lint/build, EN/FA menus/navigation/history/context sync/timeline/export and zero-console-error checks passed
- Refactors 2–3: 337 tests, lint/build, EN/FA Home/Wizard/Studio/Docs, accessibility, menus, asset validation, dialogs, canvas and export checks passed

## Next Pass
**Next:** Publish `@matinmmp1381/pixel-studio-mcp` manually after final review. **Final Docs & Screenshots** (`pixel-studio-39n`) remains queued for bilingual user/agent documentation and final EN/FA screenshots. Phase 2 remains outside the current scope.

## Open Bugs / Notes
- No known Phase 1 blockers. The local MCP server owns loopback port 43110; the newest browser tab owns RPC, and disconnected sessions retain manual access. Sprite sheets download PNG and JSON separately; oversized sheets offer a translated error. Canvas zoom is 1x..48x; playback is 1..60 FPS. Browser artifacts remain ignored in `.playwright-mcp/`.

## Temporarily Disabled MCP / AI Agent UI Inventory
- `src/App.tsx`: tagged bridge import and mount hook are commented; application startup no longer connects to the loopback WebSocket.
- `src/ui/components/GlobalHeader.tsx`: tagged state/store/imports, status pill and modal render are commented.
- `src/ui/HomePage.tsx`: tagged Bot import/feature-card entry are commented; card count/layout is now three. EN/FA hero and footnote copy is studio-only; all integration translation keys remain intact.
- `src/ui/wizard/StyleWizard.tsx`: tagged AI toggle/state/import and panel mount are commented. `src/ui/wizard/AgentWizardPanel.tsx` is preserved in a tagged block comment, including prompt-notes UI. `PresetPicker.tsx` tags its custom-note state/import and preset-notes control.
- `src/ui/studio/TopBar.tsx`: tagged status pill/import are commented. `src/ui/studio/studioMenus.ts`: tagged Help setup item is commented (the item is built here, not in `MenuBar.tsx`). `StudioWorkspace.tsx`: tagged modal import/render are commented. `src/ui/DocsPage.tsx` was audited; no integration setup copy remains.
- Preservation check: `src/bridge/`, `mcp-server/`, `src/ui/components/AgentModal.tsx`, `docs/AGENT_MANUAL.md`, MCP store actions, i18n keys and MCP unit tests remain present; bridge/server suites pass Vitest. `AgentModal.tsx` remains intact and had EN/FA Playwright coverage (Refactor 2B-1).
- Re-enable: (1) confirm package publication/readiness; (2) restore each tagged import, state/hook, JSX block and menu item; (3) re-enable the bridge startup and validate connection lifecycle; (4) retain i18n keys and restore intended copy; (5) run Vitest, lint, build and EN/FA Playwright checks before updating this inventory.
