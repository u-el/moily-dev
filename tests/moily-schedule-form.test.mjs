import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
let n=0;const ok=async f=>{await f();n++;};
const sh=readFileSync('moily-shell.mjs','utf8'),css=readFileSync('moily-shell.css','utf8'),html=readFileSync('moily-shell.html','utf8');

// ---------- 11-21-1 step frame ----------
await ok(()=>{assert.ok(!sh.includes("'빠른 등록'"));assert.ok(!sh.includes('setMode('));assert.ok(!sh.includes('schedule-mode-switch'));});
await ok(()=>{assert.ok(sh.includes("['기본정보','상세설정','확인'].map("));assert.ok(sh.includes("panes[0].append(toolsPanel,basic);if(!edit)panes[0].append(repeatPanel);panes[1].append(...sections);"));});
await ok(()=>{assert.ok(sh.includes("if(!edit&&step<3){goStep(step+1);return;}"));assert.ok(sh.includes("save.hidden=!edit&&step!==3"));assert.ok(sh.includes("if(!edit)save.textContent='등록하기'"));});
await ok(()=>{assert.ok(sh.includes("!el.disabled&&!el.checkValidity()"));assert.ok(sh.includes("const p=panes.findIndex(x=>x.contains(e.target));if(p>=0&&p+1!==step)goStep(p+1,true);"));});
await ok(()=>{assert.ok(css.includes('/* 11-21-1 schedule form steps */'));assert.ok(css.includes('.moily .sched-pane[hidden]{display:none!important}'));assert.ok(html.includes('moily-shell.mjs?v=11-21-1'));});
console.log(n+' schedule form tests passed');
