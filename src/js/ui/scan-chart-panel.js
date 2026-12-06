// Scan Chart tab of the Measure Chart dialog: open flatbed scans of the
// quadGEN scan chart, one per print, show what was read, and hand every
// print's 40 step readings to the same correction path as manual L* entry.

import { readScanChart, readSpot, rgbaToLuminance } from '../scan/scan-chart-reader.js';
import { combineScanReadings, SUSPECT_RMS_LSTAR } from '../scan/scan-chart-combine.js';
import { fitScannerFlare } from '../scan/scan-flare-fit.js';
import { SCAN_CHART, SCAN_CHART_FILENAME, SCAN_CHART_INVERTED_FILENAME, encodeScanChartTiff } from '../scan/scan-chart.js';
import { downloadFile } from '../files/file-operations.js';

const FLARE_STORAGE_KEY = 'quadgen.scanFlarePercent';
const MAX_FLARE_PERCENT = 10;
// A fitted flare that leaves a reading further off than this (L*) is probably a misread patch.
const MISREAD_LSTAR = 1.5;
const MAX_PIXELS = 80e6;
// How far (in sampling radii) a spot read off the chart must be from the nearest patch's centre.
const SPOT_CLEARANCE = 3;
const MARK_RADIUS_IN = SCAN_CHART.markRadii[0] / SCAN_CHART.dpi;
const SVG_NS = 'http://www.w3.org/2000/svg';
const COLORS = {
  patch: '#06b6d4',
  outlier: '#f59e0b',
  bad: '#ef4444',
  mark: '#16a34a',
  candidate: '#eab308',
  lighter: [239, 68, 68],
  darker: [59, 130, 246],
  fit: '#2563eb',
  measured: '#d946ef'
};

const el = {};
// One entry per opened scan: { id, name, bitmap, result }. The selected one is shown. The
// luminance image is not kept (it is several bytes per pixel); a flare change re-reads it from the bitmap.
let scans = [];
// Files added while earlier ones are being read wait here.
let queue = [];
let selectedId = null;
let nextId = 1;
let busy = false;
let hover = null;
// While measuring flare, the spot under the pointer when it is off the chart: { spot: true, x, y, r, L, clippedFraction }.
let hoverSpot = null;
let viewScale = 0;
// After the list is rebuilt, keep keyboard focus in place: 'selected' row or the Add Scans button.
let focusAfterRender = null;
let notifyChange = () => {};
// Instrument readings for working out the flare, each tied to one patch of one scan:
// { id, scanId, scanName, patchIndex, input, zone, scanL (before flare), paperY, instrumentL },
// or to a spot off the chart, with spot: { x, y, r, number } in place of patchIndex, input and zone.
let flareReadings = [];
let nextReadingId = 1;
let suggestedFlare = null;

const selectedScan = () => scans.find((s) => s.id === selectedId) || null;
const readScans = () => scans.filter((s) => s.result?.ok);
const combineRead = (list) => combineScanReadings(list.map((s) => ({ name: s.name, steps: s.result.steps })));
const refusal = (reason) => ({ ok: false, reason, marks: [], patches: [], steps: [], warnings: [], candidates: [] });

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

function loadFlare() {
  try {
    const v = parseFloat(window.localStorage.getItem(FLARE_STORAGE_KEY));
    return Number.isFinite(v) && v >= 0 && v <= 10 ? v : 0;
  } catch {
    return 0;
  }
}

function currentFlare() {
  const v = parseFloat(el.flare?.value);
  return Number.isFinite(v) ? Math.min(10, Math.max(0, v)) : 0;
}

function setStatus(text, tone = 'info') {
  if (!el.status) return;
  el.status.textContent = text;
  el.status.classList.toggle('text-red-600', tone === 'error');
  el.status.classList.toggle('text-gray-700', tone !== 'error');
}

function luminanceOf(bitmap) {
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('the browser could not make a canvas this large');
  ctx.drawImage(bitmap, 0, 0);
  const { data } = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
  return rgbaToLuminance(data, bitmap.width, bitmap.height);
}

function readBitmap(bitmap) {
  let image;
  try {
    image = luminanceOf(bitmap);
  } catch {
    return refusal(`This browser cannot read a scan this large (${bitmap.width} × ${bitmap.height} pixels). Scan at 300 dpi or less.`);
  }
  try {
    return readScanChart(image, { flarePercent: currentFlare() });
  } catch (error) {
    return refusal(`Could not read the scan: ${error.message}`);
  }
}

