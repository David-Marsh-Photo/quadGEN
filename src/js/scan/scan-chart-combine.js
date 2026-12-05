/**
 * Combine scan chart readings from several prints made with the same .quad.
 *
 * Every print's 40 step readings are kept as repeats: the correction loader
 * averages repeats and takes its noise band from how far they disagree
 * (src/js/data/lab-utils.js), so more prints give a tighter correction.
 */

// A print this far (rms L*) from the mean of the others is probably not like them.
// It takes three prints to tell which one is off; two only show that they differ.
export const SUSPECT_RMS_LSTAR = 2;
// Two scans this close (rms L*) are almost certainly the same print scanned twice.
export const SAME_PRINT_RMS_LSTAR = 0.15;

const rmsOf = (values) => Math.sqrt(values.reduce((sum, v) => sum + v * v, 0) / values.length);

/**
 * @param {{name: string, steps: {input: number, L: number}[]}[]} scans readings of the same chart
 * @returns {{
 *   steps: {input: number, L: number}[],
 *   pairs: {x: number, l: number}[],
 *   spread: number|null,
 *   scans: {name: string, offset: number|null, rms: number|null, suspect: boolean}[],
 *   samePrint: [string, string][]
 * }} steps: mean per step; pairs: every reading, step by step; spread: pooled standard
 *   deviation between prints (L*); per scan, its mean and rms difference from the mean of the others
 */
export function combineScanReadings(scans) {
  const n = scans.length;
  if (n === 0) return { steps: [], pairs: [], spread: null, scans: [], samePrint: [] };
  const stepCount = scans[0].steps.length;
  if (scans.some((s) => s.steps.length !== stepCount)) {
    throw new Error('Scans must have the same steps to be combined');
  }
  const L = scans.map((s) => s.steps.map((step) => step.L));
  const sums = L[0].map((_, k) => L.reduce((sum, row) => sum + row[k], 0));
  const steps = scans[0].steps.map((step, k) => ({ input: step.input, L: sums[k] / n }));
  const pairs = steps.flatMap((step, k) => L.map((row) => ({ x: step.input, l: row[k] })));

  let spread = null;
  if (n > 1) {
    let squares = 0;
    steps.forEach((step, k) => L.forEach((row) => { squares += (row[k] - step.L) ** 2; }));
    spread = Math.sqrt(squares / (stepCount * (n - 1)));
  }

  const perScan = scans.map((scan, i) => {
    if (n < 2) return { name: scan.name, offset: null, rms: null, suspect: false };
    const diffs = L[i].map((v, k) => v - (sums[k] - v) / (n - 1));
    const rms = rmsOf(diffs);
    return {
      name: scan.name,
      offset: diffs.reduce((sum, d) => sum + d, 0) / diffs.length,
      rms,
      suspect: n > 2 && rms > SUSPECT_RMS_LSTAR
    };
  });

  const samePrint = [];
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      if (rmsOf(L[i].map((v, k) => v - L[j][k])) < SAME_PRINT_RMS_LSTAR) samePrint.push([scans[i].name, scans[j].name]);
    }
  }

  return { steps, pairs, spread, scans: perScan, samePrint };
}
