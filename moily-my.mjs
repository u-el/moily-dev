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
export function renderMy(data,state,{online,go,refresh,onLogout,version,api,settings}){
 if(state.view==='display')return renderDisplay(state,{refresh,settings});
 if(state.view==='trash')return renderTrash(data,state,{go,refresh});
 if(state.view==='account')return renderAccount(data,state,{api,refresh});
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
 root.append(group('계정 및 개인화',[row('user','계정 관리',()=>{state.view='account';state.account=null;refresh();}),row('monitor','화면 및 테마',()=>{state.view='display';refresh();}),row('bell','알림 설정',null)]));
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
/* 11-11-2 account management. a = state.account: {info, consent (undefined = loading), loadError, nickname, interests, dirty, busy flags, messages}. */
const interestLabels=[['hiking','등산'],['running','러닝'],['cycling','자전거'],['tennis','테니스'],['other','기타']];
const linkErrors={'auth/credential-already-in-use':'이미 다른 모일리 계정에 연결되어 있어요. 기존 계정과 기록은 변경하지 않았어요.','auth/email-already-in-use':'다른 계정에서 사용 중인 인증 정보예요. 자동으로 합치지 않아요.','auth/provider-already-linked':'이미 연결된 로그인 방법이에요.','auth/popup-closed-by-user':'연결을 취소했어요.','auth/popup-blocked':'팝업을 허용한 후 다시 시도해 주세요.','auth/requires-recent-login':'보안을 위해 다시 로그인한 후 연결해 주세요.'};
const dateText=v=>{const d=v?.toDate?.()||(v?new Date(v):null);return d&&!isNaN(d)?d.getFullYear()+'년 '+(d.getMonth()+1)+'월 '+d.getDate()+'일':'확인 중';};
export function renderAccount(data,state,{api,refresh}){
 const a=state.account||={};
 const root=el('section','moily-stack my-page my-account');
 root.append(button('‹ 마이페이지',{variant:'secondary',onClick:()=>{state.view=null;refresh();}}),el('h2','moily-heading','계정 관리'));
 const load=()=>{if(a.loading)return;a.loading=true;Promise.all([api.info(),api.consent()]).then(([info,consent])=>{a.info=info;a.consent=consent;a.loadError=false;},()=>{a.loadError=true;}).finally(()=>{a.loading=false;refresh();});};
 if(a.info===undefined&&!a.loadError)load();
 // Profile
 const profile=data.profile;
 if(!a.dirty&&profile){a.nickname=profile.nickname||'';a.interests=[...(profile.interests||[])];}
 const form=el('section','moily-panel moily-stack my-form');form.append(el('h3','moily-card-title','프로필'));
 const nameWrap=el('label','moily-field'),name=el('input','moily-input'),count=el('span','moily-caption',String((a.nickname||'').trim().length)+'/20');
 name.maxLength=20;name.value=a.nickname||'';name.disabled=!!a.savingProfile||!profile;
 name.oninput=()=>{a.nickname=name.value;a.dirty=true;count.textContent=name.value.trim().length+'/20';};
 nameWrap.append(el('span','moily-caption','닉네임'),name,count);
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
  if(!nick||nick.length>20){a.profileMsg='닉네임은 1~20자로 입력해 주세요.';refresh();return;}
  a.savingProfile=true;a.profileMsg='';refresh();
  try{await api.saveProfile(nick,a.interests||[]);a.dirty=false;a.profileMsg='프로필을 저장했어요.';}
  catch{a.profileMsg='저장하지 못했어요. 연결 상태를 확인해 주세요.';}
  a.savingProfile=false;refresh();
 }});save.disabled=!!a.savingProfile||!profile;
 form.append(nameWrap,interests,save,pmsg);root.append(form);
 // Sign-in methods
 const logins=el('section','moily-panel moily-stack my-form');logins.append(el('h3','moily-card-title','로그인 방법'));
 const providers=a.info?.providers||[];
 for(const [kind,id,label] of [['google','google.com','Google'],['kakao','oidc.kakao','카카오']]){
  const linked=providers.find(p=>p.id===id),line=el('div','my-login');
  line.append(el('span','my-login-name',label),el('span','moily-caption',a.info===undefined?'확인 중':linked?'연결됨'+(linked.email?' · '+linked.email:''):'연결되지 않음'));
  if(a.info&&!linked){
   const b=button(a.linking===kind?'연결 중…':label+' 연결',{variant:'secondary',onClick:async()=>{
    if(a.linking||!confirm('현재 모일리 계정에 '+label+' 로그인 방법을 추가할까요? 기존 기록은 그대로 유지돼요.'))return;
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
 if(a.consent===undefined&&!a.loadError)consent.append(el('p','moily-caption','확인 중…'));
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
 facts.append(row('shield','회원 탈퇴',null));
 root.append(facts);
 if(a.loadError)root.append(button('다시 불러오기',{variant:'secondary',onClick:()=>{a.loadError=false;a.info=undefined;a.consent=undefined;refresh();}}));
 return root;
}
/* 11-11-3 display settings: the shell's live theme and per-device layout controls are mounted here (handlers stay in the shell). */
function renderDisplay(state,{refresh,settings}){
 const root=el('section','moily-stack my-page my-display');
 root.append(button('‹ 마이페이지',{variant:'secondary',onClick:()=>{state.view=null;refresh();}}),el('h2','moily-heading','화면 및 테마'));
 if(settings)root.append(settings);else root.append(el('p','moily-caption','설정을 불러오지 못했어요. 새로고침해 주세요.'));
 const notice=el('section','moily-panel moily-stack my-form');notice.append(el('h3','moily-card-title','알림'),el('p','moily-caption','일정 알림은 앱 설치(PWA) 단계에서 함께 제공될 예정이에요.'),row('bell','알림 설정',null));
 root.append(notice);
 return root;
}
