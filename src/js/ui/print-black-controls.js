// Print black menu and open-bite suggestion in the Global Correction panel.

import { getLoadedQuadData } from '../core/state.js';
import { getPrintBlackChoices } from '../core/print-black.js';
import { LinearizationState } from '../data/linearization-utils.js';
import { isLabLinearizationData } from '../data/lab-legacy-bypass.js';

const byId = (id) => (typeof document === 'undefined' ? null : document.getElementById(id));

export const formatStep = (input) => `${Number(Number(input).toFixed(2))}%`;

export const formatIgnored = (count) => (count > 0 ? `${count} step${count === 1 ? '' : 's'} past black ignored.` : '');

export function syncPrintBlackControls() {
    const block = byId('printBlackControls');
    const select = byId('printBlackSelect');
    const note = byId('printBlackNote');
    const button = byId('printBlackSuggestBtn');
    if (!block || !select || !note || !button) return;

    const entry = LinearizationState.getGlobalData();
    const readings = entry && isLabLinearizationData(entry)
        ? (entry.printBlack?.source || entry).originalData
        : null;
    const { choices, darkest, suggestion } = getPrintBlackChoices(readings);
    block.classList.toggle('hidden', choices.length === 0);
    if (!choices.length) return;

    const black = entry.printBlack || null;
    const selected = black ? black.input : 100;
    select.replaceChildren(...choices.map((choice) => {
        const lab = choice.lab === null ? ' · full quad' : ` · L* ${choice.lab.toFixed(2)}`;
        const tag = choice.input === darkest.input ? ' (darkest)' : '';
        return new Option(`${formatStep(choice.input)}${lab}${tag}`, String(choice.input), false, choice.input === selected);
    }));

    const hasQuad = !!getLoadedQuadData()?.originalCurves;
    const isOn = LinearizationState.globalApplied || LinearizationState.isGlobalBaked();
    select.disabled = !hasQuad || !isOn;

    const offer = suggestion && !black && !select.disabled;
    if (!hasQuad) {
        note.textContent = 'To set print black, load the .quad this print was made with, then these readings.';
    } else if (!isOn) {
        note.textContent = black ? 'Correction off: showing the full quad.' : '';
    } else if (black) {
        note.textContent = formatIgnored(black.ignored);
    } else if (offer) {
        note.textContent = `${formatStep(suggestion.lastInput)} reads ${suggestion.difference.toFixed(2)} L* lighter than `
            + `${formatStep(suggestion.input)}. If this is open bite, set black to ${formatStep(suggestion.input)}.`;
    } else {
        note.textContent = '';
    }
    button.classList.toggle('hidden', !offer);
    if (offer) {
        button.textContent = `Use ${formatStep(suggestion.input)} as black`;
        button.dataset.input = String(suggestion.input);
    }
}

export function initializePrintBlackControls(applyPrintBlack) {
    const apply = (value) => {
        applyPrintBlack(Number(value));
        // Also puts the menu back when the change was declined.
        syncPrintBlackControls();
    };
    byId('printBlackSelect')?.addEventListener('change', (event) => apply(event.target.value));
    byId('printBlackSuggestBtn')?.addEventListener('click', (event) => apply(event.currentTarget.dataset.input));
    syncPrintBlackControls();
}
