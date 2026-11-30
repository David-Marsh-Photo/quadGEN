import { test, expect, type Page } from '@playwright/test';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

// A global LUT or ACV is applied exactly once, however it is loaded, toggled, replaced or blended.

const QUAD = resolve('data/TRIFORCE_V4.quad');
const FILES = {
  '1D cube': resolve('testdata/s_curve_256.cube'),
  'small 1D cube': resolve('testdata/test_s_curve.cube'),
  '3D cube': resolve('testdata/midtone_collapse_3d.cube'),
  'bumpy 1D cube': resolve('testdata/highlight_bump_1d.cube'),
  ACV: resolve('testdata/midtone_lift.acv')
};
type Curves = Record<string, number[]>;
// Edit Mode approximates the curve with points; the sharpest file here needs the most room.
const POINT_FIT = 900;

const exported = (page: Page): Promise<Curves> => page.evaluate(() => {
  const lines = ((window as any).buildFile() as string).split('\n');
  const curves: Record<string, number[]> = {};
  lines.forEach((line, n) => {
    const match = /^# (\w+) curve/.exec(line);
    if (!match) return;
    const values = lines.slice(n + 1, n + 257).map(Number);
    if (Math.max(...values) > 0) curves[match[1]] = values;
  });
  return curves;
});

// The loaded quad with the active correction applied once, by the app's own LUT function.
const appliedOnce = (page: Page): Promise<Curves> => page.evaluate(() => {
  const w = window as any;
  const entry = w.LinearizationState.getGlobalData();
  const out: Record<string, number[]> = {};
  Object.entries(w.getLoadedQuadData().originalCurves as Record<string, number[]>).forEach(([name, curve]) => {
    const peak = Math.max(...curve);
    if (peak > 0) out[name] = Array.from(w.apply1DLUT(curve, entry, 0, 1, peak, 'pchip', 0)) as number[];
  });
  return out;
});

const maxDiff = (a: number[], b: number[]) => a.reduce((max, value, i) => Math.max(max, Math.abs(value - (b?.[i] ?? 0))), 0);
const worst = (a: Curves, b: Curves) => Math.max(...Object.keys(a).map((name) => maxDiff(a[name], b[name])));

async function open(page: Page, quad = QUAD) {
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(() => typeof (window as any).getLoadedQuadData === 'function' && (window as any).buildFile);
  await page.waitForTimeout(700);
  await page.setInputFiles('#quadFile', quad);
  await page.waitForFunction((name) => (window as any).getLoadedQuadData()?.filename === name, quad.split('/').pop());
  await page.waitForTimeout(400);
}

async function loadGlobal(page: Page, file: string) {
  await page.setInputFiles('#linearizationFile', file);
  await page.waitForFunction((name) => (window as any).LinearizationState?.getGlobalData()?.filename === name, file.split('/').pop());
  await page.waitForTimeout(400);
}

