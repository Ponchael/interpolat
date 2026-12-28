import { FIELD_IDS, roundValue } from '../math/linear.js';
import { createLoadIcon, createTrashIcon } from './linear-icons.js';

/**
 * Queries and validates all DOM elements required by the linear calculator.
 */
export function collectCalculatorDom() {
  const mainCanvas = document.getElementById('lienzoGrafica');
  const historyCanvas = document.getElementById('lienzoGraficaHistorial');
  const calcButton = document.getElementById('btn-calcular');
  const newPointButton = document.getElementById('btn-nuevo-punto');
  const clearAllButton = document.getElementById('btn-limpiar-todo');
  const exampleButton = document.getElementById('btn-ejemplo');
  const clearHistoryButton = document.getElementById('btn-limpiar-historial');
  const exportButton = document.getElementById('btn-exportar');
  const copyButton = document.getElementById('btn-copiar');
  const copyText = document.getElementById('texto-copiar');
  const tableContainer = document.getElementById('contenedor-tabla');
  const historyBody = document.getElementById('cuerpo-historial');
  const historyEmptyMsg = document.getElementById('mensaje-historial-vacio');
  const comparisonPanel = document.getElementById('panel-comparacion');
  const comparisonAxes = document.getElementById('comparacion-ejes');
  const comparisonExtrap = document.getElementById('comparacion-extrap');
  const closeComparisonBtn = document.getElementById('btn-cerrar-comparacion');
  const errorBanner = document.getElementById('mensaje-error');
  const resultCard = document.getElementById('tarjeta-resultado');
  const resultValue = document.getElementById('resultado-valor');
  const extrapBadge = document.getElementById('insignia-extrapolacion');
  const substitutionBody = document.getElementById('sustitucion-cuerpo');
  const precisionButtons = Array.from(
    document.querySelectorAll('.btn-precision[data-precision]')
  );

  if (
    !(mainCanvas instanceof HTMLCanvasElement) ||
    !(historyCanvas instanceof HTMLCanvasElement) ||
    !calcButton ||
    !newPointButton ||
    !clearAllButton ||
    !exampleButton ||
    !clearHistoryButton ||
    !exportButton ||
    !copyButton ||
    !copyText ||
    !tableContainer ||
    !historyBody ||
    !historyEmptyMsg ||
    !comparisonPanel ||
    !comparisonAxes ||
    !comparisonExtrap ||
    !closeComparisonBtn ||
    !errorBanner ||
    !resultCard ||
    !resultValue ||
    !extrapBadge ||
    !substitutionBody
  ) {
    return null;
  }

  const inputs = {};
  const wrappers = {};
  for (const id of FIELD_IDS) {
    const el = document.getElementById(id);
    const wrap = document.querySelector(`[data-field-wrap="${id}"]`);
    if (!(el instanceof HTMLInputElement)) return null;
    inputs[id] = el;
    wrappers[id] = wrap;
  }

  return {
    mainCanvas,
    historyCanvas,
    calcButton,
    newPointButton,
    clearAllButton,
    exampleButton,
    clearHistoryButton,
    exportButton,
    copyButton,
    copyText,
    tableContainer,
    historyBody,
    historyEmptyMsg,
    comparisonPanel,
    comparisonAxes,
    comparisonExtrap,
    closeComparisonBtn,
    errorBanner,
    resultCard,
    resultValue,
    extrapBadge,
    substitutionBody,
    precisionButtons,
    inputs,
    wrappers,
  };
}

function formatSubOperand(value) {
  return value < 0 ? `(${value})` : String(value);
}

function createTextSpan(text, className) {
  const span = document.createElement('span');
  if (className) span.className = className;
  span.textContent = text;
  return span;
}

/**
 * Updates the visual target indicator on the 6 input wrappers.
 */
export function updateTargetIndicator(wrappers, targetId) {
  for (const id of FIELD_IDS) {
    const wrap = wrappers[id];
    if (wrap) {
      wrap.classList.toggle('is-target', id === targetId);
    }
  }
}

export function collectRawInputs(inputs) {
  const raw = {};
  for (const id of FIELD_IDS) raw[id] = inputs[id].value;
  return raw;
}

export function clearCalculatedHighlight(inputs) {
  for (const id of FIELD_IDS) {
    inputs[id].classList.remove('calculado', 'es-extrapolacion');
  }
}

export function applyCalculatedHighlight(inputs, calculation) {
  const inputEl = inputs[calculation.unknownId];
  inputEl.classList.add('calculado');
  inputEl.classList.toggle('es-extrapolacion', calculation.isExtrapolation);
}

export function syncPrecisionButtons(buttons, activeDecimals) {
  for (const btn of buttons) {
    btn.setAttribute(
      'aria-pressed',
      String(Number(btn.dataset.precision) === activeDecimals)
    );
  }
}

export function syncHistoryChrome(dom, isEmpty) {
  dom.tableContainer.hidden = isEmpty;
  dom.historyEmptyMsg.hidden = !isEmpty;
  dom.exportButton.hidden = isEmpty;
  dom.clearHistoryButton.hidden = isEmpty;
}

