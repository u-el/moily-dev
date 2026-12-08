import {moilyEmpty,moilyLoading,moilyLoadError} from './moily-empty.mjs?v=11-29-8';
import {moilyIsDev} from './moily-env.mjs?v=11-27-3b';
import {moilyShrinkAvatar,moilyAvatarUrl,moilyPhotoAccept,moilyPhotoMessage} from './moily-photo.mjs?v=11-28-3';
import {moilySortNotices} from './moily-notice-core.mjs?v=11-30-1';
import {moilyAsk} from './moily-ask.mjs?v=11-27-6b';
import {button} from './moily-components.mjs';
import {moilyIcs,moilyExportSchedules,moilyParseBackup} from './moily-data-core.mjs?v=11-19-1';
import {moilyIcon,moilyActivityKind,moilyClubIconName,moilyTypeIconName} from './moily-icons.mjs?v=11-29-6';
import {goalProgress,sortGoals} from './moily-goals.mjs?v=11-29-8';
import {moilyBookmarkItems} from './moily-bookmarks.mjs?v=11-29-8';
import {moilyLegacyBackup,moilyLegacyClubs} from './moily-legacy-core.mjs?v=11-18-4';
/* 11-29-9 app-style file picker: the browser's own "파일 선택 / 선택된 파일 없음" box is kept for screen readers and the keyboard only; a button-shaped label opens it. */
function filePicker(input,text,hint){const pick=document.createElement('label');pick.className='my-file-pick'+(input.disabled?' is-disabled':'');input.className='moily-sr my-file-input';
 const b=document.createElement('span');b.className='moily-button moily-button--secondary my-file-button';b.setAttribute('aria-hidden','true');b.textContent=text;input.setAttribute('aria-label',text);
 const h=document.createElement('span');h.className='moily-caption my-file-hint';h.textContent=hint;pick.append(input,b,h);return pick;}
