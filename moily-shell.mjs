import {moilyEmpty,moilyLoading,moilyLoadError} from './moily-empty.mjs?v=11-29-8';
import {moilyIsDev} from './moily-env.mjs?v=11-27-3b';
import {moilyAvatarUrl} from './moily-photo.mjs?v=11-28-3';
import {generateOccurrences} from './moily-recurrence.mjs?v=11-8-7b';
import {button,calendarDay,scheduleCard} from './moily-components.mjs';
import {renderClubs} from './moily-clubs.mjs?v=11-35-1';
import {renderHome,moilyHomeNotice,moilyNoticeHomeKey} from './moily-home.mjs?v=11-33-1';
import {goalAchievementChanges} from './moily-goals.mjs?v=11-29-8';
import {renderActivity,renderCompletion,certificationLabel,certificationOptions,certificationOptionValue} from './moily-activity.mjs?v=11-33-1';
import {moilyChallengesToAdopt} from './moily-challenges.mjs?v=11-19-1';
import {renderShareManager,renderShareImport,renderSourcePanel} from './moily-share.mjs?v=11-29-8';
import {navigation} from './moily-components.mjs';
import {moilyIcon,moilyActivityKind,moilyTypeIconName} from './moily-icons.mjs?v=11-29-6';
import {moilyAsk} from './moily-ask.mjs?v=11-27-6b';
import {calendarMonthCells,calendarWeekdayRow,calendarCell,calendarEventCard,calendarFab,calendarDayTitle,calendarTimelineView,calendarYearTile,calendarMonthGroups} from './moily-calendar-view.mjs?v=11-29-8';
import {renderMy,myInitial} from './moily-my.mjs?v=11-31-3';
import {moilyInstallInfo,moilyPromptInstall,moilyInstallTipVisit,moilyInstallTipClose} from './moily-pwa.mjs?v=11-29-15';
import {moilyOfflineGuard,moilyOfflineBanner,moilyOfflineMessage,moilyToast} from './moily-offline.mjs?v=11-13-3';
import {renderSearch} from './moily-search.mjs?v=11-29-8';
import {moilyBookmarkButton,renderBookmarks} from './moily-bookmarks.mjs?v=11-29-8';
import {moilyStartReminders,moilyNotifyPrefs,moilySaveNotifyPrefs,moilyNotifySupport,moilyAskNotifyPermission,moilyNotifyLeads,moilyUnseenReminders,moilyMarkRemindersSeen} from './moily-notify.mjs?v=11-14-5';
import {moilyNoticeUnread,moilyNoticeSeenKey,moilySortNotices} from './moily-notice-core.mjs?v=11-30-1';
import {renderInbox} from './moily-inbox.mjs?v=11-30-2';
const settingsNode=document.getElementById('shell-settings');
const $=id=>document.getElementById(id)||settingsNode?.querySelector('#'+id)||null;
// 11-15-2 concept B tabs: 홈 · 캘린더 · 모임 · 기록 · MY with line icons.
const routes={home:'홈',calendar:'캘린더',clubs:'모임',activity:'기록',my:'MY'};
const routeIcons={home:'home',calendar:'calendar',clubs:'clubs',activity:'record',my:'user'};
for(const a of document.querySelectorAll('.shell-header-tools .shell-tool[data-icon]'))a.prepend(moilyIcon(a.dataset.icon));
/* 11-14-3 pages reached from the header (not tabs in the bottom bar). */
const pageRoutes={search:'검색',bookmarks:'북마크',inbox:'알림'};
let stopTheme=()=>{},themeApi=null,themeReady=false,themeBusy=false;
const themeSelect=$('shell-theme'),themeStatus=$('shell-theme-status');
function applyTheme(value){document.body.dataset.theme=value;themeSelect.value=value;}
function resetTheme(){stopTheme();stopTheme=()=>{};themeReady=false;themeBusy=false;applyTheme('system');themeSelect.disabled=true;themeStatus.textContent='설정을 불러오는 중…';}
function watchTheme(api,account,g){themeApi=api;stopTheme=api.observeMoilyTheme(account,(value,meta)=>{if(g!==generation)return;applyTheme(value);themeReady=!meta.fromCache&&!meta.hasPendingWrites;themeSelect.disabled=!themeReady||themeBusy;themeStatus.textContent=meta.hasPendingWrites?'저장 중…':meta.fromCache?'오프라인 설정':'계정 설정 동기화 완료';},()=>{if(g!==generation)return;themeReady=false;themeSelect.disabled=true;themeStatus.textContent='설정을 불러오지 못했어요. 새로고침해 주세요.';});}
let stopLayout=()=>{},layoutDevice=null,layoutEpoch=0,layoutDraft=null,layoutReady=false,layoutBusy=false,layoutDirty=false;
const layoutDrafts=new Map();let savedHomeLayout=null;
const cardLabels={hero:'메인 카드',clubs:'모임',calendar:'캘린더',upcoming:'다가오는 일정',goals:'목표'};
function layoutLock(){ $('layout-fields').disabled=!layoutReady||layoutBusy; }
function resetLayout(){savedHomeLayout=null;++layoutEpoch;stopLayout();stopLayout=()=>{};layoutDevice=null;layoutDraft=null;layoutReady=false;layoutBusy=false;layoutDirty=false;$('layout-cards').replaceChildren();$('layout-status').textContent='설정을 불러오는 중…';layoutLock();}
function drawLayout(){
 const h=layoutDraft.homeLayout,container=$('layout-cards');container.replaceChildren();
 h.order.forEach((key,i)=>{const row=document.createElement('div'),label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=!h.hidden.includes(key);check.onchange=()=>{h.hidden=check.checked?h.hidden.filter(x=>x!==key):[...h.hidden,key];markLayout();};label.append(check,cardLabels[key]);row.append(label);
 for(const [delta,title] of [[-1,'위로'],[1,'아래로']]){const b=document.createElement('button');b.type='button';b.textContent=title;b.setAttribute('aria-label',cardLabels[key]+' '+title);b.disabled=i+delta<0||i+delta>=h.order.length;b.onclick=()=>{[h.order[i],h.order[i+delta]]=[h.order[i+delta],h.order[i]];markLayout();drawLayout();};row.append(b);}container.append(row);});
 $('layout-size').value=h.cardSize;$('layout-calendar').value=layoutDraft.calendarView;
}
function markLayout(){layoutDirty=true;$('layout-status').textContent='저장하지 않은 변경 사항';}
function watchLayout(api,account,g){if(layoutDirty&&layoutDevice&&layoutDraft)layoutDrafts.set(layoutDevice,layoutDraft);resetLayout();const epoch=layoutEpoch,d=device();layoutDevice=d;refreshHome();if(layoutDrafts.has(d)){layoutDraft=layoutDrafts.get(d);layoutDirty=true;drawLayout();$('layout-status').textContent='저장하지 않은 변경 사항';}$('layout-device').textContent=labels[d]+' 레이아웃';
 stopLayout=api.observeMoilyLayout(account,d,(value,meta)=>{if(g!==generation||epoch!==layoutEpoch)return;layoutReady=!meta.fromCache&&!meta.hasPendingWrites;if(!meta.hasPendingWrites){if(JSON.stringify(savedHomeLayout)!==JSON.stringify(value)){savedHomeLayout=structuredClone(value);refreshHome();}}if(!layoutDirty){layoutDraft=value;drawLayout();$('layout-status').textContent=meta.hasPendingWrites?'저장 중…':meta.fromCache?'오프라인 설정':'레이아웃 설정 동기화 완료';}layoutLock();},()=>{if(g!==generation||epoch!==layoutEpoch)return;layoutReady=false;layoutLock();$('layout-status').textContent='설정 확인 실패. 새로고침해 주세요.';});
}
async function persistLayout(reset=false){if(!uid||!layoutReady||layoutBusy||!layoutDraft)return;const epoch=layoutEpoch,g=generation,d=layoutDevice,account=uid;const value=reset?themeApi.defaultMoilyLayout():layoutDraft;layoutBusy=true;layoutLock();$('layout-status').textContent='저장 중…';try{await themeApi.saveMoilyLayout(account,d,value);if(g===generation&&layoutDrafts.get(d)===value)layoutDrafts.delete(d);if(g===generation&&epoch===layoutEpoch){layoutDraft=value;savedHomeLayout=structuredClone(value);refreshHome();layoutDrafts.delete(d);layoutDirty=false;drawLayout();$('layout-status').textContent='레이아웃 설정 저장 완료';}}catch{if(g===generation&&epoch===layoutEpoch)$('layout-status').textContent='저장 실패. 다시 시도해 주세요.';}finally{if(g===generation&&epoch===layoutEpoch){layoutBusy=false;layoutLock();}}}
$('layout-size').onchange=()=>{if(layoutDraft){layoutDraft.homeLayout.cardSize=$('layout-size').value;markLayout();}};
$('layout-calendar').onchange=()=>{if(layoutDraft){layoutDraft.calendarView=$('layout-calendar').value;markLayout();}};
$('layout-save').onclick=()=>persistLayout();
$('layout-reset').onclick=async()=>{if(await moilyAsk('현재 기기 레이아웃만 기본값으로 복원할까요?'))persistLayout(true);};
let stopHome=()=>{},homeData={},homeTemplates={},calendarState={},clubState={};
function refreshClubs(){if(uid&&(current==='clubs'||current?.startsWith('clubs/')))$('shell-content').replaceChildren(renderClubs(homeData,homeTemplates,clubState,refreshClubs,draft=>themeApi.createMoilyClub(uid,draft),(id,changes)=>themeApi.updateMoilyClub(uid,id,changes),(id,draft)=>themeApi.saveMoilyActivityType(uid,id,draft),(id,kind,version,ids)=>themeApi.setMoilyClubPreference(uid,id,kind,version,ids),(id,archived,version)=>themeApi.setMoilyClubArchived(uid,id,archived,version),(id,trash,version,confirmation)=>themeApi.setMoilyClubTrashed(uid,id,trash,version,confirmation),{plan:id=>themeApi.planMoilyClubPurge(uid,id),run:(plan,name,progress)=>themeApi.purgeMoilyClub(uid,plan,name,progress)}));if(uid&&current==='clubs')$('shell-title-tools').replaceChildren(...(clubState.selectedId||clubState.creating?[]:[clubAddTool()]));}
function clubAddTool(){const b=document.createElement('button');b.type='button';b.className='calendar-tool clubs-add-tool';b.setAttribute('aria-label','모임 추가');b.title='모임 추가';b.append(moilyIcon('plus',{size:24}));b.onclick=()=>{clubState.creating=true;clubState.menuId=null;refreshClubs();};return b;}
let activityState={};const goalWrites=new Set(),challengeAdoptions=new Set();
/* 11-18-4: members who already have certifications start with those programs added (only when nothing about them is stored yet). */
function reconcileChallenges(){if(!uid||!themeApi||!homeData.sync||homeData.sync.fromCache)return;const drafts=moilyChallengesToAdopt(homeData).map(d=>d.templateId?d:{...d,id:'adopt-'+moilyTextKey(d.catalogId)}).filter(d=>!challengeAdoptions.has(d.templateId||d.id));if(!drafts.length)return;for(const d of drafts)challengeAdoptions.add(d.templateId||d.id);themeApi.saveMoilyChallenges(uid,drafts.slice(0,20)).catch(()=>{for(const d of drafts)challengeAdoptions.delete(d.templateId||d.id);});}
function moilyTextKey(s){let h=2166136261;for(const ch of String(s)){h^=ch.codePointAt(0);h=Math.imul(h,16777619)>>>0;}return h.toString(16)+'-'+String(s).length;}
function reconcileGoals(){if(!uid||!themeApi)return;const account=uid;for(const x of goalAchievementChanges(homeData)){const key=x.goal.id+':'+x.goal.version;if(goalWrites.has(key))continue;goalWrites.add(key);themeApi.setMoilyGoalAchievement(account,x.goal.id,x.goal.version,x.snapshot).catch(()=>{});}}
/* 11-19-1 header MY tool: the member's first letter in a round mark once the profile is known. */
function refreshAvatar(){const a=document.querySelector('.shell-header-tools .shell-tool[href="#my"]');if(!a)return;const c=myInitial(homeData.profile?.nickname),url=moilyAvatarUrl(homeData.profile);let m=a.querySelector('.shell-avatar');
 if(!c&&!url){m?.remove();a.querySelector('svg')?.removeAttribute('hidden');return;}
 if(!m){m=document.createElement('span');m.className='shell-avatar';m.setAttribute('aria-hidden','true');a.prepend(m);}
 /* 11-28-3 the profile photo when there is one, else the first letter */
 if(url){let i=m.querySelector('img');if(!i){i=document.createElement('img');i.className='shell-avatar-img';i.alt='';i.decoding='async';i.draggable=false;}if(i.getAttribute('src')!==url)i.src=url;m.replaceChildren(i);m.classList.add('has-photo');}
 else{m.textContent=c;m.classList.remove('has-photo');}
 a.querySelector('svg')?.setAttribute('hidden','');}
