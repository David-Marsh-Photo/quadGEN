import { test, expect, type Locator, type Page } from '@playwright/test';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

const INDEX_URL = pathToFileURL(resolve('index.html')).href;
const STORAGE_KEY = 'quadgen.correctionMethod.v1';

async function contrastRatio(locator: Locator, property: 'color' | 'borderColor' = 'color') {
  return locator.evaluate((element, property) => {
    const parseColor = (value: string) => {
      const channels = value.match(/[\d.]+/g)?.map(Number) ?? [];
      const rgb = value.startsWith('color(srgb')
        ? channels.slice(0, 3).map((channel) => channel * 255)
        : channels.slice(0, 3);
      return { rgb, alpha: channels[3] ?? 1 };
    };
    const luminance = (rgb: number[]) => rgb
      .map((channel) => channel / 255)
      .map((channel) => channel <= 0.03928
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4)
      .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);

    const foreground = parseColor(getComputedStyle(element)[property]).rgb;
    let background = [255, 255, 255];
    for (let current: Element | null = element; current; current = current.parentElement) {
      const candidate = parseColor(getComputedStyle(current).backgroundColor);
      if (candidate.rgb.length === 3 && candidate.alpha === 1) {
        background = candidate.rgb;
        break;
      }
    }

    const [lighter, darker] = [luminance(foreground), luminance(background)]
      .sort((a, b) => b - a);
    return (lighter + 0.05) / (darker + 0.05);
  }, property);
}

test.describe('Options correction method', () => {
  test('offers Simple Scaling only, and says why the Density Solver is unavailable', async ({ page }) => {
    await page.addInitScript((key) => window.localStorage.setItem(key, 'densitySolver'), STORAGE_KEY);
    await page.goto(INDEX_URL);
    await page.locator('#optionsBtn').click();

    const group = page.getByRole('group', { name: 'Correction method' });
    await expect(group.getByRole('radio', { name: /Simple Scaling/ })).toBeChecked();
    const densitySolver = group.getByRole('radio', { name: /Density Solver/ });
    await expect(densitySolver).not.toBeChecked();
    await expect(densitySolver).toBeDisabled();
    await expect(group).toContainText('Unavailable until repaired');
  });

  test('a stored Density Solver preference still exports the Simple Scaling correction', async ({ page, browser }) => {
    const run = async (target: Page) => {
      await target.goto(INDEX_URL);
      await target.waitForFunction(() => typeof (window as any).buildFile === 'function');
      await target.waitForTimeout(700);
      await target.setInputFiles('#quadFile', resolve('testdata/gravure-40patch-v5.quad'));
      await target.waitForFunction(() => (window as any).getLoadedQuadData()?.filename === 'gravure-40patch-v5.quad');
      await target.waitForTimeout(400);
      await target.setInputFiles('#linearizationFile', resolve('testdata/gravure-40patch-v5-lab.txt'));
      await target.waitForFunction(() => (window as any).LinearizationState?.getGlobalData()?.filename === 'gravure-40patch-v5-lab.txt');
      await target.waitForTimeout(400);
      return target.evaluate(() => ((window as any).buildFile() as string).split('\n').filter((line) => line && !line.startsWith('#')).join(','));
    };
    await page.addInitScript((key) => window.localStorage.setItem(key, 'densitySolver'), STORAGE_KEY);
    expect(await run(page)).toBe(await run(await (await browser.newContext()).newPage()));
  });

  test('keeps primary Options text readable in dark mode', async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem('quadgen.theme', 'dark'));
    await page.goto(INDEX_URL);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('#optionsBtn').click();

    const title = page.locator('#optionsModalTitle');
    const optionLabel = page.locator('label[for="smartPointDragToggle"]');
    await expect(title).toBeVisible();
    await expect(optionLabel).toBeVisible();
    expect(await contrastRatio(title), 'Options title contrast').toBeGreaterThanOrEqual(4.5);
    expect(await contrastRatio(optionLabel), 'Options label contrast').toBeGreaterThanOrEqual(4.5);
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`keeps Options help controls distinguishable in ${theme} mode`, async ({ page }) => {
      await page.addInitScript((selectedTheme) => {
        window.localStorage.setItem('quadgen.theme', selectedTheme);
      }, theme);
      await page.goto(INDEX_URL);
      await page.locator('#optionsBtn').click();

      const helpButton = page.getByRole('button', { name: 'What does the correction method control?' });
      await expect(helpButton).toBeVisible();
      expect(await contrastRatio(helpButton), `${theme} help glyph contrast`)
        .toBeGreaterThanOrEqual(4.5);
      expect(await contrastRatio(helpButton, 'borderColor'), `${theme} help boundary contrast`)
        .toBeGreaterThanOrEqual(3);

      await helpButton.hover();
      expect(await contrastRatio(helpButton), `${theme} hovered help glyph contrast`)
        .toBeGreaterThanOrEqual(4.5);
      expect(await contrastRatio(helpButton, 'borderColor'), `${theme} hovered help boundary contrast`)
        .toBeGreaterThanOrEqual(3);
    });
  }

  test('gives every Options help control an accessible description', async ({ page }) => {
    await page.goto(INDEX_URL);
    await page.locator('#optionsBtn').click();

    const helpControls = [
      ['What does the correction method control?', /Simple Scaling is the default/],
      ['What does curve point dragging change?', /Enable to drag Smart key points directly/],
      ['What does the correction overlay do?', /Displays the dashed global correction target overlay/],
      ['What do measurement spot markers show?', /Displays an overlay of LAB measurement points/],
      ['What does the light blocking overlay do?', /Displays the density-weighted blocking curve/],
      ['What does the ink load overlay show?', /Displays a combined ink-percentage curve/],
    ] as const;

    for (const [name, description] of helpControls) {
      await expect(page.getByRole('button', { name })).toHaveAccessibleDescription(description);
    }

    await page.getByRole('button', { name: helpControls[0][0] }).focus();
    await expect(page.getByRole('tooltip')).toContainText('Choose the LAB correction pipeline');
  });

  test('contains keyboard focus and restores the Options trigger on Escape', async ({ page }) => {
    await page.goto(INDEX_URL);

    const trigger = page.locator('#optionsBtn');
    const modal = page.locator('#optionsModal');
    const firstControl = page.getByRole('button', { name: 'What does the correction method control?' });
    const closeButton = page.locator('#closeOptionsBtn');

    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(closeButton).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(firstControl).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(closeButton).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
