import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';
import { openGlobalCorrectionTab } from '../utils/history-helpers';

const indexUrl = pathToFileURL(resolve('index.html')).href;
const quadPath = resolve('testdata/gravure-40patch-v5.quad');
// A real plate scan (chart v1) with the scanner's embedded profile, reduced to 100 dpi.
const scanPath = resolve('testdata/scan-chart-v1-plate-100dpi.png');
const notAChartPath = resolve('testdata/highlight_bump_1d_cube.png');

const kCurve = (text: string) => {
  const lines = text.split('\n');
  const start = lines.indexOf('# K curve');
  return lines.slice(start + 1, start + 257).map(Number);
};
const maxDiff = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
const exportK = async (page) => kCurve(await page.evaluate(() => (window as any).buildFile()));

test('Scan Chart reads a plate scan into the same correction as its saved readings', async ({ page }, testInfo) => {
  await page.goto(indexUrl);
  await page.waitForFunction(() => typeof (window as any).buildFile === 'function');
  await page.setInputFiles('#quadFile', quadPath);
  await page.waitForFunction(() => ((window as any).getLoadedQuadData?.()?.curves?.K || []).length === 256);
  const baseK = await exportK(page);

  await openGlobalCorrectionTab(page);
  await page.click('#manualLstarBtn');
  await expect(page.locator('#lstarModal')).toBeVisible();
  await page.locator('#lstarTabManual').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#lstarTabScan')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#lstarScanPanel')).toBeVisible();
  await expect(page.locator('#lstarManualPanel')).toBeHidden();

  // The chart to print downloads as the uncompressed RGB TIFF.
  const chartDownload = page.waitForEvent('download');
  await page.click('#scanChartDownloadBtn');
  const chart = await chartDownload;
  expect(chart.suggestedFilename()).toBe('quadGEN_scan_chart_40x6_v2_720dpi_RGB.tif');
  const chartPath = testInfo.outputPath('chart.tif');
  await chart.saveAs(chartPath);
  expect(readFileSync(chartPath).length).toBe(35101056);
  // The inverted chart, for digital negatives: the same file with every value v as 255 - v.
  const invertedDownload = page.waitForEvent('download');
  await page.click('#scanChartDownloadInvertedBtn');
  const inverted = await invertedDownload;
  expect(inverted.suggestedFilename()).toBe('quadGEN_scan_chart_40x6_v2_720dpi_RGB_inverted.tif');
  const invertedPath = testInfo.outputPath('chart-inverted.tif');
  await inverted.saveAs(invertedPath);
  const [plain, flipped] = [readFileSync(chartPath), readFileSync(invertedPath)];
  expect(flipped.length).toBe(plain.length);
  expect(flipped[plain.length - 1]).toBe(255 - plain[plain.length - 1]);

  // An image that is not the chart is refused and nothing can be applied.
  await page.setInputFiles('#scanChartFile', notAChartPath);
  await expect(page.locator('#scanChartStatus')).toContainText('Check that the whole quadGEN scan chart is in the scan');
  await expect(page.locator('#generateFromLstar')).toBeDisabled();
  await expect(page.locator('#saveLstarTxt')).toBeDisabled();

  await page.setInputFiles('#scanChartFile', scanPath);
  await expect(page.locator('#scanChartStatus')).toHaveText('Read scan-chart-v1-plate-100dpi.png: 40 steps from 252 patches.');
  await expect(page.locator('#scanChartSummary')).toContainText('10 of 10 found');
  await expect(page.locator('#scanChartSummary')).toContainText('v1: paper gaps');

  const downloadEvent = page.waitForEvent('download');
  await page.click('#saveLstarTxt');
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe('scan-chart-v1-plate-100dpi-LAB.txt');
  const txtPath = testInfo.outputPath('scan-LAB.txt');
  await download.saveAs(txtPath);

  await page.click('#generateFromLstar');
  await expect(page.locator('#lstarModal')).toBeHidden();
  await expect(page.locator('#globalLinearizationFilename')).toHaveText('scan of scan-chart-v1-plate-100dpi.png');
  const scanK = await exportK(page);
  expect(maxDiff(scanK, baseK)).toBeGreaterThan(100);

  // One operator action, one undo step.
  await page.click('#undoBtn');
  await page.waitForFunction(() => (window as any).LinearizationState?.getGlobalData?.()?.format !== 'Scan Chart (LAB)');
  expect(maxDiff(await exportK(page), baseK)).toBe(0);

  // The same readings loaded as a LAB file give the same curve (the file rounds L* to 0.01).
  await page.setInputFiles('#linearizationFile', txtPath);
  await expect(page.locator('#globalLinearizationFilename')).toHaveText('scan-LAB.txt');
  expect(maxDiff(await exportK(page), scanK)).toBeLessThanOrEqual(16);
});

