/**
 * Read a quadGEN scan chart from a flatbed scan.
 *
 * Port of the studio prototype (docs/plans/scan-calibration.md): find the ring
 * marks, fit the chart's position with width and height scaled separately,
 * average a disc inside each patch in linear light with specks dropped, refuse
 * a scan whose zones disagree, then fit out the plate's unevenness (and v1's
 * paper-gap lightening) to get one L* per step.
 *
 * Pure functions on a luminance array: no DOM, no app state.
 */

import { SCAN_CHART, STEP_INPUT_PERCENT, getChartCells, getChartMarks } from './scan-chart.js';

const MARK_DIAMETER_IN = (2 * SCAN_CHART.markRadii[0]) / SCAN_CHART.dpi;
const SAMPLE_RADIUS_IN = 0.08;
const MARK_TOLERANCE_IN = 0.05;
const WORK_MAX_SIDE = 1600;
const MIN_ZONE_AGREEMENT = 0.9;
const GAP_DETECT_LSTAR = 4;

export function lstarFromY(y) {
  const t = y > 0.008856 ? Math.cbrt(Math.max(y, 1e-9)) : 7.787 * y + 16 / 116;
  return 116 * t - 16;
}

export function yFromLstar(L) {
  return L > 8 ? ((L + 16) / 116) ** 3 : L / 903.3;
}

/**
 * Convert canvas RGBA (sRGB, already color-managed by the browser) to linear luminance.
 * @returns {{Y: Float32Array, clipped: Uint8Array, width: number, height: number}}
 */
export function rgbaToLuminance(rgba, width, height) {
  const lut = new Float32Array(256);
  for (let i = 0; i < 256; i += 1) {
    const v = i / 255;
    lut[i] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }
  const n = width * height;
  const Y = new Float32Array(n);
  const clipped = new Uint8Array(n);
  for (let i = 0, j = 0; i < n; i += 1, j += 4) {
    const r = rgba[j];
    const g = rgba[j + 1];
    const b = rgba[j + 2];
    Y[i] = 0.2126 * lut[r] + 0.7152 * lut[g] + 0.0722 * lut[b];
    if (r === 255 || g === 255 || b === 255) clipped[i] = 1;
  }
  return { Y, clipped, width, height };
}

// ---------- small numeric helpers ----------

function median(values) {
  const a = Float64Array.from(values).sort();
  const n = a.length;
  if (!n) return NaN;
  return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2;
}

function variance(values) {
  const n = values.length;
  let m = 0;
  for (const v of values) m += v;
  m /= n;
  let s = 0;
  for (const v of values) s += (v - m) ** 2;
  return s / n;
}

function solveLinear(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c += 1) {
    let p = c;
    for (let r = c + 1; r < n; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c];
    if (Math.abs(d) < 1e-12) return null;
    for (let r = c + 1; r < n; r += 1) {
      const f = M[r][c] / d;
      if (f) for (let k = c; k <= n; k += 1) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r -= 1) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k += 1) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x;
}

function invert3(m) {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  if (Math.abs(det) < 1e-12) return null;
  return [
    [(e * i - f * h) / det, (c * h - b * i) / det, (b * f - c * e) / det],
    [(f * g - d * i) / det, (a * i - c * g) / det, (c * d - a * f) / det],
    [(d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det]
  ];
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Affine transform from chart inches to scan pixels: [x, y, 1] · T, T is 3 × 2. */
function applyTransform(T, x, y) {
  return [x * T[0][0] + y * T[1][0] + T[2][0], x * T[0][1] + y * T[1][1] + T[2][1]];
}

// ---------- mark finding ----------

function boxDownsample(Y, w, h, k) {
  if (k <= 1) return { data: Y, width: w, height: h };
  const W = Math.floor(w / k);
  const H = Math.floor(h / k);
  const out = new Float32Array(W * H);
  const inv = 1 / (k * k);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      let s = 0;
      for (let dy = 0; dy < k; dy += 1) {
        const row = (y * k + dy) * w + x * k;
        for (let dx = 0; dx < k; dx += 1) s += Y[row + dx];
      }
      out[y * W + x] = s * inv;
    }
  }
  return { data: out, width: W, height: H };
}

