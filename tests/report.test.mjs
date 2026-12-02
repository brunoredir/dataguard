import test from 'node:test';
import assert from 'node:assert/strict';
import { safeCsvCell, toCsv, toReportHtml } from '../src/report.mjs';
import { audit, GENERIC_CONFIG } from '../src/audit.mjs';
let r = [{ id: 1, line: 2, value: 2, raw: '=1+1', timestampMs: 0, errors: [] }], a = audit(r, { ...GENERIC_CONFIG, max: 1 });
test('CSV formula injection and quoting', () => { for (const s of ['=1+1', '  @SUM(1)', '\tfoo', '-cmd'])
    assert.ok(safeCsvCell(s).startsWith('"\'')); assert.equal(safeCsvCell(-2), '"-2"'); assert.equal(safeCsvCell('a"b'), '"a""b"'); });
test('CSV scope and BOM', () => { assert.ok(toCsv(a, r).startsWith('\uFEFF')); assert.ok(toCsv(a, r).includes("'=1+1")); assert.equal(toCsv(a, r, []).trim().split('\r\n').length, 1); });
test('HTML escapes input and includes summary', () => { let h = toReportHtml(a, [{ ...r[0], raw: '<img src=x onerror=alert(1)>' }], { sourceName: '<img>', unit: 'kg', isDemo: true }); assert.ok(h.includes('&lt;img')); assert.ok(!h.includes('<img')); assert.ok(h.includes('Demonstração')); });
