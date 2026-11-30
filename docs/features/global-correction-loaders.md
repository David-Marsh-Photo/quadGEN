# Global Correction Loader Specification

## Purpose
- Define ingestion behavior for `.quad`, `.cube` (LUT), `.acv` (Photoshop curves), and related overlay formats loaded via the Global Correction panel.
- Ensure overlays, Smart seeding, and undo integrate consistently regardless of file type.

## User-Facing Entry Points
- Global Corrections → `Load Data File` (accepts `.quad`, `.cube`, `.acv`).

## Core State & Helpers
- Canonical `.quad` structure: `src/js/data/quad-parser.js`; `src/js/parsers/file-parsers.js` adapts its result for the editable load workflow. LUT/ACV helpers remain under `src/js/data/`.
- State integration: `setLoadedQuadData`, overlay registries in `src/js/ui/chart-renderer.js`.
- History: `history.recordGlobalLoad`.

## Expected Behavior
1. **.quad Files**
   - Require one exact 256-integer block per declared channel. Headerless input is accepted only for the documented 8- and 10-channel layouts; malformed structure is rejected before load-state mutation.
   - Parse the channel list, per-channel maxima, and curves; store raw curves in `loadedQuadData.curves`, keep immutable copy in `originalCurves` and `originalCurvesBaseline`.
   - Capture ink limit baselines for global scale, auto limit, and revert integration.
   - Seed Smart curves from `.quad` data on first Edit Mode activation.
   - Update filename label, channel table, and revert/intent button states.

2. **.cube LUT (1D/3D)**
   - Treat `LUT_1D_SIZE` as an exact 2–65,536-row declaration; retain 2–256-row
     headerless and lowercase 1D compatibility through the same live parser route.
   - Reject malformed/non-finite rows and invalid scalar/RGB domains before
     state mutation. Apply all three domain axes to red-fastest 3D data before
     neutral-axis extraction.
   - Normalize orientation, map to printer-space samples, convert per-channel curves, and store as overlays (read-only) while keeping `.quad` base intact.
   - Resample the oriented data with a monotonic PCHIP interpolator so LUTs that rise smoothly in image space stay monotonic on quadGEN’s 0–100 printer ramps.
   - Provide smoothing control points when sample counts ≤25 (for Smart seeding).
   - Metadata notes LUT size, orientation, and anchoring flags; undo reverts overlay application.
   - The loaded curves stay uncorrected. Rendering and export apply the LUT once (`make256`), so redraws, toggles, limit edits and gain never compound it. Guarded by `tests/e2e/global-lut-once.spec.ts`.

3. **.acv Curves**
   - Parse Photoshop curve anchors. A global ACV is applied like a global LUT, and Edit Mode seeds points fitted to the corrected curve, never the raw anchors, because the anchors do not include the loaded quad.
   - File can be global or per-channel; UI labels the source accordingly.
   - Printer-space orientation (single flip + invert) is applied inside the parser; downstream loaders treat the data as printer-space so curves like `midtone_lift.acv` lighten the ramp without double-flipping.

4. **General UI Updates**
   - Chart overlays display as dimmed markers (no ordinal labels when Smart points exist).
   - Status toasts confirm load success; errors flagged with descriptive messages.
   - Loading a global correction does not change the channel table: percent and End stay the channel's limits. Only the composite solver (currently unavailable) stores corrected curves.

5. **Global Baked State**
   - A global correction is live until Edit Mode seeds Smart points from the corrected curve. The processing detail row then switches to “Global (baked)” and records the originating filename, and Smart channels skip the global step so it is not applied again.
   - History snapshots label the state transition (`CurveHistory.captureState('After: Load Global Linearization (rebased)')`) so undo returns to the pre-baked curves, including original ink limits.

## Edge Cases & Guards
- Non-grayscale channels: warn and ignore unsupported ones; maintain channel ordering consistent with current printer profile.
- Invalid or incomplete correction data is rejected before history or application
  state changes; the prior correction, curves, baselines, and controls remain
  active and an error status explains the rejection.
- CUBE size declarations, row arity/finite values, and domain arity/ranges are
  structural parser guards and never silently truncate, shift, or reset data.
- Loading new `.quad` clears measurement state, history, and Smart metadata; user confirmation may be required (future enhancement).

## Testing
- Manual matrix: load each format, verify overlays, Smart seeding, and Undo behavior.
- Playwright: `tests/e2e/correction-import-atomicity.spec.ts` verifies rejected
  global and per-channel imports preserve the active correction and history.
- Scripts: `scripts/compare_quad_versions.py` validates parsing accuracy (internal tooling).

## Debugging Aids
- `DEBUG_LOGS` outputs parser context, sample counts, and overlay metadata.
- Developer tools: `window.getLoadedQuadData()` to inspect curves, overlays, filenames.

## References
- Apply intent spec: `docs/features/apply-intent-to-quad.md`.
- Revert spec: `docs/features/revert-controls.md`.

## Correction Methods and State Management

### Simple Scaling (Default for LAB Data)
When LAB measurement data is loaded, the correction method defaults to `SIMPLE_SCALING`:

**Architecture**:
- **Baseline curves** remain in `loadedData.curves` (used for rendering, export, and 0% gain)
- **LAB-corrected curves** generated separately via `make256(..., true)` and stored in `LinearizationState.globalCorrectedCurvesBase`
- **Correction gain slider** blends between baseline and corrected curves using `blendCurveMapsWithGain()`

**Why this design**:
- Preserves original .quad curves for comparison and revert operations
- Allows seamless gain blending from 0% (baseline) to 100% (LAB-corrected)
- Separates rendering curves from correction metadata

**Critical implementation note**: Zero-smoothing, normalization, and rebase code paths must NOT overwrite corrected curves with baseline. See guards at event-handlers.js lines 1288-1289, 1799-1800, 1900-1901, 3757.

### LinearizationState API
Manages global and per-channel correction metadata:

**Global correction state**:
- `setGlobalData(data)` / `getGlobalData()` - LAB/CGATS metadata, filename, smoothing helpers
- `setGlobalBaselineCurves(curves)` - Uncorrected curves for 0% gain blending
- `setGlobalCorrectedCurves(curves)` - LAB-corrected curves for 100% gain blending
- `getGlobalBakedMeta()` - Tracks whether corrections are baked into Smart Curves

**Per-channel correction state**:
- `setPerChannelData(channel, data)` / `getPerChannelData(channel)` - Channel-specific LAB/CGATS
- `hasPerChannelLinearization(channel)` - Check if channel has measurement data

**Usage in gain blending** (correction-gain.md):
- Retrieves baseline and corrected curves from LinearizationState
- Calls `blendCurveMapsWithGain(correctedBase, baseline, gain)`
- Returns blended result for chart rendering and export

### References
- Correction gain architecture: `docs/features/correction_gain.md`
- LAB ingestion implementation: `docs/features/lab-ingestion.md`
- Simple scaling bug fix history: `artifacts/correction_gain_bug.md`
