// Warnings about corrected curves, shown when a correction is applied.

const AT_LIMIT = 0.995;
const LAST_SAMPLE = 255;

/**
 * Names each channel whose curve reaches its ink limit early and stays there, so its shadows are clipped.
 * A channel that peaks and falls away, such as a bell, is doing its job.
 * @param {Array<{channelName: string, curve: number[], currentEnd: number}>} entries
 * @returns {string[]}
 */
export function collectCurveWarnings(entries) {
    const warnings = [];
    entries.forEach(({ channelName, curve, currentEnd } = {}) => {
        const limit = Number(currentEnd) || 0;
        if (!Array.isArray(curve) || limit <= 0) return;
        let start = curve.length;
        while (start > 0 && curve[start - 1] >= limit * AT_LIMIT) start -= 1;
        const percent = (start / LAST_SAMPLE) * 100;
        if (start < curve.length && percent < 95) {
            warnings.push(`${channelName} stays at its ink limit from ${percent.toFixed(1)}% input`);
        }
    });
    return warnings;
}
