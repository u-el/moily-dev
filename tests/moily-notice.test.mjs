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
ok(()=>{assert.ok(my.includes("if(state.view==='notices')return renderNotices(data,state,{refresh,notices});"));assert.ok(my.includes("noticeRow(notices,view('notices',{noticeId:null,noticeSeenBefore:undefined}))"));assert.ok(my.includes("title:'아직 공지가 없어요.'"));assert.ok(my.includes("'‹ 공지사항'"));});
ok(()=>{assert.ok(sh.includes("stopNotices=api.observeMoilyNotices(false,"));assert.ok(sh.includes('stopNotices();stopNotices=()=>{};homeData={};'));assert.ok(sh.includes("'help','notices'];"));assert.ok(sh.includes('notices:{unread:noticeUnread,lastSeen:noticeSeen,markSeen:markNoticesSeen}'));assert.ok(sh.includes('icon:moilyIcon(routeIcons[key])}))));updateNoticeDot();'));});
ok(()=>{assert.ok(inbox.includes('if(notices?.unread>0)'));assert.ok(inbox.includes("'새 공지'"));});
ok(()=>{for(const r of ['.moily #shell-nav-items a[data-dot]::after{','.moily .my-row-meta.my-row-new{','.moily .my-notice-text{margin:0;font-size:15px;line-height:1.7;white-space:pre-line'])assert.ok(css.includes(r),r);const tail=css.slice(css.indexOf('/* 11-30-2'));assert.ok([...tail.matchAll(/font-size:(\d+)px/g)].every(m=>[12,13,15,16,18,24].includes(+m[1])));});
const {moilyNoticeDate}=await import('../moily-my.mjs?v=11-30-2');
ok(()=>{assert.equal(moilyNoticeDate({toMillis:()=>new Date(2026,11,8,9).getTime()}),'2026.12.08');assert.equal(moilyNoticeDate(null),'');});
console.log(n+' notice assertions passed');