async function toggle(page: Page) {
  await page.evaluate(() => {
    const input = document.getElementById('globalLinearizationToggle') as HTMLInputElement;
    input.checked = !input.checked;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForTimeout(300);
}

async function typeGain(page: Page, value: string) {
  await page.locator('[data-tab="global"]').first().click();
  await page.locator('#correctionGainInput').fill(value);
  await page.locator('#correctionGainInput').press('Enter');
  await page.waitForTimeout(700);
}

const setEditMode = async (page: Page, on: boolean) => {
  await page.evaluate((value) => (window as any).setEditMode(value), on);
  await page.waitForTimeout(500);
};

for (const [name, file] of Object.entries(FILES)) {
  test(`${name}: applied once, and exactly reversible`, async ({ page }) => {
    await open(page);
    const raw = await exported(page);
    const ends = () => page.evaluate(() => [...document.querySelectorAll('tr[data-channel] .end-input')].map((el) => (el as HTMLInputElement).value));
    const endsBefore = await ends();
    await loadGlobal(page, file);
    const once = await appliedOnce(page);
    expect(worst(once, raw)).toBeGreaterThan(100);
    expect(worst(once, await exported(page))).toBeLessThanOrEqual(1);
    expect(await ends()).toEqual(endsBefore);

    for (let i = 0; i < 2; i += 1) {
      await toggle(page);
      expect(await exported(page)).toEqual(raw);
      await toggle(page);
      expect(worst(once, await exported(page))).toBeLessThanOrEqual(1);
    }
  });

  test(`${name}: gain blends the quad with one application`, async ({ page }) => {
    await open(page);
    const raw = await exported(page);
    await loadGlobal(page, file);
    const once = await appliedOnce(page);
    await typeGain(page, '50');
    const half = Object.fromEntries(Object.keys(raw).map((ch) => [ch, raw[ch].map((v, i) => (v + once[ch][i]) / 2)]));
    expect(worst(half, await exported(page))).toBeLessThanOrEqual(2);
    await typeGain(page, '0');
    expect(worst(raw, await exported(page))).toBeLessThanOrEqual(1);
  });

  test(`${name}: Edit Mode keeps the curve, whichever comes first`, async ({ page, browser }) => {
    const reference = await (await browser.newContext()).newPage();
    await open(reference);
    await open(page);
    await loadGlobal(page, file);
    const once = await appliedOnce(page);
    await setEditMode(page, true);
    const fit = worst(once, await exported(page));
    expect(fit).toBeLessThanOrEqual(POINT_FIT);

    const other = await (await browser.newContext()).newPage();
    await open(other);
    await setEditMode(other, true);
    await loadGlobal(other, file);
    const raw = await exported(reference);
    expect(worst(once, await exported(other))).toBeLessThanOrEqual(POINT_FIT);
    await toggle(other);
    expect(worst(raw, await exported(other))).toBeLessThanOrEqual(1);
    await toggle(other);
    expect(worst(once, await exported(other))).toBeLessThanOrEqual(POINT_FIT);
    expect(await other.evaluate(() => (window as any).ControlPoints.get('K').points?.length ?? 0)).toBeGreaterThan(2);
  });

  test(`${name}: replacing it, or replacing with it, leaves one correction`, async ({ page, browser }) => {
    const lab = resolve('data/TRIFORCE_V4.txt');
    const reference = await (await browser.newContext()).newPage();
    await open(reference);
    await loadGlobal(reference, lab);
    const labOnly = await exported(reference);

    await open(page);
    await loadGlobal(page, lab);
    await loadGlobal(page, file);
    expect(worst(await appliedOnce(page), await exported(page))).toBeLessThanOrEqual(1);
    await loadGlobal(page, lab);
    expect(worst(labOnly, await exported(page))).toBeLessThanOrEqual(1);
  });

  test(`${name}: limits hold at partial gain`, async ({ page }) => {
    await open(page);
    await loadGlobal(page, file);
    await page.evaluate(() => {
      const input = document.querySelector('tr[data-channel="C"] .percent-input') as HTMLInputElement;
      input.value = '10';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.waitForTimeout(400);
    for (const gain of ['100', '50', '0']) {
      await typeGain(page, gain);
      expect(Math.max(...(await exported(page)).C), `gain ${gain}`).toBeLessThanOrEqual(6554);
    }
  });

  test(`${name}: a per-channel load is applied once, to that channel only`, async ({ page }) => {
    await open(page);
    const raw = await exported(page);
    await page.setInputFiles('tr[data-channel="K"] input.per-channel-file', file);
    await page.waitForFunction(() => !!(window as any).LinearizationState?.getPerChannelData?.('K'));
    await page.waitForTimeout(400);
    const expected = await page.evaluate(() => {
      const w = window as any;
      const curve = w.getLoadedQuadData().originalCurves.K as number[];
      return Array.from(w.apply1DLUT(curve, w.LinearizationState.getPerChannelData('K'), 0, 1, Math.max(...curve), 'pchip', 0)) as number[];
    });
    const now = await exported(page);
    expect(maxDiff(expected, now.K)).toBeLessThanOrEqual(1);
    for (const channel of ['C', 'LK']) expect(now[channel]).toEqual(raw[channel]);
  });
}

test('ACV without a quad corrects the default ramp once', async ({ page }) => {
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(() => typeof (window as any).getLoadedQuadData === 'function' && (window as any).buildFile);
  await page.waitForTimeout(700);
  const raw = await exported(page);
  await loadGlobal(page, FILES.ACV);
  const once = await page.evaluate((curves) => {
    const w = window as any;
    const entry = w.LinearizationState.getGlobalData();
    return Object.fromEntries(Object.entries(curves).map(([name, curve]) => [name,
      Array.from(w.apply1DLUT(curve, entry, 0, 1, Math.max(...curve), 'pchip', 0)) as number[]]));
  }, raw);
  expect(Object.keys(raw).length).toBeGreaterThan(0);
  expect(worst(once, await exported(page))).toBeLessThanOrEqual(1);
});

for (const name of ['1D cube', 'ACV'] as const) {
  test(`${name}: a per-channel correction survives toggling the global one`, async ({ page }) => {
    await open(page);
    await loadGlobal(page, FILES[name]);
    await page.setInputFiles('tr[data-channel="K"] input.per-channel-file', {
      name: 'per-k.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from(['GRAY\tLAB_L\tLAB_A\tLAB_B', '0\t95\t0\t0', '25\t80\t0\t0', '50\t55\t0\t0', '75\t35\t0\t0', '100\t18\t0\t0'].join('\n'))
    });
    await page.waitForFunction(() => !!(window as any).LinearizationState?.getPerChannelData?.('K'));
    await page.waitForTimeout(400);
    const both = await exported(page);
    const perChannelOnly = await page.evaluate(() => Array.from((window as any).getLoadedQuadData().curves.K) as number[]);
    await toggle(page);
    expect(maxDiff(perChannelOnly, (await exported(page)).K)).toBeLessThanOrEqual(1);
    await toggle(page);
    expect(await exported(page)).toEqual(both);
  });
}
