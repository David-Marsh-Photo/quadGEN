# Scan Calibration Plan

Goal: build a correction from one flatbed scan, with no measuring device, so ordinary users can do it (as with EasyDigitalNegatives). Smaller repeated patches spread over the plate also cancel density errors caused by a patch's position.

Status (2026-12-03): chart v1 reads correctly from an inkjet print and two plates. Gray and RGB charts print the same: plate 4 (RGB) matches plate 1 (gray) within 0.42 L* rms, so plate 1's readings and `01-2026v6.quad` stand. The new chart still reads about 3 L* lighter than the old 40-step v5 print, and plates 2–3 (chart v2) washed out; both are unexplained. quadGEN reads scans in Measure Chart → Scan Chart (slices 1–2 of 3); chart download and instructions are next.

## What matters
Detecting the differences between steps matters more than absolute L*. quadGEN scales paper to black anyway. A scanner's error has two parts:
- a **smooth bend** over the whole scale: shifts midtones slightly, the same every time; optional trim
- **local error** between steps: causes banding and blocked shadows; this is the one to judge by

## Findings (Epson 11000XL, v5 print, five scans, against instrument readings)
| Question | Result |
|---|---|
| Local differences, no calibration | 0.2–0.3 L* typical; step drops correlate 0.98; real reversals found |
| Smooth bend, no calibration | about 2 L* at midtones (worst step 2.9 after scaling) |
| Bend after one number (1.46–1.63% stray light in all five scans) | typical 0.4–0.6, worst 0.9–1.3. A gamma tweak fits as well, so the cause is unknown. One print, one scanner |
| Repeatability, print not moved | 0.01 L* |
| Selection size or white paper in frame | no effect; there is no auto exposure |
| First scan of the day | about 3% dimmer, probably a cold lamp |
| Turning the print 90° | changes shape about 0.3 L*, mostly in the blacks |
| Resolution | 150 dpi and even 75 match 600 within 0.02 L* |
| Bit depth, JPEG | 8-bit 0.01 L*; JPEG quality 75 or better at most 0.2 |
| Averaging pixel values instead of light | midtones 0.5 L* too dark. Always average in linear light |
| Corners | 0.4 L* lighter than edges, 0.7 lighter than center: sample a round area |
| Four sides | equal within 0.04 L* (four-direction wiping works): no shifted sampling |
| 0.15 in sampled square | about 0.17 L* scatter inside a patch |

Position error on the plate is real. On v5 the three largest drops fall where the 40-step chart wraps to a new row (the scan shows them too), and its identical last two steps read 0.91 L* apart. The pattern differs from plate to plate, so it cannot be calibrated out; repeats are needed.

## Decisions
- Default needs no device. Calibration (a saved per-scanner number, gray card or a few instrument readings) is an optional trim. A gray card must be rejected with a message when it disagrees with the scan.
- Square patches, round sampling, specks dropped, light averaged.
- Locate the chart from ring marks and fit width and height separately. Any rotation, mirroring, crop or resolution. Never require an exact size.
- Every zone holds every step; zones that disagree mean a wrong or bad scan, which is refused rather than guessed. Warn about clipped highlights.
- Show the sampled areas over the scan, and fall back to clicking four corners.

## Chart v1
3.70 × 6.10 in, 720 dpi, 8-bit gray LZW TIFF (159 KB), untagged. 12 × 21 cells of 0.267 in, six zones of 42: 40 distinct steps once each, plus an extra paper and black. Zones 1, 4 and 5 have 0.028 in paper gaps; zones 2, 3 and 6 touch, to compare the two. Ten unevenly spaced ring marks, of which four are needed. Shuffled, then balanced for position and neighbors.

Simulation (92 scans: tilted, mirrored, dusty, up to four damaged marks): all read, positions within 0.1 mm, wrong charts refused. Local error 0.74 L* for one copy of each step, 0.22 for six copies with the plate's unevenness fitted out.

