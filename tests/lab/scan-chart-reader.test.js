import { describe, it, expect } from 'vitest';
import { createHash } from 'crypto';
import { SCAN_CHART, STEP_INPUT_PERCENT, renderScanChart, encodeScanChartTiff } from '../../src/js/scan/scan-chart.js';
import { readScanChart, lstarFromY, yFromLstar } from '../../src/js/scan/scan-chart-reader.js';
import { combineScanReadings } from '../../src/js/scan/scan-chart-combine.js';
import { buildInkInterpolatorFromMeasurements } from '../../src/js/data/lab-utils.js';

const PAPER_Y = 0.85;
const BLACK_Y = 0.04;
const toneY = (code) => BLACK_Y + (PAPER_Y - BLACK_Y) * (code / 255) ** 2.2;
const TRUE_L = SCAN_CHART.codes.map((c) => lstarFromY(toneY(c)));

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Simulated flatbed scan: chart turned, optionally mirrored, paper shrunk unevenly,
 * an uneven plate (L* offset growing with darkness), pixel noise and dust.
 */
function simulateScan({
  dpi = 100, angleDeg = 3, mirror = false, shrink = [0.992, 0.986], plate = { x: 1.5, y2: -1 },
  gapZones = [], gapLighten = 0, chart = SCAN_CHART, coverMarks = [], specks = 0, crop = null, invert = false
} = {}) {
  const raster = renderScanChart({ gapZones }, chart);
  const { width: CW, height: CH, dpi: CD, cell, border } = chart;
  for (const i of coverMarks) {
    const [mx, my] = chart.marks[i];
    for (let y = my - 70; y <= my + 70; y += 1) raster.fill(255, y * CW + mx - 70, y * CW + mx + 71);
  }
  const th = (angleDeg * Math.PI) / 180;
  const sx = dpi * shrink[0] * (mirror ? -1 : 1);
  const sy = dpi * shrink[1];
  // chart inches -> scan px: rotate then offset into a margin
  const a = [Math.cos(th) * sx, Math.sin(th) * sx];
  const b = [-Math.sin(th) * sy, Math.cos(th) * sy];
  const corners = [[0, 0], [CW / CD, 0], [0, CH / CD], [CW / CD, CH / CD]].map(([x, y]) => [x * a[0] + y * b[0], x * a[1] + y * b[1]]);
  const minX = Math.min(...corners.map((c) => c[0])) - 0.4 * dpi;
  const minY = Math.min(...corners.map((c) => c[1])) - 0.4 * dpi;
  const width = Math.ceil(Math.max(...corners.map((c) => c[0])) - minX + 0.4 * dpi);
  const height = Math.ceil(Math.max(...corners.map((c) => c[1])) - minY + 0.4 * dpi);
  const det = a[0] * b[1] - a[1] * b[0];
  const rand = rng(7);
  const gapSet = new Set(gapZones);
  const Y = new Float32Array(width * height);
  const W2 = CW / CD / 2;
  const H2 = CH / CD / 2;
  for (let v = 0; v < height; v += 1) {
    for (let u = 0; u < width; u += 1) {
      let sum = 0;
      for (const [du, dv] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) {
        const px = u + du + minX;
        const py = v + dv + minY;
        const xi = (px * b[1] - py * b[0]) / det;
        const yi = (py * a[0] - px * a[1]) / det;
        const cx = Math.floor(xi * CD);
        const cy = Math.floor(yi * CD);
        const drawn = cx >= 0 && cy >= 0 && cx < CW && cy < CH ? raster[cy * CW + cx] : 255;
        // invert: the film of a digital negative, or a print from a film that was not inverted
        const code = invert ? 255 - drawn : drawn;
        let y = toneY(code);
        const t = Math.min(1, (1 - code / 255) / 0.15);
        if (t > 0) {
          const xu = (xi - W2) / W2;
          const yv = (yi - H2) / H2;
          let dL = plate.x * xu + plate.y2 * (yv * yv - 0.33);
          if (gapLighten) {
            const col = Math.floor((xi * CD - border) / cell);
            const row = Math.floor((yi * CD - border) / cell);
            const zone = Math.floor(row / 7) * 2 + Math.floor(col / 6) + 1;
            if (row >= 0 && row < 21 && col >= 0 && col < 12 && gapSet.has(zone)) dL += gapLighten;
          }
          y = yFromLstar(lstarFromY(y) + dL * t);
        }
        sum += y;
      }
      Y[v * width + u] = sum / 4 + (rand() - 0.5) * 0.006;
    }
  }
  for (let s = 0; s < specks; s += 1) {
    const cx = Math.floor(rand() * width);
    const cy = Math.floor(rand() * height);
    const val = rand() < 0.5 ? 0.02 : 0.9;
    for (let y = cy - 1; y <= cy + 1; y += 1) for (let x = cx - 1; x <= cx + 1; x += 1) if (x >= 0 && y >= 0 && x < width && y < height) Y[y * width + x] = val;
  }
  if (crop) {
    const w2 = Math.floor(width * crop);
    const out = new Float32Array(w2 * height);
    for (let y = 0; y < height; y += 1) out.set(Y.subarray(y * width, y * width + w2), y * w2);
    return { Y: out, width: w2, height };
  }
  return { Y, width, height };
}

