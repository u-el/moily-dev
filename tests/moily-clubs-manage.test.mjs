import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
let n=0;const ok=async f=>{await f();n++;};
const cl=readFileSync('moily-clubs.mjs','utf8'),css=readFileSync('moily-shell.css','utf8'),sync=readFileSync('sync.mjs','utf8'),icons=readFileSync('moily-icons.mjs','utf8'),sh=readFileSync('moily-shell.mjs','utf8');

// ---------- 11-22-1 모임 목록 버튼, 모임 등록 ----------
await ok(()=>{assert.ok(sync.includes("travel:{label:'여행',icon:'travel',color:'#3E8E9E',activities:['여행','맛집','캠핑']}"));assert.ok(icons.includes("if(/^(travel)$|여행/.test(v))return 'travel';"));assert.ok(icons.includes(" travel:'<rect"));});
await ok(()=>{assert.ok(cl.replace(/\?v=[\w-]+/g,'?v=@').includes("import {moilyIcon,moilyActivityKind,moilyClubIconName,moilyTypeIconName,moilyActivityIconGroups,moilyClubKindLabel} from './moily-icons.mjs?v=@';"));assert.ok(sh.replace(/\?v=[\w-]+/g,'?v=@').includes("./moily-clubs.mjs?v=@"));for(const f of ['moily-shell.mjs','moily-account.mjs','moily-entry.mjs','moily-login.mjs','moily-share-page.mjs'])assert.ok(readFileSync(f,'utf8').replace(/\?v=[\w-]+/g,'?v=@').includes('sync.mjs?v=@'),f);});
await ok(()=>{assert.ok(cl.includes("head.append(el('h2','clubs-list-title','나의 모임 '+clubs.length+'개'))"));assert.ok(cl.includes("el('span','','새 모임 등록하기')"));assert.ok(!cl.includes("clubs-start-banner"));});
await ok(()=>{assert.ok(cl.includes("export const CLUB_COLORS=['#2F6B4F','#8FCB9B','#E9B949','#EFA49B','#9A83C7','#629FC7'];"));assert.ok(cl.includes("export const CLUB_INTRO_MAX=40;"));assert.ok(cl.includes("el('span','clubs-field-label','모임 이름 *')"));assert.ok(cl.includes("el('span','clubs-field-label','활동 유형 *')"));assert.ok(cl.includes("icon:draft.icon||tp.icon,activities:Object.hasOwn(templates,category)?[...tp.activities]:[category]"));assert.ok(!cl.includes("'활동 유형 (쉼표로 구분)'"));});
await ok(()=>{assert.ok(css.includes('/* 11-22-1 모임 목록 버튼, 모임 등록 */'));assert.ok(css.includes('.moily .clubs-type-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))'));});
// ---------- behaviour: create screen draws and submits the template ----------
await ok(async()=>{const {moilyClubTemplates}={moilyClubTemplates:{hiking:{label:'등산',icon:'mountain',color:'#2F6B4F',activities:['산행','먹벙']},travel:{label:'여행',icon:'travel',color:'#3E8E9E',activities:['여행','맛집','캠핑']},other:{label:'기타',icon:'shapes',color:'#9A83C7',activities:['정기 모임']}}};
 const {installFakeDom}=await import('./fake-dom.mjs');installFakeDom();globalThis.crypto??=await import('node:crypto');
 const {renderClubs}=await import('../moily-clubs.mjs?v=11-35-1');let sent=null;const state={creating:true};const redraw=()=>{};
 const root=renderClubs({clubs:[]},moilyClubTemplates,state,redraw,async d=>{sent=d;});
 const all=[];(function walk(x){all.push(x);for(const c of x.children||x.childNodes||[])walk(c);})(root);
 const tiles=all.filter(x=>x.className==='clubs-type-tile');assert.equal(tiles.length,4);assert.equal(tiles[3].textContent,'직접 입력');
 tiles[1].onclick();assert.equal(state.draft.category,'travel');
 state.draft.name='여행 모임';const form=all.find(x=>x.tagName==='FORM'||x.className==='clubs-create');await form.onsubmit({preventDefault(){}});
 assert.deepEqual(sent.activities,['여행','맛집','캠핑']);assert.equal(sent.icon,'travel');assert.equal(sent.color,'#2F6B4F');});
