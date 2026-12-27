export const FIELD_IDS = ['x1', 'y1', 'x2', 'y2', 'x3', 'y3'];
export const DEFAULT_DECIMALS = 4;

/**
 * Rounds a finite number consistently and normalizes -0 to 0.
 * @param {number} value
 * @param {number} [decimals=4]
 * @returns {number}
 */
export function roundValue(value, decimals = DEFAULT_DECIMALS) {
  const rounded = Number(value.toFixed(decimals));
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Solves linear interpolation from 6 raw field entries (expects 5 numbers and 1 blank).
 * @param {Record<string, string | number | null | undefined>} rawInputs
 * @param {number} [decimals=4]
 */
export function solveLinearInterpolation(rawInputs, decimals = DEFAULT_DECIMALS) {
  const emptyIds = [];
  const values = {};

  for (const id of FIELD_IDS) {
    const raw = rawInputs?.[id];
    const normalized = raw === null || raw === undefined ? '' : String(raw).trim();

    if (normalized === '') {
      emptyIds.push(id);
      continue;
    }

    const parsed = Number(normalized);
    if (!Number.isFinite(parsed)) {
      return { ok: false, errorCode: 'INVALID_NUMBER' };
    }
    values[id] = parsed;
  }

  if (emptyIds.length !== 1) {
    return { ok: false, errorCode: 'FILL_FIVE' };
  }

  const unknownId = emptyIds[0];
  const points = [
    { id: 1, x: values.x1, y: values.y1 },
    { id: 2, x: values.x2, y: values.y2 },
    { id: 3, x: values.x3, y: values.y3 },
  ];

  const complete = points.filter((p) => p.x !== undefined && p.y !== undefined);
  const incomplete = points.find((p) => p.x === undefined || p.y === undefined);

  if (complete.length !== 2 || !incomplete) {
    return { ok: false, errorCode: 'INVALID_DATA' };
  }

  const pointA = complete[0];
  const pointB = complete[1];
  const pointC = incomplete;

  const dx = pointB.x - pointA.x;
  const dy = pointB.y - pointA.y;

  let rawResult;
  if (pointC.y === undefined) {
    if (dx === 0) {
      return { ok: false, errorCode: 'DIV_ZERO_X' };
    }
    rawResult = pointA.y + (dy / dx) * (pointC.x - pointA.x);
  } else {
    if (dy === 0) {
      return { ok: false, errorCode: 'DIV_ZERO_Y' };
    }
    rawResult = pointA.x + (dx / dy) * (pointC.y - pointA.y);
  }

  if (!Number.isFinite(rawResult)) {
    return { ok: false, errorCode: 'INVALID_DATA' };
  }

  const calculatedValue = roundValue(rawResult, decimals);
  values[unknownId] = calculatedValue;

  if (pointC.y === undefined) {
    pointC.y = calculatedValue;
  } else {
    pointC.x = calculatedValue;
  }

  const sortedPoints = [
    { x: values.x1, y: values.y1 },
    { x: values.x2, y: values.y2 },
    { x: values.x3, y: values.y3 },
  ].sort((a, b) => a.x - b.x);

  return {
    ok: true,
    unknownId,
    calculatedValue,
    values,
    points: sortedPoints,
    calculatedPoint: { x: pointC.x, y: pointC.y },
  };
}

/**
 * Escapes a single CSV field according to RFC 4180.
 * @param {string | number | null | undefined} value
 * @returns {string}
 */
export function escapeCsvField(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Builds an RFC 4180 CSV document from headers and row arrays.
 * @param {Array<string | number>} headers
 * @param {Array<Array<string | number>>} rows
 * @returns {string}
 */
export function buildHistoryCsv(headers, rows) {
  const lines = [headers.map(escapeCsvField).join(',')];
  for (const row of rows) {
    lines.push(row.map(escapeCsvField).join(','));
  }
  return lines.join('\r\n');
}