import {nicknameProblem,cleanBio,NICK_MAX,BIO_MAX,MOILY_INTERESTS} from './moily-profile-core.mjs?v=11-26-3';
/* 11-11 My page (Figma V2 / 08 / 마이): summary, shortcuts, sync status, settings menus, trash hub and logout. */
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const paths={
 notice:'<path d="M4 10v4h3l7 4V6l-7 4z"/><path d="M17.5 9.5a3.5 3.5 0 0 1 0 5"/>',
 share:'<path d="M12 3v12M8 7l4-4 4 4"/><path d="M8 11H6v10h12V11h-2"/>',
 addsq:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.7.4-1.2.9-1.2 1.7v.4"/><path d="M12 17h.01"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 download:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
 sync:'<path d="M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5"/><path d="M18 3v4h-4M6 21v-4h4"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
 chevron:'<path d="m9 6 6 6-6 6"/>',
 chart:'<path d="M5 20V11M10 20V5M15 20v-7M20 20V9"/>',
 logout:'<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>',
 support:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-2 2-5 2"/>',
 doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'
};
function icon(name){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('class','my-icon');s.innerHTML=paths[name];return s;}
const live=x=>!x.deletedAt;
/* Sync state from Firestore snapshot metadata plus the browser's connection flag. */
/* 11-19-1 first letter for the round profile mark; 11-28-3 the profile photo instead when there is one. */
export function myInitial(name){const c=Array.from(String(name||'').trim())[0];return c?c.toUpperCase():'';}
export function myAvatar(name,size,url=''){
 const s=el('span','my-avatar'+(size?' my-avatar--'+size:'')+(url?' has-photo':''),url?'':(myInitial(name)||''));s.setAttribute('aria-hidden','true');
 if(url){const i=el('img','my-avatar-img');i.src=url;i.alt='';i.decoding='async';i.draggable=false;s.append(i);}
 else if(!myInitial(name))s.append(icon('user'));
 return s;
}
/* 11-19-2 MY summaries (pure). Shortcut counts; this year's activity by type (top 4); goal achievement (mean of progress, top 3). */
const pad2=n=>String(n).padStart(2,'0');
const todayText=()=>{const d=new Date();return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());};
const activityDay=a=>a.customValues?.completedDate||(a.completedAt?.toDate?(d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate()))(a.completedAt.toDate()):'');
export function myShortcutCounts(data,{inbox=0}={}){
 const n=x=>Array.isArray(x)?x.length:null;
 return {favorite:Array.isArray(data.clubs)?data.clubs.filter(c=>!c.deletedAt&&c.status==='active'&&c.isFavorite).length:null,
  bookmarks:Array.isArray(data.bookmarks)?moilyBookmarkItems(data).length:null,inbox:Number(inbox)||0,
  challenges:Array.isArray(data.challenges)?data.challenges.filter(c=>c.status==='active'&&!c.deletedAt).length:null,_:n};
}
export function myActivityGlance(data,today=todayText()){
 if(!Array.isArray(data.activities))return null;
 const year=today.slice(0,4),by=new Map();
 for(const a of data.activities){
  if(a.deletedAt||a.status==='cancelled'||!activityDay(a).startsWith(year))continue;
  const ty=(data.activityTypes||[]).find(x=>x.id===a.activityTypeId&&x.clubId===a.clubId),club=(data.clubs||[]).find(c=>c.id===a.clubId);
  const name=ty?.name||'활동',cur=by.get(name)||{name,count:0,kind:(k=>k==='more'?'record':k)(moilyTypeIconName(ty,club))};cur.count++;by.set(name,cur);
 }
 return [...by.values()].sort((x,y)=>y.count-x.count||x.name.localeCompare(y.name)).slice(0,4);
}
export function myGoalAchievement(data){
 if(!Array.isArray(data.goals))return null;
 const goals=data.goals.filter(g=>!g.deletedAt&&g.status!=='archived');if(!goals.length)return {percent:0,rows:[],count:0};
 const all=goals.map(g=>goalProgress(g,data)),percent=Math.round(all.reduce((s,p)=>s+p.ratio,0)/all.length*100);
 const rows=sortGoals(goals,data).slice(0,3).map(g=>{const p=goalProgress(g,data),club=g.clubId&&(data.clubs||[]).find(c=>c.id===g.clubId);return {id:g.id,title:g.title,current:p.current,target:p.target,done:p.done,kind:p.metric[4]?'hike':club?moilyClubIconName(club):'record'};});
 return {percent,rows,count:goals.length};
}
/* 11-31-3 the mean-progress donut + top 3 list, shared by MY and home. Returns [donut, list]. */
export function moilyGoalBoard(ach){
  const ns='http://www.w3.org/2000/svg',ring=document.createElementNS(ns,'svg'),mk=(attrs)=>{const c=document.createElementNS(ns,'circle');for(const [k,v] of Object.entries(attrs))c.setAttribute(k,String(v));return c;};
  ring.setAttribute('viewBox','0 0 42 42');ring.setAttribute('class','my-goal-donut');ring.setAttribute('role','img');ring.setAttribute('aria-label','목표 '+ach.count+'개 평균 달성률 '+ach.percent+'%');
  ring.append(mk({cx:21,cy:21,r:15.915,class:'my-goal-track'}));if(ach.percent>0)ring.append(mk({cx:21,cy:21,r:15.915,class:'my-goal-fill','stroke-dasharray':ach.percent+' '+(100-ach.percent),'stroke-dashoffset':25}));
  const txt=document.createElementNS(ns,'text');txt.setAttribute('x','21');txt.setAttribute('y','21.5');txt.setAttribute('class','my-goal-percent');txt.setAttribute('text-anchor','middle');txt.setAttribute('dominant-baseline','middle');txt.textContent=ach.percent+'%';ring.append(txt);
  const list=el('ul','my-goal-list');
  for(const r of ach.rows){const li=el('li','my-goal-row'),ic=el('span','my-goal-icon');ic.dataset.kind=r.kind;ic.append(moilyIcon(r.kind,{size:20}));
   const val=el('span','my-goal-value');val.append(el('strong','',r.current.toLocaleString('ko-KR')),' / '+r.target.toLocaleString('ko-KR'));
   const mark=el('span','my-goal-mark'+(r.done?' is-done':''));if(r.done)mark.append(moilyIcon('check',{size:14,label:'달성'}));
   li.append(ic,el('span','my-goal-title',r.title),val,mark);list.append(li);}
  return [ring,list];
}
export function mySyncStatus(data,online){
 const s=data.sync||{};
 if(!online)return {tone:'offline',title:'오프라인',text:'연결되면 변경 사항이 자동으로 동기화돼요.'};
 if(s.pending)return {tone:'pending',title:'동기화 중',text:'변경 사항을 서버에 저장하고 있어요.'};
 if(s.fromCache||!s.syncedAt)return {tone:'pending',title:'동기화 확인 중',text:'최신 데이터를 확인하고 있어요.'};
 const t=new Date(s.syncedAt);
 return {tone:'done',title:'동기화 완료',text:'최근 동기화 · '+String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0')};
}
function row(name,label,onClick,meta=''){
 const b=el('button','my-row');b.type='button';
 b.append(icon(name),el('span','my-row-label',label));
 if(onClick){b.append(el('span','my-row-meta',meta),el('span','my-row-chevron','›'));b.onclick=onClick;}
 else{b.disabled=true;b.append(el('span','my-row-soon','준비 중'));}
 return b;
}
/* 11-19-3 menu row (MY concept): icon, title, one-line description, meta, ›. No handler → a plain row with a note. */
function menuRow(name,label,desc,onClick,meta=''){
 const b=el(onClick?'button':'div','my-row my-menu-row'+(onClick?'':' is-static'));if(onClick){b.type='button';b.onclick=onClick;}
 const text=el('span','my-row-text');text.append(el('span','my-row-label',label));if(desc)text.append(el('span','my-row-desc',desc));
 b.append(icon(name),text);if(meta)b.append(el('span','my-row-meta',meta));if(onClick)b.append(icon('chevron'));
 return b;
}
function menuGroup(title,rows){const panel=el('section','moily-panel my-group my-menu-group');panel.setAttribute('aria-label',title);panel.append(el('h2','my-menu-title',title),...rows);return panel;}
function group(title,rows){const panel=el('section','moily-panel my-group');panel.append(el('h3','moily-caption my-group-title',title),...rows);return panel;}
function renderTrash(data,state,{go,refresh}){
 const root=el('section','moily-stack my-page');
 root.append(button('‹ MY',{variant:'secondary',onClick:()=>{state.view=null;refresh();}}),el('h2','moily-heading','휴지통'),el('p','moily-caption','삭제한 항목은 휴지통에서 복구할 수 있어요.'));
 const count=(list,test)=>Array.isArray(list)?list.filter(test).length+'개':'확인 중';
 root.append(group('항목별 휴지통',[
  row('trash','모임',()=>go('clubs-trashed'),count(data.clubs,c=>c.status==='trashed'&&!c.deletedAt)),
  row('calendar','일정',()=>go('schedule-trash'),count(data.schedules,s=>!!s.deletedAt)),
  row('download','활동 기록',()=>go('activity-trash'),count(data.activities,a=>!!a.deletedAt))
 ]));
 return root;
}
export function renderMy(data,state,{online,go,refresh,onLogout,version,api,settings,install,notify,inboxCount=0,notices=null}){
 if(state.view==='help')return renderHelp(state,{refresh,version});
 if(state.view==='notices')return renderNotices(data,state,{refresh,notices});
 if(state.view==='install'&&install)return renderInstall(state,{refresh,install});
 if(state.view==='notify'&&notify)return renderNotify(state,{refresh,notify});
 if(state.view==='display')return renderDisplay(state,{refresh,settings});
 if(state.view==='export')return renderExport(data,state,{refresh});
 if(state.view==='backup')return renderBackup(data,state,{refresh,api,online});
 if(state.view==='trash')return renderTrash(data,state,{go,refresh});
 if(state.view==='legacy')return renderLegacy(data,state,{refresh,api,online});
 if(state.view==='account')return renderAccount(data,state,{api,refresh});
 if(state.view==='withdraw'&&api?.withdraw)return renderWithdraw(data,state,{api,refresh,online});
 const root=el('section','moily-stack my-page');
 const openAccount=()=>{state.view='account';state.account=null;refresh();globalThis.scrollTo?.(0,0);};
 /* 11-19-1 profile (MY concept): round first-letter mark with a pencil, name, one-line 소개 (or interests), › to 회원 정보 관리. */
 const p=data.profile||{},nick=String(p.nickname||'').trim()||'회원';
 const prof=el('button','my-profile');prof.type='button';prof.setAttribute('aria-label',nick+', 회원 정보 관리');prof.onclick=openAccount;
 const mark=el('span','my-profile-mark');mark.append(myAvatar(nick,'lg',moilyAvatarUrl(p)));const pen=el('span','my-profile-pen');pen.setAttribute('aria-hidden','true');pen.append(icon('edit'));mark.append(pen);
 const body=el('span','my-profile-body'),interestText=(p.interests||[]).map(x=>interestLabels.find(y=>y[0]===x)?.[1]).filter(Boolean).join(' · ');
 body.append(el('span','my-profile-name',nick));
 if(String(p.bio||'').trim())body.append(el('span','my-profile-bio',String(p.bio).trim()));
 else body.append(el('span','my-profile-bio is-empty',interestText?'관심 활동 · '+interestText:'한 줄 소개를 추가해 보세요'));
 const arrow=el('span','my-profile-go');arrow.setAttribute('aria-hidden','true');arrow.append(icon('chevron'));
 prof.append(mark,body,arrow);root.append(prof);
 /* 11-19-2 shortcuts: 관심 모임 · 북마크 · 알림함 · 인증·도전 with counts. */
 const counts=myShortcutCounts(data,{inbox:typeof inboxCount==='function'?inboxCount():inboxCount});
 const tiles=el('nav','my-tiles');tiles.setAttribute('aria-label','바로가기');
 for(const [label,key,iconName,target] of [['관심 모임','favorite','crown','clubs-favorite'],['북마크','bookmarks','bookmark','bookmarks'],['알림함','inbox','bell','inbox'],['인증·도전','challenges','check','activity-certs']]){
  const b=el('button','my-tile');b.type='button';const n=counts[key],art=el('span','my-tile-icon');art.dataset.tile=key;art.append(moilyIcon(iconName,{size:24}));
  if(n)art.append(el('span','my-tile-count',n>99?'99+':String(n)));
  b.append(art,el('span','my-tile-label',label));b.setAttribute('aria-label',label+(n?' '+n+(key==='inbox'?'개 새 알림':'개'):''));b.onclick=()=>go(target);tiles.append(b);
 }
 root.append(tiles);
 /* 나의 활동 한눈에: this year by type → 기록 통계. */
 const glance=myActivityGlance(data),gSec=el('section','my-summary');
 const gHead=el('button','my-summary-head');gHead.type='button';const gMore=el('span','my-summary-more');gMore.append(icon('chevron'));gHead.append(el('h2','moily-card-title','나의 활동 한눈에'),gMore);gHead.setAttribute('aria-label','나의 활동 한눈에, 통계 보기');gHead.onclick=()=>go('activity-stats');gSec.append(gHead);
 const gBody=el('div','moily-panel my-glance');
 if(glance===null)gBody.append(moilyLoading({label:'활동을 불러오는 중',rows:1,compact:true}));
 else if(!glance.length)gBody.append(moilyEmpty({icon:'record',title:'올해 기록한 활동이 아직 없어요.',compact:true}));
 else for(const x of glance){const c=el('div','my-glance-item'),ic=el('span','my-glance-icon');ic.dataset.kind=x.kind;ic.append(moilyIcon(x.kind,{size:26}));c.append(ic,el('span','my-glance-name',x.name),el('strong','my-glance-count',x.count+'회'));gBody.append(c);}
 gSec.append(gBody);root.append(gSec);
 /* 나의 목표 달성률: mean progress donut + top 3 → 기록 목표. */
 const ach=myGoalAchievement(data),aSec=el('section','my-summary');
 const aHead=el('div','my-summary-head is-split');aHead.append(el('h2','moily-card-title','나의 목표 달성률'));
 const all=el('button','activity-more-link','전체보기');all.type='button';all.append(moilyIcon('chevron',{size:16}));all.onclick=()=>go('activity-goals');aHead.append(all);aSec.append(aHead);
 const aBody=el('div','moily-panel my-goals');
 if(ach===null)aBody.append(moilyLoading({label:'목표를 불러오는 중',rows:1,compact:true}));
 else if(!ach.count){aBody.classList.add('is-empty');aBody.append(moilyEmpty({icon:'flag',title:'아직 목표가 없어요.',text:'기록 → 목표에서 목표를 만들어 보세요.',compact:true}));}
 else aBody.append(...moilyGoalBoard(ach));
 aSec.append(aBody);root.append(aSec);
 const edit=button('프로필 수정',{variant:'secondary',onClick:openAccount});edit.classList.add('my-edit-profile');edit.replaceChildren(icon('edit'),'프로필 수정');root.append(edit);
 /* Sync: a slim line only while offline, saving or checking; nothing when everything is saved. */
 const sync=mySyncStatus(data,online),card=el('p','my-sync my-sync-line my-sync-'+sync.tone);card.setAttribute('role','status');
 if(sync.tone!=='done'){card.append(icon('sync'),el('strong','',sync.title),el('span','',' · '+sync.text));root.append(card);}
 /* 11-19-3 menu groups (decision 6). */
 const view=(v,extra={})=>()=>{Object.assign(state,{view:v},extra);refresh();globalThis.scrollTo?.(0,0);};
 const mine=[menuRow('user','회원 정보 관리','프로필, 닉네임, 소개, 로그인 방법',view('account',{account:null})),menuRow('monitor','화면 및 테마','테마, 홈 카드 배치',view('display'))];
 mine.push(notify?menuRow('bell','알림 설정','다가오는 일정 알림',view('notify',{notifyMsg:''}),notify.prefs().enabled?'켜짐':''):menuRow('bell','알림 설정','이 기기에서는 쓸 수 없어요',null));
 /* 11-29-15 an installed app has nothing to install: the row goes. */
 if(install&&!install.info().installed)mine.push(menuRow('download','앱으로 설치','홈 화면에 모일리 추가',view('install',{installMsg:''})));
 root.append(menuGroup('나의 모일리',mine));
 root.append(menuGroup('활동 및 데이터',[menuRow('chart','나의 활동 통계','월별 · 연간 활동 리포트',()=>go('activity-stats')),menuRow('calendar','외부 캘린더','일정을 캘린더 파일(.ics)로 내보내기',view('export',{exportMsg:''})),menuRow('download','백업 및 복원','모든 기록을 파일로 저장하고 되돌리기',view('backup',{backup:null})),menuRow('sync','기존 기록 가져오기','오르내림 캘린더 기록 옮기기',view('legacy',{legacy:null})),menuRow('trash','휴지통','지운 모임 · 일정 · 기록 복구',view('trash'))]));
 const logout=menuRow('logout',state.loggingOut?'로그아웃 중…':'로그아웃','',async()=>{
  if(state.loggingOut||!await moilyAsk('로그아웃할까요?\n이 기기에 저장된 모일리 데이터도 함께 지워져요.'))return;
  state.loggingOut=true;refresh();
  try{await onLogout();}catch{state.loggingOut=false;state.message='로그아웃하지 못했어요. 다시 시도해 주세요.';refresh();}
 });logout.disabled=!!state.loggingOut;logout.classList.add('my-logout');
 root.append(menuGroup('고객지원',[/* 11-27-2 고객센터 = mail to the contact address; 이용약관 · 개인정보 처리방침 pages. 11-29-14 자주 묻는 질문 first; the mail carries version and device. */noticeRow(notices,view('notices',{noticeId:null,noticeSeenBefore:undefined,noticeEdit:null})),menuRow('help','자주 묻는 질문','모일리 사용 방법',view('help')),menuRow('support','문의하기',moilySupportEmail,()=>{location.href=moilySupportMail(version);}),menuRow('doc','이용약관','서비스 이용 조건',()=>{location.href='moily-terms.html';}),menuRow('doc','개인정보 처리방침','어떤 정보를 어떻게 다루는지',()=>{location.href='moily-privacy.html';}),menuRow('info','버전','moily. '+version+(moilyIsDev()?' · 개발 사이트':''),null),logout]));
 if(state.message){const m=el('p','moily-caption',state.message);m.setAttribute('role','status');root.append(m);}
 return root;
}
/* 11-11-2 account management. a = state.account: {info, consent (undefined = loading), loadError, nickname, interests, dirty, busy flags, messages}. */
const interestLabels=MOILY_INTERESTS;
const linkErrors={'auth/credential-already-in-use':'이미 다른 모일리 계정에 연결되어 있어요. 기존 계정과 기록은 변경하지 않았어요.','auth/email-already-in-use':'다른 계정에서 사용 중인 인증 정보예요. 자동으로 합치지 않아요.','auth/provider-already-linked':'이미 연결된 로그인 방법이에요.','auth/popup-closed-by-user':'연결을 취소했어요.','auth/popup-blocked':'팝업을 허용한 후 다시 시도해 주세요.','auth/requires-recent-login':'보안을 위해 다시 로그인한 후 연결해 주세요.'};
const dateText=v=>{const d=v?.toDate?.()||(v?new Date(v):null);return d&&!isNaN(d)?d.getFullYear()+'년 '+(d.getMonth()+1)+'월 '+d.getDate()+'일':'확인 중';};
export function renderAccount(data,state,{api,refresh}){
 const a=state.account||={};
 const root=el('section','moily-stack my-page my-account');
 root.append(button('‹ MY',{variant:'secondary',onClick:()=>{state.view=null;refresh();}}),el('h2','moily-heading','회원 정보 관리'));
 const load=()=>{if(a.loading)return;a.loading=true;Promise.all([api.info(),api.consent()]).then(([info,consent])=>{a.info=info;a.consent=consent;a.loadError=false;},()=>{a.loadError=true;}).finally(()=>{a.loading=false;refresh();});};
 if(a.info===undefined&&!a.loadError)load();
 // Profile
 const profile=data.profile;
 if(!a.dirty&&profile){a.nickname=profile.nickname||'';a.interests=[...(profile.interests||[])];a.bio=profile.bio||'';}
 const form=el('section','moily-panel moily-stack my-form');form.append(el('h3','moily-card-title','프로필'));
 /* 11-28-3 프로필 사진: picked → shrunk to a 512px square on the device → saved at once (apart from 프로필 저장). */
 const photoUrl=moilyAvatarUrl(profile),prow=el('div','my-photo-row'),pact=el('div','my-photo-actions');
 const pfile=el('input','my-photo-input');pfile.type='file';pfile.accept=moilyPhotoAccept;pfile.hidden=true;pfile.tabIndex=-1;pfile.setAttribute('aria-hidden','true');
 const setPhoto=async blobOrNull=>{a.photoBusy=true;a.photoMsg='';refresh();
  try{await api.setPhoto(blobOrNull);a.photoMsg=blobOrNull?'프로필 사진을 바꿨어요.':'프로필 사진을 뺐어요.';}
  catch(e){a.photoMsg=moilyPhotoMessage(e)||'사진을 저장하지 못했어요. 연결 상태를 확인해 주세요.';}
  a.photoBusy=false;refresh();};
 pfile.onchange=async()=>{const f=pfile.files?.[0];pfile.value='';if(!f||a.photoBusy)return;
  if(!navigator.onLine){a.photoMsg=moilyPhotoMessage({code:'moily/photo-offline'});refresh();return;}
  a.photoBusy=true;a.photoMsg='사진 준비 중…';refresh();let blob;
  try{blob=await moilyShrinkAvatar(f);}catch(e){a.photoBusy=false;a.photoMsg=moilyPhotoMessage(e)||'이 사진은 쓸 수 없어요.';refresh();return;}
  a.photoBusy=false;await setPhoto(blob);};
 const pick=button(a.photoBusy?'저장 중…':(photoUrl?'사진 바꾸기':'사진 추가'),{variant:'secondary',onClick:()=>{if(!a.photoBusy&&profile)pfile.click();}});
 pick.disabled=!!a.photoBusy||!profile;pact.append(pick);
 if(photoUrl){const rm=button('사진 빼기',{variant:'secondary',onClick:()=>{if(!a.photoBusy)setPhoto(null);}});rm.disabled=!!a.photoBusy;pact.append(rm);}
 const phmsg=el('p','moily-caption my-photo-msg',a.photoMsg||'');phmsg.setAttribute('role','status');
 prow.append(myAvatar(a.nickname||profile?.nickname,'lg',photoUrl),pact,pfile);
 form.append(el('span','moily-caption','프로필 사진 (선택)'),prow,phmsg);
 const nameWrap=el('label','moily-field'),name=el('input','moily-input'),count=el('span','moily-caption',String(Array.from((a.nickname||'').trim()).length)+'/'+NICK_MAX);
 name.maxLength=20;name.value=a.nickname||'';name.disabled=!!a.savingProfile||!profile;
 name.oninput=()=>{a.nickname=name.value;a.dirty=true;count.textContent=Array.from(name.value.trim()).length+'/'+NICK_MAX;};
 nameWrap.append(el('span','moily-caption','닉네임'),name,count);
 const bioWrap=el('label','moily-field'),bio=el('input','moily-input'),bioCount=el('span','moily-caption',String((a.bio||'').trim().length)+'/40');
 bio.maxLength=40;bio.value=a.bio||'';bio.placeholder='예: 산과 여행, 새로운 도전을 좋아해요';bio.disabled=!!a.savingProfile||!profile;
 bio.oninput=()=>{a.bio=bio.value;a.dirty=true;bioCount.textContent=bio.value.trim().length+'/40';};
 bioWrap.append(el('span','moily-caption','한 줄 소개'),bio,bioCount);
 const interests=el('fieldset','my-interests');interests.append(el('legend','moily-caption','관심 활동'));
 for(const [value,label] of interestLabels){
  const l=el('label','my-check'),c=document.createElement('input');c.type='checkbox';c.checked=(a.interests||[]).includes(value);c.disabled=!!a.savingProfile||!profile;
  c.onchange=()=>{a.interests=c.checked?[...new Set([...(a.interests||[]),value])]:(a.interests||[]).filter(x=>x!==value);a.dirty=true;};
  l.append(c,el('span','',label));interests.append(l);
 }
 const pmsg=el('p','moily-caption',a.profileMsg||'');pmsg.setAttribute('role','status');
 const save=button(a.savingProfile?'저장 중…':'프로필 저장',{onClick:async()=>{
  const nick=String(a.nickname||'').trim();
  if(a.savingProfile)return;
  /* 11-20-3: a changed name follows the sign-up rule (2~12, 한글 · 영문 · 숫자); an unchanged older name stays. */
  const problem=nick===String(profile?.nickname||'').trim()&&nick?'':nicknameProblem(nick);
  if(problem){a.profileMsg=problem;refresh();return;}
  if(cleanBio(a.bio).length>BIO_MAX){a.profileMsg='소개는 '+BIO_MAX+'자까지 쓸 수 있어요.';refresh();return;}
  a.savingProfile=true;a.profileMsg='';refresh();
  try{await api.saveProfile(nick,a.interests||[],cleanBio(a.bio));a.dirty=false;a.profileMsg='프로필을 저장했어요.';}
  catch{a.profileMsg='저장하지 못했어요. 연결 상태를 확인해 주세요.';}
  a.savingProfile=false;refresh();
 }});save.disabled=!!a.savingProfile||!profile;
 form.append(nameWrap,bioWrap,interests,save,pmsg);root.append(form);
 // Sign-in methods
 const logins=el('section','moily-panel moily-stack my-form');logins.append(el('h3','moily-card-title','로그인 방법'));
 const providers=a.info?.providers||[];
 for(const [kind,id,label] of [['google','google.com','Google'],['kakao','oidc.kakao','카카오']]){
  const linked=providers.find(p=>p.id===id),line=el('div','my-login');
  line.append(el('span','my-login-name',label),el('span','moily-caption',a.info===undefined?'확인 중':linked?'연결됨'+(linked.email?' · '+linked.email:''):'연결되지 않음'));
  if(a.info&&!linked){
   const b=button(a.linking===kind?'연결 중…':label+' 연결',{variant:'secondary',onClick:async()=>{
    if(a.linking||!await moilyAsk('현재 모일리 계정에 '+label+' 로그인 방법을 추가할까요? 기존 기록은 그대로 유지돼요.'))return;
    a.linking=kind;a.linkMsg='';refresh();
    try{await api.link(kind);a.info=await api.info();a.linkMsg=label+' 연결이 완료됐어요.';}
    catch(e){a.linkMsg=linkErrors[e?.code]||'연결하지 못했어요. 새로고침 후 다시 시도해 주세요.';}
    a.linking=null;refresh();
   }});b.disabled=!!a.linking;line.append(b);
  }
  logins.append(line);
 }
 const lmsg=el('p','moily-caption',a.linkMsg||'');lmsg.setAttribute('role','status');
 logins.append(el('p','moily-caption','이미 다른 모일리 계정에 연결된 로그인 방법은 연결할 수 없어요. 기록은 자동으로 합쳐지거나 삭제되지 않아요.'),lmsg);
 root.append(logins);
 // Optional marketing choice
 const consent=el('section','moily-panel moily-stack my-form');consent.append(el('h3','moily-card-title','정보 수신 동의'));
 if(a.consent===undefined&&!a.loadError)consent.append(el('p','moily-caption','불러오는 중…'));
 else if(!a.consent)consent.append(el('p','moily-caption',a.loadError?'동의 정보를 불러오지 못했어요.':'동의 기록이 없어요.'));
 else{
  const l=el('label','my-check'),c=document.createElement('input');c.type='checkbox';c.checked=!!a.consent.marketingAccepted;c.disabled=!!a.marketingBusy;
  c.onchange=async()=>{
   const next=c.checked;a.marketingBusy=true;a.marketingMsg='';refresh();
   try{await api.setMarketing(next);a.consent={...a.consent,marketingAccepted:next};a.marketingMsg=next?'이벤트·혜택 알림 수신에 동의했어요.':'이벤트·혜택 알림 수신을 해제했어요.';}
   catch{a.marketingMsg='변경하지 못했어요. 다시 시도해 주세요.';}
   a.marketingBusy=false;refresh();
  };
  l.append(c,el('span','','이벤트·혜택 알림 받기 (선택)'));
  const mmsg=el('p','moily-caption',a.marketingMsg||'');mmsg.setAttribute('role','status');
  consent.append(l,el('p','moily-caption','서비스 이용약관과 개인정보 처리방침 동의는 필수라 여기서 바꿀 수 없어요.'),mmsg);
 }
 root.append(consent);
 // Account facts
 const facts=el('section','moily-panel moily-stack my-form');facts.append(el('h3','moily-card-title','계정 정보'));
 for(const [label,value] of [['가입일',dateText(profile?.createdAt||a.info?.createdAt)],['최근 로그인',a.info?dateText(a.info.lastSignInAt):'확인 중']]){
  const r=el('div','schedule-detail-row');r.append(el('span','moily-caption',label),el('p','',value));facts.append(r);
 }
 facts.append(api.withdraw?row('shield','회원 탈퇴',()=>{state.view='withdraw';state.withdraw=null;refresh();}):row('shield','회원 탈퇴',null));
 root.append(facts);
 if(a.loadError)root.append(button('다시 불러오기',{variant:'secondary',onClick:()=>{a.loadError=false;a.info=undefined;a.consent=undefined;refresh();}}));
 return root;
}
/* 11-14-2 회원 탈퇴 (decision: delete at once). Says what goes and what stays, offers a backup first, and needs
   "탈퇴" typed; the tap then opens the sign-in popup (a recent sign-in is required), so there is no confirm dialog in between. */
const withdrawSteps={start:'기록을 지울 준비를 하고 있어요…',photos:'사진을 지우는 중…',data:'기록을 지우는 중…',device:'이 기기에 저장된 데이터를 정리하는 중…',account:'로그인 계정을 삭제하는 중…'};
function renderWithdraw(data,state,{api,refresh,online}){
 const w=state.withdraw||={typed:'',busy:false,msg:'',done:false};
 const root=el('section','moily-stack my-page my-withdraw');
 root.append(button('‹ 회원 정보 관리',{variant:'secondary',onClick:()=>{if(w.busy)return;state.view='account';state.account=null;refresh();}}),el('h2','moily-heading','회원 탈퇴'));
 if(w.done){const p=el('section','moily-panel moily-stack my-form');p.append(el('p','','탈퇴가 끝났어요. 그동안 moily.를 이용해 주셔서 고마워요.'),el('p','moily-caption','잠시 후 첫 화면으로 이동해요.'));root.append(p);return root;}
 const count=list=>Array.isArray(list)?list.length:0; // everything is deleted, the trash included
 const gone=el('section','moily-panel moily-stack my-form');
 gone.append(el('h3','moily-card-title','탈퇴하면 지워지는 것'));
 const ul=el('ul','my-install-steps');
 for(const t of ['모임 '+count(data.clubs)+'개, 일정 '+count(data.schedules)+'개, 활동 기록 '+count(data.activities)+'개, 목표 '+count(data.goals)+'개, 인증 '+count(data.certifications)+'개 (휴지통 포함 전부)','프로필, 동의 내역, 화면·알림 설정','내가 만든 공유 링크 (받은 사람도 더 이상 볼 수 없어요)','moily. 로그인 계정 (Google·카카오 연결)'])ul.append(el('li','',t));
 gone.append(ul,el('p','','지운 기록은 되돌릴 수 없어요.'));
 const stay=el('section','moily-panel moily-stack my-form');
 stay.append(el('h3','moily-card-title','지워지지 않는 것'),el('p','moily-caption','예전 오르내림 캘린더의 기록(별도 서비스), 이미 내려받은 백업 파일과 캘린더(.ics) 파일, Google·카카오 계정 자체.'));
 const backup=button(w.saving?'백업 파일 만드는 중…':'백업 파일 먼저 받기',{variant:'secondary',onClick:async()=>{
  if(w.saving||w.busy)return;w.saving=true;w.msg='';refresh();
  try{const file=await api.backup();saveFile('moily-backup-'+localDay().replace(/-/g,'')+'.json',JSON.stringify(file,null,1),'application/json');w.msg='백업 파일을 받았어요.';}
  catch{w.msg='백업 파일을 만들지 못했어요. 연결 상태를 확인해 주세요.';}
  w.saving=false;refresh();
 }});backup.disabled=!!w.saving||!!w.busy||!online;stay.append(backup);
 const confirmBox=el('section','moily-panel moily-stack my-form');
 const l=el('label','moily-field'),input=document.createElement('input');input.className='moily-input';input.value=w.typed;input.maxLength=10;input.setAttribute('autocomplete','off');input.disabled=!!w.busy;
 l.append(el('span','moily-caption','확인을 위해 "탈퇴"를 입력해 주세요.'),input);
 const go=button(w.busy?(w.step||'진행 중…'):'탈퇴하기',{onClick:async()=>{
  if(w.busy||w.typed.trim()!=='탈퇴'||!online)return;
  w.busy=true;w.msg='';w.step='다시 로그인해 주세요…';refresh();
  try{await api.withdraw((step,done,all)=>{w.step=(withdrawSteps[step]||'진행 중…')+(all?' '+done+'/'+all:'');refresh();});w.done=true;w.busy=false;refresh();setTimeout(()=>api.withdrawn?.(),2500);}
  catch(e){w.busy=false;w.msg=e?.code==='auth/popup-closed-by-user'||e?.code==='auth/cancelled-popup-request'||e?.code==='auth/user-mismatch'?(e.code==='auth/user-mismatch'?'지금 로그인한 계정과 다른 계정을 골랐어요. 같은 계정으로 다시 시도해 주세요.':'로그인을 취소해 탈퇴하지 않았어요.')
   :e?.code==='auth/popup-blocked'?'로그인 창이 차단됐어요. 팝업을 허용한 뒤 다시 눌러 주세요.'
   :'탈퇴를 마치지 못했어요. 다시 누르면 남은 항목부터 이어서 지워요.';refresh();}
 }});
 go.classList.add('my-logout');go.disabled=!!w.busy||!online||w.typed.trim()!=='탈퇴';
 input.oninput=()=>{w.typed=input.value;go.disabled=!!w.busy||!online||w.typed.trim()!=='탈퇴';};
 confirmBox.append(l,go);if(!online)confirmBox.append(el('p','moily-caption','오프라인에서는 탈퇴할 수 없어요.'));
 root.append(gone,stay,confirmBox,status(w.msg));
 return root;
}
/* 11-13-5 schedule reminders (no server): on/off and lead time for this device, and the device's notification
   permission. Reminders come while the app is open or when it is opened again; never while it is closed. */
function renderNotify(state,{refresh,notify}){
 const root=el('section','moily-stack my-page my-notify');
 root.append(button('‹ MY',{variant:'secondary',onClick:()=>{state.view=null;refresh();}}),el('h2','moily-heading','알림 설정'));
 const prefs=notify.prefs(),support=notify.support();
 const panel=el('section','moily-panel moily-stack my-form');
 panel.append(el('h3','moily-card-title','다가오는 일정 알림'),
  el('p','moily-caption','예정 일정이 다가오면 알려 줘요. 앱을 열어 둔 동안이나 다시 열 때 확인해서 알려 주고, 앱이 완전히 꺼져 있을 때는 오지 않아요.'));
 const on=el('label','my-check'),box=document.createElement('input');box.type='checkbox';box.checked=prefs.enabled;
 box.onchange=async()=>{
  notify.save({...prefs,enabled:box.checked});state.notifyMsg=box.checked?'일정 알림을 켰어요.':'일정 알림을 껐어요.';
  if(box.checked&&support.system&&support.permission==='default'){const p=await notify.ask();state.notifyMsg=p==='granted'?'일정 알림을 켰어요. 휴대폰 알림으로 받아요.':'일정 알림을 켰어요. 휴대폰 알림이 허용되지 않아 앱 안에서 알려 줘요.';}
  refresh();
 };
 on.append(box,el('span','','알림 받기'));panel.append(on);
 panel.append(labeledSelect('알림 시점',notify.leads.map(([m,t])=>[String(m),t]),String(prefs.lead),v=>{notify.save({...prefs,lead:Number(v)});state.notifyMsg='알림 시점을 바꿨어요.';refresh();}));
 panel.append(el('p','moily-caption','시간을 정하지 않은 일정은 그날 오전 9시를 기준으로 알려 줘요. 예정 상태인 일정만 알려 줘요.'));
 root.append(panel);
 const device=el('section','moily-panel moily-stack my-form');device.append(el('h3','moily-card-title','이 기기의 알림'));
 if(support.reason==='ios-browser'){
  device.append(el('p','moily-caption','iPhone·iPad는 홈 화면에 추가한 moily. 앱에서만 휴대폰 알림을 받을 수 있어요. 지금은 앱 안에서만 알려 줘요.'));
  device.append(button('앱으로 설치 안내 보기',{variant:'secondary',onClick:()=>{state.view='install';state.installMsg='';refresh();}}));
 }else if(!support.system)device.append(el('p','moily-caption','이 브라우저는 휴대폰·컴퓨터 알림을 지원하지 않아요. 앱 안에서 알려 줘요.'));
 else if(support.permission==='granted')device.append(el('p','','휴대폰·컴퓨터 알림이 허용되어 있어요.'));
 else if(support.permission==='denied')device.append(el('p','moily-caption','이 기기에서 moily. 알림이 꺼져 있어요. 기기나 브라우저 설정에서 알림을 허용하면 받을 수 있고, 그 전까지는 앱 안에서 알려 줘요.'));
 else device.append(el('p','moily-caption','알림을 허용하면 다른 앱을 보고 있을 때도 알림이 떠요.'),button('알림 허용하기',{variant:'secondary',onClick:async()=>{const p=await notify.ask();state.notifyMsg=p==='granted'?'알림을 허용했어요.':'알림이 허용되지 않았어요.';refresh();}}));
 device.append(button('알림 미리 보기',{variant:'secondary',onClick:async()=>{await notify.test();state.notifyMsg='미리 보기 알림을 보냈어요.';refresh();}}));
 root.append(device,status(state.notifyMsg));
 return root;
}
/* 11-13-2 install as an app: the browser's own dialog where it exists (Chrome, Edge, Samsung Internet),
   otherwise the steps for that platform (iPhone/iPad: Share → 홈 화면에 추가). */
function installArt(...parts){const a=el('span','my-install-art');a.setAttribute('aria-hidden','true');a.append(...parts);return a;}
function renderInstall(state,{refresh,install}){
 const root=el('section','moily-stack my-page my-install');
 root.append(button('‹ MY',{variant:'secondary',onClick:()=>{state.view=null;refresh();}}),el('h2','moily-heading','앱으로 설치'));
 const info=install.info(),panel=el('section','moily-panel moily-stack my-form');
 panel.append(el('p','moily-caption','홈 화면에 moily. 아이콘을 두고 앱처럼 열 수 있어요. 주소창 없이 전체 화면으로 열리고, 인터넷이 끊겨도 마지막으로 불러온 일정과 기록을 볼 수 있어요.'));
 if(info.installed){panel.append(el('p','my-export-count','이미 앱으로 설치되어 있어요.'),el('p','moily-caption','홈 화면이나 앱 목록의 moily. 아이콘으로 열면 돼요.'));}
 else if(info.canPrompt){
  const b=button(state.installing?'설치 창 여는 중…':'앱 설치하기',{onClick:async()=>{
   if(state.installing)return;state.installing=true;state.installMsg='';refresh();
   const r=await install.prompt();state.installing=false;
   state.installMsg=r==='accepted'?'설치했어요. 홈 화면이나 앱 목록에서 moily.를 열어 보세요.':r==='dismissed'?'설치를 취소했어요. 언제든 다시 설치할 수 있어요.':'지금은 설치 창을 열 수 없어요. 아래 방법으로 설치해 주세요.';
   refresh();
  }});b.disabled=!!state.installing;panel.append(b);
 }
 const steps=info.platform==='ios'?(info.iosSafari?['화면 아래(아이패드는 위)의 공유 버튼을 눌러요.','"홈 화면에 추가"를 눌러요. 안 보이면 목록을 위로 밀어요.','오른쪽 위 "추가"를 누르면 홈 화면에 moily.가 생겨요.']
   :['주소창 옆이나 메뉴의 공유 버튼을 눌러요.','"홈 화면에 추가"를 눌러요. 목록에 없으면 Safari에서 이 주소를 열어 주세요.','"추가"를 누르면 홈 화면에 moily.가 생겨요.'])
  :info.platform==='android'?['브라우저 오른쪽 위 메뉴(⋮)를 눌러요.','"앱 설치" 또는 "홈 화면에 추가"를 눌러요.','"설치"를 누르면 홈 화면과 앱 목록에 moily.가 생겨요.']
  :['Chrome·Edge: 주소창 오른쪽의 설치 아이콘을 누르거나, 메뉴 → "앱 설치"(또는 "앱 → 이 사이트를 앱으로 설치")를 눌러요.','Mac Safari: 메뉴 막대의 파일 → "Dock에 추가"를 눌러요.','설치한 뒤에는 앱 목록이나 Dock에서 moily.를 열 수 있어요.'];
 if(!info.installed){
  const how=el('section','moily-panel moily-stack my-form');
  how.append(el('h3','moily-card-title',info.canPrompt?'버튼이 안 되면':(info.platform==='ios'?'iPhone·iPad에서 설치하기':info.platform==='android'?'Android에서 설치하기':'컴퓨터에서 설치하기')));
  /* 11-29-15 iPhone · iPad: each step shows what to look for (공유 버튼, 홈 화면에 추가 줄, 추가). */
  const pics=info.platform==='ios'?[installArt(icon('share'),el('span','','공유')),installArt(el('span','','홈 화면에 추가'),icon('addsq')),installArt(el('span','my-install-art-add','추가'))]:[];
  const ol=el('ol','my-install-steps');steps.forEach((s,i)=>{const li=el('li','',s);if(pics[i])li.append(pics[i]);ol.append(li);});how.append(ol);
  root.append(panel,how);
 }else root.append(panel);
 root.append(status(state.installMsg));
 return root;
}
/* 11-11-3 display settings: the shell's live theme and per-device layout controls are mounted here (handlers stay in the shell). */
function renderDisplay(state,{refresh,settings}){
 const root=el('section','moily-stack my-page my-display');
 root.append(button('‹ MY',{variant:'secondary',onClick:()=>{state.view=null;refresh();}}),el('h2','moily-heading','화면 및 테마'));
 if(settings)root.append(settings);else root.append(el('p','moily-caption','설정을 불러오지 못했어요. 새로고침해 주세요.'));
 const notice=el('section','moily-panel moily-stack my-form');notice.append(el('h3','moily-card-title','알림'),el('p','moily-caption','다가오는 일정 알림은 마이 → 알림 설정에서 켤 수 있어요.'),row('bell','알림 설정',()=>{state.view='notify';state.notifyMsg='';refresh();}));
 root.append(notice);
 return root;
}
/* 11-11-4 data management: calendar file export and backup / restore. */
const collectionLabels={clubs:'모임',activityTypes:'활동 종류',customFields:'사용자 항목',goals:'목표',schedulesV2:'일정',activities:'활동 기록',certifications:'인증',challenges:'인증·도전'};
const localDay=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function saveFile(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
/* 11-29-14 고객지원: 자주 묻는 질문 (#my/help) and a 문의하기 mail that already carries the app version and device. */
export const moilyFaq=Object.freeze([
 ['모일리는 어떤 앱인가요?','모임 일정, 활동 기록, 인증 · 도전, 목표를 한곳에 모아 관리하는 앱이에요. 등산 · 러닝처럼 함께하는 모임을 위해 만들었어요.'],
 ['모임은 어떻게 만드나요?','아래 모임 탭에서 오른쪽 위 + 버튼을 누르거나, 홈의 빠른 등록 → 모임 추가를 눌러 주세요.'],
 ['일정은 어떻게 등록하나요?','캘린더 탭의 + 버튼이나 홈의 빠른 등록 → 일정 등록에서 추가할 수 있어요. 반복 일정도 만들 수 있어요.'],
 ['다른 사람에게 일정을 보여 줄 수 있나요?','일정을 열고 일정 공유에서 공유 링크를 만들 수 있어요. 공유는 언제든 멈출 수 있어요.'],
 ['일정 알림은 어떻게 받나요?','MY → 알림 설정에서 켤 수 있어요. 휴대폰이나 브라우저에서 알림을 허용해야 받을 수 있어요.'],
 ['앱처럼 설치할 수 있나요?','MY → 앱으로 설치에서 이 기기에 맞는 방법을 안내해 드려요. 설치하면 홈 화면에서 바로 열 수 있어요.'],
 ['지운 모임이나 일정을 되살릴 수 있나요?','MY → 휴지통에서 지운 모임 · 일정 · 기록을 되돌릴 수 있어요. 휴지통에서 완전히 지운 항목은 되살릴 수 없어요.'],
 ['기록을 따로 보관할 수 있나요?','MY → 백업 및 복원에서 모든 기록을 파일로 저장하고, 나중에 그 파일로 되돌릴 수 있어요. 외부 캘린더에서는 일정을 캘린더 파일(.ics)로 내보낼 수 있어요.'],
 ['오르내림 캘린더 기록을 옮길 수 있나요?','MY → 기존 기록 가져오기에서 오르내림 캘린더 백업 파일이나 예전 계정의 기록을 가져올 수 있어요.'],
 ['탈퇴하면 어떻게 되나요?','MY → 회원 정보 관리 → 회원 탈퇴에서 할 수 있어요. 계정과 모든 기록이 지워지고 되돌릴 수 없으니, 먼저 백업해 두는 걸 권해요.']
]);
export const moilySupportEmail='uel.shyoo@gmail.com';
export function moilySupportMail(version,device=globalThis.navigator?.userAgent||''){
 const body='문의 내용을 적어 주세요.\n\n\n\n---\n모일리 버전: '+(version||'-')+'\n기기: '+String(device).slice(0,160);
 return 'mailto:'+moilySupportEmail+'?subject='+encodeURIComponent('[모일리 문의]')+'&body='+encodeURIComponent(body);
}
function renderHelp(state,{refresh,version}){
 const root=backBar(state,refresh,'자주 묻는 질문','my-help');
 const list=el('section','moily-panel my-faq');
 moilyFaq.forEach(([q,a])=>{const d=document.createElement('details');d.className='my-faq-item';const s=document.createElement('summary');s.className='my-faq-q';s.append(el('span','',q),icon('chevron'));d.append(s,el('p','my-faq-a',a));list.append(d);});
 const more=el('section','moily-panel moily-stack my-faq-more');
 const mail=el('a','moily-button','문의하기');mail.href=moilySupportMail(version);
 more.append(el('h3','moily-card-title','찾는 답이 없나요?'),el('p','moily-caption','메일로 문의해 주시면 확인하고 답장 드릴게요. 앱 버전과 기기 정보는 메일에 자동으로 적혀요.'),mail);
 root.append(list,more);return root;
}
/* 11-30-2 공지사항 for members: MY → 고객지원 → 공지사항 (#my/notices); a notice opens in the same view (state.noticeId).
   notices = {unread(), lastSeen(), markSeen()} from the shell; the list marks everything as seen when it is shown. */
function noticeRow(notices,onClick){
 const n=notices?.unread?.()||0,r=menuRow('notice','공지사항',n?'새 공지 '+n+'개':'모일리 소식과 안내',onClick,n?'N':'');
 if(n){r.querySelector('.my-row-meta')?.classList.add('my-row-new');r.setAttribute('aria-label','공지사항, 새 공지 '+n+'개');}
 return r;
}
const noticeMs=v=>v?.toMillis?.()??0;
export function moilyNoticeDate(v){const ms=noticeMs(v);if(!ms)return '';const d=new Date(ms);return d.getFullYear()+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+String(d.getDate()).padStart(2,'0');}
/* 11-30-3 admin: write, edit, publish, unpublish, delete. */
export const moilyNoticeErrors={'moily/notice-title':'제목을 적어 주세요.','moily/notice-title-long':'제목은 40자까지 쓸 수 있어요.','moily/notice-body':'본문을 적어 주세요.','moily/notice-body-long':'본문은 2,000자까지 쓸 수 있어요.','moily/notice-offline':'인터넷에 연결된 뒤 다시 시도해 주세요.','moily/notice-gone':'이미 지워진 공지예요.','permission-denied':'관리자만 공지를 쓰고 고칠 수 있어요.'};
const noticeError=e=>moilyNoticeErrors[e?.code]||'저장하지 못했어요. 다시 시도해 주세요.';
function noticeEditor(state,{refresh,notices}){
 const e=state.noticeEdit;e.drawn=true;
 const root=el('section','moily-stack my-page my-notice-edit');
 const msg=el('p','moily-caption my-notice-msg');msg.setAttribute('role','status');
 const dirty=()=>title.value!==e.title0||body.value!==e.body0||pin.checked!==e.pinned0;
 const back=button('‹ 취소',{variant:'secondary',onClick:async()=>{if(e.busy)return;if(dirty()&&!await moilyAsk('작성 중인 내용을 버릴까요?',{ok:'버리기',cancel:'계속 쓰기'}))return;state.noticeEdit=null;refresh();globalThis.scrollTo?.(0,0);}});
 root.append(back,el('h2','moily-heading',e.id?'공지 수정':'새 공지'));
 const form=el('section','moily-panel moily-stack my-form my-notice-form');
 const field=(label,input,max)=>{const l=el('label','moily-field');const head=el('span','my-notice-field-head');const count=el('span','moily-caption');const sync=()=>{count.textContent=input.value.length+'/'+max;};head.append(el('span','moily-caption',label),count);input.addEventListener('input',sync);sync();l.append(head,input);return l;};
 const title=document.createElement('input');title.className='moily-input';title.type='text';title.maxLength=40;title.value=e.title;title.placeholder='예: 12월 정기 점검 안내';
 const body=document.createElement('textarea');body.className='moily-input my-notice-textarea';body.maxLength=2000;body.rows=10;body.value=e.body;body.placeholder='회원에게 알릴 내용을 적어 주세요.';
 title.oninput=()=>{e.title=title.value;};body.oninput=()=>{e.body=body.value;};
 const pinBox=el('label','my-check');const pin=document.createElement('input');pin.type='checkbox';pin.checked=e.pinned;pin.onchange=()=>{e.pinned=pin.checked;};pinBox.append(pin,el('span','','맨 위에 고정'));
 form.append(field('제목',title,40),field('본문',body,2000),pinBox,el('p','moily-caption',e.status==='published'?'게시 중인 공지예요. 저장하면 회원에게 바로 바뀌어 보여요.':'임시 저장한 공지는 관리자만 볼 수 있어요.'));
 const row=el('div','my-notice-actions');
 const go=async publish=>{
  if(e.busy)return;
  if(publish===true&&!await moilyAsk('이 공지를 게시할까요?\n모든 회원에게 바로 보여요.',{ok:'게시하기'}))return;
  e.busy=true;row.querySelectorAll('button').forEach(b=>b.disabled=true);msg.textContent='저장하는 중…';
  try{await notices.save(e.id,{title:title.value,body:body.value,pinned:pin.checked},publish);state.noticeEdit=null;state.noticeId=null;refresh();globalThis.scrollTo?.(0,0);}
  catch(err){e.busy=false;row.querySelectorAll('button').forEach(b=>b.disabled=false);msg.textContent=noticeError(err);}
 };
 if(e.status==='published')row.append(button('저장',{onClick:()=>go(null)}));
 else row.append(button('임시 저장',{variant:'secondary',onClick:()=>go(false)}),button('게시하기',{onClick:()=>go(true)}));
 form.append(row,msg);root.append(form);
 return root;
}
function noticeAdminActions(n,state,{refresh,notices}){
 const row=el('div','my-notice-actions'),msg=el('p','moily-caption my-notice-msg');msg.setAttribute('role','status');
 const run=async(ask,opts,work)=>{if(!await moilyAsk(ask,opts))return;row.querySelectorAll('button').forEach(b=>b.disabled=true);msg.textContent='처리하는 중…';try{await work();refresh();}catch(err){row.querySelectorAll('button').forEach(b=>b.disabled=false);msg.textContent=noticeError(err);}};
 const keep={title:n.title,body:n.body,pinned:n.pinned===true};
 row.append(button('수정',{variant:'secondary',onClick:()=>{state.noticeEdit={id:n.id,status:n.status,title:n.title,body:n.body,pinned:n.pinned===true,title0:n.title,body0:n.body,pinned0:n.pinned===true,drawn:false};refresh();globalThis.scrollTo?.(0,0);}}));
 if(n.status==='published')row.append(button('게시 내리기',{variant:'secondary',onClick:()=>run('이 공지를 게시에서 내릴까요?\n회원에게 더 이상 보이지 않고, 임시 저장 글로 남아요.',{ok:'게시 내리기'},()=>notices.save(n.id,keep,false))}));
 else row.append(button('게시하기',{onClick:()=>run('이 공지를 게시할까요?\n모든 회원에게 바로 보여요.',{ok:'게시하기'},()=>notices.save(n.id,keep,true))}));
 row.append(button('삭제',{variant:'secondary',onClick:()=>run('이 공지를 지울까요?\n지운 공지는 되돌릴 수 없어요.',{ok:'삭제',danger:true},async()=>{await notices.remove(n.id);state.noticeId=null;})}));
 const box=el('section','moily-panel moily-stack my-notice-admin');box.append(el('h3','moily-card-title','관리자'),row,msg);return box;
}
function renderNotices(data,state,{refresh,notices}){
 const admin=notices?.admin===true;
 if(admin&&state.noticeEdit)return noticeEditor(state,{refresh,notices});
 const list=Array.isArray(data.notices)?moilySortNotices(data.notices,{admin}):null;
 const open=list&&state.noticeId?list.find(n=>n.id===state.noticeId):null;
 if(state.noticeId&&list){
  const root=el('section','moily-stack my-page my-notice');
  root.append(button('‹ 공지사항',{variant:'secondary',onClick:()=>{state.noticeId=null;refresh();globalThis.scrollTo?.(0,0);}}));
  /* 11-30-3b reading a notice also counts as seeing the list (a notice published while the list was open kept the dot) */
  notices?.markSeen?.();
  if(!open){root.append(moilyEmpty({icon:'bell',title:'공지를 찾을 수 없어요.',text:'내려졌거나 지워진 공지예요.'}));return root;}
  const art=el('article','moily-panel moily-stack my-notice-body');
  const head=el('div','my-notice-head');if(open.status==='draft')head.append(el('span','my-notice-draft','임시 저장'));if(open.pinned)head.append(el('span','my-notice-pin','고정'));head.append(el('span','moily-caption',moilyNoticeDate(open.publishedAt||open.updatedAt)));
  art.append(head,el('h2','my-notice-title',open.title),el('p','my-notice-text',open.body));
  root.append(art);if(admin)root.append(noticeAdminActions(open,state,{refresh,notices}));return root;
 }
 const root=backBar(state,refresh,'공지사항','my-notices');
 if(admin){const write=button('공지 쓰기',{onClick:()=>{state.noticeEdit={id:null,status:null,title:'',body:'',pinned:false,title0:'',body0:'',pinned0:false,drawn:false};refresh();globalThis.scrollTo?.(0,0);}});write.classList.add('my-notice-write');root.append(write);}
 if(data.noticeError){root.append(moilyLoadError({title:'공지를 불러오지 못했어요.'}));return root;}
 if(!list){root.append(moilyLoading({label:'공지를 불러오는 중',rows:3}));return root;}
 if(state.noticeSeenBefore===undefined)state.noticeSeenBefore=notices?.lastSeen?.()||0;
 notices?.markSeen?.();
 if(!list.length){root.append(moilyEmpty({icon:'bell',title:'아직 공지가 없어요.',text:'새 소식이 생기면 여기에서 알려 드릴게요.'}));return root;}
 const box=el('section','moily-panel my-notice-list');
 const since=state.noticeSeenBefore>0?state.noticeSeenBefore:Date.now()-30*24*3600*1000;
 for(const n of list){
  const b=el('button','my-notice-item');b.type='button';b.onclick=()=>{state.noticeId=n.id;refresh();globalThis.scrollTo?.(0,0);};
  const top=el('span','my-notice-item-top');if(n.status==='draft')top.append(el('span','my-notice-draft','임시 저장'));if(n.pinned)top.append(el('span','my-notice-pin','고정'));top.append(el('span','my-notice-item-title',n.title));
  const isNew=noticeMs(n.publishedAt)>since;if(isNew)top.append(el('span','my-notice-new','N'));
  b.append(top,el('span','moily-caption my-notice-item-sub',moilyNoticeDate(n.publishedAt||n.updatedAt)+' · '+n.body.split('\n')[0].slice(0,60)));
  b.setAttribute('aria-label',(n.status==='draft'?'임시 저장, ':'')+(n.pinned?'고정 공지, ':'')+n.title+(isNew?', 새 공지':'')+', '+moilyNoticeDate(n.publishedAt||n.updatedAt));
  box.append(b);
 }
 root.append(box);return root;
}
function backBar(state,refresh,title,cls){
 const root=el('section','moily-stack my-page '+cls);
 root.append(button('‹ MY',{variant:'secondary',onClick:()=>{state.view=null;refresh();}}),el('h2','moily-heading',title));
 return root;
}
const status=text=>{const p=el('p','moily-caption',text||'');p.setAttribute('role','status');return p;};
function labeledSelect(label,options,value,onChange){
 const l=el('label','moily-field'),s=el('select','moily-input');
 for(const [v,t] of options){const o=el('option','',t);o.value=v;s.append(o);}
 s.value=value;s.onchange=()=>onChange(s.value);l.append(el('span','moily-caption',label),s);return l;
}
export function renderExport(data,state,{refresh}){
 const e=state.exportOpts||={scope:'upcoming',clubId:'',memo:false};
 const root=backBar(state,refresh,'외부 캘린더','my-export');
 const ready=Array.isArray(data.schedules)&&Array.isArray(data.clubs);
 const panel=el('section','moily-panel moily-stack my-form');
 panel.append(el('h3','moily-card-title','캘린더 파일 내보내기'),el('p','moily-caption','내 일정을 .ics 파일로 내려받아 구글 캘린더, 아이폰·갤럭시 캘린더 등에 추가할 수 있어요.'));
 const clubs=(data.clubs||[]).filter(c=>!c.deletedAt&&c.status!=='trashed');
 panel.append(labeledSelect('범위',[['upcoming','다가오는 일정'],['all','전체 일정 (지난 일정 포함)']],e.scope,v=>{e.scope=v;refresh();}));
 panel.append(labeledSelect('모임',[['','전체 모임'],...clubs.map(c=>[c.id,c.name])],e.clubId,v=>{e.clubId=v;refresh();}));
 const memo=el('label','my-check'),box=document.createElement('input');box.type='checkbox';box.checked=e.memo;box.onchange=()=>{e.memo=box.checked;};memo.append(box,el('span','','메모도 함께 내보내기'));panel.append(memo);
 const list=ready?moilyExportSchedules(data,{scope:e.scope,clubId:e.clubId,today:localDay()}):[];
 panel.append(el('p','my-export-count',ready?list.length+'개 일정':'일정 불러오는 중…'));
 const go=button('.ics 파일 내려받기',{onClick:()=>{
  saveFile('moily-calendar-'+localDay().replace(/-/g,'')+'.ics',moilyIcs(list,data,{includeMemo:e.memo}),'text/calendar;charset=utf-8');
  state.exportMsg=list.length+'개 일정을 내보냈어요.';refresh();
 }});go.disabled=!ready||!list.length;
 panel.append(go,status(state.exportMsg));
 root.append(panel);
 const help=el('section','moily-panel moily-stack my-form');
 help.append(el('h3','moily-card-title','추가하는 방법'),
  el('p','moily-caption','구글 캘린더(PC 웹): 설정 → 가져오기 및 내보내기 → 가져오기에서 파일을 선택해요.'),
  el('p','moily-caption','아이폰·갤럭시: 내려받은 파일을 열고 캘린더에 추가를 눌러요.'),
  el('p','moily-caption','내보낸 뒤 모일리에서 바꾼 내용은 자동으로 반영되지 않아요. 필요하면 다시 내보내 주세요.'));
 root.append(help);
 return root;
}
export function renderBackup(data,state,{refresh,api,online}){
 const b=state.backup||={};
 const root=backBar(state,refresh,'백업 및 복원','my-backup');
 const save=el('section','moily-panel moily-stack my-form');
 save.append(el('h3','moily-card-title','백업 파일 만들기'),el('p','moily-caption','모임, 일정, 활동 기록, 목표, 인증 기록을 JSON 파일 하나로 내려받아요. 파일에는 개인 기록이 들어 있으니 안전한 곳에 보관해 주세요.'));
 const mk=button(b.saving?'만드는 중…':'백업 파일 내려받기',{onClick:async()=>{
  if(b.saving)return;b.saving=true;b.saveMsg='';refresh();
  try{const file=await api.backup();saveFile('moily-backup-'+localDay().replace(/-/g,'')+'.json',JSON.stringify(file,null,1),'application/json');
   b.saveMsg='백업 완료: '+Object.entries(file.counts).filter(([,n])=>n).map(([c,n])=>collectionLabels[c]+' '+n).join(', ');}
  catch{b.saveMsg='백업 파일을 만들지 못했어요. 연결 상태를 확인해 주세요.';}
  b.saving=false;refresh();
 }});mk.disabled=!!b.saving||!online;
 save.append(mk,status(b.saveMsg||(!online?'오프라인에서는 백업할 수 없어요.':'')));root.append(save);
 const load=el('section','moily-panel moily-stack my-form');
 load.append(el('h3','moily-card-title','백업에서 복원'),el('p','moily-caption','지금 계정에 없는 항목만 추가해요. 이미 있는 항목은 바꾸거나 지우지 않아요. 휴지통 항목, 화면 설정, 프로필은 복원하지 않아요.'));
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.className='moily-input';input.disabled=!!b.busy||!online;
 input.onchange=async()=>{
  const f=input.files?.[0];if(!f)return;b.plan=null;b.msg='';b.done=null;
  if(f.size>20*1024*1024){b.msg='파일이 너무 커요.';refresh();return;}
  b.busy=true;b.msg='파일 확인 중…';refresh();
  try{const parsed=moilyParseBackup(JSON.parse(await f.text()));b.plan=await api.planRestore(parsed);b.plan.exportedAt=parsed.exportedAt;b.msg='';}
  catch(err){b.msg=err?.message==='Not a moily backup'||err instanceof SyntaxError?'모일리 백업 파일이 아니에요.':'파일을 확인하지 못했어요. 다시 시도해 주세요.';}
  b.busy=false;refresh();
 };
 load.append(filePicker(input,'백업 파일 고르기','모일리 백업 파일(.json)'));
 if(b.plan){
  const p=b.plan,total=Object.values(p.counts).reduce((a,n)=>a+n,0);
  const sum=el('div','my-restore-summary');
  sum.append(el('p','',p.exportedAt?'백업 시각: '+new Date(p.exportedAt).toLocaleString('ko-KR'):'백업 시각 정보 없음'));
  sum.append(el('p','my-export-count',total?'추가될 항목 '+total+'개':'추가할 항목이 없어요. 모두 이미 있어요.'));
  for(const [c,n] of Object.entries(p.counts))if(n)sum.append(el('p','moily-caption',collectionLabels[c]+' '+n+'개'));
  const existing=Object.values(p.existing).reduce((a,n)=>a+n,0),orphan=Object.values(p.orphans).reduce((a,n)=>a+n,0);
  if(existing)sum.append(el('p','moily-caption','이미 있는 '+existing+'개는 건너뛰어요.'));
  if(orphan)sum.append(el('p','moily-caption','모임이 없어 연결할 수 없는 '+orphan+'개는 건너뛰어요.'));
  load.append(sum);
  if(total){const go=button(b.busy?'복원 중… '+(b.progress||''):'복원하기',{onClick:async()=>{
   if(b.busy||!await moilyAsk(total+'개 항목을 지금 계정에 추가할까요? 기존 데이터는 바뀌지 않아요.'))return;
   b.busy=true;b.msg='';refresh();
   try{await api.restore(p,(done,all)=>{b.progress=done+'/'+all;refresh();});b.msg=total+'개 항목을 복원했어요.';b.plan=null;}
   catch{b.msg='일부만 복원됐을 수 있어요. 같은 파일로 다시 복원하면 남은 항목만 추가돼요.';}
   b.busy=false;b.progress='';refresh();
  }});go.disabled=!!b.busy||!online;load.append(go);}
 }
 load.append(status(b.msg));
 root.append(load);
 return root;
}
/* 11-12-2 import from 오르내림 캘린더: its "백업 내보내기" file is converted by moily-legacy-core into a moily backup
   and written with the same create-only restore (ids come from the old record ids, so a second import adds nothing). */
const legacyClubKeys=['oreunaerim','personal'];
function legacyTargets(data,choice){
 const targets={};
 for(const key of legacyClubKeys){
  const clubId=choice[key];if(!clubId||clubId==='new')continue;
  const types={};
  for(const [type,[name]] of Object.entries(moilyLegacyClubs[key].types)){
   const t=(data.activityTypes||[]).find(x=>x.clubId===clubId&&x.name===name&&!x.deletedAt&&!x.isHidden);if(t)types[type]=t.id;
  }
  targets[key]={clubId,types};
 }
 return targets;
}
export function renderLegacy(data,state,{refresh,api,online}){
 const l=state.legacy||={};
 const root=backBar(state,refresh,'기존 기록 가져오기','my-legacy');
 const clubs=(data.clubs||[]).filter(c=>c.status==='active'&&!c.deletedAt);
 if(!l.choice){const named=n=>clubs.find(c=>c.name.trim()===n)?.id||'new';l.choice={oreunaerim:named('오르내림'),personal:named('개인 일정')};}
 for(const key of legacyClubKeys)if(l.choice[key]!=='new'&&!clubs.some(c=>c.id===l.choice[key]))l.choice[key]='new';
 const plan=async()=>{
  const backup=moilyLegacyBackup(l.json,{targets:legacyTargets(data,l.choice)});
  l.report=backup.report;l.plan=await api.planRestore(moilyParseBackup(backup));
 };
 const intro=el('section','moily-panel moily-stack my-form');
 intro.append(el('h3','moily-card-title','오르내림 캘린더 기록'),
  el('p','moily-caption','오르내림 캘린더 맨 아래의 "백업 내보내기"로 받은 파일(오르내림-캘린더-날짜.json)을 선택해 주세요.'),
  el('p','moily-caption','일정과 완료 기록, 인증한 봉우리를 가져와요. 사진, GPS 경로, 장비 세트는 가져오지 않아요. 지금 계정에 있는 기록은 바꾸거나 지우지 않고, 같은 파일을 다시 가져와도 중복되지 않아요.'));
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.className='moily-input';input.disabled=!!l.busy||!online;
 /* Every source ends here: a backup file, the old account (11-12-3) or the old app's records left in this browser. */
 const load=async(read,source,failText)=>{
  l.json=null;l.plan=null;l.report=null;l.msg='불러오는 중…';l.source='';l.busy=true;refresh();
  try{l.json=await read();l.source=source;await plan();l.msg='';}
  catch(err){l.json=null;l.plan=null;l.report=null;l.source='';l.msg=err?.message==='Not an oreunaerim backup'||err instanceof SyntaxError?'오르내림 캘린더 백업 파일이 아니에요.':err?.message==='Too many records'?'기록이 너무 많아요. (최대 5,000개)':failText(err);}
  l.busy=false;refresh();
 };
 input.onchange=async()=>{
  const f=input.files?.[0];if(!f)return;
  if(f.size>50*1024*1024){l.msg='파일이 너무 커요.';refresh();return;}
  await load(async()=>JSON.parse(await f.text()),'파일: '+f.name,()=>'파일을 확인하지 못했어요. 다시 시도해 주세요.');
 };
 intro.append(filePicker(input,'백업 파일 고르기','오르내림 캘린더 백업 파일(.json)'));
 if(!online)intro.append(status('오프라인에서는 가져올 수 없어요.'));
 root.append(intro);
 if(api.readLegacyAccount){
  api.prepareLegacyAccount?.();
  const direct=el('section','moily-panel moily-stack my-form');
  direct.append(el('h3','moily-card-title','예전 계정에서 바로 가져오기'),
   el('p','moily-caption','백업 파일 없이, 오르내림 캘린더에 로그인하던 Google 계정을 골라 기록을 읽어 와요. 예전 계정에는 아무것도 쓰거나 지우지 않고, 읽은 뒤 바로 로그아웃해요.'));
  const g=button(l.busy&&l.reading?'예전 계정 확인 중…':'Google로 예전 계정 불러오기',{variant:'secondary',onClick:()=>{
   if(l.busy)return;l.reading=true;
   load(async()=>{const r=await api.readLegacyAccount();l.email=r.email;if(!r.records.length)throw Object.assign(new Error('empty'),{code:'moily/empty'});return r.records;},'예전 계정',
    err=>err?.code==='moily/empty'?'이 Google 계정에는 오르내림 캘린더 기록이 없어요. 다른 계정을 골라 보세요.'
     :err?.code==='auth/popup-closed-by-user'||err?.code==='auth/cancelled-popup-request'?'로그인 창이 닫혔어요.'
     :err?.code==='auth/popup-blocked'?'로그인 창이 차단됐어요. 브라우저에서 팝업을 허용한 뒤 다시 눌러 주세요.'
     :'예전 계정의 기록을 읽지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.').finally(()=>{l.reading=false;refresh();});
  }});g.disabled=!!l.busy||!online;direct.append(g);
  const local=api.readLegacyLocalRecords?.();
  if(local){
   direct.append(el('p','moily-caption','이 브라우저에 로그인 없이 저장한 오르내림 캘린더 기록 '+local.length+'개가 있어요.'));
   const b=button('이 브라우저의 예전 기록 불러오기',{variant:'secondary',onClick:()=>{if(!l.busy)load(async()=>local,'이 브라우저의 예전 기록',()=>'이 브라우저의 기록을 읽지 못했어요.');}});
   b.disabled=!!l.busy||!online;direct.append(b);
  }
  root.append(direct);
 }
 if(l.plan&&l.report){
  const r=l.report,p=l.plan;
  const where=el('section','moily-panel moily-stack my-form');
  where.append(el('h3','moily-card-title','넣을 모임'));
  for(const key of legacyClubKeys){
   if(!r.byClub[key])continue;
   const c=moilyLegacyClubs[key];
   where.append(labeledSelect(c.name+' 기록 '+r.byClub[key]+'개',[['new','새 모임 「'+c.name+'」 만들기'],...clubs.map(x=>[x.id,x.name])],l.choice[key],async v=>{
    if(l.busy)return;l.choice[key]=v;l.busy=true;refresh();
    try{await plan();}catch{l.plan=null;l.msg='가져올 내용을 다시 계산하지 못했어요. 파일을 다시 선택해 주세요.';}
    l.busy=false;refresh();
   }));
  }
  where.append(el('p','moily-caption','기존 모임을 고르면 이름이 같은 활동 종류(산행, 백패킹, 먹벙, 놀이벙, 기타)에 넣고, 없는 종류는 새로 만들어요.'));
  root.append(where);
  const total=Object.values(p.counts).reduce((a,n)=>a+n,0);
  const sum=el('section','moily-panel moily-stack my-form my-restore-summary');
  sum.append(el('h3','moily-card-title','가져올 내용'),el('p','moily-caption','불러온 곳: '+(l.source||'')+(l.source==='예전 계정'&&l.email?' ('+l.email+')':'')+' · 기록 '+r.records+'개'),el('p','my-export-count',total?'추가될 항목 '+total+'개':'추가할 항목이 없어요. 모두 이미 가져왔어요.'));
  for(const [c,n] of Object.entries(p.counts))if(n)sum.append(el('p','moily-caption',collectionLabels[c]+' '+n+'개'));
  const existing=Object.values(p.existing).reduce((a,n)=>a+n,0),orphan=Object.values(p.orphans).reduce((a,n)=>a+n,0);
  if(existing)sum.append(el('p','moily-caption','이미 가져온 '+existing+'개는 건너뛰어요.'));
  if(orphan)sum.append(el('p','moily-caption','모임이 없어 연결할 수 없는 '+orphan+'개는 건너뛰어요.'));
  const s=r.skipped,skips=[[s.deleted,'삭제된 기록'],[s.noDate,'날짜가 없는 기록'],[s.noTitle,'이름이 없는 기록'],[s.duplicate,'중복된 기록'],[s.invalid,'읽을 수 없는 기록']].filter(([n])=>n);
  if(skips.length)sum.append(el('p','moily-caption','가져오지 않는 기록: '+skips.map(([n,t])=>t+' '+n+'개').join(', ')));
  if(r.photos||r.tracks)sum.append(el('p','moily-caption',[r.photos&&'사진 '+r.photos+'장',r.tracks&&'GPS 경로 '+r.tracks+'개'].filter(Boolean).join(', ')+(r.tracks?'는':'은')+' 가져오지 않아요. 해당 일정 메모에 표시해 둘게요.'));
  if(r.certificationsIgnored)sum.append(el('p','moily-caption','완료되지 않았거나 인증 종류가 미정인 기록의 봉우리 '+r.certificationsIgnored+'개는 인증으로 넣지 않아요.'));
  if(total){const go=button(l.busy?'가져오는 중… '+(l.progress||''):'가져오기',{onClick:async()=>{
   if(l.busy||!await moilyAsk(total+'개 항목을 지금 계정에 추가할까요? 기존 기록은 바뀌지 않아요.'))return;
   l.busy=true;l.msg='';refresh();
   try{await api.restore(p,(done,all)=>{l.progress=done+'/'+all;refresh();});l.msg='일정 '+p.counts.schedulesV2+'개, 활동 기록 '+p.counts.activities+'개, 인증 '+p.counts.certifications+'개를 가져왔어요.';l.plan=null;l.report=null;l.json=null;}
   catch{l.msg='일부만 가져왔을 수 있어요. 같은 파일이나 계정으로 다시 불러오면 남은 항목만 추가돼요.';}
   l.busy=false;l.progress='';refresh();
  }});go.disabled=!!l.busy||!online;sum.append(go);}
  root.append(sum);
 }
 root.append(status(l.msg));
 return root;
}