console.log(n+' club manage tests passed');
// ---------- 11-22-2 상세: banner tools, settings, tabs, 홈 summary ----------
{
 const {installFakeDom}=await import('./fake-dom.mjs');installFakeDom();
 const cl2=await import('../moily-clubs.mjs?v=11-35-1');
 const y=String(new Date().getFullYear());
 const data={clubs:[{id:'c1',name:'오르내림',description:'함께 오르는 모임',category:'hiking',color:'#2F6B4F',icon:'mountain',status:'active',isPrimary:true,version:1}],
  schedules:[{id:'s1',clubId:'c1',title:'신시도 월영산',startDate:'2999-12-25',endDate:'2999-12-25',status:'planned',location:'군산'},{id:'s2',clubId:'c1',title:'지난 산행',startDate:'2000-01-01',status:'completed'}],
  activities:[{id:'a1',clubId:'c1',actualDistance:5.5,customValues:{completedDate:y+'-03-01'}},{id:'a2',clubId:'c1',actualDistance:2,customValues:{completedDate:'2001-01-01'}}],
  certifications:[{id:'x1',clubId:'c1',catalogId:'100',targetId:'m1',status:'valid',certifiedAt:y+'-03-01'},{id:'x2',clubId:'c1',catalogId:'100',targetId:'m1',status:'valid',certifiedAt:y+'-04-01'},{id:'x3',clubId:'c1',catalogId:'100',targetId:'m2',status:'revoked',certifiedAt:y+'-04-01'}],
  goals:[],activityTypes:[]};
 await ok(()=>{assert.deepEqual(cl2.clubSummary(data,'c1',y),{activities:1,certifications:1,distance:5.5,photos:0});assert.deepEqual(cl2.clubSummary(data,'c1',''),{activities:2,certifications:1,distance:7.5,photos:0});});
 const all=x=>{const r=[];(function w(n){r.push(n);for(const c of n.children||[])w(c);})(x);return r;};
 const state={selectedId:'c1'};const root=cl2.renderClubs(data,{hiking:{label:'등산',icon:'mountain'}},state,()=>{},null,null,null,null,null,null);
 const nodes=all(root),text=nodes.map(n=>n._text||'').join('|');
 await ok(()=>{assert.ok(nodes.some(n=>n.className==='clubs-detail-banner'));assert.ok(nodes.some(n=>n.attributes?.['aria-label']==='모임 정보 수정'));assert.ok(nodes.some(n=>n.attributes?.['aria-label']==='모임 설정'));});
 await ok(()=>{const tabs=nodes.filter(n=>n.className==='clubs-tab').map(n=>n._text);assert.deepEqual(tabs,['홈','일정','활동기록','목표']);assert.ok(text.includes('다가오는 일정'));assert.ok(text.includes('신시도 월영산'));assert.ok(!text.includes('지난 산행'));assert.ok(text.includes('대표 모임'));});
 await ok(()=>{assert.ok(text.includes('1회'));assert.ok(text.includes('1좌'));assert.ok(text.includes('5.5km'));});
 await ok(()=>{const gear=nodes.find(n=>n.attributes?.['aria-label']==='모임 설정');gear.onclick();assert.equal(state.settingsOpen,true);const r2=all(cl2.renderClubs(data,{hiking:{label:'등산',icon:'mountain'}},state,()=>{},null,null,null,null,null,null)).map(n=>n._text||'').join('|');assert.ok(r2.includes('활동 유형 관리'));assert.ok(r2.includes('보관하기'));assert.ok(!r2.includes('대표 모임으로 설정'));});
 await ok(()=>{const pen=nodes.find(n=>n.attributes?.['aria-label']==='모임 정보 수정');pen.onclick();assert.equal(state.edit.id,'c1');const r3=all(cl2.renderClubs(data,{hiking:{label:'등산',icon:'mountain'}},state,()=>{},null,null,null,null,null,null)).map(n=>n._text||'').join('|');assert.ok(r3.includes('모임 정보 수정'));assert.ok(r3.includes('변경사항 저장'));assert.ok(r3.includes('9/40'));});
}
console.log('11-22-2 detail tests ok');
// ---------- 11-22-3 일정 tab: month list, chips, links, calendar filter ----------
{
 const cl3=await import('../moily-clubs.mjs?v=11-35-1');
 const sch=[{id:'a',clubId:'c1',title:'월초',startDate:'2026-12-01',status:'planned'},{id:'b',clubId:'c1',title:'걸친',startDate:'2026-11-30',endDate:'2026-12-02',status:'completed'},{id:'c',clubId:'c1',title:'다음달',startDate:'2027-01-01',status:'planned'},{id:'d',clubId:'c2',title:'다른모임',startDate:'2026-12-03',status:'planned'},{id:'e',clubId:'c1',title:'지운',startDate:'2026-12-04',status:'planned',deletedAt:1}];
 await ok(()=>{assert.deepEqual(cl3.clubMonthSchedules(sch,'c1','2026-12').map(s=>s.id),['b','a']);});
 const all=x=>{const r=[];(function w(n){r.push(n);for(const c of n.children||[])w(c);})(x);return r;};
 const data={clubs:[{id:'c1',name:'오르내림',category:'hiking',color:'#2F6B4F',status:'active',version:1}],schedules:sch,activities:[],certifications:[],goals:[],activityTypes:[]};
 let redraws=0;const state={selectedId:'c1',detailTab:'schedules',schedMonth:'2026-12'};const draw=()=>all(cl3.renderClubs(data,{},state,()=>{redraws++;},null,null,null,null,null,null));
 let nodes=draw();
 await ok(()=>{assert.deepEqual(nodes.filter(n=>n.className==='clubs-chip').map(n=>n._text),['전체','예정 1','완료 1']);assert.ok(nodes.some(n=>n.className==='clubs-month-label'&&n._text==='2026년 12월'));});
 await ok(()=>{const rows=nodes.filter(n=>/clubs-sched-row/.test(n.className||''));assert.equal(rows.length,2);assert.equal(rows[0].dataset.detail,'b');assert.equal(rows[0].dataset.from,'club:c1');assert.equal(rows[0].href,'#calendar');});
 await ok(()=>{const cal=nodes.find(n=>n.dataset?.intent==='calendar-club');assert.equal(cal.dataset.club,'c1');const add=nodes.find(n=>n.dataset?.intent==='schedule');assert.equal(add.dataset.club,'c1');});
 await ok(()=>{nodes.filter(n=>n.className==='clubs-chip')[2].onclick();assert.equal(state.schedFilter,'completed');nodes=draw();assert.equal(nodes.filter(n=>/clubs-sched-row/.test(n.className||'')).length,1);});
 await ok(()=>{nodes.find(n=>n.attributes?.['aria-label']==='다음 달').onclick();assert.equal(state.schedMonth,'2027-01');nodes.length=0;nodes.push(...draw());nodes.find(n=>n.attributes?.['aria-label']==='이전 달').onclick();nodes.find(n=>n.attributes?.['aria-label']==='이전 달');assert.equal(state.schedMonth,'2026-12');});
 await ok(()=>{assert.ok(sh.includes("if(intent==='calendar-club'&&next==='calendar'&&clubIntent)"));assert.ok(sh.includes("clubState.detailTab=clubState.returnTab||'home';"));assert.ok(sh.includes("a[data-intent],a[data-detail]"));assert.ok(sh.includes("startsWith('club:')?'‹ 모임'"));assert.ok(css.includes('/* 11-22-3 모임 일정 tab'));});
}
console.log('11-22-3 schedule tab tests ok');
// ---------- 11-22-4 활동기록 · 목표 tabs ----------
{
 const cl4=await import('../moily-clubs.mjs?v=11-35-1');
 const acts=[{id:'a1',clubId:'c1',activityTypeId:'t1',actualDistance:5,customValues:{completedDate:'2026-10-01'}},{id:'a2',clubId:'c1',activityTypeId:'t2',customValues:{completedDate:'2026-11-01'}},{id:'a3',clubId:'c2',customValues:{completedDate:'2026-11-02'}},{id:'a4',clubId:'c1',deletedAt:1,customValues:{completedDate:'2026-11-03'}}];
 await ok(()=>{assert.deepEqual(cl4.clubActivityRows(acts,'c1').map(a=>a.id),['a2','a1']);assert.deepEqual(cl4.clubActivityRows(acts,'c1',{sort:'old'}).map(a=>a.id),['a1','a2']);assert.deepEqual(cl4.clubActivityRows(acts,'c1',{type:'t1'}).map(a=>a.id),['a1']);});
 const all=x=>{const r=[];(function w(n){r.push(n);for(const c of n.children||[])w(c);})(x);return r;};
 const data={clubs:[{id:'c1',name:'오르내림',category:'hiking',color:'#2F6B4F',status:'active',version:1}],schedules:[],activities:acts,certifications:[{id:'x',clubId:'c1',activityId:'a1',catalogId:'100',targetId:'m1',status:'valid'}],goals:[{id:'g1',clubId:'c1',title:'월간 산행',metricType:'count',period:'all',targetValue:10},{id:'g2',clubId:'c2',title:'다른',metricType:'count',period:'all',targetValue:1}],activityTypes:[{id:'t1',clubId:'c1',name:'등산'},{id:'t2',clubId:'c1',name:'트레킹'}],challenges:[]};
 const state={selectedId:'c1',detailTab:'activities'};let nodes=all(cl4.renderClubs(data,{},state,()=>{},null,null,null,null,null,null));
 await ok(()=>{const cards=nodes.filter(n=>/clubs-act-card/.test(n.className||''));assert.deepEqual(cards.map(n=>n.dataset.activity),['a2','a1']);assert.ok(nodes.some(n=>n._text==='인증'));assert.ok(nodes.some(n=>n._text==='5km'));const add=nodes.find(n=>n.dataset?.intent==='activity');assert.equal(add.dataset.club,'c1');assert.ok(nodes.some(n=>n._text==='기록 2개'));});
 state.detailTab='goals';nodes=all(cl4.renderClubs(data,{},state,()=>{},null,null,null,null,null,null));
 await ok(()=>{const text=nodes.map(n=>n._text||'').join('|');assert.ok(text.includes('목표 1개'));assert.ok(text.includes('월간 산행'));assert.ok(!text.includes('다른'));const add=nodes.find(n=>n.dataset?.intent==='goal');assert.equal(add.dataset.club,'c1');});
 const goalsSrc=readFileSync('moily-goals.mjs','utf8');
 await ok(()=>{assert.ok(sh.includes("activityState.createPreset=clubIntent?{clubId:clubIntent}:null;"));assert.ok(sh.includes("activityState.goalPresetClub=clubIntent||'';"));assert.ok(sh.includes("if(a.dataset.activity)pendingActivity=a.dataset.activity;"));assert.ok(goalsSrc.includes("edit?.clubId||state.goalPresetClub||state.clubFilter||''"));assert.ok(css.includes('/* 11-22-4 모임 활동기록 · 목표 tabs */'));});
}
console.log('11-22-4 activity and goal tab tests ok');
// ---------- 11-23-1 goal rows: kind icon and color, 진행률 with percent ----------
{
 const g=await import('../moily-goals.mjs?v=11-29-8');
 await ok(()=>{assert.equal(g.goalKind({metricType:'count'}),'count');assert.equal(g.goalKind({metricType:'cert-island'}),'cert');assert.equal(g.goalKind({metricType:'duration'}),'duration');});
 const data={activities:[{id:'a',clubId:'c1',customValues:{completedDate:'2026-01-01'}}],certifications:[],goals:[],preferences:{}};
 const all=x=>{const r=[];(function w(n){r.push(n);for(const c of n.children||[])w(c);})(x);return r;};
 await ok(()=>{const row=g.goalRow({id:'x',title:'산행 4회',metricType:'count',period:'all',targetValue:4},data,{href:'#activity'});assert.equal(row.href,'#activity');assert.equal(row.dataset.intent,'goals');const nodes=all(row);assert.equal(nodes.find(n=>n.className==='goal-row-icon').dataset.kind,'count');const text=nodes.map(n=>n._text||'').join('|');assert.ok(text.includes('/ 4회 (25%)'),text);});
 await ok(()=>{const icons=readFileSync('moily-icons.mjs','utf8');assert.ok(icons.includes(" flag:'"));assert.ok(icons.includes(" clock:'"));assert.ok(css.includes('/* 11-23-1 goal rows'));});
}
console.log('11-23-1 goal row tests ok');
// ---------- 11-23-2 활동기록 작성 ----------
{
 const act=await import('../moily-activity.mjs?v=11-33-1');
 const all=x=>{const r=[];(function w(n){r.push(n);for(const c of n.children||[])w(c);})(x);return r;};
 const data={clubs:[{id:'c1',name:'오르내림',category:'hiking',status:'active'},{id:'c2',name:'러닝',category:'running',status:'active'}],activityTypes:[{id:'t1',clubId:'c1',name:'산행',sortOrder:1},{id:'t2',clubId:'c1',name:'백패킹',sortOrder:2},{id:'t3',clubId:'c2',name:'러닝'}],activities:[],schedules:[],certifications:[],goals:[],challenges:[]};
 const state={creating:true,createPreset:{clubId:'c1'}};let nodes=all(act.renderActivity(data,state,()=>{},{}));
 const text=()=>nodes.map(n=>n._text||'').join('|');
 await ok(()=>{assert.ok(text().includes('활동기록 작성'));assert.ok(nodes.some(n=>n.className==='activity-form-back'));assert.ok(text().includes('활동 제목 (선택)'));assert.ok(text().includes('오르내림'));assert.ok(!nodes.some(n=>n.tagName==='SELECT'&&n.name==='clubId'));});
 await ok(()=>{const hidden=nodes.find(n=>n.name==='activityTypeId');assert.equal(hidden.value,'t1');const tiles=nodes.filter(n=>n.className==='clubs-type-tile');assert.deepEqual(tiles.map(n=>n.attributes['aria-checked']),['true','false']);tiles[1].onclick();assert.equal(hidden.value,'t2');});
 await ok(()=>{assert.ok(text().includes('더 입력하기 (거리 · 시간 · 후기 · 경비)'));assert.ok(text().includes('저장하기'));});
 const s2={creating:true};nodes=all(act.renderActivity(data,s2,()=>{},{}));
 await ok(()=>{assert.ok(nodes.some(n=>n.tagName==='SELECT'&&n.name==='clubId'));assert.equal(nodes.find(n=>n.name==='activityTypeId').value,'t1');});
 const syncSrc=readFileSync('sync.mjs','utf8');
 await ok(()=>{assert.ok(syncSrc.includes("customValues:title?{completedDate,title}:{completedDate}"));assert.ok(syncSrc.includes("if(next.customValues.title)cv.title=next.customValues.title;else delete cv.title;"));assert.ok(css.includes('/* 11-23-2 활동기록 작성 */'));});
}
console.log('11-23-2 activity form tests ok');
// ---------- 11-23-3 활동 제목 shown first ----------
{
 const act=await import('../moily-activity.mjs?v=11-33-1'),search=await import('../moily-search.mjs?v=11-29-8'),bm=await import('../moily-bookmarks.mjs?v=11-29-8'),cl=await import('../moily-clubs.mjs?v=11-35-1');
 const all=x=>{const r=[];(function w(n){r.push(n);for(const c of n.children||[])w(c);})(x);return r;};
 const data={clubs:[{id:'c1',name:'오르내림',category:'hiking',status:'active'}],activityTypes:[{id:'t1',clubId:'c1',name:'산행'}],schedules:[{id:'s1',clubId:'c1',title:'치악산 일정',startDate:'2026-10-24',status:'completed'}],
  activities:[{id:'a1',clubId:'c1',activityTypeId:'t1',scheduleId:'s1',customValues:{completedDate:'2026-10-24',title:'치악산 비로봉'}},{id:'a2',clubId:'c1',activityTypeId:'t1',customValues:{completedDate:'2026-10-01'}}],certifications:[],goals:[],challenges:[],bookmarks:[{kind:'activity',targetId:'a1',createdAt:1}]};
 const text=n=>all(n).map(x=>x._text||'').join('|');
 await ok(()=>{const t1=text(act.renderActivity(data,{},()=>{},{}));assert.ok(t1.includes('치악산 비로봉'));assert.ok(!t1.includes('치악산 일정'));assert.ok(t1.includes('오르내림 · 산행'));});
 await ok(()=>{const t2=text(act.renderActivity(data,{detailId:'a1'},()=>{},{}));assert.ok(t2.includes('치악산 비로봉'));assert.ok(t2.includes('오르내림 · 산행'));});
 await ok(()=>{const r=search.moilySearch(data,'비로봉');const item=r.groups.find(g=>g.kind==='activity').items[0];assert.equal(item.title,'치악산 비로봉');});
 await ok(()=>{assert.equal(bm.moilyBookmarkItems(data)[0].title,'치악산 비로봉');});
 await ok(()=>{const t3=text(cl.renderClubs(data,{},{selectedId:'c1',detailTab:'activities'},()=>{},null,null,null,null,null,null));assert.ok(t3.includes('치악산 비로봉'));});
}
console.log('11-23-3 activity title tests ok');
// ---------- 11-23-3b 나의 활동 요약: 모임 · 활동 ----------
{
 const act=await import('../moily-activity.mjs?v=11-33-1');
 const all=x=>{const r=[];(function w(n){r.push(n);for(const c of n.children||[])w(c);})(x);return r;};
 const y=String(new Date().getFullYear());
 const data={clubs:[{id:'c1',name:'오르내림',category:'hiking',status:'active'},{id:'c2',name:'개인 일정',category:'hiking',status:'active'}],activityTypes:[{id:'t1',clubId:'c1',name:'산행'},{id:'t2',clubId:'c2',name:'산행'},{id:'t3',clubId:'c1',name:'백패킹'}],schedules:[],certifications:[],goals:[],challenges:[],
 activities:[{id:'a',clubId:'c1',activityTypeId:'t1',customValues:{completedDate:y+'-01-02'}},{id:'b',clubId:'c1',activityTypeId:'t1',customValues:{completedDate:y+'-01-03'}},{id:'c',clubId:'c2',activityTypeId:'t2',customValues:{completedDate:y+'-01-04'}},{id:'d',clubId:'c1',activityTypeId:'t3',customValues:{completedDate:y+'-01-05'}}]};
 await ok(()=>{const names=all(act.renderActivity(data,{},()=>{},{})).filter(n=>n.className==='activity-summary-name').map(n=>n.getAttribute('aria-label'));assert.deepEqual(names,['오르내림 · 산행','개인 일정 · 산행','오르내림 · 백패킹']);});
}
console.log('11-23-3b summary label tests ok');
// ---------- 11-23-3c year number, calendar empty note ----------
{
 const act=await import('../moily-activity.mjs?v=11-33-1');const all=x=>{const r=[];(function w(n){r.push(n);for(const c of n.children||[])w(c);})(x);return r;};
 const nodes=all(act.renderActivity({clubs:[{id:'c1',name:'오르내림',status:'active'}],activityTypes:[],activities:[],schedules:[],certifications:[],goals:[],challenges:[]},{},()=>{},{}));
 await ok(()=>{const sel=nodes.find(n=>n.className==='activity-period');assert.equal(sel.children[0]._text,String(new Date().getFullYear()));assert.ok(nodes.some(n=>n._text===new Date().getFullYear()+'년 기록이 아직 없어요.'));});
 await ok(()=>{assert.ok(sh.includes("e.classList.add('calendar-empty')"));assert.ok(css.includes('.moily .calendar-empty{align-self:stretch'));assert.ok(!readFileSync('moily-activity.mjs','utf8').includes('\u0000'));});
}
console.log('11-23-3c tests ok');
// ---------- 11-23-3d quick cards ----------
{const act=readFileSync('moily-activity.mjs','utf8'),c3=readFileSync('moily-shell.css','utf8');
await ok(()=>{assert.ok(act.includes("twoLine('activity-quick-name',ty.name,clubNameOf(data,ty.clubId))"));assert.ok(!act.includes("ty.name+' 기록')"));assert.ok(c3.includes('.moily .activity-quick-item>.activity-quick-name{white-space:normal'));});}
await ok(()=>{const c4=readFileSync('moily-shell.css','utf8');assert.ok(c4.includes('.moily .activity-quick-item>.activity-quick-name{font-size:12px}'));});
console.log('11-23-3d tests ok');
// ---------- 11-25-1 activity icons ----------
{const ic=await import('../moily-icons.mjs?v=11-29-6');
await ok(()=>{assert.deepEqual(ic.moilyActivityIconGroups.map(g=>g.label),['운동','야외','모임','취미','창작 · 배움']);assert.deepEqual(ic.moilyLockedIconGroups.map(g=>g.label),[]);assert.equal(ic.moilyActivityIconNames.length,45);assert.equal(new Set(ic.moilyActivityIconNames).size,45);assert.ok(ic.moilyActivityIconNames.includes('more'));for(const g of ic.moilyLockedIconGroups)for(const [n] of g.icons){assert.ok(ic.moilyIconNames.includes(n),n);assert.ok(!ic.moilyActivityIconNames.includes(n),n);}for(const n of ic.moilyActivityIconNames)assert.ok(ic.moilyIconNames.includes(n),n);});
await ok(()=>{const cases={'수영':'swim','필라테스':'yoga','헬스':'gym','스크린골프':'golf','풋살':'soccer','농구':'basketball','배드민턴':'badminton','볼링':'bowling','클라이밍':'climb','보드게임':'game','캠핑':'camp','낚시':'fish','스노보드':'ski','강아지 산책':'dog','먹벙':'food','맛집':'food','카페':'cafe','술자리':'drink','번개 모임':'flash','정기 모임':'meet','정모':'meet','독서':'book','출사':'photo','합주':'music','전시':'show','봉사':'volunteer','스터디':'study','산책':'more','기술 세미나':'study','기타 모임':'more','놀이벙':'game','other':'more','산행':'hike','러닝':'run'};for(const [k,v] of Object.entries(cases))assert.equal(ic.moilyActivityKind(k),v,k);});
await ok(()=>{for(const n of ic.moilyActivityIconNames){assert.equal(ic.moilyActivityIcon(n).dataset.kind,n);}assert.equal(ic.moilyActivityIcon('bell').dataset.kind,'more');});
await ok(()=>{const p=readFileSync('moily-icon-preview.html','utf8');assert.ok(p.replace(/\?v=[\w-]+/g,'?v=@').includes("from './moily-icons.mjs?v=@'"));assert.ok(p.includes('moilyActivityIconGroups'));});}
console.log('11-25-1 tests ok');
// ---------- 11-25-2 shared icon choice ----------
{const ic=await import('../moily-icons.mjs?v=11-29-6');
await ok(()=>{assert.equal(ic.moilyClubIconName({category:'hiking',icon:'mountain'}),'hike');assert.equal(ic.moilyClubIconName({category:'travel',icon:'travel'}),'travel');assert.equal(ic.moilyClubIconName({category:'hiking',icon:'camp'}),'camp');assert.equal(ic.moilyClubIconName({category:'other',icon:'shapes'}),'more');assert.equal(ic.moilyClubIconName({category:'other',icon:'nope'}),'more');assert.equal(ic.moilyClubIconName(null),'more');});
await ok(()=>{const club={category:'hiking',icon:'climb'};assert.equal(ic.moilyTypeIconName({name:'먹벙',icon:'mountain'},club),'food');assert.equal(ic.moilyTypeIconName({name:'먹벙',icon:'cafe'},club),'cafe');assert.equal(ic.moilyTypeIconName({name:'먹벙',icon:'swim'},club),'swim');assert.equal(ic.moilyTypeIconName({name:'정산'},club),'climb');assert.equal(ic.moilyTypeIconName({name:'정산'},{category:'running'}),'run');assert.equal(ic.moilyTypeIconName({name:'맛집',icon:'travel'},{category:'travel'}),'food');assert.equal(ic.moilyTypeIconName(null,null),'more');});
const files=['moily-activity.mjs','moily-clubs.mjs','moily-home.mjs','moily-my.mjs','moily-shell.mjs'].map(f=>readFileSync(f,'utf8'));
await ok(()=>{const [act,cl2,home,my,sh2]=files;assert.ok(!sh2.includes('extraIcons'));assert.ok(sh2.includes('kind:moilyTypeIconName(type(event),clubs.get(event.clubId))'));assert.ok(act.includes('moilyTypeIconName(typeOf(a)'));assert.equal((cl2.match(/moilyClubIconName\(c\)/g)||[]).length,2);/* 11-25-3: the edit banner now reads draft.icon */assert.ok(home.includes('kind=moilyClubIconName(c)'));assert.ok(my.includes('moilyTypeIconName(ty,club)'));/* versions: see the one-version-per-module test (11-25-11) */});
const cv=await import('../moily-calendar-view.mjs?v=11-29-8');
await ok(()=>{assert.equal(cv.calendarEventCard({schedule:{id:'k1',title:'t',startDate:'2026-12-05'},typeName:'먹벙',category:'hiking',kind:'cafe'}).dataset.kind,'cafe');assert.equal(cv.calendarEventCard({schedule:{id:'k2',title:'t',startDate:'2026-12-05'},typeName:'먹벙',category:'hiking'}).dataset.kind,'food');});}
console.log('11-25-2 tests ok');
// ---------- 11-25-2b 모임 · 취미 locked ----------
await ok(()=>{const p=readFileSync('moily-icon-preview.html','utf8');assert.ok(p.includes('moilyLockedIconGroups'));assert.ok(p.includes("' · 잠김'"));});
console.log('11-25-2b tests ok');
// ---------- 11-25-3 club icon picker ----------
{const {renderClubs}=await import('../moily-clubs.mjs?v=11-35-1');const moilyClubTemplates={hiking:{label:'등산',icon:'mountain',color:'#2F6B4F',activities:['산행','먹벙']},travel:{label:'여행',icon:'travel',color:'#3E8E9E',activities:['여행']}};let sent=null;const state={creating:true};let root;const draw=()=>{root=renderClubs({clubs:[]},moilyClubTemplates,state,draw,async d=>{sent=d;});};draw();
const nodes=()=>{const a=[];(function walk(x){a.push(x);for(const c of x.children||x.childNodes||[])walk(c);})(root);return a;};
await ok(async()=>{let toggle=nodes().find(x=>x.className==='clubs-icon-toggle');assert.equal(toggle.textContent,'아이콘 바꾸기');assert.equal(toggle.getAttribute('aria-expanded'),'false');assert.equal(nodes().filter(x=>x.className==='clubs-icon-cell').length,0);
 toggle.onclick();toggle=nodes().find(x=>x.className==='clubs-icon-toggle');assert.equal(toggle.getAttribute('aria-expanded'),'true');const cells=nodes().filter(x=>x.className==='clubs-icon-cell');assert.equal(cells.length,44);
 assert.deepEqual(nodes().filter(x=>x.className==='clubs-icon-group').map(x=>x.textContent),['운동','야외','모임','취미','창작 · 배움']);assert.equal(cells.find(c=>c.getAttribute('aria-checked')==='true').getAttribute('aria-label'),'산행 · 등산');
 cells.find(c=>c.getAttribute('aria-label')==='수영').onclick();assert.equal(state.draft.icon,'swim');assert.equal(nodes().filter(x=>x.className==='clubs-icon-cell').length,0);
 state.draft.name='수영 모임';await nodes().find(x=>x.className==='clubs-create').onsubmit({preventDefault(){}});assert.equal(sent.icon,'swim');assert.equal(sent.category,'hiking');});
await ok(async()=>{state.creating=true;state.draft=null;draw();nodes().filter(x=>x.className==='clubs-type-tile')[1].onclick();state.draft.name='여행';await nodes().find(x=>x.className==='clubs-create').onsubmit({preventDefault(){}});assert.equal(sent.icon,'travel');});
const sy=readFileSync('sync.mjs','utf8');
await ok(()=>{assert.ok(sy.replace(/\?v=[\w-]+/g,'?v=@').includes("import {moilyActivityIconNames} from './moily-icons.mjs?v=@';"));assert.equal((sy.split('!validClubIcon(icon)').length-1),2);assert.ok(sy.includes(':color,icon:template.icon,templateId:category,'));assert.ok(sy.includes('icon:(moilyClubTemplates[club.category]||moilyClubTemplates.other).icon'));});
await ok(()=>{const c2=readFileSync('moily-clubs.mjs','utf8');assert.equal((c2.split('iconPicker(draft,state,redraw,').length-1),3)/* definition + create + edit */;assert.ok(readFileSync('moily-shell.css','utf8').includes('.moily .clubs-icon-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))'));});}
console.log('11-25-3 tests ok');
// ---------- 11-25-3b 세부 활동 유형 inside 모임 정보 수정 ----------
{const {renderClubs}=await import('../moily-clubs.mjs?v=11-35-1');
const data={clubs:[{id:'c1',name:'오르내림',category:'hiking',icon:'mountain',color:'#2F6B4F',status:'active',version:1}],activityTypes:[{id:'t1',clubId:'c1',name:'산행',version:1,sortOrder:0},{id:'t2',clubId:'c1',name:'먹벙',version:1,sortOrder:1}],schedules:[],activities:[],goals:[]};
const state={selectedId:'c1',edit:{id:'c1',name:'오르내림',description:'',color:'#2F6B4F',icon:'mountain',version:1}};const saved=[];
const root=renderClubs(data,{hiking:{label:'등산',icon:'mountain'}},state,()=>{},null,async()=>{},async(...a)=>{saved.push(a);},null,null,null);
const kids=root.children||root.childNodes;const flat=[];(function walk(x){flat.push(x);for(const c of x.children||x.childNodes||[])walk(c);})(root);
await ok(()=>{const form=kids.find(x=>x.className==='clubs-create'),card=kids.find(x=>String(x.className).includes('clubs-types-card')),save=kids.find(x=>String(x.className).includes('clubs-create-submit'));
 assert.ok(form&&card&&save);assert.ok(kids.indexOf(form)<kids.indexOf(card)&&kids.indexOf(card)<kids.indexOf(save));assert.equal(save.getAttribute('form'),form.id);assert.equal(form.id,'clubs-edit-form-c1');
 assert.equal(card.children[0].textContent,'세부 활동 유형');/* 11-25-8 the caption became the kind tiles */assert.equal(flat.find(x=>x.className==='clubs-type-tile'&&x.getAttribute('aria-checked')==='true').textContent.trim().startsWith('등산'),true);assert.equal(state.edit.category,'hiking');
 assert.ok(!flat.some(x=>String(x.textContent||'').includes('활동 유형 관리에서 바꿔요')));assert.deepEqual(flat.filter(x=>x.getAttribute?.('aria-label')==='활동 유형 이름').map(x=>x.value),['산행','먹벙','']);});}
