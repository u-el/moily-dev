import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installFakeDom} from './fake-dom.mjs';
/* 11-18-7 기록 → 통계 tab. */
installFakeDom();globalThis.window??={scrollTo(){}};
const {statYears,activityStats,percents,renderStatsTab}=await import('../moily-stats.mjs?v=11-18-7');
let n=0;const ok=async f=>{await f();n++;};
const today='2026-12-01';
const rows=[
 ...Array.from({length:6},(_,i)=>({date:'2026-0'+(i+1)+'-10',type:'등산',distance:10,duration:240})),
 {date:'2026-12-01',type:'등산',distance:5.25},{date:'2026-12-01',type:'러닝',distance:7},
 {date:'2026-03-02',type:'러닝'},{date:'2026-03-03',type:'테니스'},{date:'2026-04-04',type:'자전거'},{date:'2026-05-05',type:'골프'},{date:'2026-05-06',type:'여행'},
 {date:'2025-07-07',type:'등산'},{date:'2023-01-01',type:'러닝'},{date:'1999-01-01',type:'x'},{date:'2030-01-01',type:'x'}];

await ok(()=>assert.deepEqual(statYears(rows,today),[2026,2025,2023]));
await ok(()=>assert.deepEqual(statYears([],today),[2026]));
const s=activityStats(rows,2026,today);
await ok(()=>{assert.equal(s.total,13);assert.deepEqual(s.types.map(t=>[t.name,t.count]),[['등산',7],['러닝',2],['골프',1],['여행',1],['기타',2]]);assert.equal(s.types[4].other,true);});
await ok(()=>{assert.equal(s.months.length,12);assert.deepEqual(s.months.map(m=>m.count),[1,1,3,2,3,1,0,0,0,0,0,2]);assert.deepEqual(s.months.filter(m=>m.current).map(m=>m.month),[12]);});
await ok(()=>{assert.equal(s.distance,72.3);assert.equal(s.duration,1440);});
// a past year shows all 12 months, none highlighted; this year stops at this month
await ok(()=>{const p=activityStats(rows,2025,today);assert.equal(p.months.length,12);assert.equal(p.months.some(m=>m.current),false);assert.equal(activityStats(rows,2026,'2026-03-15').months.length,3);});
await ok(()=>{assert.deepEqual(percents([7,2,1,1,2]),[54,15,8,8,15]);assert.equal(percents([1,1,1]).reduce((a,b)=>a+b),100);assert.deepEqual(percents([0,0]),[0,0]);});

const state={};const host=document.createElement('main');const draw=()=>host.replaceChildren(renderStatsTab(rows,state,draw,today));draw();
const cls=c=>host.all(x=>String(x.className?.baseVal??x.className??'').split(' ').includes(c)||String(x.getAttribute?.('class')||'').split(' ').includes(c));
await ok(()=>{assert.ok(host.textContent.includes('총 활동13회'));assert.ok(host.textContent.includes('이동 거리 72.3km · 활동 시간 24시간'));});
await ok(()=>{const rowsL=cls('stats-legend-row').map(r=>r.textContent);assert.deepEqual(rowsL,['등산7회54%','러닝2회15%','골프1회8%','여행1회8%','기타2회15%']);});
await ok(()=>{const slices=cls('stats-donut-slice');assert.equal(slices.length,5);assert.deepEqual(slices.map(x=>x.getAttribute('data-slice')),['1','2','3','4','5']);const d=host.find(x=>x.getAttribute?.('role')==='img'&&String(x.getAttribute('aria-label')).includes('종류별'));assert.ok(d.getAttribute('aria-label').includes('등산 7회 54%'));});
await ok(()=>{const b=cls('stats-bubble');assert.equal(b.length,1);assert.equal(b[0].textContent,'2회');const chart=cls('stats-chart')[0];assert.ok(chart.getAttribute('style').includes('repeat(12,'));assert.ok(chart.getAttribute('aria-label').startsWith('2026년 월별 활동: 1월 1회'));});
await ok(async()=>{const sel=host.find(x=>x.tagName==='SELECT');assert.deepEqual(sel.children.map(o=>o.textContent),['2026년','2025년','2023년']);sel.value='2025';await sel.fire('change');assert.equal(state.statYear,2025);assert.ok(host.textContent.includes('총 활동1회'));assert.equal(cls('stats-bubble').length,0);assert.deepEqual(cls('stats-legend-row').map(r=>r.textContent),['등산1회100%']);});
await ok(()=>{state.statYear=2024;draw();assert.equal(host.find(x=>x.tagName==='SELECT').value,'2026');});
await ok(()=>{const h=document.createElement('main');h.append(renderStatsTab([],{},()=>{},today));assert.ok(h.textContent.includes('2026년에는 기록한 활동이 없어요.'));assert.ok(h.textContent.includes('기록이 쌓이면'));});
// wiring
await ok(()=>{const a=readFileSync('moily-activity.mjs','utf8');assert.ok(a.replace(/\?v=[\w-]+/g,'?v=@').includes("import {renderStatsTab} from './moily-stats.mjs?v=@';"));assert.ok(a.includes("if(tab==='stats'){root.append(renderStatsTab("));assert.ok(!a.includes('monthlyChart'));const css=readFileSync('moily-shell.css','utf8');assert.ok(css.includes('/* 11-18-7 통계 tab */'));assert.ok(css.includes('.moily[data-theme="dark"]{--stat-1:'));});
console.log(n+' stats assertions passed');
process.exit(0);