async function openScan(file) {
  const entry = { id: nextId++, name: file.name, bitmap: null, result: null };
  setStatus(`Reading ${file.name}…`);
  await nextFrame();
  let bitmap = null;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    entry.result = refusal(`This browser cannot open ${file.name}. Save the scan as PNG or JPEG.`);
  }
  if (bitmap && bitmap.width * bitmap.height > MAX_PIXELS) {
    entry.result = refusal(`${file.name} is too large to read here (${bitmap.width} × ${bitmap.height} pixels). Scan at 300 dpi or less.`);
    bitmap.close?.();
    bitmap = null;
  }
  if (bitmap) {
    entry.bitmap = bitmap;
    entry.result = readBitmap(bitmap);
  }
  scans.push(entry);
  selectedId = entry.id;
  hover = null;
  hoverSpot = null;
}

async function addScanFiles(files) {
  queue.push(...files);
  if (busy || !queue.length) return;
  // Nothing may be applied while scans are being read.
  busy = true;
  notifyChange();
  try {
    while (queue.length) {
      const file = queue.shift();
      try {
        await openScan(file);
      } catch (error) {
        scans.push({ id: nextId++, name: file.name, bitmap: null, result: refusal(`Could not read ${file.name}: ${error.message}`) });
        selectedId = scans[scans.length - 1].id;
      }
    }
  } finally {
    busy = false;
    render();
    notifyChange();
  }
}

function rereadAll() {
  scans.forEach((s) => {
    if (s.bitmap) s.result = readBitmap(s.bitmap);
  });
  hover = null;
  hoverSpot = null;
  render();
  notifyChange();
}

function removeScan(id) {
  const index = scans.findIndex((s) => s.id === id);
  if (index < 0 || busy) return;
  scans[index].bitmap?.close?.();
  scans.splice(index, 1);
  if (selectedId === id) selectedId = scans[Math.min(index, scans.length - 1)]?.id ?? null;
  hover = null;
  hoverSpot = null;
  focusAfterRender = scans.length ? 'selected' : 'open';
  render();
  notifyChange();
}

function removeAllScans() {
  if (busy) return;
  scans.forEach((s) => s.bitmap?.close?.());
  scans = [];
  selectedId = null;
  hover = null;
  hoverSpot = null;
  focusAfterRender = 'open';
  render();
  notifyChange();
}

function selectScan(id) {
  if (id === selectedId) return;
  selectedId = id;
  hover = null;
  hoverSpot = null;
  focusAfterRender = 'selected';
  render();
}

// ---------- drawing ----------

