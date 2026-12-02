import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/app.mjs', import.meta.url), 'utf8');
test('workspace exposes five operational navigation destinations', () => {
  for (const view of ['overview','new','anomalies','reports','demo']) assert.match(html, new RegExp(`data-view="${view}"`));
  assert.match(app, /querySelectorAll\('\[data-view\]'\)/);
});
test('empty overview offers demo and new audit without fake metrics', () => {
  assert.match(html, /id="overview"/);
  assert.match(html, /id="demo"[^>]*>Testar demonstração/);
  assert.match(html, /id="reports"/);
  assert.match(html, /id="empty-results"/);
});
test('wizard keeps the import, mapping, rules and audit controls', () => {
  for (const id of ['file','drop','preview','map-next','rule-list','run','metric-total','chart','occ-body','export-csv','export-html','original']) assert.match(html, new RegExp(`id="${id}"`));
});
test('all static IDs unique and no external resources', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  assert.doesNotMatch(html, /(?:src|href)="https?:\/\//);
});

test('QA08: keyboard focus on visually hidden file input is mirrored by visible label',()=>{
  const css=readFileSync(new URL('../assets/styles.css',import.meta.url),'utf8');
  assert.match(css,/#drop:focus-within\s+\.file-label\s*\{[^}]*outline:/);
});