/** 8-connected components of `data < limit`; labels are written into `labels`. */
function labelDark(data, w, h, limit, labels, parent) {
  let next = 1;
  const find = (a) => {
    while (parent[a] !== a) {
      parent[a] = parent[parent[a]];
      a = parent[a];
    }
    return a;
  };
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[Math.max(ra, rb)] = Math.min(ra, rb);
  };
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = y * w + x;
      if (!(data[i] < limit)) {
        labels[i] = 0;
        continue;
      }
      const up = i - w;
      const a = x > 0 ? labels[i - 1] : 0;
      const b = y > 0 && x > 0 ? labels[up - 1] : 0;
      const c = y > 0 ? labels[up] : 0;
      const d = y > 0 && x < w - 1 ? labels[up + 1] : 0;
      let m = a;
      if (b && (!m || b < m)) m = b;
      if (c && (!m || c < m)) m = c;
      if (d && (!m || d < m)) m = d;
      if (!m) {
        parent[next] = next;
        labels[i] = next;
        next += 1;
      } else {
        labels[i] = m;
        if (a && a !== m) union(m, a);
        if (b && b !== m) union(m, b);
        if (c && c !== m) union(m, c);
        if (d && d !== m) union(m, d);
      }
    }
  }
  const stats = new Map();
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = y * w + x;
      if (!labels[i]) continue;
      const r = find(labels[i]);
      labels[i] = r;
      let s = stats.get(r);
      if (!s) stats.set(r, (s = { x0: x, y0: y, x1: x, y1: y, area: 0 }));
      if (x < s.x0) s.x0 = x;
      if (x > s.x1) s.x1 = x;
      if (y > s.y1) s.y1 = y;
      s.area += 1;
    }
  }
  return stats;
}

/** A ring with a white gap and a dark center dot, at any size. */
function isRingMark(id, s, labels, w) {
  const bw = s.x1 - s.x0 + 1;
  const bh = s.y1 - s.y0 + 1;
  const cx = s.x0 + (bw - 1) / 2;
  const cy = s.y0 + (bh - 1) / 2;
  let ringOn = 0;
  let ringN = 0;
  let gapDark = 0;
  let gapN = 0;
  let dotDark = 0;
  let dotN = 0;
  for (let y = s.y0; y <= s.y1; y += 1) {
    for (let x = s.x0; x <= s.x1; x += 1) {
      const q = Math.hypot((x - cx) / (bw / 2), (y - cy) / (bh / 2));
      const l = labels[y * w + x];
      if (q > 0.72 && q < 0.95) { ringN += 1; if (l === id) ringOn += 1; }
      else if (q > 0.4 && q < 0.55) { gapN += 1; if (l) gapDark += 1; }
      else if (q < 0.2) { dotN += 1; if (l) dotDark += 1; }
    }
  }
  return ringN && gapN && dotN && ringOn / ringN >= 0.8 && gapDark / gapN <= 0.45 && dotDark / dotN >= 0.7;
}

