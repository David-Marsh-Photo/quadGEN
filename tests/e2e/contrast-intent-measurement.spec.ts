import { test, expect, type Page } from '@playwright/test';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

const QUAD = resolve('data/TRIFORCE_V4.quad');
const LAB = resolve('data/TRIFORCE_V4.txt');
const PER_CHANNEL = {
  name: 'per-k.txt',
  mimeType: 'text/plain',
  buffer: Buffer.from(['GRAY\tLAB_L\tLAB_A\tLAB_B', '0\t95\t0\t0', '25\t80\t0\t0', '50\t55\t0\t0', '75\t35\t0\t0', '100\t18\t0\t0'].join('\n'))
};

const exported = (page: Page) => page.evaluate(() =>
  ((window as any).buildFile() as string).split('\n').filter((line) => line && !line.startsWith('#')).map(Number));

const maxDiff = (a: number[], b: number[]) => {
  expect(a.length).toBe(b.length);
  return a.reduce((max, value, i) => Math.max(max, Math.abs(value - b[i])), 0);
};

async function open(page: Page) {
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(() => typeof (window as any).getLoadedQuadData === 'function' && (window as any).buildFile);
  await page.waitForTimeout(700);
  await page.setInputFiles('#quadFile', QUAD);
  await page.waitForFunction(() => (window as any).getLoadedQuadData()?.filename === 'TRIFORCE_V4.quad');
  await page.waitForTimeout(400);
}

async function loadLab(page: Page) {
  await page.setInputFiles('#linearizationFile', LAB);
  await page.waitForFunction(() => (window as any).LinearizationState?.getGlobalData()?.filename === 'TRIFORCE_V4.txt');
  await page.waitForTimeout(400);
}

async function loadPerChannelK(page: Page) {
  await page.setInputFiles('tr[data-channel="K"] input.per-channel-file', PER_CHANNEL);
  await page.waitForFunction(() => !!(window as any).LinearizationState?.getPerChannelData?.('K'));
  await page.waitForTimeout(400);
}

async function pickIntent(page: Page, id: string) {
  await page.evaluate((value) => {
    const select = document.getElementById('contrastIntentSelect') as HTMLSelectElement;
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }, id);
  await page.waitForTimeout(500); // the change is applied two frames later, then the preview settles
}

async function setLimit(page: Page, channel: string, percent: string) {
  await page.evaluate(([name, value]) => {
    const input = document.querySelector(`tr[data-channel="${name}"] .percent-input`) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, [channel, percent]);
  await page.waitForTimeout(300);
}

async function toggleCorrection(page: Page) {
  await page.evaluate(() => {
    const toggle = document.getElementById('globalLinearizationToggle') as HTMLInputElement;
    toggle.checked = !toggle.checked;
    toggle.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForTimeout(300);
}

const scale80 = async (page: Page) => {
  await page.evaluate(() => (window as any).applyGlobalScale(80));
  await page.waitForTimeout(400);
};

const limits = (page: Page) => page.evaluate(() =>
  [...document.querySelectorAll('tr[data-channel] .end-input')].map((el) => (el as HTMLInputElement).value));

for (const id of ['gamma22', 'filmic']) {
  test(`changing intent matches loading the measurement under that intent: ${id}`, async ({ page, browser }) => {
    const reference = await (await browser.newContext()).newPage();
    await open(reference);
    await reference.evaluate((value) => (window as any).setContrastIntent(value, {}, 'preset'), id);
    await loadLab(reference);
    const expected = await exported(reference);

    await open(page);
    await loadLab(page);
    const linear = await exported(page);
    await pickIntent(page, id);
    const changed = await exported(page);
    expect(maxDiff(changed, linear)).toBeGreaterThan(200);
    expect(maxDiff(changed, expected)).toBeLessThanOrEqual(1);
    // No channel may print its full ink across the range.
    for (let start = 0; start < changed.length; start += 256) {
      const curve = changed.slice(start, start + 256);
      const peak = Math.max(...curve);
      if (peak > 0) expect(curve.filter((value) => value === peak).length).toBeLessThan(64);
    }
    await pickIntent(page, 'linear');
    expect(await exported(page)).toEqual(linear);
  });
}

// `still`: a limit edit after a measurement turns a channel into a Smart curve, so the intent is declined.
const work: Array<{ name: string; still?: boolean; prepare: (page: Page) => Promise<void> }> = [
  { name: 'ink-limit edit', still: true, prepare: async (page) => { await loadLab(page); await setLimit(page, 'C', '5'); } },
  { name: 'Global Scale', prepare: async (page) => { await loadLab(page); await scale80(page); } },
  { name: 'per-channel correction under a global one', prepare: async (page) => { await loadLab(page); await loadPerChannelK(page); } }
];

for (const { name, still, prepare } of work) {
  test(`an intent round trip keeps the operator's work: ${name}`, async ({ page }) => {
    await open(page);
    await prepare(page);
    const before = await exported(page);
    const limitsBefore = await limits(page);
    await pickIntent(page, 'gamma22');
    expect(await limits(page)).toEqual(limitsBefore);
    if (!still) expect(maxDiff(await exported(page), before)).toBeGreaterThan(200);
    await pickIntent(page, 'linear');
    expect(await limits(page)).toEqual(limitsBefore);
    expect(await exported(page)).toEqual(before);
  });
}

test('a baked per-channel correction on its own is not removed by an intent change', async ({ page }) => {
  await open(page);
  const raw = await exported(page);
  await loadPerChannelK(page);
  const before = await exported(page);
  expect(maxDiff(before, raw)).toBeGreaterThan(200);
  await pickIntent(page, 'gamma22');
  expect(await exported(page)).toEqual(before);
});

test('an intent changed while the correction is off leaves the quad alone and applies when it is back on', async ({ page, browser }) => {
  const reference = await (await browser.newContext()).newPage();
  await open(reference);
  await loadLab(reference);
  await pickIntent(reference, 'gamma22');
  const expected = await exported(reference);

  await open(page);
  const raw = await exported(page);
  await loadLab(page);
  await toggleCorrection(page);
  expect(await exported(page)).toEqual(raw);
  await pickIntent(page, 'gamma22');
  expect(await exported(page)).toEqual(raw);
  await toggleCorrection(page);
  expect(maxDiff(await exported(page), expected)).toBeLessThanOrEqual(1);
});

for (const order of ['Edit Mode after the measurement', 'Edit Mode before the measurement']) {
  test(`an intent change is declined while Smart points hold the correction: ${order}`, async ({ page }) => {
    await open(page);
    const editOn = async () => {
      await page.evaluate(() => (window as any).setEditMode(true));
      await page.waitForTimeout(500);
    };
    if (order.endsWith('before the measurement')) await editOn();
    await loadLab(page);
    if (order.endsWith('after the measurement')) await editOn();
    await page.evaluate(() => {
      const select = document.getElementById('editChannelSelect') as HTMLSelectElement;
      select.value = 'K';
      select.dispatchEvent(new Event('change', { bubbles: true }));
      (window as any).EDIT.selectedOrdinal = 4;
      document.getElementById('editNudgeYUp')!.click();
    });
    await page.waitForTimeout(300);
    const before = await exported(page);

    await pickIntent(page, 'gamma22');
    expect(await exported(page)).toEqual(before);
    // The menu and the exported notes must describe the curve, so neither may move.
    await expect(page.locator('#contrastIntentSelect')).toHaveValue('linear');
    expect(await page.evaluate(() => (window as any).contrastIntent?.id)).toBe('linear');
    await expect(page.locator('#contrastIntentNote')).toContainText('Intent not changed');
  });
}
