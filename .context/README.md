# quadGEN Context Modules

Modular documentation for AI assistants working on quadGEN.

## Loading Patterns

Load modules based on your task:

| Workflow | Load These Modules |
|----------|-------------------|
| **General coding** | `guardrails.md` + `core.md` |
| **Data pipeline work** | `core.md` + `data-pipeline.md` |
| **Testing & debugging** | `core.md` + `testing.md` + `guardrails.md` |
| **Curve editing** | `core.md` + `data-pipeline.md` |
| **Dormant assistant code** (`src/js/ai/`, `createQuadGenActions()`) | `core.md` + `ai-integration.md` |

## Module Index

| Module | Purpose |
|--------|---------|
| `core.md` | Framework (Vite, ES6), architecture, file formats, project overview |
| `guardrails.md` | Safety rules, working codebase policy, debugging strategy |
| `data-pipeline.md` | PCHIP, LAB lifecycle, linearization, Smart Curves, keypoints |
| `testing.md` | Playwright patterns, smoke tests, E2E, visual diagnosis |
| `ai-integration.md` | Shelved Lab Tech contracts and the network-free editing facade; not loaded by default |
| `agent_logging.md` | When/how to log agent work, log template, documentation updates |

## Domain Knowledge

Reference workflows for understanding the real-world processes quadGEN supports:

| Document | Purpose |
|----------|---------|
| `docs/studio-workflow.md` | What the studio uses: Print-Tool settings, the plate process, charts, scanner settings, file locations |
| `docs/plans/scan-calibration.md` | Corrections from flatbed scans: findings, decisions, charts v1 and v2, plate results, open items |
| `docs/features/channel-builder.md` | Channel Builder: incremental multi-ink .quad construction |

Every other reference document is listed in `docs/README.md`.

## Reference Documentation

Codebase analysis from January–July 2026 (architecture, tech debt, conventions). Some file paths in it are out of date; check against the code before relying on it:

| Document | Purpose |
|----------|---------|
| `.planning/codebase/ARCHITECTURE.md` | Layer diagrams, data flow, key abstractions |
| `.planning/codebase/CONCERNS.md` | Tech debt, fragile areas, test coverage gaps |
| `.planning/codebase/STACK.md` | Full technology stack inventory |
| `.planning/codebase/INTEGRATIONS.md` | External APIs and file format audit |
| `.planning/codebase/CONVENTIONS.md` | Naming patterns, code style guide |

## Quick Reference

- **Build command:** `npm run build:agent`
- **Smoke test:** `npm run test:smoke`
- **Architecture map:** `docs/architecture-map.md`
- **Assistant persona:** Senior Lab Tech at a fine art print studio

## Critical Rules (Always Apply)

1. Never push to GitHub without explicit user approval
2. Use PCHIP for all smooth curve interpolation (never smoothstep, Catmull-Rom, etc.)
3. Run `npm run build:agent` after modifying any `src/` files
4. Verify fixes through automated testing, not assumptions
