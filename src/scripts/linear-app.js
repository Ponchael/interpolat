import { FIELD_IDS, solveLinearInterpolation } from '../math/linear.js';
import { createLinearCharts } from './linear-chart.js';
import {
  bindInlineVariableEditor,
  downloadHistoryCsv,
} from './linear-controls.js';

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
  const mainCanvas = document.getElementById('lienzoGrafica');
  const historyCanvas = document.getElementById('lienzoGraficaHistorial');
  const calcButton = document.getElementById('btn-calcular');
  const exportButton = document.getElementById('btn-exportar');
  const historyBody = document.getElementById('cuerpo-historial');
  const historyEmptyMsg = document.getElementById('mensaje-historial-vacio');
  const chartEmptyMsg = document.getElementById('mensaje-vacio-grafica');
  const errorBanner = document.getElementById('mensaje-error');

  if (
    !strings ||
    !(mainCanvas instanceof HTMLCanvasElement) ||
    !(historyCanvas instanceof HTMLCanvasElement) ||
    !calcButton ||
    !exportButton ||
    !historyBody ||
    !historyEmptyMsg ||
    !chartEmptyMsg ||
    !errorBanner
  ) {
    return;
  }

  const inputs = {};
  for (const id of FIELD_IDS) {
    const el = document.getElementById(id);
    if (!(el instanceof HTMLInputElement)) return;
    inputs[id] = el;
  }

  const charts = createLinearCharts(mainCanvas, historyCanvas, strings.chart);
  const state = {
    varX: 'X',
    varY: 'Y',
    nextEntryId: 1,
    selectedHistoryId: null,
    history: [],
  };

  function showError(message) {
    errorBanner.textContent = message;
    errorBanner.hidden = false;
  }

  function clearError() {
    errorBanner.textContent = '';
    errorBanner.hidden = true;
  }

  function clearCalculatedHighlight() {
    for (const id of FIELD_IDS) {
      inputs[id].classList.remove('calculado');
    }
  }

  function syncVariableLabels() {
    document.querySelectorAll('.lbl-x').forEach((el) => {
      el.textContent = state.varX;
    });
    document.querySelectorAll('.lbl-y').forEach((el) => {
      el.textContent = state.varY;
    });
    charts.updateMainAxisLabels(state.varX, state.varY);
  }

  function updateSelectedRowHighlight() {
    historyBody.querySelectorAll('tr.fila-historial').forEach((tr) => {
      const rowId = Number(tr.dataset.entryId);
      tr.classList.toggle('activa', rowId === state.selectedHistoryId);
    });
  }

  function selectHistoryEntry(entry) {
    state.selectedHistoryId = entry.id;
    chartEmptyMsg.hidden = true;
    updateSelectedRowHighlight();
    charts.renderHistory(
      entry.points,
      entry.calculatedPoint,
      entry.varX,
      entry.varY
    );
  }

  function deleteHistoryEntry(entryId, rowEl) {
    const idx = state.history.findIndex((item) => item.id === entryId);
    if (idx !== -1) {
      state.history.splice(idx, 1);
    }
    rowEl.remove();

    if (state.selectedHistoryId === entryId) {
      state.selectedHistoryId = null;
      charts.destroyHistory();
      chartEmptyMsg.hidden = false;
    }

    if (state.history.length === 0) {
      historyEmptyMsg.hidden = false;
      exportButton.hidden = true;
      charts.destroyHistory();
      chartEmptyMsg.hidden = false;
    }
  }

  function buildHistoryRow(entry) {
    const tr = document.createElement('tr');
    tr.className = 'fila-historial';
    tr.dataset.entryId = String(entry.id);

    const actionTd = document.createElement('td');
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-borrar';
    deleteBtn.title = strings.deleteRowTitle;
    deleteBtn.setAttribute('aria-label', strings.deleteRowAria);
    deleteBtn.textContent = '🗑️';
    deleteBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      deleteHistoryEntry(entry.id, tr);
    });
    actionTd.appendChild(deleteBtn);
    tr.appendChild(actionTd);

    for (const id of FIELD_IDS) {
      const td = document.createElement('td');
      td.textContent = String(entry.values[id]);
      if (id === entry.unknownId) {
        td.className = 'celda-calculada';
      }
      tr.appendChild(td);
    }

    const varsTd = document.createElement('td');
    varsTd.className = 'celda-variables';
    varsTd.textContent = `${entry.varX} / ${entry.varY}`;
    tr.appendChild(varsTd);

    tr.addEventListener('click', () => {
      selectHistoryEntry(entry);
    });

    return tr;
  }

  function handleCalculate() {
    clearError();
    clearCalculatedHighlight();

    const rawInputs = {};
    for (const id of FIELD_IDS) {
      rawInputs[id] = inputs[id].value;
    }

    const result = solveLinearInterpolation(rawInputs);
    if (!result.ok) {
      const message =
        strings.errors[result.errorCode] ?? strings.errors.INVALID_DATA;
      showError(message);
      return;
    }

    const targetInput = inputs[result.unknownId];
    targetInput.value = String(result.calculatedValue);
    targetInput.classList.add('calculado');

    charts.renderMain(
      result.points,
      result.calculatedPoint,
      state.varX,
      state.varY
    );

    const entry = {
      id: state.nextEntryId++,
      values: { ...result.values },
      unknownId: result.unknownId,
      points: result.points,
      calculatedPoint: result.calculatedPoint,
      varX: state.varX,
      varY: state.varY,
    };

    state.history.unshift(entry);
    historyEmptyMsg.hidden = true;
    exportButton.hidden = false;
    historyBody.prepend(buildHistoryRow(entry));
  }

  bindInlineVariableEditor(
    'X',
    () => state.varX,
    (nextName) => {
      state.varX = nextName;
      syncVariableLabels();
    }
  );
  bindInlineVariableEditor(
    'Y',
    () => state.varY,
    (nextName) => {
      state.varY = nextName;
      syncVariableLabels();
    }
  );

  calcButton.addEventListener('click', handleCalculate);
  exportButton.addEventListener('click', () => {
    downloadHistoryCsv(
      state.history,
      strings.csvHeaders,
      strings.csvFilename
    );
  });

  for (const id of FIELD_IDS) {
    inputs[id].addEventListener('input', () => {
      clearError();
      inputs[id].classList.remove('calculado');
    });
    inputs[id].addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleCalculate();
      }
    });
  }

  charts.renderEmptyMain(state.varX, state.varY);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLinearApp);
} else {
  initLinearApp();
}
