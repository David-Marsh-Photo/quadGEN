import { test, expect, type Page } from '@playwright/test';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

// Ink limits, Global Scale, switched-off channels and per-channel corrections are the operator's settings.
// Changing how the correction is computed, or turning it off and on, must not undo them.

type Curves = Record<string, number[]>;
const row = (rows: number[][]) => Buffer.from(['GRAY\tLAB_L\tLAB_A\tLAB_B', ...rows.map(([x, l]) => `${x}\t${l}\t0\t0`)].join('\n'));
const PER_K = { name: 'per-k.txt', mimeType: 'text/plain', buffer: row([[0, 95], [25, 80], [50, 55], [75, 35], [100, 18]]) };
const REVERSED = {
  name: 'reversed.txt',
  mimeType: 'text/plain',
  buffer: row(Array.from({ length: 21 }, (_, i) => [i * 5, i * 5 <= 90 ? 95 - 75 * (i * 5 / 90) ** 0.8 : 20 + (i * 5 - 90) * 0.4]))
};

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
const ends = (page: Page) => page.evaluate(() =>
  [...document.querySelectorAll('tr[data-channel] .end-input')].map((el) => (el as HTMLInputElement).value));
const peak = (curve: number[]) => Math.max(...curve);
const maxDiff = (a: number[], b: number[]) => a.reduce((max, value, i) => Math.max(max, Math.abs(value - (b?.[i] ?? 0))), 0);
const expectSame = (a: Curves, b: Curves, label: string, tolerance = 2) => {
  expect(Object.keys(b).sort(), label).toEqual(Object.keys(a).sort());
  for (const channel of Object.keys(a)) expect(maxDiff(a[channel], b[channel]), `${label}: ${channel}`).toBeLessThanOrEqual(tolerance);
};

