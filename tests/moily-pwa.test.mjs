import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {moilyRegisterServiceWorker,moilyNewerVersion,moilyInstallState,moilyPromptInstall}=await import('../moily-pwa.mjs');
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

// ---------- Install (11-13-2) ----------
const iphone='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const iphoneChrome=iphone.replace('Version/18.0','CriOS/131.0');
const ipad='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const android='Mozilla/5.0 (Linux; Android 15; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const pc='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
await ok(()=>assert.deepEqual(moilyInstallState({ua:iphone}),{installed:false,canPrompt:false,platform:'ios',iosSafari:true}));
await ok(()=>assert.equal(moilyInstallState({ua:iphoneChrome}).iosSafari,false));
await ok(()=>assert.equal(moilyInstallState({ua:ipad,maxTouchPoints:5}).platform,'ios')); // iPadOS reports a Mac
await ok(()=>assert.equal(moilyInstallState({ua:ipad,maxTouchPoints:0}).platform,'desktop'));
await ok(()=>assert.deepEqual(moilyInstallState({ua:android,canPrompt:true}),{installed:false,canPrompt:true,platform:'android',iosSafari:false}));
await ok(()=>assert.equal(moilyInstallState({ua:pc}).platform,'desktop'));
await ok(()=>{const s=moilyInstallState({ua:android,standalone:true,canPrompt:true});assert.equal(s.installed,true);assert.equal(s.canPrompt,false);});
await ok(()=>assert.equal(moilyInstallState({ua:pc,installedNow:true}).installed,true));
await ok(async()=>assert.equal(await moilyPromptInstall(),'unavailable')); // no beforeinstallprompt seen

// ---------- Manifest and page wiring ----------
const manifest=JSON.parse(readFileSync('moily.webmanifest','utf8'));
await ok(()=>assert.equal(manifest.name,'moily.'));
await ok(()=>assert.ok(manifest.start_url.startsWith('./moily-shell.html')));
await ok(()=>assert.ok(manifest.icons.some(i=>i.sizes==='512x512'&&i.purpose==='maskable')&&manifest.icons.some(i=>i.sizes==='192x192')));
for(const f of ['moily-shell.html','moily-login.html','moily-share.html'])await ok(()=>{const h=readFileSync(f,'utf8');
 assert.ok(h.includes('rel="manifest" href="moily.webmanifest"')&&h.includes('moily-pwa.mjs?v=')&&h.includes('apple-touch-icon'),f);});
const sw=readFileSync('sw.js','utf8');
for(const f of ['moily-shell.html','moily-login.html','moily-design.css?v=','moily.webmanifest',...manifest.icons.filter(i=>i.purpose==='any').map(i=>i.src)])
 await ok(()=>assert.ok(sw.includes("'./"+f),'sw precaches '+f));
// The design CSS precached by the worker is the version the pages link.
await ok(()=>{const v=sw.match(/moily-design\.css\?v=([\w-]+)/)[1];for(const f of ['moily-shell.html','moily-login.html','moily-share.html'])assert.ok(readFileSync(f,'utf8').includes('moily-design.css?v='+v),f);});
// Brand colours (user, 2026-11-30).
await ok(()=>{assert.equal(manifest.theme_color,'#F2F6F2');assert.equal(manifest.background_color,'#F2F6F2');assert.equal(manifest.description,'우리의 모든 모임, 모일리.');assert.ok(readFileSync('moily-design.css','utf8').includes('--moily-brand:#32866C'));});

// ---------- Phone layout (user report 2026-11-30: right-side gap and a green frame on iPhone) ----------
{
 const css=readFileSync('moily-shell.css','utf8');
 // The full-width rule must not sit only inside the tablet/desktop media queries.
 const outside=css.replace(/@media[^{]*\{(?:[^{}]*\{[^}]*\})*[^{}]*\}/g,'');
 await ok(()=>assert.ok(outside.includes('#shell-main .moily-stack,#shell-main .moily-field{width:100%;max-width:100%}')));
 await ok(()=>assert.ok(outside.includes('#shell-main:focus,#shell-main:focus-visible{outline:none}')));
}
console.log(n+' pwa assertions passed');
process.exit(0);
