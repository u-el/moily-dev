import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {installFakeDom,tick} from './fake-dom.mjs';
const {downloads,FakeNode}=installFakeDom();
const {renderMy,mySyncStatus}=await import('../moily-my.mjs');
let n=0;const ok=async f=>{await f();n++;};

// ---------- Sync status ----------
await ok(()=>assert.equal(mySyncStatus({sync:{syncedAt:1}},false).tone,'offline'));
await ok(()=>assert.equal(mySyncStatus({sync:{pending:true,syncedAt:1}},true).title,'동기화 중'));
await ok(()=>assert.equal(mySyncStatus({sync:{fromCache:true,syncedAt:1}},true).title,'동기화 확인 중'));
await ok(()=>assert.equal(mySyncStatus({},true).tone,'pending'));
await ok(()=>{const s=mySyncStatus({sync:{syncedAt:new Date(2026,10,30,9,5).getTime()}},true);assert.equal(s.tone,'done');assert.ok(s.text.endsWith('09:05'));});

// ---------- Harness: a mounted My page that re-renders on refresh ----------
const today=new Date(),day=k=>{const d=new Date(today);d.setDate(d.getDate()+k);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
function mount({data,online=true,api={},settings=null}){
 const state={},calls={go:[],logout:0},host=new FakeNode('main');
 const refresh=()=>host.replaceChildren(renderMy(data,state,{online,go:x=>calls.go.push(x),refresh,onLogout:()=>{calls.logout++;},version:'test',api,settings}));
 refresh();
 return {host,state,calls,refresh,btn:t=>host.byText('button',t),text:()=>host.textContent};
}
const data={
 profile:{nickname:'오르미',interests:['hiking'],createdAt:{toDate:()=>new Date(2026,9,2)}},
 clubs:[{id:'c1',name:'북한산 모임',status:'active'},{id:'c2',name:'옛 모임',status:'trashed'}],
 activityTypes:[{id:'t1',clubId:'c1',name:'등산'}],
 schedules:[{id:'s1',clubId:'c1',activityTypeId:'t1',title:'정기 산행',startDate:day(3),endDate:day(3),status:'planned',customValues:{startTime:'08:00'}},
  {id:'s2',clubId:'c1',title:'지난 산행',startDate:day(-10),endDate:day(-10),status:'completed'},
  {id:'s3',clubId:'c1',title:'버린 일정',startDate:day(5),status:'planned',deletedAt:{seconds:1}}],
 activities:[{id:'a1',clubId:'c1'},{id:'a2',clubId:'c1',deletedAt:{seconds:1}}],
 certifications:[{id:'x',status:'valid'},{id:'y',status:'revoked'}],
 sync:{syncedAt:Date.now()}
};

// ---------- Home ----------
const home=mount({data});
await ok(()=>{const pr=home.host.find(x=>x.className==='my-profile');assert.equal(pr.getAttribute('aria-label'),'오르미, 회원 정보 관리');assert.ok(pr.textContent.includes('오르미'));});
await ok(()=>{assert.ok(home.text().includes('프로필 수정'));assert.ok(!home.text().includes('동기화 완료'));});
await ok(()=>{assert.equal(home.btn('알림 설정'),null);assert.ok(home.text().includes('알림 설정이 기기에서는 쓸 수 없어요'));});
await ok(async()=>{const tiles=home.host.all(x=>x.className==='my-tile');assert.deepEqual(tiles.map(x=>x.textContent.replace(/d+/g,'')),['관심 모임','북마크','알림함','인증·도전']);for(const x of tiles)await x.click();assert.deepEqual(home.calls.go,['clubs-favorite','bookmarks','inbox','activity-certs']);home.calls.go.length=0;});
await ok(async()=>{let asked='';globalThis.confirm=m=>{asked=m;return false;};await home.btn('로그아웃').click();assert.equal(home.calls.logout,0);assert.ok(asked.includes('로그아웃'));globalThis.confirm=()=>true;});
await ok(async()=>{await home.btn('로그아웃').click();await tick();assert.equal(home.calls.logout,1);});

// ---------- Trash hub ----------
const trash=mount({data});
await trash.btn('휴지통').click();
await ok(()=>assert.equal(trash.state.view,'trash'));
await ok(()=>{const t=trash.text();assert.ok(t.includes('모임1개')&&t.includes('일정1개')&&t.includes('활동 기록1개'));});
await ok(async()=>{await trash.btn('활동 기록').click();assert.deepEqual(trash.calls.go,['activity-trash']);});
await ok(async()=>{await trash.btn('‹ MY').click();assert.equal(trash.state.view,null);assert.ok(trash.text().includes('프로필 수정'));});

// ---------- Account ----------
let resolveInfo;const saved=[],marketing=[],links=[];
const accountApi={
 info:()=>new Promise(r=>{resolveInfo=r;}),
 consent:async()=>({termsAccepted:true,privacyAccepted:true,marketingAccepted:false}),
 saveProfile:async(nick,list,bio)=>{saved.push(bio===undefined?[nick,list]:[nick,list,bio]);},
 setMarketing:async v=>{marketing.push(v);},
 link:async kind=>{links.push(kind);if(kind==='kakao'&&links.length===1)throw Object.assign(new Error('x'),{code:'auth/credential-already-in-use'});}
};
const acc=mount({data,api:accountApi});
await acc.btn('회원 정보 관리').click();
await ok(()=>assert.equal(acc.state.view,'account'));
await ok(()=>assert.ok(acc.text().includes('확인 중')));
resolveInfo({providers:[{id:'google.com',email:'me@example.com'}],createdAt:'',lastSignInAt:new Date().toUTCString()});await tick();
await ok(()=>assert.ok(acc.text().includes('연결됨 · me@example.com')));
await ok(()=>assert.ok(acc.btn('카카오 연결')&&!acc.btn('Google 연결')));
await ok(()=>assert.ok(acc.text().includes('2026년 10월 2일')));
await ok(()=>assert.equal(acc.btn('회원 탈퇴').disabled,true));
// Profile: blank name refused, trimmed name and interests saved.
const nameInput=()=>acc.host.find(x=>x.tagName==='INPUT'&&x.maxLength===20);
await ok(async()=>{const i=nameInput();i.value='   ';i.oninput();await acc.btn('프로필 저장').click();await tick();assert.equal(saved.length,0);assert.ok(acc.text().includes('닉네임을 입력해 주세요.'));});
await ok(async()=>{const i=nameInput();for(const [v,m] of [['가','2~12자'],['열세글자를넘는아주긴닉네임','2~12자'],['새 이름','한글, 영문, 숫자만']]){i.value=v;i.oninput();await acc.btn('프로필 저장').click();await tick();assert.equal(saved.length,0);assert.ok(acc.text().includes(m),v);}});
await ok(async()=>{const i=nameInput();i.value='  새이름 ';i.oninput();const run=acc.host.find(x=>x.tagName==='LABEL'&&x.textContent==='러닝').children[0];run.checked=true;run.onchange();
 await acc.btn('프로필 저장').click();await tick();assert.deepEqual(saved,[['새이름',['hiking','running'],'']]);assert.ok(acc.text().includes('프로필을 저장했어요.'));});
// Marketing toggle.
await ok(async()=>{const box=acc.host.find(x=>x.tagName==='LABEL'&&x.textContent.includes('이벤트·혜택')).children[0];box.checked=true;await box.onchange();await tick();assert.deepEqual(marketing,[true]);assert.ok(acc.text().includes('수신에 동의했어요'));});
// Linking: a provider used by another account is refused with a clear message; retry succeeds.
await ok(async()=>{await acc.btn('카카오 연결').click();await tick();assert.ok(acc.text().includes('이미 다른 모일리 계정에 연결되어 있어요'));});
await ok(async()=>{resolveInfo=null;accountApi.info=async()=>({providers:[{id:'google.com'},{id:'oidc.kakao',email:'k@example.com'}]});await acc.btn('카카오 연결').click();await tick();assert.deepEqual(links,['kakao','kakao']);assert.ok(acc.text().includes('카카오 연결이 완료됐어요.'));});

// ---------- Display settings ----------
const settings=new FakeNode('div');settings.append('테마 설정 패널');
const disp=mount({data,settings});
await disp.btn('화면 및 테마').click();
await ok(()=>assert.ok(disp.host.find(x=>x===settings)));
await ok(()=>assert.ok(disp.text().includes('알림 설정')));
await ok(async()=>{const d2=mount({data});await d2.btn('화면 및 테마').click();assert.ok(d2.text().includes('설정을 불러오지 못했어요'));});

// ---------- Calendar export ----------
const exp=mount({data});
await exp.btn('외부 캘린더').click();
await ok(()=>assert.ok(exp.text().includes('1개 일정')));
await ok(async()=>{const scope=exp.host.find(x=>x.tagName==='SELECT');scope.value='all';scope.onchange();assert.ok(exp.text().includes('2개 일정'));});
await ok(async()=>{await exp.btn('.ics 파일 내려받기').click();const ics=await downloads.at(-1).text();assert.ok(ics.startsWith('BEGIN:VCALENDAR'));assert.equal((ics.match(/BEGIN:VEVENT/g)||[]).length,2);assert.ok(!ics.includes('버린 일정'));});
await ok(async()=>{const empty=mount({data:{...data,schedules:[]}});await empty.btn('외부 캘린더').click();assert.equal(empty.btn('.ics 파일 내려받기').disabled,true);});

// ---------- Backup and restore ----------
const restored=[];
const backupApi={
 backup:async()=>({app:'moily',kind:'backup',format:1,counts:{clubs:2,schedulesV2:3,activities:0}}),
 planRestore:async parsed=>({create:parsed.data,counts:{clubs:parsed.data.clubs.length,schedulesV2:0},existing:{clubs:0},orphans:{}}),
 restore:async(plan,progress)=>{progress(1,1);restored.push(plan);}
};
const bk=mount({data,api:backupApi});
await bk.btn('백업 및 복원').click();
await ok(async()=>{await bk.btn('백업 파일 내려받기').click();await tick();const file=JSON.parse(await downloads.at(-1).text());assert.equal(file.app,'moily');assert.ok(bk.text().includes('백업 완료: 모임 2, 일정 3'));});
const fileInput=()=>bk.host.find(x=>x.tagName==='INPUT'&&x.type==='file');
await ok(async()=>{const i=fileInput();i.files=[{size:10,text:async()=>'{"app":"other"}'}];await i.onchange();await tick();assert.ok(bk.text().includes('모일리 백업 파일이 아니에요.'));});
await ok(async()=>{const i=fileInput();i.files=[{size:10,text:async()=>'not json'}];await i.onchange();await tick();assert.ok(bk.text().includes('모일리 백업 파일이 아니에요.'));});
const good=JSON.stringify({app:'moily',kind:'backup',format:1,exportedAt:'2026-11-29T10:00:00Z',data:{clubs:[{id:'c9',schemaVersion:2,name:'복원',status:'active'}]}});
await ok(async()=>{const i=fileInput();i.files=[{size:good.length,text:async()=>good}];await i.onchange();await tick();assert.ok(bk.text().includes('추가될 항목 1개'));assert.ok(bk.text().includes('모임 1개'));});
await ok(async()=>{await bk.btn('복원하기').click();await tick();assert.equal(restored.length,1);assert.deepEqual(restored[0].create.clubs.map(c=>c.id),['c9']);assert.ok(bk.text().includes('1개 항목을 복원했어요.'));});
await ok(async()=>{const off=mount({data,online:false,api:backupApi});await off.btn('백업 및 복원').click();assert.equal(off.btn('백업 파일 내려받기').disabled,true);assert.equal(fileInput.call(null)===null,false);assert.ok(off.text().includes('오프라인에서는 백업할 수 없어요.'));assert.equal(off.host.find(x=>x.type==='file').disabled,true);});

// ---------- Legacy import (11-12-2) ----------
{
 const planned=[],written=[];
 const legacyApi={
  planRestore:async parsed=>{planned.push(parsed);const counts=Object.fromEntries(Object.entries(parsed.data).map(([c,l])=>[c,l.length]));
   return {create:parsed.data,counts,existing:Object.fromEntries(Object.keys(counts).map(c=>[c,0])),orphans:Object.fromEntries(Object.keys(counts).map(c=>[c,0]))};},
  restore:async(plan,progress)=>{progress(1,1);written.push(plan);}
 };
 const lData={...data,clubs:[{id:'c-or',name:'오르내림',status:'active'},{id:'c-old',name:'옛 모임',status:'archived'}],
  activityTypes:[{id:'t-hike',clubId:'c-or',name:'산행'},{id:'t-food',clubId:'c-or',name:'먹벙',isHidden:true}]};
 const u=k=>'00000000-0000-4000-8000-'+String(k).padStart(12,'0');
 const legacyFile=JSON.stringify({version:1,records:[
  {id:u(1),category:'club-hike',name:'북한산',start:'2026-03-14',status:'certified',certificationType:'classic',certified:['북한산'],hikePhoto:'data:image/jpeg;base64,AA'},
  {id:u(2),category:'food',name:'뒤풀이',start:'2026-03-14',status:'planned'},
  {id:u(3),name:'혼산',start:'2026-04-01',status:'planned'},
  {id:u(4),category:'club-hike',name:'지운 것',start:'2026-04-02',deleted:true}]});
 const lg=mount({data:lData,api:legacyApi});
 const pick=async(text)=>{const i=lg.host.find(x=>x.tagName==='INPUT'&&x.type==='file');i.files=[{size:text.length,text:async()=>text}];await i.onchange();await tick();};
 await lg.btn('기존 기록 가져오기').click();
 await ok(()=>assert.equal(lg.state.view,'legacy'));
 await ok(()=>assert.ok(lg.text().includes('백업 내보내기')));
 await ok(async()=>{await pick('{"app":"moily"}');assert.ok(lg.text().includes('오르내림 캘린더 백업 파일이 아니에요.'));assert.equal(planned.length,0);});
 await ok(async()=>{await pick('not json');assert.ok(lg.text().includes('오르내림 캘린더 백업 파일이 아니에요.'));});
 await pick(legacyFile);
 const last=()=>planned.at(-1).data;
 // An active club named 오르내림 is picked by default; its visible 산행 type is reused, the hidden 먹벙 is not.
 await ok(()=>{const s=last().schedulesV2.find(x=>x.title==='북한산');assert.equal(s.clubId,'c-or');assert.equal(s.activityTypeId,'t-hike');});
 await ok(()=>assert.equal(last().schedulesV2.find(x=>x.title==='뒤풀이').activityTypeId,'c-or-food'));
 await ok(()=>assert.deepEqual(last().clubs.map(c=>c.id),['legacy-personal']));
 await ok(()=>{const t=lg.text();assert.ok(t.includes('오르내림 기록 2개')&&t.includes('개인 일정 기록 1개'));assert.ok(t.includes('추가될 항목'));assert.ok(t.includes('삭제된 기록 1개'));assert.ok(t.includes('사진 1장'));});
 await ok(()=>assert.ok(!lg.host.all(x=>x.tagName==='OPTION').some(o=>o.textContent==='옛 모임'))); // archived clubs are not offered
 // Switching to a new club re-plans with legacy-oreunaerim.
 await ok(async()=>{const sel=lg.host.find(x=>x.tagName==='SELECT');sel.value='new';await sel.onchange();await tick();
  assert.equal(last().schedulesV2.find(x=>x.title==='북한산').clubId,'legacy-oreunaerim');assert.ok(last().clubs.some(c=>c.id==='legacy-oreunaerim'));});
 await ok(async()=>{await lg.btn('가져오기').click();await tick();assert.equal(written.length,1);assert.equal(written[0].counts.schedulesV2,3);
  assert.ok(lg.text().includes('일정 3개, 활동 기록 1개, 인증 1개를 가져왔어요.'));assert.equal(lg.btn('가져오기'),null);});
 await ok(async()=>{const off=mount({data:lData,online:false,api:legacyApi});await off.btn('기존 기록 가져오기').click();
  assert.equal(off.host.find(x=>x.tagName==='INPUT'&&x.type==='file').disabled,true);assert.ok(off.text().includes('오프라인에서는 가져올 수 없어요.'));});
 // Without the old-account reader (tests, or before it loads) the section is not shown.
 await ok(()=>assert.equal(lg.btn('Google로 예전 계정 불러오기'),null));

 // ---------- 11-12-3: old account and this browser's old records ----------
 let prepared=0,reads=[];
 const accountApi={...legacyApi,prepareLegacyAccount:()=>{prepared++;},
  readLegacyAccount:async()=>{const next=reads.shift();if(next instanceof Error)throw next;return next;},
  readLegacyLocalRecords:()=>[{id:u(7),name:'브라우저 기록',start:'2026-05-05',status:'planned'}]};
 const ac=mount({data:lData,api:accountApi});
 await ac.btn('기존 기록 가져오기').click();
 await ok(()=>{assert.ok(prepared>=1);assert.ok(ac.btn('Google로 예전 계정 불러오기'));assert.ok(ac.text().includes('기록 1개가 있어요'));});
 await ok(async()=>{reads.push(Object.assign(new Error('x'),{code:'auth/popup-closed-by-user'}));await ac.btn('Google로 예전 계정 불러오기').click();await tick();assert.ok(ac.text().includes('로그인 창이 닫혔어요.'));});
 await ok(async()=>{reads.push(Object.assign(new Error('x'),{code:'auth/popup-blocked'}));await ac.btn('Google로 예전 계정 불러오기').click();await tick();assert.ok(ac.text().includes('팝업을 허용'));});
 await ok(async()=>{reads.push({email:'old@example.com',records:[]});await ac.btn('Google로 예전 계정 불러오기').click();await tick();assert.ok(ac.text().includes('기록이 없어요'));assert.equal(ac.btn('가져오기'),null);});
 await ok(async()=>{reads.push({email:'old@example.com',records:JSON.parse(legacyFile).records});await ac.btn('Google로 예전 계정 불러오기').click();await tick();
  const t=ac.text();assert.ok(t.includes('불러온 곳: 예전 계정 (old@example.com) · 기록 4개'));assert.ok(t.includes('추가될 항목'));assert.ok(last().schedulesV2.some(s=>s.sourceId==='legacy:'+u(1)));});
 await ok(async()=>{await ac.btn('이 브라우저의 예전 기록 불러오기').click();await tick();
  assert.ok(ac.text().includes('불러온 곳: 이 브라우저의 예전 기록 · 기록 1개'));assert.deepEqual(last().schedulesV2.map(s=>s.title),['브라우저 기록']);});
}

// ---------- Install as an app (11-13-2) ----------
{
 const mountWith=install=>{const state={},host=new FakeNode('main');const refresh=()=>host.replaceChildren(renderMy(data,state,{online:true,go:()=>{},refresh,onLogout:()=>{},version:'test',api:{},settings:null,install}));refresh();return {host,state,refresh,btn:t=>host.byText('button',t),text:()=>host.textContent};};
 await ok(()=>assert.equal(mount({data}).btn('앱으로 설치'),null)); // no install helper → no menu row
 let prompts=0,answer='accepted',info={installed:false,canPrompt:true,platform:'android',iosSafari:false};
 const v=mountWith({info:()=>info,prompt:async()=>{prompts++;return answer;}});
 await v.btn('앱으로 설치').click();
 await ok(()=>{assert.equal(v.state.view,'install');assert.ok(v.btn('앱 설치하기'));assert.ok(v.text().includes('버튼이 안 되면'));});
 await ok(async()=>{answer='dismissed';await v.btn('앱 설치하기').click();await tick();assert.equal(prompts,1);assert.ok(v.text().includes('설치를 취소했어요'));});
 await ok(async()=>{answer='accepted';await v.btn('앱 설치하기').click();await tick();assert.ok(v.text().includes('설치했어요'));});
 await ok(()=>{info={installed:false,canPrompt:false,platform:'ios',iosSafari:true};v.refresh();assert.equal(v.btn('앱 설치하기'),null);assert.ok(v.text().includes('iPhone·iPad에서 설치하기')&&v.text().includes('홈 화면에 추가'));});
 await ok(()=>{info={installed:false,canPrompt:false,platform:'ios',iosSafari:false};v.refresh();assert.ok(v.text().includes('Safari에서 이 주소를 열어'));});
 await ok(()=>{info={installed:false,canPrompt:false,platform:'desktop',iosSafari:false};v.refresh();assert.ok(v.text().includes('컴퓨터에서 설치하기')&&v.text().includes('Dock에 추가'));});
 await ok(async()=>{info={installed:true,canPrompt:false,platform:'android',iosSafari:false};v.refresh();assert.ok(v.text().includes('이미 앱으로 설치되어 있어요.'));
  await v.btn('‹ MY').click();assert.equal(v.btn('앱으로 설치'),null);/* 11-29-15 installed → row hidden */});
}

// ---------- Notification settings (11-13-5) ----------
{
 let prefs={enabled:false,lead:1440},support={system:true,permission:'default',reason:''},asked=0,tests=0;
 const notify={leads:[[1440,'하루 전'],[180,'3시간 전'],[60,'1시간 전']],prefs:()=>prefs,save:p=>{prefs={...p};},support:()=>support,
  ask:async()=>{asked++;support={...support,permission:'granted'};return 'granted';},test:async()=>{tests++;}};
 const state={},host=new FakeNode('main');
 const refresh=()=>host.replaceChildren(renderMy(data,state,{online:true,go:()=>{},refresh,onLogout:()=>{},version:'test',api:{},settings:null,notify}));refresh();
 const btn=t=>host.byText('button',t),text=()=>host.textContent;
 await ok(()=>assert.equal(mount({data}).btn('알림 설정'),null)); // without the helper it is a plain row
 await btn('알림 설정').click();
 await ok(()=>{assert.equal(state.view,'notify');assert.ok(text().includes('앱이 완전히 꺼져 있을 때는 오지 않아요'));});
 // Turning it on asks for the device permission in the same tap.
 await ok(async()=>{const box=host.find(x=>x.tagName==='LABEL'&&x.textContent==='알림 받기').children[0];box.checked=true;await box.onchange();await tick();
  assert.equal(prefs.enabled,true);assert.equal(asked,1);assert.ok(text().includes('휴대폰 알림으로 받아요'));assert.ok(text().includes('알림이 허용되어 있어요'));});
 await ok(()=>{const sel=host.find(x=>x.tagName==='SELECT');sel.value='60';sel.onchange();assert.equal(prefs.lead,60);});
 await ok(async()=>{await btn('알림 미리 보기').click();await tick();assert.equal(tests,1);});
 await ok(()=>{support={system:false,permission:'unsupported',reason:'ios-browser'};refresh();assert.ok(text().includes('홈 화면에 추가한 moily. 앱에서만'));assert.ok(btn('앱으로 설치 안내 보기'));});
 await ok(()=>{support={system:true,permission:'denied',reason:''};refresh();assert.ok(text().includes('알림이 꺼져 있어요'));});
 await ok(async()=>{await btn('‹ MY').click();assert.ok(btn('알림 설정').textContent.includes('켜짐'));assert.equal(btn('알림').disabled,false);});
}

// ---------- 회원 탈퇴 (11-14-2) ----------
{
 const steps=[];let withdrawn=0,fail=null,backups=0;
 const wApi={info:async()=>({providers:[{id:'google.com'}]}),consent:async()=>({marketingAccepted:false}),backup:async()=>{backups++;return {app:'moily',counts:{}};},
  withdraw:async progress=>{if(fail)throw fail;progress('start',0,0);progress('data',5,10);steps.push('done');},withdrawn:()=>{withdrawn++;}};
 const w=mount({data,api:wApi});
 await w.btn('회원 정보 관리').click();await tick();
 await ok(()=>assert.equal(mount({data}).state.view,undefined)); // (sanity) fresh mount is on My home
 await w.btn('회원 탈퇴').click();
 await ok(()=>{assert.equal(w.state.view,'withdraw');const t=w.text();assert.ok(t.includes('모임 2개, 일정 3개, 활동 기록 2개'));assert.ok(t.includes('지운 기록은 되돌릴 수 없어요.'));assert.ok(t.includes('예전 오르내림 캘린더의 기록'));});
 const go=()=>w.btn('탈퇴하기'),input=()=>w.host.find(x=>x.tagName==='INPUT'&&x.maxLength===10);
 await ok(()=>assert.equal(go().disabled,true)); // nothing typed
 await ok(async()=>{const i=input();i.value='탈 퇴';i.oninput();assert.equal(go().disabled,true);await go().click();assert.equal(steps.length,0);});
 await ok(async()=>{await w.btn('백업 파일 먼저 받기').click();await tick();assert.equal(backups,1);assert.ok(w.text().includes('백업 파일을 받았어요.'));});
 // The sign-in popup was closed: nothing deleted, clear message, can try again.
 await ok(async()=>{fail=Object.assign(new Error('x'),{code:'auth/popup-closed-by-user'});const i=input();i.value='탈퇴';i.oninput();await go().click();await tick();
  assert.ok(w.text().includes('로그인을 취소해 탈퇴하지 않았어요.'));assert.equal(go().disabled,false);});
 await ok(async()=>{fail=new Error('network');await go().click();await tick();assert.ok(w.text().includes('남은 항목부터 이어서 지워요'));});
 await ok(async()=>{fail=null;await go().click();await tick();assert.deepEqual(steps,['done']);assert.ok(w.text().includes('탈퇴가 끝났어요'));});
 await ok(()=>assert.ok(!mount({data,api:{}}).host.textContent.includes('탈퇴하기')));
}


// ---------- 11-19-1 profile area ----------
{
 const {myInitial}=await import('../moily-my.mjs?v=11-29-15');
 await ok(()=>{assert.equal(myInitial(' 오르미'),'오');assert.equal(myInitial('seo'),'S');assert.equal(myInitial(''),'');assert.equal(myInitial('😀abc'),'😀');});
 const d2={...data,profile:{nickname:'유서현',interests:['hiking','running'],bio:'산과 여행, 새로운 도전'}};
 const accApi={info:()=>new Promise(()=>{}),consent:()=>new Promise(()=>{})};const m=mount({data:d2,api:accApi});
 await ok(()=>{const pr=m.host.find(x=>x.className==='my-profile');assert.ok(pr.textContent.includes('유')&&pr.textContent.includes('산과 여행, 새로운 도전'));});
 await ok(()=>{const m3=mount({data:{...data,profile:{nickname:'유서현',interests:['hiking','running']}}});assert.ok(m3.text().includes('관심 활동 · 등산 · 러닝'));});
 await ok(async()=>{await m.host.find(x=>x.className==='my-profile').click();assert.equal(m.state.view,'account');});
 await ok(async()=>{const m4=mount({data:d2,api:accApi});await m4.btn('프로필 수정').click();assert.equal(m4.state.view,'account');});
 await ok(()=>{const off=mount({data:d2,online:false});assert.ok(off.text().includes('오프라인 · 연결되면'));assert.equal(mount({data:d2}).host.find(x=>String(x.className).includes('my-sync-line')),null);});
 const sh=readFileSync('moily-shell.mjs','utf8'),sy=readFileSync('sync.mjs','utf8'),ru=readFileSync('firestore.rules','utf8');
 await ok(()=>{assert.ok(sh.includes('saveProfile:(nick,list,bio)=>themeApi.updateMoilyProfile(uid,nick,list,bio)'));assert.ok(sh.includes('refreshOffline();refreshAvatar();'));assert.ok(sh.includes("m.className='shell-avatar'"));});
 await ok(()=>{assert.ok(sy.includes('...(hasBio?{bio}:{})'));assert.ok(ru.includes("(!('bio' in d) || (d.bio is string && d.bio.size() <= 40))"));});
}

// ---------- 11-19-2 shortcuts and summaries ----------
{
 const {myShortcutCounts,myActivityGlance,myGoalAchievement}=await import('../moily-my.mjs?v=11-29-15');
 const today='2026-12-01';
 const d={clubs:[{id:'c1',name:'오르내림',category:'hiking',status:'active',isFavorite:true},{id:'c2',name:'런',category:'running',status:'active'},{id:'c3',name:'보관',category:'hiking',status:'archived',isFavorite:true}],
  activityTypes:[{id:'t1',clubId:'c1',name:'산행'},{id:'t2',clubId:'c2',name:'러닝'}],schedules:[{id:'s1',clubId:'c1',title:'정기 산행',startDate:'2026-12-05'}],
  activities:[...[1,2,3].map(i=>({id:'a'+i,clubId:'c1',activityTypeId:'t1',customValues:{completedDate:'2026-0'+i+'-01'}})),{id:'r1',clubId:'c2',activityTypeId:'t2',customValues:{completedDate:'2026-05-01'},actualDistance:10},{id:'old',clubId:'c2',activityTypeId:'t2',customValues:{completedDate:'2025-05-01'}},{id:'del',clubId:'c1',activityTypeId:'t1',customValues:{completedDate:'2026-06-01'},deletedAt:1},{id:'x',clubId:'c9',customValues:{completedDate:'2026-07-01'}}],
  bookmarks:[{kind:'schedule',targetId:'s1'},{kind:'schedule',targetId:'gone'}],challenges:[{id:'classic',status:'active'},{id:'plus',status:'removed'}],
  goals:[{id:'g1',title:'올해 30회',metricType:'count',period:'all',targetValue:5},{id:'g2',title:'러닝 100km',metricType:'distance',period:'all',clubId:'c2',targetValue:100},{id:'g3',title:'지운 목표',metricType:'count',period:'all',targetValue:1,deletedAt:1}],
  certifications:[],preferences:{primaryGoalId:'g2'}};
 await ok(()=>assert.deepEqual((({favorite,bookmarks,inbox,challenges})=>({favorite,bookmarks,inbox,challenges}))(myShortcutCounts(d,{inbox:3})),{favorite:1,bookmarks:1,inbox:3,challenges:1}));
 await ok(()=>{const s=myShortcutCounts({});assert.equal(s.favorite,null);assert.equal(s.bookmarks,null);assert.equal(s.challenges,null);});
 await ok(()=>assert.deepEqual(myActivityGlance(d,today).map(x=>[x.name,x.count,x.kind]),[['산행',3,'hike'],['러닝',1,'run'],['활동',1,'record']]));
 await ok(()=>{assert.equal(myActivityGlance({},today),null);assert.deepEqual(myActivityGlance({activities:[]},today),[]);});
 await ok(()=>{const a=myGoalAchievement(d);assert.equal(a.count,2);assert.equal(a.percent,Math.round((Math.min(1,(5)/5)+10/100)/2*100));assert.deepEqual(a.rows.map(r=>[r.id,r.done]),[['g2',false],['g1',true]]);});
 await ok(()=>{assert.equal(myGoalAchievement({}),null);assert.deepEqual(myGoalAchievement({goals:[]}),{percent:0,rows:[],count:0});});
 const m=mount({data:{...d,sync:{syncedAt:Date.now()},profile:{nickname:'뚜기'}}});
 await ok(()=>{const t=m.text();assert.ok(t.includes('나의 활동 한눈에'));assert.ok(t.includes('나의 목표 달성률'));assert.ok(t.includes('러닝 100km'));});
 await ok(()=>{const tile=m.host.find(x=>x.className==='my-tile'&&x.getAttribute('aria-label').startsWith('관심 모임'));assert.equal(tile.getAttribute('aria-label'),'관심 모임 1개');});
 await ok(async()=>{await m.host.find(x=>x.className==='my-summary-head').click();await m.btn('전체보기').click();assert.deepEqual(m.calls.go,['activity-stats','activity-goals']);});
 await ok(()=>{const kids=m.host.children[0].children.map(x=>x.className);assert.ok(kids.indexOf('my-summary')<kids.findIndex(c=>String(c).includes('my-edit-profile')));});
 const sh=readFileSync('moily-shell.mjs','utf8');
 await ok(()=>{for(const k of ["'activity-stats':'activity','activity-goals':'activity','activity-certs':'activity'","if(intent==='inbox'){history.pushState(","inboxCount:()=>moilyUnseenReminders(),","tab:intent.slice(9)"])assert.ok(sh.includes(k),k);});
}

// ---------- 11-19-3 menu groups ----------
{
 const m=mount({data});
 const groups=m.host.all(x=>String(x.className).includes('my-menu-group'));
 await ok(()=>assert.deepEqual(groups.map(g=>g.getAttribute('aria-label')),['나의 모일리','활동 및 데이터','고객지원']));
 const labels=g=>g.all(x=>x.className==='my-row-label').map(x=>x.textContent);
 await ok(()=>{assert.deepEqual(labels(groups[0]),['회원 정보 관리','화면 및 테마','알림 설정']);assert.deepEqual(labels(groups[1]),['나의 활동 통계','외부 캘린더','백업 및 복원','기존 기록 가져오기','휴지통']);assert.deepEqual(labels(groups[2]),['공지사항','자주 묻는 질문','문의하기','이용약관','개인정보 처리방침','버전','로그아웃']);});
 await ok(()=>{assert.ok(groups[1].textContent.includes('월별 · 연간 활동 리포트'));assert.ok(!groups[2].textContent.includes('출시 전 연결')&&groups[2].textContent.includes('uel.shyoo@gmail.com'));assert.equal(m.btn('고객센터'),null);assert.equal(m.btn('이용약관 및 정책'),null);assert.ok(groups[2].textContent.includes('moily. test')&&!groups[2].textContent.includes('개발 버전'));});
 await ok(async()=>{await m.btn('나의 활동 통계').click();assert.deepEqual(m.calls.go,['activity-stats']);});
 await ok(()=>{const lo=m.btn('로그아웃');assert.ok(String(lo.className).includes('my-logout'));assert.ok(lo.parent===groups[2]);});
 await ok(()=>{const css=readFileSync('moily-shell.css','utf8');assert.ok(css.includes('/* 11-19-3 MY menu groups */'));assert.ok(!m.text().includes('개인정보 · 고객 지원'));});
}

// ---------- 11-19-4 check ----------
await ok(()=>{const css=readFileSync('moily-shell.css','utf8');assert.ok(css.includes('.moily .my-page .moily-field .moily-input,.moily .my-settings .moily-field .moily-input{min-height:44px;'));const s=readFileSync('moily-my.mjs','utf8');assert.ok(s.includes("el('h2','moily-heading','회원 정보 관리')"));assert.ok(s.includes("button('‹ 회원 정보 관리',"));});
console.log(n+' my-page assertions passed');
process.exit(0);
