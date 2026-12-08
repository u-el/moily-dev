/* 11-16-2 calendar month view (calendar concept): day cells with weekday colours, days of the neighbouring months,
   today and selection circles and coloured dots; schedule cards with a colour bar, an activity tile, time, club and a
   status tag; the floating + button. Pure helpers are exported for the unit tests. */
import {moilyIcon,moilyActivityKind} from './moily-icons.mjs?v=11-29-6';

const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
const pad=n=>String(n).padStart(2,'0');
export const calendarKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const calendarWeekdays=Object.freeze(['일','월','화','수','목','금','토']);
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'';

/* Whole weeks covering the month: days of the previous and next month are marked outside. */
export function calendarMonthCells(year,month){
 const first=new Date(year,month,1),start=new Date(year,month,1-first.getDay()),days=new Date(year,month+1,0).getDate();
 const count=Math.ceil((first.getDay()+days)/7)*7,cells=[];
 for(let i=0;i<count;i++){const d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i);cells.push({date:d,key:calendarKey(d),outside:d.getMonth()!==month});}
 return cells;
}

/* "오전 7:00 – 오후 4:00", "오후 7:00", "종일", or "12월 5일 – 12월 7일" for schedules over several days. */
export function calendarClock(t){
 if(!/^\d{2}:\d{2}$/.test(t||''))return '';
 const [h,m]=t.split(':').map(Number);return (h<12?'오전 ':'오후 ')+(h%12||12)+':'+pad(m);
}
export function calendarTimeLabel(s){
 const start=s.customValues?.startTime,end=s.customValues?.endTime;
 if(s.endDate&&s.endDate!==s.startDate){const md=k=>Number(k.slice(5,7))+'월 '+Number(k.slice(8,10))+'일';return md(s.startDate)+' – '+md(s.endDate)+(calendarClock(start)?' · '+calendarClock(start):'');}
 if(calendarClock(start))return calendarClock(start)+(calendarClock(end)?' – '+calendarClock(end):'');
 return '종일';
}
export const calendarStatus=Object.freeze({planned:'예정',interested:'관심',undecided:'미정',completed:'완료'});
export function calendarDayTitle(key){const d=new Date(key+'T12:00:00');return (d.getMonth()+1)+'월 '+d.getDate()+'일('+calendarWeekdays[d.getDay()]+')';}

export function calendarWeekdayRow(parent){calendarWeekdays.forEach((w,i)=>{const s=el('span','calendar-weekday',w);s.dataset.weekday=String(i);parent.append(s);});return parent;}
/* One day button. events: schedules on that day; color(s) gives the dot colour. */
export function calendarCell({date,key,outside=false,selected=false,today=false,events=[],color,onSelect}){
 const b=el('button','calendar-cell');b.type='button';b.dataset.weekday=String(date.getDay());if(outside)b.dataset.outside='true';
 b.setAttribute('aria-pressed',String(selected));if(today)b.setAttribute('aria-current','date');
 b.setAttribute('aria-label',(date.getMonth()+1)+'월 '+date.getDate()+'일 '+calendarWeekdays[date.getDay()]+'요일'+(today?', 오늘':'')+', 일정 '+events.length+'개');
 b.append(el('span','calendar-cell-num',String(date.getDate())));
 const dots=el('span','calendar-dots');dots.setAttribute('aria-hidden','true');
 for(const e of events.slice(0,3)){const dot=el('span','calendar-dot');const c=hex(color?.(e));if(c)dot.style.background=c;dots.append(dot);}
 if(events.length>3)dots.append(el('span','calendar-dot-more','+'));
 b.append(dots);if(onSelect)b.onclick=()=>onSelect(key,date);return b;
}