console.log('11-25-3b tests ok');
await ok(()=>assert.ok(readFileSync('moily-shell.css','utf8').includes('.moily .clubs-types-card form{display:flex;flex-direction:row')));
console.log('11-25-3c tests ok');
// ---------- 11-25-3d 세부 활동 유형 삭제 ----------
{const {renderClubs}=await import('../moily-clubs.mjs?v=11-35-1');
const mk=(types,schedules)=>({clubs:[{id:'c1',name:'오르내림',category:'hiking',icon:'mountain',color:'#2F6B4F',status:'active',version:1}],activityTypes:types,schedules,activities:[],goals:[]});
const types=[{id:'t1',clubId:'c1',name:'산행',version:1,sortOrder:0},{id:'t2',clubId:'c1',name:'먹벙',version:1,sortOrder:1}];
const sent=[];const view=(data,state)=>{const r=renderClubs(data,{hiking:{label:'등산',icon:'mountain'}},state,()=>{},null,async()=>{},async(...a)=>{sent.push(a);},null,null,null);const f=[];(function walk(x){f.push(x);for(const c of x.children||x.childNodes||[])walk(c);})(r);return f;};
const st=()=>({selectedId:'c1',edit:{id:'c1',name:'오르내림',description:'',color:'#2F6B4F',icon:'mountain',version:1}});
await ok(async()=>{const f=view(mk(types,[{id:'s1',clubId:'c1',activityTypeId:'t2',startDate:'2026-12-05'},{id:'s2',clubId:'c1',activityTypeId:'t2',startDate:'2026-12-06'},{id:'s3',clubId:'c1',activityTypeId:'t2',deletedAt:{}}]),st());
 const dels=f.filter(x=>String(x.className).includes('clubs-type-delete'));assert.deepEqual(dels.map(x=>x.textContent),['삭제','삭제']);assert.ok(!f.some(x=>x.textContent==='숨기기'));
 const card=f.find(x=>String(x.className).includes('clubs-types-card'));const msg=card.children[1];assert.equal(msg.getAttribute('role'),'status');
 await dels[1].onclick();assert.equal(msg.textContent,"'먹벙' 유형으로 등록된 일정이 2개 있어요. 그 일정의 활동 유형을 먼저 바꾼 뒤 삭제해 주세요.");assert.equal(sent.length,0);});
await ok(async()=>{const f=view(mk([types[0]],[]),st());const del=f.find(x=>String(x.className).includes('clubs-type-delete'));await del.onclick();const card=f.find(x=>String(x.className).includes('clubs-types-card'));assert.equal(card.children[1].textContent,'활동 유형은 하나 이상 있어야 해요.');assert.equal(sent.length,0);});
await ok(()=>{const r=renderClubs(mk(types,[]),{hiking:{label:'등산',icon:'mountain'}},{selectedId:'c1',settingsOpen:true,manageTypes:true},()=>{},null,async()=>{},async()=>{},null,null,null);const f=[];(function walk(x){f.push(x);for(const c of x.children||x.childNodes||[])walk(c);})(r);/* 11-25-8 활동 유형 관리 also has 삭제 (user request) */assert.ok(!f.some(x=>x.textContent==='숨기기'));assert.equal(f.filter(x=>String(x.className).includes('clubs-type-delete')).length,2);});
const sy=readFileSync('sync.mjs','utf8');
await ok(()=>{assert.ok(sy.includes("if(draft?.deleted===true)return deleteMoilyActivityType(uid,clubId,draft);"));assert.ok(sy.includes("where('activityTypeId','==',id),where('deletedAt','==',null),limit(1)"));assert.ok(sy.includes("throw new Error('Activity type in use')"));assert.ok(sy.includes('tx.update(ref,{deletedAt:serverTimestamp(),version:old.version+1,updatedAt:serverTimestamp()})'));});}
console.log('11-25-3d tests ok');
// ---------- 11-25-3e ----------
await ok(()=>{const h=readFileSync('moily-home.mjs','utf8'),c5=readFileSync('moily-shell.css','utf8');assert.ok(!h.includes('function activityRow'));assert.ok(!h.includes('activityRow('));assert.ok(!c5.includes('.home-activities{'));assert.ok(c5.includes('.moily .clubs-detail-banner>.moily-button{border:0;box-shadow:none;text-decoration:none}'));});
console.log('11-25-3e tests ok');
// ---------- 11-25-4 활동 유형 아이콘 · 색 ----------
{const {renderClubs}=await import('../moily-clubs.mjs?v=11-35-1');
const data={clubs:[{id:'c1',name:'오르내림',category:'hiking',icon:'mountain',color:'#2F6B4F',status:'active',version:1}],activityTypes:[{id:'t1',clubId:'c1',name:'산행',icon:'mountain',color:'#2F6B4F',version:1,sortOrder:0},{id:'t2',clubId:'c1',name:'먹벙',icon:'mountain',color:'#F4D36A',version:2,sortOrder:1}],schedules:[],activities:[],goals:[]};
const state={selectedId:'c1',edit:{id:'c1',name:'오르내림',description:'',color:'#2F6B4F',icon:'mountain',version:1}};const sent=[];
const view=()=>{const r=renderClubs(data,{hiking:{label:'등산',icon:'mountain'}},state,()=>{},null,async()=>{},async(...a)=>{sent.push(a);},null,null,null);const f=[];(function walk(x){f.push(x);for(const c of x.children||x.childNodes||[])walk(c);})(r);return f;};
await ok(async()=>{let f=view();const looks=f.filter(x=>x.className==='clubs-type-look');assert.equal(looks.length,2);assert.equal(looks[1].getAttribute('aria-label'),'먹벙 아이콘 · 색 바꾸기');assert.equal(looks[1].getAttribute('aria-expanded'),'false');
 const form=f.filter(x=>x.tagName==='FORM'||x.className==='moily-stack').find(x=>(x.children||[]).includes(looks[1]));assert.equal(form.children[0],looks[1]);
 assert.equal(f.filter(x=>x.className==='clubs-icon-cell').length,0);looks[1].onclick();assert.equal(state.typeLookOpen,'t2');
 f=view();const box=f.find(x=>x.className==='clubs-type-lookbox');assert.ok(box);const cells=f.filter(x=>x.className==='clubs-icon-cell');assert.equal(cells.length,44);assert.equal(cells.find(x=>x.getAttribute('aria-checked')==='true').getAttribute('aria-label'),'맛집 · 먹벙');
 const inBox=[];(function walk(x){inBox.push(x);for(const c of x.children||[])walk(c);})(box);const sw=inBox.filter(x=>x.className==='clubs-swatch');assert.equal(sw.length,6);
 await cells.find(x=>x.getAttribute('aria-label')==='캠핑').onclick();assert.equal(sent.at(-1)[0],'c1');assert.equal(sent.at(-1)[1].icon,'camp');assert.equal(sent.at(-1)[1].name,'먹벙');assert.equal(sent.at(-1)[1].version,2);
 await sw[3].onclick();assert.equal(sent.at(-1)[1].color,'#EFA49B');assert.equal(sent.length,2);});
const sy=readFileSync('sync.mjs','utf8');
await ok(()=>{assert.ok(sy.includes("if(icon!==old.icon&&!moilyActivityIconNames.includes(icon))throw new Error('Invalid activity type');"));assert.ok(sy.includes('tx.update(ref,{name,isHidden:draft.isHidden,icon:icon??null,color:color??null,version:old.version+1,updatedAt:serverTimestamp()});'));});}
console.log('11-25-4 tests ok');
// ---------- 11-25-5b ----------
await ok(()=>{const c6=readFileSync('moily-shell.css','utf8');assert.ok(c6.includes('.moily .moily-home .home-club-add .home-club-body{justify-items:center;text-align:center}'));assert.ok(readFileSync('moily-shell.html','utf8').replace(/\?v=[\w-]+/g,'?v=@').includes('moily-shell.css?v=@'));});
console.log('11-25-5b tests ok');
// ---------- 11-25-6 ----------
await ok(()=>{const s6=readFileSync('moily-shell.mjs','utf8'),a6=readFileSync('moily-activity.mjs','utf8'),c7=readFileSync('moily-shell.css','utf8');assert.ok(s6.includes('actions.append(restore,forever);'));assert.ok(s6.includes('card.append(actions,notice);'));assert.ok(a6.includes('actions.append(...[restore,forever].filter(Boolean));'));assert.ok(a6.includes('card.append(actions,msg);'));assert.ok(c7.includes('.moily .trash-actions{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;align-self:stretch;width:100%}'));assert.ok(s6.replace(/\?v=[\w-]+/g,'?v=@').includes('moily-activity.mjs?v=@'));});
console.log('11-25-6 tests ok');
// ---------- 11-25-7 ----------
await ok(()=>{const c8=readFileSync('moily-clubs.mjs','utf8');assert.ok(c8.includes("trashed:'삭제한 모임'}[filter]"));assert.ok(c8.includes("'삭제한 모임이 없어요.'"));assert.ok(c8.includes("go.href='#my/trash'"));assert.ok(!c8.includes("'휴지통이 비어 있어요.'"));});
console.log('11-25-7 tests ok');
// ---------- 11-25-8 직접 입력 · 수정에서 활동 유형 · 설정 두 칸 · 전체 보기 ----------
{const {renderClubs}=await import('../moily-clubs.mjs?v=11-35-1');
 const tpl={hiking:{label:'등산',icon:'mountain',activities:['산행']},running:{label:'러닝',icon:'footprints',activities:['러닝']},other:{label:'기타',icon:'shapes',activities:['정기 모임']}};
 const walk=r=>{const f=[];(function w(x){f.push(x);for(const c of x.children||x.childNodes||[])w(c);})(r);return f;};
 // create with a typed kind
 await ok(async()=>{let sent=null;const state={creating:true};const draw=()=>walk(renderClubs({clubs:[]},tpl,state,()=>{},async d=>{sent=d;}));
  let f=draw();const tiles=f.filter(x=>x.className==='clubs-type-tile');assert.equal(tiles.length,4);const input=f.find(x=>String(x.className).includes('clubs-kind-input'));assert.equal(input.hidden,true);
  tiles[3].onclick();assert.equal(state.draft.category,'__custom');assert.equal(input.hidden,false);assert.equal(state.draft.icon,'shapes');
  state.draft.name='책 모임';const form=()=>f.find(x=>x.className==='clubs-create');
  await form().onsubmit({preventDefault(){}});assert.equal(sent,null);
  state.draft.customKind=' 독서 ';f=draw();await form().onsubmit({preventDefault(){}});assert.equal(sent.category,'독서');assert.deepEqual(sent.activities,['독서']);assert.equal(sent.icon,'shapes');});
 // tile switch: template icon follows, a picked icon stays
 await ok(()=>{const state={creating:true};const f=walk(renderClubs({clubs:[]},tpl,state,()=>{},async()=>{}));const tiles=f.filter(x=>x.className==='clubs-type-tile');
  tiles[1].onclick();assert.equal(state.draft.icon,'footprints');state.draft.icon='swim';tiles[0].onclick();assert.equal(state.draft.icon,'swim');});
 // edit: kind tiles, a typed kind comes back into 직접 입력, category is sent
 const club={id:'c1',name:'책 모임',category:'독서',icon:'shapes',color:'#2F6B4F',status:'active',version:3};
 await ok(async()=>{const state={selectedId:'c1',edit:{id:'c1',name:'책 모임',description:'',color:'#2F6B4F',icon:'shapes',version:3}};let upd=null;
  const f=walk(renderClubs({clubs:[club],activityTypes:[],schedules:[]},tpl,state,()=>{},null,async(id,ch)=>{upd=ch;}));
  assert.equal(state.edit.category,'__custom');assert.equal(state.edit.customKind,'독서');assert.equal(f.find(x=>String(x.className).includes('clubs-kind-input')).value,'독서');
  f.filter(x=>x.className==='clubs-type-tile')[1].onclick();await f.find(x=>x.className==='clubs-create').onsubmit({preventDefault(){}});
  assert.equal(upd.category,'running');assert.equal(upd.icon,'footprints');assert.ok(!('customKind' in upd));});
 // labels show the typed kind
 await ok(()=>{const f=walk(renderClubs({clubs:[club],activityTypes:[],schedules:[],activities:[],goals:[]},tpl,{selectedId:'c1'},()=>{},null,async()=>{},async()=>{},null,null,null));assert.ok(f.some(x=>x.textContent==='독서'));});
}
await ok(()=>{const sy=readFileSync('sync.mjs','utf8'),sh=readFileSync('moily-shell.mjs','utf8'),hm=readFileSync('moily-home.mjs','utf8'),cs=readFileSync('moily-shell.css','utf8');
 assert.ok(sy.includes("function customClubKind(k){return typeof k==='string'&&k.trim()===k&&k.length>=1&&k.length<=20&&!Object.hasOwn(moilyClubTemplates,k)&&k!=='__custom';}"));
 assert.ok(sy.includes("...(category===undefined?{}:{category})"));
 assert.ok(hm.includes("sectionHead('나의 모임','#clubs','','clubs-all','clubs')"));assert.ok(sh.includes("if(intent==='clubs-all'&&next==='clubs'){Object.assign(clubState,{filter:'all'"));
 assert.ok(cs.includes('.moily .clubs-settings{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}'));});
