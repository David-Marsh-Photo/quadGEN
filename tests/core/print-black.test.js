import { describe, expect, test } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  buildPrintBlackEntry,
  cropCurvesToBlack,
  getPrintBlackChoices
} from '../../src/js/core/print-black.js';
import { parseLabData } from '../../src/js/data/lab-parser.js';
import { createPCHIPSpline } from '../../src/js/math/interpolation.js';
import { apply1DLUTFixedDomain } from '../../src/js/core/processing-pipeline.js';

const loadLab = (name) => parseLabData(
  fs.readFileSync(path.resolve(process.cwd(), 'testdata', name), 'utf-8'),
  name
);

describe('print black choices', () => {
  test('suggests the darkest step when the last step reads lighter', () => {
    const { choices, suggestion } = getPrintBlackChoices(loadLab('gravure-40patch-v5-lab.txt').originalData);
    expect(choices[0]).toMatchObject({ input: 100, lab: 23.14 });
    expect(suggestion.input).toBeCloseTo(99.8, 6);
    expect(suggestion.lab).toBeCloseTo(22.23, 6);
    expect(suggestion.difference).toBeCloseTo(0.91, 6);
  });

  test('averages repeated readings from several prints before choosing the darkest step', () => {
    const { choices, suggestion } = getPrintBlackChoices(loadLab('gravure-40patch-v4-two-prints-lab.txt').originalData);
    expect(suggestion.input).toBeCloseTo(99.8, 6);
    expect(suggestion.lab).toBeCloseTo((22.72 + 23.04) / 2, 6);
    expect(choices.filter((choice) => Math.abs(choice.input - 99.8) < 1e-6)).toHaveLength(1);
  });

  test('stays quiet when the difference is within meter repeatability or the last step is darkest', () => {
    expect(getPrintBlackChoices(loadLab('gravure-40patch-v1-lab.txt').originalData).suggestion).toBeNull();
    expect(getPrintBlackChoices([
      { input: 0, lab: 95 }, { input: 50, lab: 60 }, { input: 100, lab: 18 }
    ]).suggestion).toBeNull();
  });

  test('keeps a darkest step that is far from the end selectable', () => {
    const points = Array.from({ length: 41 }, (_, i) => ({ input: i * 2.5, lab: i <= 20 ? 95 - i * 3.5 : 25 + (i - 20) * 0.5 }));
    const { choices, suggestion } = getPrintBlackChoices(points);
    expect(suggestion.input).toBe(50);
    expect(choices.some((choice) => choice.input === 50)).toBe(true);
  });

  test('caps the listed choices at 12 and stays quiet when darkest is at index 0 or 1', () => {
    const points = Array.from({ length: 41 }, (_, i) => ({
      input: i * 2.5,
      lab: i === 1 ? 10 : 95 - i * 1.5
    }));
    const { choices, suggestion } = getPrintBlackChoices(points);
    expect(suggestion).toBeNull();
    expect(choices).toHaveLength(12);
    expect(choices[0].input).toBe(100);
    expect(choices.at(-1).input).toBe(72.5);
  });
});

describe('print black crop', () => {
  test('samples every channel at the chosen step so the ink mix there is preserved', () => {
    const ramp = Array.from({ length: 256 }, (_, i) => i * 100);
    const late = Array.from({ length: 256 }, (_, i) => (i <= 230 ? 0 : (i - 230) * 900));
    const bell = Array.from({ length: 256 }, (_, i) => Math.round(16000 * Math.exp(-((i - 120) ** 2) / 1800)));
    const cropped = cropCurvesToBlack({ K: ramp, C: late, LK: bell }, 90);
    expect(cropped.K[255]).toBe(22950);
    expect(cropped.C[255]).toBe(0); // absent at step 90, so absent in the new black
    expect(cropped.LK[255]).toBeCloseTo(createPCHIPSpline(bell.map((_, i) => i), bell)(229.5), -1);
    expect(Math.max(...cropped.LK)).toBeGreaterThan(15900);
    expect(cropped.K[0]).toBe(0);
  });
});

describe('print black measurement entry', () => {
  test('drops readings past black, stretches the rest and keeps the originals', () => {
    const entry = loadLab('gravure-40patch-v5-lab.txt');
    const applied = buildPrintBlackEntry(entry, 99.8);
    expect(applied.originalData).toHaveLength(39);
    expect(applied.originalData.at(-1)).toMatchObject({ input: 100, lab: 22.23 });
    expect(applied.printBlack).toMatchObject({ input: 99.8, lab: 22.23, ignored: 1 });
    expect(entry.originalData).toHaveLength(40);

    // Choosing again always starts from the loaded readings; 100% restores them.
    const again = buildPrintBlackEntry(applied, 98.5);
    expect(again.originalData.at(-1)).toMatchObject({ input: 100, lab: 22.62 });
    expect(again.printBlack.ignored).toBe(3);
    const restored = buildPrintBlackEntry(again, 100);
    expect(restored.originalData).toEqual(entry.originalData);
    expect(restored.printBlack).toBeUndefined();
    expect(restored.getSmoothingControlPoints).toBe(entry.getSmoothingControlPoints);
  });

  test('rejects a black that leaves too few readings', () => {
    const entry = loadLab('gravure-40patch-v5-lab.txt');
    expect(buildPrintBlackEntry(entry, 0)).toBeNull();
    expect(buildPrintBlackEntry(entry, Number.NaN)).toBeNull();
  });

  test('crop plus rebased readings prints black at the darkest step with no reversal', () => {
    // 21-step response that peaks at 90% and opens up after it.
    const response = (x) => (x <= 90 ? 95 - 79 * (x / 90) ** 0.8 : 16 + (x - 90) * 0.4);
    const rows = Array.from({ length: 21 }, (_, i) => `${i * 5} ${response(i * 5)}`);
    const entry = parseLabData(['GRAY LAB_L', ...rows].join('\n'), 'reversed.txt');
    const ramp = Array.from({ length: 256 }, (_, i) => i * 257);
    const cropped = cropCurvesToBlack({ K: ramp }, 90).K;
    const rebased = buildPrintBlackEntry(entry, 90);
    const lab = parseLabData(
      ['GRAY LAB_L', ...rebased.originalData.map((p) => `${p.input} ${p.lab}`)].join('\n'),
      'rebased.txt'
    );
    const printed = apply1DLUTFixedDomain(cropped, lab).map((ink) => response((ink / 65535) * 100));
    expect(printed[255]).toBeCloseTo(16, 0);
    for (let i = 1; i < printed.length; i += 1) {
      expect(printed[i]).toBeLessThanOrEqual(printed[i - 1] + 0.05);
    }
  });
});
