import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MOILY_NOTICE_LIMITS,moilyNoticeDraft,moilySortNotices,moilyNoticeUnread,moilyNoticeIdPattern,moilyNoticeSeenKey} from '../moily-notice-core.mjs';
let n=0;const ok=f=>{f();n++;};
/* 11-30-1 공지사항 core */
ok(()=>{assert.deepEqual(MOILY_NOTICE_LIMITS,{title:40,body:2000});});
ok(()=>{assert.deepEqual(moilyNoticeDraft({title:'  점검   안내 ',body:'\r\n첫 줄\r\n둘째 줄  ',pinned:'yes'}),{title:'점검 안내',body:'첫 줄\n둘째 줄',pinned:false});});
ok(()=>{assert.equal(moilyNoticeDraft({title:'a',body:'b',pinned:true}).pinned,true);});
ok(()=>{for(const [d,code] of [[{title:'',body:'b'},'moily/notice-title'],[{title:'가'.repeat(41),body:'b'},'moily/notice-title-long'],[{title:'a',body:'  '},'moily/notice-body'],[{title:'a',body:'가'.repeat(2001)},'moily/notice-body-long']])assert.throws(()=>moilyNoticeDraft(d),e=>e.code===code);});
ok(()=>{assert.equal(moilyNoticeDraft({title:'가'.repeat(40),body:'가'.repeat(2000)}).title.length,40);});
const ts=m=>({toMillis:()=>m});
const list=[{id:'a',status:'published',pinned:false,publishedAt:ts(300)},{id:'b',status:'published',pinned:true,publishedAt:ts(100)},{id:'c',status:'draft',pinned:false,publishedAt:null,updatedAt:ts(500)},{id:'d',status:'published',pinned:false,publishedAt:ts(200)}];
ok(()=>{assert.deepEqual(moilySortNotices(list).map(x=>x.id),['b','a','d']);});
ok(()=>{assert.deepEqual(moilySortNotices(list,{admin:true}).map(x=>x.id),['c','b','a','d']);});
ok(()=>{assert.equal(moilyNoticeUnread(list,150),2);assert.equal(moilyNoticeUnread(list,300),0);});
ok(()=>{const now=40*24*3600*1000;assert.equal(moilyNoticeUnread([{status:'published',publishedAt:ts(now-1000)},{status:'published',publishedAt:ts(1)}],0,now),1);});
ok(()=>{assert.ok(moilyNoticeIdPattern.test('Ab_-9'));assert.ok(!moilyNoticeIdPattern.test('a/b'));assert.equal(moilyNoticeSeenKey('u1'),'moily.noticeSeen.u1');});
const sync=readFileSync('sync.mjs','utf8'),rules=readFileSync('firestore.rules','utf8');
ok(()=>{for(const f of ['export async function isMoilyAdmin(uid)','export function observeMoilyNotices(admin,onList,onError)','export async function saveMoilyNotice(uid,id,draft,publish=null)','export async function deleteMoilyNotice(uid,id)'])assert.ok(sync.includes(f),f);assert.ok(sync.includes("where('status','==','published')"));});
ok(()=>{assert.ok(rules.includes('match /admins/{uid}'));assert.ok(rules.includes('allow list, write: if false;'));assert.ok(rules.includes("shortText(d.title, 40) && shortText(d.body, 2000)"));assert.ok(rules.includes('allow delete: if isAdmin();'));});
/* 11-30-2 member screens */
const my=readFileSync('moily-my.mjs','utf8'),sh=readFileSync('moily-shell.mjs','utf8'),inbox=readFileSync('moily-inbox.mjs','utf8'),css=readFileSync('moily-shell.css','utf8');
ok(()=>{assert.ok(my.includes("if(state.view==='notices')return renderNotices(data,state,{refresh,notices});"));assert.ok(my.includes("noticeRow(notices,view('notices',{noticeId:null,noticeSeenBefore:undefined,noticeEdit:null}))"));assert.ok(my.includes("title:'아직 공지가 없어요.'"));assert.ok(my.includes("'‹ 공지사항'"));});
ok(()=>{assert.ok(sh.includes("watchNotices(api,g,false);"));assert.ok(sh.includes('stopNotices();stopNotices=()=>{};noticeAdmin=false;homeData={};'));assert.ok(sh.includes("'help','notices'];"));assert.ok(sh.includes('notices:{unread:noticeUnread,lastSeen:noticeSeen,markSeen:markNoticesSeen,'));assert.ok(sh.includes('icon:moilyIcon(routeIcons[key])}))));updateNoticeDot();'));});
ok(()=>{assert.ok(inbox.includes('if(notices?.unread>0)'));assert.ok(inbox.includes("'새 공지'"));});
ok(()=>{for(const r of ['.moily #shell-nav-items a[data-dot]::after{','.moily .my-row-meta.my-row-new{','.moily .my-notice-text{margin:0;font-size:15px;line-height:1.7;white-space:pre-line'])assert.ok(css.includes(r),r);const tail=css.slice(css.indexOf('/* 11-30-2')).split('/* 11-31-1')[0];assert.ok([...tail.matchAll(/font-size:(\d+)px/g)].every(m=>[12,13,15,16,18,24].includes(+m[1])));});
const {moilyNoticeDate,moilyNoticeErrors}=await import('../moily-my.mjs?v=11-29-15');
ok(()=>{assert.equal(moilyNoticeDate({toMillis:()=>new Date(2026,11,8,9).getTime()}),'2026.12.08');assert.equal(moilyNoticeDate(null),'');});
/* 11-30-3 admin screens */
ok(()=>{for(const c of ['moily/notice-title','moily/notice-title-long','moily/notice-body','moily/notice-body-long','moily/notice-offline','moily/notice-gone','permission-denied'])assert.ok(moilyNoticeErrors[c],c);});
ok(()=>{const my2=readFileSync('moily-my.mjs','utf8');assert.ok(my2.includes('if(admin&&state.noticeEdit)return noticeEditor(state,{refresh,notices});'));for(const s of ['공지 쓰기','임시 저장','게시하기','게시 내리기','이 공지를 지울까요?','작성 중인 내용을 버릴까요?','moilySortNotices(data.notices,{admin})'])assert.ok(my2.includes(s),s);});
ok(()=>{const sh2=readFileSync('moily-shell.mjs','utf8');assert.ok(sh2.includes('api.isMoilyAdmin(uid).then(a=>{if(g!==generation||!a)return;noticeAdmin=true;watchNotices(api,g,true);refreshMy();});'));assert.ok(sh2.includes("if(myState.view==='notices'&&myState.noticeEdit?.drawn)return;"));assert.ok(sh2.includes('noticeAdmin=false;homeData={};'));assert.ok(sh2.includes('remove:id=>themeApi.deleteMoilyNotice(uid,id)'));});
ok(()=>{const c2=readFileSync('moily-shell.css','utf8'),tail=c2.slice(c2.indexOf('/* 11-30-3')).split('/* 11-31-1')[0];assert.ok(tail.includes('.moily .my-notice-msg:empty{display:none}'));assert.ok([...tail.matchAll(/font-size:(\d+)px/g)].every(m=>[12,13,15,16,18,24].includes(+m[1])));});
ok(()=>{const my3=readFileSync('moily-my.mjs','utf8');assert.equal(my3.split('notices?.markSeen?.();').length,3);});
/* 11-30-4 home notice bar */
{
 const {moilyHomeNotice,moilyNoticeHomeKey}=await import('../moily-home.mjs?v=11-31-2');
 const ts=ms=>({toMillis:()=>ms});const now=Date.UTC(2026,11,8);const day=864e5;
 const pin={id:'p1',title:'고정 공지',status:'published',pinned:true,publishedAt:ts(now-40*day)};
 const fresh={id:'f1',title:'새 소식',status:'published',pinned:false,publishedAt:ts(now-day)};
 const old={id:'o1',title:'지난 소식',status:'published',pinned:false,publishedAt:ts(now-10*day)};
 const draft={id:'d1',title:'임시',status:'draft',pinned:true,publishedAt:null};
 await ok(()=>{assert.equal(moilyNoticeHomeKey('u1'),'moily.noticeHome.u1');assert.equal(moilyHomeNotice([fresh,pin,draft],0,null,now).id,'p1');});
 await ok(()=>{assert.equal(moilyHomeNotice([fresh,pin],0,'p1',now).id,'f1');assert.equal(moilyHomeNotice([fresh,old],now-5*day,null,now).id,'f1');assert.equal(moilyHomeNotice([old],now-5*day,null,now),null);assert.equal(moilyHomeNotice([draft],0,null,now),null);assert.equal(moilyHomeNotice(null,0),null);});
 const {installFakeDom}=await import('./fake-dom.mjs');installFakeDom();
 const {renderHome}=await import('../moily-home.mjs?v=11-31-2');
 const walk=r=>{const all=[];(function w(x){all.push(x);for(const c of x.children||x.childNodes||[])w(c);})(r);return all;};
 await ok(()=>{let opened=0,closed=0;const all=walk(renderHome({clubs:[],schedules:[],goals:[]},{},null,{},null,{notice:{title:'점검 안내',pinned:true,open:()=>opened++,close:()=>closed++}}));
  const bar=all.find(x=>x.className==='home-notice');assert.ok(bar);assert.ok(bar.textContent.includes('점검 안내'));assert.ok(bar.textContent.includes('공지'));
  all.find(x=>x.className==='home-notice-open').onclick();all.find(x=>x.className==='home-notice-close').onclick();assert.equal(opened,1);assert.equal(closed,1);});
 await ok(()=>{assert.ok(!walk(renderHome({clubs:[],schedules:[],goals:[]},{},null)).some(x=>x.className==='home-notice'));});
 const sh=readFileSync('moily-shell.mjs','utf8'),css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{assert.ok(sh.includes("if(v==='notices'){myState.noticeId=pendingNoticeId;pendingNoticeId=null;"));assert.ok(sh.includes("open:()=>{pendingNoticeId=n.id;location.hash='my/notices';}"));assert.ok(sh.includes('refreshInbox();refreshHome();'));});
 await ok(()=>{for(const r of ['.moily .moily-home .home-notice{','.moily .home-notice-title{','.moily .home-notice-close{'])assert.ok(css.includes(r),r);const tail=css.slice(css.indexOf('/* 11-30-4')).split('/* 11-31-1')[0];assert.ok([...tail.matchAll(/font-size:(\d+)px/g)].every(m=>[12,13,15,16,18,24].includes(+m[1])));});
}
console.log(n+' notice assertions passed');
