import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installFakeDom} from './fake-dom.mjs';
installFakeDom();
const {moilyIcon,moilyActivityIcon,moilyActivityKind,moilyIconNames}=await import('../moily-icons.mjs?v=11-15-1');
const {tag}=await import('../moily-components.mjs?v=11-15-1');
let n=0;const ok=async f=>{await f();n++;};

// ---------- Icons ----------
await ok(()=>{for(const k of ['hike','run','bike','tennis','more','home','calendar','clubs','record','user','bell','search','bookmark'])assert.ok(moilyIconNames.includes(k),k);});
await ok(()=>{const s=moilyIcon('bell');assert.equal(s.getAttribute('viewBox'),'0 0 24 24');assert.equal(s.getAttribute('stroke'),'currentColor');assert.equal(s.getAttribute('aria-hidden'),'true');assert.ok(s.innerHTML.length>10);});
await ok(()=>{const s=moilyIcon('search',{label:'검색'});assert.equal(s.getAttribute('role'),'img');assert.equal(s.getAttribute('aria-label'),'검색');});
await ok(()=>assert.equal(moilyIcon('nope').innerHTML,''));
await ok(()=>{const a=moilyActivityIcon('run');assert.equal(a.className,'moily-activity-icon');assert.equal(a.dataset.kind,'run');assert.equal(moilyActivityIcon('bell').dataset.kind,'more');});
await ok(()=>assert.deepEqual(['hiking','산행','백패킹','running','러닝','cycling','라이딩','tennis','테니스','먹벙','other'].map(moilyActivityKind),['hike','hike','hike','run','run','bike','bike','tennis','tennis','more','more']));
await ok(()=>{const t=tag('예정');assert.equal(t.className,'moily-tag');assert.equal(t.textContent,'예정');});

// ---------- Concept B tokens ----------
const css=readFileSync('moily-design.css','utf8');
const layer=css.slice(css.indexOf('/* 11-15-1 concept B'));
await ok(()=>{for(const v of ['--moily-action:#1F5D3E','--moily-mint:#B2CFBA','--moily-mist:#E5ECEA','--moily-tag:#E5F1D2'])assert.ok(layer.includes(v),v);});
await ok(()=>{assert.ok(layer.includes('.moily .moily-button{border-radius:999px'));assert.ok(layer.includes('.moily .moily-tag{'));assert.ok(layer.includes('.moily .moily-activity-icon[data-kind=run]'));});
// Every page loads the same design CSS version (and the offline cache holds that one).
await ok(()=>{const v=readFileSync('sw.js','utf8').match(/moily-design\.css\?v=([\w-]+)/)[1];for(const f of ['moily-shell.html','moily-login.html','moily-share.html','moily-components.html','dev-calendar.html'])assert.ok(readFileSync(f,'utf8').includes('moily-design.css?v='+v),f);});

// ---------- 11-15-2 header and tabs ----------
const {navigationItem}=await import('../moily-components.mjs');
await ok(()=>{const it=navigationItem({label:'홈',href:'#home',active:true,icon:moilyIcon('home')});assert.equal(it.children[0].getAttribute('class'),'moily-icon');assert.equal(it.textContent,'홈');assert.equal(it.getAttribute('aria-current'),'page');});
await ok(()=>{const it=navigationItem({label:'MY',href:'#my'});assert.equal(it.children.length,1);});
const shellJs=readFileSync('moily-shell.mjs','utf8'),shellHtml=readFileSync('moily-shell.html','utf8');
await ok(()=>assert.ok(shellJs.includes("const routes={home:'홈',calendar:'캘린더',clubs:'동호회',activity:'기록',my:'MY'};")));
await ok(()=>{for(const [href,icon] of [['#search','search'],['#inbox','bell'],['#my','user']])assert.ok(shellHtml.includes('href="'+href+'" data-icon="'+icon+'"'),href);assert.ok(!shellHtml.includes('href="#bookmarks"'));});
await ok(()=>{const shellCss=readFileSync('moily-shell.css','utf8');const layer2=shellCss.slice(shellCss.indexOf('/* 11-15-2'));assert.ok(layer2.includes('#shell-nav .moily-nav-item[aria-current=page]{background:var(--moily-action,#1F5D3E);color:#fff}'));assert.ok(layer2.includes('.shell-tool-label{position:absolute'));});

console.log(n+' design assertions passed');
process.exit(0);