console.log('11-25-8 tests ok');
// ---------- 11-25-9 추가 후보 14 (locked until the user checks them) ----------
await ok(async()=>{const ic=await import('../moily-icons.mjs?v=11-29-6');const nw=['pingpong','baseball','volleyball','billiards','dance','martial','surf','drive','cook','draw','craft','plant','language','invest'];
 /* 11-25-11 placed and unlocked */for(const n of nw){assert.ok(ic.moilyIconNames.includes(n),n);assert.ok(ic.moilyActivityIconNames.includes(n),n);}
 assert.equal(ic.moilyActivityIconNames.length,45);assert.equal(ic.moilyActivityKind('탁구'),'pingpong');});
console.log('11-25-9 tests ok');
// ---------- 11-25-10 삭제한 모임 wording + in-app name check ----------
await ok(async()=>{const cl=readFileSync('moily-clubs.mjs','utf8'),ask=readFileSync('moily-ask.mjs','utf8');
 assert.ok(!cl.includes('window.prompt'));assert.ok(!cl.includes('window.alert'));assert.ok(!cl.includes("'휴지통에서 복원'"));assert.ok(!cl.includes("tag('휴지통')"));assert.ok(cl.includes("tag('삭제됨')"));
 assert.ok(cl.includes("{ok:'삭제하기',danger:true,match:c.name,matchLabel:'모임 이름 입력'}"));assert.ok(ask.includes('yes.disabled=field.value!==String(match);'));
 const {moilyAsk}=await import('../moily-ask.mjs?v=test-1125-10');const old=globalThis.prompt;
 globalThis.prompt=()=>'오르내림';assert.equal(await moilyAsk('x',{match:'오르내림'}),true);globalThis.prompt=()=>'오르';assert.equal(await moilyAsk('x',{match:'오르내림'}),false);globalThis.prompt=()=>null;assert.equal(await moilyAsk('x',{match:'오르내림'}),false);globalThis.prompt=old;});
console.log('11-25-10 tests ok');
// ---------- 11-25-11 ----------
/* one version per module everywhere (a stale ?v= keeps an old copy in the browser cache) — replaces pinned version numbers in the tests */
await ok(()=>{const seen={};for(const f of readdirSync('.').filter(f=>/\.(mjs|html)$/.test(f))){for(const m of readFileSync(f,'utf8').matchAll(/([\w-]+\.(?:mjs|css))\?v=([\w-]+)/g)){(seen[m[1]]??=new Set()).add(m[2]);}}
 for(const [k,v] of Object.entries(seen))assert.equal(v.size,1,k+' '+[...v].join(','));});
