import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEMO_TEXT } from '../src/demo.mjs';
test('arquivo público da demonstração corresponde exatamente à amostra interna', () => {
  assert.equal(readFileSync(new URL('../demo/pesagens_demo.csv', import.meta.url), 'utf8'), DEMO_TEXT);
});