async function open(page: Page) {
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(() => typeof (window as any).getLoadedQuadData === 'function' && (window as any).buildFile);
  await page.waitForTimeout(700);
  await page.setInputFiles('#quadFile', resolve('data/TRIFORCE_V4.quad'));
  await page.waitForFunction(() => (window as any).getLoadedQuadData()?.filename === 'TRIFORCE_V4.quad');
  await page.waitForTimeout(400);
}
async function loadGlobal(page: Page, file: string | { name: string; mimeType: string; buffer: Buffer }) {
  const name = typeof file === 'string' ? file.split('/').pop()! : file.name;
  await page.setInputFiles('#linearizationFile', file);
  await page.waitForFunction((n) => (window as any).LinearizationState?.getGlobalData()?.filename === n, name);
  await page.waitForTimeout(400);
}
async function type(page: Page, selector: string, value: string) {
  await page.evaluate(([target, next]) => {
    const input = document.querySelector(target) as HTMLInputElement;
    input.value = next;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, [selector, value]);
  await page.waitForTimeout(600);
}
const limitC = (page: Page, percent: string) => type(page, 'tr[data-channel="C"] .percent-input', percent);
async function toggle(page: Page) {
  await page.evaluate(() => {
    const input = document.getElementById('globalLinearizationToggle') as HTMLInputElement;
    input.checked = !input.checked;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForTimeout(300);
}
const clickDensity = async (page: Page) => {
  await page.evaluate(() => (document.getElementById('labDensityModeToggle') as HTMLInputElement).click());
  await page.waitForTimeout(700);
};
const setEditMode = async (page: Page, on: boolean) => {
  await page.evaluate((value) => (window as any).setEditMode(value), on);
  await page.waitForTimeout(500);
};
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

const loads: Record<string, (page: Page) => Promise<void>> = {
  LAB: (page) => loadGlobal(page, resolve('data/TRIFORCE_V4.txt')),
  'manual L*': applyManualLstar,
  ACV: (page) => loadGlobal(page, resolve('testdata/midtone_lift.acv')),
  cube: (page) => loadGlobal(page, resolve('testdata/s_curve_256.cube')),
  'LAB and Print black': async (page) => {
    await loadGlobal(page, REVERSED);
    await page.locator('[data-tab="global"]').first().click();
    await page.selectOption('#printBlackSelect', '90');
    await page.waitForTimeout(500);
  }
};
const settings: Record<string, (page: Page) => Promise<void>> = {
  'a lowered limit': (page) => limitC(page, '10'),
  'Global Scale': async (page) => {
    await page.locator('#scaleAllInput').fill('80');
    await page.locator('#scaleAllInput').press('Enter');
    await page.waitForTimeout(700);
  },
  'a channel switched off': (page) => limitC(page, '0'),
  'a per-channel correction': async (page) => {
    await page.setInputFiles('tr[data-channel="K"] input.per-channel-file', PER_K);
    await page.waitForFunction(() => !!(window as any).LinearizationState?.getPerChannelData?.('K'));
    await page.waitForTimeout(400);
  }
};

for (const [load, apply] of Object.entries(loads)) {
  for (const [setting, set] of Object.entries(settings)) {
    test(`${load}: ${setting} survives toggling, smoothing and density mode`, async ({ page }) => {
      await open(page);
      await apply(page);
      await set(page);
      const before = await exported(page);
      const endsBefore = await ends(page);
      const check = async (label: string) => {
        expect(await ends(page), label).toEqual(endsBefore);
        expectSame(before, await exported(page), label);
      };

      await toggle(page);
      await toggle(page);
      await check('off and on');
      await toggle(page);
      await toggle(page);
      await check('off and on again');
      await type(page, '#labSmoothingPercentSlider', '100');
      expect(await ends(page), 'smoothed').toEqual(endsBefore);
      await type(page, '#labSmoothingPercentSlider', '0');
      await check('smoothing and back');
      await clickDensity(page);
      expect(await ends(page), 'density mode').toEqual(endsBefore);
      await clickDensity(page);
      await check('density mode and back');
      await type(page, '#plotSmoothingPercentSlider', '30');
      await type(page, '#plotSmoothingPercentSlider', '0');
      await check('plot smoothing and back');
    });
  }
}

test('with the correction off, the quad shows at its current limits', async ({ page }) => {
  await open(page);
  const raw = await exported(page);
  await loads.LAB(page);
  await limitC(page, '10');
  await toggle(page);
  const off = await exported(page);
  expectSame({ ...raw, C: raw.C.map((value) => value * (peak(off.C) / peak(raw.C))) }, off, 'off', 3);
  expect(peak(off.C)).toBeLessThanOrEqual(6554);
});

test('smoothing after a limit edit is the smoothed correction at that limit', async ({ page, browser }) => {
  const other = await (await browser.newContext()).newPage();
  await open(other);
  await loads.LAB(other);
  await type(other, '#labSmoothingPercentSlider', '100');
  const smoothed = await exported(other);
  await open(page);
  await loads.LAB(page);
  await limitC(page, '10');
  await type(page, '#labSmoothingPercentSlider', '100');
  const now = await exported(page);
  expectSame({ ...smoothed, C: smoothed.C.map((value) => value * (peak(now.C) / peak(smoothed.C))) }, now, 'smoothed', 6);
  expect(peak(now.C)).toBeLessThanOrEqual(6554);
});

for (const load of ['none', 'LAB', 'ACV']) {
  for (const edit of [false, true]) {
    test(`a limit set to 0 and back keeps the channel: ${load}${edit ? ', Edit Mode' : ''}`, async ({ page }) => {
      await open(page);
      if (load !== 'none') await loads[load](page);
      if (edit) await setEditMode(page, true);
      const before = await exported(page);
      await limitC(page, '0');
      expect(Object.keys(await exported(page))).not.toContain('C');
      await limitC(page, '20');
      expectSame(before, await exported(page), 'back at 20%', 4);
    });
  }
}

for (const load of ['LAB', 'ACV']) {
  test(`${load} in Edit Mode: a lowered limit survives turning the correction off and on`, async ({ page }) => {
    await open(page);
    await setEditMode(page, true);
    await loads[load](page);
    await limitC(page, '10');
    const before = await exported(page);
    await toggle(page);
    expect(peak((await exported(page)).C)).toBeLessThanOrEqual(6554);
    await toggle(page);
    const after = await exported(page);
    expect(peak(after.C)).toBeLessThanOrEqual(6554);
    // Points are reseeded from the corrected curve, so allow their fit error.
    expectSame(before, after, 'off and on', 900);
  });
}

for (const load of ['LAB', 'ACV']) {
  test(`${load} in Edit Mode: a switched-off channel stays off`, async ({ page }) => {
    await open(page);
    await setEditMode(page, true);
    await loads[load](page);
    await limitC(page, '0');
    for (const step of ['off', 'on', 'smoothing', 'plot smoothing']) {
      if (step === 'smoothing') await type(page, '#labSmoothingPercentSlider', '60');
      else if (step === 'plot smoothing') await type(page, '#plotSmoothingPercentSlider', '30');
      else await toggle(page);
      expect(Object.keys(await exported(page)), step).not.toContain('C');
      expect(await page.locator('tr[data-channel="C"] .end-input').inputValue(), step).toBe('0');
    }
  });
}

test('loading a measurement says when it returns limits to the loaded quad', async ({ page }) => {
  await open(page);
  await limitC(page, '10');
  await loads.LAB(page);
  expect(await page.locator('tr[data-channel="C"] .end-input').inputValue()).toBe('13107');
  await expect(page.locator('#statusContainer')).toContainText('Ink limits returned to the loaded .quad');
});
