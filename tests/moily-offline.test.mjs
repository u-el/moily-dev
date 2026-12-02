import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {moilyOfflineGuard,moilyOfflineBanner,moilyIsWrite,moilyOfflineWrites,moilyOfflineMessage} from '../moily-offline.mjs';
let n=0;const ok=async f=>{await f();n++;};

// ---------- Which calls are writes ----------
await ok(()=>assert.ok(['updateMoilyClub','trashMoilySchedule','completeMoilySchedule','saveMoilyGoal','setMoilyClubArchived','purgeMoilyClub','restoreMoilyBackup','importMoilySharedSchedule','linkMoilyLogin','createMoilyShare','changeMoilyRecurrence'].every(moilyIsWrite)));
await ok(()=>assert.ok(!['observeMoilyHome','ensureMoilyProfile','logout','getMoilyAccountInfo','planMoilyRestore','exportMoilyBackup','defaultMoilyLayout','moilyShareSnapshot'].some(moilyIsWrite)));
await ok(()=>assert.deepEqual([...moilyOfflineWrites].sort(),['createMoilyActivity','createMoilySchedule','saveMoilyLayout','saveMoilyTheme','setMoilyBookmark']));

// ---------- Guard ----------
let online=false;const blocked=[],calls=[];
const api={updateMoilyClub:async(...a)=>{calls.push(['update',a]);return 'ok';},createMoilySchedule:async()=>{calls.push(['create']);return 'queued';},
 observeMoilyHome:()=>'stop',moilyClubTemplates:{hiking:{}},saveMoilyTheme:async()=>'theme'};
const g=moilyOfflineGuard(api,{online:()=>online,onBlocked:name=>blocked.push(name)});
await ok(async()=>{await assert.rejects(g.updateMoilyClub('u',{}),e=>e.code==='moily/offline');assert.deepEqual(blocked,['updateMoilyClub']);assert.equal(calls.length,0);});
await ok(async()=>{assert.equal(await g.createMoilySchedule('u',{}),'queued');assert.equal(await g.saveMoilyTheme(),'theme');}); // allowed offline
await ok(()=>{assert.equal(g.observeMoilyHome(),'stop');assert.equal(g.moilyClubTemplates,api.moilyClubTemplates);});
await ok(async()=>{online=true;assert.equal(await g.updateMoilyClub('u',{a:1}),'ok');assert.deepEqual(calls.at(-1),['update',['u',{a:1}]]);assert.equal(blocked.length,1);});
await ok(()=>assert.ok(moilyOfflineMessage.includes('오프라인')));

// ---------- Banner ----------
await ok(()=>{const b=moilyOfflineBanner({online:false});assert.equal(b.show,true);assert.equal(b.tone,'offline');assert.ok(b.text.includes('새 일정과 활동 기록'));});
await ok(()=>{const b=moilyOfflineBanner({online:false,pending:true});assert.equal(b.tone,'offline');}); // offline wins
await ok(()=>{const b=moilyOfflineBanner({online:true,pending:true});assert.equal(b.tone,'pending');assert.ok(b.title.includes('다시 연결'));});
await ok(()=>assert.equal(moilyOfflineBanner({online:true}).show,false));

