import { test, expect, type Page } from '@playwright/test';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

// Every action an operator takes is one Undo step that restores every curve and limit, and one Redo step
// that brings it back exactly.

const lab = (rows: number[][]) => Buffer.from(['GRAY\tLAB_L\tLAB_A\tLAB_B', ...rows.map(([x, l]) => `${x}\t${l}\t0\t0`)].join('\n'));
const PER_K = { name: 'per-k.txt', mimeType: 'text/plain', buffer: lab([[0, 95], [25, 80], [50, 55], [75, 35], [100, 18]]) };
const REVERSED = {
  name: 'reversed.txt', mimeType: 'text/plain',
  buffer: lab(Array.from({ length: 21 }, (_, i) => [i * 5, i * 5 <= 90 ? 95 - 75 * (i * 5 / 90) ** 0.8 : 20 + (i * 5 - 90) * 0.4]))
};

const state = (page: Page) => page.evaluate(() => {
  const w = window as any;
  return {
    curves: (w.buildFile() as string).split('\n').filter((line: string) => line && !line.startsWith('#')).join(','),
    ends: [...document.querySelectorAll('tr[data-channel] .end-input')].map((el) => (el as HTMLInputElement).value).join(),
    scale: (document.getElementById('scaleAllInput') as HTMLInputElement).value,
    intent: (document.getElementById('contrastIntentSelect') as HTMLSelectElement).value,
    correction: w.LinearizationState.getGlobalData()?.filename ?? null,
    on: (document.getElementById('globalLinearizationToggle') as HTMLInputElement).checked,
    perChannelK: w.LinearizationState.getPerChannelData('K')?.filename ?? null,
    black: document.getElementById('printBlackControls')!.classList.contains('hidden')
      ? null : (document.getElementById('printBlackSelect') as HTMLSelectElement).value,
    editLabel: document.getElementById('editModeToggleBtn')!.getAttribute('aria-pressed'),
    editMode: !!w.isEditModeEnabled(),
    points: w.ControlPoints.get('K').points?.map((p: any) => [p.input.toFixed(3), p.output.toFixed(3)].join(':')).join(' ') ?? null
  };
});