### File format
- **TIFF, LZW or uncompressed only.** QTR's [User Guide](https://www.quadtonerip.com/User%20Guide.pdf) (Windows, version 2.2, 2005) requires TIFF and reads no other compression. Print-Tool on the Mac also takes PNG (25 KB here), which prints the same.
- **8-bit.** A `.quad` has 256 entries per ink, so 8-bit codes land exactly on them, and that guide says QTR converts 16-bit to 8. The chart uses 40 distinct codes, at least 0.39% apart.
- Pixel-identical sizes: uncompressed TIFF 11.7 MB, LZW 340 KB, LZW with predictor 159 KB, gray PNG 25 KB. Zipping the uncompressed TIFF gives 65 KB. A 16-bit PNG is 40 KB.
- For the site, generating the chart in the app would cost about 1.5 KB of layout data and could fit any plate size and margin.

### Inkjet test print (2026-12-01)
A reading test only; its tones say nothing about gravure. Two 300 dpi scans, one straight and one turned about 97° and crooked; the print came out mirrored.
- All ten marks found in both, fit within 0.08 mm; mirroring and rotation detected without input.
- Grid placement checked against 103 white gap lines: within 0.15 mm everywhere, while the sampling disc stays 1 mm inside each patch.
- 150 dpi, 8-bit PNG and JPEG quality 75 change patch values by at most 0.2 L*.
- The first zone check compared each zone with the ideal step order and refused this print, because its dark half saturates and those steps tie. It now compares zones with each other (agreement 0.998 here) and still refuses a wrong layout.

### First plate (2026-12-02)
Two 300 dpi scans (`plate.png`, `plate2.png`), 0.03 L* apart, so no warm-up was needed that day.
- All ten marks etched and were found; zones agree at 0.998. The paper shrank 0.8% and 1.4%, as before.
- **The old chart's row-wrap jumps were position errors.** v5's 8.2 and 8.0 L* drops at 32→36% and 64→68% are 2.1 and 3.9 here, and v1 and v4 do not show them either.
- **Repeats halve the bumps.** Step curve sd from a smooth curve: 0.43 L* here, 0.77–1.23 on the old chart's prints, 0.82 for one copy of each step on this chart. A step value is good to about 0.3 L*.
- **The plate is uneven**: midtones near the chart's left and right edges print up to 2.8 L* lighter than its center. Earlier scans put the scanner's share at 0.2 L* at most.
- **Dark end: no step before 100% prints darker.** Against 100%, from six copies (twelve for 100%) with the unevenness fitted out, in raw scan L*: 99.6% reads +0.19 ± 0.22, 99.2% +0.37 ± 0.24, 98.4% +0.60 ± 0.21 and 97.3% +1.04 ± 0.22, the same in both scans. From about 98.5% the curve is a flat shoulder rather than a reversal. Zones split 3–3 on whether 99.6% or 100% is darkest. The old chart's evidence for an earlier black is weak: its 99.8% and 100% patches are both code 0, so any difference between them is position. v5's 98.5% reading darker than 100% sat three columns toward the dark side of its gradient, and v1 and v4 read 98.5% lighter than 100%. Open bite may still matter in areas larger than these 0.27 in patches.
- **Patches should touch.** Gap zones read 0.46 ± 0.09 L* lighter. Next to a paper gap a patch is 0.9 L* lighter 0.6–1 mm in, fading by 2 mm; touching patches show nothing. An inkjet print shows half of it (0.5 L*), so it is partly scanner flare and partly the print.

