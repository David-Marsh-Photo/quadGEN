import { test, expect, type Page } from '@playwright/test';
import fs from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';
import { parseQuadFile } from '../../src/js/data/quad-parser.js';
import { cropCurvesToBlack } from '../../src/js/core/print-black.js';

const V5_QUAD = resolve('testdata/gravure-40patch-v5.quad');
const V5_LAB = resolve('testdata/gravure-40patch-v5-lab.txt');
const KCLK = resolve('data/KCLK.quad');

type Pair = { quad: string; lab: string };

const rowsOf = (file: string) => fs.readFileSync(file, 'utf-8').trim().split(/\r?\n/).slice(1)
  .map((line) => line.split(/\s+/).slice(0, 2).map(Number) as [number, number]);

const labText = (rows: number[][]) => ['GRAY\tLAB_L\tLAB_A\tLAB_B', ...rows.map(([x, l]) => `${x}\t${l}\t0\t0`)].join('\n');

// A 21-step print that is darkest at 90% and reads lighter after it.
const reversedRows = Array.from({ length: 21 }, (_, i) => {
  const x = i * 5;
  return [x, x <= 90 ? 95 - 75 * (x / 90) ** 0.8 : 20 + (x - 90) * 0.4];
});

const asFile = (name: string, text: string) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(text) });

async function open(page: Page) {
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(() => typeof (window as any).getLoadedQuadData === 'function' && (window as any).buildFile);
  // Startup schedules a refresh that records channel ends; a quad loaded before it runs loses Global Scale.
  await page.waitForTimeout(700);
}

async function loadQuad(page: Page, quad: string | ReturnType<typeof asFile>) {
  const name = typeof quad === 'string' ? quad.split('/').pop()! : quad.name;
  await page.setInputFiles('#quadFile', quad);
  await page.waitForFunction((n) => (window as any).getLoadedQuadData()?.filename === n, name);
  await page.waitForTimeout(400);
}

async function setScale(page: Page, percent: number) {
  const before = await page.evaluate(() => Math.max(...[...document.querySelectorAll('tr[data-channel] .end-input')].map((el) => Number((el as HTMLInputElement).value))));
  await page.evaluate((value) => (window as any).applyGlobalScale(value), percent);
  await expect.poll(() => page.evaluate(() => Math.max(...[...document.querySelectorAll('tr[data-channel] .end-input')].map((el) => Number((el as HTMLInputElement).value))))).toBeLessThan(before * (percent / 100) + 2);
  await page.waitForTimeout(300);
}

async function loadLab(page: Page, lab: string | ReturnType<typeof asFile>) {
  const name = typeof lab === 'string' ? lab.split('/').pop()! : lab.name;
  await page.setInputFiles('#linearizationFile', lab);
  await page.waitForFunction((n) => {
    const state = (window as any).LinearizationState;
    return state?.getGlobalData()?.filename === n && state.globalData && document.getElementById('globalLinearizationFilename')?.textContent?.includes(n);
  }, name);
  await page.waitForTimeout(400); // debounced refreshes settle
}

// Exported curves without the header comments.
const exported = (page: Page) => page.evaluate(() =>
  ((window as any).buildFile() as string).split('\n').filter((line) => line && !line.startsWith('#')).join(','));

async function setBlack(page: Page, value: string) {
  await page.locator('[data-tab="global"]').first().click();
  await page.selectOption('#printBlackSelect', value);
  await page.waitForTimeout(400);
}

function handCropped(pair: Pair, rows: number[][], black: number) {
  const parsed = parseQuadFile(fs.readFileSync(pair.quad, 'utf-8'));
  const curves = cropCurvesToBlack(parsed.curves, black) as Record<string, number[]>;
  const quadText = [`## QuadToneRIP ${parsed.channels.join(',')}`,
    ...parsed.channels.flatMap((name: string) => [`# ${name} curve`, ...curves[name].map(String)])].join('\n') + '\n';
  const kept = rows.filter(([x]) => x <= black + 1e-6).map(([x, l]) => [Math.min(100, (x / black) * 100), l]);
  return { quad: asFile('cropped.quad', quadText), lab: asFile('reversed.txt', labText(kept)) };
}

