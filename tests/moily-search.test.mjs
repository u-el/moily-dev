import assert from 'node:assert/strict';
import {installFakeDom,tick} from './fake-dom.mjs';
const {FakeNode}=installFakeDom();
const {moilySearch,moilySearchNormalize,renderSearch}=await import('../moily-search.mjs');
let n=0;const ok=async f=>{await f();n++;};

const data={
 clubs:[{id:'c1',name:'오르내림',status:'active',description:'등산 동호회'},{id:'c2',name:'개인 일정',status:'active'},{id:'c3',name:'옛 모임',status:'archived'},{id:'c4',name:'버린 모임',status:'trashed'}],
 activityTypes:[{id:'t1',clubId:'c1',name:'산행'},{id:'t2',clubId:'c2',name:'등산'}],
 schedules:[
  {id:'s1',clubId:'c1',activityTypeId:'t1',title:'북한산 정기 산행',startDate:'2026-12-20',status:'planned',location:'우이동',customValues:{meetingPlace:'우이역'}},
  {id:'s2',clubId:'c2',activityTypeId:'t2',title:'관악산',startDate:'2026-11-02',status:'completed',memo:'북한산보다 쉬움'},
  {id:'s3',clubId:'c1',activityTypeId:'t1',title:'북한산 야간',startDate:'2026-12-05',status:'planned'},
  {id:'s4',clubId:'c1',title:'북한산 지운 일정',startDate:'2026-12-06',deletedAt:{seconds:1}},
  {id:'s5',clubId:'c4',title:'북한산 버린 모임 일정',startDate:'2026-12-07'},
  {id:'s6',clubId:'c3',title:'보관 모임 북한산',startDate:'2025-05-01',status:'completed'}],
 activities:[{id:'a1',clubId:'c2',activityTypeId:'t2',scheduleId:'s2',review:'정상에서 일몰',customValues:{completedDate:'2026-11-02'}},
  {id:'a2',clubId:'c1',activityTypeId:'t1',review:'북한산 둘레길',customValues:{completedDate:'2026-10-01'}},
  {id:'a3',clubId:'c1',activityTypeId:'t1',review:'북한산 삭제됨',deletedAt:{seconds:1}}],
 goals:[{id:'g1',title:'백대명산',clubId:null,achievedAt:{seconds:1}},{id:'g2',title:'북한산 10회',clubId:'c1'}]
};
const today='2026-12-01';
const kinds=r=>Object.fromEntries(r.groups.map(g=>[g.kind,g.items.map(i=>i.id)]));

// ---------- Matching ----------
await ok(()=>assert.equal(moilySearchNormalize('  북한산   정기 '),'북한산 정기'));
await ok(()=>assert.equal(moilySearch(data,'   ',{today}).total,0));
await ok(()=>assert.deepEqual(kinds(moilySearch(data,'북한산',{today})),{schedule:['s3','s1','s2','s6'],activity:['a2'],goal:['g2']}));
// Upcoming first (soonest first), then past (latest first); trash and trashed clubs' records are not searched.
await ok(()=>{const ids=kinds(moilySearch(data,'북한산',{today})).schedule;assert.ok(!ids.includes('s4')&&!ids.includes('s5'));});
await ok(()=>assert.deepEqual(kinds(moilySearch(data,'정기 북한산',{today})),{schedule:['s1']})); // every word, any order
await ok(()=>assert.deepEqual(kinds(moilySearch(data,'북한산정기',{today})),{schedule:['s1']})); // spaces inside words ignored
await ok(()=>assert.deepEqual(kinds(moilySearch(data,'우이역',{today})),{schedule:['s1']})); // meeting place
await ok(()=>assert.deepEqual(kinds(moilySearch(data,'일몰',{today})),{activity:['a1']}));
await ok(()=>{const r=moilySearch(data,'일몰',{today});assert.equal(r.groups[0].items[0].title,'관악산');assert.equal(r.groups[0].items[0].sub,'2026.11.02 · 개인 일정 · 등산');});
await ok(()=>assert.deepEqual(kinds(moilySearch(data,'등산',{today})),{schedule:['s2'],activity:['a1'],club:['c1']})); // type name, club description
await ok(()=>{const r=moilySearch(data,'모임',{today});assert.deepEqual(kinds(r).club,['c3']);assert.equal(r.groups.find(g=>g.kind==='club').items[0].badge,'보관함');});
await ok(()=>{const g=moilySearch(data,'백대명산',{today}).groups[0];assert.equal(g.items[0].sub,'전체 동호회');assert.equal(g.items[0].badge,'달성');});
await ok(()=>{const many={...data,schedules:Array.from({length:70},(_,i)=>({id:'m'+i,clubId:'c1',title:'반복 산행',startDate:'2027-01-01'}))};const g=moilySearch(many,'반복',{today,max:50}).groups[0];assert.equal(g.count,70);assert.equal(g.items.length,50);});

// ---------- Screen ----------
const opened=[];const state={};
const view=renderSearch(data,state,(kind,id)=>opened.push([kind,id]));
const host=new FakeNode('main');host.append(view);
const input=host.find(x=>x.tagName==='INPUT');
const type=async q=>{input.value=q;input.oninput();await new Promise(r=>setTimeout(r,150));};
await ok(()=>assert.ok(host.textContent.includes('제목, 장소, 메모')));
await ok(async()=>{await type('북한산');assert.ok(host.textContent.includes('일정 4'));assert.ok(host.textContent.includes('활동 기록 1'));});
await ok(async()=>{const b=host.find(x=>x.tagName==='BUTTON'&&x.textContent.startsWith('북한산 야간'));await b.click();assert.deepEqual(opened.at(-1),['schedule','s3']);});
await ok(async()=>{await type('없는말');assert.ok(host.textContent.includes('맞는 결과가 없어요'));});
await ok(()=>{assert.equal(state.query,'없는말');}); // the query survives leaving and coming back
// "더 보기" past the first five
await ok(async()=>{view.update({...data,schedules:Array.from({length:8},(_,i)=>({id:'x'+i,clubId:'c1',title:'반복 '+i,startDate:'2027-01-0'+(i+1)}))});await type('반복');
 assert.equal(host.all(x=>x.tagName==='BUTTON'&&x.className==='search-item').length,5);
 await host.find(x=>x.tagName==='BUTTON'&&x.textContent.startsWith('더 보기')).click();assert.equal(host.all(x=>x.tagName==='BUTTON'&&x.className==='search-item').length,8);});
await ok(()=>{view.update({clubs:[],schedules:null});assert.ok(host.textContent.includes('불러오는 중'));});

console.log(n+' search assertions passed');
process.exit(0);
