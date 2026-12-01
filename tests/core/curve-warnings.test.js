import { describe, expect, it } from 'vitest';
import { collectCurveWarnings } from '../../src/js/core/curve-warnings.js';

const curve = (shape) => Array.from({ length: 256 }, (_, i) => Math.round(20000 * shape(i / 255)));
const warn = (shapes) => collectCurveWarnings(Object.entries(shapes).map(([channelName, shape]) => (
  { channelName, curve: curve(shape), currentEnd: 20000 }
)));
const rise = (t) => t;
const bell = (t) => Math.sin(Math.PI * t);
const clipped = (t) => Math.min(1, t * 2);

describe('collectCurveWarnings', () => {
  it('says where a channel stays at its ink limit, not that it uses 99% ink', () => {
    expect(warn({ K: clipped })).toEqual(['K stays at its ink limit from 49.8% input']);
  });

  it('does not warn about a bell channel, which reaches its limit and falls away', () => {
    expect(warn({ C: bell, LK: (t) => bell(Math.min(1, t * 2)) })).toEqual([]);
  });

  it('does not warn about a channel that only reaches its limit at the end', () => {
    expect(warn({ K: rise })).toEqual([]);
  });

  it('names each clipped channel once', () => {
    expect(warn({ K: clipped, C: bell, LK: clipped })).toEqual([
      'K stays at its ink limit from 49.8% input',
      'LK stays at its ink limit from 49.8% input'
    ]);
  });
});
