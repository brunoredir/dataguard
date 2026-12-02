import test from 'node:test';
import assert from 'node:assert/strict';
import { buildChartSeries } from '../src/chart.mjs';
const r = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, line: i + 2, timestampMs: i * 60000, value: i, errors: [] }));
test('empty and constant domain', () => { assert.equal(buildChartSeries([], []).domain, null); assert.ok(buildChartSeries(r(1), []).domain.max > 0); });
test('sampling preserves all suspicious records', () => { let s = buildChartSeries(r(2000), [{ recordId: 123, severity: 'high' }, { recordId: 2000, severity: 'medium' }], 100); assert.ok(s.points.length <= 102); assert.equal(s.anomalies.length, 2); });
test('gap and invalid barrier', () => { let a = r(4); a[1].errors = ['bad']; a[3].timestampMs = 500000; let s = buildChartSeries(a, [], 100, { gapSeconds: 120 }); assert.equal(s.segments.length, 3); });
