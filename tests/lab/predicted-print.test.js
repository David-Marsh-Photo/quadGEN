import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

import {
  parseLabData,
  applyDefaultLabSmoothingToEntry,
  rebuildLabSamplesFromOriginal,
  smoothPlateauEndCliff
} from '../../src/js/data/lab-parser.js';
import { parseCGATS17 } from '../../src/js/data/cgats-parser.js';
import { buildInkInterpolatorFromMeasurements } from '../../src/js/data/lab-utils.js';
import { LAB_NORMALIZATION_MODES } from '../../src/js/core/lab-settings.js';

const LSTAR = { normalizationMode: LAB_NORMALIZATION_MODES.LSTAR };

function loadReadings(relativePath) {
  const text = fs.readFileSync(path.resolve(relativePath), 'utf8');
  return parseLabData(text, path.basename(relativePath), LSTAR);
}

function interpolate(xs, ys, x) {
  if (x <= xs[0]) return ys[0];
  for (let i = 0; i < xs.length - 1; i += 1) {
    if (x <= xs[i + 1]) {
      const span = xs[i + 1] - xs[i];
      const t = span > 0 ? (x - xs[i]) / span : 0;
      return ys[i] + t * (ys[i + 1] - ys[i]);
    }
  }
  return ys[ys.length - 1];
}

// Uses the measurement as a model of the print. A correction sends target
// input t to printed input g(t), so the corrected print lands at the L* that
// was measured at g(t). Returns the worst gap from a linear L* ramp.
function worstPredictedError(entry, samples) {
  const points = entry.originalData.slice().sort((a, b) => a.input - b.input);
  const inputs = points.map((p) => p.input);
  const readings = points.map((p) => p.lab);
  const paper = Math.max(...readings);
  const black = Math.min(...readings);

  let worst = { error: 0, input: 0 };
  samples.forEach((g, i) => {
    const t = i / (samples.length - 1);
    const predicted = interpolate(inputs, readings, g * 100);
    const error = predicted - (paper - t * (paper - black));
    if (Math.abs(error) > Math.abs(worst.error)) {
      worst = { error, input: t * 100 };
    }
  });
  return worst;
}

// The L* the corrected print reads at one target input.
function interpolateAt(entry, samples, input) {
  const points = entry.originalData.slice().sort((a, b) => a.input - b.input);
  const printed = samples[Math.round((input / 100) * (samples.length - 1))] * 100;
  return interpolate(points.map((p) => p.input), points.map((p) => p.lab), printed);
}

const GRAVURE = 'testdata/gravure-40patch-v1-lab.txt';
const INKJET = 'data/P800_K35_1440S_V2.txt';
// Five patches 25% apart with a real S-shape: curvature must not be read as noise.
const SPARSE = 'testdata/Manual-LAB-Data.txt';

