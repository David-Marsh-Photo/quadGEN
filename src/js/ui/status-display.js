// Shows status-service messages over the chart.

import { StatusLevel, subscribeStatus } from './status-service.js';

const MAX_LINES = 3;
const INFO_MS = 5000;
const ERROR_MS = 10000;

// Many failures are sent as plain status messages ("Error loading …", "Undo failed: …").
const isProblem = ({ level, message }) => level === StatusLevel.ERROR || level === StatusLevel.WARNING
    || /^(error|failed|invalid)\b|\b(failed|error):/i.test(message);

export function initializeStatusDisplay() {
    const container = typeof document === 'undefined' ? null : document.getElementById('statusContainer');
    if (!container) return;

    subscribeStatus((status) => {
        const message = String(status.message ?? '').trim();
        if (!message) return;
        const problem = isProblem({ level: status.level, message });

        // Messages that differ only in their numbers (a slider moving) share one line.
        const key = message.replace(/\d+(\.\d+)?/g, '#');
        [...container.children].find((line) => line.dataset.key === key)?.remove();

        const line = document.createElement('p');
        line.className = problem ? 'status-line is-error' : 'status-line';
        line.dataset.key = key;
        line.textContent = message;
        container.append(line);
        setTimeout(() => line.remove(), problem ? ERROR_MS : INFO_MS);

        while (container.children.length > MAX_LINES) {
            const oldestRoutine = [...container.children].find((child) => !child.classList.contains('is-error'));
            (oldestRoutine || container.firstElementChild).remove();
        }
    });
}
