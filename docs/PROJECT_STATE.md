# Project State — Pixel Studio

## Current Phase
Phase 1 — Milestone 3 Complete (3A Studio Workspace + 3B Pixel Canvas, Overlays & Manual Drawing Tools)
Last verified: December 3, 2026.

## Completed
- [x] Vite + React + TypeScript project scaffolded
- [x] React/Vite/TypeScript and Vitest installed; store, persistence, and export dependencies belong to later milestones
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
- [x] Thirteen focused Vitest suites, each under 150 lines; 221 passing tests
- [x] ES-only core type boundary and production TypeScript/Vite build
- [x] Permanent Small Atomic Edits (Anti-Timeout) rule in `AGENTS.md`, mirrored in `CLAUDE.md`
- [x] IndexedDB project persistence with native structured-clone `Uint8Array` buffers and Zustand + Immer command/history store
- [x] Starter project creation with `icons`, `environment`, `characters`, a tile-sized asset, `idle` clip, and blank layer
- [x] Persisted EN/FA language selection, RTL/LTR document direction, and Inter/Vazirmatn typography
- [x] Shared bilingual Global Header, MCP connection information modal, and directional help tooltips
- [x] Dark bilingual Homepage with capability cards and open/delete Saved Projects; bilingual Docs shell
- [x] Two-tab AI Agent/Manual Style Wizard with 21 searchable presets, reference palette extraction, contract controls, stable ramp editing, and deterministic live preview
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

## Current Core Files
- `src/core/types.ts`: schema, validation helpers, and indexed JSON serialization/hydration
- `src/core/palette.ts`: palette allocation, live recolor stabilization, and extraction
- `src/core/presets.ts`: 21 contracts and deterministic sample generation
- `src/core/command-bus.ts`: validated mutations, inverse patches, and shared history
- `src/core/dsl.ts`: pure indexed raster operations and compositing
- `src/core/linter.ts`, `src/core/ascii.ts`, `src/core/reference.ts`: agent inspection and reference preprocessing
- `src/store/db.ts`, `src/store/useStudioStore.ts`: IndexedDB project persistence and command/history-backed app store
- `src/store/studioUiState.ts`, `studioSelection.ts`, `projectPersistence.ts`: volatile UI/reference slice, selection reconciliation, and per-project autosave scheduling
- `src/i18n/en.ts`, `src/i18n/fa.ts`, `src/i18n/index.ts`: typed bilingual dictionaries, locale persistence, and RTL/font synchronization
- `src/ui/`: Global Header, Home, Docs with return-to-Studio navigation, Saved Projects, tooltips, and AI connection modal
- `src/ui/studio/`: StudioWorkspace, TopBar and viewport/reference controls, recursive ProjectTree and asset dialog, ToolsPanel, PaletteRampsPanel, and LayersPanel
- `src/ui/studio/canvas/`: PixelCanvas, canvasRenderer, canvasBuffer, canvasOverlays, canvasGeometry, canvasCommands, and small interaction/navigation/paint hooks
- `src/ui/wizard/`: two wizard tabs, shared controls, reference extraction, palette/preview panel, and wizard container
- `src/styles/`: small focused dark-theme base, shared components, Homepage, wizard, Docs, and Studio layout/panel styles
- `src/core/__tests__/core.test.ts`, `palette-presets.test.ts`, `presets.test.ts`: schema, quantization, stable palette allocations, and all 21 presets
- `src/core/__tests__/dsl.test.ts`, `regions.test.ts`, `dsl-linter.test.ts`: exact raster coverage, symmetry, region transforms, compositing, and diagnostics
- `src/core/__tests__/command-bus.test.ts`, `command-validation.test.ts`, `agent-tools.test.ts`: structural/drawing inverses, invalid command isolation, multi-asset recolor history, all 255 ASCII indices, and 128px reference mapping; `fixtures.ts` supplies shared data
- `tsconfig.core.json`: ES2023-only libraries, no ambient browser/Node types; included in the build script
- `src/store/__tests__/studio.test.ts`: command/history, stable palette, volatile references, indexed saves, and cross-project save isolation
- `src/ui/studio/canvas/__tests__/`: RGBA/opacity/onion/ghost/recolor, fractional viewport geometry, and JSON command/preview/history/sampling regression suites
- `vitest.config.ts`: Node test environment scoped to core, store, and pure canvas helpers

## Verification
- `npm ls vitest --depth=0`: Vitest 5.1.2 installed and declared in devDependencies
- `npx vitest run`: 13 files, 221 tests passing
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
- Every new or edited source/config/documentation file remains below 180 lines; browser verification artifacts stay local in ignored `.playwright-mcp/`

## Next Milestone
Milestone 4: Animation Timeline & Export Pipeline. Add clip/frame controls, FPS/playback, and frame cloning/reordering; implement on-demand PNG/sprite-sheet/ZIP exports and indexed `.pxproj` archives. Keep EN/FA coverage, exact palette indices, and command-backed edits.

## Open Bugs / Notes
- No known Milestone 3 blockers. Animation/export, MCP bridge, and final documentation remain in their scheduled milestones. Canvas zoom is consistently constrained to 2x..48x, including toolbar controls.