test('Scan Chart combines several prints, each counted once', async ({ page }, testInfo) => {
  // Two pulls of one plate (chart v2, printed with 2026v8.quad), reduced to 100 dpi with their scanner profile.
  const prints = [1, 2].map((i) => resolve(`testdata/scan-chart-v2-print-${i}-100dpi.png`));
  const names = prints.map((p) => p.split('/').pop());
  await page.goto(indexUrl);
  await page.waitForFunction(() => typeof (window as any).buildFile === 'function');
  await page.setInputFiles('#quadFile', quadPath);
  await page.waitForFunction(() => ((window as any).getLoadedQuadData?.()?.curves?.K || []).length === 256);
  await openGlobalCorrectionTab(page);
  await page.click('#manualLstarBtn');
  await page.click('#lstarTabScan');

  await page.setInputFiles('#scanChartFile', prints);
  const rows = page.locator('#scanChartList li');
  await expect(rows).toHaveCount(2);
  await expect(page.locator('#scanChartStatus')).toContainText(`Read ${names[1]}`);
  await expect(page.locator('#scanChartStatus')).toContainText('Combining 2 prints.');
  await expect(page.locator('#scanChartSummary')).toContainText('2 prints');
  await expect(page.locator('#scanChartSummary')).toContainText('Between prints');
  await expect(rows.nth(0)).toContainText('than the other print');

  // Selecting a print shows it; adding the same print again is noted, removing it clears the note.
  await rows.nth(0).locator('button[aria-pressed]').click();
  await expect(page.locator('#scanChartStatus')).toContainText(`Read ${names[0]}`);
  await page.setInputFiles('#scanChartFile', prints[0]);
  await expect(page.locator('#scanChartWarnings')).toContainText('look like the same print scanned twice');
  await page.click(`#scanChartList li:nth-child(3) button[aria-label="Remove ${names[0]}"]`);
  await expect(rows).toHaveCount(2);
  await expect(page.locator('#scanChartWarnings')).not.toContainText('same print');

  const downloadEvent = page.waitForEvent('download');
  await page.click('#saveLstarTxt');
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe('scan-chart-2-prints-LAB.txt');
  const txtPath = testInfo.outputPath('prints-LAB.txt');
  await download.saveAs(txtPath);
  const dataRows = readFileSync(txtPath, 'utf8').split('\n').filter((l) => /^\d/.test(l));
  expect(dataRows).toHaveLength(80);

  await page.click('#generateFromLstar');
  await expect(page.locator('#globalLinearizationFilename')).toHaveText(`scans of ${names[0]} and ${names[1]}`);
  const combinedK = await exportK(page);

  // The saved readings, every print as repeats, give the same curve.
  await page.setInputFiles('#linearizationFile', txtPath);
  await expect(page.locator('#globalLinearizationFilename')).toHaveText('prints-LAB.txt');
  expect(maxDiff(await exportK(page), combinedK)).toBeLessThanOrEqual(16);
});

test('Scan Chart works out the scanner flare from instrument readings', async ({ page }) => {
  // A studio-sized window, so the scan and the readings list are both on screen.
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(indexUrl);
  await page.waitForFunction(() => typeof (window as any).buildFile === 'function');
  await openGlobalCorrectionTab(page);
  await page.click('#manualLstarBtn');
  await page.locator('#lstarTabManual').focus();
  await page.keyboard.press('ArrowRight');
  await page.setInputFiles('#scanChartFile', scanPath);
  await expect(page.locator('#scanChartStatus')).toContainText('40 steps from 252 patches');
  const paperL = Number(/Paper, black\s*L\* ([\d.]+)/.exec((await page.locator('#scanChartSummary').textContent()) || '')?.[1]);

  // Find a paper patch, a black one and a dark gray by pointing across the scan (with the panel
  // open, since opening it can change the layout).
  await page.getByText('Advanced', { exact: true }).click();
  const measure = page.getByText('Measure flare with an instrument');
  await measure.click();
  const canvasBox = async () => (await page.locator('#scanChartCanvas').boundingBox())!;
  const box = await canvasBox();
  // Positions are kept relative to the scan: the panel scrolls as readings are added.
  const found: Record<string, { x: number; y: number; L: number }> = {};
  const clickPatch = async ({ x, y }: { x: number; y: number }) => {
    const now = await canvasBox();
    await page.mouse.click(now.x + x, now.y + y);
  };
  const want = { paper: (p: number) => p === 0, black: (p: number) => p === 100, gray: (p: number) => p >= 70 && p <= 90 };
  for (let fy = 0.15; fy < 0.9 && Object.keys(found).length < 3; fy += 0.05) {
    for (let x = box.x + 4; x < box.x + box.width - 4 && Object.keys(found).length < 3; x += 6) {
      const y = box.y + fy * box.height;
      await page.mouse.move(x, y);
      const m = /^([\d.]+)% · zone \d+ · this copy L\* ([\d.]+)/.exec((await page.locator('#scanChartHover').textContent()) || '');
      if (!m) continue;
      for (const [name, test] of Object.entries(want)) {
        if (!found[name] && test(Number(m[1]))) found[name] = { x: x - box.x, y: y - box.y, L: Number(m[2]) };
      }
    }
  }
  expect(Object.keys(found).sort()).toEqual(['black', 'gray', 'paper']);

  // Until measuring is open, clicking the scan adds nothing.
  await measure.click();
  await clickPatch(found.black);
  await measure.click();
  await expect(page.locator('#scanChartFlareReadings li')).toHaveCount(0);

  // An instrument that sees 1.5% less flare light and a slightly dimmer white than the scanner.
  const yOf = (L: number) => (L > 8 ? ((L + 16) / 116) ** 3 : L / 903.3);
  const lOf = (Y: number) => 116 * Math.cbrt(Y) - 16;
  const instrumentL = (scanL: number) => lOf(0.97 * (yOf(scanL) - 0.015 * yOf(paperL)));
  const order = ['paper', 'black', 'gray'];
  for (const [i, name] of order.entries()) {
    await clickPatch(found[name]);
    await expect(page.locator('#scanChartFlareReadings li')).toHaveCount(i + 1);
    await page.locator('#scanChartFlareReadings input').nth(i).fill(instrumentL(found[name].L).toFixed(2));
  }
  await expect(page.locator('#scanChartFlareFit')).toContainText('Flare 1.5%.');
  await page.click('#scanChartFlareUse');
  await expect(page.locator('#scanChartFlare')).toHaveValue('1.5');
  await expect(page.locator('#scanChartSummary')).toContainText('Flare trim1.5% of paper');
  await expect(page.locator('#scanChartFlareFit')).toContainText('In use.');
  await expect(page.locator('#scanChartFlareUse')).toBeHidden();
});

