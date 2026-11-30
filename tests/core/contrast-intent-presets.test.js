import { describe, expect, it } from 'vitest';
import { CONTRAST_INTENT_PRESETS } from '../../src/js/core/config.js';

describe('contrast intent presets', () => {
    // A flat preset turns a measurement correction into solid black or paper white.
    it.each(Object.keys(CONTRAST_INTENT_PRESETS))('%s runs from 0 to 1, always rising', (id) => {
        const { curveFunction } = CONTRAST_INTENT_PRESETS[id];
        const values = Array.from({ length: 256 }, (_, i) => curveFunction(i / 255));
        expect(values[0]).toBeCloseTo(0, 6);
        expect(values[255]).toBeCloseTo(1, 6);
        for (let i = 1; i < values.length; i += 1) {
            expect(values[i]).toBeGreaterThan(values[i - 1]);
        }
    });
});