/** Ring-mark candidates in full-resolution pixels, merged across thresholds. */
function findMarkCandidates(Y, width, height) {
  const k = Math.max(1, Math.ceil(Math.max(width, height) / WORK_MAX_SIDE));
  const work = boxDownsample(Y, width, height, k);
  const { data, width: w, height: h } = work;
  const labels = new Int32Array(w * h);
  const parent = new Int32Array(w * h + 1);
  const maxSide = Math.min(w, h) / 4;
  const raw = [];
  for (let t = 0; t < 20; t += 1) {
    const th = 0.35 + (t * (0.92 - 0.35)) / 19;
    const stats = labelDark(data, w, h, th ** 2.5, labels, parent);
    for (const [id, s] of stats) {
      const bw = s.x1 - s.x0 + 1;
      const bh = s.y1 - s.y0 + 1;
      if (bw < 9 || bh < 9 || bw > maxSide || bh > maxSide) continue;
      const aspect = bw / bh;
      const fill = s.area / (bw * bh);
      if (aspect <= 0.7 || aspect >= 1.43 || fill <= 0.3 || fill >= 0.72) continue;
      if (!isRingMark(id, s, labels, w)) continue;
      raw.push({
        x: (s.x0 + (bw - 1) / 2 + 0.5) * k - 0.5,
        y: (s.y0 + (bh - 1) / 2 + 0.5) * k - 0.5,
        size: ((bw + bh) / 2) * k
      });
    }
  }
  const groups = [];
  for (const p of raw) {
    const g = groups.find((m) => Math.hypot(m[0].x - p.x, m[0].y - p.y) < 0.354 * p.size);
    if (g) g.push(p);
    else groups.push([p]);
  }
  return groups.map((g) => ({
    x: median(g.map((p) => p.x)),
    y: median(g.map((p) => p.y)),
    size: median(g.map((p) => p.size))
  }));
}

function* combinations(n, r) {
  const idx = Array.from({ length: r }, (_, i) => i);
  while (true) {
    yield idx.slice();
    let i = r - 1;
    while (i >= 0 && idx[i] === n - r + i) i -= 1;
    if (i < 0) return;
    idx[i] += 1;
    for (let j = i + 1; j < r; j += 1) idx[j] = idx[j - 1] + 1;
  }
}

const PERMS3 = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

/**
 * Fit chart marks (inches) to candidate points (pixels) near an expected scale.
 * @returns {{count: number, T: number[][]|null}}
 */
function fitMarks(points, pxPerInch, marks) {
  const n = points.length;
  if (n < 4) return { count: 0, T: null };
  const tris = [];
  for (const t of combinations(marks.length, 3)) {
    const [p, q, r] = t.map((i) => marks[i]);
    const det = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    if (Math.abs(det) > 2.5) tris.push({ t, inv: invert3(t.map((i) => [marks[i][0], marks[i][1], 1])) });
  }
  const countInliers = (T, tol) => {
    let c = 0;
    for (const [mx, my] of marks) {
      const [qx, qy] = applyTransform(T, mx, my);
      for (const p of points) if (Math.hypot(qx - p.x, qy - p.y) < tol) { c += 1; break; }
    }
    return c;
  };
  const triples = [...combinations(n, 3)];
  const rand = mulberry32(0);
  for (let i = triples.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [triples[i], triples[j]] = [triples[j], triples[i]];
  }
  let best = { count: 0, T: null };
  const goal = Math.min(9, n);
  for (const pt of triples.slice(0, 200)) {
    for (const perm of PERMS3) {
      const Q = perm.map((i) => points[pt[i]]);
      for (const { inv } of tris) {
        const T = [0, 1, 2].map((r) => [0, 1].map((c) => inv[r][0] * (c ? Q[0].y : Q[0].x)
          + inv[r][1] * (c ? Q[1].y : Q[1].x) + inv[r][2] * (c ? Q[2].y : Q[2].x)));
        const a = Math.hypot(T[0][0], T[0][1]);
        const b = Math.hypot(T[1][0], T[1][1]);
        if (a < 0.75 * pxPerInch || a > 1.33 * pxPerInch || Math.abs(a / b - 1) >= 0.07) continue;
        if (Math.abs(T[0][0] * T[1][0] + T[0][1] * T[1][1]) >= 0.05 * a * b) continue;
        const c = countInliers(T, MARK_TOLERANCE_IN * (a + b) / 2);
        if (c > best.count) best = { count: c, T };
      }
    }
    if (best.count >= goal) break;
  }
  if (best.count < 4) return { count: best.count, T: null };
  let T = best.T;
  let count = 0;
  for (let it = 0; it < 3; it += 1) {
    const scale = (Math.hypot(T[0][0], T[0][1]) + Math.hypot(T[1][0], T[1][1])) / 2;
    const pairs = [];
    for (const [mx, my] of marks) {
      const [qx, qy] = applyTransform(T, mx, my);
      let bestP = null;
      let bestD = Infinity;
      for (const p of points) {
        const d = Math.hypot(qx - p.x, qy - p.y);
        if (d < bestD) { bestD = d; bestP = p; }
      }
      if (bestD < MARK_TOLERANCE_IN * scale) pairs.push([mx, my, bestP]);
    }
    count = pairs.length;
    if (count < 4) return { count, T: null };
    const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    const bx = [0, 0, 0];
    const by = [0, 0, 0];
    for (const [mx, my, p] of pairs) {
      const row = [mx, my, 1];
      for (let r = 0; r < 3; r += 1) {
        for (let c = 0; c < 3; c += 1) A[r][c] += row[r] * row[c];
        bx[r] += row[r] * p.x;
        by[r] += row[r] * p.y;
      }
    }
    const sx = solveLinear(A, bx);
    const sy = solveLinear(A, by);
    if (!sx || !sy) return { count, T: null };
    T = [[sx[0], sy[0]], [sx[1], sy[1]], [sx[2], sy[2]]];
  }
  return { count, T };
}

