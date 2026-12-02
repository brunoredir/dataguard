import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync,readFileSync,rmSync,writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
test('standalone has embedded CSS and JS, valid hashes, no module or stylesheet references',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'dataguard-'));
 try{const file=join(tmp,'app.html');execFileSync(process.execPath,['scripts/standalone.mjs',file]);const html=readFileSync(file,'utf8');
 assert.doesNotMatch(html,/<script[^>]+src=/i);assert.doesNotMatch(html,/<link[^>]+rel="stylesheet"/i);
 for(const tag of ['script','style']){const content=html.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))[1];const hash=createHash('sha256').update(content).digest('base64');assert.ok(html.includes(`sha256-${hash}`));if(tag==='script'){const js=join(tmp,'app.js');writeFileSync(js,content);execFileSync(process.execPath,['--check',js]);}}
 }finally{rmSync(tmp,{recursive:true,force:true});}
});
