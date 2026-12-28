import { buildHistoryCsv } from '../math/linear.js';

/**
 * Binds inline editing controls for an axis label ('X' or 'Y').
 */
export function bindInlineVariableEditor(axis, getValue, onCommit) {
  const viewEl = document.querySelector(`[data-axis-view="${axis}"]`);
  const editorEl = document.querySelector(`[data-axis-editor="${axis}"]`);
  const editBtn = document.querySelector(`[data-axis-edit="${axis}"]`);
  const inputEl = document.querySelector(`[data-axis-input="${axis}"]`);
  const confirmBtn = document.querySelector(`[data-axis-confirm="${axis}"]`);
  const cancelBtn = document.querySelector(`[data-axis-cancel="${axis}"]`);

  if (
    !viewEl ||
    !editorEl ||
    !editBtn ||
    !(inputEl instanceof HTMLInputElement) ||
    !confirmBtn ||
    !cancelBtn
  ) {
    return;
  }

  let ignoreBlur = false;

  function openEditor() {
    inputEl.value = getValue();
    viewEl.hidden = true;
    editorEl.hidden = false;
    inputEl.focus();
    inputEl.select();
  }

  function closeEditor() {
    editorEl.hidden = true;
    viewEl.hidden = false;
  }

  function commitEditor() {
    const trimmed = inputEl.value.trim();
    if (trimmed !== '') {
      onCommit(trimmed);
    }
    closeEditor();
  }

  editBtn.addEventListener('click', openEditor);
  confirmBtn.addEventListener('mousedown', () => {
    ignoreBlur = true;
  });
  cancelBtn.addEventListener('mousedown', () => {
    ignoreBlur = true;
  });

  confirmBtn.addEventListener('click', () => {
    ignoreBlur = false;
    commitEditor();
  });

  cancelBtn.addEventListener('click', () => {
    ignoreBlur = false;
    closeEditor();
  });

  inputEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commitEditor();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeEditor();
    }
  });

  inputEl.addEventListener('blur', () => {
    if (ignoreBlur) {
      ignoreBlur = false;
      return;
    }
    commitEditor();
  });
}

/**
 * Exports calculation history to an RFC 4180 UTF-8 CSV file and revokes the temporary Blob URL.
 */
export function downloadHistoryCsv(history, headers, filename) {
  if (history.length === 0) return;

  const rows = history.map((entry) => [
    entry.values.x1,
    entry.values.y1,
    entry.values.x2,
    entry.values.y2,
    entry.values.x3,
    entry.values.y3,
    `${entry.varX} / ${entry.varY}`,
  ]);

  const csvBody = buildHistoryCsv(headers, rows);
  const blob = new Blob([`\uFEFF${csvBody}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}

/**
 * Copies plain text to clipboard with fallback when navigator.clipboard is unavailable.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyTextToClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy selection copy.
    }
  }

  try {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(helper);
    return ok;
  } catch {
    return false;
  }
}