const maxDiff = (a: string, b: string) => {
  const x = a.split(',').map(Number);
  const y = b.split(',').map(Number);
  expect(x.length).toBe(y.length);
  return x.reduce((max, value, i) => Math.max(max, Math.abs(value - y[i])), 0);
};

// The Density Solver carries state between loads, so it is only comparable within one session.
const variants: Array<{ name: string; sameSession?: boolean; tolerance?: number; prepare?: (page: Page) => Promise<void> }> = [
  { name: 'default' },
  { name: 'LAB smoothing 300%', prepare: (page) => page.evaluate(() => { const s = document.getElementById('labSmoothingPercentSlider') as HTMLInputElement; s.value = '300'; s.dispatchEvent(new Event('input', { bubbles: true })); }) },
  { name: 'Density Solver', sameSession: true, prepare: (page) => page.evaluate(() => { const r = document.querySelector('input[name="correctionMethod"][value="densitySolver"]') as HTMLInputElement; r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }) },
  { name: 'global scale 80%', prepare: (page) => setScale(page, 80) },
  // A one-unit rounding of a channel's End can move a Smart point by one sample.
  { name: 'Edit Mode', tolerance: 16, prepare: (page) => page.evaluate(() => { (window as any).setEditMode(true); }) }
];

for (const pairName of ['single-ink', 'multi-ink'] as const) {
  for (const variant of pairName === 'multi-ink' ? variants : variants.slice(0, 1)) {
    test(`print black exports what a cropped quad and rebased readings would: ${pairName}, ${variant.name}`, async ({ page, browser }) => {
      const pair = { quad: pairName === 'single-ink' ? V5_QUAD : KCLK, lab: '' };
      const run = async (target: Page, quad: any, lab: any) => {
        await open(target);
        await loadQuad(target, quad);
        if (variant.prepare) { await variant.prepare(target); await target.waitForTimeout(600); }
        await loadLab(target, lab);
      };
      await run(page, pair.quad, asFile('reversed.txt', labText(reversedRows)));
      const before = await exported(page);
      await setBlack(page, '90');
      const actual = await exported(page);

      const hand = handCropped(pair, reversedRows, 90);
      let expected: string;
      if (variant.sameSession) {
        await loadQuad(page, hand.quad);
        await loadLab(page, hand.lab);
        expected = await exported(page);
      } else {
        const other = await (await browser.newContext()).newPage();
        await run(other, hand.quad, hand.lab);
        expected = await exported(other);
      }

      expect(maxDiff(actual, before)).toBeGreaterThan(50);
      expect(maxDiff(actual, expected)).toBeLessThanOrEqual(variant.tolerance ?? 1);
    });
  }
}

const REVERSED = asFile('reversed.txt', labText(reversedRows));

// Curves as loaded from the file, in export order.
const quadValues = (file: string) => {
  const parsed = parseQuadFile(fs.readFileSync(file, 'utf-8'));
  return parsed.channels.flatMap((name: string) => parsed.curves[name]).join(',');
};

test('offers the open-bite step, applies it in one click, and records it in the quad', async ({ page }) => {
  await open(page);
  await loadQuad(page, V5_QUAD);
  await expect(page.locator('#printBlackControls')).toBeHidden();
  await loadLab(page, V5_LAB);
  await page.locator('[data-tab="global"]').first().click();

  await expect(page.locator('#printBlackNote')).toHaveText(
    '100% reads 0.91 L* lighter than 99.8%. If this is open bite, set black to 99.8%.');
  await expect(page.locator('#printBlackSelect')).toHaveValue('100');
  await page.locator('#printBlackSuggestBtn').click();

  await expect(page.locator('#printBlackSelect option:checked')).toHaveText('99.8% · L* 22.23 (darkest)');
  await expect(page.locator('#printBlackNote')).toHaveText('1 step past black ignored.');
  await expect(page.locator('#printBlackSuggestBtn')).toBeHidden();
  const file = await page.evaluate(() => (window as any).buildFile() as string);
  expect(file).toContain('#   Print black: 99.8% step (L* 22.23)');
  expect(Math.max(...file.split('\n').filter((l) => l && !l.startsWith('#')).map(Number))).toBe(19433);
});

