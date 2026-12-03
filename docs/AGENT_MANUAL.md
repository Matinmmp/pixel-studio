# Pixel Studio — AI Agent Workflow Manual (MCP Resource)

1. **Session Start:** Call `init_agent_session` and `get_project_brief` to load the active `StyleContract`, Palette Ramps, and project tree. Never guess hex colors; use ONLY palette ramp indices (`1..255`, `0` = transparent).
2. **Edit Existing Selection:** Call `get_active_context` to identify the exact Asset, Clip, Frame, Layer, or Selection Box the user is currently viewing.
3. **Batch Creation:** Before creating multiple assets in a folder, call `get_folder_manifest` to read existing asset summaries without loading pixel data. Plan distinct silhouettes/ramps, then build assets one by one and update each asset's `summary` field upon completion.
4. **Drawing Discipline:**
   - Separate anatomy/parts onto semantic layers (`body`, `clothes`, `weapon`, `fx`).
   - Use Canvas DSL primitives (`FILL_POLYGON`, `DRAW_LINE`, `AUTO_OUTLINE`, etc.) over single-pixel plotting.
   - For canvases larger than 16x16, inspect and edit via cropped ROI regions (`inspect_region_ascii`) rather than full-canvas dumps.
   - For animations, build Frame 0 first, then use `CLONE_FRAME` + `SHIFT_REGION` + minor edits.
5. **Reference Images:** If the user uploaded a reference image, call `get_reference_draft` to inspect the palette-mapped proportions before redrawing cleanly per the `StyleContract`.
6. **QA Gate:** Always run `lint_asset` after drawing and resolve `BROKEN_OUTLINE`, `PIVOT_DRIFT`, `DOUBLES_DETECTED`, and `EMPTY_FRAME` before finishing.
