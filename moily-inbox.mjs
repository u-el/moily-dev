/* 11-14-5 알림함 (#inbox), decision 2026-12-01: the next 7 days of planned schedules plus the schedule reminders this
   device has shown (kept on the device for 14 days; reminders are per device, see moily-notify.mjs). */
import {moilyEmpty,moilyLoading,moilyLoadError} from './moily-empty.mjs?v=11-29-8';
import {moilyUpcomingWeek,moilyReminderLog} from './moily-notify.mjs?v=11-14-5';

const ago=(at,now)=>{const m=Math.floor((now-at)/60000);if(m<1)return '방금';if(m<60)return m+'분 전';const h=Math.floor(m/60);if(h<24)return h+'시간 전';return Math.floor(h/24)+'일 전';};

export function renderInbox(data,{open,openSettings,prefs,notices=null,store=globalThis.localStorage,now=Date.now()}){
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const item=(title,sub,onClick,meta)=>{const b=el('button','search-item');b.type='button';const head=el('span','search-item-title',title);if(meta)head.append(el('span','search-item-badge',meta));b.append(head);if(sub)b.append(el('span','moily-caption search-item-sub',sub));if(onClick)b.onclick=onClick;else b.disabled=true;return b;};
 const root=el('section','moily-stack inbox-page');
 /* 11-30-2 새 공지: shown while there are published notices this device has not looked at */
 if(notices?.unread>0){const box=el('section','moily-panel moily-stack search-group inbox-notice');box.append(el('h2','moily-card-title','새 공지'),item(notices.latest||'공지사항',notices.unread>1?'새 공지 '+notices.unread+'개':'MY → 고객지원 → 공지사항',notices.open,'공지'));root.append(box);}

 const week=el('section','moily-panel moily-stack search-group');
 if(!Array.isArray(data.schedules)||!Array.isArray(data.clubs))week.append(el('h2','moily-card-title','다가오는 일정'),moilyLoading({label:'일정을 불러오는 중',rows:2,compact:true}));
 else{const list=moilyUpcomingWeek(data,{now});
  week.append(el('h2','moily-card-title','다가오는 일정 · 7일 '+list.length));
  if(!list.length)week.append(moilyEmpty({icon:'bell',title:'앞으로 7일 동안 예정된 일정이 없어요.',compact:true}));
  for(const s of list)week.append(item(s.title,s.sub,()=>open('schedule',s.id),s.when));}
 root.append(week);

 const sent=el('section','moily-panel moily-stack search-group');
 const log=moilyReminderLog(store,now),live=new Set((data.schedules||[]).filter(s=>!s.deletedAt).map(s=>s.id));
 sent.append(el('h2','moily-card-title','받은 일정 알림 · 이 기기'));
 if(!log.length)sent.append(el('p','moily-caption',prefs.enabled?'아직 받은 알림이 없어요. 일정이 다가오면 여기에도 남아요.':'일정 알림이 꺼져 있어요. 알림 설정에서 켜면 받은 알림이 여기에 모여요.'));
 for(const r of log)sent.append(item(r.title,r.body,live.has(r.id)?()=>open('schedule',r.id):null,ago(r.at,now)));
 if(log.length)sent.append(el('p','moily-caption','최근 14일 동안 이 기기에서 받은 알림이에요.'));
 root.append(sent);

 const set=el('button','moily-button moily-button--secondary','알림 설정 · '+(prefs.enabled?'켜짐':'꺼짐'));set.type='button';set.onclick=openSettings;
 root.append(set);
 return root;
}
