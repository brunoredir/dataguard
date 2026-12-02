import test from 'node:test';
import assert from 'node:assert/strict';
import { detectFormat, parseSource } from '../src/parser.mjs';
test('comma decimals in simple logs are not CSV delimiters', () => { assert.equal(detectFormat('02/12/2026 08:00:00 0,25\n02/12/2026 08:01:00 0,50').format, 'simple-log'); });
test('one row without header remains available to map', () => { let text = '2026-12-02T08:00;0.5'; assert.equal(detectFormat(text).delimiter, ';'); assert.equal(parseSource(text, { delimiter: ';', hasHeader: false }).rows.length, 1); });
test('header-only file rejected in header mode', () => { assert.throws(() => parseSource('data;hora;valor', { delimiter: ';' })); });
