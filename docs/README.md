# quadGEN Documentation Index

Every reference document in `docs/`, grouped by purpose. The user-facing documentation is the in-app Help (ReadMe, Glossary, Workflow, Version History, from `src/js/ui/help-content-data.js`), which works offline. These documents are for maintaining quadGEN and for the studio's own calibration. Add any new document to this index.

## Start Here
- [PRODUCT.md](../PRODUCT.md) – users, purpose, product principles, and accessibility baseline.
- [DESIGN.md](../DESIGN.md) – the visual system and component guidance.
- [quadgen_roadmap.md](quadgen_roadmap.md) – completed foundations, current priorities, and roadmap entry criteria.
- [architecture-map.md](architecture-map.md) – generated module dependency map (`node scripts/docs/export-architecture-map.js`).

## The Studio
- [studio-workflow.md](studio-workflow.md) – what the studio prints, measures and scans with: printing, the plate process, charts, scanning. Read before advising on printing or scanning.
- [calibration-targets-untagged-vs-color-space.md](calibration-targets-untagged-vs-color-space.md) – why targets are printed untagged, and the Print-Tool settings for printing them.
- [plans/scan-calibration.md](plans/scan-calibration.md) – corrections from flatbed scans: findings, decisions, charts v1 and v2, plate results, and what is open.

## Guides
- [quadgen_user_guide.md](quadgen_user_guide.md) – longer user guide with the Quick Start Workflow loop.
- [print_linearization_guide.md](print_linearization_guide.md) – the math of LAB and manual L* corrections in printer space.
- [manual_tests.md](manual_tests.md) – manual regression checklist for critical UI paths.

## Features
Briefs on expected behaviour, data flow, and test coverage.

**Measurements and corrections**
- [lab-ingestion.md](features/lab-ingestion.md) – LAB and CGATS ingestion.
- [manual-lstar.md](features/manual-lstar.md) – Manual L* entry.
- [scan-chart.md](features/scan-chart.md) – Scan Chart: corrections from flatbed scans, scanner flare.
- [global-correction-loaders.md](features/global-correction-loaders.md) – global correction file loaders.
- [per-channel-measurements.md](features/per-channel-measurements.md) – per-channel measurement toggle.
- [correction_gain.md](features/correction_gain.md) – Correction Gain slider.
- [correction-vs-intent.md](features/correction-vs-intent.md) – corrections (measurement-driven) versus intents (target tone).
- [auto-limit-rolloff.md](features/auto-limit-rolloff.md) – auto white and black limit rolloff.
- [auto-raise.md](features/auto-raise.md) – raising ink limits on import (advanced).
- [print-black.md](features/print-black.md) – ending the curve at the step that prints darkest.

**Intents**
- [contrast-intents.md](features/contrast-intents.md) – contrast intent presets.
- [apply-intent-to-quad.md](features/apply-intent-to-quad.md) – baking an intent into a loaded `.quad`.

**Editing and curves**
- [edit-mode.md](features/edit-mode.md) – Edit Mode.
- [smart-curve-engine.md](features/smart-curve-engine.md) – Smart curve engine.
- [point_seed_fallback.md](features/point_seed_fallback.md) – Smart key-point seeding guardrails.
- [edited_curve_smooth.md](features/edited_curve_smooth.md) – plot smoothing of edited Smart curves.
- [plot-smoothing-start-protection.md](features/plot-smoothing-start-protection.md) and [plot-smoothing-tail-protection.md](features/plot-smoothing-tail-protection.md) – plot smoothing near the curve ends.
- [global-scale.md](features/global-scale.md) – global scale.
- [drag_past_limit.md](features/drag_past_limit.md) – dragging a point past the ink limit.
- [revert-controls.md](features/revert-controls.md) – Revert.
- [history-manager.md](features/history-manager.md) – history and undo.