test('Scan Chart works out the flare from a gray wedge scanned beside the print', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(indexUrl);
  await page.waitForFunction(() => typeof (window as any).buildFile === 'function');

  // The plate scan with a five-step gray wedge (sRGB grays, 0.6 in steps) laid beside it.
  const grays = [235, 130, 80, 58, 45];
  const wedge = await page.evaluate(async ({ png, grays }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width + 140;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = 'rgb(248, 244, 232)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    const steps = grays.map((v, i) => {
      ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
      ctx.fillRect(img.width + 40, 100 + i * 80, 60, 60);
      return { x: img.width + 70, y: 130 + i * 80 };
    });
    return { url: canvas.toDataURL('image/png'), width: canvas.width, steps };
  }, { png: readFileSync(scanPath).toString('base64'), grays });

  await openGlobalCorrectionTab(page);
  await page.click('#manualLstarBtn');
  await page.locator('#lstarTabManual').focus();
  await page.keyboard.press('ArrowRight');
  await page.setInputFiles('#scanChartFile', {
    name: 'plate with wedge.png', mimeType: 'image/png', buffer: Buffer.from(wedge.url.split(',')[1], 'base64')
  });
  await expect(page.locator('#scanChartStatus')).toContainText('40 steps from 252 patches');
  const paperL = Number(/Paper, black\s*L\* ([\d.]+)/.exec((await page.locator('#scanChartSummary').textContent()) || '')?.[1]);
  await page.getByText('Advanced', { exact: true }).click();
  await page.getByText('Measure flare with an instrument').click();
  await expect(page.locator('#scanChartHover')).toHaveText('Click each patch or spot you measured with the instrument.');

  const lOf = (Y: number) => (Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y);
  const yOf = (L: number) => (L > 8 ? ((L + 16) / 116) ** 3 : L / 903.3);
  const srgbY = (v: number) => ((v / 255) <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  // An instrument that sees 1.5% less flare light and a slightly dimmer white than the scanner.
  const instrumentL = (scanL: number) => lOf(0.97 * (yOf(scanL) - 0.015 * yOf(paperL)));
  for (const [i, step] of wedge.steps.entries()) {
    const box = (await page.locator('#scanChartCanvas').boundingBox())!;
    const k = box.width / wedge.width;
    await page.mouse.move(box.x + step.x * k, box.y + step.y * k);
    const scanL = lOf(srgbY(grays[i]));
    const shown = Number(/^Off the chart · L\* ([\d.]+) · click to add/.exec((await page.locator('#scanChartHover').textContent()) || '')?.[1]);
    expect(Math.abs(shown - scanL)).toBeLessThan(0.06);
    await page.mouse.click(box.x + step.x * k, box.y + step.y * k);
    await expect(page.locator('#scanChartFlareReadings li')).toHaveCount(i + 1);
    await expect(page.locator('#scanChartFlareReadings li').nth(i)).toContainText(`Spot ${i + 1} · scan`);
    await page.locator('#scanChartFlareReadings input').nth(i).fill(instrumentL(scanL).toFixed(2));
  }
  // A second click on a spot already read adds nothing.
  const box = (await page.locator('#scanChartCanvas').boundingBox())!;
  const k = box.width / wedge.width;
  await page.mouse.click(box.x + (wedge.steps[2].x + 2) * k, box.y + wedge.steps[2].y * k);
  await expect(page.locator('#scanChartFlareReadings li')).toHaveCount(grays.length);
  await expect(page.locator('#scanChartFlareFit')).toContainText('Flare 1.5%. With it the scan matches your readings to 0.0 L*');
});
