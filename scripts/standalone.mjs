// Generate an offline single-file distribution from the same modules.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(resolve(root, p), 'utf8');
const modules = ['parser', 'normalize', 'audit', 'chart', 'report', 'demo', 'app'];
let script = '"use strict";\n';
for (const name of modules) {
    let code = read(`src/${name}.mjs`), exports = [];
    code = code.replace(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/([\w-]+)\.mjs['"]\s*;/g, (_, names, mod) => `const {${names}} = module_${mod};\n`);
    code = code.replace(/export\s+(?=(?:async\s+)?function\s+|const\s+|let\s+|class\s+)/g, '');
    // Export declarations use explicit public interface names below.
    const publicApi = { parser: ['MAX_BYTES', 'MAX_ROWS', 'MAX_COLS', 'decodeFile', 'detectDelimiter', 'detectFormat', 'parseSource'], normalize: ['parseNumber', 'parseTimestamp', 'formatTimestamp', 'validateMapping', 'normalizeRows'], audit: ['GENERIC_CONFIG', 'RULES', 'SEVERITIES', 'validateConfig', 'summarize', 'audit', 'filterFindings'], chart: ['buildChartSeries', 'renderChart'], report: ['escapeHtml', 'safeCsvCell', 'toCsv', 'toReportHtml', 'downloadBlob'], demo: ['DEMO_TEXT', 'DEMO_MAPPING', 'DEMO_CONFIG', 'GENERIC_CONFIG', 'createDemoFile'], app: ['createApp'] };
    code = code.replace(/export\s*\{[^}]+\}\s*;/g, '');
    exports = publicApi[name];
    script += `const module_${name} = (() => {\n${code}\nreturn {${exports.join(',')}};\n})();\n`;
}
const css = read('assets/styles.css'), favicon = 'data:image/svg+xml;base64,' + Buffer.from(read('assets/favicon.svg')).toString('base64'), hash = s => createHash('sha256').update(s).digest('base64');
let html = read('index.html').replace("script-src 'self'; style-src 'self';", `script-src 'sha256-${hash(script)}'; style-src 'sha256-${hash(css)}';`).replaceAll('assets/favicon.svg', favicon).replace('<link rel="stylesheet" href="assets/styles.css">', () => `<style>${css}</style>`).replace(/<script type="module" src="src\/app\.mjs">\s*<\/script>/, '').replace('</body>', () => `<script>${script}</script></body>`);
const out = process.argv[2] || resolve(root, 'DataGuard-offline.html');
writeFileSync(out, html);
console.log(out);
