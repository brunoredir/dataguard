import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_TEXT, DEMO_MAPPING, DEMO_CONFIG } from '../src/demo.mjs';
import { parseSource } from '../src/parser.mjs';
import { normalizeRows } from '../src/normalize.mjs';
import { audit } from '../src/audit.mjs';
test('demo golden counts and exact findings', () => { let r = normalizeRows(parseSource(DEMO_TEXT, { delimiter: ';' }), DEMO_MAPPING), a = audit(r, DEMO_CONFIG); assert.deepEqual([a.stats.total, a.stats.valid, a.stats.invalid, a.stats.flagged, a.stats.findings, a.stats.critical], [13, 12, 1, 8, 10, 1]); assert.deepEqual(a.findings.map(f => `${f.rule}:${f.line}`).sort(), ['JUMP_UP:4', 'JUMP_UP:13', 'JUMP_DOWN:8', 'FLAT:7', 'GAP:11', 'DUPLICATE:10', 'OUT_OF_ORDER:11', 'RANGE_LOW:12', 'RANGE_HIGH:13', 'INVALID:14'].sort()); assert.deepEqual(a, audit(r, DEMO_CONFIG)); });
