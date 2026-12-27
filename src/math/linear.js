export const FIELD_IDS = ['x1', 'y1', 'x2', 'y2', 'x3', 'y3'];
export const DEFAULT_DECIMALS = 4;
export const ALLOWED_DECIMALS = [2, 4, 6];

/**
 * Normalizes decimal precision to a safe integer in [0, 12].
 * @param {number} [decimals=DEFAULT_DECIMALS]
 * @returns {number}
 */
export function normalizeDecimals(decimals = DEFAULT_DECIMALS) {
  if (Number.isInteger(decimals) && decimals >= 0 && decimals <= 12) {
    return decimals;
  }
  return DEFAULT_DECIMALS;
}

/**
 * Rounds a finite number consistently and normalizes -0 to 0.
 * @param {number} value
 * @param {number} [decimals=DEFAULT_DECIMALS]
 * @returns {number}
 */
export function roundValue(value, decimals = DEFAULT_DECIMALS) {
  const safeDecimals = normalizeDecimals(decimals);
  const rounded = Number(value.toFixed(safeDecimals));
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Parses a raw user input supporting standard dot decimals and a single
 * mobile-friendly decimal comma (e.g. "99,61" -> 99.61) while rejecting
 * ambiguous or malformed strings (e.g. "1,2,3", "1.2,3", ",").
 * @param {string | number | null | undefined} raw
 */
export function parseDecimalInput(raw) {
  if (raw === null || raw === undefined) {
    return { empty: true, valid: false, value: undefined };
  }

  if (typeof raw === 'number') {
    return Number.isFinite(raw)
      ? { empty: false, valid: true, value: raw }
      : { empty: false, valid: false, value: NaN };
  }

  let normalized = String(raw).trim();
  if (normalized === '') {
    return { empty: true, valid: false, value: undefined };
  }

  if (normalized.includes(',') && !normalized.includes('.')) {
    const firstComma = normalized.indexOf(',');
    if (firstComma === normalized.lastIndexOf(',')) {
      normalized = normalized.replace(',', '.');
    }
  }

  if (normalized === '.' || normalized === '+.' || normalized === '-.') {
    return { empty: false, valid: false, value: NaN };
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    return { empty: false, valid: false, value: NaN };
  }

  return { empty: false, valid: true, value: parsed };
}

/**
 * Detects whether exactly 5 of 6 inputs contain valid finite numbers and
 * 1 field is blank, identifying that blank field as the calculation target.
 * @param {Record<string, string | number | null | undefined>} rawInputs
 */
export function detectTargetField(rawInputs) {
  const emptyIds = [];

  for (const id of FIELD_IDS) {
    const parsed = parseDecimalInput(rawInputs?.[id]);
    if (parsed.empty) {
      emptyIds.push(id);
      if (emptyIds.length > 1) {
        return { ready: false, targetId: null };
      }
      continue;
    }

    if (!parsed.valid) {
      return { ready: false, targetId: null };
    }
  }

  if (emptyIds.length === 1) {
    return { ready: true, targetId: emptyIds[0] };
  }

  return { ready: false, targetId: null };
}

function sortKnownPair(pointA, pointB) {
  if (pointA.x !== pointB.x) {
    return pointA.x < pointB.x ? [pointA, pointB] : [pointB, pointA];
  }
  return pointA.y <= pointB.y ? [pointA, pointB] : [pointB, pointA];
}

function buildExtrapolationSegment(knownPoints, calculatedPoint, isVertical) {
  const [low, high] = knownPoints;
  if (isVertical) {
    return calculatedPoint.y < low.y
      ? [calculatedPoint, low]
      : [high, calculatedPoint];
  }
  return calculatedPoint.x < low.x
    ? [calculatedPoint, low]
    : [high, calculatedPoint];
}

function buildSubstitution(solvedAxis, pointA, pointB, knownCoord, rawResult, decimals) {
  const isSolvingY = solvedAxis === 'y';
  const base = isSolvingY ? pointA.y : pointA.x;
  const numStart = isSolvingY ? pointA.y : pointA.x;
  const numEnd = isSolvingY ? pointB.y : pointB.x;
  const denStart = isSolvingY ? pointA.x : pointA.y;
  const denEnd = isSolvingY ? pointB.x : pointB.y;
  const deltaStart = denStart;
  const deltaVal = knownCoord;

  const numerator = numEnd - numStart;
  const denominator = denEnd - denStart;
  const delta = deltaVal - deltaStart;
  const slope = numerator / denominator;
  const term = slope * delta;

  return {
    solvedAxis,
    base,
    numStart,
    numEnd,
    denStart,
    denEnd,
    deltaVal,
    deltaStart,
    numerator,
    denominator,
    delta,
    slope,
    term,
    rawResult,
    result: roundValue(rawResult, decimals),
  };
}

/**
 * Solves linear interpolation or extrapolation from 6 raw field entries
 * (expects 5 valid finite numbers and 1 blank).
 * @param {Record<string, string | number | null | undefined>} rawInputs
 * @param {number} [decimals=DEFAULT_DECIMALS]
 */
export function solveLinearInterpolation(rawInputs, decimals = DEFAULT_DECIMALS) {
  const safeDecimals = normalizeDecimals(decimals);
  const emptyIds = [];
  const values = {};

  for (const id of FIELD_IDS) {
    const parsed = parseDecimalInput(rawInputs?.[id]);
    if (parsed.empty) {
      emptyIds.push(id);
      continue;
    }
    if (!parsed.valid) {
      return { ok: false, errorCode: 'INVALID_NUMBER' };
    }
    values[id] = parsed.value;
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

  const [pointA, pointB] = sortKnownPair(complete[0], complete[1]);
  const pointC = incomplete;
  const dx = pointB.x - pointA.x;
  const dy = pointB.y - pointA.y;

  let rawResult;
  let solvedAxis;
  let isExtrapolation;
  let knownCoord;

  if (pointC.y === undefined) {
    if (dx === 0) {
      return { ok: false, errorCode: 'DIV_ZERO_X' };
    }
    solvedAxis = 'y';
    knownCoord = pointC.x;
    rawResult = pointA.y + (dy / dx) * (pointC.x - pointA.x);
    isExtrapolation =
      pointC.x < Math.min(pointA.x, pointB.x) ||
      pointC.x > Math.max(pointA.x, pointB.x);
  } else {
    if (dy === 0) {
      return { ok: false, errorCode: 'DIV_ZERO_Y' };
    }
    solvedAxis = 'x';
    knownCoord = pointC.y;
    rawResult = pointA.x + (dx / dy) * (pointC.y - pointA.y);
    isExtrapolation =
      pointC.y < Math.min(pointA.y, pointB.y) ||
      pointC.y > Math.max(pointA.y, pointB.y);
  }

  if (!Number.isFinite(rawResult)) {
    return { ok: false, errorCode: 'INVALID_DATA' };
  }

  const knownPoints = [
    { x: pointA.x, y: pointA.y },
    { x: pointB.x, y: pointB.y },
  ];
  const substitution = buildSubstitution(
    solvedAxis,
    pointA,
    pointB,
    knownCoord,
    rawResult,
    safeDecimals
  );

  return formatCalculationAtPrecision(
    {
      ok: true,
      unknownId,
      targetId: unknownId,
      decimals: safeDecimals,
      rawCalculatedValue: rawResult,
      isExtrapolation,
      knownPoints,
      values,
      substitution,
    },
    safeDecimals
  );
}

/**
 * Reformats an existing calculation result to a new decimal precision
 * without losing precision from the stored rawCalculatedValue.
 * @param {object} calculation
 * @param {number} decimals
 */
export function formatCalculationAtPrecision(calculation, decimals) {
  const safeDecimals = normalizeDecimals(decimals);
  const calculatedValue = roundValue(calculation.rawCalculatedValue, safeDecimals);
  const values = {
    ...calculation.values,
    [calculation.unknownId]: calculatedValue,
  };

  const rowIndex = calculation.unknownId.slice(1);
  const calculatedPoint = {
    x: values[`x${rowIndex}`],
    y: values[`y${rowIndex}`],
  };

  const knownPoints = calculation.knownPoints.map((pt) => ({ x: pt.x, y: pt.y }));
  const isVertical = knownPoints[0].x === knownPoints[1].x;
  const extrapolationSegment = calculation.isExtrapolation
    ? buildExtrapolationSegment(knownPoints, calculatedPoint, isVertical)
    : null;

  const sortedPoints = [
    { x: values.x1, y: values.y1 },
    { x: values.x2, y: values.y2 },
    { x: values.x3, y: values.y3 },
  ].sort((a, b) => (a.x !== b.x ? a.x - b.x : a.y - b.y));

  return {
    ...calculation,
    decimals: safeDecimals,
    calculatedValue,
    values,
    knownPoints,
    extrapolationSegment,
    calculatedPoint,
    points: sortedPoints,
    substitution: {
      ...calculation.substitution,
      result: calculatedValue,
    },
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