test('asks for the quad when only readings are loaded, and stays quiet without a reversal', async ({ page }) => {
  await open(page);
  await loadLab(page, REVERSED);
  await expect(page.locator('#printBlackSelect')).toBeDisabled();
  await expect(page.locator('#printBlackNote')).toContainText('load the .quad');
  await loadQuad(page, V5_QUAD);
  await loadLab(page, asFile('straight.txt', labText([[0, 95], [25, 78], [50, 60], [75, 40], [100, 20]])));
  await expect(page.locator('#printBlackSelect')).toBeEnabled();
  await expect(page.locator('#printBlackSuggestBtn')).toBeHidden();
});

for (const quad of [KCLK]) {
  const name = quad.split('/').pop();

  test(`choices never stack, and 100% restores the correction exactly: ${name}`, async ({ page }) => {
    await open(page);
    await loadQuad(page, quad);
    await loadLab(page, REVERSED);
    const original = await exported(page);
    await setBlack(page, '85');
    const direct85 = await exported(page);
    await setBlack(page, '95');
    await setBlack(page, '85');
    expect(await exported(page)).toBe(direct85);
    await setBlack(page, '100');
    expect(await exported(page)).toBe(original);
  });

  for (const scale of [100, 80]) {
    // Off has always shown the quad unscaled, whatever Global Scale is set to.
    test(`undo and redo are one exact step, and Off shows the full quad: ${name}, scale ${scale}%`, async ({ page }) => {
      await open(page);
      await loadQuad(page, quad);
      const full = await exported(page);
      if (scale !== 100) await setScale(page, scale);
      if (scale === 100) expect(full).toBe(quadValues(quad));
      await loadLab(page, REVERSED);
      const original = await exported(page);
      await setBlack(page, '90');
      const cropped = await exported(page);

      await page.locator('#undoBtn').click();
      await page.waitForTimeout(300);
      expect(await exported(page)).toBe(original);
      await expect(page.locator('#printBlackSelect')).toHaveValue('100');
      await page.locator('#redoBtn').click();
      await page.waitForTimeout(300);
      expect(await exported(page)).toBe(cropped);
      await expect(page.locator('#printBlackSelect')).toHaveValue('90');

      const toggle = page.locator('#globalLinearizationToggle');
      await toggle.evaluate((el: HTMLInputElement) => el.click());
      await page.waitForTimeout(400);
      expect(maxDiff(await exported(page), full)).toBeLessThanOrEqual(1);
      await expect(page.locator('#printBlackSelect')).toBeDisabled();
      await toggle.evaluate((el: HTMLInputElement) => el.click());
      await page.waitForTimeout(400);
      expect(maxDiff(await exported(page), cropped)).toBeLessThanOrEqual(1);

      await page.locator('#undoBtn').click();
      await page.waitForTimeout(300);
      expect(maxDiff(await exported(page), full)).toBeLessThanOrEqual(1);
      await page.locator('#undoBtn').click();
      await page.waitForTimeout(300);
      expect(maxDiff(await exported(page), cropped)).toBeLessThanOrEqual(1);
    });
  }
}

test('smoothing, gain and scale changes after setting black match the hand-cropped pair', async ({ page, browser }) => {
  const adjust = async (target: Page) => {
    await target.evaluate(() => {
      const set = (id: string, value: string, type: string) => {
        const el = document.getElementById(id) as HTMLInputElement;
        el.value = value;
        el.dispatchEvent(new Event(type, { bubbles: true }));
      };
      set('labSmoothingPercentSlider', '200', 'input');
      set('correctionGainSlider', '60', 'change');
      (window as any).applyGlobalScale(90);
    });
    await target.waitForTimeout(900);
  };
  await open(page);
  await loadQuad(page, KCLK);
  await loadLab(page, REVERSED);
  await setBlack(page, '90');
  await adjust(page);
  const other = await (await browser.newContext()).newPage();
  await open(other);
  const hand = handCropped({ quad: KCLK, lab: '' }, reversedRows, 90);
  await loadQuad(other, hand.quad);
  await loadLab(other, hand.lab);
  await adjust(other);
  expect(maxDiff(await exported(page), await exported(other))).toBeLessThanOrEqual(1);
});