const maxError = (steps) => Math.max(...steps.map((s, k) => Math.abs(s.L - TRUE_L[k])));

describe('scan chart', () => {
  it('renders pixel-identical to the printed chart TIFFs', () => {
    const hash = (px) => createHash('sha256').update(px).digest('hex');
    expect(hash(renderScanChart({ gapZones: SCAN_CHART.v1GapZones }))).toBe('15f1ed91e1c3c693a60986bd5aca8a64c81e18efb9247122de966af3f02faa63');
    expect(hash(renderScanChart())).toBe('bc9f0bc2808604d57ba3ae4bd1a657609f58e6e0b2373fc777a54feeb9c44376');
    expect(STEP_INPUT_PERCENT[0]).toBe(0);
    expect(STEP_INPUT_PERCENT[39]).toBe(100);
  });

  it('downloads byte-identical to the chart v2 RGB TIFF the studio printed', () => {
    const tiff = encodeScanChartTiff();
    expect(tiff.length).toBe(35101056);
    expect(createHash('sha256').update(tiff).digest('hex')).toBe('29cb9babf980b660df58fbb51dc4a894e2426b35c125daec107f4db17cbec8e1');
  });

  it('downloads the inverted chart for digital negatives: the same file, every value v as 255 - v', () => {
    const tiff = encodeScanChartTiff();
    const inverted = encodeScanChartTiff(SCAN_CHART, { invert: true });
    const dataAt = tiff.length - SCAN_CHART.width * SCAN_CHART.height * 3;
    expect(inverted.length).toBe(tiff.length);
    expect(inverted.subarray(0, dataAt)).toEqual(tiff.subarray(0, dataAt));
    let mismatches = 0;
    for (let i = dataAt; i < tiff.length; i += 1) if (inverted[i] !== 255 - tiff[i]) mismatches += 1;
    expect(mismatches).toBe(0);
  });
});

describe('readScanChart', () => {
  it('reads a turned, mirrored, shrunken 100 dpi scan of an uneven plate', () => {
    const scan = simulateScan({ mirror: true, specks: 40 });
    const r = readScanChart(scan);
    expect(r.ok, r.reason).toBe(true);
    expect(r.marks.filter((m) => m.found)).toHaveLength(10);
    expect(r.geometry.mirrored).toBe(true);
    expect(r.chartVersion).toBe('v2');
    expect(r.zoneAgreement).toBeGreaterThan(0.99);
    expect(maxError(r.steps)).toBeLessThan(0.25);
    expect(r.plate.terms[0]).toBeCloseTo(1.5, 0);

    const trimmed = readScanChart(scan, { flarePercent: 1.7 });
    const paperY = Math.max(...r.steps.map((s) => yFromLstar(s.L)));
    expect(r.paperY).toBeCloseTo(paperY, 9);
    trimmed.steps.forEach((s, k) => {
      expect(s.L).toBeCloseTo(lstarFromY(Math.max(yFromLstar(r.steps[k].L) - 0.017 * paperY, 1e-5)), 6);
    });
  });

  it('reads with four marks covered', () => {
    const r = readScanChart(simulateScan({ angleDeg: -91, coverMarks: [0, 4, 7, 9] }));
    expect(r.ok, r.reason).toBe(true);
    expect(r.marks.filter((m) => m.found)).toHaveLength(6);
    expect(maxError(r.steps)).toBeLessThan(0.25);
  });

  it('recognizes chart v1 and fits out its paper-gap lightening', () => {
    const r = readScanChart(simulateScan({ dpi: 150, gapZones: SCAN_CHART.v1GapZones, gapLighten: 0.5 }));
    expect(r.ok, r.reason).toBe(true);
    expect(r.chartVersion).toBe('v1');
    expect(r.plate.gapOffset).toBeCloseTo(0.5, 1);
    expect(maxError(r.steps)).toBeLessThan(0.25);
  });

  it('refuses a different chart, a scan without one, and a chart cut off', () => {
    const shuffled = { ...SCAN_CHART, layout: SCAN_CHART.layout.map((row) => [...row].reverse()).reverse() };
    const wrong = readScanChart(simulateScan({ chart: shuffled, angleDeg: 0 }));
    expect(wrong.ok).toBe(false);
    expect(wrong.reason).toMatch(/zones disagree/);

    const blank = readScanChart({ Y: new Float32Array(400 * 600).fill(PAPER_Y), width: 400, height: 600 });
    expect(blank.ok).toBe(false);
    expect(blank.reason).toMatch(/No chart marks were found/);

    const cut = readScanChart(simulateScan({ angleDeg: 0, crop: 0.8 }));
    expect(cut.ok).toBe(false);
    expect(cut.reason).toMatch(/runs off/);

    // Light rings on a dark ground: the film, or a print from a film that was not inverted.
    const reversed = readScanChart(simulateScan({ invert: true, mirror: true }));
    expect(reversed.ok).toBe(false);
    expect(reversed.reversed).toBe(true);
    expect(reversed.reason).toMatch(/This scan is reversed.*Download Inverted Chart/);
    expect(blank.reversed).toBeUndefined();
  });
});