function draw() {
  const { canvas } = el;
  if (!canvas) return;
  const box = el.drop.getBoundingClientRect();
  const scan = selectedScan();
  const bitmap = scan?.bitmap;
  el.empty.classList.toggle('hidden', !!bitmap);
  if (!bitmap || box.width === 0 || box.height === 0) {
    canvas.width = 0;
    canvas.height = 0;
    viewScale = 0;
    return;
  }
  const pad = 8;
  const { width: bw, height: bh } = bitmap;
  const scale = Math.min((box.width - 2 * pad) / bw, (box.height - 2 * pad) / bh);
  const cssW = Math.max(1, Math.floor(bw * scale));
  const cssH = Math.max(1, Math.floor(bh * scale));
  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  viewScale = scale;

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0);
  const r = scan.result;
  if (!r) return;
  const px = 1 / scale;
  const circle = (x, y, radius) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
  };

  if (r.ok && el.showPlate?.checked) {
    for (const p of r.patches) {
      const strength = Math.min(1, Math.abs(p.plateOffset) / 2);
      const [cr, cg, cb] = p.plateOffset > 0 ? COLORS.lighter : COLORS.darker;
      ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${0.15 + 0.6 * strength})`;
      circle(p.x, p.y, p.r * 1.3);
      ctx.fill();
    }
  }

  for (const p of r.patches) {
    const outlier = r.ok && p.weight < 0.5;
    const clipped = p.clippedFraction > 0.01;
    ctx.strokeStyle = !r.ok || clipped ? COLORS.bad : outlier ? COLORS.outlier : COLORS.patch;
    ctx.lineWidth = (outlier || clipped ? 2.25 : 1.25) * px;
    circle(p.x, p.y, p.r);
    ctx.stroke();
  }

  if (measuring()) {
    for (const reading of flareReadings.filter((f) => f.scanId === scan.id)) {
      const p = reading.spot || r.patches[reading.patchIndex];
      if (!p) continue;
      ctx.lineWidth = 3 * px;
      ctx.strokeStyle = COLORS.measured;
      circle(p.x, p.y, p.r + 6 * px);
      ctx.stroke();
      if (reading.spot) {
        ctx.font = `bold ${13 * px}px sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3 * px;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fillStyle = COLORS.measured;
        const label = String(reading.spot.number);
        // Beside the ring, on whichever side keeps the number on the scan.
        const right = p.x + p.r + 10 * px + ctx.measureText(label).width < bitmap.width;
        ctx.textAlign = right ? 'left' : 'right';
        const lx = right ? p.x + p.r + 10 * px : p.x - p.r - 10 * px;
        ctx.strokeText(label, lx, p.y);
        ctx.fillText(label, lx, p.y);
        ctx.textAlign = 'left';
      }
    }
  }

  if (hoverSpot) {
    ctx.lineWidth = 4 * px;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    circle(hoverSpot.x, hoverSpot.y, hoverSpot.r);
    ctx.stroke();
    ctx.lineWidth = 2 * px;
    ctx.strokeStyle = '#111827';
    circle(hoverSpot.x, hoverSpot.y, hoverSpot.r);
    ctx.stroke();
  }

  if (hover) {
    for (const p of r.patches.filter((q) => q.step === hover.step)) {
      ctx.lineWidth = 4 * px;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      circle(p.x, p.y, p.r + 3 * px);
      ctx.stroke();
      ctx.lineWidth = 2 * px;
      ctx.strokeStyle = '#111827';
      circle(p.x, p.y, p.r + 3 * px);
      ctx.stroke();
    }
  }

  const markRadius = MARK_RADIUS_IN * (r.geometry?.pxPerInch || 0) * 1.3;
  for (const m of r.marks) {
    ctx.setLineDash(m.found ? [] : [6 * px, 4 * px]);
    ctx.strokeStyle = m.found ? COLORS.mark : COLORS.bad;
    ctx.lineWidth = 2.5 * px;
    circle(m.x, m.y, markRadius);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  if (!r.marks.length) {
    ctx.strokeStyle = COLORS.candidate;
    ctx.lineWidth = 2 * px;
    for (const c of r.candidates || []) {
      const s = c.size * 0.7;
      ctx.beginPath();
      ctx.moveTo(c.x - s, c.y);
      ctx.lineTo(c.x + s, c.y);
      ctx.moveTo(c.x, c.y - s);
      ctx.lineTo(c.x, c.y + s);
      ctx.stroke();
    }
  }
}

function svg(tag, attrs, parent) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
  parent.appendChild(node);
  return node;
}

function drawPlot() {
  const plot = el.plot;
  if (!plot) return;
  plot.replaceChildren();
  const read = readScans();
  const r = selectedScan()?.result;
  const W = 320;
  const H = 220;
  const m = { l: 30, r: 8, t: 8, b: 22 };
  svg('rect', { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, fill: 'none', stroke: 'currentColor', 'stroke-opacity': 0.3 }, plot);
  if (!read.length) {
    const t = svg('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle', 'font-size': 11, fill: 'currentColor', opacity: 0.6 }, plot);
    t.textContent = 'Step readings appear here';
    return;
  }
  const steps = read.length > 1 ? combineRead(read).steps : read[0].result.steps;
  const all = read.flatMap((s) => s.result.steps.map((step) => step.L));
  if (r?.ok) all.push(...r.steps.flatMap((s) => s.copies));
  const lo = Math.floor(Math.min(...all) - 2);
  const hi = Math.ceil(Math.max(...all) + 1);
  const X = (v) => m.l + (v / 100) * (W - m.l - m.r);
  const Yp = (L) => m.t + ((hi - L) / (hi - lo)) * (H - m.t - m.b);
  const line = (list) => list.map((s) => `${X(s.input).toFixed(1)},${Yp(s.L).toFixed(1)}`).join(' ');
  for (let L = Math.ceil(lo / 20) * 20; L <= hi; L += 20) {
    svg('line', { x1: m.l, x2: W - m.r, y1: Yp(L), y2: Yp(L), stroke: 'currentColor', 'stroke-opacity': 0.12 }, plot);
    const t = svg('text', { x: m.l - 4, y: Yp(L) + 3, 'text-anchor': 'end', 'font-size': 9, fill: 'currentColor', opacity: 0.7 }, plot);
    t.textContent = String(L);
  }
  for (const v of [0, 25, 50, 75, 100]) {
    const anchor = v === 0 ? 'start' : v === 100 ? 'end' : 'middle';
    const t = svg('text', { x: X(v), y: H - 8, 'text-anchor': anchor, 'font-size': 9, fill: 'currentColor', opacity: 0.7 }, plot);
    t.textContent = `${v}%`;
  }
  const first = steps[0];
  const last = steps[steps.length - 1];
  svg('line', { x1: X(0), y1: Yp(first.L), x2: X(100), y2: Yp(last.L), stroke: 'currentColor', 'stroke-opacity': 0.5, 'stroke-dasharray': '4 3' }, plot);
  if (r?.ok) {
    for (const s of r.steps) {
      for (const c of s.copies) svg('circle', { cx: X(s.input), cy: Yp(c), r: 1.6, fill: 'currentColor', 'fill-opacity': 0.3 }, plot);
    }
  }
  if (read.length > 1) {
    for (const s of read) svg('polyline', { points: line(s.result.steps), fill: 'none', stroke: 'currentColor', 'stroke-opacity': 0.35, 'stroke-width': 1 }, plot);
  }
  svg('polyline', { points: line(steps), fill: 'none', stroke: COLORS.fit, 'stroke-width': 1.5 }, plot);
}

