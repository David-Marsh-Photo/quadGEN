# Scan Chart

## Purpose
Build a global correction from flatbed scans of the quadGEN scan chart, with no measuring device: one scan, or one per print for several prints made with the same `.quad`. Each step is printed six times across the chart, so the average cancels much of the error from where a patch sits on the print or plate. It works for any process whose finished print can be scanned: inkjet prints, plates, and contact prints from digital negatives (invert the chart like an image before printing it on film, and scan the print, not the film). So far it has been tested only on photopolymer gravure prints. Background and findings: `docs/plans/scan-calibration.md`.

## Operator Workflow
1. **Download Chart** (Scan Chart tab) saves `quadGEN_scan_chart_40x6_v2_720dpi_RGB.tif`, byte-identical to the studio's chart v2 file: uncompressed 8-bit RGB (R = G = B), 720 dpi, no profile, made in the browser. Print it through QTR with No Color Management and the `.quad` being corrected, then scan it. **How to print and scan the chart**, under the buttons, gives the steps.
2. Load the `.quad` the chart was printed with.
3. Global Correction → **Measure Chart** → **Scan Chart** tab → **Add Scans…** (or drop the files anywhere in the dialog; files added while others are being read wait their turn). PNG or JPEG, 150 dpi or more, any rotation, mirrored or not. One scan per print; add more at any time.
4. Click a scan in the list to show it. Check the scan view: every mark circled green, every patch outlined. Point at a patch to see its reading and its five other copies. **Show unevenness** colors each patch by the fitted position effect (red prints lighter, blue darker).
5. **Generate Correction** applies the step readings of every scan that was read; **Save as .txt** downloads them as LAB data.

## Behavior
- **Reading** (`src/js/scan/scan-chart-reader.js`): the browser draws the scan with its embedded profile applied (checked against the prototype on a scan tagged "Scanner RGB Profile": within 0.21 L*; ignoring the profile is up to 7.7 L* off). Luminance is averaged in linear light over a 0.16 in disc in each patch, specks dropped. Ring marks are found at any size, then the chart is fitted with width and height scaled separately; 4 of the 10 marks are enough.
- **Refusals**: fewer than 4 marks matched, part of the chart off the scan, zones that disagree (agreement below 0.9), or steps that do not darken. The reason is shown and both footer buttons stay disabled.
- **Step values**: a robust fit of one value per step plus a smooth position field across the chart, weighted by how dark the step is, so paper stays as read. Chart v1's paper-gap zones are recognized from the scan and their lightening fitted out.
- **Several prints** (`src/js/scan/scan-chart-combine.js`): every read scan's 40 steps go to the correction as repeats, each print counted once, so the saved `.txt` lists each step once per print and loading it gives the same correction. The correction loader averages repeats and takes its noise band from their spread (`src/js/data/lab-utils.js`), so steps where prints disagree are smoothed more and more prints tighten the fit. The list shows each print's mean and rms difference from the mean of the others; over 2 L* rms it is flagged when there are three or more prints; with two, neither can be blamed, so a note gives how far apart they are. Two scans within 0.15 L* rms are noted as the same print scanned twice (they add nothing). Refused scans stay in the list, marked, and are left out. The summary shows the combined paper and black and the spread between prints (pooled standard deviation). Prints made with different `.quad` files cannot be combined here yet.
- **Memory**: each scan keeps only its bitmap for display; a flare change re-reads it. A scan the browser cannot draw (too large) is listed as not read, and the rest of the batch goes on.
- **Scanner flare** (Advanced, default 0, `localStorage` key `quadgen.scanFlarePercent`): subtracts that percent of paper white from each step's luminance. The studio's Epson 11000XL uses 1.7.
- **Measure flare with an instrument** (inside Advanced, its own toggle): while it is open, clicking a patch adds it to a list where the operator types the instrument's L* for that patch. `fitScannerFlare` (`src/js/scan/scan-flare-fit.js`) fits instrument Y = a · (scan Y − f · paper Y) by weighted least squares (weights turn Y errors into L*), using each patch's own reading before plate fitting and the reader's `paperY`. The scale a absorbs a different white and cannot change a correction (scaling Y moves L* affinely). Needs 3 readings, one darker than L* 40 and one lighter than 70; shows each reading's error and offers **Use N%**, rounded to 0.1 and clamped at 0. Readings stay with their scan and go when it is removed; nothing is stored.
- **Correction**: the same path as Manual L* (`applyManualLinearization(…, { fromScan: true })`): format `Scan Chart (LAB)` (it must contain "LAB" to be treated as a measurement), filename `scan of <file>`, `scans of <a> and <b>` or `scans of <a> and N more`, plus `, flare N%`, which the `.quad` header records. History: one step, `Apply scan correction`. The result equals loading the saved `.txt` (within its 0.01 L* rounding).
- The dialog widens while the Scan Chart tab is open. The last-used tab is kept until the page reloads.

## Implementation
- `src/js/scan/scan-chart.js`: chart layout (v2) and a renderer pixel-identical to the printed TIFFs.
- `src/js/scan/scan-chart-reader.js`: pure reader (no DOM).
- `src/js/scan/scan-chart-combine.js`: combining prints (pure).
- `encodeScanChartTiff()` in `src/js/scan/scan-chart.js`: the chart to print as a TIFF (35 MB, 28 ms in Chrome).
- `src/js/ui/scan-chart-panel.js`: file loading, scan list, canvas overlay, hover, plot, summary, flare and measuring it.
- `src/js/scan/scan-flare-fit.js`: flare from instrument readings.
- `src/js/ui/manual-lstar.js`: tabs and footer routing.

## Testing
- `tests/lab/scan-chart-reader.test.js`: the downloaded TIFF is byte-identical to the studio's chart v2 file; simulated scans (turned, mirrored, shrunken, uneven, dusty, four marks covered, v1 gaps) and refusals; combining prints, and that their spread sets the correction's band.
- `tests/e2e/scan-chart.spec.ts`: a real plate scan (`testdata/scan-chart-v1-plate-100dpi.png`, with its scanner profile) through the dialog; Download Chart; refusal of a non-chart image; one-step undo; equality with loading the saved readings. Two pulls of one chart v2 plate (`testdata/scan-chart-v2-print-1-100dpi.png`, `-2-`) combined: list, selection, same-print note, removal, and equality with the saved repeats.