describe('combineScanReadings', () => {
  const steps = (offset, wobble = 0) => STEP_INPUT_PERCENT.map((input, k) => ({ input, L: TRUE_L[k] + offset + wobble * Math.sin(k * 1.7) }));

  it('keeps every print as repeats, measures the spread between prints and flags odd ones', () => {
    const c = combineScanReadings([
      { name: 'a', steps: steps(0.6, 0.3) },
      { name: 'b', steps: steps(-0.6, -0.3) },
      { name: 'c', steps: steps(0) },
      { name: 'd', steps: steps(3) }
    ]);
    expect(c.pairs).toHaveLength(160);
    expect(c.pairs.slice(0, 4).map((p) => p.x)).toEqual([0, 0, 0, 0]);
    c.steps.forEach((s, k) => expect(s.L).toBeCloseTo(TRUE_L[k] + 0.75, 10));
    expect(c.spread).toBeGreaterThan(1);
    expect(c.scans.map((s) => s.suspect)).toEqual([false, false, false, true]);
    expect(c.scans[3].offset).toBeCloseTo(3, 10);
    expect(c.scans[1].offset).toBeLessThan(0);
    expect(c.samePrint).toEqual([]);

    // Two prints far apart: neither can be blamed.
    expect(combineScanReadings([{ name: 'a', steps: steps(0) }, { name: 'b', steps: steps(3) }]).scans.map((s) => s.suspect)).toEqual([false, false]);

    // The same print scanned twice is noted; one scan alone has no spread.
    expect(combineScanReadings([{ name: 'a', steps: steps(0) }, { name: 'a2', steps: steps(0.05) }]).samePrint).toEqual([['a', 'a2']]);
    const one = combineScanReadings([{ name: 'a', steps: steps(0) }]);
    expect(one.spread).toBeNull();
    expect(one.pairs.map((p) => p.l)).toEqual(steps(0).map((s) => s.L));
  });

  it('gives the correction a band from the spread between prints', () => {
    const fit = (scans) => {
      const points = combineScanReadings(scans).pairs.map((p) => ({ input: p.x, lab: p.l }));
      return buildInkInterpolatorFromMeasurements(points);
    };
    const bump = STEP_INPUT_PERCENT.map((input, k) => ({ input, L: TRUE_L[k] + (k === 20 ? 1.2 : 0) }));
    // Three prints that agree keep a 1.2 L* bump; three that disagree by about 1 L* smooth it more.
    const agree = fit([{ name: 'a', steps: bump }, { name: 'b', steps: bump }, { name: 'c', steps: bump }]);
    const noisy = fit([
      { name: 'a', steps: bump.map((s, k) => ({ ...s, L: s.L + (k % 2 ? 1 : -1) })) },
      { name: 'b', steps: bump.map((s, k) => ({ ...s, L: s.L - (k % 2 ? 1 : -1) })) },
      { name: 'c', steps: bump }
    ]);
    const t = STEP_INPUT_PERCENT[20] / 100;
    const flat = fit([{ name: 'a', steps: steps(0) }]);
    expect(Math.abs(agree.evaluate(t) - flat.evaluate(t))).toBeGreaterThan(Math.abs(noisy.evaluate(t) - flat.evaluate(t)));
  });
});