test('a new measurement, manual entry or quad starts again from 100%', async ({ page }) => {
  await open(page);
  await loadQuad(page, V5_QUAD);
  await loadLab(page, REVERSED);
  const original = await exported(page);
  await setBlack(page, '90');
  await loadLab(page, asFile('again.txt', labText(reversedRows)));
  await expect(page.locator('#printBlackSelect')).toHaveValue('100');
  expect(await exported(page)).toBe(original);

  await setBlack(page, '90');
  await page.evaluate(() => (document.getElementById('manualLstarBtn') as HTMLButtonElement).click());
  const inputs = page.locator('#lstarInputs .lstar-input');
  const values = [95, 78, 60, 40, 20];
  for (let i = 0; i < values.length; i += 1) await inputs.nth(i).fill(String(values[i]));
  await page.locator('#generateFromLstar').click();
  await page.waitForTimeout(400);
  await expect(page.locator('#printBlackSelect')).toHaveValue('100');
  expect(await page.evaluate(() => Math.max(...(window as any).getLoadedQuadData().originalCurves.K))).toBe(19481);

  await setBlack(page, '75');
  await expect(page.locator('#globalLinearizationFilename')).toHaveText('Manual L* Entry');
  await loadQuad(page, KCLK);
  await expect(page.locator('#printBlackControls')).toBeHidden();
  expect(await exported(page)).toBe(quadValues(KCLK));
});

test('warns before discarding ink-limit changes and does nothing when declined', async ({ page }) => {
  await open(page);
  await loadQuad(page, KCLK);
  await loadLab(page, REVERSED);
  await page.evaluate(() => {
    const input = document.querySelector('tr[data-channel="C"] .percent-input') as HTMLInputElement;
    input.value = '5';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForTimeout(400);
  const before = await exported(page);
  const messages: string[] = [];
  page.on('dialog', (dialog) => { messages.push(dialog.message()); dialog.dismiss(); });
  await setBlack(page, '90');
  expect(messages).toEqual([expect.stringContaining('ink-limit changes')]);
  expect(await exported(page)).toBe(before);
  await expect(page.locator('#printBlackSelect')).toHaveValue('100');
});

test('warns about Smart edits, rebuilds when accepted, and Revert keeps the chosen black', async ({ page }) => {
  await open(page);
  await loadQuad(page, V5_QUAD);
  await loadLab(page, REVERSED);
  await page.evaluate(() => (window as any).setEditMode(true));
  await page.waitForTimeout(500);
  await setBlack(page, '90');
  const cropped = await exported(page);
  const edit = async () => {
    await page.evaluate(() => {
      const result = (window as any).adjustSmartKeyPointByIndex('K', 3, { deltaOutput: 4 });
      if (result && result.success === false) throw new Error(result.message);
    });
    await page.waitForTimeout(300);
    expect(await exported(page)).not.toBe(cropped);
  };

  await edit();
  await page.evaluate(() => (document.getElementById('revertGlobalToMeasurementBtn') as HTMLButtonElement).click());
  await page.waitForTimeout(500);
  await expect(page.locator('#printBlackSelect')).toHaveValue('90');
  expect(await page.evaluate(() => Math.max(...(window as any).getLoadedQuadData().curves.K))).toBe(Math.max(...cropped.split(',').map(Number)));

  await edit();
  const messages: string[] = [];
  page.on('dialog', (dialog) => { messages.push(dialog.message()); dialog.accept(); });
  await setBlack(page, '85');
  expect(messages).toEqual([expect.stringContaining('Smart edits')]);
  await setBlack(page, '90');
  expect(maxDiff(await exported(page), cropped)).toBeLessThanOrEqual(1);
});

test('warns about Smart edits even while global correction is baked into Edit Mode', async ({ page }) => {
  await open(page);
  await loadQuad(page, V5_QUAD);
  await loadLab(page, REVERSED);
  await page.evaluate(() => (window as any).setEditMode(true));
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const result = (window as any).adjustSmartKeyPointByIndex('K', 3, { deltaOutput: 4 });
    if (result && result.success === false) throw new Error(result.message);
  });
  await page.waitForTimeout(300);
  const edited = await exported(page);

  const messages: string[] = [];
  page.on('dialog', (dialog) => { messages.push(dialog.message()); dialog.dismiss(); });
  await setBlack(page, '90');
  expect(messages).toEqual([expect.stringContaining('Smart edits')]);
  expect(await exported(page)).toBe(edited);
  await expect(page.locator('#printBlackSelect')).toHaveValue('100');
});

