import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installFakeDom} from './fake-dom.mjs';
const {FakeNode}=installFakeDom();
let n=0;const ok=async f=>{await f();n++;};
/* 11-27-6b keyboard and screen-reader checks that can run without a browser. */
const css=readFileSync('moily-shell.css','utf8'),shell=readFileSync('moily-shell.mjs','utf8'),html=readFileSync('moily-shell.html','utf8'),ask=readFileSync('moily-ask.mjs','utf8');
const flat=css.replace(/\s+/g,' ');

// Focus ring on filled controls is drawn outside, in text colour (it used to match the green fill).
await ok(()=>{const i=flat.indexOf('.moily .moily-day:focus-visible,');assert.ok(i>0);const rule=flat.slice(i,flat.indexOf('}',i));
 for(const s of ['.moily .moily-day[aria-current]:focus-visible','.moily .moily-day[aria-pressed=true]:focus-visible','.moily .moily-button:not(.moily-button--secondary):focus-visible','outline:3px solid var(--moily-text)','outline-offset:2px'])assert.ok(rule.includes(s),s);});
// The selected tab gets it only below the PC layout (the PC sidebar is dark and keeps its white ring).
await ok(()=>assert.ok(flat.includes('@media(max-width:1199.98px){#shell-nav .moily-nav-item[aria-current=page]:focus-visible{outline:3px solid var(--moily-text);outline-offset:2px}}')));

// A route change moves focus to the page heading so screen readers announce the page.
await ok(()=>{assert.ok(html.includes('<h1 id="shell-title" class="moily-heading" tabindex="-1">'));assert.ok(flat.includes('#shell-title:focus{outline:none}'));});
await ok(()=>{assert.equal(shell.split("$('shell-title').focus({preventScroll:true})").length-1,2);assert.ok(!shell.includes("openScheduleForm(null,clubIntent);$('shell-main').focus("));});
// MY sub-screens name themselves in the page title.
await ok(()=>{assert.ok(shell.includes("function titleMy(){"));assert.ok(/titleMy\(\);\}\s*for\(const e of \['o/.test(shell)||shell.includes('titleMy();}'));});

// The in-app confirm puts focus back where it was, or on the page heading.
await ok(()=>{assert.ok(ask.includes('const opener=doc.activeElement;'));assert.ok(ask.includes("opener&&opener.isConnected&&opener!==doc.body?opener:doc.getElementById('shell-title')"));
 assert.ok(ask.includes('(field||no).focus();'));assert.ok(ask.includes("d.addEventListener('cancel'"));});

// No heading level is skipped on the inbox and MY home (h1 → h2).
const {renderInbox}=await import('../moily-inbox.mjs?v=11-29-1');
await ok(()=>{const host=new FakeNode('main');host.append(renderInbox({clubs:[],schedules:[]},{open:()=>{},openSettings:()=>{},prefs:{enabled:false},store:{getItem:()=>null,setItem:()=>{}},now:Date.now()}));
 assert.equal(host.all(x=>x.tagName==='H3').length,0);assert.equal(host.all(x=>x.tagName==='H2').length,2);});
await ok(()=>{const my=readFileSync('moily-my.mjs','utf8');for(const s of ["el('h2','my-menu-title'","el('h2','moily-card-title','나의 활동 한눈에')","el('h2','moily-card-title','나의 목표 달성률')"])assert.ok(my.includes(s),s);});

console.log(n+' a11y assertions passed');
process.exit(0);