await ok(async()=>{const ic=await import('../moily-icons.mjs?v=11-29-6');
 assert.deepEqual(ic.moilyActivityIconGroups.map(g=>g.label),['운동','야외','모임','취미','창작 · 배움']);assert.deepEqual(ic.moilyLockedIconGroups,[]);assert.equal(ic.moilyActivityIconNames.length,45);
 const cases={'탁구':'pingpong','사회인 야구':'baseball','배구':'volleyball','포켓볼':'billiards','스윙댄스':'dance','주짓수':'martial','서핑':'surf','패들보드':'surf','스쿠버 다이빙':'surf','수영':'swim','오토바이 투어':'drive','모터사이클':'drive','캠핑카':'drive','바이크':'drive','자전거 라이딩':'bike','캠핑':'camp','베이킹':'cook','텃밭':'plant','수채화':'draw','미술관 전시':'show','뜨개':'craft','영어 스터디':'language','주식 스터디':'invest','스터디':'study','보드게임':'game','스노보드':'ski'};
 for(const [k,v] of Object.entries(cases))assert.equal(ic.moilyActivityKind(k),v,k);
 assert.equal(ic.moilyClubKindLabel({category:'hiking'},{hiking:{label:'등산'}}),'등산');assert.equal(ic.moilyClubKindLabel({category:'독서'},{hiking:{label:'등산'}}),'독서');assert.equal(ic.moilyClubKindLabel({},{}),'기타');assert.equal(ic.moilyClubKindLabel({category:'__custom'},{}),'기타');});
{const {renderClubs}=await import('../moily-clubs.mjs?v=11-35-1');
 const tpl={hiking:{label:'등산',icon:'mountain',activities:['산행','먹벙']},running:{label:'러닝',icon:'footprints',activities:['러닝','훈련']},other:{label:'기타',icon:'shapes',activities:['정기 모임']}};
 const club={id:'c1',name:'오르내림',category:'hiking',icon:'mountain',color:'#2F6B4F',status:'active',version:1};const data={clubs:[club],activityTypes:[{id:'t1',clubId:'c1',name:'산행',version:1},{id:'t2',clubId:'c1',name:'러닝',version:1}],schedules:[]};
 const walk=r=>{const f=[];(function w(x){f.push(x);for(const c of x.children||x.childNodes||[])w(c);})(r);return f;};
 await ok(async()=>{const state={selectedId:'c1',edit:{id:'c1',name:'오르내림',description:'',color:'#2F6B4F',icon:'mountain',version:1}};const saved=[];let n=0;const draw=()=>walk(renderClubs(data,tpl,state,()=>{n++;},null,async()=>{},async(...a)=>{saved.push(a);}));
  let f=draw();const note=f.find(x=>x.className==='clubs-kind-note');assert.equal(note.hidden,true);
  f.filter(x=>x.className==='clubs-type-tile')[1].onclick();assert.equal(note.hidden,false);const add=walk(note).find(x=>String(x.className).includes('clubs-kind-add'));assert.equal(add.textContent,'러닝 기본 유형 더하기 (훈련)');
  await add.onclick();assert.deepEqual(saved.map(a=>[a[0],a[1].name,a[1].isHidden]),[['c1','훈련',false]]);
  f.filter(x=>x.className==='clubs-type-tile')[0].onclick();assert.equal(note.hidden,true);});}
await ok(()=>{const cs=readFileSync('moily-shell.css','utf8');assert.ok(!cs.includes('--moily-bg'));});
console.log('11-25-11 tests ok');
// ---------- 11-25-12 ----------
await ok(()=>{const s=readFileSync('moily-shell.mjs','utf8'),c=readFileSync('moily-shell.css','utf8');assert.ok(s.includes("const head=calEl('div','moily-panel schedule-trash-head');"));assert.ok(s.includes("empty.classList.add('trash-purge');head.append(empty);}"));assert.ok(c.includes('.moily .schedule-trash-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}'));});
console.log('11-25-12 tests ok');
// ---------- 11-25-13 ----------
await ok(()=>{const p=readFileSync('moily-pwa.mjs','utf8');assert.ok(p.includes('width:max-content;'));assert.ok(p.includes('white-space:nowrap;'));assert.ok(p.includes("close.style.cssText='flex:none;display:inline-flex;align-items:center;justify-content:center;"));});
console.log('11-25-13 tests ok');
// ---------- 11-25-14 ----------
await ok(()=>{const s=readFileSync('moily-shell.mjs','utf8');assert.ok(s.includes("if(!rows.length)head.append(calEl('p','schedule-trash-empty','휴지통이 비어 있어요.'));"));assert.ok(!s.includes("root.append(calEl('p','moily-panel','휴지통이 비어 있어요.'))"));});
console.log('11-25-14 tests ok');
// ---------- 11-25-15 ----------
await ok(()=>{const c=readFileSync('moily-shell.css','utf8'),p=readFileSync('moily-icon-preview.html','utf8');assert.ok(c.includes('.moily[data-theme="dark"] .moily-ask::backdrop{background:rgba(0,0,0,.65)}'));assert.ok(p.includes("const total=moilyActivityIconNames.length;"));assert.ok(!p.includes('11-25-1 · 모임'));});
console.log('11-25-15 tests ok');
// ---------- 11-26-1 거리 칸 ----------
await ok(async()=>{const s=readFileSync('moily-clubs.mjs','utf8');assert.ok(s.includes("const showDistance=s.distance>0||DISTANCE_KINDS.has(kind)||DISTANCE_KINDS.has(moilyActivityKind(c.category));"));
 const m=await import('../moily-clubs.mjs?v=11-35-1');for(const k of ['hike','run','bike','swim'])assert.ok(m.DISTANCE_KINDS.has(k));for(const k of ['book','tennis','more','board'])assert.ok(!m.DISTANCE_KINDS.has(k));
 assert.ok(readFileSync('moily-shell.css','utf8').includes('.moily .clubs-stats.clubs-stats--two{grid-template-columns:repeat(2,minmax(0,1fr))}'));});
console.log('11-26-1 tests ok');
// ---------- 11-26-2 종류 필터 ----------
await ok(async()=>{const cl=readFileSync('moily-clubs.mjs','utf8'),ac=readFileSync('moily-activity.mjs','utf8');
 assert.ok(cl.includes("if(filter!=='trashed'&&kinds.length>=2){"));assert.ok(cl.includes("const clubs=state.kindFilter?base.filter(c=>moilyClubKindLabel(c,templates)===state.kindFilter):base;"));
 assert.ok(ac.includes("(!scope||scope.has(a.clubId))"));assert.ok(readFileSync('moily-shell.mjs','utf8').includes('{templates:homeTemplates,bookmark:'));
 const m=await import('../moily-activity.mjs?v=11-33-1');const data={clubs:[{id:'a',status:'active',category:'hiking'},{id:'b',status:'active',category:'독서'},{id:'c',status:'active',category:'독서'},{id:'d',status:'archived',category:'독서'}]};const tp={hiking:{label:'등산'}};
 assert.equal(m.activityScope(data,{},tp),null);assert.deepEqual([...m.activityScope(data,{kindFilter:'독서'},tp)],['b','c']);assert.deepEqual([...m.activityScope(data,{kindFilter:'등산'},tp)],['a']);assert.deepEqual([...m.activityScope(data,{clubFilter:'b',kindFilter:'등산'},tp)],['b']);
 const ov=m.certificationOverview({certifications:[],challenges:[]},{clubIds:new Set(['a'])});assert.ok(Array.isArray(ov));});
console.log('11-26-2 tests ok');
// ---------- 11-26-4 ----------
await ok(()=>{assert.ok(readFileSync('moily-shell.css','utf8').includes('.moily .clubs-kind-chip[aria-pressed="true"]{background:var(--moily-action,#2F6B4F);border-color:var(--moily-action,#2F6B4F);color:var(--moily-on-action,#fff)}'));});
console.log('11-26-4 tests ok');
// ---------- 11-27-1 개발용 표시 정리 ----------
await ok(async()=>{const env=await import('../moily-env.mjs?v=test-1127-1');assert.ok(env.moilyIsDev('u-el.github.io'));assert.ok(env.moilyIsDev('localhost'));assert.ok(env.moilyIsDev('app.localhost'));assert.ok(!env.moilyIsDev('moily.web.app'));assert.ok(!env.moilyIsDev(''));
 for(const f of ['moily-shell.mjs','moily-my.mjs','moily-login.mjs']){const s=readFileSync(f,'utf8');assert.ok(!s.includes('개발 버전'),f);assert.ok(!s.includes('이후 개발 단계'),f);assert.ok(!s.includes('개발용 보안 규칙'),f);assert.ok(!s.includes('기존 개발용 캘린더'),f);}
 assert.ok(readFileSync('moily-shell.mjs','utf8').includes("b.className='shell-dev-badge';b.textContent='개발';"));});
console.log('11-27-1 tests ok');
// ---------- 11-27-2 약관 · 개인정보 처리방침 ----------
await ok(()=>{const lg=readFileSync('moily-login.html','utf8'),tm=readFileSync('moily-terms.html','utf8'),pv=readFileSync('moily-privacy.html','utf8');
 assert.ok(!lg.includes('개발용'));assert.ok(lg.includes('href="moily-terms.html"'));assert.ok(lg.includes('href="moily-privacy.html"'));
 for(const s of [tm,pv]){assert.ok(s.includes('mailto:uel.shyoo@gmail.com'));assert.ok(s.includes('버전 v1'));assert.ok(s.includes('moily-doc.css?v='));}
 assert.ok(pv.includes('Google LLC 또는 해당 계약 주체'));assert.ok(pv.includes('회원 탈퇴 시까지'));});
console.log('11-27-2 tests ok');
// ---------- 11-27-2c 운영자 이름 ----------
await ok(()=>{const tm=readFileSync('moily-terms.html','utf8'),pv=readFileSync('moily-privacy.html','utf8');assert.ok(!tm.includes('[실제 운영 주체 명칭]'));assert.ok(tm.includes('<li>운영자: 유서현</li>'));assert.ok(pv.includes('<li>개인정보 보호책임자: 유서현</li>'));});
console.log('11-27-2c tests ok');
// ---------- 11-27-3 개발/운영 설정 ----------
await ok(async()=>{const env=await import('../moily-env.mjs?v=test-1127-3');assert.equal(env.moilyFirebaseConfig('u-el.github.io').projectId,'moily-dev-be0d4');assert.equal(env.moilyFirebaseConfig('localhost').projectId,'moily-dev-be0d4');
 if(env.MOILY_FIREBASE.prod)assert.notEqual(env.moilyFirebaseConfig('moily.web.app').projectId,'moily-dev-be0d4');else assert.throws(()=>env.moilyFirebaseConfig('moily.web.app'),/production Firebase settings/);
 const s=readFileSync('sync.mjs','utf8');assert.ok(s.includes('const app = initializeApp(moilyFirebaseConfig());'));assert.ok(!s.includes('AIzaSy'));});
console.log('11-27-3 tests ok');
// ---------- 11-27-3b 운영 설정 ----------
await ok(async()=>{const env=await import('../moily-env.mjs?v=test-1127-3b');assert.equal(env.moilyFirebaseConfig('moily-bb130.web.app').projectId,'moily-bb130');assert.equal(env.moilyFirebaseConfig('u-el.github.io').projectId,'moily-dev-be0d4');});
console.log('11-27-3b tests ok');

