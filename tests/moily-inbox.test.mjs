import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installFakeDom} from './fake-dom.mjs';
const {FakeNode}=installFakeDom();
const {moilyUpcomingWeek,moilyLogReminders,moilyReminderLog,moilyUnseenReminders,moilyMarkRemindersSeen}=await import('../moily-notify.mjs?v=11-14-5');
const {renderInbox}=await import('../moily-inbox.mjs?v=11-29-8');
let n=0;const ok=async f=>{await f();n++;};
const mem=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),m};};
const now=new Date('2026-12-01T10:00:00').getTime();
const data={clubs:[{id:'c1',name:'오르내림',status:'active'},{id:'c2',name:'보관',status:'archived'}],
 schedules:[{id:'s1',clubId:'c1',title:'오늘 산행',startDate:'2026-12-01',status:'planned',customValues:{startTime:'18:00'},location:'북한산'},
  {id:'s2',clubId:'c1',title:'내일',startDate:'2026-12-02',status:'planned'},
  {id:'s3',clubId:'c1',title:'일주일 뒤',startDate:'2026-12-08',status:'planned'},
  {id:'s4',clubId:'c1',title:'8일 뒤',startDate:'2026-12-09',status:'planned'},
  {id:'s5',clubId:'c1',title:'어제',startDate:'2026-11-30',status:'planned'},
  {id:'s6',clubId:'c1',title:'완료',startDate:'2026-12-03',status:'completed'},
  {id:'s7',clubId:'c2',title:'보관 동호회',startDate:'2026-12-03',status:'planned'},
  {id:'s8',clubId:'c1',title:'지움',startDate:'2026-12-03',status:'planned',deletedAt:{seconds:1}}]};

// ---------- The week ahead ----------
await ok(()=>assert.deepEqual(moilyUpcomingWeek(data,{now}).map(s=>s.id),['s1','s2','s3']));
await ok(()=>{const [a,b,c]=moilyUpcomingWeek(data,{now});assert.equal(a.when,'오늘 18:00');assert.equal(a.sub,'오르내림 · 북한산');assert.equal(b.when,'내일');assert.equal(c.when,'7일 후');});

// ---------- Reminder log on the device ----------
const st=mem();
await ok(()=>assert.deepEqual(moilyReminderLog(st,now),[]));
moilyLogReminders([{key:'k1',id:'s1',title:'오늘 산행',body:'오늘 18:00 · 오르내림'}],now-3600000,st);
moilyLogReminders([{key:'k2',id:'gone',title:'지운 일정',body:'b'}],now-60000,st);
await ok(()=>assert.deepEqual(moilyReminderLog(st,now).map(r=>r.key),['k2','k1'])); // newest first
await ok(()=>assert.equal(moilyUnseenReminders(st,now),2));
await ok(()=>{moilyMarkRemindersSeen(st,now);assert.equal(moilyUnseenReminders(st,now),0);});
await ok(()=>assert.deepEqual(moilyReminderLog(st,now+15*86400000),[])); // kept 14 days
await ok(()=>{for(const k of st.m.keys())assert.ok(k.startsWith('moily.notified.'),k);}); // sign-out clears them
await ok(()=>{const big=mem();for(let i=0;i<60;i++)moilyLogReminders([{key:'x'+i,id:'s1',title:'t',body:''}],now-i,big);assert.equal(moilyReminderLog(big,now).length,50);});

// ---------- Page ----------
{
 const opened=[];let settings=0;
 const host=new FakeNode('main');
 host.append(renderInbox(data,{open:(k,id)=>opened.push([k,id]),openSettings:()=>settings++,prefs:{enabled:true},store:st,now}));
 const t=host.textContent;
 await ok(()=>{assert.ok(t.includes('다가오는 일정 · 7일 3'));assert.ok(t.includes('받은 일정 알림 · 이 기기'));assert.ok(t.includes('1시간 전')&&t.includes('1분 전'));assert.ok(t.includes('알림 설정 · 켜짐'));});
 await ok(async()=>{await host.find(x=>x.tagName==='BUTTON'&&x.textContent.startsWith('오늘 산행')&&x.textContent.includes('오늘 18:00')).click();assert.deepEqual(opened,[['schedule','s1']]);});
 await ok(()=>assert.equal(host.find(x=>x.tagName==='BUTTON'&&x.textContent.startsWith('지운 일정')).disabled,true)); // gone → not openable
 await ok(async()=>{await host.find(x=>x.tagName==='BUTTON'&&x.textContent.startsWith('알림 설정')).click();assert.equal(settings,1);});
 const off=new FakeNode('main');off.append(renderInbox({...data,schedules:[]},{open:()=>{},openSettings:()=>{},prefs:{enabled:false},store:mem(),now}));
 await ok(()=>{assert.ok(off.textContent.includes('앞으로 7일 동안 예정된 일정이 없어요'));assert.ok(off.textContent.includes('일정 알림이 꺼져 있어요'));assert.ok(off.textContent.includes('꺼짐'));});
}

// ---------- Wiring ----------
const shell=readFileSync('moily-shell.mjs','utf8');
await ok(()=>{assert.ok(shell.includes("inbox:'알림'"));assert.ok(shell.includes("from==='inbox'?'‹ 알림'"));assert.ok(shell.includes("addEventListener('moily-reminders'"));});
await ok(()=>assert.ok(readFileSync('moily-shell.html','utf8').includes('<a class="shell-tool" href="#inbox" data-icon="bell" aria-label="알림">')));
await ok(()=>assert.ok(readFileSync('moily-notify.mjs','utf8').includes("moilyLogReminders(due,now,store);")));

console.log(n+' inbox assertions passed');
process.exit(0);
