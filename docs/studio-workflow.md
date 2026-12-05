# Studio Calibration Workflow

What the studio actually uses, so it does not have to be rediscovered. Paths starting with `Photography/` are in the studio's Dropbox, outside this repository.

## Printing
- **App:** Print-Tool (macOS) to the QuadToneRIP driver. Settings and sources: `calibration-targets-untagged-vs-color-space.md`.
- **Process:** photopolymer gravure, direct to plate: the plate itself is fed through the inkjet printer and printed on, then exposed. There is no film and no separate aquatint screen. Wiped in four directions. Wiping and inking are done by hand, so plates vary even when everything else is held steady.
- **Targets:** grayscale or RGB (R=G=B), compressed or not, print the same: scan chart v1 as gray LZW (plate 1) and as RGB uncompressed (plate 4) matched within 0.42 L* rms.
- **Plate:** about 5.74 × 8.27 in (measured from a scan, corrected for paper shrinkage). Keep a **1 in margin** to the plate edges, so a chart can be at most about 3.74 × 6.27 in.
- **Exposure:** a large LED UV box; plates go in at a random orientation.

## Plate Process (David, 2026-12-03)
1. Pre-cut plate stock; peel the protective film.
2. Dehydrator, about 100 °F, 10 min, to remove moisture.
3. Plate carrier, Epson P800 front feed; print from Print-Tool with the image, `.quad` and resolution.
4. Dehydrator again, same settings, 10 min, to dry the ink. Then rest a few minutes to return to room temperature.
5. Expose 32 s, always cold: no warm-up run (decided 2026-12-03; earlier plates varied).
6. Washout: tray of water, 84 °F (first measured 2026-12-03, now the target), 4 min, soft brush, even passes in regular alternating directions.
7. Blot with a microfiber cloth; dry completely with a heat gun in even passes.
8. Post-expose 2 min.

New curve: copy it into `/Applications/QuadToneRIP/Profiles/P800-UC/`, run `InstallP800.command` (patched 2026-12-03 to make every curve readable first; a QTR update may restore the original, and `Fix QTR curve permissions.command` in scan-test does the same job). Curves copied from Dropbox are readable only by David, and QTR then prints a plain linear ramp with no ink limit without any visible error (the print log says `cannot open curve file … Permission denied`). Then print the chart on office paper with the new curve and the current one, side by side. A correction changes the ink by a few percent, so the two should look nearly alike; a much darker sheet means QTR is not using the file (it printed a plain linear ramp for v6 and v7, 2026-12-03).

Not yet fixed from plate to plate: brushing pressure, the time between the first dehydrator and printing, and the rest before exposure ("a few minutes").
- **Paper:** shrinks unevenly as it dries (0.8% one way and 1.4% the other on the v5 print), so nothing may rely on exact size.

## Charts
| File in `Photography/photogravure/calibration/targets/` | Use |
|---|---|
| `40step_shoulder_720dpi.tif` | Untagged 8-bit RGB. (`../40step_Lum_AdobeRGB_16bit.psd`, a day older, is 16-bit RGB tagged Adobe RGB (1998), 7.75 × 5.25 in.) Current instrument chart: 8 columns × 5 rows in reading order, 0.1 in gutters. Steps 1 and 2 are the same tone (code 255), and so are steps 39 and 40 (code 0) |
| `quadGEN_scan_chart_40x6_v1_720dpi.tif` + `.json` | Scan chart that prints without washout (plates 1 and 4). Half its zones have paper gaps. The `.json` is its layout; keep the two together |
| `quadGEN_scan_chart_40x6_v1_720dpi_RGB.tif` | The same chart as uncompressed RGB (plate 4); prints the same |
| `quadGEN_scan_chart_40x6_v2_720dpi_RGB.tif` | Chart v2 (every patch touching) as uncompressed RGB, the same values; the v2 `.json` is its layout. The chart to print: uniform on plate 6. quadGEN's **Download Chart** (Measure Chart → Scan Chart) gives a byte-identical copy |
| `quadGEN_scan_chart_40x6_v2_720dpi.tif` + `.json` | Chart v2 in gray. Plates 2–3 washed out with it, but plate 6 (the RGB copy) shows the chart is not the cause |

Measurements from the 40-step chart are in `testdata/gravure-40patch-*`.

## Scanning
- **Scanner:** Epson Expression 11000XL with macOS Image Capture. Calibration scans go in `Photography/photogravure/calibration/scan-test/`.
- **Settings:** Flatbed, Color, Billions, 300 dpi (150 is enough), Auto Selection Off, PNG or TIFF, Image Correction None, and Unsharp Mask, Descreening, Backlight Correction, Dust Removal and Color Restoration all off.
- **Routine:** one throwaway scan to warm the lamp, print dry and flat, same way round every time. No cropping, straightening or re-saving.
- **Several prints:** scan every pull once and add all the scans of one `.quad` together in Scan Chart. Plates and pulls differ by 1–2 L*, so a correction from one print chases that print. Prints made with different `.quad` files are still combined by hand (`plans/scan-calibration.md`).
- Image Capture embeds “Scanner RGB Profile” (gamma 1.8). Readings must use it.

Findings and the plan for reading charts from a scan: `plans/scan-calibration.md`.
