import { performance } from 'node:perf_hooks';
import { parseSource } from '../src/parser.mjs';
import { normalizeRows } from '../src/normalize.mjs';
import { audit } from '../src/audit.mjs';
import { buildChartSeries } from '../src/chart.mjs';
import { DEMO_CONFIG } from '../src/demo.mjs';
const text = 'data;hora;peso\n' + Array.from({ length: 50000 }, (_, i) => {
    const t = new Date(Date.UTC(2026, 11, 2, 0, 0, i)).toISOString();
    return `${t.slice(0, 10)};${t.slice(11, 19)};${((i % 200) / 100).toFixed(2)}`;
}).join('\n');
const start = performance.now();
const source = parseSource(text, { delimiter: ';' });
const records = normalizeRows(source, { mode: 'split', dateCol: 0, timeCol: 1, valueCol: 2, dateFormat: 'iso', decimal: '.', unit: 'kg' });
const result = audit(records, { ...DEMO_CONFIG, outlierFactor: 1.5 });
const chart = buildChartSeries(records, result.findings, 1500, result.config);
console.log(JSON.stringify({ bytes: source.size, records: result.stats.total, findings: result.stats.findings, chartPoints: chart.points.length, elapsedMs: Math.round(performance.now() - start) }, null, 2));
