# Print Black

## Purpose
Let the operator end the curve at the measured step that actually prints darkest. In photopolymer gravure the recess structure can open far enough past Dmax that the wipe removes more ink, so a step before 100% is the real black.

## Operator Workflow
1. Load the `.quad` the wedge was printed with, then its readings (LAB, CGATS or Manual L*).
2. Global Correction panel → **Print black** lists the measured steps near the dark end. It starts at 100%.
3. If an earlier step reads more than 0.25 L* darker than the last one, a note says so and offers a one-click button. Nothing changes until the operator chooses.
4. Choosing a step rebuilds the curves as one undo step. Choosing another step, or 100%, always starts from the loaded quad and readings.

Several prints in one file are averaged per step before the darkest step is found.

## Behavior
- **Quad:** every channel is resampled with PCHIP as `new(x) = old(x × black)`, so the ink mix at the chosen step becomes 100%. Ink limits are never scaled to reach it.
- **Readings:** steps past black are dropped and the rest become `input ÷ black`.
- **Invariant:** the result equals loading a quad cropped at that step together with the rescaled readings. The correction pipeline has no special case for it.
- **Off:** turning the global correction off shows the loaded quad at its current limits and Global Scale; turning it on restores the cropped pair, its per-channel corrections included. Both are one undo step.
- **Reset:** a new measurement, Manual L* entry or `.quad` starts again at 100%.
- **Warning:** Smart edits, ink-limit changes and per-channel corrections would be lost in the rebuild, so the operator is asked first. Smart edits are found by comparing points with the ones Edit Mode seeded (`loadedData._seedKeyPoints`), so an undone edit does not warn. The check must not set `keyPointsMeta.smartTouched` on edits: Edit Mode skips reseeding flagged channels, which would leave a new measurement unapplied.
- **Export:** the notes record `Print black: 99.8% step (L* 22.23)`.
- Disabled without a loaded `.quad`, and while the correction is off.

## Implementation
- `src/js/core/print-black.js`: step choices and suggestion, curve crop, rebased measurement entry. The loaded entry is kept at `entry.printBlack.source`.
- `src/js/ui/print-black-controls.js`: menu, note and button, refreshed from `updateRevertButtonsState()`.
- `src/js/ui/event-handlers.js`: `applyPrintBlack` installs the cropped quad and goes through `applyGlobalCorrectionEntry`, the same path as the file loader. The loaded quad is kept at `loadedData._printBlackSource`; `usePrintBlackSource()` keeps quad and readings paired when the correction is toggled or reverted.

## Testing
- `tests/core/print-black.test.js`
- `tests/e2e/print-black.spec.ts` (compares exports with a hand-cropped quad and rescaled readings)
