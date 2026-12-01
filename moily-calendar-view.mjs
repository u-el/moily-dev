/* 11-16-2 calendar month view (calendar concept): day cells with weekday colours, days of the neighbouring months,
   today and selection circles and coloured dots; schedule cards with a colour bar, an activity tile, time, club and a
   status tag; the floating + button. Pure helpers are exported for the unit tests. */
import {moilyIcon,moilyActivityKind} from './moily-icons.mjs?v=11-16-1';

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
export function calendarEventCard({schedule,clubName='',typeName='',category='',color='',onOpen,showDate=false}){
 /* The type decides (먹벙 in a hiking club is not a hike); the club category only when the schedule has no type name. */
 const kind=typeName?moilyActivityKind(typeName):moilyActivityKind(category);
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
