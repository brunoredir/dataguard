// Controller integration in a deliberately minimal DOM double; no layout or real-browser claims.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
class Element {
  constructor(tag = 'div') { this.tagName = tag; this.attrs = {}; this.dataset = {}; this.children = []; this.listeners = {}; this.value = ''; this.hidden = false; this.disabled = false; this.checked = false; this.text = ''; this.classList = {toggle(){},add(){},remove(){}}; }
  set value(v){this._value=String(v);}
  get value(){return this._value;}
  set id(v) { this.setAttribute('id', v); }
  get id(){return this.attrs.id;}
  setAttribute(k,v){this.attrs[k]=String(v); if(k.startsWith('data-'))this.dataset[k.slice(5)]=String(v);}
  removeAttribute(k){delete this.attrs[k];}
  get textContent(){return this.text+this.children.map(x=>typeof x==='string'?x:x.textContent).join('');}
  set textContent(v){this.text=String(v);this.children=[];}
  replaceChildren(...nodes){this.text='';this.children=nodes;}
  append(...nodes){this.children.push(...nodes);}
  add(n){this.append(n);}
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
  async fire(type,event={}){for(const f of this.listeners[type]??[]) await f({target:this,preventDefault(){},...event});}
  click(){return this.fire('click');}
  focus(){} scrollIntoView(){} remove(){}
}
function installDOM(){
  const staticNodes=[];
  for(const m of html.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)){
    if(!/\b(?:id|data-view|data-step|data-go|data-demo)(?:=|\s|$)/.test(m[2])) continue;
    const e=new Element(m[1]);
    for(const a of m[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g)){
      e.setAttribute(a[1],a[2]??'');if(['hidden','disabled','checked'].includes(a[1]))e[a[1]]=true;
    }
    staticNodes.push(e);
  }
  const matches=(e,s)=>{
    if(s[0]==='#')return e.id===s.slice(1);
    const m=s.match(/^\[([^=\]]+)(?:="([^"]+)")?\]$/);return m&&m[1] in e.attrs&&(m[2]===undefined||e.attrs[m[1]]===m[2]);
  };
  const walk=nodes=>nodes.flatMap(e=>typeof e==='string'?[]:[e,...walk(e.children)]);
  const body=new Element('body');
  const downloads=[];
  globalThis.document={body,createTextNode:s=>String(s),createElement:tag=>{const e=new Element(tag);if(tag==='a')e.click=()=>downloads.push({name:e.download,bytes:fetch(e.href).then(r=>r.arrayBuffer())});return e;},createElementNS:(_,tag)=>new Element(tag),getElementById:id=>walk(staticNodes).find(e=>e.id===id),querySelectorAll:s=>staticNodes.filter(e=>s.split(',').some(q=>matches(e,q))),querySelector:s=>s.endsWith(' h1')?new Element('h1'):staticNodes.find(e=>matches(e,s))};
  globalThis.window={scrollTo(){}}; globalThis.Option=class extends Element{constructor(text,value){super('option');this.textContent=text;this.value=value;}};globalThis.requestAnimationFrame=fn=>setTimeout(fn,0);globalThis.confirm=()=>true;
  return {get:id=>document.getElementById(id),nav:view=>document.querySelector(`[data-view="${view}"]`),downloads};
}
const settle=async (condition)=>{for(let i=0;i<100;i++){if(condition())return;await new Promise(r=>setTimeout(r,5));}throw Error('Controller did not settle: '+document.getElementById('notice').textContent);};
test('controller: empty views, demo, filters, report download, reset and reimport',async()=>{
  const {get,nav,downloads}=installDOM(); await import('../src/app.mjs');
  assert.equal(get('overview').hidden,false);
  await nav('anomalies').click();assert.equal(get('empty-results').hidden,false);
  await nav('reports').click();assert.equal(get('report-empty').hidden,false);
  await nav('demo').click();assert.equal(get('demo-view').hidden,false);
  await nav('overview').click();await get('demo').click();await settle(()=>!get('results').hidden);
  assert.equal(get('metric-total').textContent,'13');assert.equal(get('metric-flagged').textContent,'8');assert.equal(get('metric-clean').textContent,'5');assert.equal(get('metric-occurrences').textContent,'10');
  assert.equal(get('result-summary').hidden,false);assert.equal(nav('overview').attrs['aria-current'],'page');
  get('chart').clientWidth=320; await get('range').fire('change'); assert.match(get('chart').children[0].attrs.viewBox,/^0 0 320 /);
  assert.ok(get('chart').children[0].children.filter(e=>e.tagName==='text').length<=8);
  await nav('anomalies').click();assert.equal(get('result-summary').hidden,true);assert.equal(get('result-title').textContent,'Anomalias');
  get('filter-severity').value='critical';await get('filter-severity').fire('change');assert.match(get('filter-count').textContent,/^1 de 10/);
  const evidence=get('occ-body').children[0].children.at(-1).children[0];await evidence.click();assert.match(get('detail').textContent,/Linha 14/);
  await nav('reports').click();assert.equal(get('report-content').hidden,false);assert.match(get('report-stats').textContent,/13 registros/);
  get('csv-scope').value='filtered';await get('export-csv').click();assert.equal(downloads[0].name,'dataguard-ocorrencias.csv');assert.match(new TextDecoder().decode(await downloads[0].bytes),/INVALID/);
  await get('export-html').click();assert.match(new TextDecoder().decode(await downloads[1].bytes),/Demonstração/);
  await get('original').click();assert.match(new TextDecoder().decode(await downloads[2].bytes),/^data;hora;peso/);
  await get('reset').click();assert.equal(get('overview').hidden,false);assert.equal(get('occ-body').children.length,0);assert.equal(get('preview').children.length,0);assert.equal(get('chart').children.length,0);await nav('reports').click();assert.equal(get('report-content').hidden,true);
  await nav('new').click();assert.equal(get('import').hidden,false);assert.equal(get('workflow').hidden,false);
  await get('file').fire('change',{target:{files:[new File(['data;hora;valor\n02/12/2026;08:00:00;0,25\n02/12/2026;08:01:00;0,50\n'],'registros.csv')]}});await settle(()=>!get('mapping').hidden);
  assert.match(get('preview-info').textContent,/2 registros/);
  await get('map-next').click();assert.equal(get('rules').hidden,false);
  await get('run').click();await settle(()=>!get('results').hidden);assert.equal(get('metric-total').textContent,'2');
});