test('warns about per-channel corrections, clears them when accepted, and restores on undo', async ({ page }) => {
  await open(page);
  await loadQuad(page, V5_QUAD);
  await loadLab(page, REVERSED);
  const perChannelLab = asFile('per-k.txt', labText([[0, 95], [25, 80], [50, 55], [75, 35], [100, 18]]));
  await page.setInputFiles('tr[data-channel="K"] input.per-channel-file', perChannelLab);
  await page.waitForFunction(() => !!(window as any).LinearizationState?.getPerChannelData?.('K'));
  await page.waitForTimeout(400);
  const withPerChannel = await exported(page);

  const messages: string[] = [];
  page.on('dialog', (dialog) => { messages.push(dialog.message()); dialog.accept(); });
  await setBlack(page, '90');
  expect(messages).toEqual([expect.stringContaining('per-channel corrections')]);

  expect(await page.evaluate(() => ({
    hasPerChannel: !!(window as any).LinearizationState?.getPerChannelData?.('K'),
    hasPerApp: !!(window as any).getAppState?.()?.perChannelLinearization?.K,
    bakedAttr: document.querySelector('tr[data-channel="K"] .per-channel-toggle')?.getAttribute('data-baked')
  }))).toEqual({ hasPerChannel: false, hasPerApp: false, bakedAttr: null });

  const fileAfter = await page.evaluate(() => (window as any).buildFile() as string);
  expect(fileAfter).not.toContain('# - Per-channel:');

  // A subsequent Print black change should not warn again once cleared.
  await setBlack(page, '85');
  expect(messages).toHaveLength(1);

  // Undo twice (85 -> 90 -> pre-Print-black) restores the per-channel correction and curves.
  await page.locator('#undoBtn').click();
  await page.waitForTimeout(300);
  await page.locator('#undoBtn').click();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => !!(window as any).LinearizationState?.getPerChannelData?.('K'))).toBe(true);
  expect(maxDiff(await exported(page), withPerChannel)).toBeLessThanOrEqual(1);
});

// Through the panel's own button, so the edit takes the same path as a user's.
async function nudge(page: Page, ordinal = 3) {
  await page.evaluate((point) => {
    const select = document.getElementById('editChannelSelect') as HTMLSelectElement;
    select.value = 'K';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    (window as any).EDIT.selectedOrdinal = point;
    document.getElementById('editNudgeYUp')!.click();
  }, ordinal);
  await page.waitForTimeout(300);
}

async function loadPerChannelK(page: Page) {
  await page.setInputFiles('tr[data-channel="K"] input.per-channel-file',
    asFile('per-k.txt', labText([[0, 95], [25, 80], [50, 55], [75, 35], [100, 18]])));
  await page.waitForFunction(() => !!(window as any).LinearizationState?.getPerChannelData?.('K'));
  await page.waitForTimeout(400);
}

async function clickHistory(page: Page, button: '#undoBtn' | '#redoBtn') {
  await page.locator(button).click();
  await page.waitForTimeout(300);
}

async function dragK(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.beginSmartPointDrag('K', 3);
    w.updateSmartPointDrag('K', 3, { outputPercent: 6 });
    w.endSmartPointDrag();
  });
  await page.waitForTimeout(300);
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
  await expect(page.locator('#globalLinearizationFilename')).toHaveText(/Manual L\* Entry/);
  await page.waitForTimeout(400);
}

const setEditMode = async (page: Page, on: boolean) => {
  await page.evaluate((value) => (window as any).setEditMode(value), on);
  await page.waitForTimeout(500);
};

