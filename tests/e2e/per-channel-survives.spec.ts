import { test, expect, type Page } from '@playwright/test';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

// A per-channel correction belongs to its channel. Loading a global correction, Edit Mode, Revert and a
// replacement must neither drop it nor apply it again.

type Curves = Record<string, number[]>;
type File = string | { name: string; mimeType: string; buffer: Buffer };
const text = (rows: number[][]) => Buffer.from(['GRAY\tLAB_L\tLAB_A\tLAB_B', ...rows.map(([x, l]) => `${x}\t${l}\t0\t0`)].join('\n'));
const K_LAB: File = { name: 'k1.txt', mimeType: 'text/plain', buffer: text([[0, 95], [25, 80], [50, 55], [75, 35], [100, 18]]) };
const K_LAB_2: File = { name: 'k2.txt', mimeType: 'text/plain', buffer: text([[0, 95], [25, 60], [50, 40], [75, 28], [100, 18]]) };
const ACV = resolve('testdata/midtone_lift.acv');
const CUBE = resolve('testdata/s_curve_256.cube');
const LAB = resolve('data/TRIFORCE_V4.txt');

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
const maxDiff = (a: number[], b: number[]) => a.reduce((max, value, i) => Math.max(max, Math.abs(value - (b?.[i] ?? 0))), 0);
const expectSame = (a: Curves, b: Curves, label: string, tolerance = 2) => {
  expect(Object.keys(b).sort(), label).toEqual(Object.keys(a).sort());
  for (const channel of Object.keys(a)) expect(maxDiff(a[channel], b[channel]), `${label}: ${channel}`).toBeLessThanOrEqual(tolerance);
};
const POINT_FIT = 450;

