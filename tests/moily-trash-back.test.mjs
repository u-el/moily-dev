import assert from 'node:assert/strict';
import {installFakeDom} from './fake-dom.mjs';
/* 11-11-5a: trash lists opened from My → 휴지통 offer "‹ 휴지통" back to the hub; opened from their own tab they keep their usual back button. */
const {FakeNode}=installFakeDom();
const {renderActivity}=await import('../moily-activity.mjs?v=11-29-8');
const {renderClubs}=await import('../moily-clubs.mjs?v=11-29-8');
let n=0;const ok=async f=>{await f();n++;};
const data={clubs:[{id:'c1',name:'오르내림',status:'active'},{id:'c2',name:'옛 모임',status:'trashed'}],activityTypes:[],activities:[],schedules:[],goals:[]};
const mount=render=>{const host=new FakeNode('main');const draw=()=>host.replaceChildren(render(draw));draw();return {host,btn:t=>host.byText('button',t)};};

// ---------- Activity trash ----------
await ok(async()=>{let back=0,refresh=0;const state={trash:true,trashBack:()=>{back++;}};const v=mount(()=>renderActivity(data,state,()=>{refresh++;},{}));
 assert.ok(v.btn('‹ 휴지통'));assert.equal(v.btn('‹ 활동 기록'),null);
 await v.btn('‹ 휴지통').click();assert.equal(back,1);assert.equal(refresh,0);assert.equal(state.trash,false);assert.equal(state.trashBack,null);});
await ok(async()=>{let refresh=0;const state={trash:true};const v=mount(()=>renderActivity(data,state,()=>{refresh++;},{}));
 assert.equal(v.btn('‹ 휴지통'),null);await v.btn('‹ 활동 기록').click();assert.equal(refresh,1);assert.equal(state.trash,false);});
await ok(async()=>{let back=0;const state={trash:true,busy:true,trashBack:()=>{back++;}};const v=mount(()=>renderActivity(data,state,()=>{},{}));
 await v.btn('‹ 휴지통').click();assert.equal(back,0);assert.equal(state.trash,true);});

// ---------- Club lists opened from My ----------
const clubs=state=>mount(draw=>renderClubs(data,{},state,draw,null,null,null,null,null,null));
await ok(async()=>{let back=0;const state={filter:'trashed',myBack:{filter:'trashed',label:'‹ 휴지통',go:()=>{back++;}}};const v=clubs(state);
 assert.ok(v.host.text.includes('옛 모임'));await v.btn('‹ 휴지통').click();assert.equal(back,1);assert.equal(state.myBack,null);});
await ok(()=>{const v=clubs({filter:'trashed'});assert.equal(v.btn('‹ 휴지통'),null);});
// 보관함/즐겨찾기 chips on My home: back to My while that filter is shown, gone after switching filters.
for(const filter of ['archived','favorite'])await ok(async()=>{let back=0;const state={filter,myBack:{filter,label:'‹ MY',go:()=>{back++;}}};const v=clubs(state);
 await v.btn('‹ MY').click();assert.equal(back,1);assert.equal(state.myBack,null);});
await ok(async()=>{const state={filter:'archived',myBack:{filter:'archived',label:'‹ MY',go:()=>{}}};const v=clubs(state);
 await v.btn('나의 모임').click();assert.equal(state.filter,'all');assert.equal(v.btn('‹ MY'),null);});

// ---------- 11-14-1: club detail adds a schedule for that club; home with no clubs points to club creation ----------
{
 const detail=mount(draw=>renderClubs(data,{},{selectedId:'c1',detailTab:'schedules'},draw,null,null,null,null,null,null));
 const a=detail.host.find(x=>x.tagName==='A'&&x.dataset?.intent==='schedule');
 await ok(()=>{assert.ok(a);assert.equal(a.href,'#calendar');assert.equal(a.dataset.intent,'schedule');assert.equal(a.dataset.club,'c1');});
 await ok(()=>assert.ok(!detail.host.textContent.includes('준비 중')));
 const trashedDetail=mount(draw=>renderClubs(data,{},{selectedId:'c2',detailTab:'home'},draw,null,null,null,null,null,null));
 await ok(()=>assert.equal(trashedDetail.host.find(x=>x.tagName==='A'&&x.dataset?.intent==='schedule'),null)); // trashed club: no add
 const {renderHome}=await import('../moily-home.mjs?v=11-29-15');
 const home=new FakeNode('main');home.append(renderHome({...data,clubs:[],schedules:[]},{},null,{},null));
 await ok(()=>{const add=home.find(x=>x.tagName==='A'&&x.textContent==='모임 추가'&&x.dataset.intent==='club');assert.ok(add);assert.ok(!home.textContent.includes('다음 개발 단계'));});
}

console.log(n+' trash-back assertions passed');
process.exit(0);
