import {button} from './moily-components.mjs';
/* 11-11 My page (Figma V2 / 08 / 마이): summary, shortcuts, sync status, settings menus, trash hub and logout. */
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const paths={
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 download:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
 sync:'<path d="M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5"/><path d="M18 3v4h-4M6 21v-4h4"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'
};
function icon(name){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('class','my-icon');s.innerHTML=paths[name];return s;}
const live=x=>!x.deletedAt;
/* Sync state from Firestore snapshot metadata plus the browser's connection flag. */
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
function group(title,rows){const panel=el('section','moily-panel my-group');panel.append(el('h3','moily-caption my-group-title',title),...rows);return panel;}
function renderTrash(data,state,{go,refresh}){
 const root=el('section','moily-stack my-page');
 root.append(button('‹ 마이페이지',{variant:'secondary',onClick:()=>{state.view=null;refresh();}}),el('h2','moily-heading','휴지통'),el('p','moily-caption','삭제한 항목은 휴지통에서 복구할 수 있어요.'));
 const count=(list,test)=>Array.isArray(list)?list.filter(test).length+'개':'확인 중';
 root.append(group('항목별 휴지통',[
  row('trash','동호회',()=>go('clubs-trashed'),count(data.clubs,c=>c.status==='trashed'&&!c.deletedAt)),
  row('calendar','일정',()=>go('schedule-trash'),count(data.schedules,s=>!!s.deletedAt)),
  row('download','활동 기록',()=>go('activity-trash'),count(data.activities,a=>!!a.deletedAt))
 ]));
 return root;
}
export function renderMy(data,state,{online,go,refresh,onLogout,version}){
 if(state.view==='trash')return renderTrash(data,state,{go,refresh});
 const root=el('section','moily-stack my-page');
 root.append(el('p','moily-caption my-subtitle','계정 · 설정 · 데이터'));
 const clubs=Array.isArray(data.clubs)?data.clubs.filter(c=>live(c)&&c.status==='active').length:null;
 const activities=Array.isArray(data.activities)?data.activities.filter(live).length:null;
 const certs=Array.isArray(data.certifications)?data.certifications.filter(c=>live(c)&&c.status==='valid').length:null;
 const hero=el('section','my-hero moily-stack');
 hero.append(el('p','my-hero-name',(data.profile?.nickname||'회원')+'님'),el('h2','my-hero-title','나의 모일리'),
  el('p','my-hero-stats',clubs===null||activities===null?'확인 중…':'동호회 '+clubs+' · 활동 '+activities+(certs?' · 인증 '+certs:'')));
 root.append(hero);
 const chips=el('nav','moily-panel my-chips');chips.setAttribute('aria-label','바로가기');
 for(const [label,target] of [['즐겨찾기','clubs-favorite'],['테마','theme'],['알림',null],['보관함','clubs-archived']]){
  const b=el('button','my-chip',label);b.type='button';if(target)b.onclick=()=>go(target);else{b.disabled=true;b.title='준비 중';}chips.append(b);
 }
 root.append(chips);
 const sync=mySyncStatus(data,online),card=el('section','moily-panel my-sync my-sync-'+sync.tone);card.setAttribute('role','status');
 const head=el('div','my-sync-head');head.append(icon('sync'),el('h3','',sync.title));card.append(head,el('p','moily-caption',sync.text));
 root.append(card);
 root.append(group('계정 및 개인화',[row('user','계정 관리',()=>go('account')),row('monitor','화면 및 테마',()=>go('theme')),row('bell','알림 설정',null)]));
 root.append(group('데이터 관리',[row('calendar','외부 캘린더',null),row('download','백업 및 복원',null),row('trash','휴지통',()=>{state.view='trash';refresh();})]));
 const support=el('section','moily-panel my-group');
 support.append(el('h3','moily-card-title','개인정보 · 고객 지원'),el('p','moily-caption','약관, 개인정보 처리방침, 문의 창구는 정식 출시 전에 연결돼요.'),el('p','moily-caption','moily. 개발 버전 '+version));
 root.append(support);
 const logout=button(state.loggingOut?'로그아웃 중…':'로그아웃',{onClick:async()=>{
  if(state.loggingOut||!confirm('로그아웃할까요?\n이 기기에 저장된 모일리 데이터도 함께 지워져요.'))return;
  state.loggingOut=true;refresh();
  try{await onLogout();}catch{state.loggingOut=false;state.message='로그아웃하지 못했어요. 다시 시도해 주세요.';refresh();}
 }});logout.disabled=!!state.loggingOut;logout.classList.add('my-logout');
 root.append(logout);
 if(state.message){const m=el('p','moily-caption',state.message);m.setAttribute('role','status');root.append(m);}
 return root;
}
