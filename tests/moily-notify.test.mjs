import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {moilyDueReminders,moilyScheduleStart,moilyReminderKey,moilyNotifyPrefs,moilySaveNotifyPrefs,moilyNotifySupport,moilyStartReminders} from '../moily-notify.mjs';
let n=0;const ok=async f=>{await f();n++;};
const at=(d,t)=>new Date(d+'T'+t+':00').getTime();
const clubs=[{id:'c1',name:'오르내림',status:'active'},{id:'c2',name:'옛 모임',status:'archived'}];
const s=(id,startDate,startTime,extra={})=>({id,clubId:'c1',title:id,status:'planned',startDate,customValues:startTime?{startTime}:{},...extra});
const data={clubs,schedules:[
 s('timed','2026-12-02','08:00',{location:'북한산'}),
 s('allday','2026-12-02',''),
 s('later','2026-12-05','10:00'),
 s('done','2026-12-02','08:00',{status:'completed'}),
 s('trashed','2026-12-02','08:00',{deletedAt:{seconds:1}}),
 s('archived','2026-12-02','08:00',{clubId:'c2'}),
 s('past','2026-12-01','06:00')]};

// ---------- Start time ----------
await ok(()=>assert.equal(moilyScheduleStart(data.schedules[0]),at('2026-12-02','08:00')));
await ok(()=>assert.equal(moilyScheduleStart(data.schedules[1]),at('2026-12-02','09:00'))); // no time → 09:00
await ok(()=>assert.equal(moilyScheduleStart({startDate:'bad'}),null));

// ---------- Due reminders ----------
const now=at('2026-12-01','12:00');
await ok(()=>assert.deepEqual(moilyDueReminders(data,{now,lead:1440}).map(r=>r.id),['timed','allday'])); // within a day, planned, live club
await ok(()=>assert.deepEqual(moilyDueReminders(data,{now,lead:60}).map(r=>r.id),[]));
await ok(()=>assert.deepEqual(moilyDueReminders(data,{now:at('2026-12-02','07:30'),lead:60}).map(r=>r.id),['timed']));
await ok(()=>{const r=moilyDueReminders(data,{now,lead:1440})[0];assert.equal(r.body,'내일 08:00 · 오르내림 · 북한산');});
await ok(()=>assert.ok(moilyDueReminders(data,{now:at('2026-12-02','06:00'),lead:1440})[1].body.startsWith('오늘 · ')));
// Shown once per schedule and start time; a changed time is a new reminder.
await ok(()=>{const sent=new Set([moilyReminderKey(data.schedules[0],1440)]);assert.deepEqual(moilyDueReminders(data,{now,lead:1440,sent}).map(r=>r.id),['allday']);});
await ok(()=>assert.notEqual(moilyReminderKey(s('x','2026-12-02','08:00'),1440),moilyReminderKey(s('x','2026-12-02','09:00'),1440)));

// ---------- Device settings ----------
const mem=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),m};};
await ok(()=>assert.deepEqual(moilyNotifyPrefs(mem()),{enabled:false,lead:1440}));
await ok(()=>{const st=mem();moilySaveNotifyPrefs({enabled:true,lead:60},st);assert.deepEqual(moilyNotifyPrefs(st),{enabled:true,lead:60});});
await ok(()=>{const st=mem();st.setItem('moily.notify.v1','{"enabled":true,"lead":7}');assert.equal(moilyNotifyPrefs(st).lead,1440);}); // unknown lead → default
await ok(()=>{const st={getItem(){throw new Error('blocked');}};assert.deepEqual(moilyNotifyPrefs(st),{enabled:false,lead:1440});});

// ---------- Support ----------
const iphone='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
await ok(()=>assert.equal(moilyNotifySupport({navigator:{userAgent:iphone},matchMedia:()=>({matches:false})}).reason,'ios-browser'));
await ok(()=>assert.deepEqual(moilyNotifySupport({navigator:{userAgent:'x',serviceWorker:{}},Notification:{permission:'default'}}),{system:true,permission:'default',reason:''}));
await ok(()=>assert.equal(moilyNotifySupport({navigator:{userAgent:'x'}}).system,false));

// ---------- Engine: in-app when system notifications are not allowed, never twice ----------
{
 const st=mem();moilySaveNotifyPrefs({enabled:true,lead:1440},st);
 const shown=[],realNow=Date.now;Date.now=()=>now;
 const g={localStorage:st,navigator:{userAgent:'x'},document:{visibilityState:'visible',addEventListener(){},removeEventListener(){}}};
 const engine=moilyStartReminders({getData:()=>data,inApp:list=>shown.push(list.map(r=>r.id)),g});
 await new Promise(r=>setTimeout(r,0));
 await ok(()=>assert.deepEqual(shown,[['timed','allday']]));
 await ok(async()=>{await engine.check();assert.equal(shown.length,1);});
 await ok(async()=>{moilySaveNotifyPrefs({enabled:false,lead:1440},st);st.m.delete('moily.notified.v1');await engine.check();assert.equal(shown.length,1);}); // off → nothing
 engine.stop();Date.now=realNow;
}

// ---------- Wiring ----------
const sw=readFileSync('sw.js','utf8'),sync=readFileSync('sync.mjs','utf8'),shell=readFileSync('moily-shell.mjs','utf8');
await ok(()=>assert.ok(sw.includes("addEventListener('notificationclick'")));
await ok(()=>assert.ok(sync.includes("k.startsWith('moily.notified.')"))); // sign-out forgets which reminders were shown
await ok(()=>assert.match(shell,/notify:notifyApi/));

console.log(n+' notify assertions passed');
process.exit(0);
