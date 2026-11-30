/* 11-13-5 schedule reminders without a server (decision A, 2026-11-30).
   While moily. is open (or comes back to the screen) it looks for planned schedules starting soon and shows a
   notification once per schedule and start time: a system notification when this device allowed it, otherwise a
   message inside the app. Nothing reminds while the app is closed; real push needs a server (pay-as-you-go plan).
   Settings live on this device only, because notification permission is per device. */

export const moilyNotifyLeads=Object.freeze([[1440,'하루 전'],[180,'3시간 전'],[60,'1시간 전']]);
export const moilyNotifyDefaults=Object.freeze({enabled:false,lead:1440});
const prefKey='moily.notify.v1',sentKey='moily.notified.v1';
/* Schedules without a start time are treated as starting at 09:00 that day. */
export const moilyAllDayHour=9;

const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
const validTime=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
export function moilyScheduleStart(s){
 if(!validDate(s?.startDate))return null;
 const t=validTime(s.customValues?.startTime)?s.customValues.startTime:String(moilyAllDayHour).padStart(2,'0')+':00';
 const d=new Date(s.startDate+'T'+t+':00');return Number.isFinite(d.getTime())?d.getTime():null;
}
/* Same schedule at a new time (or another lead) is a new reminder; the same one is never shown twice. */
export const moilyReminderKey=(s,lead)=>s.id+'@'+s.startDate+'T'+(validTime(s.customValues?.startTime)?s.customValues.startTime:'')+'/'+lead;

function whenText(startMs,now,allDay){
 const d=new Date(startMs),n=new Date(now);
 const day=d.toDateString()===n.toDateString()?'오늘':new Date(n.getFullYear(),n.getMonth(),n.getDate()+1).toDateString()===d.toDateString()?'내일':(d.getMonth()+1)+'월 '+d.getDate()+'일';
 return allDay?day:day+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
}

/* Pure: reminders due now. A schedule is due from (start − lead) until it starts; planned only, live club, not deleted. */
export function moilyDueReminders(data,{now=Date.now(),lead=1440,sent=new Set()}={}){
 const clubs=new Map((data.clubs||[]).filter(c=>c.status==='active'&&!c.deletedAt).map(c=>[c.id,c]));
 const out=[];
 for(const s of data.schedules||[]){
  if(s.deletedAt||s.status!=='planned'||!clubs.has(s.clubId))continue;
  const start=moilyScheduleStart(s);if(start===null||now>=start||now<start-lead*60000)continue;
  const key=moilyReminderKey(s,lead);if(sent.has(key))continue;
  const allDay=!validTime(s.customValues?.startTime),place=String(s.location||'').trim();
  out.push({key,id:s.id,start,title:String(s.title||'일정'),body:whenText(start,now,allDay)+' · '+clubs.get(s.clubId).name+(place?' · '+place:'')});
 }
 return out.sort((a,b)=>a.start-b.start);
}

/* ---------- Device storage ---------- */
export function moilyNotifyPrefs(store=globalThis.localStorage){
 try{const v=JSON.parse(store.getItem(prefKey)||'null');return {enabled:v?.enabled===true,lead:moilyNotifyLeads.some(([m])=>m===v?.lead)?v.lead:moilyNotifyDefaults.lead};}
 catch{return {...moilyNotifyDefaults};}
}
export function moilySaveNotifyPrefs(prefs,store=globalThis.localStorage){try{store.setItem(prefKey,JSON.stringify({enabled:!!prefs.enabled,lead:prefs.lead}));}catch{}}
function readSent(store,now){
 try{const v=JSON.parse(store.getItem(sentKey)||'{}');return Object.fromEntries(Object.entries(v).filter(([,t])=>now-t<3*86400000));}catch{return {};}
}

