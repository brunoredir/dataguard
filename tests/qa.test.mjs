import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSource, detectDelimiter, decodeFile} from '../src/parser.mjs';
import {normalizeRows, parseTimestamp, parseNumber} from '../src/normalize.mjs';
import {audit, GENERIC_CONFIG, validateConfig} from '../src/audit.mjs';
import {buildChartSeries, renderChart} from '../src/chart.mjs';
import {safeCsvCell, toCsv, toReportHtml} from '../src/report.mjs';
const map={mode:'split',dateCol:0,timeCol:1,valueCol:2,dateFormat:'iso',decimal:'.',unit:'kg'};
const row=(id,value,timestampMs)=>({id,line:id+1,value,timestampMs,raw:String(value),rawValue:String(value),errors:[],missing:[],invalidErrors:[]});
test('QA01: separator with decimal comma and uneven rows honors header',()=>{
 const text='data;hora;valor\n2026-12-02;08:00;0,1\n2026-12-02;08:01;0,2\n2026-12-02;08:02;0,3;extra';
 assert.equal(detectDelimiter(text).delimiter,';');
});
test('QA02: constant large values have nonzero finite chart span',()=>{
 const d=buildChartSeries([row(1,1e20,0)],[]).domain;
 assert.ok(Number.isFinite(d.max-d.min)&&d.max>d.min);
});
test('QA03: extreme opposite finite values render finite SVG geometry',()=>{
 class E { constructor(){this.attrs={};this.children=[];} setAttribute(k,v){this.attrs[k]=String(v)} append(...n){this.children.push(...n)} replaceChildren(){this.children=[]} }
 const old=globalThis.document;globalThis.document={createElementNS:()=>new E()};
 try{const c=new E();renderChart(c,buildChartSeries([row(1,-1e308,0),row(2,1e308,1000)],[]));const attrs=e=>[...Object.values(e.attrs),...e.children.flatMap(attrs)];assert.ok(attrs(c).every(x=>!/(?:NaN|Infinity)/.test(x)));}finally{globalThis.document=old;}
});
test('QA04: control characters before a tab cannot bypass CSV neutralization',()=>{
 for(const s of ['\u0001\tfoo','\u007f\rfoo','\u200b=1+1','\u0000\nfoo']) assert.ok(safeCsvCell(s).startsWith('"\''),JSON.stringify(s));
});
test('adverse empty, whitespace, invalid bytes and single row',async()=>{
 await assert.rejects(decodeFile(new Blob([])));await assert.rejects(decodeFile(new Blob([new Uint8Array([0xc0,0xaf])])));
 for(const s of ['', ' \n ', 'data;hora;valor'])assert.throws(()=>parseSource(s,{delimiter:';'}));
 const s=parseSource('data;hora;valor\n2026-12-02;08:00;0',{delimiter:';'});const a=audit(normalizeRows(s,map),GENERIC_CONFIG);assert.equal(a.stats.clean,1);assert.equal(a.stats.findings,0);
});
test('adverse malformed and missing records preserved, source bytes unchanged',()=>{
 const text='data;hora;valor\r\n2026-02-30;08:00;abc\r\n2026-12-02;;-2\r\n2026-12-02;08:02;\r\n2026-12-02;08:01;3\r\n2026-12-02;08:01;4';
 const bytes=new TextEncoder().encode(text).buffer;const s=parseSource(text,{delimiter:';',bytes});const before=structuredClone(s);const records=normalizeRows(s,map);const a=audit(records,{...GENERIC_CONFIG,min:0,max:2});assert.equal(a.stats.total,5);assert.equal(a.stats.flagged,5);assert.equal(a.stats.invalid,3);assert.equal(a.stats.byRule.DUPLICATE,1);assert.equal(a.findings.find(f=>f.rule==='DUPLICATE').severity,'high');assert.deepEqual(s,before);
});
test('adverse impossible hours and numbers, invalid config',()=>{
 for(const t of ['24:00','08:60','08:00:60','8:00'])assert.equal(parseTimestamp('2026-12-02',t,'iso'),null);
 for(const v of ['NaN','Infinity','0x10','1e2','1.2.3'])assert.equal(parseNumber(v,'.'),null);
 for(const cfg of [{min:3,max:1},{jumpUp:0},{gapSeconds:-1},{flatTolerance:-1},{outlierFactor:Infinity}])assert.ok(validateConfig({...GENERIC_CONFIG,...cfg}).length);
});
test('adverse payload rendered as escaped report and neutralized CSV',()=>{
 const p='<svg onload="alert(1)">'; const r={...row(1,null,0),raw:p,rawValue:'=1+1',errors:['bad'],invalidErrors:['bad']};const a=audit([r],GENERIC_CONFIG);
 const html=toReportHtml(a,[r],{sourceName:p,unit:p});assert.ok(!html.includes(p));assert.ok(html.includes('&lt;svg'));assert.ok(toCsv(a,[r]).includes("'=1+1"));
});

test('QA07: overflow of difference between finite values still flags abrupt variation',()=>{
 const a=audit([row(1,-1e308,0),row(2,1e308,1000)],{...GENERIC_CONFIG,jumpUp:1});
 const f=a.findings.find(f=>f.rule==='JUMP_UP');assert.ok(f);assert.equal(f.kind,'review');assert.ok(typeof f.observed==='string'||Number.isFinite(f.observed));
});