function describeOffset(entry, count) {
  if (entry.offset === null) return '';
  const size = Math.abs(entry.offset).toFixed(1);
  const side = size === '0.0' ? 'level with' : entry.offset > 0 ? `${size} L* lighter than` : `${size} L* darker than`;
  return `${side} ${count === 2 ? 'the other print' : 'the others'}, rms ${entry.rms.toFixed(1)}`;
}

function renderList() {
  if (!el.list) return;
  el.list.replaceChildren();
  el.list.classList.toggle('hidden', scans.length === 0);
  el.clear?.classList.toggle('hidden', scans.length < 2);
  const read = readScans();
  const statsById = new Map(read.length > 1 ? combineRead(read).scans.map((c, i) => [read[i].id, c]) : []);
  for (const s of scans) {
    const li = document.createElement('li');
    const selected = s.id === selectedId;
    li.className = `flex items-center gap-2 rounded border px-2 py-1 ${selected ? 'border-gray-500 bg-gray-50' : 'border-gray-200'}`;
    const pick = document.createElement('button');
    pick.type = 'button';
    pick.className = 'flex flex-1 min-w-0 items-baseline text-left';
    pick.setAttribute('aria-pressed', String(selected));
    pick.dataset.scanId = String(s.id);
    pick.title = s.name;
    const name = document.createElement('span');
    name.className = `truncate ${selected ? 'font-semibold' : 'font-medium'}`;
    name.textContent = s.name;
    const note = document.createElement('span');
    const stats = statsById.get(s.id);
    if (!s.result?.ok) {
      note.className = 'shrink-0 whitespace-pre text-red-600';
      note.textContent = ' · not read';
    } else if (stats?.suspect) {
      note.className = 'shrink-0 whitespace-pre text-amber-700';
      note.textContent = ` · ${describeOffset(stats, read.length)}: check this print`;
    } else {
      note.className = 'shrink-0 whitespace-pre text-gray-600';
      note.textContent = stats ? ` · ${describeOffset(stats, read.length)}` : ' · read';
    }
    pick.append(name, note);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'px-1 text-gray-500 hover:text-red-600';
    remove.setAttribute('aria-label', `Remove ${s.name}`);
    remove.dataset.removeId = String(s.id);
    remove.textContent = '×';
    li.append(pick, remove);
    el.list.appendChild(li);
  }
}

