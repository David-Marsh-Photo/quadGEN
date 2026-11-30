import { test, expect, type Page } from '@playwright/test';
import fs from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

// An ink-limit or Global Scale edit scales curves uniformly. It must never apply a correction again,
// change another channel, or turn a channel into a Smart curve.

const QUAD = 'data/TRIFORCE_V4.quad';
const lab = (rows: number[][]) => Buffer.from(['GRAY\tLAB_L\tLAB_A\tLAB_B', ...rows.map(([x, l]) => `${x}\t${l}\t0\t0`)].join('\n'));
const PER_K = { name: 'per-k.txt', mimeType: 'text/plain', buffer: lab([[0, 95], [25, 80], [50, 55], [75, 35], [100, 18]]) };
const REVERSED = {
  name: 'reversed.txt',
  mimeType: 'text/plain',
  buffer: lab(Array.from({ length: 21 }, (_, i) => [i * 5, i * 5 <= 90 ? 95 - 75 * (i * 5 / 90) ** 0.8 : 20 + (i * 5 - 90) * 0.4]))
};

type Curves = Record<string, number[]>;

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

const peak = (curve: number[]) => Math.max(...curve);
const maxDiff = (a: number[], b: number[]) => a.reduce((max, value, i) => Math.max(max, Math.abs(value - b[i])), 0);
const scaled = (curve: number[], to: number) => curve.map((value) => value * (to / peak(curve)));

async function open(page: Page) {
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(() => typeof (window as any).getLoadedQuadData === 'function' && (window as any).buildFile);
  await page.waitForTimeout(700);
  await page.setInputFiles('#quadFile', resolve(QUAD));
  await page.waitForFunction(() => (window as any).getLoadedQuadData()?.filename === 'TRIFORCE_V4.quad');
  await page.waitForTimeout(400);
}

async function loadGlobal(page: Page, file: string | { name: string; mimeType: string; buffer: Buffer }) {
  const name = typeof file === 'string' ? file.split('/').pop()! : file.name;
  expect(typeof file !== 'string' || fs.existsSync(file)).toBe(true);
  await page.setInputFiles('#linearizationFile', file);
  await page.waitForFunction((n) => (window as any).LinearizationState?.getGlobalData()?.filename === n, name);
  await page.waitForTimeout(400);
}

async function loadPerChannelK(page: Page) {
  await page.setInputFiles('tr[data-channel="K"] input.per-channel-file', PER_K);
  await page.waitForFunction(() => !!(window as any).LinearizationState?.getPerChannelData?.('K'));
  await page.waitForTimeout(400);
}

async function applyManualLstar(page: Page) {
  await page.evaluate(() => {
    (window as any).openManualLstarModal();
    const inputs = [...document.querySelectorAll('#lstarInputs .lstar-input')] as HTMLInputElement[];
    [95, 80, 55, 35, 18].forEach((value, i) => {
      inputs[i].value = String(value);
      inputs[i].dispatchEvent(new Event('input', { bubbles: true }));
    });
    (document.getElementById('generateFromLstar') as HTMLButtonElement).click();
  });
  await page.waitForFunction(() => !!(window as any).LinearizationState?.globalApplied);
  await page.waitForTimeout(400);
}

