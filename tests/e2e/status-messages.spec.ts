import { test, expect, type Page } from '@playwright/test';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

const QUAD = resolve('data/TRIFORCE_V4.quad');
const LAB = resolve('data/TRIFORCE_V4.txt');

const status = (page: Page) => page.locator('#statusContainer');
const lines = (page: Page) => page.locator('#statusContainer .status-line');

async function open(page: Page) {
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(() => typeof (window as any).showStatus === 'function' && (window as any).buildFile);
  await page.waitForTimeout(700);
}

async function loadQuad(page: Page) {
  await page.setInputFiles('#quadFile', QUAD);
  await page.waitForFunction(() => (window as any).getLoadedQuadData()?.filename === 'TRIFORCE_V4.quad');
  await page.waitForTimeout(400);
}

const say = (page: Page, message: string, how = 'showStatus') =>
  page.evaluate(([text, fn]) => (window as any)[fn](text), [message, how]);

test('a message appears, is announced, and never blocks the chart', async ({ page }) => {
  await open(page);
  await expect(lines(page)).toHaveCount(0);
  await expect(status(page)).toHaveAttribute('aria-live', 'polite');
  await say(page, 'Hello');
  await expect(lines(page)).toHaveText(['Hello']);
  await expect(lines(page).first()).toBeVisible();
  expect(await status(page).evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
});

test('messages clear themselves, and errors stay longer', async ({ page }) => {
  await page.clock.install();
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(() => typeof (window as any).showStatus === 'function');
  await page.clock.runFor(2000);
  await say(page, 'Saved');
  await say(page, 'Error loading global correction: bad file');
  await say(page, 'Curve generation failed', 'showError');
  await expect(lines(page)).toHaveCount(3);
  await expect(page.locator('#statusContainer .status-line.is-error')).toHaveCount(2);
  await page.clock.runFor(6000);
  await expect(lines(page)).toHaveText(['Error loading global correction: bad file', 'Curve generation failed']);
  await page.clock.runFor(6000);
  await expect(lines(page)).toHaveCount(0);
});

test('a running value updates one line, different messages stack, and text is never parsed as HTML', async ({ page }) => {
  await open(page);
  for (const percent of [20, 40, 60]) await say(page, `LAB smoothing set to ${percent}%`);
  await expect(lines(page)).toHaveText(['LAB smoothing set to 60%']);
  await say(page, 'Second');
  await say(page, 'Third');
  await say(page, '<img src=x onerror="window.__pwned=1">.txt');
  await expect(lines(page)).toHaveText(['Second', 'Third', '<img src=x onerror="window.__pwned=1">.txt']);
  expect(await page.evaluate(() => (window as any).__pwned)).toBeUndefined();
});

test('an error is not pushed out by routine messages', async ({ page }) => {
  await open(page);
  await say(page, 'Error loading K linearization: bad file');
  for (const text of ['one', 'two', 'three', 'four']) await say(page, text);
  await expect(lines(page)).toHaveCount(3);
  await expect(status(page)).toContainText('Error loading K linearization');
});

test('operators see what a load, a rejected file and a locked limit did', async ({ page }) => {
  await open(page);
  await loadQuad(page);
  await expect(status(page)).toContainText('Loaded TRIFORCE_V4.quad');
  await page.setInputFiles('#linearizationFile', LAB);
  await expect(status(page)).toContainText('Loaded global correction: TRIFORCE_V4.txt');

  await page.setInputFiles('#linearizationFile', { name: 'bad.txt', mimeType: 'text/plain', buffer: Buffer.from('GRAY\tLAB_L\nfoo\tbar\n') });
  await expect(page.locator('#statusContainer .status-line.is-error')).toContainText('Error loading global correction');

  await page.evaluate(() => (document.querySelector('tr[data-channel="K"] .channel-lock-btn') as HTMLButtonElement).click());
  await page.evaluate(() => {
    const input = document.querySelector('tr[data-channel="K"] .percent-input') as HTMLInputElement;
    input.disabled = false;
    input.value = '20';
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(status(page)).toContainText('K ink limit is locked');
});

test('messages describe what happened: scaling and smoothing', async ({ page }) => {
  await open(page);
  await loadQuad(page);
  await page.setInputFiles('#linearizationFile', LAB);
  await page.waitForFunction(() => !!(window as any).LinearizationState?.globalApplied);
  await page.waitForTimeout(400);
  const seen = await page.evaluateHandle(() => {
    const messages: string[] = [];
    (window as any).__quadDebug.statusService.subscribeStatus((m: { message: string }) => messages.push(m.message));
    return messages;
  });

  await page.locator('#scaleAllInput').fill('80');
  await page.locator('#scaleAllInput').press('Enter');
  await page.locator('#scaleAllInput').blur();
  await page.waitForTimeout(600);
  await page.evaluate(() => (window as any).applyGlobalScale(80));
  await page.evaluate(() => {
    const slider = document.getElementById('labSmoothingPercentSlider') as HTMLInputElement;
    slider.value = '40';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForTimeout(800);
  const messages = await seen.jsonValue();
  expect(messages.some((text) => /Scaled 3 channels/.test(text))).toBe(true);
  expect(messages.some((text) => /LAB smoothing set to 40%/.test(text))).toBe(true);
  expect(messages.filter((text) => /Scale unchanged|normalization set/.test(text))).toEqual([]);

  await page.evaluate(() => (document.getElementById('labDensityModeToggle') as HTMLInputElement).click());
  await expect.poll(async () => (await seen.jsonValue()).some((text) => /normalization set to log-density/.test(text))).toBe(true);
});

test('a .quad that cannot be loaded says why and leaves the loaded one alone', async ({ page }) => {
  await open(page);
  await loadQuad(page);
  const before = await page.evaluate(() => (window as any).buildFile());
  const errors = page.locator('#statusContainer .status-line.is-error');
  const files: [string, string, RegExp][] = [
    ['curve.txt', '1', /Error loading curve\.txt: .*\.quad file/],
    ['empty.quad', '', /Error loading empty\.quad: No \.quad file content/],
    ['short.quad', '## QuadToneRIP K\n1\n2\n', /Error loading short\.quad: Invalid \.quad data count/]
  ];
  for (const [name, text, message] of files) {
    await page.setInputFiles('#quadFile', { name, mimeType: 'text/plain', buffer: Buffer.from(text) });
    await expect(errors.last()).toContainText(message);
    // A cleared input lets the operator pick the same file again once it is fixed.
    await expect(page.locator('#quadFile')).toHaveValue('');
  }
  expect(await page.evaluate(() => (window as any).buildFile())).toBe(before);
});