async function open(page: Page) {
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(() => typeof (window as any).getLoadedQuadData === 'function' && (window as any).buildFile);
  await page.waitForTimeout(700);
  await page.setInputFiles('#quadFile', resolve('data/TRIFORCE_V4.quad'));
  await page.waitForFunction(() => (window as any).getLoadedQuadData()?.filename === 'TRIFORCE_V4.quad');
  await page.waitForTimeout(400);
}
const nameOf = (file: File) => (typeof file === 'string' ? file.split('/').pop()! : file.name);
async function loadGlobal(page: Page, file: File) {
  await page.setInputFiles('#linearizationFile', file);
  await page.waitForFunction((n) => (window as any).LinearizationState?.getGlobalData()?.filename === n, nameOf(file));
  await page.waitForTimeout(400);
}
async function loadK(page: Page, file: File) {
  await page.setInputFiles('tr[data-channel="K"] input.per-channel-file', file);
  await page.waitForFunction((n) => (window as any).LinearizationState?.getPerChannelData?.('K')?.filename === n, nameOf(file));
  await page.waitForTimeout(400);
}
async function applyManual(page: Page) {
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
const setEditMode = async (page: Page, on: boolean) => {
  await page.evaluate((value) => (window as any).setEditMode(value), on);
  await page.waitForTimeout(500);
};
async function toggle(page: Page) {
  await page.evaluate(() => {
    const input = document.getElementById('globalLinearizationToggle') as HTMLInputElement;
    input.checked = !input.checked;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForTimeout(300);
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
const limitK = (page: Page, percent: string) => type(page, 'tr[data-channel="K"] .percent-input', percent);
const nudgeK = async (page: Page) => {
  await page.evaluate(() => {
    const select = document.getElementById('editChannelSelect') as HTMLSelectElement;
    select.value = 'K';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    (window as any).EDIT.selectedOrdinal = 4;
    document.getElementById('editNudgeYUp')!.click();
  });
  await page.waitForTimeout(400);
};
const lock = (page: Page) => page.locator('tr[data-channel="K"] .per-channel-toggle')
  .evaluate((el: HTMLInputElement) => ({ disabled: el.disabled, checked: el.checked, baked: el.dataset.baked }));
const LOCKED = { disabled: true, checked: false, baked: 'true' };

const kFiles: Record<string, File> = { LAB: K_LAB, ACV, cube: CUBE };
const globals: Record<string, (page: Page) => Promise<void>> = {
  LAB: (page) => loadGlobal(page, LAB), ACV: (page) => loadGlobal(page, ACV), 'manual L*': applyManual
};

for (const [kName, kFile] of Object.entries(kFiles)) {
  // Every file type over a LAB, and the LAB under every global type: the rest share those paths.
  for (const [globalName, load] of Object.entries(globals).filter(([name]) => kName === 'LAB' || name === 'LAB')) {
    test(`${kName} on K, then global ${globalName}: both apply once, as in the other order`, async ({ page, browser }) => {
      const other = await (await browser.newContext()).newPage();
      await open(other);
      await load(other);
      const globalOnly = await exported(other);
      await loadK(other, kFile);
      const expected = await exported(other);
      expect(maxDiff(globalOnly.K, expected.K)).toBeGreaterThan(200);

      await open(page);
      await loadK(page, kFile);
      const kOnly = await exported(page);
      await load(page);
      expectSame(expected, await exported(page), 'K then global');
      expect(await lock(page)).toEqual(LOCKED);
      await toggle(page);
      expectSame(kOnly, await exported(page), 'global off');
      await toggle(page);
      expectSame(expected, await exported(page), 'global on');
    });
  }

  for (const order of ['Edit Mode after', 'Edit Mode before']) {
    test(`${kName} on K, ${order}: the curve keeps it`, async ({ page }) => {
      await open(page);
      const raw = await exported(page);
      if (order.endsWith('before')) await setEditMode(page, true);
      await loadK(page, kFile);
      const corrected = await exported(page);
      expect(maxDiff(raw.K, corrected.K)).toBeGreaterThan(200);
      for (const on of [true, false, true]) {
        await setEditMode(page, on);
        expectSame(corrected, await exported(page), `Edit Mode ${on}`, POINT_FIT);
      }
      expect(await lock(page)).toEqual(LOCKED);
    });

    for (const withGlobal of kName === 'cube' ? [] : [false, true]) {
      test(`${kName} on K, ${order}${withGlobal ? ', global LAB' : ''}: the channel's Revert returns it`, async ({ page, browser }) => {
        await open(page);
        if (withGlobal) await loadGlobal(page, LAB);
        if (order.endsWith('before')) await setEditMode(page, true);
        await loadK(page, kFile);
        await setEditMode(page, true);
        await limitK(page, '30');
        const before = await exported(page);
        // The channel holds its own correction under the global one, at the lowered limit.
        const other = await (await browser.newContext()).newPage();
        await open(other);
        if (withGlobal) await loadGlobal(other, LAB);
        await loadK(other, kFile);
        await limitK(other, '30');
        expectSame(await exported(other), before, 'before', POINT_FIT);
        const revert = page.locator('tr[data-channel="K"] .per-channel-revert');
        await expect(revert).toBeDisabled();
        const points = () => page.evaluate(() => (window as any).ControlPoints.get('K').points.length);
        const seeded = await points();
        await nudgeK(page);
        expect(maxDiff(before.K, (await exported(page)).K)).toBeGreaterThan(100);
        await expect(revert).toBeEnabled();
        await revert.evaluate((el: HTMLButtonElement) => el.click());
        await page.waitForTimeout(500);
        expectSame(before, await exported(page), 'reverted', POINT_FIT);
        expect(peak((await exported(page)).K)).toBeLessThanOrEqual(19661);
        expect(await lock(page)).toEqual(LOCKED);
        await expect(revert).toBeDisabled();
        expect(await points(), 'points seeded again').toBeGreaterThan(seeded / 2);
        await setEditMode(page, false);
        expectSame(before, await exported(page), 'Edit Mode off after revert', POINT_FIT);
      });
    }
  }
}

for (const corrected of [true, false]) {
  test(`a lowered limit survives Edit Mode: ${corrected ? 'K corrected' : 'quad only'}`, async ({ page }) => {
    await open(page);
    if (corrected) await loadK(page, K_LAB);
    await limitK(page, '30');
    const before = await exported(page);
    for (const on of [true, false, true]) {
      await setEditMode(page, on);
      expectSame(before, await exported(page), `Edit Mode ${on}`, POINT_FIT);
    }
  });
}

test('a newer per-channel file replaces the first instead of stacking on it', async ({ page, browser }) => {
  const other = await (await browser.newContext()).newPage();
  await open(other);
  await loadK(other, K_LAB_2);
  const expected = await exported(other);
  await open(page);
  await loadK(page, K_LAB);
  await loadK(page, K_LAB_2);
  expectSame(expected, await exported(page), 'second file only');
});

test('a newer per-channel file replaces the first at the current limit', async ({ page, browser }) => {
  const other = await (await browser.newContext()).newPage();
  await open(other);
  await loadK(other, K_LAB_2);
  const expected = (await exported(other)).K;
  await open(page);
  await loadK(page, K_LAB);
  await limitK(page, '19');
  await loadK(page, K_LAB_2);
  const now = (await exported(page)).K;
  expect(peak(now)).toBeLessThanOrEqual(12452);
  expect(maxDiff(expected.map((value) => value * (peak(now) / peak(expected))), now)).toBeLessThanOrEqual(4);
});

test('smoothing and toggling after a global load keep a per-channel correction', async ({ page }) => {
  await open(page);
  await loadK(page, K_LAB);
  await loadGlobal(page, LAB);
  const before = await exported(page);
  await type(page, '#labSmoothingPercentSlider', '100');
  await type(page, '#labSmoothingPercentSlider', '0');
  expectSame(before, await exported(page), 'smoothing');
  await type(page, '#plotSmoothingPercentSlider', '30');
  await type(page, '#plotSmoothingPercentSlider', '0');
  expectSame(before, await exported(page), 'plot smoothing');
});

test('a global correction loaded while smoothing is on keeps a per-channel correction', async ({ page, browser }) => {
  const other = await (await browser.newContext()).newPage();
  await open(other);
  await type(other, '#labSmoothingPercentSlider', '100');
  await loadGlobal(other, LAB);
  await loadK(other, K_LAB);
  const expected = await exported(other);
  await open(page);
  await type(page, '#labSmoothingPercentSlider', '100');
  await loadK(page, K_LAB);
  await loadGlobal(page, LAB);
  expectSame(expected, await exported(page), 'smoothed');
});

// Edit Mode holds the correction in points, so a new smoothing or density mode reseeds them.
for (const order of ['LAB, then Edit Mode', 'Edit Mode, then LAB']) {
  for (const setting of ['smoothing', 'density mode']) {
    for (const limit of [false, true]) {
      test(`${order}: ${setting} matches the same change with Edit Mode off, and comes back${limit ? ', with a lowered limit' : ''}`, async ({ page, browser }) => {
        const change = async (target: Page, on: boolean) => {
          if (setting === 'smoothing') await type(target, '#labSmoothingPercentSlider', on ? '100' : '0');
          else {
            await target.evaluate(() => (document.getElementById('labDensityModeToggle') as HTMLInputElement).click());
            await target.waitForTimeout(700);
          }
        };
        const other = await (await browser.newContext()).newPage();
        await open(other);
        await loadGlobal(other, LAB);
        if (limit) await limitK(other, '30');
        await change(other, true);
        const changed = await exported(other);

        await open(page);
        if (order.startsWith('Edit')) await setEditMode(page, true);
        await loadGlobal(page, LAB);
        await setEditMode(page, true);
        if (limit) await limitK(page, '30');
        const before = await exported(page);
        await change(page, true);
        expectSame(changed, await exported(page), 'changed', 450);
        await change(page, false);
        expectSame(before, await exported(page), 'back', 450);
        if (limit) expect(peak((await exported(page)).K)).toBeLessThanOrEqual(19661);
      });
    }
  }

  test(`${order}: an edited channel keeps its points when smoothing changes, and says so`, async ({ page }) => {
    await open(page);
    if (order.startsWith('Edit')) await setEditMode(page, true);
    await loadGlobal(page, LAB);
    await setEditMode(page, true);
    await nudgeK(page);
    const edited = await exported(page);
    await type(page, '#labSmoothingPercentSlider', '100');
    const now = await exported(page);
    expect(maxDiff(edited.K, now.K)).toBeLessThanOrEqual(2);
    expect(maxDiff(edited.LK, now.LK)).toBeGreaterThan(100);
    await expect(page.locator('#statusContainer')).toContainText('K keeps its edited points');
  });
}

for (const [globalName, load] of Object.entries(globals)) {
  for (const order of ['before', 'after']) {
    test(`Edit Mode off and on again, ${globalName} loaded ${order === 'before' ? 'with it on' : 'first'}: the correction is not applied again`, async ({ page }) => {
      await open(page);
      if (order === 'before') await setEditMode(page, true);
      await load(page);
      const corrected = await exported(page);
      for (const on of [true, false, true, true, false, true]) {
        await setEditMode(page, on);
        expectSame(corrected, await exported(page), `Edit Mode ${on}`, 900);
      }
    });
  }

  test(`K loaded after Edit Mode baked ${globalName}, Edit Mode off: keeps the global correction`, async ({ page, browser }) => {
    const other = await (await browser.newContext()).newPage();
    await open(other);
    await load(other);
    await loadK(other, K_LAB);
    const expected = await exported(other);
    await open(page);
    await load(page);
    await setEditMode(page, true);
    await setEditMode(page, false);
    await loadK(page, K_LAB);
    expectSame(expected, await exported(page), 'both', 900);
  });
}