function renderSummary() {
  const r = selectedScan()?.result;
  el.summary.replaceChildren();
  el.warnings.replaceChildren();
  const rows = [];
  if (r?.marks.length) {
    rows.push(['Marks', `${r.marks.filter((m) => m.found).length} of ${r.marks.length} found`]);
    if (Number.isFinite(r.zoneAgreement)) rows.push(['Zones agree', r.zoneAgreement.toFixed(3)]);
    if (r.geometry) {
      rows.push(['Position', `turned ${r.geometry.rotationDeg.toFixed(1)}°${r.geometry.mirrored ? ', mirrored' : ''}`]);
      rows.push(['Resolution', `${Math.round(r.geometry.pxPerInch)} pixels per inch`]);
    }
    if (r.ok) {
      rows.unshift(['Chart', r.chartVersion === 'v1'
        ? `v1: paper gaps read ${r.plate.gapOffset.toFixed(2)} L* light, fitted out`
        : 'v2']);
      const offsets = r.patches.map((p) => p.plateOffset);
      rows.push(['Evenness', `uneven by ${(Math.max(...offsets) - Math.min(...offsets)).toFixed(1)} L* across the chart, fitted out`]);
      rows.push(['Each step', `± ${r.precision.toFixed(2)} L*`]);
      rows.push(['Paper, black', `L* ${r.steps[0].L.toFixed(1)}, ${r.steps[r.steps.length - 1].L.toFixed(1)}`]);
    }
  }
  const read = readScans();
  const notes = [...(r?.warnings || [])];
  if (read.length > 1) {
    const c = combineRead(read);
    rows.push(['Combined', `${read.length} prints; paper L* ${c.steps[0].L.toFixed(1)}, black ${c.steps[c.steps.length - 1].L.toFixed(1)}`]);
    rows.push(['Between prints', `± ${c.spread.toFixed(2)} L* (standard deviation)`]);
    c.scans.filter((s) => s.suspect).forEach((s) => notes.push(`${s.name} differs from the other prints by ${s.rms.toFixed(1)} L* (rms). Check that print, or remove it.`));
    if (read.length === 2 && c.scans[0].rms > SUSPECT_RMS_LSTAR) {
      notes.push(`The two prints differ by ${c.scans[0].rms.toFixed(1)} L* (rms). Add a third print to see which one is off.`);
    }
    c.samePrint.forEach(([a, b]) => notes.push(`${a} and ${b} look like the same print scanned twice. Only separate prints improve the average.`));
  }
  const flare = currentFlare();
  if (read.length && flare > 0) rows.push(['Flare trim', `${flare}% of paper`]);
  for (const [k, v] of rows) {
    const dt = document.createElement('dt');
    dt.className = 'font-medium';
    dt.textContent = k;
    const dd = document.createElement('dd');
    dd.textContent = v;
    el.summary.append(dt, dd);
  }
  for (const w of notes) {
    const li = document.createElement('li');
    li.textContent = w;
    el.warnings.appendChild(li);
  }
}

function showHoverText() {
  if (!el.hover) return;
  const p = hover;
  const r = selectedScan()?.result;
  if (hoverSpot && r) {
    const parts = ['Off the chart', `L* ${hoverSpot.L.toFixed(1)}`];
    if (hoverSpot.clippedFraction > 0.01) parts.push('highlights clipped');
    parts.push(findReading(selectedId, hoverSpot) ? 'reading added' : 'click to add your reading');
    el.hover.textContent = parts.join(' · ');
    return;
  }
  if (!p || !r) {
    el.hover.textContent = measuring() ? 'Click each patch or spot you measured with the instrument.' : 'Point at a patch to see its reading.';
    return;
  }
  const parts = [`${p.input.toFixed(1)}%`, `zone ${p.zone}`, `this copy L* ${p.L.toFixed(1)}`];
  if (r.ok) {
    const step = r.steps[p.step];
    parts.push(`step L* ${step.L.toFixed(1)} from ${step.copies.length} copies`);
    if (p.weight < 0.5) parts.push('counted less: far from its copies');
  }
  if (p.clippedFraction > 0.01) parts.push('highlights clipped');
  if (measuring() && r.ok) {
    parts.push(findReading(selectedId, p) ? 'reading added' : 'click to add your reading');
  }
  el.hover.textContent = parts.join(' · ');
}

// ---------- measuring flare with an instrument ----------

function measuring() {
  const outer = el.flareMeasure?.parentElement?.closest('details');
  return !!el.flareMeasure?.open && (!outer || outer.open);
}

// The reading already taken of this patch, or of a spot within a sampling radius of this one.
function findReading(scanId, target) {
  const r = scans.find((s) => s.id === scanId)?.result;
  return flareReadings.find((f) => f.scanId === scanId && (target.spot
    ? f.spot && Math.hypot(f.spot.x - target.x, f.spot.y - target.y) < target.r
    : !f.spot && r?.patches[f.patchIndex] === target));
}

// A spot off the chart, such as a step of a step wedge or gray scale scanned beside the print, read
// as a chart patch is. Only the few pixels around it are drawn, so this is quick enough for hovering.
function readSpotAt(scan, x, y) {
  const r = scan.result.patches[0].r;
  const x0 = Math.floor(x - r) - 1;
  const y0 = Math.floor(y - r) - 1;
  const size = Math.ceil(2 * r) + 3;
  if (x0 < 0 || y0 < 0 || x0 + size > scan.bitmap.width || y0 + size > scan.bitmap.height) return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(scan.bitmap, x0, y0, size, size, 0, 0, size, size);
  const spot = readSpot(rgbaToLuminance(ctx.getImageData(0, 0, size, size).data, size, size), x - x0, y - y0, r);
  return spot && { spot: true, x, y, r, ...spot };
}

