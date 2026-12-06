/**
 * quadGEN scan chart: 40 steps, six copies each, read from a flatbed scan.
 *
 * Geometry is in pixels at 720 dpi, origin top left. Ten ring marks locate the
 * chart at any rotation, mirroring and resolution. Six zones (2 across, 3 down)
 * each hold every step once, plus an extra paper and an extra black.
 *
 * v2 (shipped): every patch touches its neighbors.
 * v1: zones 1, 4 and 5 have 0.028 in paper gaps, which read about 0.5 L* lighter.
 * The reader tells them apart from the scan.
 */

export const SCAN_CHART = Object.freeze({
  name: 'quadGEN scan chart 40x6 v2',
  dpi: 720,
  width: 2664,
  height: 4392,
  cell: 192,
  border: 180,
  gap: 20,
  cols: 12,
  rows: 21,
  zonesAcross: 2,
  zonesDown: 3,
  v1GapZones: [1, 4, 5],
  codes: [255, 254, 253, 251, 248, 245, 240, 235, 229, 223, 216, 208, 200, 191, 182, 173, 163, 153, 143, 133,
    122, 112, 102, 92, 82, 73, 64, 55, 47, 39, 32, 26, 20, 15, 10, 7, 4, 2, 1, 0],
  layout: [
    [39, 14, 28, 10, 5, 11, 22, 39, 26, 12, 17, 4],
    [25, 3, 8, 24, 30, 37, 7, 23, 32, 2, 16, 25],
    [35, 27, 4, 18, 9, 22, 0, 21, 33, 3, 34, 29],
    [29, 17, 34, 39, 38, 19, 24, 30, 27, 35, 8, 1],
    [33, 16, 36, 6, 13, 21, 6, 10, 20, 0, 13, 9],
    [32, 31, 7, 20, 12, 26, 37, 14, 38, 5, 36, 19],
    [0, 1, 2, 23, 15, 0, 11, 39, 28, 15, 31, 18],
    [36, 31, 1, 9, 0, 7, 16, 31, 5, 36, 39, 6],
    [15, 30, 39, 13, 33, 20, 4, 28, 19, 39, 35, 10],
    [38, 37, 35, 23, 0, 18, 29, 33, 7, 23, 0, 37],
    [34, 2, 19, 21, 16, 39, 21, 1, 14, 38, 20, 30],
    [5, 22, 25, 32, 11, 6, 25, 32, 9, 15, 22, 2],
    [8, 26, 17, 4, 3, 14, 12, 18, 34, 13, 27, 3],
    [27, 12, 24, 10, 29, 28, 24, 26, 8, 11, 17, 0],
    [13, 24, 26, 12, 29, 4, 25, 30, 0, 9, 14, 23],
    [21, 20, 39, 10, 25, 27, 8, 17, 1, 38, 28, 24],
    [28, 37, 22, 3, 19, 17, 2, 35, 5, 39, 22, 32],
    [7, 6, 15, 5, 16, 32, 36, 18, 10, 37, 11, 16],
    [18, 0, 30, 2, 8, 34, 34, 3, 39, 33, 26, 12],
    [11, 33, 9, 31, 23, 36, 27, 31, 0, 29, 7, 4],
    [39, 14, 0, 38, 35, 1, 15, 13, 6, 20, 19, 21]
  ],
  marks: [[90, 90], [2574, 90], [2574, 4302], [90, 4302], [879, 90], [2574, 966], [2574, 2679], [1598, 4302], [90, 1669], [90, 3558]],
  // Outer ring radius, inner (white) radius, center dot radius
  markRadii: [61, 40, 20]
});

/** Input percent of each step: 0 is paper, 100 is full ink. */
export const STEP_INPUT_PERCENT = Object.freeze(
  SCAN_CHART.codes.map((code) => Math.round(100 * (1 - code / 255) * 10000) / 10000)
);

/**
 * Per-cell geometry in inches, row-major: center, step index and zone (1-based).
 * @returns {{x:number,y:number,step:number,zone:number,row:number,col:number}[]}
 */
export function getChartCells(chart = SCAN_CHART) {
  const zoneRows = chart.rows / chart.zonesDown;
  const zoneCols = chart.cols / chart.zonesAcross;
  const cells = [];
  for (let r = 0; r < chart.rows; r += 1) {
    for (let c = 0; c < chart.cols; c += 1) {
      cells.push({
        x: (chart.border + (c + 0.5) * chart.cell) / chart.dpi,
        y: (chart.border + (r + 0.5) * chart.cell) / chart.dpi,
        step: chart.layout[r][c],
        zone: Math.floor(r / zoneRows) * chart.zonesAcross + Math.floor(c / zoneCols) + 1,
        row: r,
        col: c
      });
    }
  }
  return cells;
}

