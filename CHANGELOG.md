# Changelog

All notable changes to this project will be documented in this file.

This changelog follows a concise, user-facing format. Engineering details live in CLAUDE.md; assistant behavior and tool semantics live in AGENTS.md.

## [Unreleased]
### Added
- _Nothing yet._

### Changed
- _Nothing yet._

### Fixed
- _Nothing yet._

### Removed
- _Nothing yet._

### Docs
- Help: links to the two video tutorials, Getting started and Going further, in the Help window's header, at the top of the ReadMe and at the top of the Detailed Workflow.

## [6.3.0] — 2026-12-06
### Added
- Scan Chart: Download Inverted Chart saves the chart already inverted, for a digital negative printed on film as it is, so the chart no longer has to be inverted in an image editor.

### Changed
- Scan Chart: a reversed scan (light rings on a dark ground: the film itself, or a print from a film that was not inverted) is refused with that reason and how to fix it, instead of "No chart marks were found".

### Docs
- Help: the Workflow, the ReadMe's Scan Chart entry and the Glossary's Scan chart entry cover the inverted chart and reversed scans.

## [6.2.0] — 2026-12-06
### Added
- Scan Chart: Measure flare with an instrument also reads a step wedge or gray scale scanned beside the print. Click a spot off the chart and type its L*, so an instrument too large for the chart's 6.8 mm patches can still measure flare, and a gray scale's published values can stand in for an instrument.

### Docs
- Help: the log-density toggle is in the Global Correction panel; the Glossary and ReadMe had placed it in Options and the Manual L* window.
- Help: the Workflow's scan steps now cover scanner flare, including measuring it on a step wedge or gray scale beside the print, and the ReadMe's Scan Chart entry mentions it.

## [6.1.0] — 2026-12-05
### Added
- Scan Chart: Measure flare with an instrument (under Advanced). Click 3 to 5 patches you have read with an instrument and type each reading; quadGEN works out the scanner's flare, shows how far each reading is off with it, and offers to use it. It allows for the scanner and the instrument seeing paper white differently, which does not change a correction.