// Loading a measurement restarts from the loaded quad, so it must give the same curve whatever Edit Mode
// held before. Smart points approximate that curve, so allow the fit error of turning Edit Mode on afterwards.
const SMART_FIT_TOLERANCE = 700;
const loadedWithEditModeOn: Array<{ name: string; edit?: (page: Page) => Promise<unknown>; undone?: boolean; editOff?: boolean; manual?: boolean; dense?: boolean }> = [
  { name: 'no edit' },
  { name: 'no edit, 41 patches', dense: true },
  { name: 'no edit, Manual L*', manual: true },
  { name: 'a kept nudge', edit: (page) => nudge(page) },
  { name: 'an undone drag', edit: dragK, undone: true },
  { name: 'an undone drag, 41 patches', edit: dragK, undone: true, dense: true },
  { name: 'an inserted point', edit: (page) => page.evaluate(() => (window as any).insertSmartKeyPointAt('K', 37)) },
  { name: 'a deleted point', edit: (page) => page.evaluate(() => (window as any).deleteSmartKeyPointByIndex('K', 5, { allowOutsideRange: true })) },
  { name: 'an undone drag, Edit Mode off then on again', edit: dragK, undone: true, editOff: true },
  { name: 'a kept drag, Manual L*', edit: dragK, manual: true },
  { name: 'an undone drag, Manual L*', edit: dragK, undone: true, manual: true }
];

for (const { name, edit, undone, editOff, manual, dense } of loadedWithEditModeOn) {
  test(`a measurement loaded in Edit Mode corrects the loaded quad: ${name}`, async ({ page, browser }) => {
    const load = async (target: Page) => {
      if (manual) await applyManualLstar(target); else await loadLab(target, dense ? V5_LAB : REVERSED);
    };
    const reference = await (await browser.newContext()).newPage();
    await open(reference);
    await loadQuad(reference, V5_QUAD);
    const uncorrected = await exported(reference);
    await load(reference);
    const correct = await exported(reference);
    expect(maxDiff(correct, uncorrected)).toBeGreaterThan(800);

    await open(page);
    await loadQuad(page, V5_QUAD);
    await setEditMode(page, true);
    if (edit) {
      const points = () => page.evaluate(() => JSON.stringify((window as any).ControlPoints.get('K').points));
      const before = await points();
      await edit(page);
      await page.waitForTimeout(300);
      expect(await points()).not.toBe(before);
      if (undone) await clickHistory(page, '#undoBtn');
    }
    if (editOff) await setEditMode(page, false);
    await load(page);
    if (editOff) await setEditMode(page, true);

    expect(maxDiff(await exported(page), correct)).toBeLessThanOrEqual(SMART_FIT_TOLERANCE);
    expect(await page.evaluate(() => (window as any).isEditModeEnabled())).toBe(true);
    expect(await page.evaluate(() => (window as any).ControlPoints.get('K').points.length)).toBeGreaterThan(2);
  });
}

test('Print black gives the same curve with Edit Mode on as off', async ({ page, browser }) => {
  const run = async (target: Page, editOn: boolean) => {
    await open(target);
    await loadQuad(target, V5_QUAD);
    await loadLab(target, REVERSED);
    if (editOn) await setEditMode(target, true);
    await setBlack(target, '90');
    return exported(target);
  };
  const off = await run(await (await browser.newContext()).newPage(), false);
  expect(maxDiff(await run(page, true), off)).toBeLessThanOrEqual(SMART_FIT_TOLERANCE);
});

test('undo after a measurement replaces edited points brings the edited curve back', async ({ page }) => {
  await open(page);
  await loadQuad(page, V5_QUAD);
  await setEditMode(page, true);
  await dragK(page);
  const edited = await exported(page);
  await applyManualLstar(page);
  expect(maxDiff(await exported(page), edited)).toBeGreaterThan(50);
  await clickHistory(page, '#undoBtn');
  expect(await exported(page)).toBe(edited);
});

