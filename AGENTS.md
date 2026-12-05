# AGENTS.md — Pixel Studio Governance

## Mandatory Session Startup
1. Read `AGENTS.md`, `docs/PROJECT_STATE.md`, and `docs/ARCHITECTURE.md` first. Do NOT scan the entire repository.
2. Use `codebase-memory` MCP for symbol/file lookups instead of blind directory traversal.
3. Track atomic tasks using `beads` (`bd` CLI). Mark tasks in-progress before coding and closed after verification.

## Hard Architectural Rules (Never Violate)
- **DO NOT DELETE Temporarily Disabled MCP/Agent Code:** All blocks tagged `// [TEMP-DISABLED:MCP-UI] DO NOT DELETE`, plus `mcp-server/`, `src/bridge/`, `src/ui/components/AgentModal.tsx`, `docs/AGENT_MANUAL.md`, and unused MCP i18n keys are intentionally retained for future re-enablement. Never remove them during refactors or dead-code cleanups.
- **Small Atomic Edits (Anti-Timeout):** Never write or patch more than ~180 lines in a single tool call. Split large dictionaries, UI pages, and panels into small focused files.
- **Headless Core:** `src/core` must have ZERO imports from React, DOM, or browser APIs.
- **Single Mutation Path:** Neither UI buttons nor MCP tools may mutate pixel buffers directly. Every change must pass through `src/core/command-bus.ts` as a serializable JSON Command.
- **No Image Storage:** Pixel art frames MUST be stored strictly as `Uint8Array` palette indices (`0` = transparent, `1..255` = palette index). Never store PNG/WebP/Base64 images in state or IndexedDB. Render to PNG ONLY at export time.
- **Dimensions:** Asset width and height are independent integers in `8..128`; tile sizes are `8 | 16 | 32 | 64 | 128`.
- **Live Palette:** Preserve allocated `1..255` indices when editing swatches or appending ramps/colors. Palette changes recolor project-wide references without rewriting pixel buffers.
- **UI Language & Theme:** The entire application (Homepage, Wizard, Docs, Studio) supports **EN** by default (`dir="ltr"`) and **FA** (`dir="rtl"`), in **Dark Mode** with a professional game-dev studio aesthetic. Keep canvas coordinates independent of document direction.
- **Scope Lock:** Implement ONLY Phase 1 features defined in `docs/ROADMAP.md`. Do not build Phase 2 features prematurely.
- **Phase 1 Sequence:** (1) Headless Core; (2) Store/i18n/Homepage/Docs Shell/Two-Tab Wizard; (3) Studio Canvas & Live Palette Workspace; (4) Animation Timeline & Export Pipeline; (5) MCP Server/Live WebSocket Bridge/Playwright QA; then final Docs + Screenshots.

## Verification & Git Protocol
- Run `npm run build` (and `npx vitest run` for core logic) before finishing any task.
- Use `playwright` MCP to verify UI rendering and zero console errors at UI milestones.
- At the end of every completed milestone:
  1. Update `docs/PROJECT_STATE.md` with completed items, current files, and next steps.
  2. Run `git add .`, `git commit -m "<type>: <clear message>"`, and `git push -u origin main`.

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:46cd31e7 -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.

## Agent Context Profiles

The managed Beads block is task-tracking guidance, not permission to override repository, user, or orchestrator instructions.

- **Conservative (default)**: Use `bd` for task tracking. Do not run git commits, git pushes, or Dolt remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands.
- **Minimal**: Keep tool instruction files as pointers to `bd prime`; use the same conservative git policy unless active instructions say otherwise.
- **Team-maintainer**: Only when the repository explicitly opts in, agents may close beads, run quality gates, commit, and push as part of session close. A current "do not commit" or "do not push" instruction still wins.

## Session Completion

This protocol applies when ending a Beads implementation workflow. It is subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** - Create beads for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **Handle git/sync by active profile**:
   ```bash
   # Conservative/minimal/default: report status and proposed commands; wait for approval.
   git status

   # Team-maintainer opt-in only, unless current instructions forbid it:
   git pull --rebase
   bd dolt push
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->

<!-- BEGIN BEADS CODEX SETUP: generated by bd setup codex -->
## Beads Issue Tracker

Use Beads (`bd`) for durable task tracking in repositories that include it. Use the `beads` skill at `.agents/skills/beads/SKILL.md` (project install) or `~/.agents/skills/beads/SKILL.md` (global install) for Beads workflow guidance, then use the `bd` CLI for issue operations.

### Quick Reference

```bash
bd ready                # Find available work
bd show <id>            # View issue details
bd update <id> --claim  # Claim work
bd close <id>           # Complete work
bd prime                # Refresh Beads context
```

### Rules

- Use `bd` for all task tracking; do not create markdown TODO lists.
- Run `bd prime` when Beads context is missing or stale. Codex 0.129.0+ can load Beads context automatically through native hooks; use `/hooks` to inspect or toggle them.
- Keep persistent project memory in Beads via `bd remember`; do not create ad hoc memory files.

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.
<!-- END BEADS CODEX SETUP -->
