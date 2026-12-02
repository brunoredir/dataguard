import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSource, detectDelimiter, decodeFile } from '../src/parser.mjs';
const p = (text, o = {}) => parseSource(text, { name: 'test.csv', bytes: new TextEncoder().encode(text).buffer, format: 'delimited', delimiter: ';', hasHeader: true, ...o });
test('quoted multiline and physical lines', () => { let s = p('a;b;c\r\n1;"a; b\nlinha";"x""y"\r\n2;3;4'); assert.deepEqual(s.rows.map(r => r.line), [2, 4]); assert.deepEqual(s.rows[0].cells, ['1', 'a; b\nlinha', 'x"y']); });
test('detect and ambiguity', () => { for (const d of [';', ',', '\t', '|'])
    assert.equal(detectDelimiter(`a${d}b\n1${d}2`).delimiter, d); assert.equal(detectDelimiter('a;b,c\n1;2,3').delimiter, null); });
test('bad width, blank, no header, BOM', () => { let s = p('\uFEFF1;2\n\n3', { hasHeader: false }); assert.equal(s.blankCount, 1); assert.equal(s.rows[0].cells[0], '1'); assert.ok(s.rows[1].issue); });
test('strict log', () => { let s = p('2026-12-02 08:00:00 -0.25\nruim', { format: 'simple-log' }); assert.deepEqual(s.rows[0].cells, ['2026-12-02', '08:00:00', '-0.25']); assert.ok(s.rows[1].issue); });
test('reject malformed empty and limits', () => { for (const s of ['a;b\n"x;y', 'a;b\nx";y', 'a;b', 'a;'.repeat(101) + 'b\n1;2', 'a;b\n' + '1;2\n'.repeat(50001)])
    assert.throws(() => p(s)); });
test('decode limits and invalid UTF8', async () => { await assert.rejects(decodeFile(new Blob([new Uint8Array([255])]))); await assert.rejects(decodeFile(new Blob([new Uint8Array(5242881)]))); let b = new Uint8Array([97, 98]); assert.deepEqual(new Uint8Array((await decodeFile(new Blob([b]))).bytes), b); });
