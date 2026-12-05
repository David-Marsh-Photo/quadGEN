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
