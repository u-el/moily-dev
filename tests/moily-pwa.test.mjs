import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {moilyRegisterServiceWorker,moilyNewerVersion}=await import('../moily-pwa.mjs');
let n=0;const ok=async f=>{await f();n++;};
const page=v=>({ok:true,text:async()=>'<script type="module" src="moily-shell.mjs?v='+v+'"></script>'});

// ---------- New version check ----------
await ok(async()=>assert.equal(await moilyNewerVersion('11-13-1',async()=>page('11-13-2')),'11-13-2'));
await ok(async()=>assert.equal(await moilyNewerVersion('11-13-1',async()=>page('11-13-1')),''));
await ok(async()=>assert.equal(await moilyNewerVersion('11-13-1',async()=>{throw new TypeError('offline');}),''));
await ok(async()=>assert.equal(await moilyNewerVersion('11-13-1',async()=>({ok:false,text:async()=>''})),''));
await ok(async()=>assert.equal(await moilyNewerVersion('11-13-1',async()=>({ok:true,text:async()=>'<html></html>'})),''));
await ok(async()=>assert.equal(await moilyNewerVersion('',async()=>page('x')),''));

// ---------- Service worker registration ----------
await ok(()=>{const calls=[];const nav={serviceWorker:{register:u=>{calls.push(u);return Promise.resolve({});}}};
 moilyRegisterServiceWorker(nav,{protocol:'https:',hostname:'u-el.github.io'});assert.deepEqual(calls,['./sw.js']);});
await ok(()=>{const calls=[];const nav={serviceWorker:{register:u=>{calls.push(u);return Promise.resolve({});}}};
 assert.equal(moilyRegisterServiceWorker(nav,{protocol:'http:',hostname:'example.com'}),null);assert.equal(calls.length,0);});
await ok(()=>assert.equal(moilyRegisterServiceWorker({},{protocol:'https:',hostname:'x'}),null));

// ---------- Manifest and page wiring ----------
const manifest=JSON.parse(readFileSync('moily.webmanifest','utf8'));
await ok(()=>assert.equal(manifest.name,'moily.'));
await ok(()=>assert.ok(manifest.start_url.startsWith('./moily-shell.html')));
await ok(()=>assert.ok(manifest.icons.some(i=>i.sizes==='512x512'&&i.purpose==='maskable')&&manifest.icons.some(i=>i.sizes==='192x192')));
for(const f of ['moily-shell.html','moily-login.html','moily-share.html'])await ok(()=>{const h=readFileSync(f,'utf8');
 assert.ok(h.includes('rel="manifest" href="moily.webmanifest"')&&h.includes('moily-pwa.mjs?v=')&&h.includes('apple-touch-icon'),f);});
const sw=readFileSync('sw.js','utf8');
for(const f of ['moily-shell.html','moily-login.html','moily-design.css','moily.webmanifest',...manifest.icons.filter(i=>i.purpose==='any').map(i=>i.src)])
 await ok(()=>assert.ok(sw.includes("'./"+f+"'"),'sw precaches '+f));

console.log(n+' pwa assertions passed');
process.exit(0);