// ---------- Wiring ----------
const shell=readFileSync('moily-shell.mjs','utf8'),sync=readFileSync('sync.mjs','utf8');
await ok(()=>assert.match(shell,/moilyOfflineGuard\(await import\('\.\/sync\.mjs\?v=[\w-]+'\)/)); // every shell write goes through the guard
await ok(()=>assert.ok(shell.includes("addEventListener('moily-offline-write-failed'")));
// The two offline creates queue a batch instead of a server transaction, and only for brand-new, non-imported records.
await ok(()=>assert.match(sync,/expectedVersion===null&&record\.sourceId==null&&moilyOffline\(\)/));
await ok(()=>assert.match(sync,/export async function createMoilyActivity[\s\S]{0,600}if\(moilyOffline\(\)\)/));

// ---------- Sign-out on a shared device (11-13-4) ----------
// Other moily tabs are told to let go of the device copy, schedule drafts are removed, and clearing is retried.
await ok(()=>assert.ok(sync.includes("new BroadcastChannel('moily-session')")&&sync.includes("postMessage('logout')")));
await ok(()=>assert.match(sync,/export async function logout\(\)[\s\S]{0,700}moilyDeviceKeys\(keys\)[\s\S]{0,300}clearIndexedDbPersistence/));
// The draft key the schedule form writes is one logout removes.
await ok(()=>{const prefix=sync.match(/k\.startsWith\('([^']+)'\)/)[1];const key=shell.match(/const draftKey='([^']+)'/)[1];assert.ok(key.startsWith(prefix),key+' vs '+prefix);});
// 11-14-1: a link's data-club rides along with its intent into the new-schedule form.
await ok(()=>{assert.ok(shell.includes("pendingClub=a.dataset.club||null"));assert.ok(shell.includes('openScheduleForm(null,clubIntent)'));assert.ok(shell.includes('presetClub&&clubs.some(c=>c.id===presetClub)'));});

// ---------- 11-14-2 회원 탈퇴: steps happen in this order ----------
{
 const fn=sync.slice(sync.indexOf('export async function withdrawMoilyAccount'));
 const at=s=>{const i=fn.indexOf(s);assert.ok(i>=0,s);return i;};
 await ok(()=>{const order=['reauthenticateWithPopup(user,provider)',"setDoc(doc(db,'accounts',uid,'settings','moilyWithdrawal')","doc(db,'sharesV2',d.id)","deleteMoilyRefs(refs","deleteMoilyRefs([doc(db,'accounts',uid,'settings','moilyWithdrawal')])",'clearIndexedDbPersistence(db)','await deleteUser(user)'].map(at);
  assert.deepEqual([...order].sort((a,b)=>a-b),order);});
 // Nothing is awaited before the sign-in popup (it must open straight from the tap).
 await ok(()=>assert.ok(!fn.slice(0,fn.indexOf('await reauthenticateWithPopup')).includes('await ')));
 await ok(()=>assert.ok(shell.includes("withdraw:progress=>themeApi.withdrawMoilyAccount(uid,")&&shell.includes("#withdrawn")));
 await ok(()=>assert.ok(readFileSync('moily-login.mjs','utf8').includes("location.hash==='#withdrawn'")));
 const rules=readFileSync('firestore.rules','utf8');
 await ok(()=>assert.ok(rules.replace(/\s+/g,' ').includes('match /accounts/{uid}/{document=**} { allow delete: if withdrawing(uid); }')));
}

// ---------- 11-14-3 search wiring ----------
await ok(()=>{assert.match(shell,/const pageRoutes={search:'검색'[,}]/);assert.ok(shell.includes("else if(next==='search')refreshSearch();"));
 assert.ok(shell.includes("refreshMy();refreshSearch();")); // results follow live data
 assert.ok(shell.includes("if(detailIntent){monthView.detailId=detailIntent;monthView.detailFrom=detailFrom;}"));
 assert.ok(shell.includes("from==='search'?'‹ 검색'"));
 assert.ok(shell.includes("if(activityIntent&&next==='activity')activityState.detailId=activityIntent;"));});
await ok(()=>{const html=readFileSync('moily-shell.html','utf8');assert.ok(html.includes('<a class="shell-tool" href="#search" data-icon="search" aria-label="검색">'));assert.ok(!html.includes('<button disabled>검색</button>'));});

// 11-14-4b: the reconnect banner needs an actual offline spell first (an online save is pending for a moment too).
await ok(()=>assert.ok(shell.includes('pending:wasOffline&&!!homeData.sync?.pending')));

console.log(n+' offline assertions passed');
process.exit(0);