test('QA05: decimal suggestion uses selected value column and later fractional rows',async()=>{
  const {get,nav}=installDOM();await import('../src/app.mjs?qa05');
  await nav('new').click();
  await get('file').fire('change',{target:{files:[new File(['data;hora;valor\n2026-12-02;08:00;0\n2026-12-02;08:01;0.5'],'decimal.csv')]}});
  await settle(()=>!get('mapping').hidden);
  assert.equal(get('decimal').value,'.');
  await get('map-next').click();await get('run').click();await settle(()=>!get('results').hidden);
  assert.equal(get('metric-flagged').textContent,'0');
});

test('QA06: rule edits cancel an audit scheduled but not yet executed',async()=>{
  const {get,nav}=installDOM();await import('../src/app.mjs?qa06');
  await nav('new').click();
  await get('file').fire('change',{target:{files:[new File(['data;hora;valor\n2026-12-02;08:00;2'],'race.csv')]}});
  await settle(()=>!get('mapping').hidden);await get('map-next').click();
  let resume;globalThis.requestAnimationFrame=fn=>{resume=fn;};
  const pending=get('run').click();assert.equal(typeof resume,'function');
  get('enable-max').checked=true;get('value-max').value='1';await get('rules').fire('input');
  resume();await pending;
  assert.equal(get('results').hidden,true);
  assert.equal(get('rules').hidden,false);
  assert.equal(get('run').disabled,false);
  await nav('reports').click();assert.equal(get('report-content').hidden,true);
});

test('adverse: drop imports bytes, invalid replacement preserves current audit and original',async()=>{
  const {get,nav,downloads}=installDOM();await import('../src/app.mjs?qa07');await nav('new').click();
  const bytes=new TextEncoder().encode('\uFEFFdata;hora;valor\r\n2026-12-02;08:00;0.5\r\n');
  await get('drop').fire('drop',{dataTransfer:{files:[new File([bytes],'drop.txt')]}});await settle(()=>!get('mapping').hidden);
  await get('map-next').click();await get('run').click();await settle(()=>!get('results').hidden);assert.equal(get('metric-total').textContent,'1');
  await get('file').fire('change',{target:{files:[new File([],'vazio.csv')]}});await settle(()=>get('notice').textContent.includes('vazio'));
  assert.equal(get('metric-total').textContent,'1');assert.equal(get('results').hidden,false);await nav('reports').click();await get('original').click();
  assert.deepEqual(new Uint8Array(await downloads[0].bytes),bytes);
});