### Changed
- Scan Chart: on wide screens the column beside the scan scrolls on its own, so the scan stays in place while you click patches.
- Channel Builder is labelled **Experimental** and its header button is no longer bright green, and the dialog says a single-ink calibration does not need it.
- Scan Chart no longer reads as photogravure-only: the how-to covers digital negatives (invert the chart, contact-print it, scan the finished print), and plate wording is now general (**Show unevenness**, the summary's **Evenness** row, the Print unevenness glossary entry).
- Measure Chart's tabs have icons (a notepad and pencil for Enter L*, a scanner for Scan Chart), and Enter L* no longer mentions the Wedgie tool.

### Docs
- Glossary: Scanner flare explains how to measure it with an instrument.

## [6.0.0] — 2026-12-05
### Added
- **Scan Chart** (Global Correction → Measure Chart): read a flatbed scan of the quadGEN scan chart instead of measuring patches with an instrument. The scan is shown with every chart mark and sampled patch outlined; point at a patch to see its reading, or show how unevenly the plate printed. Each of the 40 steps is averaged from six copies spread over the chart, with the plate's unevenness fitted out, and a scan that is not the chart, or whose copies disagree, is refused with the reason. Add scans of several prints made with the same .quad and they are combined, each print counted once: the list shows how far each print sits from the others and flags one that is far off or a print scanned twice, and the correction smooths more where the prints disagree. Generate Correction and Save as .txt work as they do for typed L* values. An optional scanner flare setting is remembered in the browser. Download Chart saves the chart to print (an uncompressed RGB TIFF, 3.7 × 6.1 in at 720 dpi), and the tab explains how to print and scan it.

### Changed
- The Global Correction panel's **Enter L* Values** button is now **Measure Chart**, with tabs for typed L* values and scans.

### Fixed
- Dark mode: the chart is dark again, so its axis labels can be read (it had been white since 4.3.5), K and MK curves are drawn light so they show on it, the LAB smoothing, Plot smoothing and Correction gain labels are readable, and dialogs dim the page behind them instead of hiding it.
- Smart point numbers no longer pile on top of each other where points are close together: a number that would cover another goes below its point, and one with no room is left out (its marker stays).
- An empty “Channel change” menu no longer shows under a loaded correction.
- Readings that cannot be read in Measure Chart are refused with the reason, and no longer change the curve or add an Undo step.

### Docs
- Help: the Workflow covers printing and scanning the scan chart; the ReadMe adds scanning and the QuadToneRIP curve-permission problem; the Glossary adds Scan chart, Scanner flare, Plate unevenness and Between prints, and its Auto white/black limit entries now describe what they do (they had said the options were disabled).

## [5.4.0] — 2026-11-30
### Added
- **Print black** (Global Correction panel): choose which measured step becomes 100% black when a step before the last prints darkest, as with open bite in photopolymer gravure. Every channel's curve ends at that step, the readings are rescaled to match, and the loaded quad and readings are kept so any choice can be changed or undone. When an earlier step reads more than 0.25 L* darker than the last one, quadGEN offers it in one click; readings from several prints in one file are averaged first.

### Changed
- The **Density Solver** is unavailable until it is repaired, because it exports flat or wrong curves. Measurements use Simple Scaling, including for anyone who had the Density Solver selected.
- Contrast Intent is not changed while Smart points hold the correction, and a note under the menu says so. Set it before loading the measurement.

### Fixed
- **Undo and Redo** take one click per action and restore every curve and limit exactly: ink limits, channel switches, Global Scale, loading or toggling a correction, Contrast Intent, Apply Intent, Edit Mode, nudges, X,Y edits, drags past the limit, bell shift and width, and Revert. Several had not been recorded, so Undo silently undid the previous action instead.
- **Revert to Measurement** returns the loaded correction at the current limits. It stopped partway with an error and left channels uncorrected.
- Ink limits, Global Scale, switched-off channels and per-channel corrections survive turning the correction off and on, LAB smoothing, density mode and plot smoothing, with or without Print black. A channel switched off could come back on at its full limit.
- Setting an ink limit to 0 and back keeps the channel's curve.
- Loading a correction still returns ink limits to the loaded `.quad`, and now says so.
- **Auto-raise ink limits after import** no longer raises channels to 100% ink. It read the correction's own numbers, which always end at 100%, instead of the channel's curve; a channel is now raised only when its curve peaks above its limit, and only that far.
- A global `.cube` or `.acv` correction is applied once. It had been stored in the curves and applied again on export, and loading one with Edit Mode on ignored the loaded quad. Correction Gain, ink limits and toggling now behave as they do for LAB, and a per-channel correction survives toggling the global one.
- Changing an ink limit, or typing in the Global Scale field, no longer applies a loaded correction a second time. Only the edited channel changes, and no channel is turned into a Smart curve. Below 100% Correction Gain, channels no longer exceed their ink limit.
- Status and error messages are shown again, over the top right of the chart. Errors stay longer and are not pushed out by routine messages.
- The **Filmic (soft shoulder)** intent no longer turns a measurement correction into solid black.
- Changing Contrast Intent rebuilds only the correction. It no longer discards ink-limit changes, Global Scale, Smart edits or per-channel corrections.
- Loading a LAB, CGATS or manual L* measurement while Edit Mode is on now gives the same curve as loading it with Edit Mode off. Before, it could export a badly wrong curve, and channels with inserted, deleted or undone point edits kept the uncorrected curve.
- A **per-channel correction** stays with its channel. Turning Edit Mode on dropped it when no global correction was loaded, and loading a global correction afterwards dropped it while still listing it. A newer per-channel file replaces the first instead of stacking on it, and keeps the channel's ink limit.
- A channel's **Revert** button returns its Smart points to the measurement, at the current limit. It did nothing when no global correction was loaded, or unlocked the correction so that it could be applied twice; it was also disabled after a nudge.
- Turning Edit Mode off and on again no longer applies a global correction a second time, and a per-channel file loaded after Edit Mode keeps the global correction.
- In Edit Mode, changing LAB smoothing or density mode gives the same curve as with Edit Mode off, and changing it back returns the curve. Channels with edited points keep them, and a message names them.
- A `.quad` that cannot be loaded says why, and the same file can be chosen again once it is fixed.
- The ink-limit warning names channels that stay at their limit ("K stays at its ink limit from 49.8% input"). It claimed "≥99% ink", and appeared for bell channels that only touch their limit.
- Partial-range targets whose response has already levelled off at Dmax or paper white are no longer extended as if it were still rising, which put tones up to 4 L* off (too dark for Dmax, too light for paper white). Targets that run from 0 to 100% are unchanged.
- The easing of a sharp end cliff also covers cliffs that rise over the last two or three steps.

### Removed
- _Nothing yet._

### Docs
- _Nothing yet._

## [5.3.1] — 2026-11-30
### Added
- _Nothing yet._

### Changed
- _Nothing yet._

### Fixed
- Toggling Global Linearization off and back on no longer double-applies LAB or manual L* corrections in the default Simple Scaling workflow.
- Loading a new global LAB file to replace an existing one no longer stacks the new correction on top of the previous file's curves.
- Changing the Contrast Intent dropdown with an active LAB/CGATS/manual L* dataset now rebuilds the linearization curves instead of only updating the preview and `.quad` header.
- Measurement spot markers now refresh when switching between perceptual L* and log-density modes, and are now populated for CGATS (`.ti3`) and Manual L* measurements.
- Partial-range measurement targets (e.g., 10%–90%) preserve linear identity instead of distorting boundaries, and early-Dmax plateaus ease smoothly to 100% without a sharp single-step end cliff.
- Loading a per-channel LAB file while a global LAB correction is active no longer double-bakes the global correction or clears other channels' corrected curves.
- LAB and CGATS `getSmoothingControlPoints()` now respond across the full 0–600% smoothing slider range, and `.cube`/`.acv` files with `"lab"` in their filenames are no longer misclassified as LAB measurements.

### Removed
- _Nothing yet._

### Docs
- Updated `docs/print_linearization_guide.md` to document noise-band smoothing and input-domain 1D LUT composition as the default linearization pipeline.

## [5.3.0] — 2026-11-20
### Added
- _Nothing yet._

### Changed
- LAB and manual L* readings are now smoothed by measurement noise instead of an averaging window. Repeated patches are averaged, the reading noise is estimated from the repeats or from neighbouring readings, and the measured response is the straightest curve within 1.5× that noise of every reading. The old window could span 15% of the input range and flattened real shape: across the 41 measurement files in the project, corrections now land within a median 1.2 L* of the readings instead of 3.6 L*, and the curves bend less. The LAB smoothing slider now widens that noise band (up to 4×). The composite density solver keeps the previous smoothing for now.

### Fixed
- LAB and manual L* corrections from targets with patches bunched at the ends (such as 0.2%, 0.6% … 99.4%, 99.8%) no longer produce an ink cliff and a flat top. Smoothing had pulled the end patches away from their readings, so the darkest few percent of input all printed at nearly full ink. Targets with ordinary 21- or 25-patch layouts produce the same corrections as before.
- LAB and manual L* corrections are now applied once. With the default Simple Scaling method, loading a measurement replaced the loaded curves with a pre-scaled copy and then applied the full correction on top, so the readings were applied twice (on a 40-patch gravure target the quarter tones printed 4–6 L* too light; multi-ink inkjet exports change by a median 15% of End). The loaded .quad now stays as loaded.
- Turning on Edit Mode with a measurement correction loaded keeps the corrected curve. Smart key points were taken from the loaded .quad, which does not contain the correction, so the curve jumped (up to 69% of End on a K/C/LK quad); it now moves by about 1% of End or less, including multi-ink quads.

### Removed
- _Nothing yet._

### Docs
- _Nothing yet._

## [5.2.0] — 2026-11-20
### Added
- _Nothing yet._

### Changed
- Global Scale now uses one rollback-safe transaction and one canonical percent/baseline state for the Scale field, history, and compatibility helpers; the unused rollout flags, mirrored state, subscriptions, and diagnostic queue/telemetry layers were removed.

### Fixed
- Edit Mode's add-point cursor circle now sits on the curve instead of about 20 px above it (inserted points were already placed correctly).
- Edit Mode can add, delete, and undo/redo Smart points again when a channel's End sits slightly above its displayed Percent (for example End 19481 = 29.726% shown as 29.7); stored relative values above 100% were wrongly rejected as "outside 0-100 range".
- Auto-raised ink limits now create one canonical percentage/End history pair instead of duplicate Undo steps; a real disabled-to-enabled transition still records its separate enabled-state change.
- Manual L* Apply is now one reversible history action: it replaces any prior global correction from the immutable `.quad` baseline, clears baked controls, and Undo/Redo restore correction data, chart, preview, export, metadata, and smoothing behavior exactly.
- CUBE imports now enforce exact declared 1D counts, atomic finite rows, strict scalar/RGB domains, and red-fastest per-axis 3D normalization while retaining lowercase and headerless 1D compatibility.
- Editable and reference `.quad` imports now share one exact parser: each declared channel requires 256 integer values, extra or malformed content is rejected, and documented headerless 8/10-channel files remain supported.
- Manual L*, Channel Builder, and Intent Help now behave as named modal dialogs: focus stays contained and returns to the opener, Escape and pointer close paths work consistently, validation is announced, and close targets meet the 44 px touch guidance.
- The portable `index.html` now compiles and inlines Tailwind CSS locally, retaining desktop/narrow and light/dark layout when every HTTP(S) request is blocked.
- Invalid global and per-channel correction files are now rejected before history or application state changes, preserving the active correction, curves, baselines, and controls while reporting the validation error.
- `npm run test:history` now discovers and runs the seven retained undo/redo contracts in isolation; stale diagnostic, duplicate support checks, and skipped migration placeholders no longer inflate the gate.
- Density Solver no longer honors obsolete hidden weighting values from browser storage; LAB redistribution always uses the documented normalized path.
- Global Scale remains the latest undoable action after a LAB or Manual correction; unchanged channel-enabled refreshes no longer consume Undo steps.
- The main Help dialog now exposes a screen-reader name, contains keyboard focus, and returns focus to the control that opened it when closed with Escape.
- Density Solver, CUBE/ACV correction, active-range correction, and retained summary paths now use mandatory PCHIP for every smooth interpolation fallback. Legacy Cubic/Catmull labels converge to PCHIP; explicit Linear remains available for technical use.

### Removed
- Lab Tech is shelved: the assistant tab, chat controls, startup runtime, configuration/chat compatibility globals, and public Worker route are disabled. Manual editing, correction, preview, and export workflows are unchanged.
- The dead, unwired Global Correction Help popup and its obsolete sample-button wiring were removed; correction guidance remains in Main Help's Workflow tab.
- The stale root `index.template.html` duplicate was removed; `src/index.template.html` is the sole build template.

### Docs
- Consolidated the former scaling-orchestrator notes into the Global Scale specification and removed retired parity-harness instructions.
- Clarified canonical template ownership and the network-free single-file build contract.

## [5.1.0] — 2026-02-06
### Added
- Auto Endpoint Rolloff (White/Black) controls now visible in Global Corrections panel with localStorage persistence (defaults: White OFF, Black ON)

### Changed
- _Nothing yet._

### Fixed
- LAB corrections now use input-domain remapping (PCHIP composition) instead of gain multiplication, preventing non-monotonic results and flat plateaus on non-linear .quad curves
- Edit Mode now seeds Smart points from the corrected curve when LAB/measurement corrections are active, preventing the plot from snapping back to the uncorrected baseline

### Docs
- _Nothing yet._

## [5.0.2] — 2026-01-24
### Added
- _Nothing yet._

### Changed
- _Nothing yet._

### Fixed
- Smart Curve key point nodes now follow the smoothed curve when adjusting the Plot Smoothing slider in Edit Mode

### Docs
- _Nothing yet._

## [5.0.1] — 2026-01-24
### Added
- _Nothing yet._

### Changed
- _Nothing yet._

### Fixed
- Smart Curve point markers now follow the cursor during drag operations instead of snapping back to the previous curve position

### Docs
- _Nothing yet._

## [5.0.0] — 2026-01-24
### Added
- Channel Builder wizard for creating multi-ink .quad files from L* measurements
  - 4-tab guided workflow: Reference K → Add Channels → Preview → Apply
  - Define reference K channel from measurements or import from current .quad
  - Add secondary channels by entering their density profiles
  - Session state persists across page reloads

### Changed
- _Nothing yet._

### Fixed
- LAB correction now applies at correct input positions for non-linear .quad curves
  - Previously, gain sampling used output ink level instead of input position
  - Spot markers and actual corrections now align for all curve shapes

### Docs
- _Nothing yet._

## [4.3.5] — 2025-01-19
### Added
- Bell curve classifier now reports asymmetry metrics (`asymmetryRatio`, `isLeftSkewed`, `isRightSkewed`) for diagnostic insight into peak shape.
- Bell curve classifier now reports Gaussian fit quality (`gaussianFitQuality`) as R² coefficient measuring how well the curve matches an ideal Gaussian.

### Changed
- Bell apex shift and width scaling now use Gaussian falloff (`exp(-d²/2σ²)`) instead of linear exponential, providing smoother weighting without cusp artifacts at the apex.
- Bell curve resampling now uses PCHIP (monotone cubic Hermite) interpolation instead of linear interpolation, better preserving curve shape during transforms.
- Curve shape classification now uses Savitzky-Golay smoothing by default (configurable), which preserves peak height better than moving average.
- Chart rendering performance improved via static layer caching and RAF batching for update triggers.
- Binary search optimization in interpolation functions reduces lookup complexity from O(n) to O(log n).
- Error handling improvements in LAB redistribution pipeline for more robust correction processing.
- Refactored toggle handlers to use centralized utilities (`syncToggleState`, `initializeToggle`).

### Fixed
- .quad file parser now supports externally-created files that lack the `## QuadToneRIP` header. Channel count is inferred from data (values ÷ 256) and standard channel names are applied for 8-channel (P600/P800) and 10-channel (P700/P900) configurations.
- XSS prevention via HTML escaping in status messages.

### Docs
- Added `docs/features/bell-curve-improvements-plan.md` documenting multi-agent audit results and implementation status.

## [4.3.4] — 2025-10-30
### Added
- _Nothing yet._

### Changed
- LAB smoothing defaults improved for better handling of sparse measurement regions: `K_NEIGHBORS` increased from 2 to 4 (more neighboring points influence smoothing), `SIGMA_CEIL` increased from 0.15 to 0.30 (allows wider Gaussian kernels in sparse regions).
- Plot smoothing and LAB smoothing sliders now support up to 600% (previously capped at 300%) for extreme smoothing cases with noisy data or sparse measurement sets.
- LAB smoothing slider now scales linearly instead of using power curve (exponent changed from 1.35 to 1.0), providing more predictable and monotonic smoothing behavior across the full range.

### Fixed
- LAB smoothing slider no longer produces undulations (ripples that appear and disappear) as you increase the percentage. The combination of linear scaling and raised sigma ceiling prevents differential ceiling saturation across curve regions.

### Docs
- _Nothing yet._

## [4.3.3] — 2025-10-29
### Added
- _Nothing yet._

### Changed
- _Nothing yet._

### Fixed
- Correction gain at 100% now applies full LAB linearization corrections instead of reverting to baseline curves. The zero-smoothing and normalization code paths no longer overwrite LAB-corrected curves with baseline data.

### Docs
- Updated correction gain, LAB ingestion, and global correction loader documentation with architectural details about Simple Scaling correction method and required guards to prevent baseline overwrite.
- Added regression test coverage (`tests/e2e/correction-gain-100-baseline.spec.ts`) validating that 100% gain applies full LAB corrections and that 99% and 100% gain produce identical results.

## [4.3.2] — 2025-10-30
### Added
- _Nothing yet._

### Changed
- _Nothing yet._

### Fixed
- Light blocking overlay reference line now remains fully visible at all zoom levels instead of being cut off when zooming past 100%.
- Light blocking overlay now updates immediately when channel density values change instead of requiring focus loss and mouse hover to refresh.

### Docs
- _Nothing yet._

## [4.3.1] — 2025-10-29
### Added
- _Nothing yet._

### Changed
- _Nothing yet._

### Fixed
- Global Correction tab stays within the right-panel column when activated, preventing the side panel from doubling in width or breaking the layout.

### Docs
- Added a regression checklist item covering the Global Correction tab layout and updated panel-system notes with the new DOM guard.

## [4.3.0] — 2025-10-28
### Added
- Bell-classified channels now surface a "Bell Width" card directly beneath Bell Apex in the Edit Curve panel (Edit Mode ON) with left/right percent inputs, ±2 % nudges (Shift=±5 %), a Reset button, and a link toggle so you can widen or tighten either side of the bell without reseeding Smart curves.

### Changed
- Curve-shape metadata now reports left/right span samples plus `bellWidthScale` state (factors + linked flag) and reuses the distance-weighted Smart-point pipeline so scripts/UI can track width edits alongside apex offsets without losing ordinals.

### Fixed
- Bell Width controls react immediately in either direction: the ± buttons temporarily disable while a curve update runs, the link toggle applies instantly, and manual percent inputs clamp to the 40–250 % range so fresh edits can't "replay" old spinner changes.
- Bell Width Smart curves now factor in the prior width scaling, so the very first nudge in the opposite direction repositions Smart key points immediately instead of continuing in the old direction for a few clicks.
- Bell Width Reset restores the underlying curve samples (not just the Smart points), so the plotted line now snaps back to the baseline bell whenever the card is reset to 100 %.
- Smart-mode Bell Width edits now regenerate the plotted samples, so the blue curve tracks the moved Smart key points instead of leaving the handles floating over an unchanged line until some other refresh kicks in.

### Docs
- Documented the Bell Width Scale workflow (feature spec, manual tests, Help → Glossary/Version History) and noted the shared bell-curve helpers + controller tests covering the new control.

## [4.2.7] — 2025-10-26
### Added
- Bell-classified channels now surface a "Bell Apex" control inside the Edit Curve panel (Edit Mode ON) with nudge buttons and numeric entry so you can shift the detected apex horizontally without redrawing Smart points; the shift reweights samples around the peak and records undo/redo history.

### Changed
- Curve-shape metadata now exposes apex input/output percents plus bell-shift state so scripts and the Help overlay can report the current offset.
- Bell Apex shifts now slide existing Smart key points horizontally (endpoints pinned, gaps preserved) instead of re-simplifying, so key-point ordinals stay consistent after each adjustment.

### Fixed
- _Nothing yet._

### Docs
- Documented the bell-curve apex shift workflow (feature spec, manual tests, Help → ReadMe/Glossary/Version History) and linked the automated Playwright regression that captures the control plus screenshot artifacts.

## [4.2.6] — 2025-10-27
### Added
- Curve shape detector identifies bell vs monotonic channels, exposes the metadata through `window.getChannelShapeMeta()`, and surfaces badges in the channel table for quick highlight audits.

### Changed
- Channel badges now use glyphs (🔔 bell, 📈 monotonic, ➡️ flat) without colored pills so highlight-heavy curves stand out instantly while tooltips carry the context.

### Fixed
- _Nothing yet._

### Docs
- Added a "Curve Shape Detection Badges" regression in `docs/manual_tests.md` plus Glossary/Help updates explaining the new badges, apex readouts, and Playwright coverage.

## [4.2.5] — 2025-10-26
### Added
- _Nothing yet._

### Changed
- _Nothing yet._

### Fixed
- Loading a new global correction (LAB/CGATS/manual) now reshapes baked `.quad` files immediately; stale `bakedGlobal` metadata can no longer keep the chart linear until you drop correction gain below 100%.

### Docs
- Manual regression checklist now includes a "Global Correction Overrides Baked Metadata" test and the investigation lives in `artifacts/linearization_gain_bug.md`.
