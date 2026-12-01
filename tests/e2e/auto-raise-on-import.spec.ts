import { test, expect, type Page } from '@playwright/test';
import { resolve } from 'path';
import { pathToFileURL } from 'url';
import { openGlobalCorrectionTab } from '../utils/history-helpers';

test.describe('Auto-raise ink limits on import (flagged)', () => {
  const enable = async (page: Page) => {
    await openGlobalCorrectionTab(page);
    const toggle = page.locator('#autoRaiseInkToggle');
    await toggle.waitFor({ state: 'visible', timeout: 15000 });
    if (!(await toggle.isChecked())) await toggle.click();
  };
  const ends = (page: Page) => page.evaluate(() =>
    [...document.querySelectorAll('tr[data-channel] .end-input')].map((el) => (el as HTMLInputElement).value));
  const exported = (page: Page) => page.evaluate(() =>
    ((window as any).buildFile() as string).split('\n').filter((line) => line && !line.startsWith('#')).join(','));
  const perChannel = {
    name: 'per-k.txt', mimeType: 'text/plain',
    buffer: Buffer.from(['GRAY\tLAB_L\tLAB_A\tLAB_B', '0\t95\t0\t0', '25\t80\t0\t0', '50\t55\t0\t0', '75\t35\t0\t0', '100\t18\t0\t0'].join('\n'))
  };
  const loadGlobal = (file: string) => async (page: Page) => {
    await page.setInputFiles('#linearizationFile', resolve(file));
    await page.waitForFunction((name) => window.LinearizationState?.getGlobalData?.()?.filename === name, file.split('/').pop());
    await page.waitForTimeout(400);
  };
  const smoothing = async (page: Page) => {
    await page.evaluate(() => {
      const slider = document.getElementById('labSmoothingPercentSlider') as HTMLInputElement;
      slider.value = '100';
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(900);
  };
  const imports: Array<{ name: string; load: (page: Page) => Promise<void> }> = [
    { name: 'LAB', load: loadGlobal('data/TRIFORCE_V4.txt') },
    { name: 'cube', load: loadGlobal('testdata/s_curve_256.cube') },
    { name: 'ACV', load: loadGlobal('testdata/midtone_lift.acv') },
    { name: 'LAB, then smoothing', load: async (page) => { await loadGlobal('data/TRIFORCE_V4.txt')(page); await smoothing(page); } },
    { name: 'LAB in Edit Mode', load: async (page) => {
      await page.evaluate(() => (window as any).setEditMode(true));
      await page.waitForTimeout(500);
      await loadGlobal('data/TRIFORCE_V4.txt')(page);
    } },
    { name: 'per-channel LAB', load: async (page) => {
      await page.setInputFiles('tr[data-channel="K"] input.per-channel-file', perChannel);
      await page.waitForFunction(() => !!window.LinearizationState?.getPerChannelData?.('K'));
      await page.waitForTimeout(400);
    } },
    { name: 'manual L*', load: async (page) => {
      await page.evaluate(() => {
        (window as any).openManualLstarModal();
        const inputs = [...document.querySelectorAll('#lstarInputs .lstar-input')] as HTMLInputElement[];
        [95, 80, 55, 35, 18].forEach((value, i) => {
          inputs[i].value = String(value);
          inputs[i].dispatchEvent(new Event('input', { bubbles: true }));
        });
        (document.getElementById('generateFromLstar') as HTMLButtonElement).click();
      });
      await page.waitForFunction(() => !!window.LinearizationState?.globalApplied);
      await page.waitForTimeout(400);
    } }
  ];

  for (const { name, load } of imports) {
    test(`a correction that fits the limits changes nothing: ${name}`, async ({ page, browser }) => {
      const run = async (target: Page, on: boolean) => {
        await target.goto(pathToFileURL(resolve('index.html')).href);
        await target.waitForFunction(() => typeof window.getLoadedQuadData === 'function');
        await target.waitForTimeout(700);
        if (on) await enable(target);
        await target.setInputFiles('#quadFile', resolve('data/TRIFORCE_V4.quad'));
        await target.waitForFunction(() => window.getLoadedQuadData?.()?.filename === 'TRIFORCE_V4.quad');
        await target.waitForTimeout(400);
        const before = await ends(target);
        await load(target);
        const after = await ends(target);
        // Seeding Smart points rounds a limit by a few units, with auto-raise on or off.
        after.forEach((end, i) => expect(Math.abs(Number(end) - Number(before[i]))).toBeLessThanOrEqual(20));
        return { after, curves: await exported(target) };
      };
      const off = await run(await (await browser.newContext()).newPage(), false);
      expect(await run(page, true)).toEqual(off);
    });
  }

  test('a corrected curve above the limit raises it to exactly that peak, as one percent and one End entry', async ({ page }) => {
    await page.goto(pathToFileURL(resolve('index.html')).href);
    await enable(page);
    await page.waitForFunction(() => typeof window.quadGenActions !== 'undefined');
    await page.setInputFiles('#quadFile', resolve('data/TRIFORCE_V4.quad'));
    await page.waitForFunction(() => window.getLoadedQuadData?.()?.filename === 'TRIFORCE_V4.quad');
    await page.waitForTimeout(400);
    const result = await page.evaluate(() => {
      const w = window as any;
      w.quadGenActions.setChannelValue('K', 50);
      // A stored curve that peaks above the channel's 50% limit.
      const ramp = Array.from({ length: 256 }, (_, i) => Math.round((i / 255) * 52428));
      const data = w.getLoadedQuadData();
      data.curves.K = ramp;
      data.baselineEnd.K = 32768;
      w.getHistoryManager().clear();
      const samples = Array.from({ length: 256 }, (_, i) => i / 255);
      w.quadGenActions._applyGlobalLinearization({ samples, previewSamples: samples.slice(), domainMin: 0, domainMax: 1, format: 'LAB', filename: 'raise.txt', edited: false }, 'raise.txt', '256 points', 'raise');
      const row = document.querySelector('tr[data-channel="K"]')!;
      return {
        percent: Number((row.querySelector('.percent-input') as HTMLInputElement).getAttribute('data-base-percent')),
        audit: w.__quadDebug.autoRaiseInkLimits.getAutoRaiseAuditState(),
        summary: w.getCompositeDebugState().summary?.autoRaisedEnds ?? [],
        history: w.getHistoryManager().history.map((e: any) => ({ kind: e.kind, channelName: e.action?.channelName, type: e.action?.type, newValue: e.action?.newValue }))
      };
    });
    expect(result.percent).toBeCloseTo(80, 1);
    expect(result.audit.adjustments.map((entry: any) => entry.channelName)).toEqual(['K']);
    expect(result.summary.some((entry: any) => entry.channel === 'K' && entry.locked === false)).toBe(true);
    expect(result.history).toHaveLength(2);
    expect(result.history[0]).toMatchObject({ kind: 'channel', channelName: 'K', type: 'percentage' });
    expect(result.history[1]).toMatchObject({ kind: 'channel', channelName: 'K', type: 'endValue', newValue: 52428 });
  });

  test('global correction does not revive disabled channels with zero baseline', async ({ page }) => {
    const indexUrl = pathToFileURL(resolve('index.html')).href;
    const quadPath = resolve('data/P800_K36C26LK25_V6.quad');
    const labPath = resolve('data/P800_K36C26LK25_V6.txt');
    const EXPECTED_ACTIVE_CHANNELS = ['K', 'C', 'LK'];

    await page.goto(indexUrl);
    await openGlobalCorrectionTab(page);
    const autoRaiseToggle = page.locator('#autoRaiseInkToggle');
    await autoRaiseToggle.waitFor({ state: 'visible', timeout: 15000 });
    if (!(await autoRaiseToggle.isChecked())) {
      await autoRaiseToggle.click();
    }
    await page.waitForSelector('#quadFile', { state: 'attached', timeout: 15000 });
    await page.waitForSelector('#linearizationFile', { state: 'attached', timeout: 15000 });
    await page.waitForFunction(() => typeof window.getLoadedQuadData === 'function', null, { timeout: 20000 });

    await page.setInputFiles('#quadFile', quadPath);
    await page.waitForSelector('tr[data-channel="K"]', { timeout: 20000 });

    await page.setInputFiles('#linearizationFile', labPath);
    await page.waitForFunction(
      () => window.LinearizationState?.globalApplied === true,
      null,
      { timeout: 20000 }
    );

    const channelSnapshot = await page.evaluate(() => {
      const drawMeta = (globalThis.__chartDrawMeta || []).map((entry) => entry.channelName);
      const rows = Array.from(document.querySelectorAll('tr[data-channel]'));
      const uiValues: Record<string, { percent: number; end: number }> = {};
      rows.forEach((row) => {
        const channel = row.getAttribute('data-channel') || '';
        const percentInput = row.querySelector('.percent-input') as HTMLInputElement | null;
        const endInput = row.querySelector('.end-input') as HTMLInputElement | null;
        if (!channel || !percentInput || !endInput) {
          return;
        }
        const percent = parseFloat(percentInput.getAttribute('data-base-percent') ?? percentInput.value ?? '0') || 0;
        const end = parseInt(endInput.getAttribute('data-base-end') ?? endInput.value ?? '0', 10) || 0;
        uiValues[channel] = { percent, end };
      });
      return { drawMeta, uiValues };
    });

    const autoRaiseAudit = await page.evaluate(() => {
      const audit = window.__quadDebug?.autoRaiseInkLimits?.getAutoRaiseAuditState?.();
      if (!audit) return null;
      return {
        adjustments: Array.isArray(audit.adjustments) ? audit.adjustments.map((entry: any) => entry.channelName).sort() : [],
        blocked: Array.isArray(audit.blocked)
          ? audit.blocked.map((entry: any) => ({ channel: entry.channelName, reason: entry.reason || null }))
          : []
      };
    });

    const activeChannels = Object.entries(channelSnapshot.uiValues)
      .filter(([, value]) => value.percent > 0 || value.end > 0)
      .map(([channel]) => channel)
      .sort();

    expect(activeChannels).toEqual([...EXPECTED_ACTIVE_CHANNELS].sort());
    expect(channelSnapshot.drawMeta.sort()).toEqual([...EXPECTED_ACTIVE_CHANNELS].sort());
    expect(autoRaiseAudit).not.toBeNull();
    if (autoRaiseAudit) {
      // This correction fits every channel's limit, so nothing is raised.
      expect(autoRaiseAudit.adjustments).toEqual([]);
      EXPECTED_ACTIVE_CHANNELS.forEach((channel) => {
        expect(autoRaiseAudit.blocked.some((entry) => entry.channel === channel)).toBe(false);
      });
      const blockedChannels = autoRaiseAudit.blocked.filter((entry) => entry.reason === 'disabled-channel').map((entry) => entry.channel).sort();
      expect(blockedChannels).toEqual(['LC', 'LLK', 'LM', 'M', 'Y']);
    }
  });
});