function addFlareReading(target) {
  const scan = selectedScan();
  const r = scan?.result;
  const patchIndex = r?.ok && !target.spot ? r.patches.indexOf(target) : -1;
  if (!r?.ok || (!target.spot && patchIndex < 0)) return;
  let reading = findReading(scan.id, target);
  if (!reading) {
    const common = { id: nextReadingId++, scanId: scan.id, scanName: scan.name, scanL: target.L, paperY: r.paperY, instrumentL: NaN };
    const number = 1 + Math.max(0, ...flareReadings.filter((f) => f.scanId === scan.id && f.spot).map((f) => f.spot.number));
    reading = target.spot
      ? { ...common, spot: { x: target.x, y: target.y, r: target.r, number } }
      : { ...common, patchIndex, input: target.input, zone: target.zone };
    flareReadings.push(reading);
    renderFlareReadings();
    draw();
    showHoverText();
  }
  // Scroll only as far as needed to show the input, so the scan moves as little as possible.
  const input = el.flareReadings.querySelector(`input[data-reading-id="${reading.id}"]`);
  input?.focus({ preventScroll: true });
  input?.scrollIntoView({ block: 'nearest' });
}

function renderFlareReadings() {
  if (!el.flareReadings) return;
  const live = new Set(readScans().map((s) => s.id));
  flareReadings = flareReadings.filter((f) => live.has(f.scanId));
  const several = live.size > 1;
  const percent = (v) => (Number.isInteger(v) ? `${v}%` : `${v.toFixed(1)}%`);
  el.flareReadings.replaceChildren(...flareReadings.map((f) => {
    const li = document.createElement('li');
    li.className = 'flex items-center gap-2';
    const label = document.createElement('span');
    label.className = 'flex-1 min-w-0';
    const name = f.spot ? `Spot ${f.spot.number}` : percent(f.input);
    const what = f.spot ? `spot ${f.spot.number}` : `the ${percent(f.input)} patch in zone ${f.zone}`;
    label.textContent = `${name} · scan ${f.scanL.toFixed(1)}${several ? ` · ${f.scanName}` : ''}`;
    label.title = `${f.spot ? `Spot ${f.spot.number}, off the chart` : `${percent(f.input)} patch in zone ${f.zone}`}: the scan reads it as L* ${f.scanL.toFixed(1)}, before flare`;
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.max = '100';
    input.step = '0.1';
    input.className = 'w-16 px-1 py-0.5 border border-gray-300 rounded';
    input.dataset.readingId = String(f.id);
    input.setAttribute('aria-label', `Instrument L* for ${what}`);
    if (Number.isFinite(f.instrumentL)) input.value = String(f.instrumentL);
    const error = document.createElement('span');
    error.className = 'w-14 text-right text-gray-500';
    error.dataset.errorId = String(f.id);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'px-1 text-gray-500 hover:text-red-600';
    remove.dataset.removeReading = String(f.id);
    remove.setAttribute('aria-label', `Remove ${what}`);
    remove.textContent = '×';
    li.append(label, input, error, remove);
    return li;
  }));
  updateFlareFit();
}

function updateFlareFit() {
  if (!el.flareFit) return;
  const entered = flareReadings.filter((f) => Number.isFinite(f.instrumentL));
  const fit = fitScannerFlare(entered);
  el.flareReadings.querySelectorAll('[data-error-id]').forEach((span) => { span.textContent = ''; });
  el.flareUse.classList.add('hidden');
  suggestedFlare = null;
  if (!flareReadings.length) {
    el.flareFit.textContent = '';
    return;
  }
  if (!fit.ok) {
    el.flareFit.textContent = fit.reason;
    return;
  }
  entered.forEach((f, i) => {
    const span = el.flareReadings.querySelector(`[data-error-id="${f.id}"]`);
    if (span) {
      span.textContent = `off ${Math.abs(fit.errors[i]).toFixed(1)}`;
      span.title = 'How far the scan, with this flare, is from your reading (L*)';
    }
  });
  if (fit.flarePercent > MAX_FLARE_PERCENT) {
    el.flareFit.textContent = `These readings give ${fit.flarePercent.toFixed(1)}% flare, more than the ${MAX_FLARE_PERCENT}% this field takes. Check each was measured on the patch you clicked.`;
    return;
  }
  const value = Math.max(0, Math.round(fit.flarePercent * 10) / 10);
  const lead = fit.flarePercent < 0
    ? `No flare found (${fit.flarePercent.toFixed(1)}%): the scan reads the darks no lighter than your instrument.`
    : `Flare ${value.toFixed(1)}%.`;
  let text = `${lead} With it the scan matches your readings to ${fit.rms.toFixed(1)} L* (rms).`;
  if (fit.worst > MISREAD_LSTAR) text += ` One reading is ${fit.worst.toFixed(1)} L* off: check it was measured on the patch you clicked.`;
  if (value === currentFlare()) text += ' In use.';
  el.flareFit.textContent = text;
  if (value !== currentFlare()) {
    suggestedFlare = value;
    el.flareUse.textContent = `Use ${value.toFixed(1)}%`;
    el.flareUse.classList.remove('hidden');
  }
}

