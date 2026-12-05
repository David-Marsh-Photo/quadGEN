import { describe, it, expect } from 'vitest';
import { fitScannerFlare } from '../../src/js/scan/scan-flare-fit.js';
import { lstarFromY, yFromLstar } from '../../src/js/scan/scan-chart-reader.js';

// What a scanner with this flare and exposure reports for patches an instrument reads as `instrument`.
const scanOf = (instrument, { flare, scale, paperY }) =>
  instrument.map((L) => lstarFromY(yFromLstar(L) / scale + flare * paperY));

describe('fitScannerFlare', () => {
  const instrument = [94.4, 60.2, 35.1, 24.8, 17.6];

  it('recovers the flare whatever the scanner and instrument call white', () => {
    const paperY = 0.88;
    const scanL = scanOf(instrument, { flare: 0.016, scale: 0.97, paperY });
    const fit = fitScannerFlare(instrument.map((L, i) => ({ instrumentL: L, scanL: scanL[i], paperY })));
    expect(fit.ok).toBe(true);
    expect(fit.flarePercent).toBeCloseTo(1.6, 6);
    expect(fit.worst).toBeLessThan(1e-6);
  });

  it('fits readings from two prints with different paper together', () => {
    const a = scanOf(instrument.slice(0, 3), { flare: 0.015, scale: 1, paperY: 0.86 });
    const b = scanOf(instrument.slice(2), { flare: 0.015, scale: 1, paperY: 0.9 });
    const fit = fitScannerFlare([
      ...instrument.slice(0, 3).map((L, i) => ({ instrumentL: L, scanL: a[i], paperY: 0.86 })),
      ...instrument.slice(2).map((L, i) => ({ instrumentL: L, scanL: b[i], paperY: 0.9 }))
    ]);
    expect(fit.flarePercent).toBeCloseTo(1.5, 6);
  });

  it('reports how far a misread patch is off', () => {
    const paperY = 0.88;
    const scanL = scanOf(instrument, { flare: 0.016, scale: 1, paperY });
    const readings = instrument.map((L, i) => ({ instrumentL: L, scanL: scanL[i], paperY }));
    readings[2].instrumentL += 2;
    const fit = fitScannerFlare(readings);
    expect(fit.ok).toBe(true);
    expect(Math.abs(fit.flarePercent - 1.6)).toBeLessThan(0.5);
    expect(fit.worst).toBeGreaterThan(1);
    expect(fit.errors.map(Math.abs).indexOf(fit.worst)).toBe(2);
  });

  it('gives a negative flare when the scan reads darks darker than the instrument', () => {
    const paperY = 0.88;
    const scanL = scanOf(instrument, { flare: -0.004, scale: 1, paperY });
    const fit = fitScannerFlare(instrument.map((L, i) => ({ instrumentL: L, scanL: scanL[i], paperY })));
    expect(fit.flarePercent).toBeCloseTo(-0.4, 6);
  });

  it('asks for enough readings, a dark one and a light one', () => {
    const r = (instrumentL) => ({ instrumentL, scanL: instrumentL + 2, paperY: 0.88 });
    expect(fitScannerFlare([r(94), r(20)]).reason).toMatch(/at least 3 readings \(2 so far\)/);
    expect(fitScannerFlare([r(94), r(60), r(45), { instrumentL: NaN, scanL: 20, paperY: 0.88 }]).reason).toMatch(/darker than L\* 40/);
    expect(fitScannerFlare([r(60), r(30), r(20)]).reason).toMatch(/light reading/);
  });
});
