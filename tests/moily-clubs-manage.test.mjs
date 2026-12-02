import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
let n=0;const ok=async f=>{await f();n++;};
const cl=readFileSync('moily-clubs.mjs','utf8'),css=readFileSync('moily-shell.css','utf8'),sync=readFileSync('sync.mjs','utf8'),icons=readFileSync('moily-icons.mjs','utf8'),sh=readFileSync('moily-shell.mjs','utf8');

// ---------- 11-22-1 모임 목록 버튼, 모임 등록 ----------
await ok(()=>{assert.ok(sync.includes("travel:{label:'여행',icon:'travel',color:'#3E8E9E',activities:['여행','맛집','캠핑']}"));assert.ok(icons.includes("if(/^(travel)$|여행/.test(v))return 'travel';"));assert.ok(icons.includes(" travel:'<rect"));});
await ok(()=>{assert.ok(cl.includes("import {moilyIcon,moilyActivityKind} from './moily-icons.mjs?v=11-22-1';"));assert.ok(sh.includes("./moily-clubs.mjs?v=11-22-1"));for(const f of ['moily-shell.mjs','moily-account.mjs','moily-entry.mjs','moily-login.mjs','moily-share-page.mjs'])assert.ok(readFileSync(f,'utf8').includes('sync.mjs?v=11-22-1'),f);});
await ok(()=>{assert.ok(cl.includes("head.append(el('h2','clubs-list-title','나의 모임 '+clubs.length+'개'))"));assert.ok(cl.includes("el('span','','새 모임 등록하기')"));assert.ok(!cl.includes("clubs-start-banner"));});
await ok(()=>{assert.ok(cl.includes("export const CLUB_COLORS=['#2F6B4F','#8FCB9B','#E9B949','#EFA49B','#9A83C7','#629FC7'];"));assert.ok(cl.includes("export const CLUB_INTRO_MAX=40;"));assert.ok(cl.includes("el('span','clubs-field-label','모임 이름 *')"));assert.ok(cl.includes("el('span','clubs-field-label','활동 유형 *')"));assert.ok(cl.includes("icon:tp.icon,activities:[...tp.activities]"));assert.ok(!cl.includes("'활동 유형 (쉼표로 구분)'"));});
await ok(()=>{assert.ok(css.includes('/* 11-22-1 모임 목록 버튼, 모임 등록 */'));assert.ok(css.includes('.moily .clubs-type-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))'));});
// ---------- behaviour: create screen draws and submits the template ----------
await ok(async()=>{const {moilyClubTemplates}={moilyClubTemplates:{hiking:{label:'등산',icon:'mountain',color:'#2F6B4F',activities:['산행','먹벙']},travel:{label:'여행',icon:'travel',color:'#3E8E9E',activities:['여행','맛집','캠핑']}}};
 const {installFakeDom}=await import('./fake-dom.mjs');installFakeDom();globalThis.crypto??=await import('node:crypto');
 const {renderClubs}=await import('../moily-clubs.mjs?v=test-1122');let sent=null;const state={creating:true};const redraw=()=>{};
 const root=renderClubs({clubs:[]},moilyClubTemplates,state,redraw,async d=>{sent=d;});
 const all=[];(function walk(x){all.push(x);for(const c of x.children||x.childNodes||[])walk(c);})(root);
 const tiles=all.filter(x=>x.className==='clubs-type-tile');assert.equal(tiles.length,2);
 tiles[1].onclick();assert.equal(state.draft.category,'travel');
 state.draft.name='여행 모임';const form=all.find(x=>x.tagName==='FORM'||x.className==='clubs-create');await form.onsubmit({preventDefault(){}});
 assert.deepEqual(sent.activities,['여행','맛집','캠핑']);assert.equal(sent.icon,'travel');assert.equal(sent.color,'#2F6B4F');});
console.log(n+' club manage tests passed');
