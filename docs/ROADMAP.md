# Pixel Studio — Development Roadmap

## Phase 1 (MVP — LOCKED SCOPE, 4 Prompts)
- **Milestone 1 (Prompt 1): Headless Core Engine**
  - Project data schema (`Folder -> Asset -> Clip -> Frame -> Layer` with `Uint8Array`), `StyleContract`, and Palette Ramps.
  - Pure `Command Bus` with Undo/Redo.
  - Canvas DSL algorithms (`SET_PIXELS`, `DRAW_LINE`, `DRAW_RECT`, `DRAW_CIRCLE`, `FILL_POLYGON`, `FLOOD_FILL`, `AUTO_OUTLINE`, `CLONE_FRAME`, `SHIFT_REGION`), Symmetry support.
  - Pixel Linter (`EMPTY_FRAME`, `PIVOT_DRIFT`, `BROKEN_OUTLINE`, `DOUBLES_DETECTED`).
  - Reference image downscaler & palette-mapper + ASCII ROI serializer with coordinate rulers.
  - Vitest unit test suite for core engine.
- **Milestone 2 (Prompt 2): Persistence, Homepage, Style Wizard & Studio UI**
  - Zustand + Immer store connected to `Command Bus` + IndexedDB auto-save (`idb`).
  - Minimal Dark-Mode English Homepage (`Launch Studio` CTA + GitHub repo link).
  - Hybrid New Project & Style Wizard (Presets + Image palette extraction + Camera/Light/Outline controls + Agent notes + Live deterministic preview canvas before creation).
  - Studio Workspace: Left virtual folder/asset tree, Center Canvas (`Uint32Array`, Zoom/Pan, Grid, Symmetry axis, Pivot marker, Onion Skin, Reference Image overlay), Right panel (Manual tools, Layers, Palette Ramps).
- **Milestone 3 (Prompt 3): Animation Timeline & Export Pipeline**
  - Bottom Timeline panel: Clips manager, Frames strip, FPS control, Play/Pause live preview, Add/Clone/Delete/Reorder frames.
  - On-demand PNG encoder from `Uint8Array`.
  - Export Sprite Sheet (PNG + `meta.json`), Export ZIP grouped by clips (`fflate`), Save/Load `.pxproj`.
- **Milestone 4 (Prompt 4): MCP Bridge, Live Sync & Playwright QA**
  - Node.js MCP Server (`@modelcontextprotocol/sdk` + `ws` on port `43110`).
  - MCP tools: `init_agent_session`, `get_project_brief`, `get_active_context`, `get_folder_manifest`, `inspect_region_ascii`, `get_reference_draft`, `execute_command`, `lint_asset`.
  - Topbar MCP status badge + one-click copy OpenCode MCP config.
  - End-to-end Playwright QA verification, zero console errors, final `README.md`.

## Phase 2 (Future Backlog — DO NOT IMPLEMENT IN PHASE 1)
- Procedural VFX engine (Doom Fire, Simplex Noise, Palette Cycling, Dithered Emission).
- Advanced DSL (`DITHER_FILL` Bayer 2x2/4x4, `AUTO_SHADE`).
- Atlas Overview tab & Golden Anchor side-by-side comparison view.
- Parameterized Seed Templates (`chibi_16x16`, `char_32x32`, etc.) with named region boxes.
