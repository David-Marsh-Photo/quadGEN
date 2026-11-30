// Print black: end the curve at a measured step before the last one.
//
// Some processes lose density past a point (a photopolymer gravure plate opens up and
// gives ink back to the wipe), so the darkest patch is not the 100% patch. Choosing a
// step as black crops every channel's curve at that step and stretches the readings to
// match. The result is the pair you would have had if the quad had ended there, so the
// rest of the pipeline needs no special handling.

import { createPCHIPSpline } from '../math/interpolation.js';
import { rebuildLabSamplesFromOriginal } from '../data/lab-parser.js';
import { getLabNormalizationMode, mapSmoothingPercentToWiden } from './lab-settings.js';

const TOTAL = 65535;
const INPUT_EPSILON = 1e-6;
const MAX_LISTED_STEPS = 12;
// About a spectrophotometer's repeatability, in L*.
const SUGGESTION_THRESHOLD_LSTAR = 0.25;

function averageSteps(readings) {
  const steps = [];
  [...(readings || [])]
    .filter((point) => Number.isFinite(point?.input) && Number.isFinite(point?.lab))
    .sort((a, b) => a.input - b.input)
    .forEach((point) => {
      const last = steps[steps.length - 1];
      if (last && Math.abs(last.input - point.input) < INPUT_EPSILON) {
        last.sum += point.lab;
        last.count += 1;
      } else {
        steps.push({ input: point.input, sum: point.lab, count: 1 });
      }
    });
  return steps.map(({ input, sum, count }) => ({ input, lab: sum / count }));
}

/**
 * Steps that can become black, darkest-input first, and the step to suggest.
 * Repeated readings (several prints in one file) are averaged per step.
 */
export function getPrintBlackChoices(readings) {
  const steps = averageSteps(readings);
  if (steps.length < 3) {
    return { choices: [], darkest: null, suggestion: null };
  }

  const last = steps[steps.length - 1];
  const darkest = steps.reduce((best, step) => (step.lab <= best.lab ? step : best), steps[0]);
  const darkestIndex = steps.indexOf(darkest);
  // Two steps must remain below black, or there is nothing to linearize.
  const defaultFirst = Math.max(2, steps.length - MAX_LISTED_STEPS);
  const firstListed = darkestIndex >= 2 ? Math.min(defaultFirst, darkestIndex) : defaultFirst;
  const choices = steps.slice(firstListed).reverse();
  if (last.input < 100 - INPUT_EPSILON) {
    choices.unshift({ input: 100, lab: null });
  }

  const difference = last.lab - darkest.lab;
  const suggestion = darkestIndex >= 2 && difference > SUGGESTION_THRESHOLD_LSTAR
    ? { ...darkest, difference, lastInput: last.input }
    : null;
  return { choices, darkest, suggestion };
}

/** Resample each channel so its 100% becomes the ink it had at `blackInput` percent. */
export function cropCurvesToBlack(curves, blackInput) {
  const fraction = blackInput / 100;
  return Object.fromEntries(
    Object.entries(curves)
      .filter(([, curve]) => Array.isArray(curve))
      .map(([channelName, curve]) => {
        if (fraction >= 1) return [channelName, curve.slice()];
        const ink = createPCHIPSpline(curve.map((_, i) => i), curve);
        return [channelName, curve.map((_, i) => Math.max(0, Math.min(TOTAL, Math.round(ink(i * fraction)))))];
      })
  );
}

/**
 * Measurement entry rebased to `blackInput`. Always derived from the readings as loaded,
 * so choices never stack. 100 returns the loaded entry; an unusable step returns null.
 */
export function buildPrintBlackEntry(entry, blackInput) {
  const source = entry?.printBlack?.source || entry;
  if (!source || !Array.isArray(source.originalData) || !Number.isFinite(blackInput)) return null;
  if (blackInput >= 100 - INPUT_EPSILON) return { ...source };

  const kept = source.originalData.filter((point) => point.input <= blackInput + INPUT_EPSILON);
  const keptSteps = averageSteps(kept);
  if (blackInput <= 0 || keptSteps.length < 3) return null;

  const originalData = kept.map((point) => ({
    ...point,
    input: Math.min(100, (point.input / blackInput) * 100)
  }));

  return {
    ...source,
    originalData,
    originalSamples: undefined,
    edited: false,
    printBlack: {
      input: blackInput,
      lab: keptSteps[keptSteps.length - 1].lab,
      ignored: averageSteps(source.originalData).length - keptSteps.length,
      source
    },
    getSmoothingControlPoints(smoothingPercent) {
      const percent = Math.max(0, Math.min(600, Number(smoothingPercent) || 0));
      const samples = rebuildLabSamplesFromOriginal(originalData, {
        normalizationMode: getLabNormalizationMode(),
        widenFactor: mapSmoothingPercentToWiden(percent)
      });
      const controlPointCount = Math.max(3, 21 - Math.floor(percent / 10));
      const xCoords = Array.from({ length: controlPointCount }, (_, i) => i / (controlPointCount - 1));
      return {
        samples: xCoords.map((x) => samples[Math.round(x * 255)]),
        xCoords,
        controlPointCount,
        needsDualTransformation: false
      };
    }
  };
}