export function syncAxisTextNodes(varX, varY) {
  document.querySelectorAll('.lbl-x').forEach((el) => {
    el.textContent = varX;
  });
  document.querySelectorAll('.lbl-y').forEach((el) => {
    el.textContent = varY;
  });
}

/**
 * Builds clean HTML/CSS math substitution inside <details> using safe DOM nodes
 * (0 KB client KaTeX JS, zero innerHTML).
 */
export function renderSubstitution(container, calculation, varX, varY) {
  container.replaceChildren();
  const sub = calculation.substitution;
  const axisLabel = sub.solvedAxis === 'y' ? varY : varX;
  const stepDecimals = Math.max(calculation.decimals, 4);

  const line1 = document.createElement('div');
  line1.className = 'math-linea';
  line1.appendChild(createTextSpan(`${axisLabel} = ${sub.base} +`));

  const frac = document.createElement('span');
  frac.className = 'math-frac';
  frac.appendChild(
    createTextSpan(
      `${sub.numEnd} − ${formatSubOperand(sub.numStart)}`,
      'math-num'
    )
  );
  frac.appendChild(
    createTextSpan(
      `${sub.denEnd} − ${formatSubOperand(sub.denStart)}`,
      'math-den'
    )
  );
  line1.appendChild(frac);
  line1.appendChild(
    createTextSpan(`× (${sub.deltaVal} − ${formatSubOperand(sub.deltaStart)})`)
  );

  const slopeDisplay = roundValue(sub.slope, stepDecimals);
  const deltaDisplay = roundValue(sub.delta, stepDecimals);
  const line2 = document.createElement('div');
  line2.className = 'math-linea';
  line2.appendChild(
    createTextSpan(
      `${axisLabel} = ${sub.base} + ${formatSubOperand(slopeDisplay)} × ${formatSubOperand(deltaDisplay)} =`
    )
  );
  line2.appendChild(
    createTextSpan(String(calculation.calculatedValue), 'math-resultado-final')
  );

  container.append(line1, line2);
}

/**
 * Updates the actionable result card, extrapolation badge, precision toggles,
 * and step-by-step substitution panel.
 */
export function renderResultCard(dom, calculation, varX, varY) {
  const solvedAxis = calculation.substitution.solvedAxis;
  const axisName = solvedAxis === 'y' ? varY : varX;

  dom.resultValue.textContent = `${axisName} = ${calculation.calculatedValue}`;
  dom.extrapBadge.hidden = !calculation.isExtrapolation;
  dom.resultCard.classList.toggle('es-extrapolacion', calculation.isExtrapolation);
  dom.resultCard.hidden = false;

  for (const btn of dom.precisionButtons) {
    const val = Number(btn.dataset.precision);
    btn.setAttribute('aria-pressed', String(val === calculation.decimals));
  }

  renderSubstitution(dom.substitutionBody, calculation, varX, varY);
}

/**
 * Creates a history table row with tabular-nums, extrapolation tag, and
 * touch-accessible Load (↩) + Delete SVG buttons (zero innerHTML).
 */
export function buildHistoryRow(entry, strings, handlers) {
  const tr = document.createElement('tr');
  tr.className = 'fila-historial';
  tr.dataset.entryId = String(entry.id);

  for (const id of FIELD_IDS) {
    const td = document.createElement('td');
    td.textContent = String(entry.values[id]);

    if (id === entry.unknownId) {
      td.className = entry.isExtrapolation
        ? 'celda-calculada es-extrapolacion'
        : 'celda-calculada';
      if (entry.isExtrapolation) {
        const tag = document.createElement('span');
        tag.className = 'tag-extrap';
        tag.textContent = strings.extrapShort;
        tag.title = strings.extrapolationBadge;
        td.appendChild(tag);
      }
    }
    tr.appendChild(td);
  }

  const varsTd = document.createElement('td');
  varsTd.className = 'celda-variables';
  varsTd.textContent = `${entry.varX} / ${entry.varY}`;
  tr.appendChild(varsTd);

  const actionTd = document.createElement('td');
  actionTd.className = 'celda-acciones';

  const btnGroup = document.createElement('div');
  btnGroup.className = 'grupo-acciones-fila';

  const loadBtn = document.createElement('button');
  loadBtn.type = 'button';
  loadBtn.className = 'btn-fila-accion btn-fila-cargar';
  loadBtn.title = strings.loadRowTitle;
  loadBtn.setAttribute('aria-label', strings.loadRowAria);
  loadBtn.appendChild(createLoadIcon());
  loadBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    handlers.onLoad(entry);
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn-fila-accion btn-fila-borrar';
  deleteBtn.title = strings.deleteRowTitle;
  deleteBtn.setAttribute('aria-label', strings.deleteRowAria);
  deleteBtn.appendChild(createTrashIcon());
  deleteBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    handlers.onDelete(entry.id, tr);
  });

  btnGroup.append(loadBtn, deleteBtn);
  actionTd.appendChild(btnGroup);
  tr.appendChild(actionTd);

  tr.addEventListener('click', () => {
    handlers.onSelect(entry);
  });

  return tr;
}