// 11-27-5 consent version v1 everywhere, older agreements can be replaced
await ok(async()=>{const read=f=>readFileSync(f,'utf8');
 for(const f of ['sync.mjs','moily-login.mjs','firestore.rules'])assert.ok(!read(f).includes("'test-1'"),f+' still has test-1');
 const s=read('sync.mjs');assert.match(s,/MOILY_CONSENT_VERSION='v1'/);assert.match(s,/snap\.exists\(\)&&moilyConsentCurrent\(snap\.data\(\)\)/);
 assert.match(read('moily-login.mjs'),/api\.moilyConsentCurrent\(consent\)/);
 const r=read('firestore.rules');assert.match(r,/d\.termsVersion == 'v1' && d\.privacyVersion == 'v1'/);assert.match(r,/resource\.data\.termsVersion != 'v1' \|\| resource\.data\.privacyVersion != 'v1'\) && validConsent\(\)/);
});
console.log('11-27-5 tests ok');
// 11-27-5b privacy blanks filled
await ok(()=>{const p=readFileSync('moily-privacy.html','utf8');assert.ok(!p.includes('기재]'));assert.ok(!p.includes('GitHub'));assert.ok(p.includes('Google LLC (Firebase Hosting)'));assert.ok(p.includes('서울 리전'));assert.ok(p.includes('최대 7일'));assert.ok(p.includes('제28조의8'));});
console.log('11-27-5b tests ok');
// 11-27-6a link buttons without underline
await ok(()=>{assert.ok(readFileSync('moily-shell.css','utf8').includes('.moily a.moily-button{text-decoration:none}'));{const v=['moily-shell.html','moily-share.html'].map(f=>readFileSync(f,'utf8').match(/moily-shell\.css\?v=([\w-]+)/)?.[1]);assert.ok(v[0]);assert.equal(v[0],v[1]);}});
console.log('11-27-6a tests ok');
// 11-27-6b search box keeps its border
await ok(()=>{assert.ok(readFileSync('moily-shell.css','utf8').includes('.moily .search-field .moily-input{min-height:44px;padding:10px 12px;border:1px solid var(--moily-border);border-radius:12px}'));});
console.log('11-27-6b tests ok');
// 11-28-4 photos listed in the overseas transfer items
await ok(()=>{assert.ok(readFileSync('moily-privacy.html','utf8').includes('모임 · 일정 · 활동 기록, 사진(프로필 · 모임 대표 · 활동기록), 접속 기록(IP 주소 등)'));});
console.log('11-28-4 tests ok');

/* 11-29-1 빈 화면: one shared empty-state block */
{
 const {moilyEmpty}=await import('../moily-empty.mjs?v=11-29-8');
 const flat=n=>[n,...(n.children||[]).flatMap(flat)];
 await ok(()=>{const b=document.createElement('button');const e=moilyEmpty({icon:'clubs',title:'아직 등록된 모임이 없어요.',text:'첫 모임을 추가하고 일정을 모아 보세요.',action:b});
  assert.equal(e.className,'moily-empty moily-panel');const ns=flat(e);
  assert.ok(ns.some(n=>n.className==='moily-empty-title'&&n._text==='아직 등록된 모임이 없어요.'));
  assert.ok(ns.some(n=>n.className==='moily-empty-text'));assert.ok(ns.includes(b));
  const art=ns.find(n=>n.className==='moily-empty-art');assert.equal(art.getAttribute('aria-hidden'),'true');});
 await ok(()=>{const e=moilyEmpty({icon:'calendar',title:'등록된 일정이 없어요.',compact:true});assert.equal(e.className,'moily-empty moily-empty--compact');assert.ok(!flat(e).some(n=>n.className==='moily-empty-text'));});
 const css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{for(const r of ['.moily .moily-empty{','.moily .moily-empty-art{','.moily .moily-empty--compact{','.moily .moily-empty-text{'])assert.ok(css.includes(r),r);});
 await ok(()=>{for(const f of ['moily-home.mjs','moily-clubs.mjs','moily-activity.mjs','moily-shell.mjs','moily-goals.mjs','moily-bookmarks.mjs','moily-search.mjs','moily-my.mjs','moily-inbox.mjs','moily-stats.mjs']){const s=readFileSync(f,'utf8');assert.ok(/import \{moilyEmpty[^}]*\} from '\.\/moily-empty\.mjs\?v=11-29-8';/.test(s),f);assert.ok(s.includes('moilyEmpty({'),f);}});
 await ok(()=>{const s=readFileSync('moily-home.mjs','utf8');assert.ok(!s.includes("el('p','moily-caption','등록된 일정이 없어요.')"));assert.ok(!readFileSync('moily-bookmarks.mjs','utf8').includes('☆ 북마크를'));});
}

/* 11-29-2 글자 단계 */
{
 const css=readFileSync('moily-shell.css','utf8'),tail=css.slice(css.indexOf('/* 11-29-2'));
 await ok(()=>{for(const r of ['.moily{--moily-muted:#5E7066}','.moily .moily-caption{font-size:13px','.moily :where(.moily-caption){color:var(--moily-muted)}','.moily .moily-card-title{font-size:18px;font-weight:700','#shell-nav .moily-nav-item{font-size:12px}'])assert.ok(tail.includes(r),r);});
 await ok(()=>{const sizes=[...tail.matchAll(/font-size:(\d+)px/g)].map(m=>+m[1]);assert.ok(sizes.every(s=>[12,13,15,16,18,24,32].includes(s)),sizes.join());assert.ok([...tail.matchAll(/font-size:32px/g)].length<=2);/* 11-31-1 32px is the slogan display step only */});
 await ok(()=>{for(const f of ['moily-shell.html','moily-share.html'])assert.ok(readFileSync(f,'utf8').includes('moily-shell.css?v=11-35-1'),f);});
}

/* 11-29-3 밑줄 링크 */
{
 const css=readFileSync('moily-shell.css','utf8'),tail=css.slice(css.indexOf('/* 11-29-3')).split('/* 11-31-1')[0];
 await ok(()=>{assert.ok(tail.includes('.moily .clubs-trash-link{')&&tail.includes('text-decoration:none')&&tail.includes('border-radius:999px'));});
 await ok(()=>{const a=readFileSync('moily-activity.mjs','utf8');assert.ok(!a.includes("el('a','',' 모임 추가')"));assert.ok(a.includes("title:'먼저 모임을 만들어 주세요.'"));});
}

/* 11-29-4 기본 모양 부품 */
{
 const css=readFileSync('moily-shell.css','utf8'),tail=css.slice(css.indexOf('/* 11-29-4')).split('/* 11-31-1')[0];
 await ok(()=>{assert.ok(tail.includes('.moily select{-webkit-appearance:none;appearance:none;background-image:url("data:image/svg+xml'));assert.ok(tail.includes('.moily .home-cal-prev svg{transform:scaleX(-1)}'));});
 await ok(()=>{const h=readFileSync('moily-home.mjs','utf8');assert.ok(!h.includes("delta<0?'‹':'›'"));assert.ok(h.includes("el('button','calendar-tool home-cal-nav'"));});
}

/* 11-29-4b select padding, 인증 현황 전체보기 link */
{
 const css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{for(const r of ['.moily select.clubs-range{padding-right:34px','.moily select.moily-input{padding-right:36px}','.moily a.clubs-more-link{text-decoration:none}'])assert.ok(css.includes(r),r);});
}

/* 11-29-5 로딩 화면 */
{
 const html=readFileSync('moily-shell.html','utf8'),css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{assert.ok(html.includes('<section id="shell-status" class="shell-splash" role="status"><span class="shell-splash-logo" aria-hidden="true">moily.</span><span class="shell-splash-dots" aria-hidden="true">'));assert.ok(html.includes('<p id="shell-message">계정 확인 중…</p>'));});
 await ok(()=>{for(const r of ['.moily #shell-status.shell-splash{','.moily #shell-status.shell-splash[hidden]{display:none}','@media(prefers-reduced-motion:reduce){.moily .shell-splash-dots span{animation:none','#shell-status:has(#shell-retry:not([hidden])) .shell-splash-dots{display:none}'])assert.ok(css.includes(r),r);});
}

/* 11-29-6 기록 탭 아이콘 */
{
 const ic=readFileSync('moily-icons.mjs','utf8');
 await ok(()=>{assert.ok(ic.includes(`record:'<path d="M4 4v16h16"/>`));assert.ok(!ic.includes('<path d="M4 20V10.5L12 4l8 6.5V20z"/>'));});
 await ok(()=>{const home=ic.match(/home:'([^']*)'/)[1],rec=ic.match(/record:'([^']*)'/)[1];assert.notEqual(home,rec);assert.ok(!rec.includes('12 4'));});
}

/* 11-29-8 불러오는 중 · 불러오지 못했어요 */
{
 const {moilyLoading,moilyLoadError}=await import('../moily-empty.mjs?v=11-29-8');
 const flat=n=>[n,...(n.children||[]).flatMap(flat)];
 await ok(()=>{const l=moilyLoading({label:'모임을 불러오는 중',rows:3});assert.equal(l.className,'moily-skeleton moily-panel');assert.equal(l.getAttribute('role'),'status');const ns=flat(l);assert.ok(ns.some(n=>n.className==='moily-sr'&&n._text==='모임을 불러오는 중…'));assert.equal(ns.filter(n=>n.className==='moily-skeleton-line').length,3);});
 await ok(()=>{assert.equal(moilyLoading({compact:true}).className,'moily-skeleton moily-skeleton--compact');});
 await ok(()=>{const e=moilyLoadError({title:'일정을 불러오지 못했어요.'});assert.ok(e.className.includes('moily-load-error'));assert.equal(e.getAttribute('role'),'alert');const ns=flat(e);assert.ok(ns.some(n=>n._text==='일정을 불러오지 못했어요.'));assert.ok(ns.some(n=>n.tagName==='BUTTON'&&n._text==='다시 시도'||n.className?.includes?.('moily-retry')));});
 await ok(()=>{const e=moilyLoadError({compact:true});assert.ok(e.className.includes('moily-empty--compact'));assert.ok(!flat(e).some(n=>n.className==='moily-empty-text'));});
 await ok(()=>{for(const f of ['moily-home.mjs','moily-clubs.mjs','moily-shell.mjs','moily-activity.mjs','moily-bookmarks.mjs','moily-inbox.mjs','moily-search.mjs','moily-my.mjs','moily-share.mjs']){const s=readFileSync(f,'utf8');for(const bad of ['확인 중 또는 조회 실패','조회 실패. 새로고침해 주세요.',"'모임 확인 중…'","'일정 확인 중…'","'확인 중…'",'조회에 실패했어요'])assert.ok(!s.includes(bad),f+' '+bad);}});
 const css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{for(const r of ['.moily .moily-skeleton{','.moily .moily-skeleton-line{','@keyframes moily-shimmer','@media(prefers-reduced-motion:reduce){.moily .moily-skeleton-line{animation:none}}','.moily .moily-load-error .moily-empty-art{color:var(--moily-error)}'])assert.ok(css.includes(r),r);});
}

/* 11-29-9 파일 고르기 버튼 */
{
 const my=readFileSync('moily-my.mjs','utf8'),css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{assert.ok(my.includes('function filePicker(input,text,hint)'));assert.equal(my.split("filePicker(input,'백업 파일 고르기'").length,3);assert.ok(!my.includes("el('span','moily-caption','백업 파일 선택')"));});
 await ok(()=>{assert.ok(my.includes("input.className='moily-sr my-file-input'"));});
 await ok(()=>{for(const r of ['.moily .my-file-pick{','.moily .my-file-pick:focus-within .my-file-button{outline','.moily .my-file-pick.is-disabled .my-file-button{opacity:.45}'])assert.ok(css.includes(r),r);});
}

