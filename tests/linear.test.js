import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALLOWED_DECIMALS,
  buildHistoryCsv,
  detectTargetField,
  escapeCsvField,
  formatCalculationAtPrecision,
  parseDecimalInput,
  roundValue,
  solveLinearInterpolation,
} from '../src/math/linear.js';

test('solves saturated steam table example for y with 4-decimal rounding', () => {
  const res = solveLinearInterpolation({
    x1: '100',
    y1: '99.61',
    x2: '150',
    y2: '111.35',
    x3: '125',
    y3: '',
  });

  assert.equal(res.ok, true);
  assert.equal(res.unknownId, 'y3');
  assert.equal(res.targetId, 'y3');
  assert.equal(res.isExtrapolation, false);
  assert.equal(res.extrapolationSegment, null);
  assert.equal(res.calculatedValue, 105.48);
  assert.equal(res.values.y3, 105.48);
  assert.deepEqual(res.calculatedPoint, { x: 125, y: 105.48 });
  assert.deepEqual(res.knownPoints, [
    { x: 100, y: 99.61 },
    { x: 150, y: 111.35 },
  ]);
  assert.deepEqual(res.points, [
    { x: 100, y: 99.61 },
    { x: 125, y: 105.48 },
    { x: 150, y: 111.35 },
  ]);
  assert.equal(res.substitution.solvedAxis, 'y');
  assert.equal(res.substitution.base, 99.61);
  assert.equal(res.substitution.denominator, 50);
  assert.equal(res.substitution.delta, 25);
  assert.equal(res.substitution.result, 105.48);
});

test('solves for x and supports precision reformatting 2 / 4 / 6 without precision loss', () => {
  assert.deepEqual(ALLOWED_DECIMALS, [2, 4, 6]);

  const res = solveLinearInterpolation(
    {
      x1: '0',
      y1: '0',
      x2: '1',
      y2: '3',
      x3: '',
      y3: '1',
    },
    4
  );

  assert.equal(res.ok, true);
  assert.equal(res.unknownId, 'x3');
  assert.equal(res.isExtrapolation, false);
  assert.equal(res.calculatedValue, 0.3333);
  assert.equal(res.substitution.solvedAxis, 'x');

  const at2 = formatCalculationAtPrecision(res, 2);
  assert.equal(at2.calculatedValue, 0.33);
  assert.equal(at2.values.x3, 0.33);
  assert.equal(at2.substitution.result, 0.33);

  const backTo6 = formatCalculationAtPrecision(at2, 6);
  assert.equal(backTo6.calculatedValue, 0.333333);
  assert.equal(backTo6.values.x3, 0.333333);
  assert.equal(backTo6.calculatedPoint.x, 0.333333);
  assert.equal(backTo6.substitution.result, 0.333333);
});

test('detects extrapolation above and below interval for both y and x', () => {
  const aboveY = solveLinearInterpolation({
    x1: '100',
    y1: '99.61',
    x2: '150',
    y2: '111.35',
    x3: '200',
    y3: '',
  });
  assert.equal(aboveY.ok, true);
  assert.equal(aboveY.isExtrapolation, true);
  assert.equal(aboveY.calculatedValue, 123.09);
  assert.deepEqual(aboveY.extrapolationSegment, [
    { x: 150, y: 111.35 },
    { x: 200, y: 123.09 },
  ]);

  const belowY = solveLinearInterpolation({
    x1: '150',
    y1: '111.35',
    x2: '100',
    y2: '99.61',
    x3: '50',
    y3: '',
  });
  assert.equal(belowY.ok, true);
  assert.equal(belowY.isExtrapolation, true);
  assert.equal(belowY.calculatedValue, 87.87);
  assert.deepEqual(belowY.knownPoints, [
    { x: 100, y: 99.61 },
    { x: 150, y: 111.35 },
  ]);
  assert.deepEqual(belowY.extrapolationSegment, [
    { x: 50, y: 87.87 },
    { x: 100, y: 99.61 },
  ]);

  const extrapX = solveLinearInterpolation({
    x1: '10',
    y1: '20',
    x2: '20',
    y2: '40',
    x3: '',
    y3: '50',
  });
  assert.equal(extrapX.ok, true);
  assert.equal(extrapX.isExtrapolation, true);
  assert.equal(extrapX.calculatedValue, 25);
  assert.deepEqual(extrapX.extrapolationSegment, [
    { x: 20, y: 40 },
    { x: 25, y: 50 },
  ]);
});

test('does not flag exact endpoint boundary values as extrapolation', () => {
  const onBoundary = solveLinearInterpolation({
    x1: '100',
    y1: '99.61',
    x2: '150',
    y2: '111.35',
    x3: '100',
    y3: '',
  });
  assert.equal(onBoundary.ok, true);
  assert.equal(onBoundary.isExtrapolation, false);
  assert.equal(onBoundary.calculatedValue, 99.61);
  assert.equal(onBoundary.extrapolationSegment, null);
});

