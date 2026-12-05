# quadGEN Documentation Index

This directory holds the reference material that ships with the modular quadGEN build. Use this guide to find the right document quickly.

## Product, Design, and Planning
- `../PRODUCT.md` – users, purpose, product principles, and accessibility baseline.
- `../DESIGN.md` – the current visual system and component guidance.
- `quadgen_roadmap.md` – completed foundations, current priorities, and roadmap entry criteria.

## Product Guides
- `quadgen_user_guide.md` – user-facing overview of the app, including the Quick Start Workflow loop and daily terminology.
- `manual_tests.md` – regression checklist the lab follows when exercising critical UI paths.
- `print_linearization_guide.md` – ground-truth math for LAB and manual L* calibrations in printer space.

## Technical Reference
- `architecture-map.md` – auto-generated mermaid diagram of module clusters and dependencies (`node scripts/docs/export-architecture-map.js`).
- Legacy intent pipeline notes – legacy analysis retained for historical context.
- `print_linearization_guide.md` – full LAB ingestion pipeline, normalization math, and Smart-curve integration.
- `features/` – feature briefs documenting expected behaviour, data flow, and test coverage for:
  - `global-scale.md`, `auto-limit-rolloff.md`, `edit-mode.md`, `revert-controls.md`
  - `contrast-intents.md`, `correction-vs-intent.md`, `apply-intent-to-quad.md`
  - `lab-ingestion.md`, `manual-lstar.md`, `scan-chart.md`, `per-channel-measurements.md`
  - `channel-builder.md`, `smart-curve-engine.md`, `history-manager.md`, `global-correction-loaders.md`

Some feature briefs retain Lab Tech command contracts as dormant implementation
reference; the assistant itself is currently shelved and is not shipped.

## File Format Specs
- `File_Specs/ACV_SPEC_SUMMARY.md`, `CGATS17_SPEC_SUMMARY.md`, `CUBE_LUT_SPEC_SUMMARY.md`, `LAB_TXT_SPEC_SUMMARY.md`, `QTR_QUAD_SPEC_SUMMARY.md` – parsing rules and edge cases for supported import/export formats.
- `File_Specs/Quad-Ink-Descriptor-Spec-En.pdf` – vendor-provided reference for QuadToneRIP ink descriptors.

## Intent Comparative Data
- Comparative reports and formula maps documenting legacy intent workflows versus quadGEN corrections.
- `pops_profiler_formulas/` – raw CSV artifacts backing the comparison study.

## Developer Resources
- `dev/BUILD_INSTRUCTIONS.md`, `dev/QUADGEN_DEVELOPMENT.md` – setup notes for local development and build process.
- `dev/QUADGEN_DATA_TYPES.md` – data contracts; `dev/QUADGEN_AI_INTEGRATION.md` – archived Lab Tech automation contracts.
- `dev/CLOUDFLARE_SETUP.md` – archived setup notes for the disabled Cloudflare Worker route.

## Testing & Tooling
- `playwright_external_runner.md` – how to drive the MCP-adjacent Playwright harness.
- `calibration-targets-untagged-vs-color-space.md` – why targets are untagged, and the Print-Tool settings for printing them (with sources).
- `studio-workflow.md` – what the studio actually uses: printing, plates, charts, and scanning.
- `plans/scan-calibration.md` – corrections from flatbed scans: findings, decisions, charts v1 and v2, plate results, and what is open.

If you add new documentation, update this index so the team can surface it from a single place.