/* 11-29-10 404 화면 */
{
 const p=readFileSync('404.html','utf8');
 await ok(()=>{assert.ok(p.includes('<h1>페이지를 찾을 수 없어요.</h1>'));assert.ok(p.includes('>홈으로 가기</a>'));assert.ok(p.includes('<meta name="robots" content="noindex">'));});
 await ok(()=>{assert.ok(!/<link rel="stylesheet" href="(?!https:)/.test(p),'no relative stylesheet');assert.ok(!/src="(?!https:)[^"]/.test(p),'no relative script/img');assert.ok(p.includes("'/moily-dev/':'/'"));});
 await ok(()=>{assert.ok(p.includes('prefers-color-scheme:dark'));});
}

/* 11-29-11 공유 미리보기 */
{
 await ok(()=>{for(const f of ['index.html','moily-shell.html','moily-login.html','moily-share.html']){const s=readFileSync(f,'utf8');
  for(const r of ['<meta property="og:title" content="','<meta property="og:description" content="','<meta property="og:image" content="https://moily-bb130.web.app/moily-og.png?v=11-29-11">','<meta property="og:image:width" content="1200">','<meta property="og:image:height" content="630">','<meta name="twitter:card" content="summary_large_image">','<meta property="og:locale" content="ko_KR">'])assert.ok(s.includes(r),f+' '+r);
  assert.equal(s.split('<meta name="description"').length,2,f+' one description');}});
 await ok(()=>{const png=readFileSync('moily-og.png');assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);assert.ok(png.length<300*1024);});
 await ok(()=>{assert.ok(readFileSync('moily-share.html','utf8').includes('content="모일리 공유 일정"'));});
}

/* 11-29-12 로그인 첫 화면 */
{
 const h=readFileSync('moily-login.html','utf8'),j=readFileSync('moily-login.mjs','utf8');
 await ok(()=>{assert.ok(!h.includes('인증 상태 확인 중'));assert.ok(!h.includes('마이 →'));assert.ok(h.includes('<p id="login-legacy" class="login-foot">'));assert.ok(h.includes('<a href="moily-terms.html">이용약관</a>'));assert.ok(h.includes('<a href="moily-privacy.html">개인정보 처리방침</a>'));});
 await ok(()=>{assert.ok(h.includes('.social .login-status:empty{display:none}'));assert.ok(h.includes('main{min-height:100vh;min-height:100dvh;align-content:center'));assert.ok(h.includes('Manrope:wght@600;800'));assert.ok(h.includes('.social p,.brand-lockup p{word-break:keep-all;text-wrap:balance}'));});
 await ok(()=>{assert.ok(j.includes("if(!user){status('');return;}"));assert.ok(j.includes("$('login-legacy').hidden=!!user;"));assert.ok(!j.includes('카카오 또는 Google 계정으로 시작해 주세요.'));});
}

/* 11-29-13 처음 쓰는 사람용 안내 */
{
 const {homeGuideSteps,homeSummary,homeGuideKey}=await import('../moily-home.mjs?v=11-33-1');
 const club={id:'c1',name:'산',status:'active',deletedAt:null};
 await ok(()=>{const d={clubs:[],schedules:[],goals:[]};const s=homeGuideSteps(d,homeSummary(d));assert.deepEqual(s.map(x=>x.key),['club','schedule','goal']);assert.ok(s.every(x=>!x.done));});
 await ok(()=>{const d={clubs:[club],schedules:[{id:'s1',clubId:'c1',status:'planned',startDate:'2026-12-10',deletedAt:null}],goals:[{id:'g1',deletedAt:null,status:'active'}]};assert.ok(homeGuideSteps(d,homeSummary(d)).every(x=>x.done));});
 await ok(()=>{const d={clubs:[club],schedules:[],goals:[{id:'g1',deletedAt:'x'}]};assert.deepEqual(homeGuideSteps(d,homeSummary(d)).map(x=>x.done),[true,false,false]);});
 const h=readFileSync('moily-home.mjs','utf8'),css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{assert.equal(homeGuideKey,'moily-start-guide-hidden');assert.ok(h.includes("if(guide)hero.append(guide);hero.append(banner(data,summary,ready,installed));"));assert.ok(h.includes("'시작 안내 닫기'"));});
 await ok(()=>{for(const r of ['.moily .moily-home .home-guide{','.moily .home-guide-bar>span{','.moily .home-guide-step.is-done .home-guide-mark{'])assert.ok(css.includes(r),r);});
}

/* 11-29-14 MY 고객지원 */
{
 const {moilyFaq,moilySupportMail,moilySupportEmail}=await import('../moily-my.mjs?v=11-31-3');
 await ok(()=>{assert.equal(moilyFaq.length,10);assert.ok(moilyFaq.every(([q,a])=>q.endsWith('?')&&a.length>20));assert.ok(!moilyFaq.some(([,a])=>a.includes('마이 →')));});
 await ok(()=>{const m=moilySupportMail('11-29-14','TestAgent/1.0');assert.ok(m.startsWith('mailto:'+moilySupportEmail+'?subject='));const body=decodeURIComponent(m.split('&body=')[1]);assert.ok(body.includes('모일리 버전: 11-29-14'));assert.ok(body.includes('기기: TestAgent/1.0'));});
 const my=readFileSync('moily-my.mjs','utf8'),sh=readFileSync('moily-shell.mjs','utf8'),css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{assert.ok(my.includes("menuRow('help','자주 묻는 질문','모일리 사용 방법',view('help'))"));assert.ok(my.includes("if(state.view==='help')return renderHelp(state,{refresh,version});"));assert.ok(sh.includes("'trash','help','notices'];"));});
 await ok(()=>{for(const r of ['.moily .my-faq-q{','.moily .my-faq-q::-webkit-details-marker{display:none}','.moily .my-faq-item[open]>.my-faq-q>.my-icon{transform:rotate(-90deg)}'])assert.ok(css.includes(r),r);const tail=css.slice(css.indexOf('/* 11-29-14')).split('/* 11-31-1')[0];assert.ok([...tail.matchAll(/font-size:(\d+)px/g)].every(m=>[12,13,15,16,18,24].includes(+m[1])));});
}

/* 11-29-15 앱으로 설치 다듬기 */
{
 const savedDoc=globalThis.document;globalThis.document=undefined;/* pure helpers only: skip the page-side start-up */
 const {moilyInstallTipDue,moilyInstallTipVisit,moilyInstallTipClose,moilyInstallTipKey}=await import('../moily-pwa.mjs?v=11-29-15');globalThis.document=savedDoc;
 const mem=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))};};
 const phone={installed:false,platform:'ios'};
 await ok(()=>{assert.equal(moilyInstallTipKey,'moily.installTip');assert.ok(!moilyInstallTipDue(phone,{visits:1}));assert.ok(moilyInstallTipDue(phone,{visits:2}));assert.ok(!moilyInstallTipDue(phone,{visits:5,shown:true}));assert.ok(!moilyInstallTipDue({installed:true,platform:'ios'},{visits:3}));assert.ok(!moilyInstallTipDue({installed:false,platform:'desktop'},{visits:3}));assert.ok(moilyInstallTipDue({installed:false,platform:'android'},{visits:2}));});
 await ok(()=>{const store=mem();
  let s=mem();assert.equal(moilyInstallTipVisit(phone,store,s),false);assert.equal(moilyInstallTipVisit(phone,store,s),false);assert.deepEqual(JSON.parse(store.getItem(moilyInstallTipKey)),{visits:1,shown:false});
  s=mem();assert.equal(moilyInstallTipVisit(phone,store,s),true);assert.equal(moilyInstallTipVisit(phone,store,s),true);assert.deepEqual(JSON.parse(store.getItem(moilyInstallTipKey)),{visits:2,shown:true});
  moilyInstallTipClose(s);assert.equal(moilyInstallTipVisit(phone,store,s),false);
  s=mem();assert.equal(moilyInstallTipVisit(phone,store,s),false);
  const broken=mem();broken.setItem(moilyInstallTipKey,'{bad');assert.equal(moilyInstallTipVisit(phone,broken,mem()),false);});
 const {installFakeDom}=await import('./fake-dom.mjs');installFakeDom();
 const {renderHome}=await import('../moily-home.mjs?v=11-33-1');
 const walk=r=>{const all=[];(function w(x){all.push(x);for(const c of x.children||x.childNodes||[])w(c);})(r);return all;};
 const data={clubs:[],schedules:[],goals:[],profile:{nickname:'테스트'}};
 await ok(()=>{const all=walk(renderHome(data,{},null));assert.equal(all.filter(x=>String(x.className).startsWith('home-banner-slide')).length,3);assert.ok(!all.some(x=>x.className==='home-install-tip'));});
 await ok(()=>{let closed=0;const all=walk(renderHome(data,{},null,{},null,{installed:false,installTip:{onClose:()=>closed++}}));const tip=all.find(x=>x.className==='home-install-tip');assert.ok(tip);assert.ok(tip.textContent.includes('홈 화면에 추가하면'));all.find(x=>x.className==='home-install-tip-close').onclick();assert.equal(closed,1);});
 await ok(()=>{const all=walk(renderHome(data,{},null,{},null,{installed:true,installTip:{onClose(){}}}));assert.equal(all.filter(x=>String(x.className).startsWith('home-banner-slide')).length,2);assert.ok(!all.some(x=>x.className==='home-install-tip'));assert.ok(!all.some(x=>x.textContent==='앱으로 설치'&&x.className==='home-banner-cta'));});
 const my=readFileSync('moily-my.mjs','utf8'),sh=readFileSync('moily-shell.mjs','utf8'),css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{assert.ok(my.includes("if(install&&!install.info().installed)mine.push(menuRow('download','앱으로 설치','홈 화면에 모일리 추가',view('install',{installMsg:''})));"));assert.ok(my.includes("installArt(icon('share'),el('span','','공유'))"));assert.ok(my.includes("installArt(el('span','my-install-art-add','추가'))"));});
 await ok(()=>{assert.ok(sh.includes("installTip:moilyInstallTipVisit(info)?{onClose:moilyInstallTipClose}:null"));assert.ok(sh.includes("window.addEventListener('moily-install',()=>refreshHome());"));for(const f of ['moily-shell.html','moily-login.html','moily-share.html'])assert.ok(readFileSync(f,'utf8').includes('moily-pwa.mjs?v=11-29-15'),f);assert.ok(sh.includes("./moily-pwa.mjs?v=11-29-15'"));});
 await ok(()=>{for(const r of ['.moily .my-install-art{','.moily .moily-home .home-install-tip{','.moily .home-install-tip-close{'])assert.ok(css.includes(r),r);const tail=css.slice(css.indexOf('/* 11-29-15')).split('/* 11-31-1')[0];assert.ok([...tail.matchAll(/font-size:(\d+)px/g)].every(m=>[12,13,15,16,18,24].includes(+m[1])));});
}

/* 11-31-1 홈 인사말 · 슬로건 사진 카드 */
{
 const {installFakeDom}=await import('./fake-dom.mjs');installFakeDom();
 const {renderHome,homeBanners}=await import('../moily-home.mjs?v=11-33-1');
 const walk=r=>{const all=[];(function w(x){all.push(x);for(const c of x.children||x.childNodes||[])w(c);})(r);return all;};
 const all=walk(renderHome({clubs:[],schedules:[],goals:[],profile:{nickname:'서현'}},{},null));
 await ok(()=>{assert.deepEqual(homeBanners[0].slogan,['모임해?','모임하고 싶어?','모일리 해!']);assert.ok(!homeBanners[0].cta);});
 await ok(()=>{const g=all.find(x=>x.className==='home-greeting');assert.ok(g.textContent.includes('서현님,'));assert.ok(g.textContent.includes('좋은 하루예요! 👋'));assert.ok(all.some(x=>x.className==='home-hello-sub'&&x.textContent.includes('특별한 시간')));});
 await ok(()=>{const s=all.find(x=>x.className==='home-slogan');assert.equal(s.getAttribute('aria-label'),'모임해? 모임하고 싶어? 모일리 해!');assert.ok(!all.some(x=>x.className==='home-banner-cta'&&x.textContent==='캘린더 보기'));assert.equal(all.filter(x=>x.className==='home-banner-dot').length,3);});
 const css=readFileSync('moily-shell.css','utf8'),html=readFileSync('moily-shell.html','utf8');
 await ok(()=>{assert.ok(css.includes('url(moily-home-hero.webp?v=11-31-1) center 78%/cover'));assert.ok(css.includes('font-family:"Nanum Brush Script"'));assert.ok(html.includes('family=Nanum+Brush+Script&display=swap&text='));assert.ok(readFileSync('moily-home-hero.webp').length<300000);});
}

/* 11-31-1b 홈 제목 숨김 */
{
 const css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{assert.ok(css.includes('#shell-main:has(.moily-home) .shell-title-row{position:absolute;width:1px;height:1px;'));for(const f of ['moily-shell.html','moily-share.html'])assert.ok(readFileSync(f,'utf8').includes('moily-shell.css?v=11-35-1'),f);});
}

/* 11-31-1c 탭 제목 숨김 */
{
 const css=readFileSync('moily-shell.css','utf8'),sh=readFileSync('moily-shell.mjs','utf8');
 await ok(()=>{assert.ok(sh.includes("$('shell-main').dataset.page=next;$('shell-title').textContent="));assert.ok(css.includes('#shell-main:is([data-page=calendar],[data-page=clubs],[data-page=activity],[data-page=my]) #shell-title{position:absolute;'));assert.ok(readFileSync('moily-shell.html','utf8').includes('moily-shell.css?v=11-35-1'));});
}

/* 11-31-1d 도구 버튼을 탭 줄 오른쪽 끝으로 */
{
 const css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{assert.ok(css.includes('#shell-main:is([data-page=clubs],[data-page=activity]) .shell-title-row{position:absolute;top:0;right:0;margin:0;z-index:2}'));assert.ok(css.includes('#shell-main[data-page=activity] .activity-segment{width:auto;margin-right:52px}'));assert.ok(readFileSync('moily-shell.html','utf8').includes('moily-shell.css?v=11-35-1'));});
}

