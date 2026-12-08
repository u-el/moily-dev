import {myGoalAchievement,moilyGoalBoard} from './moily-my.mjs?v=11-31-3';
import {moilySortNotices,moilyNoticeUnread} from './moily-notice-core.mjs?v=11-30-1';
import {moilyEmpty,moilyLoading,moilyLoadError} from './moily-empty.mjs?v=11-29-8';
import {calendarDay,tag} from './moily-components.mjs';
import {goalProgress,sortGoals} from './moily-goals.mjs?v=11-29-8';
import {moilyIcon,moilyActivityIcon,moilyClubIconName,moilyClubKindLabel,moilyTypeIconName} from './moily-icons.mjs?v=11-29-6';
import {moilyCoverUrl,moilyCoverImg,moilyCoverPos,moilyRecordPhotos} from './moily-photo.mjs?v=11-28-3';
/* 11-15-3 home in concept B: banner slides with activity shortcuts, this week, my clubs, goal rings, calendar, quick add.
   Card keys (hero, clubs, calendar, upcoming, goals) and the per-device layout settings are unchanged. */
const el=(tag,cls,value)=>{const n=document.createElement(tag);n.className=cls;if(value!=null)n.textContent=value;return n;};
const link=(cls,href,text)=>{const a=el('a',cls,text);a.href=href;return a;};
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const addDays=(key,n)=>{const d=new Date(key+'T00:00:00');d.setDate(d.getDate()+n);return dateKey(d);};
export function homeSummary(data,now=new Date()){
 const clubs=(data.clubs||[]).filter(c=>c.status==='active'&&c.deletedAt==null).sort((a,b)=>Number(b.isPrimary===true)-Number(a.isPrimary===true)||(Number(a.sortOrder)||0)-(Number(b.sortOrder)||0)||a.id.localeCompare(b.id));
 const ids=new Set(clubs.map(c=>c.id)),today=dateKey(now),month=today.slice(0,7);
 const records=(data.schedules||[]).filter(s=>s.deletedAt==null&&ids.has(s.clubId)&&['planned','completed'].includes(s.status)&&validDate(s.startDate));
 return {clubs,records,monthly:records.filter(s=>s.startDate.startsWith(month)).length,upcoming:records.filter(s=>s.status==='planned'&&endDate(s)>=today)};
}
/* Planned schedules overlapping today … today+6, then the next one after that week. */
export function homeWeek(summary,now=new Date()){
 const today=dateKey(now),last=addDays(today,6);
 const sorted=[...summary.upcoming].sort((a,b)=>a.startDate.localeCompare(b.startDate)||a.id.localeCompare(b.id));
 return {week:sorted.filter(s=>s.startDate<=last),next:sorted.find(s=>s.startDate>last)||null,today};
}
export const homeBanners=Object.freeze([
 /* 11-31-1 the first slide is the slogan over the crew photo (moily-home-hero.webp), no button. */
 {kicker:'moily.',slogan:['모임해?','모임하고 싶어?','모일리 해!']},
 {kicker:'새 기능',title:'일정을 놓치지 않게\n미리 알려 드려요',sub:'MY → 알림 설정에서 켤 수 있어요.',cta:'알림 설정',href:'#my/notify',icon:'bell'},
 {kicker:'새 기능',title:'앱으로 설치하고\n더 빠르게 열어 보세요',sub:'홈 화면에 moily.를 추가할 수 있어요.',cta:'앱으로 설치',href:'#my/install',icon:'plus'}
]);
function banner(data,summary,ready,installed=false){
 /* 11-29-15 the install slide goes once the app is installed. */
 const slides=installed?homeBanners.filter(b=>b.href!=='#my/install'):homeBanners;
 const wrap=el('div','home-banner'),track=el('div','home-banner-track'),dots=el('div','home-banner-dots');
 wrap.setAttribute('role','region');wrap.setAttribute('aria-roledescription','배너');wrap.setAttribute('aria-label','소식');
 slides.forEach((b,i)=>{
  const slide=el('article','home-banner-slide');slide.dataset.slide=String(i);slide.setAttribute('aria-label',(i+1)+' / '+slides.length);
  if(b.slogan){slide.classList.add('home-banner-slogan');const h=el('h2','home-slogan');h.setAttribute('aria-label',b.slogan.join(' '));for(const line of b.slogan){const s=el('span','home-slogan-line',line);s.setAttribute('aria-hidden','true');h.append(s);}slide.append(h);track.append(slide);
   const dot=el('button','home-banner-dot');dot.type='button';dot.setAttribute('aria-label',(i+1)+'번째 소식 보기');if(i===0)dot.setAttribute('aria-current','true');dot.onclick=()=>track.scrollTo?.({left:i*track.clientWidth,behavior:'smooth'});dots.append(dot);return;}
  const text=el('div','home-banner-text');
  const sub=i===0?(ready&&!(data.errors?.clubs||data.errors?.schedules)?'이번 달 일정 '+summary.monthly+'개':(data.errors?.clubs||data.errors?.schedules?'이번 달 일정을 불러오지 못했어요':'이번 달 일정을 불러오고 있어요')):b.sub;
  text.append(el('p','home-banner-kicker',b.kicker),el('h2','home-banner-title',b.title),el('p','home-banner-sub',sub),link('home-banner-cta',b.href,b.cta));
  const art=el('div','home-banner-art');art.setAttribute('aria-hidden','true');
  if(b.kinds)b.kinds.forEach(k=>art.append(moilyActivityIcon(k)));else{const big=el('span','home-banner-symbol');big.append(moilyIcon(b.icon,{size:40}));art.append(big);}
  slide.append(text,art);track.append(slide);
  const dot=el('button','home-banner-dot');dot.type='button';dot.setAttribute('aria-label',(i+1)+'번째 소식 보기');if(i===0)dot.setAttribute('aria-current','true');
  dot.onclick=()=>track.scrollTo?.({left:i*track.clientWidth,behavior:'smooth'});dots.append(dot);
 });
 track.addEventListener('scroll',()=>{const i=Math.round(track.scrollLeft/Math.max(1,track.clientWidth));[...dots.children].forEach((d,k)=>{if(k===i)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');});},{passive:true});
 wrap.append(track,dots);return wrap;
}
/* 11-31-1 greeting: two big lines, a short line under it and a thin mountain line drawing (brand colour, so dark mode follows). */
function homeHello(data){
 const box=el('div','home-hello'),text=el('div','home-hello-text');
 const h=el('p','home-greeting');h.append(el('span','home-hello-name',(data.profile?.nickname||'회원')+'님,'),el('span','home-hello-line','좋은 하루예요! 👋'));
 text.append(h,el('p','home-hello-sub','오늘도 좋아하는 사람들과 특별한 시간을 만들어보세요.'));
 const art=el('span','home-hello-art');art.setAttribute('aria-hidden','true');
 art.innerHTML='<svg viewBox="0 0 140 64"><path d="M2 60 34 30l14 12 26-32 22 26 10-8 30 32"/><path d="M60 26l8 6 6-6M28 36l6 4"/><path d="M2 62h136" opacity=".4"/></svg>';
 box.append(text,art);return box;
}
/* 11-30-4 home notice: a pinned notice (until closed on this device) or else the newest unread one. */
export const moilyNoticeHomeKey=uid=>'moily.noticeHome.'+uid;
export function moilyHomeNotice(list,lastSeen,hiddenId=null,now=Date.now()){
 const pub=(list||[]).filter(n=>n?.status==='published'&&n.id!==hiddenId);
 const pinned=moilySortNotices(pub.filter(n=>n.pinned===true))[0];if(pinned)return pinned;
 return moilySortNotices(pub.filter(n=>moilyNoticeUnread([n],lastSeen,now)>0))[0]||null;
}
function noticeBar(notice){
 const box=el('section','home-notice');box.setAttribute('aria-label','공지');
 const open=el('button','home-notice-open');open.type='button';open.onclick=()=>notice.open?.();
 const mark=el('span','home-notice-icon');mark.setAttribute('aria-hidden','true');
 mark.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 10v4h3l7 4V6l-7 4z"/><path d="M17.5 9.5a3.5 3.5 0 0 1 0 5"/></svg>';
 const text=el('span','home-notice-text');text.append(el('span','home-notice-kicker',notice.pinned?'공지':'새 공지'),el('span','home-notice-title',notice.title));
 open.append(mark,text,moilyIcon('chevron',{size:18}));
 const close=el('button','home-notice-close','×');close.type='button';close.setAttribute('aria-label','홈에서 이 공지 닫기');
 close.onclick=()=>{notice.close?.();box.remove();};
 box.append(open,close);return box;
}
/* 11-29-15 one-time install tip (the shell decides when: phone browser, second visit, once). */
function installTipBox(tip){
 const box=el('aside','home-install-tip');box.setAttribute('aria-label','앱 설치 안내');
 const mark=el('span','home-install-tip-icon');mark.setAttribute('aria-hidden','true');mark.append(moilyIcon('plus',{size:20}));
 const go=link('home-install-tip-go','#my/install','방법 보기');go.onclick=()=>tip.onClose?.();
 const close=el('button','home-install-tip-close','×');close.type='button';close.setAttribute('aria-label','설치 안내 닫기');
 close.onclick=()=>{tip.onClose?.();box.remove();};
 box.append(mark,el('p','home-install-tip-text','홈 화면에 추가하면 앱처럼 바로 열 수 있어요.'),go,close);return box;
}
/* 11-29-13 first-use guide: three first steps under the greeting until they are all done or the card is closed (kept on this device only). */
export const homeGuideKey='moily-start-guide-hidden';
export function homeGuideSteps(data,summary){
 const goals=Array.isArray(data.goals)?data.goals.filter(g=>g.deletedAt==null&&g.status!=='archived'):[];
 return [
  {key:'club',title:'첫 모임 만들기',text:'함께하는 모임을 추가해요.',href:'#clubs',intent:'club',done:summary.clubs.length>0},
  {key:'schedule',title:'첫 일정 등록하기',text:'모임 일정을 캘린더에 올려요.',href:'#calendar',intent:'schedule',done:summary.records.length>0},
  {key:'goal',title:'목표 세우기',text:'목표를 정하고 기록으로 채워요.',href:'#activity',intent:'goal',done:goals.length>0}
 ];
}
function homeGuide(data,summary,ready){
 if(!ready||!Array.isArray(data.goals)||data.errors?.clubs||data.errors?.schedules)return null;
 try{if(globalThis.localStorage?.getItem(homeGuideKey)==='1')return null;}catch{}
 const steps=homeGuideSteps(data,summary),done=steps.filter(s=>s.done).length;if(done===steps.length)return null;
 const box=el('section','moily-panel home-guide');box.setAttribute('aria-labelledby','home-guide-title');
 const head=el('div','home-guide-head'),titles=el('div','home-guide-titles');
 const h=el('h2','moily-card-title','모일리 시작하기');h.id='home-guide-title';
 titles.append(h,el('p','moily-caption',done+' / '+steps.length+' 완료'));
 const close=el('button','home-guide-close','닫기');close.type='button';close.setAttribute('aria-label','시작 안내 닫기');
 close.onclick=()=>{try{globalThis.localStorage?.setItem(homeGuideKey,'1');}catch{}box.remove();};
 head.append(titles,close);
 const bar=el('div','home-guide-bar');bar.setAttribute('aria-hidden','true');const fill=el('span','');fill.style.width=Math.round(done/steps.length*100)+'%';bar.append(fill);
 const list=el('ol','home-guide-list');
 steps.forEach((s,i)=>{
  const li=el('li','home-guide-step'+(s.done?' is-done':''));
  const row=s.done?el('div','home-guide-row'):link('home-guide-row',s.href);if(!s.done)row.dataset.intent=s.intent;
  const mark=el('span','home-guide-mark');mark.setAttribute('aria-hidden','true');if(s.done)mark.append(moilyIcon('check',{size:16}));else mark.textContent=String(i+1);
  const body=el('span','home-guide-body');body.append(el('span','home-guide-step-title',s.title),el('span','moily-caption',s.done?'완료했어요':s.text));
  row.append(mark,body);if(!s.done)row.append(moilyIcon('chevron',{size:18}));
  if(s.done)row.setAttribute('aria-label',s.title+' 완료');
  li.append(row);list.append(li);
 });
 box.append(head,bar,list);return box;
}
/* 11-25-3e the 등산 · 러닝 · 자전거 · 테니스 · 더보기 row is gone (user request): 나의 모임 comes right after the banner. */
export function renderHome(data,templates,layout,calendarState={},onOpenSchedule=null,{installed=false,installTip=null,notice=null}={}){
 const root=el('div','moily-home'),summary=homeSummary(data),ready=Array.isArray(data.clubs)&&Array.isArray(data.schedules);
 const hero=el('section','moily-stack home-hero');
 hero.append(homeHello(data));if(notice)hero.append(noticeBar(notice));if(installTip&&!installed)hero.append(installTipBox(installTip));const guide=homeGuide(data,summary,ready);if(guide)hero.append(guide);hero.append(banner(data,summary,ready,installed));
 const cards={hero,clubs:homeClubs(data,templates,summary,ready),calendar:homeCalendar(data,summary,calendarState),upcoming:homeUpcoming(data,summary,onOpenSchedule),goals:homeGoals(data)};
 const h=layout?.homeLayout,order=[...new Set([...(h?.order||[]),...Object.keys(cards)])].filter(k=>Object.hasOwn(cards,k));
 root.dataset.cardSize=['compact','standard','large'].includes(h?.cardSize)?h.cardSize:'standard';
 for(const key of order){if(!h?.hidden?.includes(key)){cards[key].dataset.homeCard=key;root.append(cards[key]);}}
 if(!root.childElementCount)root.append(el('p','moily-panel','모든 홈 카드가 숨겨져 있어요. 레이아웃 설정에서 다시 표시할 수 있어요.'));
 const quick=el('section','moily-stack home-quick');quick.append(sectionHead('빠른 등록',null,null,null,'plus'));
 const grid=el('div','home-quick-grid');
 /* 11-31-3 four coloured tiles with icons (concept): 일정 등록 · 활동 기록 · 모임 만들기 · 목표 설정 */
 for(const [label,route,intent,icon,tone] of [['일정 등록','calendar','schedule','calendar','green'],['활동 기록','activity','activity','hike','blue'],['모임 만들기','clubs','club','clubs','orange'],['목표 설정','activity','goal','flag','purple']]){const a=el('a','home-quick-tile');a.href='#'+route;a.dataset.intent=intent;a.dataset.tone=tone;const i=el('span','home-quick-icon');i.setAttribute('aria-hidden','true');i.append(moilyIcon(icon,{size:28}));a.append(i,el('span','home-quick-label',label));grid.append(a);}
 quick.append(grid);root.append(quick);
 /* 11-31-2 after 빠른 등록, as in the concept: the latest record and this month / year by activity type. */
 root.append(homeRecent(data),homeStats(data));
 return root;
}
/* 11-31-2 records for home: same rows as 기록 → 나의 활동 (not deleted or cancelled, with a date), newest first. */
const recordDate=a=>{const d=a.customValues?.completedDate;if(/^\d{4}-\d{2}-\d{2}$/.test(d||''))return d;const c=a.completedAt?.toDate?a.completedAt.toDate():a.completedAt instanceof Date?a.completedAt:null;return c?dateKey(c):'';};
export function homeRecords(data){
 return (Array.isArray(data.activities)?data.activities:[]).filter(a=>a&&!a.deletedAt&&a.status!=='cancelled').map(a=>({...a,date:recordDate(a)})).filter(a=>a.date)
  .sort((a,b)=>b.date.localeCompare(a.date)||String(b.id).localeCompare(String(a.id)));
}
const recordTypeOf=(data,a)=>(data.activityTypes||[]).find(x=>x.id===a.activityTypeId&&x.clubId===a.clubId);
const recordTypeName=(data,a)=>recordTypeOf(data,a)?.name||'활동';
export function homeRecordTitle(data,a){const s=a.scheduleId&&(data.schedules||[]).find(x=>x.id===a.scheduleId);const club=(data.clubs||[]).find(c=>c.id===a.clubId);return a.customValues?.title||s?.title||(club?.name||'모임')+' · '+recordTypeName(data,a);}
/* Counts by activity type for this month or this year: top four, the rest as 기타. */
export const HOME_STAT_COLORS=['#4CAF6A','#F4A23C','#9A83C7','#5B9BE6','#EF6F8E'];
export function homeStatBars(data,period,now=new Date()){
 const key=period==='year'?String(now.getFullYear()):dateKey(now).slice(0,7);
 const by=new Map();for(const a of homeRecords(data)){if(!a.date.startsWith(key))continue;const ty=recordTypeOf(data,a),name=ty?.name||'활동';const cur=by.get(name)||{name,count:0,color:/^#[0-9a-f]{6}$/i.test(ty?.color||'')?ty.color:''};cur.count++;by.set(name,cur);}
 const sorted=[...by.values()].sort((x,y)=>y.count-x.count||x.name.localeCompare(y.name));
 const bars=sorted.slice(0,4);if(sorted.length>4)bars.push({name:'기타',count:sorted.slice(4).reduce((s,x)=>s+x.count,0),color:''});
 bars.forEach((b,i)=>{if(!b.color)b.color=HOME_STAT_COLORS[i%HOME_STAT_COLORS.length];});
 return bars;
}
function homeRecent(data){
 const section=el('section','moily-stack home-recent');section.append(sectionHead('최근 활동 기록','#activity',null,null,'camera'));
 if(data.errors?.activities){section.append(moilyLoadError({title:'기록을 불러오지 못했어요.',compact:true}));return section;}
 if(!Array.isArray(data.activities)){section.append(moilyLoading({label:'기록을 불러오는 중',rows:1,compact:true}));return section;}
 const a=homeRecords(data)[0];
 if(!a){const add=el('a','moily-button moily-button--secondary','활동 기록하기');add.href='#activity';add.dataset.intent='activity';section.append(moilyEmpty({icon:'record',title:'아직 기록한 활동이 없어요.',text:'일정을 마치거나 활동을 기록하면 여기에 보여요.',action:add,compact:true}));return section;}
 const club=(data.clubs||[]).find(c=>c.id===a.clubId),photo=moilyRecordPhotos(a)[0]?.url||moilyCoverUrl(club),title=homeRecordTitle(data,a);
 const card=link('home-recent-card'+(photo?'':' is-plain'),'#activity');card.setAttribute('aria-label',title+', '+a.date.replace(/-/g,'.'));
 if(photo){const img=el('img','home-recent-img');img.src=photo;img.alt='';img.loading='lazy';img.decoding='async';card.append(img);}
 else if(/^#[0-9a-f]{6}$/i.test(club?.color||''))card.setAttribute('style','--recent-color:'+club.color);
 const cap=el('span','home-recent-cap'),mark=el('span','home-recent-icon');mark.setAttribute('aria-hidden','true');mark.append(moilyIcon(moilyTypeIconName(recordTypeOf(data,a),club),{size:20}));
 const txt=el('span','home-recent-text');txt.append(el('span','home-recent-title',title),el('span','home-recent-date',a.date.replace(/-/g,'.')));
 cap.append(mark,txt);card.append(cap);section.append(card);return section;
}
function homeStats(data){
 const section=el('section','moily-stack home-stats'),head=sectionHead('나의 활동 통계',null,null,null,'record');
 const seg=el('div','home-stats-seg');seg.setAttribute('role','group');seg.setAttribute('aria-label','통계 기간');
 const body=el('div','home-stats-body');let period='month';
 const draw=()=>{
  for(const b of seg.children)b.setAttribute('aria-pressed',String(b.dataset.period===period));
  if(data.errors?.activities){body.replaceChildren(moilyLoadError({title:'기록을 불러오지 못했어요.',compact:true}));return;}
  if(!Array.isArray(data.activities)){body.replaceChildren(moilyLoading({label:'통계를 불러오는 중',rows:1,compact:true}));return;}
  const bars=homeStatBars(data,period);
  if(!bars.length){body.replaceChildren(moilyEmpty({icon:'record',title:period==='year'?'올해 기록이 아직 없어요.':'이번 달 기록이 아직 없어요.',compact:true}));return;}
  const max=Math.max(...bars.map(b=>b.count)),chart=el('div','home-stats-chart');chart.setAttribute('role','list');
  for(const b of bars){const col=el('div','home-stats-col');col.setAttribute('role','listitem');col.setAttribute('aria-label',b.name+' '+b.count+'회');
   const track=el('span','home-stats-track'),bar=el('span','home-stats-bar');bar.style.height=Math.max(8,Math.round(b.count/max*100))+'%';bar.style.background=b.color;track.append(bar);
   const name=el('span','home-stats-name',b.name),count=el('span','home-stats-count',b.count+'회');name.setAttribute('aria-hidden','true');count.setAttribute('aria-hidden','true');track.setAttribute('aria-hidden','true');
   col.append(track,name,count);chart.append(col);}
  body.replaceChildren(chart);
 };
 for(const [p,label] of [['month','월간'],['year','연간']]){const b=el('button','home-stats-tab',label);b.type='button';b.dataset.period=p;b.onclick=()=>{period=p;draw();};seg.append(b);}
 head.append(seg);section.append(head,body);draw();return section;
}
/* 11-31-3 a small brand icon before each section title, as in the concept. */
function sectionHead(title,href,more,intent,icon){const head=el('div','home-section-head'),h=el('h2','moily-card-title home-section-title');if(icon){const i=el('span','home-section-icon');i.setAttribute('aria-hidden','true');i.append(moilyIcon(icon,{size:20}));h.append(i);}h.append(title);head.append(h);if(href){const a=link('home-more',href,more||'전체 보기');if(intent)a.dataset.intent=intent;a.append(moilyIcon('chevron',{size:16}));head.append(a);}return head;}
function homeClubs(data,templates,summary,ready){
 const section=el('section','home-clubs');/* 11-25-8 전체 보기 opens 나의 모임, not the last filter (e.g. 삭제한 모임) */section.append(sectionHead('나의 모임','#clubs','','clubs-all','clubs'));
 if(data.errors?.clubs||data.errors?.schedules)section.append(moilyLoadError({title:'일부 정보를 불러오지 못했어요.',compact:true}));
 if(!Array.isArray(data.clubs)){section.append(moilyLoading({label:'모임을 불러오는 중',rows:2}));return section;}
 if(!summary.clubs.length){const add=el('a','moily-button','모임 추가');add.href='#clubs';add.dataset.intent='club';section.append(moilyEmpty({icon:'clubs',title:'아직 등록된 모임이 없어요.',text:'첫 모임을 추가하고 일정을 모아 보세요.',action:add}));return section;}
 const row=el('div','home-club-row');
 summary.clubs.forEach((c,i)=>{
  const count=summary.upcoming.filter(s=>s.clubId===c.id).length,kind=moilyClubIconName(c);
  const a=link('home-club-card','#clubs/'+encodeURIComponent(c.id));a.setAttribute('aria-label',c.name+' · 상세 보기');
  const cover=el('span','home-club-cover');cover.dataset.kind=kind;
  /* 11-33-1 the club colour goes in --club-color; without a photo the CSS draws a soft gradient and a round icon badge */if(/^#[0-9a-f]{6}$/i.test(c.color||''))cover.setAttribute('style','--club-color:'+c.color);
  /* 11-28-1b 대표 사진 shows here too, at the position picked in the club form */
  const photo=moilyCoverUrl(c);if(photo){cover.classList.add('has-photo');cover.append(moilyCoverImg(photo,'home-club-photo',moilyCoverPos(c.cover)));}else{const badge=el('span','home-club-badge');badge.append(moilyIcon(kind,{size:28}));cover.append(badge);}
  const body=el('span','home-club-body');
  body.append(el('span','moily-caption',i===0&&c.isPrimary?'대표 모임':(moilyClubKindLabel(c,templates))),el('span','home-club-name',c.name),tag(ready&&!(data.errors?.clubs||data.errors?.schedules)?'예정 일정 '+count+'개':'불러오는 중…'));
  a.append(cover,body);row.append(a);
 });
 const add=link('home-club-card home-club-add','#clubs');add.dataset.intent='club';add.setAttribute('aria-label','모임 추가');
 const plus=el('span','home-club-cover');plus.append(moilyIcon('plus',{size:28}));const addBody=el('span','home-club-body');addBody.append(el('span','home-club-name','모임 추가'));add.append(plus,addBody);row.append(add);
 section.append(row);return section;
}

const weekdays=['일','월','화','수','목','금','토'];
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const endDate=s=>validDate(s.endDate)&&s.endDate>=s.startDate?s.endDate:s.startDate;
const dayNumber=s=>Date.parse(s+'T00:00:00Z')/86400000;
const dateLabel=s=>s.slice(5).replace('-','.')+' ('+weekdays[new Date(s+'T00:00:00').getDay()]+')';
const clubName=(summary,s)=>summary.clubs.find(c=>c.id===s.clubId)?.name||'';
const typeName=(data,s)=>(data.activityTypes||[]).find(t=>t.id===s.activityTypeId&&t.clubId===s.clubId)?.name||'';

/* Up to three dots per day in the activity type colour (산행, 백패킹, 먹벙, 놀이벙 …), as on the calendar page; club colour if the type has none. */
export function homeDotColor(data,summary,s){
 const t=(data.activityTypes||[]).find(x=>x.id===s.activityTypeId&&x.clubId===s.clubId&&!x.deletedAt),c=t?.color||summary.clubs.find(x=>x.id===s.clubId)?.color;
 return /^#[0-9a-f]{6}$/i.test(c||'')?c:'';
}
function homeDots(data,summary,events){
 const dots=el('span','calendar-dots');dots.setAttribute('aria-hidden','true');
 for(const s of events.slice(0,3)){const dot=el('span','calendar-dot');const c=homeDotColor(data,summary,s);if(c)dot.style.background=c;dots.append(dot);}
 if(events.length>3)dots.append(el('span','calendar-dot-more','+'));
 return dots;
}
function homeCalendar(data,summary,calendarState){
 const panel=el('section','moily-panel moily-stack home-calendar'),now=new Date();
 let selected=validDate(calendarState.selected)?calendarState.selected:dateKey(now),month=new Date(selected+'T00:00:00');month.setDate(1);
 const draw=()=>{
 calendarState.selected=selected;panel.replaceChildren();
 const head=el('div','home-calendar-head'),title=el('h2','moily-card-title',month.getFullYear()+'년 '+(month.getMonth()+1)+'월');
 for(const delta of [-1,1]){/* 11-29-4 chevron icon buttons like the calendar screen, not ‹ › text in day cells */const b=el('button','calendar-tool home-cal-nav'+(delta<0?' home-cal-prev':''));b.type='button';b.append(moilyIcon('chevron',{size:22}));b.setAttribute('aria-label',delta<0?'이전 달':'다음 달');b.onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()+delta,1);selected=dateKey(month);draw();};if(delta<0)head.append(b,title);else head.append(b);}
 const grid=el('div','home-calendar-grid');
 weekdays.forEach(w=>grid.append(el('span','moily-caption',w)));
 for(let i=0;i<month.getDay();i++)grid.append(el('span',''));
 const days=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
 const matches=key=>summary.records.filter(s=>s.startDate<=key&&(validDate(s.endDate)&&s.endDate>=s.startDate?s.endDate:s.startDate)>=key);
 for(let d=1;d<=days;d++){const key=dateKey(new Date(month.getFullYear(),month.getMonth(),d)),events=matches(key);const b=calendarDay({date:d,selected:key===selected,onSelect:()=>{selected=key;draw();}});b.setAttribute('aria-label',d+'일'+(events.length?', 일정 '+events.length+'개':''));if(key===dateKey(now))b.setAttribute('aria-current','date');b.append(homeDots(data,summary,events));grid.append(b);}
 panel.append(sectionHead('내 캘린더','#calendar',null,null,'calendar'),head,grid,el('h3','moily-card-title',dateLabel(selected)));
 if(data.errors?.clubs||data.errors?.schedules)panel.append(moilyLoadError({title:'일정을 불러오지 못했어요.',compact:true}));else if(!Array.isArray(data.schedules)||!Array.isArray(data.clubs))panel.append(moilyLoading({label:'일정을 불러오는 중',rows:1,compact:true}));
 else{const list=matches(selected);if(!list.length)panel.append(moilyEmpty({icon:'calendar',title:'등록된 일정이 없어요.',compact:true}));else list.forEach(s=>panel.append(el('p','',s.title+' · '+clubName(summary,s))));}
 };draw();return panel;
}

function scheduleRow(data,summary,s,today,onOpen){
 const d=dayNumber(s.startDate)-dayNumber(today),label=d<0?'진행 중':d===0?'D-day':'D-'+d;
 const a=link('home-week-item','#calendar');a.setAttribute('aria-label',s.title+' 일정 상세 보기');if(onOpen)a.onclick=()=>onOpen(s.id);
 const block=el('span','home-date-block');const day=new Date(s.startDate+'T00:00:00');
 block.append(el('span','home-date-month',(day.getMonth()+1)+'월'),el('span','home-date-day',String(day.getDate())),el('span','home-date-week',weekdays[day.getDay()]));
 const body=el('span','home-week-body');
 const time=typeof s.customValues?.startTime==='string'&&/^\d{2}:\d{2}$/.test(s.customValues.startTime)?s.customValues.startTime:'';
 body.append(el('span','home-week-title',s.title),el('span','moily-caption',[clubName(summary,s),typeName(data,s),time,typeof s.location==='string'?s.location:''].filter(Boolean).join(' · ')));
 const t=tag(label);if(d<=0)t.classList.add('home-tag-now');
 a.append(block,body,t);return a;
}
function homeUpcoming(data,summary,onOpen){
 const section=el('section','moily-stack home-week');section.append(sectionHead('이번 주 일정','#calendar','캘린더',null,'today'));
 if(data.errors?.clubs||data.errors?.schedules){section.append(moilyLoadError({title:'일정을 불러오지 못했어요.',compact:true}));return section;}if(!Array.isArray(data.schedules)||!Array.isArray(data.clubs)){section.append(moilyLoading({label:'일정을 불러오는 중',rows:2,compact:true}));return section;}
 const {week,next,today}=homeWeek(summary);
 const list=el('div','home-week-list');
 if(!week.length){const e=moilyEmpty({icon:'calendar',title:'이번 주 일정이 없어요.',text:'캘린더에서 새 일정을 추가해 보세요.',compact:true});e.classList.add('home-week-empty');list.append(e);}
 for(const s of week.slice(0,4))list.append(scheduleRow(data,summary,s,today,onOpen));
 if(week.length>4)list.append(el('p','moily-caption','외 '+(week.length-4)+'개 · 캘린더에서 볼 수 있어요.'));
 section.append(list);
 if(!week.length&&next){section.append(el('p','moily-caption','다음 일정'));const nl=el('div','home-week-list');nl.append(scheduleRow(data,summary,next,today,onOpen));section.append(nl);}
 return section;
}
function ring(ratio,label){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('class','home-ring');svg.setAttribute('aria-hidden','true');
 for(const [cls,len] of [['home-ring-track',100],['home-ring-value',Math.round(ratio*100)]]){const c=document.createElementNS(ns,'circle');c.setAttribute('cx','50');c.setAttribute('cy','50');c.setAttribute('r','42');c.setAttribute('class',cls);c.setAttribute('pathLength','100');c.setAttribute('stroke-dasharray',len+' 100');svg.append(c);}
 const wrap=el('span','home-ring-wrap');wrap.append(svg,el('span','home-ring-label',label));return wrap;
}
const fmt=v=>Number.isInteger(v)?String(v):v.toFixed(1);
function homeGoals(data){
 const section=el('section','moily-stack home-goals');section.append(sectionHead('나의 목표 달성률','#activity','전체 보기','goals','flag'));
 if(data.errors?.goals){section.append(moilyLoadError({title:'목표를 불러오지 못했어요.',compact:true}));return section;}if(!Array.isArray(data.goals)){section.append(moilyLoading({label:'목표를 불러오는 중',rows:2,compact:true}));return section;}
 /* 11-31-3 one board like MY: mean progress donut + top three goals (the concept's 목표 달성률). */
 const ach=myGoalAchievement(data);
 if(!ach.count){const add=el('a','moily-button moily-button--secondary','목표 추가');add.href='#activity';add.dataset.intent='goal';section.append(moilyEmpty({icon:'flag',title:'아직 등록된 목표가 없어요.',text:'목표를 세우고 기록으로 채워 보세요.',action:add}));return section;}
 const board=link('moily-panel my-goals home-goal-board','#activity');board.dataset.intent='goals';board.setAttribute('aria-label','목표 '+ach.count+'개 평균 달성률 '+ach.percent+'%, 목표 보기');
 board.append(...moilyGoalBoard(ach));section.append(board);return section;
}
