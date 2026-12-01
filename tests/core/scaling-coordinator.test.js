import { describe, it, expect, beforeEach, vi } from 'vitest';

const scaleCore = vi.fn();
// Runs the change, and lets a failure through, as the history manager does.
const recordSnapshotChange = vi.fn((description, change) => change());
const showStatus = vi.fn();
const setChartStatusMessage = vi.fn();
const triggerInkChartUpdate = vi.fn();
const triggerPreviewUpdate = vi.fn();
const triggerSessionStatusUpdate = vi.fn();

vi.mock('../../src/js/core/scaling-utils.js', () => ({
  scaleChannelEndsByPercent: scaleCore
}));

vi.mock('../../src/js/core/history-manager.js', () => ({
  getHistoryManager: () => ({ recordSnapshotChange })
}));

vi.mock('../../src/js/ui/status-service.js', () => ({ showStatus }));
vi.mock('../../src/js/ui/chart-manager.js', () => ({ setChartStatusMessage }));
vi.mock('../../src/js/ui/ui-hooks.js', () => ({
  triggerInkChartUpdate,
  triggerPreviewUpdate,
  triggerSessionStatusUpdate
}));
vi.mock('../../src/js/ui/ui-utils.js', () => ({
  formatScalePercent: (value) => String(value)
}));

const { default: scalingCoordinator } = await import('../../src/js/core/scaling-coordinator.js');

describe('global scaling orchestration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    scaleCore.mockReturnValue({
      success: true,
      message: 'Scaled',
      details: { scalePercent: 80 }
    });
  });

  it('makes one undo step and refreshes the UI', async () => {
    const result = await scalingCoordinator.scale(80);

    expect(recordSnapshotChange).toHaveBeenCalledOnce();
    expect(recordSnapshotChange.mock.calls[0][0]).toBe('Scale channels to 80%');
    expect(scaleCore).toHaveBeenCalledWith(80, {});
    expect(showStatus).toHaveBeenCalledWith('Scaled');
    expect(setChartStatusMessage).toHaveBeenCalledWith('Preview updated', 2000);
    expect(triggerInkChartUpdate).toHaveBeenCalledOnce();
    expect(triggerPreviewUpdate).toHaveBeenCalledOnce();
    expect(triggerSessionStatusUpdate).toHaveBeenCalledOnce();
    expect(result.details.scalePercent).toBe(80);
  });

  it('makes no step of its own inside a larger action', async () => {
    await scalingCoordinator.scale(80, { skipHistory: true });

    expect(recordSnapshotChange).not.toHaveBeenCalled();
    expect(scaleCore).toHaveBeenCalledWith(80, { skipHistory: true });
  });

  it('fails inside the step, so it is rolled back, and rejects', async () => {
    scaleCore.mockReturnValue({ success: false, message: 'Unable to scale' });

    await expect(scalingCoordinator.scale(110)).rejects.toThrow('Unable to scale');

    expect(recordSnapshotChange.mock.results[0].type).toBe('throw');
    expect(showStatus).toHaveBeenCalledWith('Unable to scale');
  });

  it('rejects invalid input before opening a step', async () => {
    await expect(scalingCoordinator.scale('not-a-number')).rejects.toThrow('Invalid scale percent');

    expect(recordSnapshotChange).not.toHaveBeenCalled();
    expect(scaleCore).not.toHaveBeenCalled();
  });
});
