import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installFakeDom,tick} from './fake-dom.mjs';
const {FakeNode}=installFakeDom();
const {moilyBookmarkItems,moilyIsBookmarked,moilyBookmarkButton,renderBookmarks,moilyBookmarkId}=await import('../moily-bookmarks.mjs?v=11-29-1');
const {renderActivity}=await import('../moily-activity.mjs?v=11-29-1');
let n=0;const ok=async f=>{await f();n++;};
const t=s=>({toMillis:()=>s*1000});

const data={
 clubs:[{id:'c1',name:'오르내림',status:'active'},{id:'c9',name:'버린 모임',status:'trashed'}],
 activityTypes:[{id:'t1',clubId:'c1',name:'산행'}],
 schedules:[{id:'s1',clubId:'c1',activityTypeId:'t1',title:'북한산',startDate:'2026-12-20',location:'우이동'},{id:'s2',clubId:'c1',title:'지운 일정',deletedAt:{seconds:1}},{id:'s3',clubId:'c9',title:'버린 모임 일정'}],
 activities:[{id:'a1',clubId:'c1',activityTypeId:'t1',scheduleId:'s1',customValues:{completedDate:'2026-12-20'}}],
 bookmarks:[{kind:'schedule',targetId:'s1',createdAt:t(10)},{kind:'activity',targetId:'a1',createdAt:t(20)},{kind:'schedule',targetId:'s2',createdAt:t(30)},{kind:'schedule',targetId:'s3',createdAt:t(40)},{kind:'schedule',targetId:'gone',createdAt:t(50)}]
};

// ---------- Resolving bookmarks ----------
await ok(()=>assert.deepEqual(moilyBookmarkItems(data).map(i=>i.kind+':'+i.id),['activity:a1','schedule:s1'])); // newest first; trash, trashed clubs, missing left out
await ok(()=>{const [a,s]=moilyBookmarkItems(data);assert.equal(a.title,'북한산');assert.equal(a.sub,'활동 기록 · 2026.12.20 · 오르내림');assert.equal(s.sub,'일정 · 2026.12.20 · 오르내림 · 우이동');});
await ok(()=>{assert.equal(moilyIsBookmarked(data,'schedule','s1'),true);assert.equal(moilyIsBookmarked(data,'activity','s1'),false);assert.equal(moilyBookmarkId('schedule','s1'),'schedule_s1');});

// ---------- Toggle button: optimistic, reverts on failure ----------
{
 const calls=[];let fail=false;
 const b=moilyBookmarkButton({bookmarks:[]},'schedule','s1',async on=>{calls.push(on);if(fail)throw new Error('x');});
 await ok(()=>{assert.equal(b.textContent,'☆ 북마크');assert.equal(b.getAttribute('aria-pressed'),'false');});
 await ok(async()=>{await b.click();await tick();assert.deepEqual(calls,[true]);assert.equal(b.textContent,'★ 북마크됨');});
 await ok(async()=>{fail=true;await b.click();await tick();assert.deepEqual(calls,[true,false]);assert.equal(b.textContent,'★ 북마크됨');}); // failed → back on
}

// ---------- Page ----------
{
 const opened=[],removed=[];const host=new FakeNode('main');
 host.append(renderBookmarks(data,(k,id)=>opened.push([k,id]),(k,id)=>removed.push([k,id])));
 await ok(()=>assert.ok(host.textContent.includes('북마크 2')));
 await ok(async()=>{await host.find(x=>x.tagName==='BUTTON'&&x.className==='search-item').click();assert.deepEqual(opened,[['activity','a1']]);});
 await ok(async()=>{await host.find(x=>x.tagName==='BUTTON'&&x.className==='bookmark-remove').click();assert.deepEqual(removed,[['activity','a1']]);});
 const empty=new FakeNode('main');empty.append(renderBookmarks({...data,bookmarks:[]},()=>{},()=>{}));
 await ok(()=>assert.ok(empty.textContent.includes('아직 북마크가 없어요')));
 const loading=new FakeNode('main');loading.append(renderBookmarks({schedules:[]},()=>{},()=>{}));
 await ok(()=>assert.ok(loading.textContent.includes('불러오는 중')));
}

// ---------- Activity record detail has the toggle ----------
{
 const calls=[];const host=new FakeNode('main');const state={detailId:'a1'};
 host.append(renderActivity({...data,bookmarks:[]},state,()=>{},{bookmark:async(k,id,on)=>calls.push([k,id,on])}));
 const b=host.find(x=>x.tagName==='BUTTON'&&x.className.includes('bookmark-round'));
 await ok(async()=>{assert.ok(b);assert.equal(b.textContent,'☆');await b.click();await tick();assert.deepEqual(calls,[['activity','a1',true]]);assert.equal(b.textContent,'★');assert.ok(b.className.includes('is-on'));});
}

// ---------- Wiring ----------
const shell=readFileSync('moily-shell.mjs','utf8'),sync=readFileSync('sync.mjs','utf8'),rules=readFileSync('firestore.rules','utf8').replace(/\s+/g,' ');
await ok(()=>{assert.ok(shell.includes("bookmarks:'북마크'"));assert.ok(shell.includes("moilyBookmarkButton(homeData,'schedule',x.id,"));assert.ok(shell.includes("from==='bookmarks'?'‹ 북마크'"));});
// 11-15-2: bookmarks moved from the header to the MY shortcuts.
await ok(()=>{assert.ok(readFileSync('moily-my.mjs','utf8').includes("['북마크','bookmarks','bookmark','bookmarks']"));assert.ok(readFileSync('moily-shell.mjs','utf8').includes("if(intent==='bookmarks')"));});
// The id check in setMoilyBookmark must accept ordinary ids (2026-12-01: a lost backslash made it /^[-w]…$/ and refused every id).
await ok(()=>{const re=new RegExp(sync.match(/!\/(\^\[[^\]]*\]\{1,200\}\$)\/\.test\(targetId\)/)[1]);for(const id of ['legacy-00000000-0000-4000-8000-000000000001','abc_DEF-9'])assert.ok(re.test(id),id);assert.ok(!re.test('a/b'));});
await ok(()=>{assert.ok(sync.includes("['bookmarks',['bookmarks'],true]"));assert.ok(sync.includes("moilyWithdrawCollections=Object.freeze(['bookmarks',"));});
await ok(()=>assert.ok(rules.includes('match /accounts/{uid}/bookmarks/{id} { allow read: if owner(uid);')));
// The rules file is whole (2026-12-01: a $' in a replacement string once pasted the file into itself).
await ok(()=>{for(const s of ['service cloud.firestore','function withdrawing(','match /accounts/{uid}/bookmarks/{id}'])assert.equal(rules.split(s).length-1,1,s);assert.equal((rules.match(/{/g)||[]).length,(rules.match(/}/g)||[]).length);});

console.log(n+' bookmark assertions passed');
process.exit(0);
