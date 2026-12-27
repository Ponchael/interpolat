import {
  ALLOWED_DECIMALS,
  DEFAULT_DECIMALS,
  FIELD_IDS,
  formatCalculationAtPrecision,
} from '../math/linear.js';

export const SESSION_STORAGE_KEY = 'interpolat_linear_session_v1';

function isFinitePoint(pt) {
  return (
    Boolean(pt) &&
    typeof pt === 'object' &&
    typeof pt.x === 'number' &&
    Number.isFinite(pt.x) &&
    typeof pt.y === 'number' &&
    Number.isFinite(pt.y)
  );
}

function sanitizeLabel(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim().slice(0, 32);
  return trimmed === '' ? fallback : trimmed;
}

function sanitizeDecimals(value) {
  return ALLOWED_DECIMALS.includes(value) ? value : DEFAULT_DECIMALS;
}

function sanitizeCalculation(raw, fallbackDecimals) {
  if (!raw || typeof raw !== 'object') return null;
  if (!FIELD_IDS.includes(raw.unknownId)) return null;
  if (
    typeof raw.rawCalculatedValue !== 'number' ||
    !Number.isFinite(raw.rawCalculatedValue)
  ) {
    return null;
  }
  if (typeof raw.isExtrapolation !== 'boolean') return null;
  if (
    !Array.isArray(raw.knownPoints) ||
    raw.knownPoints.length !== 2 ||
    !isFinitePoint(raw.knownPoints[0]) ||
    !isFinitePoint(raw.knownPoints[1])
  ) {
    return null;
  }
  if (!raw.values || typeof raw.values !== 'object') return null;
  for (const id of FIELD_IDS) {
    if (typeof raw.values[id] !== 'number' || !Number.isFinite(raw.values[id])) {
      return null;
    }
  }
  if (!raw.substitution || typeof raw.substitution !== 'object') return null;
  if (raw.substitution.solvedAxis !== 'x' && raw.substitution.solvedAxis !== 'y') {
    return null;
  }

  const decimals = sanitizeDecimals(raw.decimals ?? fallbackDecimals);
  return formatCalculationAtPrecision(raw, decimals);
}

function sanitizeHistoryEntry(raw, fallbackDecimals) {
  if (!raw || typeof raw !== 'object') return null;
  if (!Number.isInteger(raw.id) || raw.id < 1) return null;
  const calc = sanitizeCalculation(raw, fallbackDecimals);
  if (!calc) return null;

  return {
    ...calc,
    id: raw.id,
    varX: sanitizeLabel(raw.varX, 'X'),
    varY: sanitizeLabel(raw.varY, 'Y'),
  };
}

/**
 * Loads and validates the saved linear calculator session from sessionStorage.
 */
export function loadLinearSession() {
  try {
    const serialized = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!serialized) return null;
    const parsed = JSON.parse(serialized);
    if (!parsed || typeof parsed !== 'object') return null;

    const decimals = sanitizeDecimals(parsed.decimals);
    const inputs = {};
    for (const id of FIELD_IDS) {
      const val = parsed.inputs?.[id];
      inputs[id] = typeof val === 'string' ? val : '';
    }

    const activeCalculation = sanitizeCalculation(
      parsed.activeCalculation,
      decimals
    );

    const history = Array.isArray(parsed.history)
      ? parsed.history
          .map((item) => sanitizeHistoryEntry(item, decimals))
          .filter(Boolean)
      : [];

    return {
      inputs,
      varX: sanitizeLabel(parsed.varX, 'X'),
      varY: sanitizeLabel(parsed.varY, 'Y'),
      decimals,
      activeCalculation,
      history,
    };
  } catch {
    return null;
  }
}

/**
 * Saves the linear calculator session state defensively to sessionStorage.
 */
export function saveLinearSession(payload) {
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota or privacy mode errors gracefully.
  }
}