async function open(page: Page) {
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(() => typeof (window as any).getLoadedQuadData === 'function' && (window as any).buildFile);
  await page.waitForTimeout(700);
  await page.setInputFiles('#quadFile', resolve('data/TRIFORCE_V4.quad'));
  await page.waitForFunction(() => (window as any).getLoadedQuadData()?.filename === 'TRIFORCE_V4.quad');
  await page.waitForTimeout(400);
}
async function loadGlobal(page: Page, file: string | typeof REVERSED) {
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
  await page.waitForTimeout(400);
}
const LAB = (page: Page) => loadGlobal(page, resolve('data/TRIFORCE_V4.txt'));
const editOn = async (page: Page) => {
  await page.evaluate(() => (window as any).setEditMode(true));
  await page.waitForTimeout(500);
};
const labEdit = async (page: Page) => { await LAB(page); await editOn(page); };
const limitC = (value: string) => (page: Page) => type(page, 'tr[data-channel="C"] .percent-input', value);
const toggle = async (page: Page) => {
  await page.evaluate(() => {
    const input = document.getElementById('globalLinearizationToggle') as HTMLInputElement;
    input.checked = !input.checked;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
};
const selectPoint = (page: Page) => page.evaluate(() => {
  const select = document.getElementById('editChannelSelect') as HTMLSelectElement;
  select.value = 'K';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  (window as any).EDIT.selectedOrdinal = 4;
});
const nudge = async (page: Page) => {
  await page.evaluate(() => document.getElementById('editNudgeYUp')!.click());
};
const typeXY = async (page: Page) => {
  await page.evaluate(() => {
    const input = document.getElementById('editXYInput') as HTMLInputElement;
    const [x, y] = input.value.split(',').map(Number);
    input.value = `${x},${(y + 3).toFixed(1)}`;
    input.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter', bubbles: true }));
  });
};
const drag = (to: number) => (page: Page) => page.evaluate((output) => {
  const w = window as any;
  w.beginSmartPointDrag('K', 4);
  w.updateSmartPointDrag('K', 4, { outputPercent: output });
  w.endSmartPointDrag();
}, to);
const pickIntent = (id: string) => async (page: Page) => {
  await page.evaluate((value) => {
    const select = document.getElementById('contrastIntentSelect') as HTMLSelectElement;
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }, id);
  await page.waitForTimeout(300);
};
const manual = async (page: Page) => {
  await page.evaluate(() => {
    (window as any).openManualLstarModal();
    const inputs = [...document.querySelectorAll('#lstarInputs .lstar-input')] as HTMLInputElement[];
    [95, 80, 55, 35, 18].forEach((value, i) => {
      inputs[i].value = String(value);
      inputs[i].dispatchEvent(new Event('input', { bubbles: true }));
    });
    (document.getElementById('generateFromLstar') as HTMLButtonElement).click();
  });
};
const perChannel = async (page: Page) => {
  await page.setInputFiles('tr[data-channel="K"] input.per-channel-file', PER_K);
  await page.waitForFunction(() => !!(window as any).LinearizationState?.getPerChannelData?.('K'));
};
const none = async () => {};
const editC = async (page: Page) => {
  await editOn(page);
  await page.evaluate(() => {
    const select = document.getElementById('editChannelSelect') as HTMLSelectElement;
    select.value = 'C';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForTimeout(400);
};

const actions: Array<{ name: string; before: (page: Page) => Promise<unknown>; act: (page: Page) => Promise<unknown>; select?: boolean }> = [
  { name: 'limit, percent field', before: LAB, act: limitC('10') },
  { name: 'limit, End field', before: LAB, act: (page) => type(page, 'tr[data-channel="C"] .end-input', '5000') },
  { name: 'limit without a correction', before: none, act: limitC('10') },
  { name: 'limit to 0', before: LAB, act: limitC('0') },
  { name: 'limit in Edit Mode', before: labEdit, act: limitC('10') },
  { name: 'channel chip off', before: LAB, act: (page) => page.evaluate(() => {
    const box = (document.querySelector('tr[data-channel="C"]') as any)._virtualCheckbox;
    box.checked = false;
    box.dispatchEvent(new Event('change'));
  }) },
  { name: 'Global Scale field', before: LAB, act: async (page) => {
    await page.locator('#scaleAllInput').fill('80');
    await page.locator('#scaleAllInput').press('Enter');
    await page.waitForTimeout(500);
  } },
  { name: 'load LAB', before: none, act: LAB },
  { name: 'replace LAB', before: LAB, act: (page) => loadGlobal(page, REVERSED) },
  { name: 'load ACV', before: none, act: (page) => loadGlobal(page, resolve('testdata/midtone_lift.acv')) },
  { name: 'load cube', before: none, act: (page) => loadGlobal(page, resolve('testdata/s_curve_256.cube')) },
  { name: 'load LAB after a limit edit', before: limitC('10'), act: LAB },
  { name: 'load LAB in Edit Mode', before: editOn, act: LAB },
  { name: 'manual L*', before: none, act: manual },
  { name: 'per-channel K', before: none, act: perChannel },
  { name: 'per-channel K under LAB', before: LAB, act: perChannel },
  { name: 'correction off', before: LAB, act: toggle },
  { name: 'correction off after a limit edit', before: async (page) => { await LAB(page); await limitC('10')(page); }, act: toggle },
  { name: 'Print black', before: (page) => loadGlobal(page, REVERSED), act: async (page) => {
    await page.locator('[data-tab="global"]').first().click();
    await page.selectOption('#printBlackSelect', '90');
  } },
  { name: 'Contrast Intent', before: LAB, act: pickIntent('gamma22') },
  { name: 'Apply Intent', before: pickIntent('gamma22'), act: (page) => page.evaluate(() => document.getElementById('applyIntentToQuadBtn')!.click()) },
  { name: 'Edit Mode on', before: LAB, act: (page) => page.evaluate(() => document.getElementById('editModeToggleBtn')!.click()) },
  { name: 'nudge', before: labEdit, act: nudge, select: true },
  { name: 'nudge without a correction', before: editOn, act: nudge, select: true },
  { name: 'X,Y field', before: labEdit, act: typeXY, select: true },
  { name: 'drag', before: labEdit, act: drag(6), select: true },
  { name: 'drag above the limit', before: labEdit, act: drag(60), select: true },
  { name: 'insert point', before: labEdit, act: (page) => page.evaluate(() => (window as any).insertSmartKeyPointAt('K', 37, 20)), select: true },
  { name: 'delete point', before: labEdit, act: (page) => page.evaluate(() => (window as any).deleteSmartKeyPointByIndex('K', 5, { allowOutsideRange: true })), select: true },
  { name: 'recompute points', before: labEdit, act: (page) => page.evaluate(() => document.getElementById('editRecomputeBtn')!.click()), select: true },
  { name: 'bell shift', before: editC, act: (page) => page.evaluate(() => document.getElementById('editBellShiftInc')!.click()) },
  { name: 'bell width', before: editC, act: (page) => page.evaluate(() => document.getElementById('bellWidthLeftInc')!.click()) },
  { name: 'revert to measurement', before: async (page) => { await editOn(page); await LAB(page); await selectPoint(page); await nudge(page); await page.waitForTimeout(400); },
    act: (page) => page.evaluate(() => document.getElementById('revertGlobalToMeasurementBtn')!.click()) }
];

for (const { name, before, act, select } of actions) {
  test(`one step: ${name}`, async ({ page }) => {
    await open(page);
    await before(page);
    if (select) await selectPoint(page);
    await page.waitForTimeout(500);
    const was = await state(page);
    await act(page);
    await page.waitForTimeout(700);
    const is = await state(page);
    expect(is).not.toEqual(was);

    for (let i = 0; i < 2; i += 1) {
      await page.locator('#undoBtn').evaluate((el: HTMLButtonElement) => el.click());
      await page.waitForTimeout(300);
      expect(await state(page), `undo ${i + 1}`).toEqual(was);
      await page.locator('#redoBtn').evaluate((el: HTMLButtonElement) => el.click());
      await page.waitForTimeout(300);
      expect(await state(page), `redo ${i + 1}`).toEqual(is);
    }
  });
}

test('an edit that changes nothing adds no step', async ({ page }) => {
  await open(page);
  await LAB(page);
  await limitC('10')(page);
  const count = () => page.evaluate(() => (window as any).getHistoryManager().history.length as number);
  const before = await count();
  await limitC('10')(page);
  await limitC('10')(page);
  expect(await count()).toBe(before);
});

test('several edits undo in order, and later work builds on the restored state', async ({ page }) => {
  await open(page);
  await LAB(page);
  const loaded = await state(page);
  await limitC('10')(page);
  const ten = await state(page);
  await limitC('5')(page);
  const undo = async () => {
    await page.locator('#undoBtn').evaluate((el: HTMLButtonElement) => el.click());
    await page.waitForTimeout(300);
  };
  await undo();
  expect(await state(page)).toEqual(ten);
  await toggle(page);
  await page.waitForTimeout(300);
  await toggle(page);
  await page.waitForTimeout(300);
  expect(await state(page)).toEqual(ten);
  await undo();
  await undo();
  await undo();
  expect(await state(page)).toEqual(loaded);
});

test('after undo in Edit Mode, turning the correction off still shows the quad', async ({ page }) => {
  await open(page);
  const raw = (await state(page)).curves.split(',').map(Number);
  await editOn(page);
  await LAB(page);
  await selectPoint(page);
  await nudge(page);
  await page.waitForTimeout(400);
  await page.locator('#undoBtn').evaluate((el: HTMLButtonElement) => el.click());
  await page.waitForTimeout(300);
  await toggle(page);
  await page.waitForTimeout(400);
  const off = (await state(page)).curves.split(',').map(Number);
  expect(raw.reduce((max, value, i) => Math.max(max, Math.abs(value - off[i])), 0)).toBeLessThanOrEqual(40);
});

test('a change that fails leaves no step and no trace', async ({ page }) => {
  await open(page);
  await LAB(page);
  const was = await state(page);
  const count = () => page.evaluate(() => (window as any).getHistoryManager().history.length as number);
  const before = await count();
  await page.evaluate(() => {
    const history = (window as any).getHistoryManager();
    try {
      history.recordSnapshotChange('Fails', () => {
        (window as any).LinearizationState.globalApplied = false;
        (document.querySelector('tr[data-channel="C"] .end-input') as HTMLInputElement).value = '1';
        throw new Error('no');
      });
    } catch (error) { if ((error as Error).message !== 'no') throw error; }
  });
  expect(await count()).toBe(before);
  expect(await state(page)).toEqual(was);
});