function refreshActivity(){if(uid&&current==='activity'){const view=renderActivity(homeData,activityState,refreshActivity,{templates:homeTemplates,bookmark:(kind,id,on)=>themeApi.setMoilyBookmark(uid,kind,id,on),create:draft=>themeApi.createMoilyActivity(uid,draft),update:(id,version,draft)=>themeApi.updateMoilyActivity(uid,id,version,draft),trash:(id,version,certs)=>themeApi.trashMoilyActivity(uid,id,version,certs),restore:(id,version,certs)=>themeApi.restoreMoilyActivity(uid,id,version,certs),purge:ids=>themeApi.purgeMoilyActivities(uid,ids),saveGoal:(draft,version)=>themeApi.saveMoilyGoal(uid,draft,version),trashGoal:(id,version)=>themeApi.trashMoilyGoal(uid,id,version),setPrimaryGoal:id=>themeApi.setMoilyPrimaryGoal(uid,id),saveChallenges:drafts=>themeApi.saveMoilyChallenges(uid,drafts),updateChallenge:(id,version,draft)=>themeApi.updateMoilyChallenge(uid,id,version,draft),removeChallenge:(id,version)=>themeApi.removeMoilyChallenge(uid,id,version),openSchedule:id=>{pendingDetail=id;pendingDetailFrom='activity';location.hash='calendar';}});$('shell-content').replaceChildren(view);$('shell-title-tools').replaceChildren(...(view.tools||[]));}}
let myState={};
/* 11-30-2 공지사항: published notices for everyone signed in; the MY tab and header MY get a dot while some are unseen on this device. */
let stopNotices=()=>{},noticeAdmin=false,pendingNoticeId=null;
/* 11-30-3 admins (admins/{uid}) watch every notice, drafts included; members only published ones. */
function watchNotices(api,g,admin){stopNotices();stopNotices=api.observeMoilyNotices(admin,list=>{if(g!==generation)return;homeData={...homeData,notices:list,noticeError:false};updateNoticeDot();updateInboxBadge();refreshMy();refreshInbox();refreshHome();},()=>{if(g!==generation)return;homeData={...homeData,notices:null,noticeError:true};refreshMy();});}
function noticeSeen(){try{return Number(localStorage.getItem(moilyNoticeSeenKey(uid)))||0;}catch{return 0;}}
function noticeUnread(){return uid&&Array.isArray(homeData.notices)?moilyNoticeUnread(homeData.notices,noticeSeen()):0;}
function markNoticesSeen(){const latest=Math.max(0,...(homeData.notices||[]).filter(n=>n.status==='published').map(n=>n.publishedAt?.toMillis?.()||0));if(uid&&latest>noticeSeen()){try{localStorage.setItem(moilyNoticeSeenKey(uid),String(latest));}catch{}}updateNoticeDot();updateInboxBadge();}
function updateNoticeDot(){const n=noticeUnread();for(const a of document.querySelectorAll('#shell-nav-items a[href="#my"], .shell-header-tools a[href="#my"]')){if(n){a.dataset.dot='';a.setAttribute('aria-label','MY, 새 공지 있음');}else if(a.hasAttribute('data-dot')){delete a.dataset.dot;if(a.closest('.shell-header-tools'))a.setAttribute('aria-label','MY');else a.removeAttribute('aria-label');}}}
const myIntents={'activity-stats':'activity','activity-goals':'activity','activity-certs':'activity','clubs-favorite':'clubs','clubs-archived':'clubs','clubs-trashed':'clubs','schedule-trash':'calendar','activity-trash':'activity'};
/* My sub-views live at #my/<view> so the browser/phone back button and reloads land on the same screen. */
const myViews=['account','withdraw','display','notify','install','export','backup','legacy','trash','help','notices'];
function openMyView(v){myState.view=v;myState.message='';if(v==='account')myState.account=null;if(v==='export')myState.exportMsg='';if(v==='backup')myState.backup=null;if(v==='legacy')myState.legacy=null;if(v==='install'){myState.installMsg='';myState.installing=false;}if(v==='notify')myState.notifyMsg='';if(v==='withdraw')myState.withdraw=null;if(v==='notices'){myState.noticeId=pendingNoticeId;pendingNoticeId=null;myState.noticeSeenBefore=undefined;myState.noticeEdit=null;}}
let myGoingBack=false;
function syncMyHash(){if(current!=='my'||myGoingBack)return;const v=myViews.includes(myState.view)?myState.view:null,want='#my'+(v?'/'+v:'');if(location.hash===want)return;if(v&&location.hash==='#my')history.pushState({moilyMy:true},'',want);else if(!v&&history.state?.moilyMy){myGoingBack=true;history.back();}else history.replaceState(history.state,'',want);}
/* Lists opened from My (휴지통 hub, 보관함/즐겨찾기 chips) return there instead of staying in their own tab. */
function backToMy(view=null){if(history.state?.moilyFromMy===(view||'home'))history.back();else location.hash=view?'my/'+view:'my';}
const backToMyTrash=()=>backToMy('trash');
function goMy(intent){
 if(intent==='account'){location.href='moily-account.html';return;}
 if(intent==='theme'){myState.view='display';if(current==='my')refreshMy();else location.hash='my/display';return;}
 if(intent==='bookmarks'){history.pushState({moilyFromMy:myState.view||'home'},'','#bookmarks');render();return;}
 if(intent==='inbox'){history.pushState({moilyFromMy:myState.view||'home'},'','#inbox');render();return;}
 if(intent==='notify'){myState.view='notify';myState.notifyMsg='';if(current==='my')refreshMy();else location.hash='my/notify';return;}
 if(!Object.hasOwn(myIntents,intent))return;
 pendingIntent=intent;history.pushState({moilyFromMy:myState.view||'home'},'','#'+myIntents[intent]);render();
}
/* 11-14-3 search page: built once per visit (typing keeps focus), results follow live data. */
let searchState={},searchView=null,pendingDetailFrom='home',pendingActivity=null;
function openFrom(page){return (kind,id)=>{
 if(kind==='schedule'){pendingDetail=id;pendingDetailFrom=page;location.hash='calendar';}
 else if(kind==='activity'){pendingActivity=id;location.hash='activity';}
 else if(kind==='club')location.hash='clubs/'+encodeURIComponent(id);
 else if(kind==='goal'){pendingIntent='goals';location.hash='activity';}
};}
/* 11-14-5 알림함: the week ahead and reminders shown on this device; the header badge counts reminders not looked at yet. */
function updateInboxBadge(){const a=document.querySelector('.shell-header-tools a[href="#inbox"]');if(!a)return;const n=uid&&current!=='inbox'?moilyUnseenReminders():0;if(n){a.dataset.count=n>9?'9+':String(n);a.setAttribute('aria-label','알림, 새 알림 '+n+'개');}else{delete a.dataset.count;a.removeAttribute('aria-label');}}
function refreshInbox(){if(!uid||current!=='inbox')return;$('shell-content').replaceChildren(renderInbox(homeData,{open:openFrom('inbox'),openSettings:()=>{location.hash='my/notify';},prefs:moilyNotifyPrefs(),notices:{unread:noticeUnread(),latest:moilySortNotices((homeData.notices||[]).filter(n=>(n.publishedAt?.toMillis?.()||0)>noticeSeen())).map(n=>n.title)[0]||'',open:()=>{location.hash='my/notices';}}}));moilyMarkRemindersSeen();updateInboxBadge();}
window.addEventListener('moily-reminders',()=>{updateInboxBadge();refreshInbox();});
/* 11-14-4 bookmarks page */
function refreshBookmarks(){if(!uid||current!=='bookmarks')return;$('shell-content').replaceChildren(renderBookmarks(homeData,openFrom('bookmarks'),(kind,id)=>{themeApi.setMoilyBookmark(uid,kind,id,false).catch(()=>moilyToast(document,'북마크를 해제하지 못했어요. 연결 상태를 확인해 주세요.'));homeData={...homeData,bookmarks:(homeData.bookmarks||[]).filter(b=>!(b.kind===kind&&b.targetId===id))};refreshBookmarks();}));}
function refreshSearch(){
 if(!uid||current!=='search')return;
 if(searchView&&$('shell-content').contains(searchView)){searchView.update(homeData);return;}
 searchView=renderSearch(homeData,searchState,openFrom('search'));$('shell-content').replaceChildren(searchView);searchView.focusInput();
}
/* 11-12-3: the old-account reader (second Firebase app) loads only when the import screen opens, so a failed load never blocks the shell. */
let legacyAccount=null,legacyLoading=null;
function loadLegacyAccount(){if(legacyAccount||legacyLoading)return;legacyLoading=import('./moily-legacy-account.mjs?v=11-12-3').then(m=>{legacyAccount=m;refreshMy();}).catch(()=>{legacyLoading=null;});}
function legacyApi(){return legacyAccount?{prepareLegacyAccount:legacyAccount.prepareLegacyAccount,readLegacyAccount:legacyAccount.readLegacyAccount,readLegacyLocalRecords:legacyAccount.readLegacyLocalRecords}:{};}
/* 11-13-5 schedule reminders while the app is open (no server). System notification when allowed, otherwise a message here. */
const inAppReminder=list=>moilyToast(document,list.length===1?'곧 일정이 있어요 · '+list[0].title+' · '+list[0].body:'곧 일정이 '+list.length+'개 있어요 · '+list.map(x=>x.title).slice(0,3).join(', '),9000);
let reminders=null;
function startReminders(){if(!reminders)reminders=moilyStartReminders({getData:()=>uid?homeData:null,inApp:inAppReminder});else reminders.check();}
const notifyApi={leads:moilyNotifyLeads,prefs:()=>moilyNotifyPrefs(),save:p=>{moilySaveNotifyPrefs(p);if(p.enabled)startReminders();},support:()=>moilyNotifySupport(),ask:()=>moilyAskNotifyPermission(),
 test:async()=>{const r={title:'moily. 알림 미리 보기',body:'다가오는 일정이 있으면 이렇게 알려 줘요.'};const s=moilyNotifySupport();
  if(s.system&&s.permission==='granted'){try{const reg=await navigator.serviceWorker.ready;await reg.showNotification(r.title,{body:r.body,tag:'moily-test',icon:'moily-icon-192.png?v=symbol',data:{url:'./moily-shell.html#my/notify'}});return;}catch{}}
  moilyToast(document,r.title+' · '+r.body);}};
/* 11-27-6b: MY sub-screens get their own page title (was 'MY · 모일리' for all of them). */
function titleMy(){const h=myState.view?$('shell-content').querySelector('h2'):null;document.title=(h?h.textContent.trim()+' · ':'')+'MY · 모일리';}
function refreshMy(){if(!uid||current!=='my'||!themeApi)return;if(myState.view==='notices'&&myState.noticeEdit?.drawn)return;syncMyHash();if(myState.view==='legacy')loadLegacyAccount();$('shell-content').replaceChildren(renderMy(homeData,myState,{online:navigator.onLine,go:goMy,inboxCount:()=>moilyUnseenReminders(),notices:{unread:noticeUnread,lastSeen:noticeSeen,markSeen:markNoticesSeen,admin:noticeAdmin,save:(id,draft,publish)=>themeApi.saveMoilyNotice(uid,id,draft,publish),remove:id=>themeApi.deleteMoilyNotice(uid,id)},refresh:refreshMy,onLogout:()=>themeApi.logout(),version:new URL(import.meta.url).searchParams.get('v')||'dev',settings:settingsNode,install:{info:moilyInstallInfo,prompt:moilyPromptInstall},notify:notifyApi,api:{backup:()=>themeApi.exportMoilyBackup(uid),...legacyApi(),withdraw:progress=>themeApi.withdrawMoilyAccount(uid,(step,done,all)=>{if(step==='account')history.replaceState(null,'',location.pathname+location.search+'#withdrawn');progress(step,done,all);}),withdrawn:()=>location.replace('moily-login.html#withdrawn'),planRestore:parsed=>themeApi.planMoilyRestore(uid,parsed),restore:(plan,progress)=>themeApi.restoreMoilyBackup(uid,plan,progress),info:()=>themeApi.getMoilyAccountInfo(uid),consent:()=>themeApi.getMoilyConsent(uid),saveProfile:(nick,list,bio)=>themeApi.updateMoilyProfile(uid,nick,list,bio),setPhoto:blob=>themeApi.setMoilyProfilePhoto(uid,blob),setMarketing:v=>themeApi.setMoilyMarketing(uid,v),link:kind=>themeApi.linkMoilyLogin(uid,kind)}}));titleMy();}
for(const e of ['online','offline','moily-install'])window.addEventListener(e,refreshMy);
window.addEventListener('moily-install',()=>refreshHome());
/* 11-13-3 offline banner under the page title, and a message when a change made offline was refused on reconnect. */
/* 11-14-4b: "다시 연결됐어요" only after being offline in this visit; an ordinary save also has pending writes for a moment. */
let wasOffline=!navigator.onLine;
function refreshOffline(){if(!navigator.onLine)wasOffline=true;else if(!homeData.sync?.pending)wasOffline=false;const b=moilyOfflineBanner({online:navigator.onLine,pending:wasOffline&&!!homeData.sync?.pending});let box=document.getElementById('shell-offline');if(!uid||!b.show){box?.remove();return;}if(!box){box=document.createElement('section');box.id='shell-offline';box.className='moily-panel shell-offline';box.setAttribute('role','status');document.getElementById('shell-title').after(box);}box.dataset.tone=b.tone;const t=document.createElement('strong'),p=document.createElement('p');t.textContent=b.title;p.textContent=b.text;box.replaceChildren(t,p);}
for(const e of ['online','offline'])window.addEventListener(e,refreshOffline);
window.addEventListener('moily-offline-write-failed',e=>moilyToast(document,(e.detail?.kind==='activity'?'오프라인에서 만든 활동 기록':'오프라인에서 만든 일정'+(e.detail?.title?' 「'+e.detail.title+'」':''))+'을 저장하지 못했어요. 모임과 활동 종류가 그대로인지 확인하고 다시 만들어 주세요.',8000));
let pendingDetail=null;
/* 11-29-15 installed → no install slide; a phone browser's second visit → the one-time tip. */
function homeInstallOptions(){const info=moilyInstallInfo();return {installed:info.installed,installTip:moilyInstallTipVisit(info)?{onClose:moilyInstallTipClose}:null,notice:homeNotice()};}
/* 11-30-4 the home notice bar opens that notice in MY → 공지사항; × hides it on this device. */
function homeNotice(){if(!uid||!Array.isArray(homeData.notices))return null;let hidden=null;try{hidden=localStorage.getItem(moilyNoticeHomeKey(uid));}catch{}const n=moilyHomeNotice(homeData.notices,noticeSeen(),hidden);if(!n)return null;const account=uid;return {title:n.title,pinned:n.pinned===true,open:()=>{pendingNoticeId=n.id;location.hash='my/notices';},close:()=>{try{localStorage.setItem(moilyNoticeHomeKey(account),n.id);}catch{}}};}
function refreshHome(){if(uid&&current==='home')$('shell-content').replaceChildren(renderHome(homeData,homeTemplates,savedHomeLayout,calendarState,id=>{pendingDetail=id;},homeInstallOptions()));}
const scrolls=new Map();let current=null,uid=null,generation=0;
const device=()=>matchMedia('(min-width:1200px)').matches?'desktop':matchMedia('(min-width:768px)').matches?'tablet':'mobile';
const labels={desktop:'PC',tablet:'태블릿',mobile:'모바일'};
function applyDevice(){document.body.dataset.device=device();$('shell-device').textContent=labels[device()]+' 레이아웃';if(uid&&themeApi&&layoutDevice!==device())watchLayout(themeApi,uid,generation);}
for(const q of ['(min-width:768px)','(min-width:1200px)'])matchMedia(q).addEventListener('change',applyDevice);
applyDevice();
let routedShare=null,routedMyView=null;
function route(){const key=location.hash.slice(1);routedMyView=null;/* 11-20-5 welcome → 첫 모임 만들기 */if(key==='clubs-new'){pendingIntent='club';history.replaceState(history.state,'',location.pathname+location.search+'#clubs');return 'clubs';}{const m=key.match(/^my\/([a-z]+)$/);if(m&&myViews.includes(m[1])){routedMyView=m[1];return 'my';}}{const m=key.match(/^share\/([A-Za-z0-9_-]{10,6500})$/);if(m){routedShare=m[1];history.replaceState(history.state,'',location.pathname+location.search+'#calendar');return 'calendar';}}if(/^clubs\/[a-zA-Z0-9_-]+$/.test(key))return key;if(Object.hasOwn(routes,key)||Object.hasOwn(pageRoutes,key))return key;history.replaceState(history.state,'',location.pathname+location.search+'#home');return 'home';}