function onMeasureToggle() {
  el.canvas.style.cursor = measuring() ? 'crosshair' : '';
  hoverSpot = null;
  draw();
  showHoverText();
}

function handleHover(event) {
  const r = selectedScan()?.result;
  if (!r?.patches?.length || !viewScale) return;
  const rect = el.canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / viewScale;
  const y = (event.clientY - rect.top) / viewScale;
  let best = null;
  let bestD = Infinity;
  for (const p of r.patches) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = p; }
  }
  const hit = best && bestD <= best.r * 1.6 ? best : null;
  // A spot must be clear of the chart: a patch's corner is about 2.4 sampling radii from its centre.
  const scan = selectedScan();
  const spot = best && bestD > best.r * SPOT_CLEARANCE && measuring() && r.ok && scan.bitmap ? readSpotAt(scan, x, y) : null;
  if (hit !== hover || spot || hoverSpot) {
    hover = hit;
    hoverSpot = spot;
    draw();
    showHoverText();
  }
}

function render() {
  const scan = selectedScan();
  const r = scan?.result;
  const read = readScans();
  if (!scan) {
    setStatus('No scan loaded.');
  } else if (r?.ok) {
    const combining = read.length > 1 ? ` Combining ${read.length} prints.` : '';
    setStatus(`Read ${scan.name}: 40 steps from ${r.patches.length} patches.${combining}`);
  } else if (r) {
    setStatus(r.reason, 'error');
  }
  if (el.showPlate) el.showPlate.disabled = !r?.ok;
  renderList();
  draw();
  drawPlot();
  renderSummary();
  renderFlareReadings();
  showHoverText();
  if (focusAfterRender === 'selected') el.list?.querySelector('button[aria-pressed="true"]')?.focus();
  else if (focusAfterRender === 'open') el.open?.focus();
  focusAfterRender = null;
}

function describeScans(list) {
  if (list.length === 1) return `scan of ${list[0].name}`;
  if (list.length === 2) return `scans of ${list[0].name} and ${list[1].name}`;
  return `scans of ${list[0].name} and ${list.length - 1} more`;
}

// ---------- public ----------

/** Readings for the correction path (every print's steps), or null when none can be applied. */
export function getScanMeasurement() {
  const read = readScans();
  if (busy || !read.length) return null;
  const flare = currentFlare();
  const { pairs } = combineRead(read);
  return {
    valid: true,
    filename: `${describeScans(read)}${flare > 0 ? `, flare ${flare}%` : ''}`,
    values: pairs.map((pair, index) => ({ index, value: pair.l })),
    measuredPairs: pairs
  };
}

export function saveScanLabText() {
  const read = readScans();
  if (busy || !read.length) return;
  const flare = currentFlare();
  const versions = [...new Set(read.map((s) => s.result.chartVersion))].join(' and ');
  let header;
  let filename;
  if (read.length === 1) {
    const [{ name, result: r }] = read;
    header = [
      `# quadGEN scan chart ${versions}, read from ${name}`,
      `# 40 steps from ${r.patches.length} patches; unevenness across the print fitted out; scanner flare ${flare}%`
    ];
    filename = `${name.replace(/\.[^.]+$/, '') || 'scan'}-LAB.txt`;
  } else {
    header = [
      `# quadGEN scan chart ${versions}, read from ${read.length} prints: ${read.map((s) => s.name).join(', ')}`,
      `# each step listed once per print; unevenness across the print fitted out; scanner flare ${flare}%`
    ];
    filename = `scan-chart-${read.length}-prints-LAB.txt`;
  }
  const lines = [
    ...header,
    'GRAY\tLAB_L\tLAB_A\tLAB_B',
    ...combineRead(read).pairs.map((p) => `${p.x.toFixed(4)}\t${p.l.toFixed(2)}\t0.00\t0.00`)
  ];
  downloadFile(`${lines.join('\n')}\n`, filename, 'text/plain');
}