test('undo of Print black keeps a baked per-channel correction locked, so it cannot apply twice', async ({ page }) => {
  await open(page);
  await loadQuad(page, V5_QUAD);
  await loadLab(page, REVERSED);
  await loadPerChannelK(page);
  const toggle = page.locator('tr[data-channel="K"] .per-channel-toggle');
  const lock = () => toggle.evaluate((el: HTMLInputElement) => ({ disabled: el.disabled, checked: el.checked, baked: el.dataset.baked, title: el.title }));
  const before = await exported(page);
  const lockBefore = await lock();
  expect(lockBefore).toMatchObject({ disabled: true, checked: false, baked: 'true' });

  page.on('dialog', (dialog) => dialog.accept());
  await setBlack(page, '90');
  for (const steps of [['#undoBtn'], ['#redoBtn', '#undoBtn']] as const) {
    for (const button of steps) await clickHistory(page, button);
    expect(await lock()).toEqual(lockBefore);
    await toggle.evaluate((el: HTMLInputElement) => el.click());
    await page.waitForTimeout(300);
    expect(await exported(page)).toBe(before);
  }
});

test('a per-channel correction restored by undo does not follow the operator to another quad', async ({ page }) => {
  await open(page);
  await loadQuad(page, V5_QUAD);
  await loadLab(page, REVERSED);
  await loadPerChannelK(page);
  page.on('dialog', (dialog) => dialog.accept());
  await setBlack(page, '90');
  await clickHistory(page, '#undoBtn');

  await loadQuad(page, KCLK);
  await loadLab(page, REVERSED);
  await clickHistory(page, '#undoBtn');
  expect(await page.evaluate(() => ({
    data: !!(window as any).LinearizationState.getPerChannelData('K'),
    filename: (window as any).getAppState().perChannelFilenames?.K ?? null,
    tooltip: document.querySelector('tr[data-channel="K"] .per-channel-btn')!.getAttribute('data-tooltip')
  }))).toEqual({ data: false, filename: null, tooltip: 'Load LUT.cube, LABdata.txt, or .acv curve files' });
});

test('redo of a newer per-channel file restores that file, not the one Print black saved', async ({ page }) => {
  await open(page);
  await loadQuad(page, V5_QUAD);
  await loadLab(page, REVERSED);
  await loadPerChannelK(page);
  page.on('dialog', (dialog) => dialog.accept());
  await setBlack(page, '90');
  await clickHistory(page, '#undoBtn');
  const state = () => page.evaluate(() => ({
    file: (window as any).LinearizationState.getPerChannelData('K')?.filename,
    tooltip: document.querySelector('tr[data-channel="K"] .per-channel-btn')!.getAttribute('data-tooltip'),
    disabled: (document.querySelector('tr[data-channel="K"] .per-channel-toggle') as HTMLInputElement).disabled
  }));

  await page.setInputFiles('tr[data-channel="K"] input.per-channel-file',
    asFile('newer-k.txt', labText([[0, 95], [25, 60], [50, 40], [75, 28], [100, 18]])));
  await expect.poll(async () => (await state()).file).toBe('newer-k.txt');
  await page.waitForTimeout(400);
  const newer = await exported(page);

  await clickHistory(page, '#undoBtn');
  expect(await state()).toEqual({ file: 'per-k.txt', tooltip: 'Loaded: per-k.txt', disabled: true });
  await clickHistory(page, '#redoBtn');
  expect(await state()).toEqual({ file: 'newer-k.txt', tooltip: 'Loaded: newer-k.txt', disabled: true });
  expect(await exported(page)).toBe(newer);
});

for (const baked of [true, false]) {
  test(`an undone point edit does not warn, a kept one does: correction ${baked ? 'baked' : 'live'}`, async ({ page }) => {
    await open(page);
    await loadQuad(page, V5_QUAD);
    if (!baked) await setEditMode(page, true);
    await loadLab(page, REVERSED);
    if (baked) await setEditMode(page, true);
    expect(await page.evaluate(() => !!(window as any).LinearizationState.getGlobalBakedMeta())).toBe(baked);

    const messages: string[] = [];
    page.on('dialog', (dialog) => { messages.push(dialog.message()); dialog.dismiss(); });
    const before = await exported(page);
    await dragK(page);
    expect(maxDiff(await exported(page), before)).toBeGreaterThan(50);
    await setBlack(page, '90');
    expect(messages).toEqual([expect.stringContaining('Smart edits')]);

    await clickHistory(page, '#undoBtn');
    await setBlack(page, '90');
    expect(messages).toHaveLength(1);
    await expect(page.locator('#printBlackSelect')).toHaveValue('90');
  });
}