**Multi-ink and bell curves**
- [channel-builder.md](features/channel-builder.md) – Channel Builder.
- [bell_curve_shift.md](features/bell_curve_shift.md) – bell curve apex shift.
- [curve_shape_detection.md](features/curve_shape_detection.md) – detecting bell and monotonic curves.
- [bell-curve-improvements-plan.md](features/bell-curve-improvements-plan.md) – bell curve handling audit (January 2026).

**Composite density solver (advanced)**
- [channel-density-solver.md](features/channel-density-solver.md) – the solver specification.
- [channel-density-solver-report.pdf](features/channel-density-solver-report.pdf) – solver report (`scripts/generate_channel_density_report.py`).
- [density_ladder_plan.md](features/density_ladder_plan.md) – density ladder and transitions, kept current with the specification.
- [solver_diagram.md](features/solver_diagram.md) – systems map of the redistribution solver.
- [snapshot_flag.md](features/snapshot_flag.md) – detecting abrupt ink changes.
- [slope_limiter.md](features/slope_limiter.md) – post-pass slope limiter.

**Chart overlays**
- [inkload_display.md](features/inkload_display.md) – total ink load.
- [light_blocking_overlay.md](features/light_blocking_overlay.md) – estimated light blocking of the channel mix.
- [spot_markers.md](features/spot_markers.md) – measurement spot markers.

**Interface**
- [ui/panel-system.md](ui/panel-system.md) – the panel system.

## File Formats
- [QTR_QUAD_SPEC_SUMMARY.md](File_Specs/QTR_QUAD_SPEC_SUMMARY.md) – QuadToneRIP `.quad`.
- [CUBE_LUT_SPEC_SUMMARY.md](File_Specs/CUBE_LUT_SPEC_SUMMARY.md) – `.cube` LUTs.
- [ACV_SPEC_SUMMARY.md](File_Specs/ACV_SPEC_SUMMARY.md) – Photoshop `.acv` curves.
- [LAB_TXT_SPEC_SUMMARY.md](File_Specs/LAB_TXT_SPEC_SUMMARY.md) – LAB `.txt` measurements.
- [CGATS17_SPEC_SUMMARY.md](File_Specs/CGATS17_SPEC_SUMMARY.md) – CGATS.17 measurements.
- [Quad-Ink-Descriptor-Spec-En.pdf](File_Specs/Quad-Ink-Descriptor-Spec-En.pdf) – vendor reference for QuadToneRIP ink descriptors.

## Development
- [dev/BUILD_INSTRUCTIONS.md](dev/BUILD_INSTRUCTIONS.md) – local setup and the build.
- [dev/QUADGEN_DEVELOPMENT.md](dev/QUADGEN_DEVELOPMENT.md) – development notes.
- [dev/QUADGEN_DATA_TYPES.md](dev/QUADGEN_DATA_TYPES.md) – data contracts.
- [.context/README.md](../.context/README.md) – context modules for coding agents; testing rules are in [.context/testing.md](../.context/testing.md).
- [.planning/codebase/](../.planning/codebase/) – codebase analysis from January–July 2026. Some file paths in it are out of date; check against the code.

## Archive
No longer current; kept for history in [archive/](archive/).
- [CLOUDFLARE_SETUP.md](archive/CLOUDFLARE_SETUP.md) and [QUADGEN_AI_INTEGRATION.md](archive/QUADGEN_AI_INTEGRATION.md) – the Lab Tech assistant and its Worker route, shelved July 2026.
- [READ_ONLY_CONTRACT_AUDIT_2026-07-16.md](archive/READ_ONLY_CONTRACT_AUDIT_2026-07-16.md) – July 2026 audit. Its findings were fixed, except two that apply only if the assistant returns; it also records a credential rotation deferred to a later session.
- [complexity-remediation-roadmap.md](archive/complexity-remediation-roadmap.md) – completed July 2026.
- [user_overview.md](archive/user_overview.md) – early summary, superseded by the in-app Help and the user guide.
- [playwright_external_runner.md](archive/playwright_external_runner.md) – an earlier Playwright runner for sandboxed agents; its testing rules are superseded by `.context/testing.md`.
