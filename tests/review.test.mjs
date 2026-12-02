import test from 'node:test';
import assert from 'node:assert/strict';
import { detectFormat } from '../src/parser.mjs';
import { buildChartSeries } from '../src/chart.mjs';
import { audit, GENERIC_CONFIG } from '../src/audit.mjs';
test('simple log recognized despite first malformed line', () => assert.equal(detectFormat('linha ruim\n2026-12-02 08:00:00 0,25').format, 'simple-log'));
test('chart retains last ordinary point when sampled', () => { let rows = Array.from({ length: 2000 }, (_, i) => ({ id: i + 1, line: i + 2, value: i, timestampMs: i * 1000, errors: [] })); let s = buildChartSeries(rows, [], 100); assert.equal(s.points.at(-1).id, 2000); assert.ok(s.points.length <= 100); });
test('disabled rules do not flag data and preserve invalid count', () => { const records = [{ id: 1, line: 2, value: null, timestampMs: null, errors: ['invalid'], missing: [], invalidErrors: ['invalid'] }]; let a = audit(records, { ...GENERIC_CONFIG, invalid: false, missing: false, order: false, duplicate: false }); assert.equal(a.stats.invalid, 1); assert.equal(a.stats.clean, 1); assert.equal(a.stats.findings, 0); });