/** Download the chart to print. */
export function downloadScanChart({ invert = false } = {}) {
  downloadFile(encodeScanChartTiff(SCAN_CHART, { invert }), invert ? SCAN_CHART_INVERTED_FILENAME : SCAN_CHART_FILENAME, 'image/tiff');
}

/** Redraw after the tab becomes visible (the canvas has no size while hidden). */
export function refreshScanChartView() {
  draw();
}

export function initializeScanChartPanel({ onResultChange } = {}) {
  const $ = (id) => document.getElementById(id);
  Object.assign(el, {
    open: $('scanChartOpenBtn'),
    download: $('scanChartDownloadBtn'),
    downloadInverted: $('scanChartDownloadInvertedBtn'),
    file: $('scanChartFile'),
    status: $('scanChartStatus'),
    list: $('scanChartList'),
    clear: $('scanChartClearBtn'),
    drop: $('scanChartDrop'),
    canvas: $('scanChartCanvas'),
    empty: $('scanChartEmpty'),
    showPlate: $('scanChartShowPlate'),
    hover: $('scanChartHover'),
    plot: $('scanChartPlot'),
    summary: $('scanChartSummary'),
    warnings: $('scanChartWarnings'),
    flare: $('scanChartFlare'),
    flareMeasure: $('scanChartFlareMeasure'),
    flareReadings: $('scanChartFlareReadings'),
    flareFit: $('scanChartFlareFit'),
    flareUse: $('scanChartFlareUse')
  });
  if (!el.canvas || !el.drop) return;
  if (typeof onResultChange === 'function') notifyChange = onResultChange;
  el.flare.value = String(loadFlare());

  el.open.addEventListener('click', () => el.file.click());
  el.download?.addEventListener('click', () => downloadScanChart());
  el.downloadInverted?.addEventListener('click', () => downloadScanChart({ invert: true }));
  el.file.addEventListener('change', () => {
    const files = Array.from(el.file.files || []);
    el.file.value = '';
    addScanFiles(files);
  });
  // A file dropped anywhere in the dialog must not make the browser open it in place of quadGEN.
  // On the Scan Chart tab every drop is added as a scan.
  const dropArea = $('lstarModal') || el.drop;
  dropArea.addEventListener('dragover', (event) => event.preventDefault());
  dropArea.addEventListener('drop', (event) => {
    event.preventDefault();
    if ($('lstarScanPanel')?.classList.contains('hidden')) return;
    addScanFiles(Array.from(event.dataTransfer?.files || []));
  });
  el.list?.addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.dataset.removeId) removeScan(Number(target.dataset.removeId));
    else if (target.dataset.scanId) selectScan(Number(target.dataset.scanId));
  });
  el.clear?.addEventListener('click', removeAllScans);
  const applyFlareField = () => {
    const v = currentFlare();
    el.flare.value = String(v);
    try {
      window.localStorage.setItem(FLARE_STORAGE_KEY, String(v));
    } catch {
      // ignore storage failures
    }
    if (!busy && scans.some((s) => s.bitmap)) rereadAll();
    else updateFlareFit();
  };
  el.flare.addEventListener('change', applyFlareField);
  el.flareUse?.addEventListener('click', () => {
    if (suggestedFlare === null || busy) return;
    el.flare.value = String(suggestedFlare);
    applyFlareField();
  });
  el.flareMeasure?.addEventListener('toggle', onMeasureToggle);
  el.flareMeasure?.parentElement?.closest('details')?.addEventListener('toggle', onMeasureToggle);
  el.flareReadings?.addEventListener('input', (event) => {
    const reading = flareReadings.find((f) => String(f.id) === event.target.dataset?.readingId);
    if (!reading) return;
    reading.instrumentL = event.target.value === '' ? NaN : parseFloat(event.target.value);
    updateFlareFit();
  });
  el.flareReadings?.addEventListener('click', (event) => {
    const id = event.target.closest('button')?.dataset.removeReading;
    if (!id) return;
    flareReadings = flareReadings.filter((f) => String(f.id) !== id);
    renderFlareReadings();
    draw();
    showHoverText();
  });
  el.canvas.addEventListener('click', () => {
    if (measuring() && (hover || hoverSpot)) addFlareReading(hover || hoverSpot);
  });
  el.showPlate.addEventListener('change', draw);
  el.canvas.addEventListener('mousemove', handleHover);
  el.canvas.addEventListener('mouseleave', () => {
    if (!hover && !hoverSpot) return;
    hover = null;
    hoverSpot = null;
    draw();
    showHoverText();
  });
  window.addEventListener('resize', () => draw());
  drawPlot();
}