/* Schedule card: colour bar and tile from the activity type colour, icon from the activity kind (others: calendar). */
export function calendarEventCard({schedule,clubName='',typeName='',category='',color='',kind:kindIn='',onOpen,showDate=false}){
 /* The type decides (먹벙 in a hiking club is not a hike); the club category only when the schedule has no type name. */
 const kind=kindIn||(typeName?moilyActivityKind(typeName):moilyActivityKind(category));/* 11-25-2 kind from moilyTypeIconName when the caller has it */
 const b=el('button','calendar-event');b.type='button';b.dataset.kind=kind;const c=hex(color);if(c)b.setAttribute('style','--event-color:'+c);
 b.setAttribute('aria-label',schedule.title+' · '+calendarTimeLabel(schedule)+' · '+(calendarStatus[schedule.status]||'미정')+' · 일정 상세 보기');
 const tile=el('span','calendar-event-icon');tile.setAttribute('aria-hidden','true');tile.append(kind==='more'?moilyIcon('calendar'):moilyIcon(kind));
 const body=el('span','calendar-event-body');
 const multi=!!(schedule.endDate&&schedule.endDate!==schedule.startDate);
 const when=(showDate&&!multi?calendarDayTitle(schedule.startDate)+' · ':'')+calendarTimeLabel(schedule);
 body.append(el('span','calendar-event-time',when),el('span','calendar-event-title',schedule.title),el('span','calendar-event-club',[clubName,typeName].filter(Boolean).join(' · ')));
 const status=el('span','moily-tag calendar-event-status',calendarStatus[schedule.status]||'미정');status.dataset.status=schedule.status||'undecided';
 b.append(tile,body,status);if(onOpen)b.onclick=()=>onOpen(schedule.id);return b;
}
export function calendarFab({disabled=false,onClick}){
 const b=el('button','calendar-fab');b.type='button';b.setAttribute('aria-label','일정 등록');b.title='일정 등록';b.disabled=!!disabled;b.append(moilyIcon('plus',{size:28}));if(onClick)b.onclick=onClick;return b;
}
/* ---------- 11-16-3 week view: the selected day as a timeline ----------
   Schedules without a start time or over several days go to the 종일 row. Hours run from 07:00 to 22:00 and stretch
   to cover earlier or later schedules; runs of empty hours fold into one short row (as in the concept), hours with a
   schedule get full height. Overlapping schedules sit side by side. */
