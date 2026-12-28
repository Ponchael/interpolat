import {
  DEFAULT_DECIMALS,
  FIELD_IDS,
  detectTargetField,
  formatCalculationAtPrecision,
  solveLinearInterpolation,
} from '../math/linear.js';
import { createLinearCharts } from './linear-chart.js';
import {
  bindInlineVariableEditor,
  copyTextToClipboard,
  downloadHistoryCsv,
} from './linear-controls.js';
import { loadLinearSession, saveLinearSession } from './linear-storage.js';
import {
  applyCalculatedHighlight,
  buildHistoryRow,
  clearCalculatedHighlight,
  collectCalculatorDom,
  collectRawInputs,
  renderResultCard,
  syncAxisTextNodes,
  syncHistoryChrome,
  syncPrecisionButtons,
  updateTargetIndicator,
} from './linear-ui.js';

function readClientStrings() {
  const scriptEl = document.getElementById('linear-i18n');
  if (!scriptEl || !scriptEl.textContent) return null;
  try {
    return JSON.parse(scriptEl.textContent);
  } catch {
    return null;
  }
}

export function initLinearApp() {
  const strings = readClientStrings();
  const dom = collectCalculatorDom();
  if (!strings || !dom) return;

  const charts = createLinearCharts(dom.mainCanvas, dom.historyCanvas, strings.chart);
  const state = {
    varX: 'X',
    varY: 'Y',
    decimals: DEFAULT_DECIMALS,
    activeCalculation: null,
    nextEntryId: 1,
    selectedHistoryId: null,
    history: [],
    copyTimer: null,
  };

  function persistSession() {
    saveLinearSession({
      inputs: collectRawInputs(dom.inputs),
      varX: state.varX,
      varY: state.varY,
      decimals: state.decimals,
      activeCalculation: state.activeCalculation,
      history: state.history,
    });
  }

  function clearError() {
    dom.errorBanner.textContent = '';
    dom.errorBanner.hidden = true;
  }

  function refreshTargetBadge() {
    const { targetId } = detectTargetField(collectRawInputs(dom.inputs));
    updateTargetIndicator(dom.wrappers, targetId);
  }

  function syncVariableLabels() {
    syncAxisTextNodes(state.varX, state.varY);
    charts.updateMainAxisLabels(state.varX, state.varY);
    if (state.activeCalculation) {
      renderResultCard(dom, state.activeCalculation, state.varX, state.varY);
    }
  }

  function updateSelectedRowHighlight() {
    dom.historyBody.querySelectorAll('tr.fila-historial').forEach((tr) => {
      tr.classList.toggle('activa', Number(tr.dataset.entryId) === state.selectedHistoryId);
    });
  }

  function closeComparison() {
    state.selectedHistoryId = null;
    dom.comparisonPanel.hidden = true;
    charts.destroyHistory();
    updateSelectedRowHighlight();
  }

  function selectHistoryEntry(entry) {
    if (state.selectedHistoryId === entry.id && !dom.comparisonPanel.hidden) {
      closeComparison();
      return;
    }
    state.selectedHistoryId = entry.id;
    dom.comparisonAxes.textContent = `${entry.varX} / ${entry.varY}`;
    dom.comparisonExtrap.hidden = !entry.isExtrapolation;
    dom.comparisonPanel.hidden = false;
    updateSelectedRowHighlight();
    charts.renderHistory(entry, entry.varX, entry.varY);
  }

  function loadHistoryEntry(entry) {
    clearError();
    clearCalculatedHighlight(dom.inputs);

    state.varX = entry.varX;
    state.varY = entry.varY;
    const restored = formatCalculationAtPrecision(entry, state.decimals);
    state.activeCalculation = restored;

    for (const id of FIELD_IDS) dom.inputs[id].value = String(restored.values[id]);
    applyCalculatedHighlight(dom.inputs, restored);
    syncVariableLabels();
    renderResultCard(dom, restored, state.varX, state.varY);
    charts.renderMain(restored, state.varX, state.varY);
    refreshTargetBadge();
    persistSession();
  }

  function deleteHistoryEntry(entryId, rowEl) {
    const idx = state.history.findIndex((item) => item.id === entryId);
    if (idx !== -1) state.history.splice(idx, 1);
    rowEl.remove();
    if (state.selectedHistoryId === entryId) closeComparison();
    syncHistoryChrome(dom, state.history.length === 0);
    persistSession();
  }

  const rowHandlers = {
    onLoad: loadHistoryEntry,
    onDelete: deleteHistoryEntry,
    onSelect: selectHistoryEntry,
  };

  function handleCalculate() {
    clearError();
    clearCalculatedHighlight(dom.inputs);

    const result = solveLinearInterpolation(collectRawInputs(dom.inputs), state.decimals);
    if (!result.ok) {
      dom.errorBanner.textContent = strings.errors[result.errorCode] ?? strings.errors.INVALID_DATA;
      dom.errorBanner.hidden = false;
      return;
    }

    state.activeCalculation = result;
    dom.inputs[result.unknownId].value = String(result.calculatedValue);
    applyCalculatedHighlight(dom.inputs, result);
    renderResultCard(dom, result, state.varX, state.varY);
    charts.renderMain(result, state.varX, state.varY);
    refreshTargetBadge();

    const entry = { ...result, id: state.nextEntryId++, varX: state.varX, varY: state.varY };
    state.history.unshift(entry);
    dom.historyBody.prepend(buildHistoryRow(entry, strings, rowHandlers));
    syncHistoryChrome(dom, false);
    persistSession();
  }

  function handlePrecisionChange(nextDecimals) {
    if (nextDecimals === state.decimals) return;
    state.decimals = nextDecimals;

    if (!state.activeCalculation) {
      syncPrecisionButtons(dom.precisionButtons, nextDecimals);
      persistSession();
      return;
    }

    const reformatted = formatCalculationAtPrecision(state.activeCalculation, nextDecimals);
    state.activeCalculation = reformatted;
    dom.inputs[reformatted.unknownId].value = String(reformatted.calculatedValue);
    applyCalculatedHighlight(dom.inputs, reformatted);
    renderResultCard(dom, reformatted, state.varX, state.varY);
    charts.renderMain(reformatted, state.varX, state.varY);
    persistSession();
  }

  function handleNewPoint() {
    clearError();
    clearCalculatedHighlight(dom.inputs);
    dom.inputs.x3.value = '';
    dom.inputs.y3.value = '';
    state.activeCalculation = null;
    dom.resultCard.hidden = true;
    refreshTargetBadge();
    persistSession();
    dom.inputs.x3.focus();
  }

  function handleClearAll() {
    clearError();
    clearCalculatedHighlight(dom.inputs);
    for (const id of FIELD_IDS) dom.inputs[id].value = '';
    state.activeCalculation = null;
    dom.resultCard.hidden = true;
    charts.renderEmptyMain(state.varX, state.varY);
    refreshTargetBadge();
    persistSession();
    dom.inputs.x1.focus();
  }

  function handleClearHistory() {
    state.history = [];
    dom.historyBody.replaceChildren();
    closeComparison();
    syncHistoryChrome(dom, true);
    persistSession();
  }

  function handleTryExample() {
    const ex = strings.example;
    state.varX = ex.varX;
    state.varY = ex.varY;
    syncVariableLabels();
    for (const id of FIELD_IDS) dom.inputs[id].value = ex[id];
    refreshTargetBadge();
    handleCalculate();
  }

  async function handleCopy() {
    if (!state.activeCalculation) return;
    const copied = await copyTextToClipboard(String(state.activeCalculation.calculatedValue));
    if (!copied) return;
    dom.copyText.textContent = strings.copiedLabel;
    if (state.copyTimer) window.clearTimeout(state.copyTimer);
    state.copyTimer = window.setTimeout(() => {
      dom.copyText.textContent = strings.copyLabel;
      state.copyTimer = null;
    }, 1800);
  }

  function hydrateSession() {
    const saved = loadLinearSession();
    if (!saved) {
      charts.renderEmptyMain(state.varX, state.varY);
      syncHistoryChrome(dom, true);
      refreshTargetBadge();
      return;
    }

    state.varX = saved.varX;
    state.varY = saved.varY;
    state.decimals = saved.decimals;
    state.history = saved.history;
    state.nextEntryId = saved.history.reduce((max, item) => Math.max(max, item.id), 0) + 1;

    for (const id of FIELD_IDS) dom.inputs[id].value = saved.inputs[id];
    syncPrecisionButtons(dom.precisionButtons, state.decimals);
    syncVariableLabels();

    dom.historyBody.replaceChildren();
    for (const entry of state.history) {
      dom.historyBody.appendChild(buildHistoryRow(entry, strings, rowHandlers));
    }
    syncHistoryChrome(dom, state.history.length === 0);

    if (saved.activeCalculation) {
      state.activeCalculation = saved.activeCalculation;
      applyCalculatedHighlight(dom.inputs, saved.activeCalculation);
      renderResultCard(dom, saved.activeCalculation, state.varX, state.varY);
      charts.renderMain(saved.activeCalculation, state.varX, state.varY);
    } else {
      charts.renderEmptyMain(state.varX, state.varY);
    }
    refreshTargetBadge();
  }

  bindInlineVariableEditor('X', () => state.varX, (nextName) => {
    state.varX = nextName;
    syncVariableLabels();
    persistSession();
  });
  bindInlineVariableEditor('Y', () => state.varY, (nextName) => {
    state.varY = nextName;
    syncVariableLabels();
    persistSession();
  });

  dom.calcButton.addEventListener('click', handleCalculate);
  dom.newPointButton.addEventListener('click', handleNewPoint);
  dom.clearAllButton.addEventListener('click', handleClearAll);
  dom.clearHistoryButton.addEventListener('click', handleClearHistory);
  dom.exampleButton.addEventListener('click', handleTryExample);
  dom.copyButton.addEventListener('click', handleCopy);
  dom.closeComparisonBtn.addEventListener('click', closeComparison);
  dom.exportButton.addEventListener('click', () => {
    downloadHistoryCsv(state.history, strings.csvHeaders, strings.csvFilename);
  });

  for (const btn of dom.precisionButtons) {
    btn.addEventListener('click', () => handlePrecisionChange(Number(btn.dataset.precision)));
  }

  for (const id of FIELD_IDS) {
    dom.inputs[id].addEventListener('input', () => {
      clearError();
      clearCalculatedHighlight(dom.inputs);
      state.activeCalculation = null;
      dom.resultCard.hidden = true;
      refreshTargetBadge();
      persistSession();
    });
    dom.inputs[id].addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleCalculate();
      }
    });
  }

  window.addEventListener('interpolat:themechange', () => charts.refreshTheme());
  hydrateSession();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLinearApp);
} else {
  initLinearApp();
}