// ---------- sampling ----------

function sampleDisc(Y, clipped, width, height, cx, cy, r) {
  const x0 = Math.floor(cx - r);
  const y0 = Math.floor(cy - r);
  const x1 = Math.ceil(cx + r);
  const y1 = Math.ceil(cy + r);
  if (x0 < 0 || y0 < 0 || x1 >= width || y1 >= height) return null;
  const z = [];
  let clip = 0;
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) continue;
      const i = y * width + x;
      z.push(Y[i]);
      if (clipped && clipped[i]) clip += 1;
    }
  }
  const m = median(z);
  const s = 1.48 * median(z.map((v) => Math.abs(v - m))) + 1e-6;
  let sum = 0;
  let n = 0;
  for (const v of z) if (Math.abs(v - m) < 5 * s) { sum += v; n += 1; }
  return { Y: sum / n, clippedFraction: clip / z.length };
}

/**
 * The scan's own L* (before flare) of a disc anywhere in a luminance image, read as a chart patch is:
 * for a reference, such as a step wedge or gray scale, scanned beside the print.
 * @returns {{L: number, clippedFraction: number} | null} null when the disc runs off the image
 */
export function readSpot(image, x, y, r) {
  const s = sampleDisc(image.Y, image.clipped, image.width, image.height, x, y, r);
  return s && { L: lstarFromY(s.Y), clippedFraction: s.clippedFraction };
}

function nearestY(Y, width, height, x, y) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= width || yi >= height) return NaN;
  return Y[yi * width + xi];
}

/**
 * v1 has paper gaps between patches in zones 1, 4 and 5. Compare the line between two
 * dark neighbors with the patches on either side, against the same in touching zones.
 */