describe('predicted print from a measurement correction', () => {
  it.each([GRAVURE, INKJET])('the unsmoothed inverse lands on target for %s', (file) => {
    const entry = loadReadings(file);
    const raw = rebuildLabSamplesFromOriginal(entry.originalData, {
      ...LSTAR,
      skipDefaultSmoothing: true
    });

    expect(Math.abs(worstPredictedError(entry, raw).error)).toBeLessThan(0.5);
  });

  // Smoothing may only ignore differences the reading noise can explain. The old
  // Gaussian window missed by 5.7 L* (gravure) and 2.8 L* (inkjet).
  it.each([GRAVURE, INKJET])('default smoothing lands within the noise band for %s', (file) => {
    const entry = applyDefaultLabSmoothingToEntry(loadReadings(file), LSTAR);
    const { noiseBand } = buildInkInterpolatorFromMeasurements(entry.originalData, LSTAR);

    expect(noiseBand).toBeLessThan(1.5);
    expect(Math.abs(worstPredictedError(entry, entry.samples).error)).toBeLessThanOrEqual(noiseBand + 0.1);
  });

  // With patches far apart, curvature between neighbours must not be read as
  // noise: an estimate of ~6 L* straightened this S-shape into no correction.
  // Between widely spaced patches PCHIP and the straight-line model differ, so
  // the bound is looser than the noise band.
  it('a sparse target keeps its correction', () => {
    const entry = applyDefaultLabSmoothingToEntry(loadReadings(SPARSE), LSTAR);
    const { noiseBand } = buildInkInterpolatorFromMeasurements(entry.originalData, LSTAR);

    expect(noiseBand).toBeLessThan(1);
    expect(Math.abs(worstPredictedError(entry, entry.samples).error)).toBeLessThan(1);
  });

  it('preserves linear identity and non-linear accuracy on partial-range targets (10%-90%)', () => {
    const linearPartial = [
      'GRAY\tLAB_L',
      '10\t90', '30\t70', '50\t50', '70\t30', '90\t10'
    ].join('\n');
    const linearEntry = applyDefaultLabSmoothingToEntry(parseLabData(linearPartial, 'linear-partial.txt', LSTAR), LSTAR);
    for (const idx of [0, 64, 128, 191, 255]) {
      expect(linearEntry.samples[idx]).toBeCloseTo(idx / 255, 2);
    }

    const curvedPartial = [
      'GRAY\tLAB_L',
      '10\t92', '30\t80', '50\t62', '70\t35', '90\t12'
    ].join('\n');
    const curvedEntry = applyDefaultLabSmoothingToEntry(parseLabData(curvedPartial, 'curved-partial.txt', LSTAR), LSTAR);
    expect(curvedEntry.samples[0]).toBe(0);
    expect(curvedEntry.samples[255]).toBe(1);
    // Midpoint target normalized across [10%, 90%] should land near 50% (L*=52 sits between 50%@62 and 70%@35).
    expect(curvedEntry.samples[128]).toBeGreaterThan(0.5);
    expect(curvedEntry.samples[128]).toBeLessThan(0.7);
  });

  // A target that stops at 95% has to guess the rest. A response that has already flattened must not be
  // stretched as if it were still rising: tones would print up to 4 L* off.
  it.each([
    ['Dmax from 80%', (t) => Math.min(1, t / 0.8), 0, 95],
    ['ink that turns lighter past 85%', (t) => (t < 0.85 ? t / 0.85 : 1 - 0.3 * (t - 0.85)), 0, 95],
    ['paper white to 15%', (t) => Math.max(0, (t - 0.15) / 0.85), 5, 100],
    ['both', (t) => Math.max(0, Math.min(1, (t - 0.15) / 0.65)), 5, 95]
  ])('a partial target lands on the linear ramp: %s', (_, response, from, to) => {
    const rows = Array.from({ length: 21 }, (_unused, i) => [i * 5, 95 - 77 * response(i / 20)]);
    const text = (list) => ['GRAY\tLAB_L', ...list.map((row) => row.join('\t'))].join('\n');
    const full = parseLabData(text(rows), 'full.txt', LSTAR);
    const partial = parseLabData(text(rows.filter(([x]) => x >= from && x <= to)), 'partial.txt', LSTAR);
    const gap = (entry) => full.originalData
      .map(({ input }) => Math.abs(interpolateAt(full, entry.samples, input) - (95 - 0.77 * input)));
    gap(partial).forEach((error, i) => expect(error).toBeLessThan(gap(full)[i] + 1));
    const drawn = partial.measurementCorrections.map((point) => point.measuredSourceNormalized);
    expect(drawn[0]).toBeCloseTo(0, 1);
    expect(drawn[drawn.length - 1]).toBeCloseTo(1, 1);
  });

  it.each([
    ['one step', [0.830, 0.833, 0.836, 0.840, 1]],
    ['rising into it', [0.740, 0.750, 0.760, 0.785, 0.830, 1]],
    ['over two steps', [0.491, 0.493, 0.496, 0.608, 1]]
  ])('spreads an end cliff: %s', (_, tail) => {
    const start = tail[0] - 0.003;
    const lead = Array.from({ length: 256 - tail.length }, (_unused, i) => start * (i / (255 - tail.length)));
    const samples = [...lead, ...tail];
    const steps = (list) => list.slice(1).map((value, i) => value - list[i]);
    const smoothed = smoothPlateauEndCliff(samples);
    expect(Math.max(...steps(smoothed))).toBeLessThan(0.65 * Math.max(...steps(samples)));
    expect(Math.min(...steps(smoothed))).toBeGreaterThanOrEqual(0);
    expect(smoothed[255]).toBe(1);
  });

  it('leaves a curve that steepens steadily to the end alone', () => {
    const samples = Array.from({ length: 256 }, (_, i) => 1 - (1 - i / 255) ** (1 / 2.2));
    expect(smoothPlateauEndCliff(samples)).toBe(samples);
  });

  it('avoids a sharp end cliff on early-Dmax plateaus while staying monotonic', () => {
    const plateau = [
      'GRAY\tLAB_L',
      '0\t96', '10\t86', '20\t74', '30\t60', '40\t46',
      '50\t33', '60\t22', '70\t14', '75\t12', '80\t12', '90\t12', '100\t12'
    ].join('\n');
    const entry = applyDefaultLabSmoothingToEntry(parseLabData(plateau, 'plateau.txt', LSTAR), LSTAR);
    expect(entry.samples[255]).toBe(1);
    for (let i = 1; i < entry.samples.length; i += 1) {
      expect(entry.samples[i]).toBeGreaterThanOrEqual(entry.samples[i - 1]);
      expect(entry.samples[i] - entry.samples[i - 1]).toBeLessThan(0.1);
    }
  });

  it('responds to smoothing percent across 0-600% in getSmoothingControlPoints for LAB and CGATS', () => {
    const entry = applyDefaultLabSmoothingToEntry(loadReadings(GRAVURE), LSTAR);
    const cp0 = entry.getSmoothingControlPoints(0);
    const cp600 = entry.getSmoothingControlPoints(600);
    // Both have x=0.5 at midpoint index
    const mid0 = cp0.samples[Math.floor(cp0.samples.length / 2)];
    const mid600 = cp600.samples[Math.floor(cp600.samples.length / 2)];
    expect(Math.abs(mid0 - mid600)).toBeGreaterThan(1e-4);

    const cgatsText = fs.readFileSync(path.resolve('testdata/cgats17_21step_rich.ti3'), 'utf8');
    const cgatsEntry = parseCGATS17(cgatsText, 'cgats17_21step_rich.ti3', LSTAR);
    const c90 = cgatsEntry.getSmoothingControlPoints(90);
    const c600 = cgatsEntry.getSmoothingControlPoints(600);
    expect(c600.controlPointCount).toBeLessThan(c90.controlPointCount);
    expect(c600.samples[Math.floor(c600.samples.length / 2)]).not.toBeCloseTo(
      c90.samples[Math.floor(c90.samples.length / 2)],
      5
    );
  });
});
