# Project State — Pixel Studio

## Current Phase
Phase 1 — Milestone 2 (Store, i18n, Homepage, Docs Shell & Style Wizard Complete)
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
- [x] Nine focused Vitest suites, each under 150 lines; 203 passing tests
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

## Current Core Files
- `src/core/types.ts`: schema, validation helpers, and indexed JSON serialization/hydration
- `src/core/palette.ts`: palette allocation, live recolor stabilization, and extraction
- `src/core/presets.ts`: 21 contracts and deterministic sample generation
- `src/core/command-bus.ts`: validated mutations, inverse patches, and shared history
- `src/core/dsl.ts`: pure indexed raster operations and compositing
- `src/core/linter.ts`, `src/core/ascii.ts`, `src/core/reference.ts`: agent inspection and reference preprocessing
- `src/store/db.ts`, `src/store/useStudioStore.ts`: IndexedDB project persistence and command/history-backed app store
- `src/i18n/en.ts`, `src/i18n/fa.ts`, `src/i18n/index.ts`: typed bilingual dictionaries, locale persistence, and RTL/font synchronization
- `src/ui/`: Global Header, Home, Docs, Saved Projects, temporary Studio shell, tooltips, and AI connection modal
- `src/ui/wizard/`: two wizard tabs, shared controls, reference extraction, palette/preview panel, and wizard container
- `src/styles/`: small focused dark-theme base, shared components, Homepage, wizard, and Docs/Studio styles
- `src/core/__tests__/core.test.ts`, `palette-presets.test.ts`, `presets.test.ts`: schema, quantization, stable palette allocations, and all 21 presets
- `src/core/__tests__/dsl.test.ts`, `regions.test.ts`, `dsl-linter.test.ts`: exact raster coverage, symmetry, region transforms, compositing, and diagnostics
- `src/core/__tests__/command-bus.test.ts`, `command-validation.test.ts`, `agent-tools.test.ts`: structural/drawing inverses, invalid command isolation, multi-asset recolor history, all 255 ASCII indices, and 128px reference mapping; `fixtures.ts` supplies shared data
- `tsconfig.core.json`: ES2023-only libraries, no ambient browser/Node types; included in the build script
- `vitest.config.ts`: Node test environment scoped to the headless core suites

## Verification
- `npm ls vitest --depth=0`: Vitest 5.1.2 installed and declared in devDependencies
- `npx vitest run`: 9 files, 203 tests passing
- `npm run build`: ES-only core check, application TypeScript check, and production Vite bundle passing
- `npm run lint`: passing
- Playwright: English default `en/ltr`; Persian `fa/rtl` and Vazirmatn verified on Home, Wizard, Docs, and Studio; all 21 presets, 128 option, six help buttons, live color preview, and MCP modal verified with no console errors
- Playwright + IndexedDB: created and reopened a 128×128 project after reload; confirmed three starter folders, `idle` clip, and a 16,384-byte `Uint8Array` layer
- Preset preview buffers explicitly use `Uint8Array` annotations to match raster return types

## Next Milestone
Milestone 3: Studio Canvas & Live Palette Workspace. Implement the virtual folder/asset tree, canvas rendering, editing tools, layer controls, live palette editing, zoom/pan/grid, symmetry, pivot, onion skin, and volatile reference overlay. Keep all mutations on the command bus and continue EN/FA coverage.

## Open Bugs / Notes
- No known Milestone 2 blockers. Animation/export, MCP bridge, and final documentation remain in their scheduled milestones.