function detectPaperGaps(Y, width, height, T, cells, L) {
  const chart = SCAN_CHART;
  const gapZones = new Set(chart.v1GapZones);
  const paper = L.reduce((a, b) => Math.max(a, b), -Infinity);
  const deltas = { gap: [], touch: [] };
  for (let i = 0; i < cells.length - 1; i += 1) {
    const a = cells[i];
    const b = cells[i + 1];
    if (a.row !== b.row || a.zone !== b.zone) continue;
    if (L[i] > paper - 30 || L[i + 1] > paper - 30) continue;
    const xIn = (chart.border + (a.col + 1) * chart.cell) / chart.dpi;
    const line = [];
    for (let t = 0.2; t <= 0.81; t += 0.075) {
      const yIn = (chart.border + (a.row + t) * chart.cell) / chart.dpi;
      const [px, py] = applyTransform(T, xIn, yIn);
      line.push(nearestY(Y, width, height, px, py));
    }
    const d = lstarFromY(median(line.filter(Number.isFinite))) - (L[i] + L[i + 1]) / 2;
    if (Number.isFinite(d)) (gapZones.has(a.zone) ? deltas.gap : deltas.touch).push(d);
  }
  if (deltas.gap.length < 5 || deltas.touch.length < 5) return false;
  return median(deltas.gap) - median(deltas.touch) > GAP_DETECT_LSTAR;
}

// ---------- plate fit ----------

function positionTerms(x, y) {
  const W = SCAN_CHART.width / SCAN_CHART.dpi;
  const H = SCAN_CHART.height / SCAN_CHART.dpi;
  const u = (x - W / 2) / (W / 2);
  const v = (y - H / 2) / (H / 2);
  return [u, v, u * u - 0.33, v * v - 0.33, u * v, u ** 3 - 0.6 * u, v ** 3 - 0.6 * v];
}

/**
 * One L* per step with the plate's unevenness fitted out (and v1's gap lightening).
 * Robust: patches far from the fit are down-weighted. Uneven-plate terms apply in
 * proportion to how dark a step is, so paper stays as read.
 */
function fitSteps(L, cells, { gapZones = [] } = {}) {
  const nSteps = STEP_INPUT_PERCENT.length;
  const med = Array.from({ length: nSteps }, (_, k) => median(cells.flatMap((c, i) => (c.step === k ? [L[i]] : []))));
  const span = med[0] - med[nSteps - 1];
  const gapSet = new Set(gapZones);
  const rows = cells.map((c) => {
    const t = Math.min(1, Math.max(0, (med[0] - med[c.step]) / span));
    const w = Math.min(1, t / 0.15);
    const extra = positionTerms(c.x, c.y).map((v) => v * w);
    if (gapSet.size) extra.push(gapSet.has(c.zone) ? w : 0);
    return extra;
  });
  const nExtra = rows[0].length;
  const P = nSteps + nExtra;
  let ww = new Array(cells.length).fill(1);
  let p = null;
  let resid = null;
  let scale = 0;
  for (let it = 0; it < 6; it += 1) {
    const A = Array.from({ length: P }, () => new Array(P).fill(0));
    const b = new Array(P).fill(0);
    cells.forEach((c, i) => {
      const idx = [c.step, ...rows[i].map((_, j) => nSteps + j)];
      const val = [1, ...rows[i]];
      for (let r = 0; r < idx.length; r += 1) {
        b[idx[r]] += ww[i] * val[r] * L[i];
        for (let s = 0; s < idx.length; s += 1) A[idx[r]][idx[s]] += ww[i] * val[r] * val[s];
      }
    });
    for (let j = nSteps; j < P; j += 1) A[j][j] += 0.5;
    p = solveLinear(A, b);
    resid = cells.map((c, i) => L[i] - p[c.step] - rows[i].reduce((s, v, j) => s + v * p[nSteps + j], 0));
    scale = 1.48 * median(resid.map(Math.abs)) + 1e-6;
    ww = resid.map((r) => 1 / Math.max(1, Math.abs(r) / (2.5 * scale)));
  }
  return {
    steps: p.slice(0, nSteps),
    plateTerms: p.slice(nSteps, nSteps + 7),
    gapOffset: gapSet.size ? p[P - 1] : 0,
    residuals: resid,
    weights: ww,
    residualScale: scale
  };
}

const REVERSED_REASON = 'This scan is reversed: light rings on a dark ground. If it is the film, scan the finished print instead. '
  + 'If it is a print, its film was made from the chart without inverting it, or inverted twice: for a digital negative, '
  + 'print the inverted chart (Download Inverted Chart) as it is.';