async function type(page: Page, selector: string, value: string) {
  await page.evaluate(([target, next]) => {
    const input = document.querySelector(target) as HTMLInputElement;
    input.value = next;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, [selector, value]);
  await page.waitForTimeout(500);
}

async function typeScale(page: Page, value: string) {
  await page.locator('#scaleAllInput').fill(value);
  await page.locator('#scaleAllInput').press('Enter');
  await page.waitForTimeout(700);
}

async function typeGain(page: Page, value: string) {
  await page.locator('[data-tab="global"]').first().click();
  await page.locator('#correctionGainInput').fill(value);
  await page.locator('#correctionGainInput').press('Enter');
  await page.waitForTimeout(700);
  expect(await page.locator('#correctionGainInput').inputValue()).toBe(value);
}

const sources = (page: Page) => page.evaluate(() => Object.values((window as any).getLoadedQuadData().sources || {}));

const setups: Array<{ name: string; load: (page: Page) => Promise<void> }> = [
  { name: 'no correction', load: async () => {} },
  { name: 'LAB', load: (page) => loadGlobal(page, resolve('data/TRIFORCE_V4.txt')) },
  { name: 'LAB at 50% gain', load: async (page) => {
    await loadGlobal(page, resolve('data/TRIFORCE_V4.txt'));
    const full = await exported(page);
    await typeGain(page, '50');
    expect(maxDiff(full.K, (await exported(page)).K)).toBeGreaterThan(1000);
  } },
  { name: 'LAB and per-channel K at 50% gain', load: async (page) => {
    await loadGlobal(page, resolve('data/TRIFORCE_V4.txt'));
    await loadPerChannelK(page);
    await typeGain(page, '50');
  } },
  { name: 'manual L*', load: applyManualLstar },
  { name: 'manual L* at 50% gain', load: async (page) => {
    await applyManualLstar(page);
    await typeGain(page, '50');
  } },
  { name: 'ACV', load: (page) => loadGlobal(page, resolve('testdata/midtone_lift.acv')) },
  { name: 'cube', load: (page) => loadGlobal(page, resolve('testdata/s_curve_256.cube')) },
  { name: 'per-channel K', load: loadPerChannelK },
  { name: 'LAB and per-channel K', load: async (page) => { await loadGlobal(page, resolve('data/TRIFORCE_V4.txt')); await loadPerChannelK(page); } },
  { name: 'LAB and Print black', load: async (page) => {
    await loadGlobal(page, REVERSED);
    await page.locator('[data-tab="global"]').first().click();
    await page.selectOption('#printBlackSelect', '90');
    await page.waitForTimeout(400);
  } },
  { name: 'LAB and Print black at 50% gain', load: async (page) => {
    await loadGlobal(page, REVERSED);
    await page.locator('[data-tab="global"]').first().click();
    await page.selectOption('#printBlackSelect', '90');
    await page.waitForTimeout(400);
    await typeGain(page, '50');
  } }
];

for (const { name, load } of setups) {
  test(`ink-limit edits only scale the edited channel: ${name}`, async ({ page }) => {
    await open(page);
    await load(page);
    let before = await exported(page);

    for (const [selector, value, end] of [
      ['tr[data-channel="C"] .percent-input', '10', 6554],
      ['tr[data-channel="C"] .end-input', '5000', 5000],
      ['tr[data-channel="C"] .percent-input', '15', 9830]
    ] as const) {
      await type(page, selector, value);
      const after = await exported(page);
      for (const channel of Object.keys(before)) {
        // Two roundings (stored curve, then export) at ratios up to 3.
        const expected = channel === 'C' ? scaled(before.C, peak(after.C)) : before[channel];
        expect(maxDiff(expected, after[channel]), `${channel} after ${selector} = ${value}`).toBeLessThanOrEqual(channel === 'C' ? 6 : 0);
      }
      expect(await page.locator('tr[data-channel="C"] .end-input').inputValue()).toBe(String(end));
      expect(peak(after.C)).toBeLessThanOrEqual(end);
      expect(await sources(page)).not.toContain('smart');
      before = after;
    }
  });

  test(`the Global Scale field only scales: ${name}`, async ({ page }) => {
    await open(page);
    await load(page);
    const before = await exported(page);
    await typeScale(page, '80');
    const at80 = await exported(page);
    for (const channel of Object.keys(before)) {
      expect(peak(at80[channel]) / peak(before[channel])).toBeCloseTo(0.8, 2);
      expect(maxDiff(scaled(before[channel], peak(at80[channel])), at80[channel]), channel).toBeLessThanOrEqual(6);
    }
    await typeScale(page, '100');
    const back = await exported(page);
    for (const channel of Object.keys(before)) {
      expect(maxDiff(before[channel], back[channel]), `${channel} back at 100%`).toBeLessThanOrEqual(4);
    }
  });
}

for (const gain of ['0', '25', '100']) {
  test(`a limit set at full gain still holds at ${gain}% gain`, async ({ page }) => {
    await open(page);
    await loadGlobal(page, resolve('data/TRIFORCE_V4.txt'));
    await type(page, 'tr[data-channel="C"] .percent-input', '10');
    await typeGain(page, gain);
    expect(peak((await exported(page)).C)).toBeLessThanOrEqual(6554);
  });
}

test('0% gain exports the loaded quad, scaled to its limits', async ({ page }) => {
  await open(page);
  const raw = await exported(page);
  await loadGlobal(page, resolve('data/TRIFORCE_V4.txt'));
  await typeGain(page, '0');
  let now = await exported(page);
  for (const channel of Object.keys(raw)) expect(maxDiff(raw[channel], now[channel]), channel).toBeLessThanOrEqual(1);
  await type(page, 'tr[data-channel="C"] .percent-input', '10');
  now = await exported(page);
  expect(maxDiff(scaled(raw.C, 6554), now.C)).toBeLessThanOrEqual(2);
  for (const channel of ['K', 'LK']) expect(maxDiff(raw[channel], now[channel]), channel).toBeLessThanOrEqual(1);
});