/* ---------- 11-14-5 inbox: what this device has shown, and the week ahead ---------- */
/* Keys start with "moily.notified." so sign-out clears them with the rest (sync.mjs moilyDeviceKeys). */
const logKey='moily.notified.log.v1',seenKey='moily.notified.seen.v1';
const keepMs=14*86400000;
export function moilyReminderLog(store=globalThis.localStorage,now=Date.now()){
 try{const v=JSON.parse(store.getItem(logKey)||'[]');return Array.isArray(v)?v.filter(x=>x&&typeof x.at==='number'&&now-x.at<keepMs&&typeof x.id==='string').sort((a,b)=>b.at-a.at):[];}catch{return [];}
}
export function moilyLogReminders(list,now=Date.now(),store=globalThis.localStorage){
 const log=moilyReminderLog(store,now);
 for(const r of list)log.unshift({key:r.key,id:r.id,title:String(r.title||'일정').slice(0,200),body:String(r.body||'').slice(0,300),at:now});
 try{store.setItem(logKey,JSON.stringify(log.slice(0,50)));}catch{}
}
/* How many shown reminders the person has not looked at in the inbox yet (for the header badge). */
export function moilyUnseenReminders(store=globalThis.localStorage,now=Date.now()){
 let seen=0;try{seen=Number(store.getItem(seenKey))||0;}catch{}
 return moilyReminderLog(store,now).filter(x=>x.at>seen).length;
}
export function moilyMarkRemindersSeen(store=globalThis.localStorage,now=Date.now()){try{store.setItem(seenKey,String(now));}catch{}}

/* Pure: planned schedules of live clubs starting from today through the next 7 days, soonest first. */
export function moilyUpcomingWeek(data,{now=Date.now(),days=7}={}){
 const clubs=new Map((data.clubs||[]).filter(c=>c.status==='active'&&!c.deletedAt).map(c=>[c.id,c]));
 const d=new Date(now),day=x=>[x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-');
 const today=day(d),until=day(new Date(d.getFullYear(),d.getMonth(),d.getDate()+days));
 return (data.schedules||[]).filter(s=>!s.deletedAt&&s.status==='planned'&&clubs.has(s.clubId)&&typeof s.startDate==='string'&&s.startDate>=today&&s.startDate<=until)
  .map(s=>{const diff=Math.round((new Date(s.startDate+'T00:00:00')-new Date(today+'T00:00:00'))/86400000);const t=s.customValues?.startTime||'';
   return {id:s.id,title:s.title||'일정',when:(diff===0?'오늘':diff===1?'내일':diff+'일 후')+(t?' '+t:''),sub:[clubs.get(s.clubId).name,s.location].filter(Boolean).join(' · '),sort:s.startDate+'T'+(t||'99:99')};})
  .sort((a,b)=>a.sort.localeCompare(b.sort));
}

/* Browser support for system notifications on this device. */
export function moilyNotifySupport(g=globalThis){
 const ua=g.navigator?.userAgent||'',ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&(g.navigator?.maxTouchPoints||0)>1);
 const standalone=!!(g.matchMedia?.('(display-mode: standalone)').matches||g.navigator?.standalone);
 if(!('Notification' in g)||!g.navigator?.serviceWorker)return {system:false,permission:'unsupported',reason:ios&&!standalone?'ios-browser':'unsupported'};
 return {system:true,permission:g.Notification.permission,reason:''};
}
export async function moilyAskNotifyPermission(g=globalThis){try{return await g.Notification.requestPermission();}catch{return 'denied';}}

/* Runs while the app is open: on start, when it comes back to the screen, and every minute. */
export function moilyStartReminders({getData,inApp,g=globalThis}){
 const store=g.localStorage;let timer=null;
 const check=async()=>{
  const prefs=moilyNotifyPrefs(store);if(!prefs.enabled)return;
  const data=getData();if(!Array.isArray(data?.schedules)||!Array.isArray(data?.clubs))return;
  const now=Date.now(),sent=readSent(store,now);
  const due=moilyDueReminders(data,{now,lead:prefs.lead,sent:new Set(Object.keys(sent))});if(!due.length)return;
  for(const r of due)sent[r.key]=now;
  try{store.setItem(sentKey,JSON.stringify(sent));}catch{}
  moilyLogReminders(due,now,store);
  try{g.dispatchEvent?.(new Event('moily-reminders'));}catch{}
  const support=moilyNotifySupport(g);
  if(support.system&&support.permission==='granted'){
   try{const reg=await g.navigator.serviceWorker.ready;
    for(const r of due)await reg.showNotification(r.title,{body:r.body,tag:r.key,icon:'moily-icon-192.png?v=symbol',badge:'moily-icon-32.png?v=symbol',data:{url:'./moily-shell.html#calendar'}});
    return;}catch{}
  }
  inApp(due);
 };
 const onVisible=()=>{if(g.document?.visibilityState==='visible')check();};
 g.document?.addEventListener('visibilitychange',onVisible);
 timer=setInterval(check,60000);check();
 return {check,stop(){clearInterval(timer);g.document?.removeEventListener('visibilitychange',onVisible);}};
}