Compared with the v5 instrument readings. **Same quad as v5**: the plate was printed with `01-2026v5.quad`, byte-identical to `testdata/gravure-40patch-v5.quad` (confirmed 2026-12-02). So this quad has not yet been corrected from v5's readings:
- v5 had a gradient of about 4.9 ± 0.7 L* across the old chart's eight columns (darker toward the first column), which made its row-wrap jumps. The scan of the v5 print shows the same, so it is in that print, not the instrument.
- After removing it, v5 still reads about 3–5 L* darker in the midtones than this plate. The old chart cannot say whether that is a real difference between plates or more position error: its midtone rows sat across the middle of the plate. This plate's middle prints only about 0.7 L* darker than its average, not enough to explain it alone.
- A correction built from v5's readings would have darkened this plate's midtones by those 3–5 L* too much.
- David kept everything else as close as he could. The chart was the main change: smaller patches, and the wiping and inking that comes with them. He takes this plate as the new ground truth.

### Gray vs RGB (2026-12-02)
The old shoulder chart (`40step_shoulder_720dpi.tif`) is untagged 8-bit RGB (R=G=B); scan charts v1 and v2 are untagged 8-bit grayscale. Same quad, compared scan to scan (same scanner, decoding and 1.7% trim):
- Plate 1's shadows did **not** print darker than the v5 print: black 17.5 against 18.1 L*, 94–97% input the same within 0.5, 78–90% 2–3 L* lighter, midtones 5–6 L* lighter.
- The difference fits one conversion closely: the gray file read as gamma 1.8 and sent as gamma 2.2, which sends every tone lighter (less ink) and leaves black alone. After v5's column gradient, the error falls from 2.4 L* (no conversion) to 1.5; the best single power is 1.207 against 2.2/1.8 = 1.222. Gamma 2.2 to sRGB (gray shadows darker) fits no better than none.
- Two plates only: smooth plate-to-plate variation could also do this. QTR's author says gray and RGB are handled the same under No Color Management, so if it is real, something converted the gray file.
- **Result (plate 4): not real.** See Fourth plate.
- Test (David's plan): `targets/quadGEN_scan_chart_40x6_v1_720dpi_RGB.tif`, chart v1 as untagged 8-bit RGB with R=G=B and the same pixel values, uncompressed at 720 dpi like the old chart, so gray vs RGB is the only format difference, printed with `01-2026v5.quad` and plate 1's settings. Conversion real: it reads about 5–6 L* darker than plate 1 in the midtones, 2–3 at 78–90%, the same from 94%, and close to the v5 print. Not real: it matches plate 1 within plate variation.

### Fourth plate (2026-12-02): RGB chart v1 with `01-2026v5.quad`
Uncompressed RGB copy of chart v1, plate 1's settings. No washout (David, by eye). Two 300 dpi scans (`v5 rgb space test.png`, `v5 rgb space test2.png`), 0.1 L* apart; all ten marks, zones agree at 0.999, turned 179°, plate unevenness like plate 1's.
- **Gray vs RGB makes no difference.** Plate 4 matches plate 1 within 0.42 L* rms (mean −0.15, worst 0.89 at 99.6%); midtones 20–80% differ by −0.3, where a gray conversion predicted about −4.5. Same for compression. This agrees with QTR's author; the conversion fit above was a coincidence of two plates.
- **The new chart repeats between plates**, which the old chart never showed. Both plates sit about the same distance from linear (worst −1.8 and −2.0 L* at 25%), so `01-2026v6.quad` stands.
- **Dark end confirmed:** no step prints darker than 100%. 99.6% +0.6, 99.2% +0.3, 98.4% +1.0, 97.3% +1.3, 96.1% +2.0, 94.1% +4.0 L* (both scans within 0.02).
- **Still unexplained:** the new chart reads about 3 L* lighter than the old 40-step v5 print (column gradient removed; up to 7.8). Either patch size and layout change how the plate prints, or that v5 plate was off. An old 40-step chart printed again with `01-2026v5.quad` would tell. And plates 2–3 (chart v2, `01-2026v6.quad`) washed out while plates 1 and 4 (chart v1, `01-2026v5.quad`) did not: v6 matches v5 above 96% input, so the suspects are chart v2's extra joined dark areas or processing on those days.

### Fifth plate (2026-12-03): RGB chart v2 with `01-2026v7.quad`
Plates 1 and 4's processing. Patches broke up into pitted, mottled floors where plate 4's were uniform (David's photo of the plate, `01-IMG_5921.jpeg`). Matched to the layout: only one orientation puts every plain patch on a light step (all nine are 0–15% input; 36–64% on average in the other orientations). The photo shows the chart's top-left corner, mirrored: zone 1 and part of zone 2.
- Pitting is in 32–92% steps; 94–100% are smooth, and light steps are fine. This is mid and three-quarter tones breaking up, not deep-shadow open bite.
- Pitted patches in zone 2 (64, 56, 87, 78, 92%), which is pixel-identical to v1 with unchanged neighbors. Chart v2's layout is not the cause.
- Every failed plate (2, 3, 5) used a newly made quad (v6, v6, v7); both good plates (1, 4) used `01-2026v5.quad`. v7's curve is within 0.3% ink of v5 from 30 to 92%, less than plates vary, so the curve values cannot do this. Breakup in midtones with smooth solids points at the dot pattern: something that comes with selecting a new curve (its install, or the QTR print settings shown with it: resolution, speed, dither).
- Checked: v7 and v5 are built identically (2075 lines, 2048 values, no BOM or CR, same header shape; only the version line, readings filename and values differ). QTR settings with v7 (David's screenshot): QuadTone RIP 16-bit, 1440 super, uni-directional, Front - Poster Board, Black Ink Installed, Advanced Adjustments off. The quad file is very unlikely to be the cause.
- Likelier: ink coalescing on the plate surface. Mid coverage is where droplets touch and pull together; solids form a continuous film and light tones are separate dots, which matches pitting at 32–92% with smooth solids. That depends on the plate surface (batch, age, cleanliness), temperature and humidity, and how long the ink sits before exposure. The match with new quads (2 good plates of 5, both on v5) has a 1 in 10 chance by luck.
- David: nothing else changed between plates 4 and 5 (same plate box, room, timing), except possibly the exposure unit: the 32 s LED exposure sometimes follows a 30 s warm-up run and sometimes starts cold. LED output usually falls as the LEDs warm, and pitting in mid and three-quarter tones with smooth solids fits weak curing of the fine structure between ink dots, i.e. slightly less exposure. If the warm-up runs line up with plates 2, 3 and 5, the quads were never fairly tested.
- Full process in `studio-workflow.md`. Besides the LED warm-up, two unmeasured steps act directly on the fine structure that broke: washout water temperature ("lukewarm") and hand-brushing pressure. Fix all three (thermometer, one warm-up routine, same brushing), then compare quads on two plates processed back to back.
- Plate 6 (2026-12-03): RGB chart v2 with `01-2026v5.quad`, exposed cold, the new standard. Washout water 84 °F (instant-read probe, first measured plate); rested a few minutes after the dehydrator. **Perfectly uniform** (David's photo, `01-IMG_5923.jpeg`): all ten marks, no pitting anywhere. Chart v2 (all patches touching, RGB) is cleared. The failures on plates 2, 3 and 5 came from v6/v7 or from processing that is now fixed (cold exposure, measured water).
- Plate 7 (2026-12-03): RGB chart v2 with `2026v7`, everything as plate 6 (cold, 84 °F, rest). **Washed out with open bite again** (David's photo, `01-IMG_5925.jpeg`). The quad is the cause: v5 plates 1, 4, 6 clean; v6/v7 plates 2, 3, 5, 7 failed.
- But the curve values cannot explain it. The v5 that v6/v7 were built from is byte-identical to the file David sent (md5 cab2cdd8…), and the scan-test `2026v7.quad` is the v7 built here (md5 c5ef7e6b…). The files differ only in K values, same header, limit 29.73% and 2074 lines. v7 lays down less ink than v5 almost everywhere (up to 6% less in the highlights), and at most 1.3% more at 63–88%. Open bite means too much ink, so QTR is probably not printing the installed `2026v7` as this file says. The installed `2026v5` and `2026v7` David sent from the Mac are byte-identical to these files, and the QTR dialog for plate 5 showed only Curve 1 changed (Curve 2/3 None, Advanced Adjustments off). So either the plates are this sensitive to about 1% of ink, which nothing in 3 clean v5 plates suggests, or a newly installed curve prints differently from v5 in QTR, or plate-to-plate variation fell 4 times on the new quads. All curves are installed the same way (dropped in the P800 folder, then `InstallP800.command`, which runs QTR's `quadinstall`).
- **Paper test (2026-12-03, `scan-test/plain_paper_quad_testv5v7.png`): QTR does not print the v7 file.** Office paper, same settings, v5 and v7 sheets in one scan; both read cleanly (10 of 10 marks, agreement 0.999 and 0.997). v7 prints up to 28 L* darker and reaches the paper's black (L* about 17) by 50–60%, where v5's 100% is L* 27. Reading v7's steps back through v5's sheet gives the ink QTR actually laid down: it equals the input percentage at every step up to 29% (0.4→0.5, 5.9→6.0, 10.2→10.4, 21.6→21.7, 28.6→28.6). That is a plain linear ramp with no ink limit, which is what QTR prints when it does not use the selected curve file at all. So v6 and v7 plates got about 3 times v5's ink in the highlights and full ink in the shadows: the open bite. The quadGEN curves were never printed.
- **Cause found (David's `QTR curve check.txt`):** the print log (`/var/log/cups/error_log`) has `cannot open curve file 01-2026v6: Permission denied` for both Dec 2 jobs (plates 2, 3) and `cannot open curve file 2026v7: Permission denied` for all three Dec 3 jobs (plate 5, plate 7, the paper test). The curves copied from Dropbox were mode 600 (readable only by David); the browser-downloaded ones (v2–v5) are 644. The QTR filter runs as the print system's own user, cannot open a 600 file, logs the error and prints a plain linear ramp instead, and the job still completes. `P800_24K_PM_V2.quad` is also 600 and failed the same way on 2026-01-28 (jobs 1175, 1177). Fix: `Fix QTR curve permissions.command` in scan-test adds read permission to every curve in `/Library/Printers/QTR/quadtone/*` and `/Applications/QuadToneRIP/Profiles/*`. Then reprint v7 on paper (should read within about 1 L* of v5) before a plate. Done 2026-12-03 14:15 with the patched `InstallP800.command` (makes curves readable, then runs `quadinstall`): every curve in QuadP800, including v6, v7 and `P800_24K_PM_V2`, is now `-rw-r--r--`. v7 and v5 then printed almost identically on office paper (David, by eye). Plate 8 (2026-12-03): v7 with RGB chart v2, same process as plates 6 and 7. **Processed clean** (David, by eye): the first plate made with a quadGEN scan correction.
- **Plate 8 print (2026-12-04, `01-print_v7.png`, `02-print_v7_2.png`, attached in Houston, not in scan-test):** two scans, all ten marks, agreement 0.999, 0.06 L* apart. Paper 94.8 and black 17.6 L*, the same as plates 1 and 4 (95.1–95.3, 17.5–18.0). **Not as predicted:** worst −3.9 L* from linear at 68%, rms 2.0, where the prediction was 0.9/0.4. Every step from 4% to 97% prints darker than linear, about −3 L* from 30% to 70% and −2 L* at 15–25% and 80–90%. Plate 1 and 4's 25% dip is gone, but it is buried under a broad midtone darkening. v7 cannot cause that: it differs from v5 by at most 0.5% ink, which moves the plate by at most about 1.7 L* (quarter tones, lighter). Something else changed between plates 1/4 and plate 8: chart v2 (every patch touching, where v1 has paper gaps in half its zones), the measured 84 °F washout and rest, or the pull. Plates 1 and 4 repeated within 0.42 L* rms, so one pull varying by 3 L* would be unusual. The size matches the 3 L* by which chart v1 reads lighter than the old 40-step chart, which hints that patch surroundings matter.
- Next: pull a print from plate 6 (v5, chart v2, same new process), ideally with a second pull of plate 8 in the same session, and scan both. Plate 6 against plate 8 isolates v5 against v7 (expected: plate 8 up to about 1.7 L* lighter at 20–30%). If plate 6 is just as dark, the process or chart moved, v7 did its job, and v8 comes from plates 6 and 8 together. Without plate 6, v8 comes from plate 8 alone. Making v8 means taking about 4% of input out of the midtones. David chose v8 from plate 8 alone, to start making plates with student images (2026-12-04).

### Third scan correction: `2026v8.quad` (2026-12-04)
Plate 8's two scans averaged in linear light (`scan-test/plate8-scan-lab.txt`, 6 copies per step, 1.7% stray light removed), loaded in quadGEN as a global correction on `2026v7.quad`, Linear intent, default smoothing. In `scan-test`, and served to David through Houston because Dropbox here was off.
- Ink against v7: about 5–7% less (relative) from 5% to 95% input, up to 12% less at 70%, 1.5% less at 98%. Ink limit unchanged at 29.73%, K only, monotonic, 2074 lines.
- Predicted on plate 8: worst 3.88 → 0.62 L* from linear, rms 2.04 → 0.34.
- One plate only. If the next v8 plate lands within about 1 L* of linear, the process under the 84 °F washout repeats and v8 stands. If it misses by 2–3 L* again, plates vary more than the correction, and averaging several plates matters more than another correction.
- **v8 plate (2026-12-05):** chart v2, one plate pulled three times (`scan-test/print_v8_1.png`, `_2`, `_3`), all ten marks in each, agreement 0.997–0.998. The mean of the three pulls is worst +2.0 L* from linear at 71%, rms 0.88, against −3.9/2.04 for plate 8 with v7. It overshot slightly: lighter than linear, about +1 L* from 20% to 65% and +1.5 to 2 at 68–90%, where 0 was predicted. Single pulls range from rms 0.59 to 1.27. Pull-to-pull spread is 0.76 L* (pooled sd), up to 1.4 at 25%: pull 1 printed 0.5 lighter than the mean and pull 2 0.6 darker. At the same ink, the v8 plate prints about 1–2 L* lighter than plate 8 did, so plate-to-plate (or day-to-day) variation is about that size. A correction built from one plate chases it (v7 → v8 swung from −3.9 to +2.0). Next correction: combine plates, with plate 8 mapped to v8's ink and the three pulls as repeats.

### Fourth scan correction: `2026v9.quad` (2026-12-05)
Two plates, each counted once: the v8 plate (mean of three pulls) and plate 8. Plate 8's readings are re-expressed as if printed with v8, by matching ink: each v7 input becomes the v8 input that lays down the same ink, interpolated back to the chart's inputs with PCHIP. The two plates are averaged in linear light (`scan-test/plates8-v8-scan-lab.txt`) and loaded in quadGEN as a global correction on `2026v8.quad`, Linear intent, default smoothing. Combined: worst +1.31 L* at 68%, rms 0.48.
- Ink against v8: about 0.5–1.7% more (relative) through most of the range, 4% more at 5% and at 70% (taking back part of v8's dip at 70%). Ink limit 29.73%, K only, monotonic, 2074 lines.
- Predicted: on the v8 plate, 2.01/0.88 → 1.29/0.55 (worst/rms L*); on plate 8, 0.62/0.34 → −1.32/0.54. It sits between the two plates, which differ by 0.95 rms.
- David is using v9 for student image plates without a chart test (2026-12-05). The next chart plate, whenever it comes, adds a third plate to the average.

### Second scan correction: `01-2026v7.quad` (2026-12-03)
Plates 1 and 4 averaged in linear light (`scan-test/plates1-4-scan-lab.txt`, 12 copies per step, 1.7% stray light removed), loaded in quadGEN as a global correction on `01-2026v5.quad`, Linear intent, default smoothing. Rebuilding v6 the same way today reproduces it exactly.
- Ink changes against v5: at most 0.5% (−0.3% at 20%, +0.2% at 80–85%, −0.1 to −0.3% from 90 to 99%). Ink limit unchanged at 29.73%. It puts slightly less ink in the deep shadows than v5 or v6.
- Predicted distance from linear (worst / rms L*): plate 1 1.80/0.68 → 0.84/0.40; plate 4 2.03/0.79 → 0.90/0.44. v6 would give plate 4 1.30/0.64.
- David did not change any Print-Tool settings between plates; the next plate uses RGB charts anyway.

### First scan correction: `01-2026v6.quad` (2026-12-02)
The plate's 40 step values (`scan-test/plate1-scan-lab.txt`: six copies each, plate unevenness and gap lightening fitted out, 1.7% stray light removed) were loaded in quadGEN 5.4.0 as a global correction on `01-2026v5.quad`, Linear intent, default smoothing. The result is `scan-test/01-2026v6.quad`.
- A small change: at most 0.8% ink (5% of the value) at 67% input. Ink goes down about 0.2% in the light quarter and up about 0.2% in the dark quarter. Ink limit unchanged.
- Predicted on this plate: worst deviation from linear 1.8 → 0.7 L*, rms 0.7 → 0.4. Smoothing leaves bumps smaller than the step precision.
- Because the change is small, the next plate mainly tests repeatability. Within about 1 L* of linear means the scan correction works. Off by 3–5 L*, as v5 was, means plates differ more than the correction does.

### Second plate (2026-12-02): chart v2 with `01-2026v6.quad`
Not printable: too much open bite in the darkest areas. The quad is not the cause: the ink limit is the same (29.73%), and above 96% input v6 matches v5 within 0.02% ink (its changes are in the midtones, at most +0.8% at 67%). Nor is the chart: v2 joins more dark patches, but no area is larger than v1 already had. The largest joined area at 90% input or more is 5 patches (6.8 mm each) on both, and v1's (zones 3 and 6, pixel-identical in v2) printed cleanly on the first plate. Joined dark patches are what real images have, so the chart keeps them. Next (David's choice): the same chart v2 and `01-2026v6.quad` again, with a few processing steps adjusted that may have differed. Clean means processing caused it, and the plate also tests v6. Washout again means an exact repeat of the first plate (chart v1, `01-2026v5.quad`), which tests printing and processing together.

### Third plate (2026-12-02): chart v2 with `01-2026v6.quad`, processing adjusted
Still more washout than normal. Next: repeat the first plate with every setting the same (chart v1, `01-2026v5.quad`, the first plate's processing). If that washes out too, something outside the settings has drifted: plate batch or age, the printer's laydown (nozzles), the exposure lamp, temperature or humidity. Looking at the printed plate before exposure (pooling, beading or banding in the solid areas) separates the printing from the rest.

## Chart v2 (2026-12-02)
v1 with every patch touching: same size, layout and marks, so plates of both compare position for position. Only the paper-gap pixels change. The reader tells the two apart from the scan: between two dark patches, v1's gap zones read far lighter than its touching zones.

## In quadGEN
Decided with David (2026-12-02):
- The Global Correction panel's **Enter L* Values** button becomes **Measure Chart**: one dialog, tabs **Enter L*** and **Scan Chart**. Both end in the same Save as .txt and Generate Correction. The dialog widens for the scan.
- The app ships chart v2 and reads v1 too.
- **Scanner flare** is an advanced field, default 0, remembered in the browser. The studio enters 1.7.

Slices:
1. **Reader** (done). `src/js/scan/scan-chart.js` (layout, renderer pixel-identical to both TIFFs) and `src/js/scan/scan-chart-reader.js`: marks found at any size, so no resolution is needed. On `plate2.png` decoded as the prototype does, it matches the prototype within 0.02 L* at every step, finds v1 and the 0.46 gap offset, in 0.27 s. Tests: `tests/lab/scan-chart-reader.test.js` (simulated scans: turned, mirrored, shrunken, uneven, dusty, marks covered; wrong chart, no chart, chart cut off).
2. **Scan Chart tab** (done; `docs/features/scan-chart.md`). The browser applies the scan's embedded profile: `plate2.png` read in Chrome matches the prototype within 0.21 L*, a smooth +0.1 (paper) to −0.2 (black), probably the full profile against the prototype's gamma-1.8 shortcut plus 8-bit canvas; ignoring the profile is 7.7 L* off. A correction from the tab equals loading the same readings as `.txt` (8/65535), and differs from `01-2026v6.quad` by at most 0.10% ink. Safari and Firefox not yet checked.
3. **Chart download** (done). **Download Chart** makes chart v2 in the browser, byte-identical to `targets/quadGEN_scan_chart_40x6_v2_720dpi_RGB.tif`; the tab has print and scan steps. Help (Workflow option C, ReadMe, Glossary) and the changelog cover the feature.

Later: clicking four corners when marks fail; a gray card trim. The instrument trim is built (Measure flare with an instrument, 2026-12-05).

## Open
1. Plate 8 (v7) printed about 3 L* darker than linear through the midtones (see Fifth plate). `2026v8.quad` corrects it from plate 8 alone. The v8 plate (three pulls) reads +2.0 worst, rms 0.88: close enough for image plates, with pull-to-pull spread 0.76 L*. `2026v9.quad` combines both plates and is the working curve for image plates. The Scan Chart tab now combines several prints made with the same `.quad` (2026-12-05): on the three v8 pulls it reads the same spread (0.76 L*) and gives a correction within 0.09% ink of the hand-built readings. Combining prints made with different curves (as for v9) is still done by hand. A print from plate 6 (v5, same process) would still show whether chart v2 or the washout moved the midtones. Plates 2, 3, 5 and 7 never used quadGEN's curves: QTR could not read them and printed a linear ramp. Chart v2 printed cleanly on plate 6, so quadGEN can ship it, as RGB. Plate 5 was: `targets/quadGEN_scan_chart_40x6_v2_720dpi_RGB.tif` (chart v2 as uncompressed RGB) with `01-2026v7.quad` and plates 1 and 4's processing. Clean: the open bite on plates 2–3 was not the chart, and the scan shows whether v7 straightens the 25% dip. Washout: chart v2 or the quad; chart v1 with v7 next. The small-patch chart is the reference: David notes that large areas of exactly one value are rare in photographs. Reprinting the old 40-step chart is optional; it would show how much broad, even areas (skies, backdrops, deep shadows) differ from detailed ones. Measure a few patches of a plate with the instrument too: scan vs instrument has only been checked on v5.
2. Test on a print the calibration has not seen, and on an ordinary scanner.

## Where things are
- Charts and layouts: `Photography/photogravure/calibration/targets/quadGEN_scan_chart_40x6_v1_720dpi.*` and `..._v2_720dpi.*`
- Scans: `Photography/photogravure/calibration/scan-test/`
- Prototype scripts (Python, not shipped): `Photography/photogravure/calibration/scan-test/prototype/`
- EasyDigitalNegatives, for reference on method only: `Photography/EDN2_2/`. It averages the middle of each patch, stretches darkest to lightest, does not calibrate, has one copy of each step in order, and rejects any image not within about 10 pixels of its expected size.