/** File name of the chart to print. */
export const SCAN_CHART_FILENAME = 'quadGEN_scan_chart_40x6_v2_720dpi_RGB.tif';
/** File name of the inverted chart, for digital negatives printed on film as they are. */
export const SCAN_CHART_INVERTED_FILENAME = 'quadGEN_scan_chart_40x6_v2_720dpi_RGB_inverted.tif';

/**
 * The chart as the file to print: an uncompressed 8-bit RGB TIFF (R = G = B) at 720 dpi
 * with no color profile, in one strip. Byte-identical to the chart v2 TIFF the studio
 * printed its plates from.
 * @param {{invert?: boolean}} [options] invert: every value v becomes 255 − v, the chart as a
 *   digital negative's film needs it; contact-printed, the print looks like the chart
 * @returns {Uint8Array}
 */
export function encodeScanChartTiff(chart = SCAN_CHART, { invert = false } = {}) {
  const gray = renderScanChart({}, chart);
  const { width: W, height: H, dpi } = chart;
  const SHORT = 3;
  const LONG = 4;
  const RATIONAL = 5;
  const tagCount = 13;
  const bitsAt = 8 + 2 + tagCount * 12 + 4;
  const xResAt = bitsAt + 6;
  const yResAt = xResAt + 8;
  const dataAt = yResAt + 8;
  const tags = [
    [256, LONG, 1, W], // ImageWidth
    [257, LONG, 1, H], // ImageLength
    [258, SHORT, 3, bitsAt], // BitsPerSample 8, 8, 8
    [259, SHORT, 1, 1], // Compression: none
    [262, SHORT, 1, 2], // PhotometricInterpretation: RGB
    [273, LONG, 1, dataAt], // StripOffsets
    [277, SHORT, 1, 3], // SamplesPerPixel
    [278, LONG, 1, H], // RowsPerStrip
    [279, LONG, 1, W * H * 3], // StripByteCounts
    [282, RATIONAL, 1, xResAt], // XResolution
    [283, RATIONAL, 1, yResAt], // YResolution
    [284, SHORT, 1, 1], // PlanarConfiguration: chunky
    [296, SHORT, 1, 2] // ResolutionUnit: inch
  ];
  const out = new Uint8Array(dataAt + W * H * 3);
  const view = new DataView(out.buffer);
  out.set([0x49, 0x49, 0x2a, 0x00]);
  view.setUint32(4, 8, true);
  view.setUint16(8, tags.length, true);
  tags.forEach(([tag, type, count, value], i) => {
    const at = 10 + i * 12;
    view.setUint16(at, tag, true);
    view.setUint16(at + 2, type, true);
    view.setUint32(at + 4, count, true);
    if (type === SHORT && count === 1) view.setUint16(at + 8, value, true);
    else view.setUint32(at + 8, value, true);
  });
  [8, 8, 8].forEach((bits, i) => view.setUint16(bitsAt + i * 2, bits, true));
  view.setUint32(xResAt, dpi, true);
  view.setUint32(xResAt + 4, 1, true);
  view.setUint32(yResAt, dpi, true);
  view.setUint32(yResAt + 4, 1, true);
  for (let i = 0, o = dataAt; i < gray.length; i += 1, o += 3) {
    const v = invert ? 255 - gray[i] : gray[i];
    out[o] = v;
    out[o + 1] = v;
    out[o + 2] = v;
  }
  return out;
}

/** Mark centers in inches. */
export function getChartMarks(chart = SCAN_CHART) {
  return chart.marks.map(([x, y]) => [x / chart.dpi, y / chart.dpi]);
}

/**
 * Render the chart as 8-bit gray pixels at 720 dpi.
 * @param {{gapZones?: number[]}} [options] gapZones: zones printed with paper gaps (v1: [1, 4, 5])
 * @returns {Uint8Array} width × height, row-major
 */
export function renderScanChart({ gapZones = [] } = {}, chart = SCAN_CHART) {
  const { width: W, height: H, cell, border: B, gap } = chart;
  const px = new Uint8Array(W * H).fill(255);
  const gapSet = new Set(gapZones);
  for (const c of getChartCells(chart)) {
    const g = gapSet.has(c.zone) ? gap / 2 : 0;
    const code = chart.codes[c.step];
    const y0 = B + c.row * cell + g;
    const y1 = B + (c.row + 1) * cell - g;
    const x0 = B + c.col * cell + g;
    const x1 = B + (c.col + 1) * cell - g;
    for (let y = y0; y < y1; y += 1) px.fill(code, y * W + x0, y * W + x1);
  }
  const [ro, ri, rd] = chart.markRadii;
  for (const [mx, my] of chart.marks) {
    for (let y = Math.max(0, my - ro); y <= Math.min(H - 1, my + ro); y += 1) {
      for (let x = Math.max(0, mx - ro); x <= Math.min(W - 1, mx + ro); x += 1) {
        const d = (x - mx) ** 2 + (y - my) ** 2;
        if ((d < ro * ro && d >= ri * ri) || d < rd * rd) px[y * W + x] = 0;
      }
    }
  }
  return px;
}
