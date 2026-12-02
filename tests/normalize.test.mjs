import test from 'node:test';
import assert from 'node:assert/strict';
import { parseNumber, parseTimestamp, normalizeRows, formatTimestamp } from '../src/normalize.mjs';
test('strict numbers', () => { assert.equal(parseNumber('0,25', ','), .25); assert.equal(parseNumber('-1.5', '.'), -1.5); for (const x of ['', '1.000,25', 'Infinity', '1e3', '1,5'])
    assert.equal(parseNumber(x, '.'), null); });
test('strict calendar', () => { assert.equal(parseTimestamp('02/12/2026', '08:00', 'br'), Date.UTC(2026, 11, 2, 8)); assert.notEqual(parseTimestamp('29/02/2024', '00:00', 'br'), null); for (const d of ['29/02/2026', '31/04/2026', '01/01/0000'])
    assert.equal(parseTimestamp(d, '00:00', 'br'), null); assert.equal(parseTimestamp('2026-12-02', '24:00', 'iso'), null); assert.equal(parseTimestamp('2026-12-02', '08:00Z', 'iso'), null); assert.equal(formatTimestamp(Date.UTC(2026, 11, 2, 8)), '2026-12-02T08:00:00.000'); });
test('mapping by index preserves invalid rows', () => { let s = { headers: ['x', 'x'], rows: [{ id: 1, line: 2, raw: 'x', cells: ['2026-12-02T08:00', ''] }] }; let m = { mode: 'combined', timestampCol: 0, valueCol: 1, dateFormat: 'iso', decimal: '.', unit: '' }; let r = normalizeRows(s, m)[0]; assert.equal(r.value, null); assert.equal(r.line, 2); assert.ok(r.errors.length); assert.throws(() => normalizeRows(s, { ...m, valueCol: 0 })); });