export const calendarHourHeight=64,calendarGapHeight=36,calendarCoverHeight=40;
const minutes=t=>/^\d{2}:\d{2}$/.test(t||'')?Number(t.slice(0,2))*60+Number(t.slice(3)):null;
const hhmm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
export function calendarTimeline(events){
 const allDay=[],timed=[];
 for(const s of events){
  const st=minutes(s.customValues?.startTime);
  if(st==null||(s.endDate&&s.endDate!==s.startDate)){allDay.push(s);continue;}
  let en=minutes(s.customValues?.endTime);
  if(en==null||en===st)en=Math.min(st+60,1440);else if(en<st)en=1440;
  timed.push({schedule:s,start:st,end:Math.max(en,Math.min(st+15,1440))});
 }
 timed.sort((a,b)=>a.start-b.start||b.end-a.end||String(a.schedule.id).localeCompare(String(b.schedule.id)));
 // lanes within each cluster of overlapping schedules
 let cluster=[],clusterEnd=-1;const flush=()=>{const lanes=[];for(const x of cluster){let i=lanes.findIndex(end=>end<=x.start);if(i<0){i=lanes.length;lanes.push(0);}lanes[i]=x.end;x.lane=i;}for(const x of cluster)x.lanes=lanes.length;cluster=[];};
 for(const x of timed){if(cluster.length&&x.start>=clusterEnd)flush();cluster.push(x);clusterEnd=Math.max(clusterEnd,x.end);}if(cluster.length)flush();
 const from=Math.min(7,...timed.map(x=>Math.floor(x.start/60))),to=Math.max(22,...timed.map(x=>Math.min(24,Math.ceil(x.end/60))));
 const busy=h=>timed.some(x=>x.start<(h+1)*60&&x.end>h*60),starts=h=>timed.some(x=>x.start>=h*60&&x.start<(h+1)*60);
 /* 11-16-3b: hours where a schedule starts are full height; hours only continuing a schedule fold into one 40px row. */
 const rows=[];let top=0;
 for(let h=from;h<to;){
  if(starts(h)){rows.push({start:h,end:h+1,top,height:calendarHourHeight});top+=calendarHourHeight;h++;}
  else if(busy(h)){let e=h;while(e<to&&busy(e)&&!starts(e))e++;rows.push({start:h,end:e,top,height:calendarCoverHeight});top+=calendarCoverHeight;h=e;}
  else{let e=h;while(e<to&&!busy(e))e++;rows.push({start:h,end:e,top,height:calendarGapHeight,folded:e-h>1});top+=calendarGapHeight;h=e;}
 }
 const y=m=>{for(const r of rows)if(m>=r.start*60&&m<=r.end*60)return r.top+(m-r.start*60)/((r.end-r.start)*60)*r.height;return top;};
 const blocks=timed.map(x=>({...x,top:Math.round(y(x.start)),height:Math.max(Math.round(y(x.end)-y(x.start)),44)}));
 return {allDay,blocks,rows:rows.map(r=>({label:pad(r.start)+':00',top:r.top,height:r.height,folded:!!r.folded})),end:pad(to)+':00',height:top};
}
const eventKind=(typeName,category)=>typeName?moilyActivityKind(typeName):moilyActivityKind(category);
function timelineBlock(schedule,{clubName='',typeName='',category='',color='',kind:kindIn=''},label,onOpen){
 const kind=kindIn||eventKind(typeName,category),b=el('button','calendar-block');b.type='button';b.dataset.kind=kind;
 b.setAttribute('aria-label',schedule.title+' · '+label+' · '+clubName+' · 일정 상세 보기');
 const icon=el('span','calendar-block-icon');icon.setAttribute('aria-hidden','true');icon.append(kind==='more'?moilyIcon('calendar'):moilyIcon(kind));
 const body=el('span','calendar-block-body');body.append(el('span','calendar-block-title',schedule.title),el('span','calendar-block-meta',[label,clubName].filter(Boolean).join(' · ')));
 b.append(icon,body);if(onOpen)b.onclick=()=>onOpen(schedule.id);
 return {b,color:hex(color)};
}
/* info(schedule) → {clubName,typeName,category,color}. */
export function calendarTimelineView({events,info=()=>({}),onOpen}){
 const t=calendarTimeline(events),root=el('div','calendar-day-plan');
 if(t.allDay.length){
  const all=el('div','calendar-allday');all.append(el('span','calendar-allday-label','종일'));const list=el('div','calendar-allday-list');
  for(const s of t.allDay){const {b,color}=timelineBlock(s,info(s),calendarTimeLabel(s),onOpen);if(color)b.setAttribute('style','--event-color:'+color);list.append(b);}
  all.append(list);root.append(all);
 }
 if(t.blocks.length){
  const line=el('div','calendar-timeline');line.setAttribute('style','height:'+(t.height+12)+'px');
  for(const r of t.rows){const row=el('div','calendar-hour');if(r.folded)row.dataset.folded='true';row.setAttribute('style','top:'+r.top+'px;height:'+r.height+'px');row.append(el('span','calendar-hour-label',r.label));line.append(row);}
  const endRow=el('div','calendar-hour calendar-hour-end');endRow.setAttribute('style','top:'+t.height+'px;height:0');endRow.append(el('span','calendar-hour-label',t.end));line.append(endRow);
  for(const x of t.blocks){const {b,color}=timelineBlock(x.schedule,info(x.schedule),hhmm(x.start)+' – '+(x.end>=1440?'24:00':hhmm(x.end)),onOpen);
   b.setAttribute('style',(color?'--event-color:'+color+';':'')+'top:'+x.top+'px;height:'+x.height+'px;--lane:'+x.lane+';--lanes:'+x.lanes);line.append(b);}
  root.append(line);
 }
 return root;
}

/* ---------- 11-16-4 year view: month tiles and month groups ---------- */
/* colors: distinct activity type colours of that month (up to four dots). */
export function calendarYearTile({month,count=null,colors=[],current=false,selected=false,onSelect}){
 const b=el('button','calendar-year-month');b.type='button';if(current)b.setAttribute('aria-current','date');if(selected)b.dataset.selected='true';
 b.setAttribute('aria-label',(month+1)+'월, '+(count==null?'일정 불러오는 중':'일정 '+count+'개')+', 월 보기로 이동');
 b.append(el('span','calendar-year-name',(month+1)+'월'),el('span','calendar-year-count',count==null?'—':count+'개'));
 const dots=el('span','calendar-dots');dots.setAttribute('aria-hidden','true');
 for(const c of [...new Set(colors.map(hex).filter(Boolean))].slice(0,4)){const d=el('span','calendar-dot');d.style.background=c;dots.append(d);}
 b.append(dots);if(onSelect)b.onclick=()=>onSelect(month);return b;
}
/* Schedules grouped by the month they start in, in order: [{key:'2026-12', label:'12월', items}]. */
export function calendarMonthGroups(events){
 const groups=new Map();for(const s of events){const k=String(s.startDate).slice(0,7);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(s);}
 return [...groups].sort((a,b)=>a[0].localeCompare(b[0])).map(([key,items])=>({key,label:Number(key.slice(5,7))+'월',items}));
}