const calEl=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
const calDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
let monthView={};

/* 11-21-4 confirm banner (decision 6): the type color, else the club color, with the type icon; text turns dark on light colors. */
function schedBannerColors(hex){const h=/^#([0-9a-f]{6})$/i.exec(String(hex||''));if(!h)return null;const n=parseInt(h[1],16),ch=[n>>16,n>>8&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});const L=.2126*ch[0]+.7152*ch[1]+.0722*ch[2];return {bg:'#'+h[1],fg:L>.4?'#1B1B1B':'#FFFFFF'};}
const SCHED_DONE_ART='<svg class="sched-done-art" viewBox="0 0 280 130" aria-hidden="true"><circle cx="140" cy="65" r="57" style="fill:var(--moily-mist,#E6F0E9)"/><rect x="106" y="29" width="68" height="76" rx="10" style="fill:var(--moily-card,#fff);stroke:var(--moily-action,#205C43);stroke-width:2"/><path d="M106 49H174" style="stroke:var(--moily-action,#205C43);stroke-width:2"/><path d="M122 22V38 M158 22V38" style="fill:none;stroke:var(--moily-action,#205C43);stroke-width:5;stroke-linecap:round"/><path d="M124 76L136 87L158 62" style="fill:none;stroke:var(--moily-brand,#32866C);stroke-width:6;stroke-linecap:round;stroke-linejoin:round"/><circle cx="58" cy="42" r="12" style="fill:var(--moily-food,#F5D474)"/><circle cx="218" cy="91" r="9" style="fill:var(--moily-mint,#A6CDB7)"/><path d="M205 22l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" style="fill:var(--moily-brand,#32866C)"/><path d="M64 91l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" style="fill:var(--moily-soft,#85B79D)"/></svg>';
function openScheduleForm(edit=null,presetClub=null){
 const account=uid,g=generation,clubs=(homeData.clubs||[]).filter(c=>c.status==='active'&&!c.deletedAt),types=(homeData.activityTypes||[]).filter(t=>!t.isHidden&&!t.deletedAt);
 monthView.creating=true;
 const root=calEl('section','moily-stack'),form=calEl('form','moily-stack schedule-form'),basic=calEl('section','moily-panel moily-stack'),hero=calEl('article','moily-panel moily-club moily-stack'),heroText=calEl('p','','');
 root.append(button(edit?'‹ 일정 상세':'‹ 캘린더',{variant:'secondary',onClick:async()=>{if(!form.dataset.busy&&(!edit||await moilyAsk('수정 화면을 나갈까요? 변경 내용은 저장되지 않아요.',{ok:'나가기'}))){monthView.creating=false;refreshCalendar();}}}),calEl('h2','moily-heading',edit?'일정 수정':'새로운 일정'));
 hero.append(calEl('h3','moily-card-title','기본 정보'),heroText);root.append(hero,form);form.append(basic);basic.append(calEl('h3','moily-card-title','기본 정보'));
 function field(parent,label,name,kind,value='',required=false,max=0){const l=calEl('label','schedule-field'),n=calEl(kind==='select'?'select':kind==='textarea'?'textarea':'input','');if(kind!=='select'&&kind!=='textarea')n.type=kind;n.name=name;n.required=required;if(max)n.maxLength=max;n.value=value;l.append(calEl('span','',label),n);parent.append(l);return n;}
 function options(n,values){n.replaceChildren();for(const [v,label] of values){const o=calEl('option','',label);o.value=v;n.append(o);}}
 const club=field(basic,'모임 *','clubId','select','',true),type=field(basic,'활동 유형 *','activityTypeId','select','',true);
 options(club,[['','모임 선택'],...clubs.map(c=>[c.id,c.name])]);const lastClub=(()=>{try{const v=localStorage.getItem('moily.lastClub:'+account);return clubs.some(c=>c.id===v)?v:'';}catch{return '';}})();
 club.value=(presetClub&&clubs.some(c=>c.id===presetClub)?presetClub:'')||monthView.clubFilter||lastClub||clubs.find(c=>c.isPrimary)?.id||clubs[0]?.id||'';
 function updateTypes(){options(type,[['','활동 유형 선택'],...types.filter(t=>t.clubId===club.value).map(t=>[t.id,t.name])]);heroText.textContent='모임 · '+(clubs.find(c=>c.id===club.value)?.name||'선택해 주세요');}
 club.onchange=updateTypes;updateTypes();if(monthView.typeFilter?.startsWith(club.value+':'))type.value=monthView.typeFilter.slice(club.value.length+1);
 field(basic,'일정 이름 *','title','text','',true,200);
 const start=field(basic,'시작 날짜 *','startDate','date',monthView.selected,true),end=field(basic,'종료 날짜 *','endDate','date',monthView.selected,true);end.min=start.value;start.onchange=()=>{end.min=start.value;if(end.value<start.value)end.value=start.value;};
 const status=field(basic,'일정 상태','status','select');options(status,[['planned','예정'],['undecided','미정'],['interested','관심']]);
 const repeatPanel=calEl('details','moily-panel moily-stack');repeatPanel.append(calEl('summary','','반복 일정 설정'));if(!edit)form.append(repeatPanel);
 const frequency=field(repeatPanel,'반복 주기','repeatFrequency','select');options(frequency,[['none','반복 안 함'],['daily','매일'],['weekly','매주'],['monthly','매월'],['yearly','매년']]);
 const repeatFields=calEl('div','moily-stack');repeatPanel.append(repeatFields);
 const interval=field(repeatFields,'반복 간격','repeatInterval','number','1');interval.min='1';interval.max='99';interval.step='1';
 const weekdays=calEl('fieldset','moily-stack');weekdays.append(calEl('legend','','반복 요일'));const dayRow=calEl('div','calendar-controls repeat-weekday-selection');weekdays.append(dayRow);repeatFields.append(weekdays);
 const dayValue=field(weekdays,'선택 요일','repeatDays','hidden','');dayValue.parentElement.hidden=true;dayValue.parentElement.style.display='none';
 const dayButtons=['일','월','화','수','목','금','토'].map((label,i)=>{const b=button(label,{variant:'secondary',onClick:()=>{const days=new Set(dayValue.value.split(',').filter(Boolean));const key=String(i);if(days.has(key))days.delete(key);else days.add(key);dayValue.value=[...days].sort().join(',');updateRepeat();}});b.type='button';b.setAttribute('aria-label',label+'요일');dayRow.append(b);return b;});
 const ending=field(repeatFields,'반복 종료 조건','repeatEnding','select');options(ending,[['never','종료일 없음'],['date','특정 날짜까지'],['count','반복 횟수 지정']]);
 const until=field(repeatFields,'반복 종료일','repeatUntil','date'),count=field(repeatFields,'반복 횟수','repeatCount','number','10');count.min='1';count.max='400';count.step='1';
 const preview=calEl('p','moily-caption');preview.setAttribute('aria-live','polite');const datesPreview=calEl('div','moily-stack');repeatPanel.append(preview,datesPreview,calEl('p','moily-caption','종료일 없는 반복은 처음 100개만 저장합니다. 자동 추가는 아직 지원하지 않아요.'));
 function updateRepeat(){const active=!edit&&frequency.value!=='none',weekly=active&&frequency.value==='weekly';repeatFields.hidden=!active;repeatFields.style.display=active?'':'none';weekdays.hidden=!weekly;weekdays.style.display=weekly?'':'none';interval.disabled=!active;ending.disabled=!active;dayValue.disabled=!weekly;for(const [i,b] of dayButtons.entries()){b.disabled=!weekly;b.setAttribute('aria-pressed',String(dayValue.value.split(',').includes(String(i))));}for(const [n,show] of [[until,active&&ending.value==='date'],[count,active&&ending.value==='count']]){n.disabled=!show;n.required=show;n.parentElement.style.display=show?'':'none';}until.min=start.value;preview.textContent=active?(interval.value||'1')+({daily:'일',weekly:'주',monthly:'개월',yearly:'년'})[frequency.value]+'마다 반복'+(weekly?' · '+dayValue.value.split(',').filter(Boolean).map(i=>['일','월','화','수','목','금','토'][Number(i)]).join('·')+'요일':'')+(ending.value==='date'?' · '+(until.value||'종료일 선택')+'까지':ending.value==='count'?' · '+count.value+'회':' · 종료일 없음'):'반복하지 않는 일정';datesPreview.replaceChildren();if(active){try{const result=generateOccurrences({startDate:start.value,endDate:end.value,frequency:frequency.value,interval:Number(interval.value),days:dayValue.value.split(',').filter(Boolean).map(Number),ending:ending.value,until:until.value,count:Number(count.value)},10);datesPreview.append(calEl('strong','','생성 예정 날짜'));for(const row of result.occurrences)datesPreview.append(calEl('p','moily-caption',row.startDate+(row.endDate!==row.startDate?' ~ '+row.endDate:'')));if(!result.occurrences.length)datesPreview.append(calEl('p','moily-caption','조건에 맞는 일정이 없어요.'));if(result.hasMore)datesPreview.append(calEl('p','moily-caption','처음 10개 일정만 표시합니다.'));}catch(e){datesPreview.append(calEl('p','moily-caption',e.message));}}}
 function defaultRepeatDay(){const d=new Date(start.value+'T12:00:00');if(!dayValue.value&&Number.isFinite(d.getTime()))dayValue.value=String(d.getDay());}
 frequency.onchange=()=>{defaultRepeatDay();updateRepeat();};for(const n of [interval,ending,until,count])n.addEventListener('input',updateRepeat);start.addEventListener('change',()=>{defaultRepeatDay();updateRepeat();});end.addEventListener('change',updateRepeat);updateRepeat();
 const detail=calEl('details','moily-panel moily-stack');detail.append(calEl('summary','','시간 및 장소'));form.append(detail);field(detail,'시작 시간','startTime','time');field(detail,'종료 시간','endTime','time');field(detail,'장소','location','text','',false,300);
 field(detail,'집결 시간','meetingTime','time');field(detail,'집결 장소','meetingPlace','text','',false,300);
 function section(title){const d=calEl('details','moily-panel moily-stack');d.append(calEl('summary','',title));form.append(d);return d;}
 const travel=section('동행 · 벙주 · 교통 · 숙박');field(travel,'벙주 / 주최자','organizer','text','',false,300);field(travel,'동행인','participants','textarea','',false,1000);
 const transport=field(travel,'교통수단','transport','select');options(transport,['','자차','카풀','대중교통','버스','기차','기타'].map(v=>[v,v||'선택 안 함']));
 const lodgingType=field(travel,'숙박 유형','lodgingType','select');options(lodgingType,['','당일','1박 2일','2박 3일','기타'].map(v=>[v,v||'선택 안 함']));field(travel,'숙소','lodging','text','',false,300);
 const goalSection=section('목표 및 인증'),goal=field(goalSection,'목표','goalId','select');
 function updateGoals(){options(goal,[['','선택 안 함'],...(homeData.goals||[]).filter(x=>(!x.clubId||x.clubId===club.value)&&!x.deletedAt).map(x=>[x.id,x.title])]);}
 updateGoals();const certType=field(goalSection,'인증 유형','certificationType','select');options(certType,certificationOptions(homeData));goalSection.append(calEl('p','moily-caption schedule-cert-hint',certificationOptions(homeData).length>1?'기록 → 인증·도전에 추가한 항목에서 골라요.':'기록 → 인증·도전에서 먼저 인증·도전을 추가하면 고를 수 있어요.'));const certTarget=field(goalSection,'인증 대상','certificationTarget','text','',false,300);certTarget.placeholder='예: 신시도 월영산, 선유도 선유봉';
 const activity=section('활동별 상세 정보');const specific=[];
 for(const [name,label,categories] of [['distance','예상 거리 (km)',['hiking','running','cycling']],['duration','예상 소요 시간',['hiking','running','cycling','tennis']],['route','코스',['hiking','running','cycling']],['court','코트',['tennis']]]){const n=field(activity,label,name,'text','',false,300);specific.push({n,categories});}
 function updateSpecific(){const category=clubs.find(c=>c.id===club.value)?.category;let shown=false;for(const {n,categories} of specific){const visible=categories.includes(category);n.disabled=!visible;n.parentElement.hidden=!visible;n.parentElement.style.display=visible?'':'none';shown=shown||visible;}activity.hidden=!shown;}
 club.onchange=()=>{updateTypes();updateGoals();updateSpecific();};updateSpecific();
 const memo=section('준비물 · 예산 · 메모');field(memo,'준비물 (줄마다 하나씩)','gear','textarea','',false,3000);const budget=field(memo,'예상 비용 (원)','budget','number');budget.min='0';budget.max='1000000000';budget.step='1';field(memo,'메모','memo','textarea','',false,3000);
 /* 11-21-1 three-step form (decision 1): 기본정보 → 상세설정 → 확인. One form, so values stay while moving between steps. */
 const hint=calEl('p','moily-caption');let step=1;const sections=[detail,travel,goalSection,activity,memo];
 const steps=calEl('ol','sched-steps');steps.setAttribute('aria-label','일정 등록 단계');
 const stepButtons=['기본정보','상세설정','확인'].map((name,i)=>{const li=calEl('li',''),b=calEl('button','sched-step');b.type='button';b.append(calEl('span','sched-step-num',String(i+1)),calEl('span','sched-step-label',name));b.onclick=()=>goStep(i+1);li.append(b);steps.append(li);return b;});
 root.insertBefore(steps,hero);root.insertBefore(hint,hero);
 const msg=calEl('p','');msg.setAttribute('role','status');const save=button('일정 저장',{variant:'primary'});save.type='submit';const nav=calEl('div','sched-nav'),prev=button('이전',{variant:'secondary',onClick:()=>goStep(step-1)}),next=button('다음',{onClick:()=>goStep(step+1)});if(!edit)save.textContent='등록하기';nav.append(prev,next,save);form.append(msg,nav);
 form.addEventListener('invalid',e=>{const p=panes.findIndex(x=>x.contains(e.target));if(p>=0&&p+1!==step)goStep(p+1,true);if(e.target===type)msg.textContent='일정 유형을 골라 주세요.';const section=e.target.closest('details');if(section)section.open=true;},true);
 const draftKey='moily.scheduleDraft.v1:'+account;
 const toolsPanel=calEl('details','moily-panel moily-stack sched-tools'),search=calEl('input',''),previous=calEl('select','');search.type='search';search.placeholder='이전 일정 검색';search.setAttribute('aria-label','이전 일정 검색');previous.setAttribute('aria-label','이전 일정 선택');
 const prior=(homeData.schedules||[]).filter(x=>!x.deletedAt&&x.status!=='cancelled'&&clubs.some(c=>c.id===x.clubId)).sort((a,b)=>String(b.startDate||'').localeCompare(String(a.startDate||'')));
 function listPrevious(){const q=search.value.trim().toLowerCase();options(previous,[['','이전 일정 선택'],...prior.filter(x=>x.clubId===club.value&&String(x.title||'').toLowerCase().includes(q)).map(x=>[x.id,(x.startDate||'')+' · '+x.title])]);}
 search.oninput=listPrevious;club.addEventListener('change',listPrevious);listPrevious();
 function applyValues(values,nextMode){if(!clubs.some(c=>c.id===values.clubId)){msg.textContent='사용할 수 없는 모임입니다.';return false;}club.value=values.clubId;club.onchange();listPrevious();for(const n of form.elements){if(n.name&&n.name!=='clubId'&&n.type!=='submit'){const value=n===certType?certificationOptionValue(homeData,values[n.name]):String(values[n.name]??'');if(n===certType&&value&&![...certType.options].some(o=>o.value===value)){const o=calEl('option','',value+' (인증·도전에 없음)');o.value=value;certType.append(o);}n.value=value;}}end.min=start.value;if(!frequency.value)frequency.value='none';if(!interval.value)interval.value='1';if(!ending.value)ending.value='never';if(!count.value)count.value='10';defaultRepeatDay();updateRepeat();if(typeof allDay!=='undefined'){allDay.checked=!values.startTime;syncAllDay();renderTiles();lodgeOn.checked=!!(values.lodgingType||values.lodging);syncLodge();if((values.endDate&&values.endDate!==values.startDate)||values.endTime)endPanel.open=true;}return true;}
 function safeRead(){try{return JSON.parse(localStorage.getItem(draftKey)||'null');}catch{return null;}}
 function updateDraftButtons(){const exists=!!safeRead();restore.disabled=!exists;remove.disabled=!exists;}
 const copy=button('이전 일정 불러오기',{variant:'secondary',onClick:async()=>{if(form.dataset.busy)return;const x=prior.find(v=>v.id===previous.value);if(!x){msg.textContent='이전 일정을 선택해 주세요.';return;}if(!await moilyAsk('현재 입력 내용을 이전 일정 정보로 바꿀까요?',{ok:'불러오기'}))return;const cv=x.customValues||{};const values={...cv,clubId:x.clubId,activityTypeId:x.activityTypeId,title:x.title,status:'planned',startDate:start.value,endDate:end.value,location:x.location,memo:x.memo,participants:x.participants,transport:x.transport,gear:x.gear,budget:x.budget};if(applyValues(values,'full'))msg.textContent='이전 일정 정보를 불러왔어요. 날짜와 활동 유형을 확인해 주세요.';}});
 const temp=button('임시 저장',{variant:'secondary',onClick:()=>{if(form.dataset.busy||uid!==account)return;try{localStorage.setItem(draftKey,JSON.stringify({values:Object.fromEntries(new FormData(form))}));updateDraftButtons();msg.textContent='이 기기에 임시 저장했어요.';}catch{msg.textContent='임시 저장하지 못했어요.';}}});
 const restore=button('임시 저장 불러오기',{variant:'secondary',onClick:async()=>{if(form.dataset.busy)return;const d=safeRead();if(d?.values&&await moilyAsk('임시 저장 내용을 불러올까요?',{ok:'불러오기'})&&applyValues(d.values,d.mode))msg.textContent='임시 저장 내용을 복구했어요.';}});
 const remove=button('임시 저장 삭제',{variant:'secondary',onClick:async()=>{if(form.dataset.busy||!await moilyAsk('임시 저장 내용을 삭제할까요?',{ok:'삭제',danger:true}))return;try{localStorage.removeItem(draftKey);updateDraftButtons();msg.textContent='임시 저장 내용을 삭제했어요.';}catch{msg.textContent='삭제하지 못했어요.';}}});
 /* 11-21-1d folded and compact: one line until opened, small buttons inside. */
 const loadRow=calEl('div','sched-tool-row sched-load-row'),draftRow=calEl('div','sched-tool-row');loadRow.append(previous,copy);draftRow.append(temp,restore,remove);copy.textContent='불러오기';temp.textContent='임시 저장';restore.textContent='임시 저장 불러오기';remove.textContent='삭제';remove.setAttribute('aria-label','임시 저장 삭제');
 toolsPanel.append(calEl('summary','','이전 일정 불러오기 · 임시 저장'),search,loadRow,draftRow);form.insertBefore(toolsPanel,msg);updateDraftButtons();
 const panes=[1,2,3].map(i=>{const p=calEl('div','moily-stack sched-pane');p.dataset.step=String(i);return p;});
 /* 11-21-1b step 1 like the concept: 일시 * (날짜 + 시간), 종일 일정 토글, 장소. End date/time move into the folded 종료일 · 반복 box. */
 const sTime=form.elements.startTime,eTime=form.elements.endTime,place=form.elements.location;
 const whenField=calEl('div','schedule-field sched-when-field'),whenRow=calEl('div','sched-when');
 const oldStart=start.parentElement,oldTime=sTime.parentElement;start.setAttribute('aria-label','시작 날짜');sTime.setAttribute('aria-label','시작 시간');whenRow.append(start,sTime);whenField.append(calEl('span','','일시 *'),whenRow);
 oldStart.replaceWith(whenField);oldTime.remove();
 const allDayLabel=calEl('label','sched-toggle'),allDay=calEl('input','');allDay.type='checkbox';allDay.setAttribute('role','switch');allDay.checked=!!(edit&&!edit.startTime);allDayLabel.append(allDay,calEl('span','sched-toggle-track'),calEl('span','sched-toggle-text','종일 일정'));
 function syncAllDay(){if(allDay.checked){sTime.value='';eTime.value='';}sTime.disabled=eTime.disabled=allDay.checked;sWrap.hidden=eWrap.hidden=allDay.checked;timeHints.forEach(x=>x());whenRow.classList.toggle('is-all-day',allDay.checked);endRow.classList.toggle('is-all-day',allDay.checked);}
 allDay.onchange=syncAllDay;
 const placeLabel=place.parentElement;placeLabel.querySelector('span').textContent='장소';place.placeholder='예) 군산 선유도';
 whenField.after(allDayLabel,placeLabel);
 /* 11-21-1d 종료 일시: date and time in one row like 일시. */
 const endBox=calEl('div','schedule-field sched-when-field'),endRow=calEl('div','sched-when'),oldEnd=end.parentElement,oldETime=eTime.parentElement;end.setAttribute('aria-label','종료 날짜');eTime.setAttribute('aria-label','종료 시간');endRow.append(end,eTime);endBox.append(calEl('span','','종료 일시'),endRow);oldEnd.remove();oldETime.remove();
 /* 11-21-1h an empty time box says 시간 (phones show nothing in an empty time input). */
 const timeHints=[];function timeBox(input){const w=calEl('span','sched-time');input.replaceWith(w);w.append(input);const hint=()=>w.classList.toggle('is-empty',!input.value);input.addEventListener('input',hint);input.addEventListener('change',hint);timeHints.push(hint);hint();return w;}
 const sWrap=timeBox(sTime),eWrap=timeBox(eTime);
 let endPanel=repeatPanel;if(edit){endPanel=calEl('details','moily-panel moily-stack');endPanel.append(calEl('summary',''));}
 endPanel.querySelector('summary').textContent=edit?'종료일':'종료일 · 반복';endPanel.querySelector('summary').after(endBox);
 detail.querySelector('summary').textContent='집결 시간 · 장소';
 panes[0].append(toolsPanel,basic,endPanel);panes[1].append(...sections);syncAllDay();
 /* 11-21-2 step 1 like the concept (decision 2): 모임 chip on top (recent, else 대표 모임), 일정 제목, 일정 유형 tiles from that club's activity types. The select stays as the saved value. */
 hero.remove();
 const clubLabel=club.parentElement,titleInput=basic.querySelector('[name=title]'),titleLabel=titleInput.parentElement,typeLabel=type.parentElement;
 clubLabel.classList.add('sched-club-chip');clubLabel.querySelector('span').textContent='모임';
 titleLabel.querySelector('span').textContent='일정 제목 *';titleInput.placeholder='예) 치악산 비로봉 산행';
 const tiles=calEl('div','sched-type-tiles');tiles.setAttribute('role','radiogroup');tiles.setAttribute('aria-label','일정 유형');
 const typeField=calEl('div','schedule-field sched-type-field');typeLabel.replaceWith(typeField);typeField.append(calEl('span','','일정 유형 *'),tiles,type);type.classList.add('sched-hidden-select');type.tabIndex=-1;type.setAttribute('aria-hidden','true');
 clubLabel.after(titleLabel);titleLabel.after(typeField);
 /* 11-25-2 tiles and banner use the shared icon (picked, else name, else club) */
 function typeIcon(ty){return moilyIcon(moilyTypeIconName(ty,clubs.find(x=>x.id===(ty?.clubId||club.value))));}
 function renderTiles(){const opts=[...type.options].filter(o=>o.value);
  tiles.replaceChildren(...opts.map(o=>{const b=calEl('button','sched-type-tile');b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',String(o.value===type.value));b.append(typeIcon(types.find(x=>x.id===o.value)||{name:o.textContent}),calEl('span','',o.textContent));
   b.onclick=()=>{if(form.dataset.busy)return;type.value=o.value;if(msg.textContent==='일정 유형을 골라 주세요.')msg.textContent='';renderTiles();type.dispatchEvent(new Event('change'));};return b;}));
  if(!opts.length)tiles.append(calEl('p','moily-caption','이 모임에는 활동 유형이 없어요. 모임 화면에서 추가할 수 있어요.'));}
 club.addEventListener('change',renderTiles);renderTiles();
 /* 11-21-3 step 2 like the concept (decisions 4, 5): 숙박 switch, 교통, 준비물, 예산 (1인), 메모 on top; everything else folds into 더 많은 정보. Field names stay, so saving is unchanged. */
 const lodgingEl=travel.querySelector('[name=lodging]'),gearEl=memo.querySelector('[name=gear]'),memoEl=memo.querySelector('[name=memo]');
 const mainPanel=calEl('section','moily-panel moily-stack sched-detail-main');mainPanel.append(calEl('h3','moily-card-title','상세 정보'));
 const lodgeLabel=calEl('label','sched-toggle'),lodgeOn=calEl('input','');lodgeOn.type='checkbox';lodgeOn.setAttribute('role','switch');lodgeLabel.append(lodgeOn,calEl('span','sched-toggle-track'),calEl('span','sched-toggle-text','숙박'));
 const lodgeBox=calEl('div','moily-stack sched-lodge');lodgeBox.append(lodgingType.parentElement,lodgingEl.parentElement);lodgingType.previousElementSibling.textContent='숙박 일정';lodgingEl.previousElementSibling.textContent='숙소';lodgingEl.placeholder='예) 선유도 펜션';
 function syncLodge(){if(!lodgeOn.checked){lodgingType.value='';lodgingEl.value='';}lodgeBox.hidden=!lodgeOn.checked;}
 lodgeOn.onchange=syncLodge;
 transport.previousElementSibling.textContent='교통';gearEl.previousElementSibling.textContent='준비물';gearEl.placeholder='줄마다 하나씩 적어 주세요';
 budget.previousElementSibling.textContent='예산 (1인, 원)';budget.placeholder='예) 30000';memoEl.previousElementSibling.textContent='메모';
 /* 11-21-3b user: 집결 시간 · 집결 장소 show first in 상세 정보, not folded. */
 const meetTime=detail.querySelector('[name=meetingTime]'),meetPlace=detail.querySelector('[name=meetingPlace]');meetPlace.placeholder='예) 군산역 1번 출구';
 const meetTimeLabel=meetTime.parentElement;meetTimeLabel.classList.add('sched-meet');timeBox(meetTime);
 mainPanel.append(meetTimeLabel,meetPlace.parentElement,lodgeLabel,lodgeBox,transport.parentElement,gearEl.parentElement,budget.parentElement,memoEl.parentElement);detail.remove();
 const more=calEl('details','moily-panel moily-stack sched-more');more.append(calEl('summary','','더 많은 정보'));
 function moreGroup(sec,title){const g=calEl('div','moily-stack sched-more-group');g.append(calEl('h4','sched-more-title',title),...[...sec.children].filter(x=>x.tagName!=='SUMMARY'));sec.remove();more.append(g);return g;}
 moreGroup(travel,'벙주 · 동행인');moreGroup(goalSection,'목표 및 인증');const actGroup=moreGroup(activity,'활동별 상세');
 const statusGroup=calEl('div','moily-stack sched-more-group');statusGroup.append(calEl('h4','sched-more-title','일정 상태'),status.parentElement);status.previousElementSibling.textContent='상태';more.append(statusGroup);
 const clubChange=club.onchange;club.onchange=()=>{clubChange();actGroup.hidden=activity.hidden;};actGroup.hidden=activity.hidden;
 panes[1].replaceChildren(mainPanel,more);syncLodge();
 const confirmBox=calEl('div','moily-stack sched-confirm');panes[2].append(confirmBox);
 for(const p of panes)form.insertBefore(p,msg);
 function renderConfirm(){const v=Object.fromEntries(new FormData(form)),c=clubs.find(x=>x.id===v.clubId),ty=types.find(x=>x.id===v.activityTypeId);
  /* 11-21-4 banner + grouped summary; each group has 수정 that jumps back to its step. */
  const colors=schedBannerColors(ty?.color)||schedBannerColors(c?.color),banner=calEl('div','sched-banner');if(colors){banner.style.background=colors.bg;banner.style.color=colors.fg;}
  const icon=calEl('span','sched-banner-icon');icon.append(typeIcon(ty||null));banner.append(icon);const bt=calEl('div','sched-banner-text');bt.append(calEl('p','sched-banner-meta',[c?.name,ty?.name].filter(Boolean).join(' · ')),calEl('h3','sched-banner-title',v.title||'제목 없음'));banner.append(bt);
  const date=(v.startDate||'')+(v.endDate&&v.endDate!==v.startDate?' ~ '+v.endDate:''),time=v.startTime?v.startTime+(v.endTime?' ~ '+v.endTime:''):'종일';
  const rep=frequency&&frequency.value!=='none'&&!edit?preview.textContent:'';
  const gear=String(v.gear||'').split('\n').map(s=>s.trim()).filter(Boolean);
  const group=(title,n,rows)=>{rows=rows.filter(r=>r[1]);const box=calEl('section','moily-panel moily-stack sched-confirm-group');const head=calEl('div','sched-confirm-head');const fix=calEl('button','sched-confirm-edit','수정');fix.type='button';fix.setAttribute('aria-label',title+' 수정');fix.onclick=()=>goStep(n);head.append(calEl('h3','moily-card-title',title),fix);box.append(head);
   if(!rows.length)box.append(calEl('p','moily-caption','입력한 내용이 없어요.'));for(const [k,val] of rows){const d=calEl('p','sched-confirm-row');d.append(calEl('span','',k),calEl('strong','',val));box.append(d);}return box;};
  confirmBox.replaceChildren(banner,
   group('기본 정보',1,[['일시',date+' · '+time],['장소',v.location],['반복',rep]]),
   group('상세 정보',2,[['집결',[v.meetingTime,v.meetingPlace].filter(Boolean).join(' · ')],['숙박',[v.lodgingType,v.lodging].filter(Boolean).join(' · ')],['교통',v.transport],['준비물',gear.length?gear.slice(0,3).join(', ')+(gear.length>3?' 외 '+(gear.length-3)+'개':''):''],['예산 (1인)',v.budget!==''&&v.budget!=null?Number(v.budget).toLocaleString('ko-KR')+'원':''],['메모',v.memo]]));}
 /* Moving forward checks the required fields of the steps being left; the step chips jump back freely. */
 function goStep(n,force=false){if(form.dataset.busy||n<1||n>3)return;
  if(!force)for(let i=step;i<n;i++)for(const el of panes[i-1].querySelectorAll('input,select,textarea'))if(!el.disabled&&!el.checkValidity()){if(i!==step){step=i;showStep();}if(el===type){msg.textContent='일정 유형을 골라 주세요.';tiles.querySelector('button')?.focus();}else el.reportValidity?.();return;}
  step=n;showStep();if(step===3)renderConfirm();globalThis.scrollTo?.(0,0);}
 function showStep(){panes.forEach((p,i)=>{p.hidden=i+1!==step;});
  stepButtons.forEach((b,i)=>{b.classList.toggle('is-current',i+1===step);b.classList.toggle('is-done',i+1<step);if(i+1===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  prev.hidden=step===1;next.hidden=step===3;save.hidden=!edit&&step!==3;hint.textContent=edit?hint.textContent:['일정의 기본 정보를 입력해 주세요.','필요한 정보만 더해 주세요. 모두 선택이에요.','입력한 내용을 확인하고 등록해 주세요.'][step-1];}
 let editScope=null;
 if(edit){
  if(edit.status==='completed'){const o=calEl('option','','완료');o.value='completed';status.append(o);}
  const values={...(edit.customValues||{}),...edit};applyValues(values,'full');
  for(const d of sections)d.open=true;if([...more.querySelectorAll('input,select,textarea')].some(n=>n.value&&n!==status&&n.type!=='hidden'))more.open=true;
  toolsPanel.remove();hint.textContent='기존 일정 정보를 확인하고 수정하세요. 변경사항을 저장하면 기존 일정에 반영됩니다.';
  save.textContent='변경사항 저장';/* 11-21-5 edit: 변경사항 저장 is the one primary button; 다음 steps back. */next.classList.add('moily-button--secondary');
  if(edit.recurrence){const box=calEl('div','moily-stack');form.insertBefore(box,msg);editScope=recurrenceScope(box,edit);editScope.addEventListener('change',()=>{msg.textContent=editScope.value==='one'?'':'날짜와 상태는 일정마다 그대로 두고, 나머지 정보만 선택한 반복 일정에 함께 적용해요.';});}
 }
 showStep();
 const id=edit?edit.id:crypto.randomUUID();
 form.onsubmit=async e=>{e.preventDefault();if(!edit&&step<3){goStep(step+1);return;}let made=1;if(form.dataset.busy||uid!==account||generation!==g)return;const draft={...Object.fromEntries(new FormData(form)),id};if(draft.endDate<draft.startDate||(!draft.startTime&&draft.endTime)||(draft.startDate===draft.endDate&&draft.startTime&&draft.endTime&&draft.endTime<draft.startTime)){msg.textContent='시작·종료 날짜와 시간을 확인해 주세요.';return;}if(!edit&&frequency.value!=='none'){try{const rule={startDate:draft.startDate,endDate:draft.endDate,frequency:frequency.value,interval:Number(interval.value),days:dayValue.value.split(',').filter(Boolean).map(Number),ending:ending.value,until:until.value,count:Number(count.value)};const result=generateOccurrences(rule,ending.value==='never'?100:400);if(!result.occurrences.length||(ending.value!=='never'&&result.hasMore))throw Error('반복 일정은 한 번에 최대 400개까지 저장할 수 있어요.');made=result.occurrences.length;if(!await moilyAsk(result.occurrences.length+'개 반복 일정을 저장할까요?'+(ending.value==='never'?' 종료일 없는 일정은 처음 100개까지만 저장하며 자동 추가되지 않습니다.':'')))return;}catch(e){repeatPanel.open=true;msg.textContent=e.message;return;}}const editRange=editScope?.value||'one';if(edit&&editRange!=='one'&&(draft.startDate!==edit.startDate||draft.endDate!==edit.endDate||draft.status!==edit.status)){msg.textContent='날짜와 상태는 "이 일정만" 범위에서 수정할 수 있어요.';return;}if(edit&&editRange!=='one'&&!await moilyAsk('「'+edit.title+'」 '+editScope.options[editScope.selectedIndex].textContent+'에 변경사항을 적용할까요?'))return;form.dataset.busy='1';save.disabled=true;msg.textContent='저장 중…';try{if(edit){const changed=await themeApi.updateMoilyRecurrence(account,draft,edit,editRange,recurrenceVersions());themeApi.refreshMoilyShares(account,[draft.id,...(Array.isArray(changed)?changed.map(c=>c.id):[])]).catch(()=>{});}else{await themeApi.createMoilySchedule(account,draft);try{localStorage.setItem('moily.lastClub:'+account,draft.clubId);}catch{}try{localStorage.removeItem(draftKey);}catch{}}if(g!==generation||uid!==account)return;const d=new Date(draft.startDate+'T12:00:00');Object.assign(monthView,{creating:false,selected:draft.startDate,year:d.getFullYear(),month:d.getMonth(),clubFilter:'',typeFilter:''});if(edit)refreshCalendar();else showScheduleDone(draft,made);}catch{if(g===generation){msg.textContent=edit?'저장하지 못했어요. 다른 기기에서 변경되었거나 입력값·연결 상태에 문제가 있을 수 있어요. 상세 화면을 다시 열어 확인해 주세요.':'저장하지 못했어요. 입력값과 연결 상태를 확인해 주세요.';save.disabled=false;delete form.dataset.busy;}}};
 $('shell-content').replaceChildren(root);
}

function recurrenceScope(root,x){
 const select=calEl('select','');select.setAttribute('aria-label','반복 일정 적용 범위');
 for(const [v,label] of [['one','이 일정만'],['future','이 일정 및 이후 일정'],['all','모든 반복 일정']]){const o=calEl('option','',label);o.value=v;select.append(o);}
 if(x.recurrence){const label=calEl('label','schedule-field');label.append(calEl('span','','반복 일정 적용 범위'),select);root.append(label);}
 return select;
}
function recurrenceVersions(){return Object.fromEntries((homeData.schedules||[]).map(s=>[s.id,s.version]));}
function openCompletion(x){const account=uid,g=generation;monthView.completing=true;$('shell-content').replaceChildren(renderCompletion(homeData,x,{onBack:()=>{monthView.completing=false;refreshCalendar();},onSave:async(draft,certs)=>{await themeApi.completeMoilySchedule(account,x.id,x.version,draft,certs);if(g!==generation||uid!==account)return;monthView.completing=false;if(Array.isArray(homeData.schedules))homeData.schedules=homeData.schedules.map(s=>s.id===x.id&&s.version===x.version?{...s,status:'completed',version:s.version+1}:s);refreshCalendar();refreshHome();}}));window.scrollTo(0,0);}
function renderShareImportScreen(){
 const state=monthView.importShare,account=uid,g=generation;
 const refresh=()=>{if(uid===account&&generation===g&&monthView.importShare===state)refreshCalendar();};
 const ready=Array.isArray(homeData.clubs)&&Array.isArray(homeData.activityTypes)&&Array.isArray(homeData.schedules);
 const clubs=ready?homeData.clubs.filter(c=>c.status==='active'&&!c.deletedAt):null,ids=new Set((clubs||[]).map(c=>c.id));
 const types=ready?homeData.activityTypes.filter(t=>!t.isHidden&&!t.deletedAt&&ids.has(t.clubId)):[];
 const findExisting=sourceId=>ready?homeData.schedules.find(s=>s.sourceId===sourceId&&!s.deletedAt&&s.status!=='cancelled'):null;
 $('shell-content').replaceChildren(renderShareImport(state,{clubs,types,findExisting,refresh,
  onCancel:()=>{delete monthView.importShare;refreshCalendar();},
  onOpen:id=>{if(monthView.importShare!==state)return;delete monthView.importShare;monthView.detailId=id;refreshCalendar();},
  api:{get:id=>themeApi.resolveMoilyShare(id),import:(id,choice)=>themeApi.importMoilySharedSchedule(account,id,choice)}}));
}
function renderScheduleShare(){
 const state=monthView.share,x=(homeData.schedules||[]).find(s=>s.id===state.scheduleId&&!s.deletedAt&&s.status!=='cancelled');
 const back=()=>{delete monthView.share;refreshCalendar();};
 if(!x||!themeApi){back();return;}
 const account=uid,g=generation,type=(homeData.activityTypes||[]).find(t=>t.clubId===x.clubId&&t.id===x.activityTypeId),fromName=homeData.profile?.nickname||'';
 const refresh=()=>{if(uid===account&&generation===g&&monthView.share===state)refreshCalendar();};
 $('shell-content').replaceChildren(renderShareManager(x,{state,typeName:type?.name||'',fromName,refresh,onBack:back,api:{snapshot:themeApi.moilyShareSnapshot,includesMemo:themeApi.moilyShareIncludesMemo,changed:themeApi.moilyShareChanged,update:id=>themeApi.updateMoilyShareSnapshot(account,id,x,type?.name||''),create:s=>themeApi.createMoilyShare(account,x.id,s,fromName),list:()=>themeApi.listMoilyShares(account,x.id),revoke:id=>themeApi.revokeMoilyShare(account,id)}}));
}
function renderScheduleDetail(){
 const root=calEl('section','moily-stack schedule-detail');const from=monthView.detailFrom;root.append(button(from==='home'?'‹ 홈':from==='search'?'‹ 검색':from==='bookmarks'?'‹ 북마크':from==='inbox'?'‹ 알림':from==='activity'?'‹ 기록':String(from||'').startsWith('club:')?'‹ 모임':'‹ 캘린더',{variant:'secondary',onClick:()=>{delete monthView.detailId;delete monthView.detailFrom;if(from==='home'||from==='search'||from==='bookmarks'||from==='inbox'||from==='activity')location.hash=from;else if(String(from||'').startsWith('club:')){clubState.returnTab='schedules';location.hash='clubs/'+encodeURIComponent(from.slice(5));}else refreshCalendar();}}),calEl('h2','moily-heading','일정 상세'));
 const x=(homeData.schedules||[]).find(s=>s.id===monthView.detailId&&!s.deletedAt&&s.status!=='cancelled');const club=(homeData.clubs||[]).find(c=>c.id===x?.clubId&&c.status==='active'&&!c.deletedAt);
 if(!x||!club){root.append(moilyEmpty({icon:'calendar',title:'일정을 찾을 수 없어요.',text:'지워졌거나 더 이상 볼 수 없는 일정이에요.'}));$('shell-content').replaceChildren(root);return;}
 const cv=x.customValues||{},status=({planned:'예정',completed:'완료',interested:'관심',undecided:'미정'})[x.status]||'미정',date=x.startDate+(x.endDate&&x.endDate!==x.startDate?' ~ '+x.endDate:'');
 const hero=calEl('section','schedule-detail-hero moily-stack');hero.append(calEl('h3','',x.title),calEl('p','',date+' · '+status));const bmBtn=moilyBookmarkButton(homeData,'schedule',x.id,on=>themeApi.setMoilyBookmark(uid,'schedule',x.id,on),{round:true}),editBtn=button('수정',{variant:'secondary',onClick:()=>openScheduleForm(x)}),shareBtn=button('공유',{variant:'secondary',onClick:()=>{monthView.share={scheduleId:x.id,includeMemo:false,list:null};refreshCalendar();}});editBtn.setAttribute('aria-label','일정 수정');shareBtn.setAttribute('aria-label','일정 공유');root.append(hero,bmBtn,editBtn,shareBtn);{const now=new Date(),today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');if(x.status!=='completed'&&x.startDate<=today)root.append(button('활동 완료',{variant:'primary',onClick:()=>openCompletion(x)}));}
 const account=uid,g=generation,notice=calEl('p','moily-caption');notice.setAttribute('role','status');
 if(x.sourceId){
  if(monthView.source?.scheduleId!==x.id||(monthView.source.loadedAt&&!monthView.source.busy&&Date.now()-monthView.source.loadedAt>30000))monthView.source={scheduleId:x.id};
  const st=monthView.source;
  root.append(renderSourcePanel(x,st,{refresh:()=>{if(uid===account&&generation===g&&monthView.detailId===x.id&&monthView.source===st)refreshCalendar();},api:{get:id=>themeApi.getMoilyShare(id),fields:themeApi.moilySharedFields,sync:mode=>themeApi.syncMoilySharedSchedule(account,x.id,x.version,mode)}}));
 }
 const scope=recurrenceScope(root,x);
 const trash=button('일정 삭제',{variant:'secondary',onClick:async()=>{
  if(monthView.deleting||uid!==account||generation!==g)return;
  if(!await moilyAsk('「'+x.title+'」 '+scope.options[scope.selectedIndex].textContent+' 삭제하시겠어요?\n일정은 영구 삭제되지 않으며 휴지통에서 복구할 수 있습니다.',{ok:'삭제',danger:true}))return;
  monthView.deleting=true;trash.disabled=true;notice.textContent='삭제 중…';
  try{const changed=await themeApi.changeMoilyRecurrence(account,x,scope.value,'trash',recurrenceVersions());if(g!==generation||uid!==account)return;
   if(monthView.detailId===x.id)delete monthView.detailId;
   if(Array.isArray(homeData.schedules))homeData.schedules=homeData.schedules.map(s=>changed.some(v=>v.id===s.id&&v.version===s.version)?{...s,deletedAt:new Date(),version:s.version+1}:s);
   delete monthView.deleting;refreshHome();refreshCalendar();refreshClubs();
  }catch{if(g!==generation||uid!==account)return;delete monthView.deleting;trash.disabled=false;notice.textContent='삭제하지 못했어요. 일정이 변경되었거나 연결 상태에 문제가 있을 수 있어요.';}
 }});trash.classList.add('schedule-trash-button');trash.textContent='삭제';trash.setAttribute('aria-label','일정 삭제');root.append(trash,notice);
 /* 11-21-3c user: 북마크 · 수정 · 공유 · 삭제 share one row under the title; 활동 완료 stays the one wide button. */
 /* 11-23-2c: the star sits on the hero's top-right like 기록 상세; 수정 · 공유 · 삭제 share one row */hero.className+=' has-bookmark';hero.append(bmBtn);const actions=calEl('div','schedule-actions');hero.after(actions);actions.append(editBtn,shareBtn,trash);

 const type=(homeData.activityTypes||[]).find(t=>t.clubId===x.clubId&&t.id===x.activityTypeId);
 function section(title,rows){const panel=calEl('section','moily-panel moily-stack');panel.append(calEl('h3','moily-card-title',title));for(const [label,value] of rows){const row=calEl('div','schedule-detail-row');row.append(calEl('span','moily-caption',label),calEl('p','',value===null||value===undefined||value===''?'미정':String(value)));panel.append(row);}root.append(panel);}
 section('기본 정보',[['모임',club.name],['활동 유형',type?.name],['일정 상태',status],['날짜',date],['시작 시간',cv.startTime],['종료 시간',cv.endTime],['장소',x.location],['집결 시간',cv.meetingTime],['집결 장소',cv.meetingPlace]]);
 section('동행 · 교통 · 숙박',[['동행',x.participants],['벙주',cv.organizer],['교통',x.transport],['숙박 유형',cv.lodgingType],['숙소',cv.lodging]]);
 const goal=(homeData.goals||[]).find(g=>g.id===cv.goalId&&(!g.clubId||g.clubId===x.clubId)&&!g.deletedAt);
 section('목표 및 인증',[['목표',goal?.title||goal?.name],['인증 유형',certificationLabel(cv.certificationType)],['인증 대상',cv.certificationTarget]]);
 const extra=[['거리',cv.distance],['소요 시간',cv.duration],['코스',cv.route],['코트',cv.court]].filter(([k,v])=>v!==undefined&&v!==null&&v!=='');if(extra.length)section('활동 정보',extra);
 section('준비물 · 예산 · 메모',[['준비물',x.gear],['예산',x.budget==null?'미정':Number(x.budget).toLocaleString('ko-KR')+'원'],['메모',x.memo]]);
 $('shell-content').replaceChildren(root);
}
function renderScheduleTrash(){
 const root=calEl('section','moily-stack schedule-trash-view');
 const back=monthView.trashBack;
 root.append(button(back?'‹ 휴지통':'‹ 캘린더',{variant:'secondary',onClick:()=>{monthView.trash=false;if(back){delete monthView.trashBack;back();return;}refreshCalendar();}}),calEl('h2','moily-heading','휴지통'),calEl('p','moily-caption','삭제한 일정을 다시 복구할 수 있어요.'));
 const date=v=>{try{const d=v?.toDate?v.toDate():new Date(v);return Number.isFinite(d.getTime())?d.toLocaleString('ko-KR'):'미정';}catch{return '미정';}};
 const stamp=v=>v?.toMillis?v.toMillis():new Date(v).getTime()||0;
 if(homeData.errors?.schedules||!Array.isArray(homeData.schedules)){root.append(homeData.errors?.schedules?moilyLoadError({title:'일정을 불러오지 못했어요.'}):moilyLoading({label:'일정을 불러오는 중',rows:3}));$('shell-content').replaceChildren(root);return;}
 const rows=homeData.schedules.filter(s=>s.deletedAt).sort((a,b)=>stamp(b.deletedAt)-stamp(a.deletedAt));
 /* 11-25-12 삭제된 일정 · 총 n개 and 휴지통 비우기 on one row (user request) */
 const head=calEl('div','moily-panel schedule-trash-head');head.append(calEl('p','schedule-trash-count','삭제된 일정 · 총 '+rows.length+'개'));root.append(head);
 /* 11-25-14 empty: 휴지통이 비어 있어요 sits on the same row (user request) */
 if(!rows.length)head.append(calEl('p','schedule-trash-empty','휴지통이 비어 있어요.'));
 const account=uid,g=generation;
 const top=calEl('p','moily-caption',monthView.purgeMessage||'');top.setAttribute('role','status');
 const purge=async(ids,label)=>{
  if(monthView.purging||monthView.restoring||uid!==account||generation!==g||!await moilyAsk(label+'\n완전히 삭제한 일정은 되돌릴 수 없고, 공유 링크도 함께 중지돼요.',{ok:'완전히 삭제',danger:true}))return;
  monthView.purging=true;monthView.purgeMessage='삭제 중…';refreshCalendar();
  try{const n=await themeApi.purgeMoilySchedules(account,ids);if(g!==generation||uid!==account)return;monthView.purgeMessage=n+'개 일정을 완전히 삭제했어요.';homeData.schedules=(homeData.schedules||[]).filter(s=>!(ids.includes(s.id)&&s.deletedAt));}
  catch{if(g!==generation||uid!==account)return;monthView.purgeMessage='삭제하지 못했어요. 연결 상태를 확인해 주세요.';}
  delete monthView.purging;refreshCalendar();refreshHome();
 };
 if(rows.length){const empty=button('휴지통 비우기 ('+rows.length+')',{variant:'secondary',disabled:!!monthView.purging,onClick:()=>purge(rows.map(s=>s.id),'휴지통의 일정 '+rows.length+'개를 모두 완전히 삭제할까요?')});empty.classList.add('trash-purge');head.append(empty);}
 root.append(top);
 for(const x of rows){
  const club=(homeData.clubs||[]).find(c=>c.id===x.clubId),type=(homeData.activityTypes||[]).find(t=>t.id===x.activityTypeId&&t.clubId===x.clubId);
  const card=calEl('article','moily-panel moily-stack');card.append(calEl('p','moily-caption',(club?.name||'모임 미정')+' · '+(type?.name||'활동')),calEl('h3','moily-card-title',x.title),calEl('p','','일정 날짜: '+x.startDate+(x.endDate&&x.endDate!==x.startDate?' ~ '+x.endDate:'')),calEl('p','moily-caption','삭제일: '+date(x.deletedAt)));
  const notice=calEl('p','moily-caption');notice.setAttribute('role','status');
  const active=club?.status==='active'&&!club.deletedAt;
  const scope=recurrenceScope(card,x);
  const restore=button('복구하기',{variant:'secondary',disabled:!active,onClick:async()=>{
   if(monthView.restoring||uid!==account||generation!==g)return;
   if(!await moilyAsk('「'+x.title+'」 '+scope.options[scope.selectedIndex].textContent+' 복구하시겠어요?'))return;
   monthView.restoring=true;restore.disabled=true;notice.textContent='복구 중…';
   try{const changed=await themeApi.changeMoilyRecurrence(account,x,scope.value,'restore',recurrenceVersions());if(g!==generation||uid!==account)return;
    homeData.schedules=(homeData.schedules||[]).map(s=>changed.some(v=>v.id===s.id&&v.version===s.version)?{...s,deletedAt:null,version:s.version+1}:s);
    delete monthView.restoring;refreshCalendar();refreshHome();refreshClubs();
   }catch{if(g!==generation||uid!==account)return;delete monthView.restoring;restore.disabled=false;notice.textContent='복구하지 못했어요. 연결 상태와 모임 상태를 확인해 주세요.';}
  }});
  if(!active)notice.textContent='모임을 먼저 활성화해 주세요.';
  const forever=button('완전 삭제',{variant:'secondary',disabled:!!monthView.purging,onClick:()=>{
   const r=x.recurrence,ids=r&&scope.value!=='one'?rows.filter(s=>s.recurrence?.groupId===r.groupId&&(scope.value==='all'||s.recurrence.index>=r.index)).map(s=>s.id):[x.id];
   purge(ids,'「'+x.title+'」 '+(ids.length>1?'휴지통에 있는 '+ids.length+'개 일정을':'일정을')+' 완전히 삭제할까요?');
  }});forever.classList.add('trash-purge');
  /* 11-25-6 복구하기 · 완전 삭제 side by side (user request) */
  const actions=calEl('div','trash-actions');actions.append(restore,forever);
  card.append(actions,notice);root.append(card);
 }
 $('shell-content').replaceChildren(root);
}
/* 11-21-4 completion screen (decision 8): the calendar-check art, 캘린더에서 보기 (that date) and 계속 등록하기 (same club). Snapshot refreshes leave it alone while it is on screen. */
function showScheduleDone(draft,made){
 const club=(homeData.clubs||[]).find(c=>c.id===draft.clubId),type=(homeData.activityTypes||[]).find(t=>t.id===draft.activityTypeId&&t.clubId===draft.clubId);
 monthView.done=true;const root=calEl('section','moily-stack sched-done');const art=calEl('div','sched-done-art-box');art.innerHTML=SCHED_DONE_ART;
 const card=calEl('div','moily-panel moily-stack sched-done-card');card.append(calEl('p','moily-caption',[club?.name,type?.name].filter(Boolean).join(' · ')),calEl('h3','moily-card-title',draft.title),calEl('p','',draft.startDate+(draft.endDate&&draft.endDate!==draft.startDate?' ~ '+draft.endDate:'')+' · '+(draft.startTime||'종일')));
 const go=button('캘린더에서 보기',{onClick:()=>{delete monthView.done;refreshCalendar();}}),more=button('계속 등록하기',{variant:'secondary',onClick:()=>{delete monthView.done;openScheduleForm(null,draft.clubId);}});
 const actions=calEl('div','sched-done-actions');actions.append(more,go);
 root.append(art,calEl('h2','moily-heading',made>1?made+'개 일정이 등록됐어요':'일정이 등록됐어요'),calEl('p','moily-caption','캘린더에서 바로 확인할 수 있어요.'),card,actions);
 $('shell-content').replaceChildren(root);globalThis.scrollTo?.(0,0);go.focus?.();
}
function refreshCalendar(){
 if(monthView.done){if(current==='calendar'&&document.querySelector('.sched-done'))return;delete monthView.done;}
 if(!uid||current!=='calendar'||monthView.creating||monthView.completing||monthView.deleting||monthView.restoring)return;
 if(monthView.trash){renderScheduleTrash();return;}
 if(monthView.importShare){renderShareImportScreen();return;}
 if(monthView.share){renderScheduleShare();return;}
 if(monthView.detailId){renderScheduleDetail();return;}
 delete monthView.detailFrom;
 const today=new Date(),todayKey=calDate(today);monthView.year??=today.getFullYear();monthView.month??=today.getMonth();monthView.selected??=todayKey;
 const mode=monthView.mode||'월간',anchor=new Date(monthView.selected+'T12:00:00'),weekStart=new Date(anchor.getFullYear(),anchor.getMonth(),anchor.getDate()-anchor.getDay()),weekEnd=new Date(weekStart.getFullYear(),weekStart.getMonth(),weekStart.getDate()+6);
 const {year,month,selected}=monthView,root=calEl('section','moily-stack calendar-view'),label=mode==='연간'?year+'년':mode==='주간'?(weekStart.getFullYear()!==today.getFullYear()||weekEnd.getFullYear()!==today.getFullYear()?weekStart.getFullYear()+'년 ':'')+(weekStart.getMonth()+1)+'월 '+weekStart.getDate()+'일 – '+(weekEnd.getFullYear()!==weekStart.getFullYear()?weekEnd.getFullYear()+'년 ':'')+(weekEnd.getMonth()+1)+'월 '+weekEnd.getDate()+'일':year+'년 '+(month+1)+'월';
 const clubs=new Map((homeData.clubs||[]).filter(c=>c.status==='active'&&!c.deletedAt).map(c=>[c.id,c]));
 if(Array.isArray(homeData.clubs)&&!clubs.has(monthView.clubFilter))monthView.clubFilter='';
 const availableTypes=(homeData.activityTypes||[]).filter(t=>!t.deletedAt&&!t.isHidden&&clubs.has(t.clubId)&&(!monthView.clubFilter||t.clubId===monthView.clubFilter));
 const typeKey=t=>t.clubId+':'+t.id;
 if(Array.isArray(homeData.activityTypes)&&Array.isArray(homeData.clubs)&&!availableTypes.some(t=>typeKey(t)===monthView.typeFilter))monthView.typeFilter='';
 const filters=calEl('section','calendar-filters');
 function filterGroup(label,options,value,select){const group=calEl('div','calendar-filter-group');group.setAttribute('role','group');group.setAttribute('aria-label',label);filters.append(calEl('p','moily-caption',label));for(const option of options){const b=button(option.name,{variant:'secondary',onClick:()=>{select(option.key);refreshCalendar();}});b.classList.add('calendar-filter-chip');b.setAttribute('aria-pressed',String((value||'')===option.key));if(/^#[0-9a-f]{6}$/i.test(option.color||'')){const mark=calEl('span','calendar-square');mark.style.background=option.color;b.prepend(mark);}group.append(b);}filters.append(group);}
 filterGroup('모임',[{key:'',name:'전체'},...Array.from(clubs.values(),c=>({key:c.id,name:c.name}))],monthView.clubFilter,key=>{monthView.clubFilter=key;monthView.typeFilter='';});
 filterGroup('활동 유형',[{key:'',name:'전체'},...availableTypes.map(t=>({key:typeKey(t),name:monthView.clubFilter?t.name:clubs.get(t.clubId).name+' · '+t.name,color:t.color}))],monthView.typeFilter,key=>{monthView.typeFilter=key;});
 if(monthView.clubFilter||monthView.typeFilter)filters.append(button('필터 초기화',{variant:'secondary',onClick:()=>{monthView.clubFilter='';monthView.typeFilter='';refreshCalendar();}}));
/* 11-16-1 title row (calendar concept): 월 · 주 · 목록, 오늘로 이동, 필터와 휴지통 next to the page title; 연간 opens from the month title. */
 const filtering=!!(monthView.clubFilter||monthView.typeFilter);
 const segment=calEl('div','calendar-segment');segment.setAttribute('role','group');segment.setAttribute('aria-label','보기');
 for(const [name,text] of [['월간','월'],['주간','주'],['목록','목록']]){const b=calEl('button','calendar-segment-item',text);b.type='button';b.setAttribute('aria-label',name+' 보기');b.setAttribute('aria-pressed',String(name===mode));b.onclick=()=>{monthView.mode=name;refreshCalendar();};segment.append(b);}
 const toolButton=(icon,text,onClick)=>{const b=calEl('button','calendar-tool');b.type='button';b.setAttribute('aria-label',text);b.title=text;b.append(moilyIcon(icon));b.onclick=onClick;return b;};
 const todayButton=toolButton('today','오늘로 이동',()=>{monthView={...monthView,mode:mode==='연간'?'월간':mode,year:today.getFullYear(),month:today.getMonth(),selected:todayKey};refreshCalendar();});
 const filterButton=toolButton('filter',filtering?'필터와 휴지통 (필터 켜짐)':'필터와 휴지통',()=>{monthView.filtersOpen=!monthView.filtersOpen;refreshCalendar();});
 filterButton.setAttribute('aria-expanded',String(!!monthView.filtersOpen));filterButton.setAttribute('aria-controls','calendar-filter-panel');if(filtering)filterButton.dataset.active='true';
 $('shell-title-tools').replaceChildren(segment,todayButton,filterButton);
 if(monthView.filtersOpen){const sheet=calEl('section','moily-panel moily-stack calendar-filter-panel');sheet.id='calendar-filter-panel';sheet.setAttribute('aria-label','필터와 휴지통');
  const close=()=>{monthView.filtersOpen=false;refreshCalendar();};
  const actions=calEl('div','calendar-filter-actions');actions.append(button('휴지통',{variant:'secondary',onClick:()=>{monthView.filtersOpen=false;monthView.trash=true;refreshCalendar();}}),button('닫기',{onClick:close}));
  sheet.append(calEl('h2','moily-card-title','필터'),filters,actions);root.append(sheet);}
 else if(filtering){const note=calEl('div','calendar-filter-note');note.append(calEl('span','moily-tag',(clubs.get(monthView.clubFilter)?.name||'전체 모임')+' · '+(availableTypes.find(t=>typeKey(t)===monthView.typeFilter)?.name||'전체 활동 유형')),button('필터 초기화',{variant:'secondary',onClick:()=>{monthView.clubFilter='';monthView.typeFilter='';refreshCalendar();}}));root.append(note);}
 
 const panel=calEl('article','moily-panel moily-stack'),nav=calEl('div','calendar-nav');
 function move(delta){const d=mode==='주간'?new Date(anchor.getFullYear(),anchor.getMonth(),anchor.getDate()+7*delta):mode==='연간'?new Date(year+delta,month,1):new Date(year,month+delta,1);Object.assign(monthView,{year:d.getFullYear(),month:d.getMonth(),selected:calDate(d)});refreshCalendar();}
 const unit=mode==='주간'?'주':mode==='연간'?'해':'달',prev=toolButton('chevron','이전 '+unit,()=>move(-1)),next=toolButton('chevron','다음 '+unit,()=>move(1));prev.classList.add('calendar-prev');
 let title;if(mode==='월간'||mode==='연간'){title=calEl('button','calendar-nav-title',label);title.type='button';title.setAttribute('aria-label',mode==='월간'?label+' · 연간 보기 열기':label+' · 월 보기로 돌아가기');title.onclick=()=>{monthView.mode=mode==='월간'?'연간':'월간';refreshCalendar();};}else title=calEl('strong','calendar-nav-title',label);
 nav.append(prev,title,next);panel.append(nav);if(mode==='연간')panel.append(calEl('p','moily-caption','달을 누르면 그 달로 가요. 위의 연도를 누르면 월 보기로 돌아가요.'));
 const ready=Array.isArray(homeData.clubs)&&Array.isArray(homeData.schedules)&&!homeData.errors?.clubs&&!homeData.errors?.schedules;

 const rows=ready?homeData.schedules.filter(s=>!s.deletedAt&&s.status!=='cancelled'&&clubs.has(s.clubId)&&(!monthView.clubFilter||s.clubId===monthView.clubFilter)&&(!monthView.typeFilter||s.clubId+':'+s.activityTypeId===monthView.typeFilter)&&/^\d{4}-\d{2}-\d{2}$/.test(s.startDate||'')):[];
 const onDay=key=>rows.filter(s=>s.startDate<=key&&(s.endDate||s.startDate)>=key);
 const type=s=>(homeData.activityTypes||[]).find(t=>t.id===s.activityTypeId&&t.clubId===s.clubId&&!t.deletedAt);
 const grid=calEl('div','calendar-grid');calendarWeekdayRow(grid);
 const dotColor=s=>type(s)?.color||clubs.get(s.clubId)?.color;
 const cells=mode==='주간'?Array.from({length:7},(_,i)=>{const date=new Date(weekStart.getFullYear(),weekStart.getMonth(),weekStart.getDate()+i);return {date,key:calDate(date),outside:false};}):calendarMonthCells(year,month);
 for(const c of cells)grid.append(calendarCell({...c,selected:c.key===selected,today:c.key===todayKey,events:onDay(c.key),color:dotColor,onSelect:(key,date)=>{Object.assign(monthView,{selected:key,year:date.getFullYear(),month:date.getMonth()});refreshCalendar();}}));
 const first=calDate(new Date(year,month,1)),last=calDate(new Date(year,month+1,0));
 const range=(a,b)=>rows.filter(s=>s.startDate<=b&&(s.endDate||s.startDate)>=a).sort((a,b)=>a.startDate.localeCompare(b.startDate)||String(a.customValues?.startTime||'').localeCompare(String(b.customValues?.startTime||'')));
 if(mode==='연간'){const annual=calEl('div','calendar-year-grid');for(let m=0;m<12;m++){const inMonth=range(calDate(new Date(year,m,1)),calDate(new Date(year,m+1,0)));annual.append(calendarYearTile({month:m,count:ready?inMonth.length:null,colors:inMonth.map(dotColor),current:year===today.getFullYear()&&m===today.getMonth(),selected:m===month,onSelect:mm=>{Object.assign(monthView,{month:mm,selected:calDate(new Date(year,mm,1)),mode:'월간'});refreshCalendar();}}));}panel.append(annual);}
 else if(mode!=='목록')panel.append(grid);
 const head=calEl('div','calendar-day-head'),countLabel=calEl('span','moily-caption calendar-day-count');head.append(calEl('h2','moily-card-title',mode==='목록'?label+' 일정':mode==='연간'?year+'년 일정 현황':calendarDayTitle(selected)),countLabel);root.append(panel,head);
 if(!ready)root.append(homeData.errors?.clubs||homeData.errors?.schedules?moilyLoadError({title:'일정을 불러오지 못했어요.'}):moilyLoading({label:'일정을 불러오는 중',rows:2}));
 else{const events=mode==='목록'?range(first,last):mode==='연간'?range(calDate(new Date(year,0,1)),calDate(new Date(year,11,31))):onDay(selected);countLabel.textContent=events.length+'개의 일정';countLabel.hidden=!events.length;if(!events.length){const e=moilyEmpty({icon:'calendar',title:monthView.clubFilter||monthView.typeFilter?'선택한 조건의 일정이 없어요.':'등록된 일정이 없어요.',text:monthView.clubFilter||monthView.typeFilter?'필터를 바꿔 보세요.':'+ 버튼으로 일정을 추가해 보세요.',compact:true});e.classList.add('calendar-empty');root.append(e);};const toCard=event=>calendarEventCard({schedule:event,clubName:clubs.get(event.clubId).name,typeName:type(event)?.name||'',category:clubs.get(event.clubId).category,kind:moilyTypeIconName(type(event),clubs.get(event.clubId)),color:dotColor(event),showDate:mode==='목록'||mode==='연간',onOpen:id=>{monthView.detailId=id;refreshCalendar();}});const list=calEl('div','calendar-event-list');if(mode==='연간')for(const g of calendarMonthGroups(events)){const h=calEl('h3','calendar-month-group',g.label+' · '+g.items.length+'개');list.append(h,...g.items.map(toCard));}else for(const event of events)list.append(toCard(event));if(events.length)root.append(mode==='주간'?calendarTimelineView({events,info:s=>({clubName:clubs.get(s.clubId).name,typeName:type(s)?.name||'',category:clubs.get(s.clubId).category,kind:moilyTypeIconName(type(s),clubs.get(s.clubId)),color:dotColor(s)}),onOpen:id=>{monthView.detailId=id;refreshCalendar();}}):list);}
 root.append(calendarFab({disabled:!ready||!Array.isArray(homeData.activityTypes)||!clubs.size,onClick:()=>openScheduleForm()}));$('shell-content').replaceChildren(root);
}

function render(){if(!uid)return;myGoingBack=false;const next=route();if(current==='my'&&next==='my'){if((myState.view||null)!==routedMyView){openMyView(routedMyView);refreshMy();window.scrollTo(0,0);$('shell-title').focus({preventScroll:true});}return;}if(current===next&&!routedShare)return;if(current)scrolls.set(current,window.scrollY);current=next;monthView.creating=false;monthView.completing=false;const base=next.startsWith('clubs/')?'clubs':next;clubState.selectedId=base==='clubs'&&next!==base?next.slice(6):null;clubState.detailTab=clubState.returnTab||'home';delete clubState.returnTab;clubState.creating=false;clubState.edit=null;clubState.editError='';clubState.manageTypes=false;if(!activityState.busy){activityState.creating=false;activityState.editing=false;activityState.detailId=null;activityState.trash=false;activityState.trashBack=null;activityState.goals=false;activityState.goalCreating=false;activityState.goalEdit=null;activityState.message='';}
/* 11-31-1c the main tab's own name is the selected bottom tab, so its title is hidden on screen (CSS by data-page). */$('shell-main').dataset.page=next;$('shell-title').textContent=routes[base]||pageRoutes[base];$('shell-title-tools').replaceChildren();document.title=(routes[base]||pageRoutes[base])+' · 모일리';
for(const a of document.querySelectorAll('.shell-header-tools .shell-tool')){if(a.getAttribute('href')==='#'+next)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
$('shell-nav-items').replaceChildren(navigation(Object.entries(routes).map(([key,label])=>({label,active:key===base,href:'#'+key,icon:moilyIcon(routeIcons[key])}))));updateNoticeDot();
const panel=moilyLoading({label:'불러오는 중',rows:3});/* 11-27-1 no 개발 단계 wording, no link to the old dev calendar */
if(next==='my'){const a=document.createElement('a');a.href='moily-account.html';a.textContent='로그인 계정 연결';panel.append(a);}
const intent=pendingIntent;pendingIntent=null;const clubIntent=pendingClub;pendingClub=null;const detailIntent=pendingDetail;pendingDetail=null;const detailFrom=pendingDetailFrom;pendingDetailFrom='home';const activityIntent=pendingActivity;pendingActivity=null;if(next==='calendar'){delete monthView.detailId;delete monthView.detailFrom;delete monthView.share;delete monthView.source;delete monthView.importShare;delete monthView.trashBack;monthView.trash=false;if(detailIntent){monthView.detailId=detailIntent;monthView.detailFrom=detailFrom;}if(routedShare){monthView.importShare={id:routedShare};routedShare=null;}}if(intent==='activity'&&next==='activity'){activityState.creating=true;activityState.createPreset=clubIntent?{clubId:clubIntent}:null;}if(intent==='goal'&&next==='activity'){activityState.goals=true;activityState.goalCreating=true;activityState.goalPresetClub=clubIntent||'';}if(intent==='goals'&&next==='activity')activityState.goals=true;if(activityIntent&&next==='activity')activityState.detailId=activityIntent;if(intent==='club'&&next==='clubs')clubState.creating=true;if(intent==='calendar-club'&&next==='calendar'&&clubIntent){/* 11-22-3 모임 일정 → calendar filtered to that club */monthView.clubFilter=clubIntent;monthView.typeFilter='';}
clubState.myBack=null;if(intent==='clubs-all'&&next==='clubs'){Object.assign(clubState,{filter:'all',selectedId:null,creating:false,draft:null,edit:null,menuId:null,settingsOpen:false,manageTypes:false});}if(intent==='clubs-favorite'&&next==='clubs'){clubState.filter='favorite';clubState.myBack={filter:'favorite',label:'‹ MY',go:()=>backToMy()};}if(intent==='clubs-archived'&&next==='clubs'){clubState.filter='archived';clubState.myBack={filter:'archived',label:'‹ MY',go:()=>backToMy()};}if(intent==='clubs-trashed'&&next==='clubs'){clubState.filter='trashed';clubState.myBack={filter:'trashed',label:'‹ 휴지통',go:backToMyTrash};}if(intent==='schedule-trash'&&next==='calendar'){monthView.trash=true;monthView.trashBack=backToMyTrash;}if(intent==='activity-trash'&&next==='activity'){activityState.trash=true;activityState.trashBack=backToMyTrash;}if(/^activity-(stats|goals|certs)$/.test(intent||'')&&next==='activity'){Object.assign(activityState,{tab:intent.slice(9),trash:false,detailId:null,editing:false,creating:false,goalCreating:false,goalEdit:null,challengeAdd:false,challengeOwn:null,menuId:null});}if(next==='my')openMyView(routedMyView);
if(next==='home')refreshHome();else if(next==='search')refreshSearch();else if(next==='bookmarks')refreshBookmarks();else if(next==='inbox')refreshInbox();else if(base==='clubs')refreshClubs();else if(next==='calendar')refreshCalendar();else if(next==='activity')refreshActivity();else if(next==='my')refreshMy();else $('shell-content').replaceChildren(panel);if(intent==='schedule'&&next==='calendar'&&Array.isArray(homeData.activityTypes)&&(homeData.clubs||[]).some(c=>c.status==='active'&&!c.deletedAt))openScheduleForm(null,clubIntent);$('shell-title').focus({preventScroll:true}); /* 11-27-6b: the page heading, so screen readers announce the page */if(next==='search')searchView?.focusInput(); /* 11-14-3a: the page focus above took it from the search box */window.scrollTo(0,intent||detailIntent?0:scrolls.get(next)||0);}
let pendingIntent=null,pendingClub=null;document.addEventListener('click',e=>{const a=e.target.closest?.('a[data-intent],a[data-detail],a[data-activity]');if(a){pendingIntent=a.dataset.intent||null;pendingClub=a.dataset.club||null;/* 11-22-3 club schedule rows open the detail */if(a.dataset.detail){pendingDetail=a.dataset.detail;pendingDetailFrom=a.dataset.from||'home';}if(a.dataset.activity)pendingActivity=a.dataset.activity;}},true);
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',render);
document.querySelector('.shell-skip').addEventListener('click',event=>{event.preventDefault();if(uid){$('shell-main').focus();$('shell-main').scrollIntoView({block:'start'});}else{$('shell-status').setAttribute('tabindex','-1');$('shell-status').focus();}});
for(const link of document.querySelectorAll('.shell-home-link'))link.addEventListener('click',event=>{if(uid&&current==='home'){event.preventDefault();$('shell-main').focus({preventScroll:true});window.scrollTo(0,0);}});
$('shell-retry').onclick=()=>location.reload();
function fail(){ $('shell').hidden=true;$('shell-status').hidden=false;$('shell-message').textContent='계정 확인에 실패했어요.';$('shell-retry').hidden=false;}
try{const api=moilyOfflineGuard(await import('./sync.mjs?v=11-30-1'),{online:()=>navigator.onLine,onBlocked:()=>moilyToast(document,moilyOfflineMessage)});api.observeAccount(async user=>{const g=++generation;stopHome();stopHome=()=>{};stopNotices();stopNotices=()=>{};noticeAdmin=false;homeData={};calendarState={};clubState={};monthView={};activityState={};myState={};$('shell-content').replaceChildren();resetTheme();resetLayout();layoutDrafts.clear();$('shell').hidden=true;$('shell-status').hidden=false;$('shell-message').textContent='계정 확인 중…';$('shell-retry').hidden=true;uid=null;current=null;scrolls.clear();if(!user){location.replace('moily-login.html'+location.hash);return;}try{const p=await api.ensureMoilyProfile(user.uid);if(g!==generation)return;if(!p.onboardingCompleted){location.replace('moily-login.html'+location.hash);return;}uid=user.uid;homeData={profile:p};homeTemplates=api.moilyClubTemplates;$('shell-status').hidden=true;$('shell').hidden=false;render();refreshOffline();startReminders();updateInboxBadge();watchNotices(api,g,false);api.isMoilyAdmin(uid).then(a=>{if(g!==generation||!a)return;noticeAdmin=true;watchNotices(api,g,true);refreshMy();});watchTheme(api,uid,g);watchLayout(api,uid,g);stopHome=api.observeMoilyHome(uid,data=>{if(g!==generation)return;homeData={...homeData,...data};refreshOffline();refreshAvatar();reminders?.check();reconcileGoals();reconcileChallenges();refreshHome();refreshCalendar();refreshMy();refreshSearch();refreshBookmarks();refreshInbox();if(!activityState.creating&&!activityState.editing&&!activityState.goalCreating&&!activityState.goalEdit&&!activityState.challengeOwn)refreshActivity();if(!clubState.creating&&!clubState.edit&&!clubState.manageTypes)refreshClubs();},(key)=>{if(g!==generation)return;homeData.errors={...homeData.errors,[key]:true};homeData[key]=null;refreshHome();refreshCalendar();refreshClubs();refreshActivity();});}catch{if(g===generation)fail();}});}catch{fail();}

themeSelect.addEventListener('change',async()=>{if(!uid||!themeReady||themeBusy)return;const g=generation,account=uid,previous=document.body.dataset.theme,value=themeSelect.value;themeBusy=true;themeSelect.disabled=true;applyTheme(value);themeStatus.textContent='저장 중…';try{await themeApi.saveMoilyTheme(account,value);}catch{if(g===generation){applyTheme(previous);themeStatus.textContent='저장 실패. 다시 선택해 주세요.';}}finally{if(g===generation){themeBusy=false;themeSelect.disabled=!themeReady;}}});
/* 11-27-1 a small 개발 mark next to the logo on the development site only */
if(moilyIsDev()){const home=document.querySelector('.shell-header .shell-home-link');if(home&&!document.querySelector('.shell-dev-badge')){const b=document.createElement('span');b.className='shell-dev-badge';b.textContent='개발';b.title='개발 사이트예요. 실제 서비스와 데이터가 따로 있어요.';home.after(b);}}
