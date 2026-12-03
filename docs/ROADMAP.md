# Pixel Studio — Development Roadmap

## Phase 1 (MVP — Locked Scope, Five Milestones)

All assets support independent dimensions **8..128**; tile sizes are **8 | 16 | 32 | 64 | 128**. All application surfaces support **EN** by default (`dir="ltr"`) and **FA** (`dir="rtl"`) with Dark Mode.

### Milestone 1 — Headless Core Engine, 128x128 Support & 21 Presets

- Pure ES-only TypeScript project schema, indexed layers, style contracts, and live palette ramps with stable indices.
- 21 curated game style presets with actionable agent notes and deterministic 16x16 sample sprites.
- Dual-actor serializable command bus, structural operations, immutable execution, bounded exact Undo/Redo, and project-wide live recolor.
- Raster DSL: pixels, Bresenham lines, rectangles, Midpoint circles, scanline polygons, flood fill, selective outline, region shift, compositing, and even/odd symmetry.
- Linter (`EMPTY_FRAME`, `PIVOT_DRIFT`, `BROKEN_OUTLINE`, `DOUBLES_DETECTED`), ASCII ROI rulers, and pure reference RGBA mapping.
- Thorough Vitest coverage including 128x128 buffers and an ES-only core type check.

### Milestone 2 — Store, i18n, Homepage, Docs Shell & Two-Tab Wizard

- Zustand + Immer command integration and IndexedDB auto-save using index buffers.
- Shared EN/FA translations, persistent locale, LTR/RTL layout, accessible labels, and navigation.
- Dark Homepage with Launch Studio and GitHub links, plus bilingual Docs shell.
- Two-tab New Project/Style Wizard: 21 presets and reference/custom palette extraction. Shared camera/light/outline/shading/tile controls, agent notes, and live deterministic preview.

### Milestone 3 — Studio Canvas & Live Palette Workspace

- Virtual folder/asset tree, canvas, manual tools, layer controls, and editable live palette ramps.
- Canvas RGBA resolution from indices, no smoothing, zoom/pan/grid, symmetry axis, pivot, onion skin, and volatile reference overlay.
- Human edits through commands; instant global swatch recolor and stable appended colors. EN/FA coverage throughout.

### Milestone 4 — Animation Timeline & Export Pipeline

- Clips manager, frames strip, FPS, playback, Add/Clone/Delete/Reorder frames.
- On-demand PNG encoding, sprite sheet + `meta.json`, clip-grouped ZIP with `fflate`, and indexed `.pxproj` Save/Load.
- Round-trip verification of bytes, palette indices, and asset sizes through 128x128. Bilingual timeline/export controls.

### Milestone 5 — MCP Server, Live WebSocket Bridge & Playwright QA

- Node MCP server (`@modelcontextprotocol/sdk` + `ws`, port `43110`) and live selection/command synchronization.
- Tools: `init_agent_session`, `get_project_brief`, `get_active_context`, `get_folder_manifest`, `inspect_region_ascii`, `get_reference_draft`, `execute_command`, `lint_asset`.
- MCP status badge and copyable OpenCode config.
- End-to-end EN/FA and LTR/RTL Playwright QA, global recolor/animation/export/agent workflows, and zero console errors.

### Final Pass — Docs + Screenshots

- Complete bilingual user/agent documentation and README, covering presets, palette indices, commands, workflows, setup, and exports.
- Capture final EN/FA screenshots of Homepage, Wizard, Docs, and Studio after Milestone 5 verification.

## Phase 2 (Future Backlog — Do Not Implement in Phase 1)

- Procedural VFX (Doom Fire, Simplex Noise, Palette Cycling, Dithered Emission).
- Advanced DSL (`DITHER_FILL` Bayer 2x2/4x4, `AUTO_SHADE`).
- Atlas Overview and Golden Anchor comparison.
- Parameterized seed templates with named region boxes.
