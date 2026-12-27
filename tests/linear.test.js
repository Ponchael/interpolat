import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildHistoryCsv,
  escapeCsvField,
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
  assert.equal(res.calculatedValue, 105.48);
  assert.equal(res.values.y3, 105.48);
  assert.deepEqual(res.calculatedPoint, { x: 125, y: 105.48 });
  assert.deepEqual(res.points, [
    { x: 100, y: 99.61 },
    { x: 125, y: 105.48 },
    { x: 150, y: 111.35 },
  ]);
});

test('solves for x and keeps calculated value rounded identically across outputs', () => {
  const res = solveLinearInterpolation({
    x1: '0',
    y1: '0',
    x2: '1',
    y2: '3',
    x3: '',
    y3: '1',
  });

  assert.equal(res.ok, true);
  assert.equal(res.unknownId, 'x3');
  assert.equal(res.calculatedValue, 0.3333);
  assert.equal(res.values.x3, 0.3333);
  assert.equal(res.calculatedPoint.x, 0.3333);
});

test('allows valid horizontal line (dy === 0) when solving for y', () => {
  const res = solveLinearInterpolation({
    x1: '10',
    y1: '5',
    x2: '20',
    y2: '5',
    x3: '15',
    y3: '',
  });

  assert.equal(res.ok, true);
  assert.equal(res.calculatedValue, 5);
});

test('allows valid vertical line (dx === 0) when solving for x', () => {
  const res = solveLinearInterpolation({
    x1: '7',
    y1: '10',
    x2: '7',
    y2: '30',
    x3: '',
    y3: '20',
  });

  assert.equal(res.ok, true);
  assert.equal(res.calculatedValue, 7);
});

test('returns DIV_ZERO_X only when dx === 0 and solving for y', () => {
  const res = solveLinearInterpolation({
    x1: '5',
    y1: '10',
    x2: '5',
    y2: '20',
    x3: '5',
    y3: '',
  });

  assert.deepEqual(res, { ok: false, errorCode: 'DIV_ZERO_X' });
});

test('returns DIV_ZERO_Y only when dy === 0 and solving for x', () => {
  const res = solveLinearInterpolation({
    x1: '10',
    y1: '5',
    x2: '20',
    y2: '5',
    x3: '',
    y3: '5',
  });

  assert.deepEqual(res, { ok: false, errorCode: 'DIV_ZERO_Y' });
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

test('roundValue normalizes -0 to 0', () => {
  assert.equal(Object.is(roundValue(-0.000001, 4), 0), true);
});

test('escapes CSV fields according to RFC 4180', () => {
  assert.equal(escapeCsvField('Temp, C'), '"Temp, C"');
  assert.equal(escapeCsvField('He said "ok"'), '"He said ""ok"""');
  assert.equal(escapeCsvField('Line1\nLine2'), '"Line1\nLine2"');
  assert.equal(escapeCsvField(105.48), '105.48');

  const csv = buildHistoryCsv(
    ['X₁', 'Y₁', 'Variables'],
    [[100, 99.61, 'Pressure, kPa / Temp "C"']]
  );
  assert.equal(csv, 'X₁,Y₁,Variables\r\n100,99.61,"Pressure, kPa / Temp ""C"""');
});