/* 11-31-2 홈 최근 활동 기록 · 나의 활동 통계 */
{
 const {installFakeDom}=await import('./fake-dom.mjs');installFakeDom();
 const {renderHome,homeRecords,homeRecordTitle,homeStatBars,HOME_STAT_COLORS}=await import('../moily-home.mjs?v=11-33-1');
 const walk=r=>{const all=[];(function w(x){all.push(x);for(const c of x.children||x.childNodes||[])w(c);})(r);return all;};
 const now=new Date(2026,11,8),cv=d=>({completedDate:d});
 const data={clubs:[{id:'c1',name:'오르내림',status:'active',color:'#2F6B4F'}],schedules:[{id:'s1',clubId:'c1',title:'치악산 비로봉',startDate:'2026-12-06'}],goals:[],
  activityTypes:[{id:'t1',clubId:'c1',name:'산행',color:'#4CAF6A'},{id:'t2',clubId:'c1',name:'먹벙'}],
  activities:[{id:'a1',clubId:'c1',activityTypeId:'t1',scheduleId:'s1',customValues:cv('2026-12-06')},{id:'a2',clubId:'c1',activityTypeId:'t1',customValues:cv('2026-12-01')},{id:'a3',clubId:'c1',activityTypeId:'t2',customValues:cv('2026-11-20')},{id:'a4',clubId:'c1',activityTypeId:'t1',customValues:cv('2026-12-07'),deletedAt:'x'},{id:'a5',clubId:'c1',activityTypeId:'t2',customValues:cv('2026-12-07'),status:'cancelled'},{id:'a6',clubId:'c1',activityTypeId:'t1',customValues:cv('2025-12-01')}]};
 await ok(()=>{assert.deepEqual(homeRecords(data).map(a=>a.id),['a1','a2','a3','a6']);assert.equal(homeRecordTitle(data,homeRecords(data)[0]),'치악산 비로봉');assert.equal(homeRecordTitle(data,homeRecords(data)[2]),'오르내림 · 먹벙');});
 await ok(()=>{assert.deepEqual(homeStatBars(data,'month',now).map(b=>[b.name,b.count,b.color]),[['산행',2,'#4CAF6A']]);assert.deepEqual(homeStatBars(data,'year',now).map(b=>[b.name,b.count,b.color]),[['산행',2,'#4CAF6A'],['먹벙',1,HOME_STAT_COLORS[1]]]);});
 await ok(()=>{const many={...data,activityTypes:[1,2,3,4,5,6].map(i=>({id:'x'+i,clubId:'c1',name:'종류'+i})),activities:[1,2,3,4,5,6].map(i=>({id:'b'+i,clubId:'c1',activityTypeId:'x'+i,customValues:cv('2026-12-0'+i)}))};const bars=homeStatBars(many,'month',now);assert.equal(bars.length,5);assert.equal(bars[4].name,'기타');assert.equal(bars[4].count,2);});
 await ok(()=>{const all=walk(renderHome(data,{},null));const card=all.find(x=>String(x.className).startsWith('home-recent-card'));assert.ok(card);assert.equal(card.href,'#activity');assert.ok(card.textContent.includes('치악산 비로봉'));assert.ok(card.textContent.includes('2026.12.06'));assert.ok(String(card.className).includes('is-plain'));
  const tabs=all.filter(x=>x.className==='home-stats-tab');assert.deepEqual(tabs.map(x=>x.textContent),['월간','연간']);assert.equal(tabs[0].getAttribute('aria-pressed'),'true');assert.ok(all.some(x=>x.className==='home-stats-col'));
  const order=all.filter(x=>['moily-stack home-quick','moily-stack home-recent','moily-stack home-stats'].includes(x.className)).map(x=>x.className);assert.deepEqual(order,['moily-stack home-quick','moily-stack home-recent','moily-stack home-stats']);});
 await ok(()=>{const all=walk(renderHome({...data,activities:[]},{},null));assert.ok(all.some(x=>x.textContent==='아직 기록한 활동이 없어요.'));assert.ok(all.some(x=>x.textContent==='이번 달 기록이 아직 없어요.'));});
 await ok(()=>{const all=walk(renderHome({...data,activities:undefined},{},null));assert.ok(!all.some(x=>String(x.className).startsWith('home-recent-card')));});
 const css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{for(const r of ['.moily .home-recent-card{','.moily .home-stats-tab[aria-pressed=true]{','.moily .home-stats-bar{'])assert.ok(css.includes(r),r);});
}

/* 11-31-3 홈 카드 다듬기 */
{
 const {installFakeDom}=await import('./fake-dom.mjs');installFakeDom();
 const {renderHome}=await import('../moily-home.mjs?v=11-33-1');
 const walk=r=>{const all=[];(function w(x){all.push(x);for(const c of x.children||x.childNodes||[])w(c);})(r);return all;};
 const data={clubs:[],schedules:[],goals:[{id:'g1',title:'백대명산',targetValue:100,metric:'count',status:'active',deletedAt:null}],activities:[],activityTypes:[]};
 const all=walk(renderHome(data,{},null));
 await ok(()=>{const tiles=all.filter(x=>x.className==='home-quick-tile');assert.deepEqual(tiles.map(x=>x.textContent),['일정 등록','활동 기록','모임 만들기','목표 설정']);assert.deepEqual(tiles.map(x=>x.dataset.intent),['schedule','activity','club','goal']);assert.deepEqual(tiles.map(x=>x.dataset.tone),['green','blue','orange','purple']);});
 await ok(()=>{const titles=all.filter(x=>String(x.className).includes('home-section-title')).map(x=>x.textContent);for(const t of ['나의 모임','내 캘린더','이번 주 일정','나의 목표 달성률','빠른 등록','최근 활동 기록','나의 활동 통계'])assert.ok(titles.includes(t),t);assert.ok(all.filter(x=>x.className==='home-section-icon').length>=7);});
 await ok(()=>{const b=all.find(x=>String(x.className).includes('home-goal-board'));assert.ok(b);assert.ok(all.some(x=>x.className==='my-goal-list'));});
 const my=readFileSync('moily-my.mjs','utf8'),css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{assert.ok(my.includes('export function moilyGoalBoard(ach){'));assert.ok(my.includes('else aBody.append(...moilyGoalBoard(ach));'));for(const r of ['.moily .home-quick-tile[data-tone=green]{','.moily[data-theme=dark] .home-quick-tile{','.moily .moily-home a.home-week-item .moily-tag{background:var(--moily-action)'])assert.ok(css.includes(r),r);});
}

/* 11-32-1 플레이스토어 웹 준비 */
{
 const page=readFileSync('moily-delete-account.html','utf8'),fb=JSON.parse(readFileSync('firebase.json','utf8')),links=JSON.parse(readFileSync('.well-known/assetlinks.json','utf8')),man=JSON.parse(readFileSync('moily.webmanifest','utf8'));
 /* 11-34-1 the old address forwards to the privacy policy section */await ok(()=>{for(const s of ['url=moily-privacy.html#account-deletion','href="moily-privacy.html#account-deletion"','<html lang="ko">'])assert.ok(page.includes(s),s);});
 /* 11-32-1b the Firebase-reserved /.well-known/assetlinks.json answered [] past the rewrite, so the file is uploaded as is: dot files are ignored one by one, .well-known is not */await ok(()=>{assert.ok(!fb.hosting.rewrites);assert.ok(!fb.hosting.ignore.includes('**/.*'));for(const g of ['.git/**','.github/**','.firebase/**'])assert.ok(fb.hosting.ignore.includes(g),g);assert.ok(!fb.hosting.ignore.some(g=>g.includes('well-known')));});
 await ok(()=>{assert.equal(links[0].target.package_name,'kr.co.moily.app');assert.deepEqual(links[0].relation,['delegate_permission/common.handle_all_urls']);assert.ok(Array.isArray(links[0].target.sha256_cert_fingerprints));});
 await ok(()=>{assert.equal(man.id,'./moily-shell.html');assert.equal(man.display,'standalone');assert.equal(man.orientation,'portrait');assert.deepEqual(man.categories,['lifestyle','social','sports']);assert.ok(man.icons.some(i=>i.purpose==='maskable'&&i.sizes==='512x512'));});
}
/* 11-33 출시 전 다듬기: 사진 없는 모임 카드 · 기록 탭 종류/모임 두 줄 · 목표 이름 전체 */
{
 const css=readFileSync('moily-shell.css','utf8'),home=readFileSync('moily-home.mjs','utf8'),act=readFileSync('moily-activity.mjs','utf8');
 const tail=css.slice(css.indexOf('/* 11-33-1'));
 await ok(()=>{assert.ok(home.includes("cover.setAttribute('style','--club-color:'+c.color)"));assert.ok(home.includes("el('span','home-club-badge')"));assert.ok(!home.includes("cover.style.background="));});
 await ok(()=>{assert.ok(tail.includes('.home-club-cover:not(.has-photo)'));assert.ok(tail.includes('.my-goal-row{grid-template-columns:20px minmax(0,1fr) 22px'));assert.ok(tail.includes('white-space:normal'));});
 await ok(()=>{for(const m of tail.matchAll(/font-size:(\d+)px/g))assert.ok([12,13,15,16,18,24].includes(Number(m[1])),'type step '+m[1]);});
 await ok(()=>{assert.ok(act.includes("twoLine('activity-summary-name',x.type,x.club)"));});
}
/* 11-34 Google Play 계정 삭제: 처리방침의 삭제 요청 섹션 (앱 설치 · 로그인 없이 메일로 요청) */
{
 const pv=readFileSync('moily-privacy.html','utf8'),sec=pv.slice(pv.indexOf('<section id="account-deletion"'),pv.indexOf('</section>')),doc=readFileSync('moily-doc.css','utf8');
 const href=(sec.match(/<a class="moily-button doc-delete-button" href="([^"]+)">계정 삭제 요청하기<\/a>/)||[])[1]||'';
 await ok(()=>{assert.ok(sec.length>0);assert.ok(pv.indexOf('href="#account-deletion"')<pv.indexOf('<h2>제1조'),'top link before 제1조');assert.ok(sec.includes('>모일리 계정 및 데이터 삭제 요청</h2>'));});
 await ok(()=>{const u=new URL(href);assert.equal(u.protocol,'mailto:');assert.equal(u.pathname,'uel.shyoo@gmail.com');assert.equal(u.searchParams.get('subject'),'[모일리] 계정 삭제 요청');const body=u.searchParams.get('body');for(const s of ['가입할 때 쓴 이메일','로그인 방식 (Google 또는 카카오)','비밀번호나 인증번호는 적지 마세요'])assert.ok(body.includes(s),s);assert.ok(!/비밀번호:|인증번호:/.test(body));});
 await ok(()=>{for(const s of ['MY → 회원 정보 관리 → 회원 탈퇴','앱을 설치하지 않았거나 로그인할 수 없어도','삭제되는 데이터','예외적으로 보관되는 데이터','7일 동안 보관','문의 처리 완료 후 1년','다른 회원이 가져간 사본'])assert.ok(sec.includes(s),s);});
 /* no made-up processing period for mail requests (the old page promised 7일 안에) */await ok(()=>{assert.ok(!sec.includes('7일 안에'));assert.ok(sec.includes('지체 없이'));});
 await ok(()=>{assert.ok(pv.includes('<tr><td>회원 탈퇴</td><td>MY → 회원 정보 관리 → 회원 탈퇴'));assert.ok(doc.includes('.doc a.moily-button.doc-delete-button{'));for(const m of doc.slice(doc.indexOf('/* 11-34-1')).matchAll(/font-size:(\d+)px/g))assert.ok([12,13,15,16,18,24].includes(Number(m[1])));});
}
/* 11-35 design touches */
{
 const cl=readFileSync('moily-clubs.mjs','utf8'),sh=readFileSync('moily-shell.mjs','utf8'),css=readFileSync('moily-shell.css','utf8');
 /* 35-1 a distance sport with no distance shows — (read as 기록 없음), never 0km */
 await ok(()=>{assert.ok(cl.includes("s.distance>0?s.distance.toLocaleString('ko-KR')+'km':'—'"));assert.ok(cl.includes("v.setAttribute('aria-label','기록 없음')"));assert.ok(css.includes('.clubs-stat-value.clubs-stat-value--none{'));});
 /* 35-2 compact empty day and no "0개의 일정" */
 await ok(()=>{assert.ok(sh.includes("countLabel.hidden=!events.length;"));assert.ok(sh.includes("'+ 버튼으로 일정을 추가해 보세요.',compact:true});e.classList.add('calendar-empty');"));assert.ok(css.includes('.moily .moily-empty--compact.calendar-empty{'));});
 /* 35-3 list cover without a photo: club colour + round badge, like home */
 await ok(()=>{assert.ok(cl.includes("cover.setAttribute('style','--club-color:'+c.color)"));assert.ok(cl.includes("el('span','clubs-card-badge')"));assert.ok(!cl.includes("cover.style.background='color-mix"));assert.ok(css.includes('.moily .clubs-card-cover:not(.has-photo){--club-color:'));for(const m of css.slice(css.indexOf('/* 11-35-1')).matchAll(/font-size:(\d+)px/g))assert.ok([12,13,15,16,18,24].includes(Number(m[1])));});
}