/** Fit the chart's marks to candidates of the most common sizes. @returns {{count: number, T: number[][] | null}} */
function matchMarks(candidates, marksIn) {
  const sizes = candidates.map((c) => c.size).sort((a, b) => a - b);
  const clusters = [];
  for (const s of sizes) {
    const last = clusters[clusters.length - 1];
    if (last && s / last[0] < 1.2) last.push(s);
    else clusters.push([s]);
  }
  clusters.sort((a, b) => b.length - a.length);
  let fit = { count: 0, T: null };
  for (const cl of clusters.slice(0, 3)) {
    fit = fitMarks(candidates, median(cl) / MARK_DIAMETER_IN, marksIn);
    if (fit.T) break;
  }
  return fit;
}

function trimFlare(values, flarePercent, paperY) {
  if (!(flarePercent > 0)) return values;
  return values.map((L) => lstarFromY(Math.max(yFromLstar(L) - (flarePercent / 100) * paperY, 1e-5)));
}

// ---------- entry point ----------

/**
 * Read a scan of the chart.
 * @param {{Y: Float32Array, width: number, height: number, clipped?: Uint8Array}} image linear luminance
 * @param {{flarePercent?: number}} [options] flarePercent: scanner stray light, percent of paper
 */
export function readScanChart(image, { flarePercent = 0 } = {}) {
  const { Y, width, height, clipped = null } = image;
  const marksIn = getChartMarks();
  const cells = getChartCells();
  const candidates = findMarkCandidates(Y, width, height);
  const base = { ok: false, candidates, marks: [], patches: [], steps: [], warnings: [] };

  const fit = matchMarks(candidates, marksIn);
  if (!fit.T) {
    // Light rings on a dark ground: the film itself, or a print from a film that was not inverted.
    const reversed = Y.map((v) => 1 - v);
    if (matchMarks(findMarkCandidates(reversed, width, height), marksIn).T) {
      return { ...base, reversed: true, reason: REVERSED_REASON };
    }
    const found = fit.count > 0 ? `Only ${fit.count} of the chart's 10 marks could be matched, and 4 are needed.` : 'No chart marks were found.';
    return { ...base, reason: `${found} Check that the whole quadGEN scan chart is in the scan.` };
  }
  const T = fit.T;
  const sx = Math.hypot(T[0][0], T[0][1]);
  const sy = Math.hypot(T[1][0], T[1][1]);
  const pxPerInch = (sx + sy) / 2;
  const marks = marksIn.map(([mx, my]) => {
    const [x, y] = applyTransform(T, mx, my);
    const found = candidates.some((c) => Math.hypot(c.x - x, c.y - y) < MARK_TOLERANCE_IN * pxPerInch);
    return { x, y, found };
  });
  const geometry = {
    pxPerInch,
    aspect: sx / sy,
    rotationDeg: (Math.atan2(T[0][1], T[0][0]) * 180) / Math.PI,
    mirrored: T[0][0] * T[1][1] - T[0][1] * T[1][0] < 0
  };

  const r = SAMPLE_RADIUS_IN * pxPerInch;
  const samples = cells.map((c) => {
    const [x, y] = applyTransform(T, c.x, c.y);
    return { ...c, px: x, py: y, r, sample: sampleDisc(Y, clipped, width, height, x, y, r) };
  });
  const withMarks = { ...base, marks, geometry, transform: T };
  if (samples.some((s) => !s.sample)) {
    return { ...withMarks, reason: 'Part of the chart runs off the edge of the scan.' };
  }
  const L = samples.map((s) => lstarFromY(s.sample.Y));
  const patchesRaw = samples.map((s, i) => ({
    x: s.px, y: s.py, r: s.r, step: s.step, zone: s.zone, row: s.row, col: s.col,
    input: STEP_INPUT_PERCENT[s.step], L: L[i], clippedFraction: s.sample.clippedFraction
  }));

  // Every zone holds every step: each zone must match the others step for step.
  let agreement = Infinity;
  for (let z = 1; z <= 6; z += 1) {
    const inZone = cells.map((c) => c.zone === z);
    const other = STEP_INPUT_PERCENT.map((_, k) => median(cells.flatMap((c, i) => (c.step === k && !inZone[i] ? [L[i]] : []))));
    const own = cells.flatMap((c, i) => (inZone[i] ? [L[i]] : []));
    const diff = cells.flatMap((c, i) => (inZone[i] ? [L[i] - other[c.step]] : []));
    agreement = Math.min(agreement, 1 - variance(diff) / variance(own));
  }
  const withPatches = { ...withMarks, patches: patchesRaw, zoneAgreement: agreement };
  if (agreement < MIN_ZONE_AGREEMENT) {
    return { ...withPatches, reason: `The six zones disagree (agreement ${agreement.toFixed(2)}, needs ${MIN_ZONE_AGREEMENT}). This may not be a quadGEN scan chart, or the scan is damaged.` };
  }
  const med = STEP_INPUT_PERCENT.map((_, k) => median(cells.flatMap((c, i) => (c.step === k ? [L[i]] : []))));
  let sxy = 0; let sxx = 0; let syy = 0;
  const mk = (STEP_INPUT_PERCENT.length - 1) / 2;
  const mm = med.reduce((a, b) => a + b, 0) / med.length;
  med.forEach((v, k) => { sxy += (k - mk) * (v - mm); sxx += (k - mk) ** 2; syy += (v - mm) ** 2; });
  if (med[0] - med[med.length - 1] < 5 || sxy / Math.sqrt(sxx * syy) > -0.8) {
    return { ...withPatches, reason: 'The steps do not get darker from paper to black. Check that the right chart was scanned.' };
  }

  const gapped = detectPaperGaps(Y, width, height, T, cells, L);
  const fitResult = fitSteps(L, cells, { gapZones: gapped ? SCAN_CHART.v1GapZones : [] });
  const paperY = Math.max(...fitResult.steps.map(yFromLstar));
  const stepL = trimFlare(fitResult.steps, flarePercent, paperY);
  const patchFitted = patchesRaw.map((p, i) => fitResult.steps[p.step] + fitResult.residuals[i]);
  const patchTrimmed = trimFlare(patchFitted, flarePercent, paperY);
  const patches = patchesRaw.map((p, i) => ({
    ...p,
    Lcorrected: patchTrimmed[i],
    weight: fitResult.weights[i],
    plateOffset: positionTerms(cells[i].x, cells[i].y).reduce((s, v, j) => s + v * fitResult.plateTerms[j], 0)
  }));
  const steps = STEP_INPUT_PERCENT.map((input, k) => ({
    input,
    L: stepL[k],
    copies: patches.filter((p) => p.step === k).map((p) => p.Lcorrected)
  }));

  const warnings = [];
  const clippedPatches = patches.filter((p) => p.clippedFraction > 0.01).length;
  if (clippedPatches) warnings.push(`${clippedPatches} patches have clipped highlights. Turn off automatic exposure or lower the scanner's brightness.`);
  const outliers = patches.filter((p) => p.weight < 0.5).length;
  if (outliers > 12) warnings.push(`${outliers} patches read far from their copies (dust, scratches, or uneven coating, inking or wiping).`);

  return {
    ...withPatches,
    ok: true,
    reason: '',
    chartVersion: gapped ? 'v1' : 'v2',
    patches,
    steps,
    plate: { terms: fitResult.plateTerms, gapOffset: fitResult.gapOffset },
    // The paper's luminance before flare is trimmed: the flare is a percent of it.
    paperY,
    precision: fitResult.residualScale / Math.sqrt(6),
    warnings
  };
}
