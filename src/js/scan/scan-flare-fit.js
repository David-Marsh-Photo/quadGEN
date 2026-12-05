/**
 * Work out a scanner's flare from a few instrument readings of the scanned print.
 *
 * The instrument sees a · (Yscan − f · Ypaper) for the same patch: Yscan is the scan's luminance
 * of that patch, Ypaper the scan's paper (as readScanChart trims flare) and f the flare. The scale a
 * absorbs the scanner and the instrument seeing white differently. It cannot change a correction:
 * scaling Y moves L* affinely, and corrections are normalized between paper and black.
 */

import { lstarFromY, yFromLstar } from './scan-chart-reader.js';

export const MIN_FLARE_READINGS = 3;
const DARK_ENOUGH_LSTAR = 40;
const LIGHT_ENOUGH_LSTAR = 70;

/**
 * @param {{scanL: number, instrumentL: number, paperY: number}[]} readings scanL: the scan's own
 *   reading of the patch, before flare and plate fitting; paperY: that scan's paper luminance
 * @returns {{ok: true, flarePercent: number, rms: number, worst: number, errors: number[]}
 *   | {ok: false, reason: string}} errors: per reading, scan after the fit minus instrument (L*)
 */
export function fitScannerFlare(readings) {
  const list = readings.filter((r) => Number.isFinite(r.instrumentL) && Number.isFinite(r.scanL) && r.paperY > 0);
  if (list.length < MIN_FLARE_READINGS) {
    return { ok: false, reason: `Needs at least ${MIN_FLARE_READINGS} readings (${list.length} so far).` };
  }
  const values = list.map((r) => r.instrumentL);
  if (Math.min(...values) > DARK_ENOUGH_LSTAR) {
    return { ok: false, reason: `Needs a reading darker than L* ${DARK_ENOUGH_LSTAR}: flare shows in the darkest steps.` };
  }
  if (Math.max(...values) < LIGHT_ENOUGH_LSTAR) {
    return { ok: false, reason: 'Needs a light reading too, such as the paper step.' };
  }

  // Weighted least squares for Yinst = alpha · Yscan − beta · Ypaper (beta = alpha · f), with the
  // weights turning luminance errors into L* errors.
  let s11 = 0; let s12 = 0; let s22 = 0; let t1 = 0; let t2 = 0;
  for (const r of list) {
    const y = yFromLstar(r.instrumentL);
    const x1 = yFromLstar(r.scanL);
    const x2 = -r.paperY;
    const slope = (116 / 3) / Math.cbrt(Math.max(y, 0.008856)) ** 2;
    const w = slope * slope;
    s11 += w * x1 * x1; s12 += w * x1 * x2; s22 += w * x2 * x2;
    t1 += w * x1 * y; t2 += w * x2 * y;
  }
  const det = s11 * s22 - s12 * s12;
  if (!(det > 1e-9 * s11 * s22)) {
    return { ok: false, reason: 'The readings are too close together to tell flare apart. Add the paper step and the darkest step.' };
  }
  const alpha = (t1 * s22 - t2 * s12) / det;
  const beta = (s11 * t2 - s12 * t1) / det;
  if (!(alpha > 0)) return { ok: false, reason: 'The readings do not get darker as the scan does. Check each was measured on the patch you clicked.' };
  const f = beta / alpha;
  const errors = list.map((r) => lstarFromY(Math.max(alpha * (yFromLstar(r.scanL) - f * r.paperY), 1e-5)) - r.instrumentL);
  return {
    ok: true,
    flarePercent: f * 100,
    rms: Math.sqrt(errors.reduce((sum, e) => sum + e * e, 0) / errors.length),
    worst: Math.max(...errors.map(Math.abs)),
    errors
  };
}