test('supports single mobile decimal comma while rejecting malformed comma inputs', () => {
  assert.deepEqual(parseDecimalInput('99,61'), { empty: false, valid: true, value: 99.61 });
  assert.deepEqual(parseDecimalInput('-12,5'), { empty: false, valid: true, value: -12.5 });
  assert.deepEqual(parseDecimalInput('1,5e-2'), { empty: false, valid: true, value: 0.015 });
  assert.equal(parseDecimalInput('1,2,3').valid, false);
  assert.equal(parseDecimalInput('1.2,3').valid, false);
  assert.equal(parseDecimalInput(',').valid, false);

  const res = solveLinearInterpolation({
    x1: '100',
    y1: '99,61',
    x2: '150',
    y2: '111,35',
    x3: '125',
    y3: '',
  });
  assert.equal(res.ok, true);
  assert.equal(res.calculatedValue, 105.48);

  const badComma = solveLinearInterpolation({
    x1: '1,2,3',
    y1: '99,61',
    x2: '150',
    y2: '111,35',
    x3: '125',
    y3: '',
  });
  assert.deepEqual(badComma, { ok: false, errorCode: 'INVALID_NUMBER' });
});

test('detectTargetField identifies the single blank box only when 5 valid numbers exist', () => {
  assert.deepEqual(
    detectTargetField({
      x1: '100',
      y1: '99,61',
      x2: '150',
      y2: '111.35',
      x3: '125',
      y3: '',
    }),
    { ready: true, targetId: 'y3' }
  );

  assert.deepEqual(
    detectTargetField({
      x1: '100',
      y1: '99.61',
      x2: '150',
      y2: '111.35',
      x3: '',
      y3: '',
    }),
    { ready: false, targetId: null }
  );

  assert.deepEqual(
    detectTargetField({
      x1: '100',
      y1: '99.61',
      x2: '150',
      y2: '111.35',
      x3: '125',
      y3: '105.48',
    }),
    { ready: false, targetId: null }
  );

  assert.deepEqual(
    detectTargetField({
      x1: 'abc',
      y1: '99.61',
      x2: '150',
      y2: '111.35',
      x3: '125',
      y3: '',
    }),
    { ready: false, targetId: null }
  );
});

test('allows valid horizontal and vertical lines and guards division by zero', () => {
  const horiz = solveLinearInterpolation({
    x1: '10',
    y1: '5',
    x2: '20',
    y2: '5',
    x3: '15',
    y3: '',
  });
  assert.equal(horiz.ok, true);
  assert.equal(horiz.calculatedValue, 5);
  assert.equal(horiz.isExtrapolation, false);

  const vert = solveLinearInterpolation({
    x1: '7',
    y1: '10',
    x2: '7',
    y2: '30',
    x3: '',
    y3: '40',
  });
  assert.equal(vert.ok, true);
  assert.equal(vert.calculatedValue, 7);
  assert.equal(vert.isExtrapolation, true);
  assert.deepEqual(vert.extrapolationSegment, [
    { x: 7, y: 30 },
    { x: 7, y: 40 },
  ]);

  assert.deepEqual(
    solveLinearInterpolation({ x1: '5', y1: '10', x2: '5', y2: '20', x3: '5', y3: '' }),
    { ok: false, errorCode: 'DIV_ZERO_X' }
  );
  assert.deepEqual(
    solveLinearInterpolation({ x1: '10', y1: '5', x2: '20', y2: '5', x3: '', y3: '5' }),
    { ok: false, errorCode: 'DIV_ZERO_Y' }
  );
});

test('validates 5 of 6 fields rule and finite numbers', () => {
  assert.deepEqual(
    solveLinearInterpolation({ x1: '1', y1: '2', x2: '3', y2: '4', x3: '5', y3: '6' }),
    { ok: false, errorCode: 'FILL_FIVE' }
  );
  assert.deepEqual(
    solveLinearInterpolation({ x1: '1', y1: '', x2: '3', y2: '4', x3: '5', y3: '' }),
    { ok: false, errorCode: 'FILL_FIVE' }
  );
  assert.deepEqual(
    solveLinearInterpolation({ x1: 'abc', y1: '2', x2: '3', y2: '4', x3: '5', y3: '' }),
    { ok: false, errorCode: 'INVALID_NUMBER' }
  );
});

test('roundValue normalizes -0 to 0 and CSV escapes per RFC 4180', () => {
  assert.equal(Object.is(roundValue(-0.000001, 4), 0), true);
  assert.equal(escapeCsvField('Temp, C'), '"Temp, C"');
  assert.equal(escapeCsvField('He said "ok"'), '"He said ""ok"""');
  assert.equal(escapeCsvField('Line1\nLine2'), '"Line1\nLine2"');

  const csv = buildHistoryCsv(
    ['X₁', 'Y₁', 'Variables'],
    [[100, 99.61, 'Pressure, kPa / Temp "C"']]
  );
  assert.equal(csv, 'X₁,Y₁,Variables\r\n100,99.61,"Pressure, kPa / Temp ""C"""');
});
