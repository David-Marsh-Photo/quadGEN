import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, expect, test } from 'vitest';
import { parseLabData } from '../../src/js/data/lab-parser.js';
import { parseCGATS17 } from '../../src/js/data/cgats-parser.js';
import { parseManualLstarData } from '../../src/js/parsers/file-parsers.js';
import { isLabLinearizationData } from '../../src/js/data/lab-legacy-bypass.js';

describe('LAB measurement correction summary', () => {
  test('parseLabData exposes per-point correction deltas', () => {
    const labPath = resolve('data/P800_K36C26LK25_V19.txt');
    const content = readFileSync(labPath, 'utf-8');
    const entry = parseLabData(content, 'P800_K36C26LK25_V19.txt');

    expect(entry).toBeTruthy();
    expect(Array.isArray(entry.measurementCorrections)).toBe(true);
    expect(entry.measurementCorrections.length).toBeGreaterThan(2);
    expect(entry.measurementCorrections.some((point) => point?.action === 'darken')).toBe(true);
    expect(entry.measurementCorrections.some((point) => point?.action === 'lighten')).toBe(true);

    const midtone = entry.measurementCorrections.find((point) => point && Math.abs(point.inputPercent - 50) < 0.51);
    expect(midtone).toBeTruthy();
    expect(typeof midtone.deltaPercent).toBe('number');
    expect(midtone.action === 'lighten' || midtone.action === 'darken' || midtone.action === 'within').toBe(true);
  });

  test('parseCGATS17 and parseManualLstarData expose measurementCorrections', () => {
    const cgatsText = readFileSync(resolve('testdata/cgats17_21step_rich.ti3'), 'utf-8');
    const cgatsEntry = parseCGATS17(cgatsText, 'cgats17_21step_rich.ti3');
    expect(Array.isArray(cgatsEntry.measurementCorrections)).toBe(true);
    expect(cgatsEntry.measurementCorrections.length).toBeGreaterThan(2);

    const manualEntry = parseManualLstarData({
      valid: true,
      measuredPairs: [
        { x: 0, l: 96 },
        { x: 25, l: 75 },
        { x: 50, l: 45 },
        { x: 75, l: 22 },
        { x: 100, l: 8 }
      ]
    });
    expect(manualEntry.valid).toBe(true);
    expect(Array.isArray(manualEntry.measurementCorrections)).toBe(true);
    expect(manualEntry.measurementCorrections.length).toBe(5);
  });

  test('isLabLinearizationData excludes .cube and .acv entries even when filename contains "lab"', () => {
    expect(isLabLinearizationData({ format: '1D LUT', filename: 'lab-curve.cube', sourceSpace: 'printer' })).toBe(false);
    expect(isLabLinearizationData({ format: '3D LUT', filename: 'my_lab_lut.cube', sourceSpace: 'printer' })).toBe(false);
    expect(isLabLinearizationData({ format: 'ACV', filename: 'lab-tone.acv', sourceSpace: 'printer' })).toBe(false);
    expect(isLabLinearizationData({ format: 'LAB Data', filename: 'wedge.txt' })).toBe(true);
    expect(isLabLinearizationData({ format: 'CGATS.17 (K-only)', filename: 'wedge.ti3' })).toBe(true);
    expect(isLabLinearizationData({ format: 'Manual L* Entry', filename: 'Manual-L-5pts' })).toBe(true);
  });
});
