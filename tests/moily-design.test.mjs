import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {installFakeDom} from './fake-dom.mjs';
installFakeDom();
const {moilyIcon,moilyActivityIcon,moilyActivityKind,moilyIconNames}=await import('../moily-icons.mjs?v=11-29-6');
const {tag}=await import('../moily-components.mjs?v=11-15-1');
let n=0;const ok=async f=>{await f();n++;};

// ---------- Icons ----------
await ok(()=>{for(const k of ['hike','run','bike','tennis','more','home','calendar','clubs','record','user','bell','search','bookmark'])assert.ok(moilyIconNames.includes(k),k);});
await ok(()=>{const s=moilyIcon('bell');assert.equal(s.getAttribute('viewBox'),'0 0 24 24');assert.equal(s.getAttribute('stroke'),'currentColor');assert.equal(s.getAttribute('aria-hidden'),'true');assert.ok(s.innerHTML.length>10);});
await ok(()=>{const s=moilyIcon('search',{label:'검색'});assert.equal(s.getAttribute('role'),'img');assert.equal(s.getAttribute('aria-label'),'검색');});
await ok(()=>assert.equal(moilyIcon('nope').innerHTML,''));
await ok(()=>{const a=moilyActivityIcon('run');assert.equal(a.className,'moily-activity-icon');assert.equal(a.dataset.kind,'run');assert.equal(moilyActivityIcon('bell').dataset.kind,'more');});
await ok(()=>assert.deepEqual(['hiking','산행','백패킹','running','러닝','cycling','라이딩','tennis','테니스','먹벙','other'].map(moilyActivityKind),['hike','hike','hike','run','run','bike','bike','tennis','tennis','food','more']));
await ok(()=>{const t=tag('예정');assert.equal(t.className,'moily-tag');assert.equal(t.textContent,'예정');});

// ---------- Concept B tokens ----------
const css=readFileSync('moily-design.css','utf8');
const layer=css.slice(css.indexOf('/* 11-15-1 concept B'));
await ok(()=>{for(const v of ['--moily-action:#1F5D3E','--moily-mint:#B2CFBA','--moily-mist:#E5ECEA','--moily-tag:#E5F1D2'])assert.ok(layer.includes(v),v);});
await ok(()=>{assert.ok(layer.includes('.moily .moily-button{border-radius:999px'));assert.ok(layer.includes('.moily .moily-tag{'));assert.ok(layer.includes('.moily .moily-activity-icon[data-kind=run]'));});
// Every page loads the same design CSS version (and the offline cache holds that one).
await ok(()=>{const v=readFileSync('sw.js','utf8').match(/moily-design\.css\?v=([\w-]+)/)[1];for(const f of ['moily-shell.html','moily-login.html','moily-share.html','moily-components.html','dev-calendar.html'])assert.ok(readFileSync(f,'utf8').includes('moily-design.css?v='+v),f);});

// ---------- 11-15-2 header and tabs ----------
const {navigationItem}=await import('../moily-components.mjs');
await ok(()=>{const it=navigationItem({label:'홈',href:'#home',active:true,icon:moilyIcon('home')});assert.equal(it.children[0].getAttribute('class'),'moily-icon');assert.equal(it.textContent,'홈');assert.equal(it.getAttribute('aria-current'),'page');});
await ok(()=>{const it=navigationItem({label:'MY',href:'#my'});assert.equal(it.children.length,1);});
const shellJs=readFileSync('moily-shell.mjs','utf8'),shellHtml=readFileSync('moily-shell.html','utf8');
await ok(()=>assert.ok(shellJs.includes("const routes={home:'홈',calendar:'캘린더',clubs:'모임',activity:'기록',my:'MY'};")));
await ok(()=>{for(const [href,icon] of [['#search','search'],['#inbox','bell'],['#my','user']])assert.ok(shellHtml.includes('href="'+href+'" data-icon="'+icon+'"'),href);assert.ok(!shellHtml.includes('href="#bookmarks"'));});
await ok(()=>{const shellCss=readFileSync('moily-shell.css','utf8');const layer2=shellCss.slice(shellCss.indexOf('/* 11-15-2'));assert.ok(layer2.includes('#shell-nav .moily-nav-item[aria-current=page]{background:var(--moily-action,#1F5D3E);color:#fff}'));assert.ok(layer2.includes('.shell-tool-label{position:absolute'));});

// ---------- 11-15-3 home ----------

const {renderHome,homeWeek,homeSummary,homeBanners}=await import('../moily-home.mjs?v=11-33-1');
const dk=k=>{const d=new Date();d.setDate(d.getDate()+k);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
const homeData={profile:{nickname:'오르미'},clubs:[{id:'c1',name:'오르내림',category:'hiking',status:'active',color:'#2F6B4F',isPrimary:true},{id:'c2',name:'한강 러닝',category:'running',status:'active'}],activityTypes:[{id:'t1',clubId:'c1',name:'산행'}],
 schedules:[{id:'s1',clubId:'c1',activityTypeId:'t1',title:'북한산',startDate:dk(2),endDate:dk(2),status:'planned',customValues:{startTime:'08:00'},location:'구파발'},{id:'s2',clubId:'c2',title:'오늘 러닝',startDate:dk(0),endDate:dk(0),status:'planned'},{id:'s3',clubId:'c1',title:'다음 달 산행',startDate:dk(20),endDate:dk(20),status:'planned'}],
 activities:[{id:'a1',clubId:'c1',status:'completed',customValues:{completedDate:dk(-1)}}],certifications:[],goals:[{id:'g1',title:'올해 10회',targetValue:10,metricType:'count',period:'all',status:'active'}],preferences:{primaryGoalId:'g1'}};
await ok(()=>{const w=homeWeek(homeSummary(homeData));assert.deepEqual(w.week.map(s=>s.id),['s2','s1']);assert.equal(w.next.id,'s3');});
await ok(()=>{const w=homeWeek(homeSummary({...homeData,schedules:[homeData.schedules[2]]}));assert.equal(w.week.length,0);assert.equal(w.next.id,'s3');});
const homeRoot=document.createElement('main');let opened=null;homeRoot.append(renderHome(homeData,{hiking:{label:'등산'},running:{label:'러닝'}},null,{},id=>{opened=id;}));
await ok(()=>{assert.equal(homeRoot.all(x=>String(x.className).startsWith('home-banner-slide')).length,homeBanners.length);assert.equal(homeBanners.length,3);assert.ok(homeRoot.textContent.includes('모일리 해!'));/* 11-31-1 slogan replaces 이번 달 일정 */});
await ok(()=>{assert.equal(homeRoot.all(x=>x.className==='home-activity').length,0);assert.equal(homeRoot.all(x=>x.className==='home-activities').length,0);});/* 11-25-3e row removed */
await ok(async()=>{const items=homeRoot.all(x=>x.className==='home-week-item');assert.equal(items.length,2);assert.ok(items[0].textContent.includes('D-day'));assert.ok(items[1].textContent.includes('산행 · 08:00 · 구파발'));await items[1].click();assert.equal(opened,'s1');});
await ok(()=>{const clubs=homeRoot.all(x=>String(x.className).startsWith('home-club-card'));assert.equal(clubs.length,3);assert.ok(clubs[0].textContent.includes('대표 모임')&&clubs[0].textContent.includes('예정 일정 2개'));assert.equal(clubs[2].dataset.intent,'club');});
await ok(()=>{const g=homeRoot.find(x=>String(x.className).includes('home-goal-board'));assert.ok(g.textContent.includes('10%'));assert.equal(g.dataset.intent,'goals');assert.equal(g.href,'#activity');});/* 11-31-3 goal board */
await ok(()=>{const hidden=document.createElement('main');hidden.append(renderHome(homeData,{},{homeLayout:{order:['goals','upcoming','hero','clubs','calendar'],hidden:['calendar'],cardSize:'compact'}},{},null));const keys=hidden.children[0].children.map(c=>c.dataset?.homeCard).filter(Boolean);assert.deepEqual(keys,['goals','upcoming','hero','clubs']);});

// ---------- 11-15-4 other screens ----------
const {button:btn4}=await import('../moily-components.mjs');
await ok(()=>{assert.ok(btn4('‹ MY',{variant:'secondary'}).className.includes('moily-back'));assert.ok(!btn4('저장').className.includes('moily-back'));});
await ok(()=>{const css=readFileSync('moily-shell.css','utf8'),l4=css.slice(css.indexOf('/* 11-15-4'));for(const s of ['.moily .moily-button.moily-back{','.moily .schedule-detail-hero,.moily .my-page .my-hero{background:var(--moily-action)','.moily .search-item-badge{','.moily .my-chip{'])assert.ok(l4.includes(s),s);});
await ok(()=>{for(const g of ['moily-my.mjs','moily-shell.mjs'])assert.ok(!readFileSync(g,'utf8').includes('‹ 마이페이지'),g);assert.ok(readFileSync('moily-clubs.mjs','utf8').includes("el('span','clubs-card-cover')"));});

// ---------- 11-15-5 dark mode ----------
await ok(()=>{const css=readFileSync('moily-design.css','utf8'),l5=css.slice(css.indexOf('/* 11-15-5'));
 const blocks=[l5.slice(l5.indexOf('.moily[data-theme="dark"] {')),l5.slice(l5.indexOf('.moily[data-theme="system"] {'))].map(b=>b.slice(0,b.indexOf('}')));
 for(const b of blocks)for(const v of ['--moily-page:','--moily-card:','--moily-mist:','--moily-mint:','--moily-tag:','--moily-hero:','--moily-muted:','--moily-tint-hike:','--moily-ink-more:'])assert.ok(b.includes(v),v);
 assert.ok(l5.includes('--moily-hero:#1F5D3E; --moily-on-hero:#FFFFFF;'));});
await ok(()=>{const css=readFileSync('moily-shell.css','utf8'),l5=css.slice(css.indexOf('/* 11-15-5'));assert.ok(l5.includes('.moily .my-page .my-hero'));assert.ok(l5.includes('background:var(--moily-hero);color:var(--moily-on-hero)'));assert.ok(l5.includes('#shell-nav .moily-nav-item[aria-current=page],.moily .moily-tag.home-tag-now{color:var(--moily-on-action)}'));});
await ok(()=>assert.ok(readFileSync('sw.js','utf8').includes("moily-dev-offline-v10")));

// ---------- 11-16-1 calendar title row ----------
const icons161=await import('../moily-icons.mjs?v=11-29-6');
await ok(()=>{for(const k of ['filter','today'])assert.ok(icons161.moilyIconNames.includes(k),k);});
await ok(()=>{const html=readFileSync('moily-shell.html','utf8');assert.ok(html.includes('<div class="shell-title-row"><h1 id="shell-title" class="moily-heading" tabindex="-1"></h1><div id="shell-title-tools" class="shell-title-tools"></div></div>'));});
await ok(()=>{const js=readFileSync('moily-shell.mjs','utf8');assert.ok(!js.includes("'통합 캘린더'"));assert.ok(js.includes("[['월간','월'],['주간','주'],['목록','목록']]"));assert.ok(js.includes("'오늘로 이동'"));assert.ok(js.includes("label+' · 연간 보기 열기'"));assert.ok(js.includes("$('shell-title-tools').replaceChildren();"));assert.ok(js.includes("sheet.id='calendar-filter-panel'"));});
await ok(()=>{const css=readFileSync('moily-shell.css','utf8');assert.ok(css.includes('#shell-main:not(:has(.calendar-view,.clubs-list,.activity-tabs-page)) .shell-title-tools{display:none}'));});

// ---------- 11-16-2 calendar month view ----------
const cv=await import('../moily-calendar-view.mjs?v=11-29-8');
await ok(()=>{const c=cv.calendarMonthCells(2026,11);assert.equal(c.length,35);assert.equal(c[0].key,'2026-11-29');assert.ok(c[0].outside);assert.equal(c[2].key,'2026-12-01');assert.ok(!c[2].outside);assert.equal(c[34].key,'2027-01-02');assert.ok(c[34].outside);});
await ok(()=>{assert.equal(cv.calendarMonthCells(2026,1).length,28);assert.equal(cv.calendarMonthCells(2027,4).length,42);});
await ok(()=>{assert.equal(cv.calendarClock('07:00'),'오전 7:00');assert.equal(cv.calendarClock('12:30'),'오후 12:30');assert.equal(cv.calendarClock('00:05'),'오전 12:05');assert.equal(cv.calendarClock('9:00'),'');});
await ok(()=>{const T=cv.calendarTimeLabel;assert.equal(T({startDate:'2026-12-05',endDate:'2026-12-05',customValues:{startTime:'07:00',endTime:'16:00'}}),'오전 7:00 – 오후 4:00');assert.equal(T({startDate:'2026-12-05',customValues:{startTime:'19:00'}}),'오후 7:00');assert.equal(T({startDate:'2026-12-05',endDate:'2026-12-05'}),'종일');assert.equal(T({startDate:'2026-12-05',endDate:'2026-12-07',customValues:{}}),'12월 5일 – 12월 7일');});
await ok(()=>assert.equal(cv.calendarDayTitle('2026-12-01'),'12월 1일(화)'));
await ok(async()=>{let got=null;const b=cv.calendarCell({date:new Date(2026,11,6),key:'2026-12-06',today:true,selected:false,events:[{id:1},{id:2},{id:3},{id:4}],color:()=>'#2F6B4F',onSelect:k=>{got=k;}});assert.equal(b.dataset.weekday,'0');assert.equal(b.getAttribute('aria-current'),'date');assert.ok(b.getAttribute('aria-label').includes('일정 4개'));assert.equal(b.all(x=>x.className==='calendar-dot').length,3);assert.ok(b.textContent.includes('+'));await b.click();assert.equal(got,'2026-12-06');});
await ok(()=>{const b=cv.calendarCell({date:new Date(2026,10,30),key:'2026-11-30',outside:true,events:[]});assert.equal(b.dataset.outside,'true');assert.equal(b.getAttribute('aria-pressed'),'false');});
await ok(async()=>{let opened=null;const c=cv.calendarEventCard({schedule:{id:'s1',title:'북한산',status:'planned',startDate:'2026-12-05',endDate:'2026-12-05',customValues:{startTime:'07:00',endTime:'16:00'}},clubName:'오르내림',typeName:'산행',color:'#2F6B4F',onOpen:id=>{opened=id;}});assert.equal(c.dataset.kind,'hike');assert.ok(c.textContent.includes('오전 7:00 – 오후 4:00'));assert.ok(c.textContent.includes('오르내림 · 산행'));assert.equal(c.find(x=>String(x.className).includes('calendar-event-status')).textContent,'예정');await c.click();assert.equal(opened,'s1');});
await ok(()=>{const c=cv.calendarEventCard({schedule:{id:'s2',title:'먹벙',status:'interested',startDate:'2026-12-05'},clubName:'오르내림',typeName:'먹벙',category:'hiking',showDate:true});assert.equal(c.dataset.kind,'food');assert.equal(cv.calendarEventCard({schedule:{id:'s4',title:'x',startDate:'2026-12-05'},category:'hiking'}).dataset.kind,'hike');assert.ok(cv.calendarEventCard({schedule:{id:'s5',title:'y',startDate:'2026-12-05',endDate:'2026-12-06'},showDate:true}).textContent.startsWith('12월 5일 – 12월 6일'));assert.ok(c.textContent.startsWith('12월 5일(토) · 종일'));assert.equal(c.find(x=>String(x.className).includes('calendar-event-status')).dataset.status,'interested');});
await ok(()=>{const c=cv.calendarEventCard({schedule:{id:'s3',title:'스터디',status:'undecided',startDate:'2026-12-05'},clubName:'스터디',typeName:'영어'});assert.equal(c.dataset.kind,'language');assert.equal(c.find(x=>String(x.className).includes('calendar-event-status')).textContent,'미정');});
await ok(()=>{const b=cv.calendarFab({disabled:true});assert.equal(b.getAttribute('aria-label'),'일정 등록');assert.equal(b.disabled,true);});
await ok(()=>{const js=readFileSync('moily-shell.mjs','utf8');assert.ok(js.includes("root.append(calendarFab({"));assert.ok(!js.includes("button('+ 일정 등록'"));assert.ok(js.includes("countLabel.textContent=events.length+'개의 일정'"));});

// ---------- 11-16-3 week view timeline ----------
const cv3=await import('../moily-calendar-view.mjs?v=11-29-8');
const ev=(id,a,b,extra={})=>({id,title:id,status:'planned',startDate:'2026-12-05',customValues:{startTime:a,endTime:b},...extra});
const day=[ev('hike','07:00','16:00'),ev('run','19:00','20:00'),ev('study','21:00','22:00'),ev('none',''),ev('multi','08:00','',{endDate:'2026-12-06'}),ev('lap','08:30','09:30')];
await ok(()=>{const tl=cv3.calendarTimeline(day);assert.deepEqual(tl.allDay.map(x=>x.id),['none','multi']);assert.deepEqual(tl.blocks.map(b=>[b.schedule.id,b.lane,b.lanes]),[['hike',0,2],['lap',1,2],['run',0,1],['study',0,1]]);assert.equal(tl.rows[0].label,'07:00');assert.equal(tl.end,'22:00');});
await ok(()=>{const tl=cv3.calendarTimeline(day);const folded=tl.rows.filter(r=>r.folded).map(r=>r.label);assert.deepEqual(folded,['16:00']);assert.equal(tl.rows.find(r=>r.label==='20:00').height,cv3.calendarGapHeight);assert.equal(tl.rows.find(r=>r.label==='19:00').height,cv3.calendarHourHeight);const cover=tl.rows.find(r=>r.label==='09:00');assert.equal(cover.height,cv3.calendarCoverHeight);assert.equal(tl.rows[tl.rows.indexOf(cover)+1].label,'16:00');const hike=tl.blocks.find(b=>b.schedule.id==='hike');assert.equal(hike.top+hike.height,cover.top+cover.height);});
await ok(()=>{const tl=cv3.calendarTimeline([ev('a','05:30','06:00'),ev('b','23:00','01:00'),ev('c','10:00','')]);assert.equal(tl.rows[0].label,'05:00');assert.equal(tl.end,'24:00');assert.deepEqual(tl.blocks.map(b=>[b.start,b.end]),[[330,360],[600,660],[1380,1440]]);});
await ok(()=>{const tl=cv3.calendarTimeline([ev('x','','')]);assert.equal(tl.blocks.length,0);assert.equal(tl.allDay.length,1);});
await ok(()=>{for(const b of cv3.calendarTimeline(day).blocks)assert.ok(b.height>=44);});
await ok(async()=>{let opened=null;const v=cv3.calendarTimelineView({events:day,info:s=>({clubName:'오르내림',typeName:s.id==='hike'?'산행':'',color:'#2F6B4F'}),onOpen:id=>{opened=id;}});const blocks=v.all(x=>x.className==='calendar-block');assert.equal(blocks.length,6);assert.ok(v.textContent.includes('종일'));const hike=blocks.find(b=>b.textContent.includes('hike'));assert.equal(hike.dataset.kind,'hike');assert.ok(hike.textContent.includes('07:00 – 16:00 · 오르내림'));assert.ok(hike.getAttribute('style').includes('--lanes:2'));await hike.click();assert.equal(opened,'hike');});
await ok(()=>{const v=cv3.calendarTimelineView({events:[ev('late','23:00','01:00')]});assert.ok(v.textContent.includes('23:00 – 24:00'));});
await ok(()=>assert.ok(readFileSync('moily-shell.mjs','utf8').includes("root.append(mode==='주간'?calendarTimelineView({")));

// ---------- 11-16-3c home calendar dots ----------
const home3c=await import('../moily-home.mjs?v=11-33-1');
await ok(()=>{const d={...homeData,activityTypes:[{id:'t1',clubId:'c1',name:'산행',color:'#BCA8E8'}]};const sm=home3c.homeSummary(d);assert.equal(home3c.homeDotColor(d,sm,{clubId:'c1',activityTypeId:'t1'}),'#BCA8E8');assert.equal(home3c.homeDotColor(d,sm,{clubId:'c1',activityTypeId:'none'}),'#2F6B4F');assert.equal(home3c.homeDotColor(d,sm,{clubId:'c2'}),'');});
await ok(()=>{const d={...homeData,activityTypes:[{id:'t1',clubId:'c1',name:'산행',color:'#BCA8E8'}]};const r=document.createElement('main');r.append(home3c.renderHome(d,{},null,{selected:dk(2)}));const day2=Number(dk(2).slice(8));const cell=r.find(x=>x.className==='moily-day'&&x.getAttribute('aria-label')===day2+'일, 일정 1개');assert.ok(cell);assert.equal(cell.find(y=>y.className==='calendar-dot').style.background,'#BCA8E8');});

// ---------- 11-16-4 year view ----------
const cv4=await import('../moily-calendar-view.mjs?v=11-29-8');
await ok(async()=>{let got=null;const b=cv4.calendarYearTile({month:11,count:4,colors:['#2F6B4F','#BCA8E8','#2F6B4F','x','#A5D8F3','#F4D36A','#123456'],current:true,selected:true,onSelect:m=>{got=m;}});assert.equal(b.textContent,'12월4개');assert.equal(b.getAttribute('aria-current'),'date');assert.equal(b.dataset.selected,'true');assert.equal(b.all(x=>x.className==='calendar-dot').length,4);assert.ok(b.getAttribute('aria-label').startsWith('12월, 일정 4개'));await b.click();assert.equal(got,11);});
await ok(()=>{const b=cv4.calendarYearTile({month:0});assert.equal(b.textContent,'1월—');assert.ok(b.getAttribute('aria-label').includes('일정 불러오는 중'));});
await ok(()=>{const g=cv4.calendarMonthGroups([{startDate:'2026-12-05'},{startDate:'2026-02-01'},{startDate:'2026-12-29'}]);assert.deepEqual(g.map(x=>x.label+':'+x.items.length),['2월:1','12월:2']);});
await ok(()=>{const js=readFileSync('moily-shell.mjs','utf8');assert.ok(js.includes('annual.append(calendarYearTile({'));assert.ok(js.includes("calEl('h3','calendar-month-group'"));});

// ---------- 11-17-1 동호회 → 모임 ----------
await ok(()=>{for(const f of readdirSync('.').filter(f=>/^moily-.*.(mjs|html)$/.test(f)))assert.ok(!readFileSync(f,'utf8').includes('동호회'),f);});
await ok(()=>assert.ok(readFileSync('moily-shell.mjs','utf8').includes("clubs:'모임'")));

// ---------- 11-17-2 나의 모임 list ----------
{
 const {renderClubs,clubNextSchedule}=await import('../moily-clubs.mjs?v=11-33-1');
 const icons172=await import('../moily-icons.mjs?v=11-29-6');
 const d=new Date(),k=n=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');};
 const data={clubs:[{id:'c1',name:'오르내림',category:'hiking',status:'active',isPrimary:true},{id:'c2',name:'주말 러닝',category:'running',status:'active'},{id:'c3',name:'옛 모임',status:'trashed'}],
  schedules:[{id:'s1',clubId:'c1',status:'planned',startDate:k(3),title:'봉래산'},{id:'s2',clubId:'c1',status:'planned',startDate:k(20),title:'지리산'},{id:'s3',clubId:'c1',status:'done',startDate:k(1),title:'끝난 일정'},{id:'s4',clubId:'c2',status:'planned',startDate:k(-5),title:'지난 일정'}],activities:[],goals:[]};
 const state={};const host=document.createElement('main');const draw=()=>host.replaceChildren(renderClubs(data,{hiking:{label:'등산',color:'#2F6B4F',icon:'hike',activities:['산행']}},state,draw,null,null,null,null,null,null));draw();
 const buttons=()=>host.all(x=>x.tagName==='BUTTON');
 await ok(()=>assert.ok(icons172.moilyIconNames.includes('crown')));
 await ok(()=>{const n=clubNextSchedule(data.schedules,'c1',d);assert.equal(n.schedule.id,'s1');assert.equal(n.soon,true);assert.equal(clubNextSchedule(data.schedules,'c2',d),null);assert.equal(clubNextSchedule([{clubId:'c1',status:'planned',startDate:k(9)}],'c1',d).soon,false);});
 await ok(()=>{const seg=host.find(x=>x.className==='calendar-segment clubs-segment');assert.deepEqual(seg.children.map(c=>c.textContent),['나의 모임','즐겨찾기','보관함']);assert.equal(seg.children[0].getAttribute('aria-pressed'),'true');});
 await ok(()=>{assert.ok(/나의 모임 [0-9]+개/.test(host.text));assert.ok(host.textContent.includes('다음 모임 '));assert.ok(host.textContent.includes('봉래산'));assert.ok(host.textContent.includes('예정된 모임 없음'));assert.ok(host.textContent.includes('예정 일정 2개'));assert.ok(!host.textContent.includes('옛 모임'));});
 await ok(()=>{assert.equal(host.all(x=>x.className==='clubs-soon-dot').length,1);assert.ok(host.find(x=>x.getAttribute?.('aria-label')==='대표 모임'));});
 await ok(()=>{for(const l of ['상세 보기','수정','보관하기','삭제하기'])assert.equal(buttons().filter(b=>b.textContent===l).length,0,l);});
 await ok(async()=>{const more=host.find(x=>x.getAttribute?.('aria-label')==='주말 러닝 메뉴');assert.equal(more.getAttribute('aria-expanded'),'false');await more.click();assert.equal(state.menuId,'c2');
  const menu=host.find(x=>x.className==='clubs-menu');assert.deepEqual(menu.children.map(c=>c.textContent),['수정','대표 모임으로 설정','즐겨찾기','보관하기','삭제하기']);
  await host.find(x=>x.getAttribute?.('aria-label')==='주말 러닝 메뉴').click();assert.equal(state.menuId,null);assert.equal(host.find(x=>x.className==='clubs-menu'),null);});
 await ok(async()=>{await host.find(x=>x.getAttribute?.('aria-label')==='오르내림 메뉴').click();assert.ok(!host.find(x=>x.className==='clubs-menu').textContent.includes('대표 모임으로 설정'));state.menuId=null;draw();});
 await ok(async()=>{const link=host.find(x=>x.className==='clubs-trash-link');assert.equal(link.textContent,'삭제한 모임 1');await link.click();assert.equal(state.filter,'trashed');assert.ok(host.textContent.includes('옛 모임'));assert.equal(host.find(x=>x.className==='clubs-start-banner'),null);state.filter='all';draw();});
 await ok(async()=>{const b=host.find(x=>x.className==='moily-button clubs-new-button');assert.ok(b.textContent.includes('새 모임 등록하기'));await b.click();assert.equal(state.creating,true);});
 await ok(()=>{const s=readFileSync('moily-shell.mjs','utf8');assert.ok(s.includes('clubAddTool()'));assert.ok(readFileSync('moily-shell.css','utf8').includes(':not(:has(.calendar-view,.clubs-list,.activity-tabs-page))'));});
}

// ---------- 11-17-3 모임 contrast ----------
{
 const css=readFileSync('moily-shell.css','utf8');
 await ok(()=>{assert.ok(css.includes('.moily .clubs-trash-link{color:var(--moily-text)}'));assert.ok(css.includes('.moily{--clubs-crown:#A86F0A;--clubs-soon:#D46A1C}'));assert.ok(css.includes('.moily[data-theme="dark"]{--clubs-crown:#E3A63E;--clubs-soon:#E8833A}'));});
 await ok(()=>assert.ok(readFileSync('moily-shell.css','utf8').includes('/* 11-17-3 contrast')));
}

// ---------- 11-18-1 기록 tabs and 나의 활동 ----------
{
 globalThis.window??={scrollTo(){}};
 const {renderActivity}=await import('../moily-activity.mjs?v=11-33-1');
 const icons181=await import('../moily-icons.mjs?v=11-29-6');
 const d=new Date(),k=n=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');};
 const data={clubs:[{id:'c1',name:'오르내림',category:'hiking',status:'active'}],
  activityTypes:[{id:'t1',clubId:'c1',name:'산행',color:'#2F6B4F',sortOrder:0},{id:'t2',clubId:'c1',name:'먹벙',color:'#E8833A',sortOrder:1},{id:'t3',clubId:'c1',name:'백패킹',color:'#5B7FD6',sortOrder:2}],
  schedules:[{id:'s1',clubId:'c1',title:'가덕도 여행',startDate:k(0),endDate:'2999-01-01',status:'completed'}],
  activities:[{id:'a1',clubId:'c1',activityTypeId:'t1',customValues:{completedDate:k(0)},scheduleId:'s1'},{id:'a2',clubId:'c1',activityTypeId:'t2',customValues:{completedDate:k(1)}},{id:'a3',clubId:'c1',activityTypeId:'t2',customValues:{completedDate:k(2)}},{id:'a4',clubId:'c1',activityTypeId:'t1',customValues:{completedDate:k(3)}},{id:'a5',clubId:'c1',activityTypeId:'t2',customValues:{completedDate:k(4)},deletedAt:1}],
  certifications:[{id:'x1',activityId:'a1',catalogId:'classic',targetId:'가덕도',status:'valid'}],goals:[]};
 const state={};const host=document.createElement('main');let view;const draw=()=>{view=renderActivity(data,state,draw,{});host.replaceChildren(view);};draw();
 const byClass=c=>host.all(x=>String(x.className||'').split(' ').includes(c));
 await ok(()=>assert.ok(icons181.moilyIconNames.includes('edit')));
 await ok(()=>{const seg=byClass('activity-segment')[0];assert.deepEqual(seg.children.map(c=>c.textContent),['나의 활동','인증·도전','목표','통계']);assert.equal(seg.children[0].getAttribute('aria-pressed'),'true');});
 await ok(()=>{assert.equal(view.tools.length,1);assert.equal(view.tools[0].getAttribute('aria-label'),'모임 필터');});
 await ok(()=>{assert.ok(host.textContent.includes('나의 활동 기록'));assert.ok(host.textContent.includes('지금까지의 도전과 성장이 여기에 있어요'));assert.ok(host.find(x=>x.getAttribute?.('aria-label')==='활동 기록하기'));});
 await ok(()=>{/* 11-33-2 type over club */assert.deepEqual(byClass('activity-quick-name-type').map(n=>n.textContent),['산행','먹벙','백패킹']);assert.ok(byClass('activity-quick-name-club').every(n=>n.textContent.length>0));});
 await ok(async()=>{await byClass('activity-quick-item')[0].click();assert.equal(state.creating,true);assert.deepEqual(state.createPreset,{clubId:'c1',activityTypeId:'t1'});state.creating=false;draw();assert.equal(state.createPreset,null);});
 await ok(()=>{const items=byClass('activity-summary-item').map(x=>x.textContent);assert.ok(items.some(x=>x.includes('먹벙')&&x.includes('2회')));assert.ok(items.some(x=>x.includes('산행')&&x.includes('2회')));});
 await ok(()=>{assert.equal(byClass('activity-record').length,3);const first=byClass('activity-record')[0];assert.ok(first.textContent.includes('가덕도 여행'));assert.ok(first.textContent.includes('인증 1'));assert.ok(first.textContent.includes(' ~ '));});
 await ok(async()=>{await host.find(x=>x.className==='activity-more-link').click();assert.equal(byClass('activity-record').length,4);});
 await ok(async()=>{const more=byClass('activity-record-more')[0];await more.click();assert.equal(state.menuId,'a1');assert.deepEqual(byClass('activity-record-menu')[0].children.map(c=>c.textContent),['수정','삭제']);await byClass('activity-record-menu')[0].children[0].click();assert.equal(state.editing,true);assert.equal(state.detailId,'a1');state.editing=false;state.detailId=null;draw();});
 await ok(()=>{const link=host.find(x=>x.className==='clubs-trash-link');assert.equal(link.textContent,'휴지통 1');});
 await ok(async()=>{await view.tools[0].click();assert.equal(state.filtersOpen,true);assert.ok(byClass('activity-filter-panel')[0]);state.filtersOpen=false;draw();});
 await ok(async()=>{for(const [label,key] of [['인증·도전','certs'],['목표','goals'],['통계','stats']]){await byClass('activity-segment')[0].children.find(c=>c.textContent===label).click();assert.equal(state.tab,key);assert.equal(byClass('activity-banner').length,0);}state.tab='activity';draw();});
 await ok(()=>assert.ok(readFileSync('moily-shell.css','utf8').includes(':not(:has(.calendar-view,.clubs-list,.activity-tabs-page))')));
 await ok(()=>{const css=readFileSync('moily-shell.css','utf8');assert.ok(css.includes('.moily .activity-type-tag{color:color-mix(in srgb,var(--type-color) 40%,var(--moily-text))}'));assert.ok(css.includes('.moily .activity-banner p,.moily .activity-banner h2{word-break:keep-all}'));});
}

// ---------- 11-18-2 목표 tab ----------
{
 const {renderActivity}=await import('../moily-activity.mjs?v=11-33-1');
 const icons182=await import('../moily-icons.mjs?v=11-29-6');
 const d=new Date(),day=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const data={clubs:[{id:'c1',name:'오르내림',category:'running',status:'active'}],activityTypes:[{id:'t1',clubId:'c1',name:'러닝'}],schedules:[],
  activities:[{id:'a1',clubId:'c1',activityTypeId:'t1',customValues:{completedDate:day},actualDistance:742}],
  certifications:[{id:'x1',catalogId:'island',targetId:'가덕도',status:'valid',certifiedAt:d,clubId:'c1'}],
  goals:[{id:'g1',title:'섬앤산 30좌',metricType:'cert-island',period:'all',targetValue:30},{id:'g2',title:'연간 러닝 1,000km',metricType:'distance',period:'all',clubId:'c1',targetValue:1000},{id:'g3',title:'첫 기록',metricType:'count',period:'all',targetValue:1}],
  preferences:{primaryGoalId:'g2'}};
 const state={tab:'goals'};const host=document.createElement('main');const draw=()=>host.replaceChildren(renderActivity(data,state,draw,{}));draw();
 const byClass=c=>host.all(x=>String(x.className||'').split(' ').includes(c));
 await ok(()=>assert.ok(icons182.moilyIconNames.includes('check')));
 await ok(()=>{assert.ok(host.textContent.includes('목표 관리'));assert.ok(byClass('goal-add')[0].textContent.includes('목표 추가'));});
 await ok(()=>{const rows=byClass('goal-row');assert.deepEqual(rows.map(r=>r.getAttribute('aria-label').split(',')[0]),['연간 러닝 1','섬앤산 30좌','첫 기록']);assert.ok(rows[2].className.includes('is-done'));assert.equal(byClass('goal-done-mark').length,1);});
 await ok(()=>{const rows=byClass('goal-row');assert.ok(rows[0].textContent.includes('대표'));assert.ok(rows[0].textContent.includes('742 / 1,000'));assert.ok(rows[1].textContent.includes('1 / 30'));assert.equal(byClass('goal-row-fill')[1].getAttribute('style'),'width:3%');});
 await ok(()=>{assert.ok(!host.textContent.includes('명예의 전당'));assert.ok(!host.textContent.includes('목표 및 인증 보기'));});
 await ok(async()=>{await byClass('goal-add')[0].click();assert.equal(state.goalCreating,true);assert.ok(host.textContent.includes('목표 만들기'));assert.ok(host.find(x=>x.tagName==='BUTTON'&&x.textContent==='‹ 목표'));await host.find(x=>x.tagName==='BUTTON'&&x.textContent==='‹ 목표').click();assert.equal(state.goalCreating,false);assert.ok(host.textContent.includes('목표 관리'));});
 await ok(async()=>{const s={tab:'goals'};const h=document.createElement('main');h.append(renderActivity(data,s,()=>{},{}));await h.all(x=>String(x.className||'').split(' ').includes('goal-row'))[1].click();assert.equal(s.goalEdit,'g1');});
 await ok(()=>{const s={goals:true};const h=document.createElement('main');h.append(renderActivity(data,s,()=>{},{}));assert.equal(s.tab,'goals');assert.equal(s.goals,false);assert.ok(h.textContent.includes('목표 관리'));});
}

// 11-18-2a
await ok(()=>assert.ok(readFileSync('moily-shell.css','utf8').includes('.moily .activity-segment{max-width:none}')));
// ---------- 11-18-3 인증 tab ----------
{
 const {renderActivity,certificationOverview}=await import('../moily-activity.mjs?v=11-33-1');
 const today='2026-12-01';
 const data={clubs:[{id:'c1',name:'오르내림',category:'hiking',status:'active'},{id:'c2',name:'러닝',category:'running',status:'active'}],activityTypes:[],
  activities:[{id:'a1',clubId:'c1',scheduleId:'s0',customValues:{completedDate:'2026-11-22'}},{id:'a2',clubId:'c1',customValues:{completedDate:'2026-10-03'},deletedAt:1}],
  schedules:[{id:'s0',clubId:'c1',title:'가덕도 산행',startDate:'2026-11-22',status:'completed'},
   {id:'s1',clubId:'c1',title:'부산 봉래산',startDate:'2026-12-05',status:'planned',customValues:{certificationType:'섬앤산',certificationTarget:'봉래산, 가덕도'}},
   {id:'s2',clubId:'c1',title:'지난 일정',startDate:'2026-11-01',status:'planned',customValues:{certificationType:'섬앤산',certificationTarget:'욕지도'}},
   {id:'s3',clubId:'c1',title:'설악산',startDate:'2026-12-20',status:'planned',customValues:{certificationType:'100대 명산',certificationTarget:'설악산'}}],
  challenges:[{id:'classic',templateId:'classic',catalogId:'classic',field:'hike',title:'100대 명산',goal:100,sortOrder:1,status:'active',version:1},{id:'plus',templateId:'plus',catalogId:'plus',field:'hike',title:'100+',goal:114,sortOrder:2,status:'active',version:1},{id:'island',templateId:'island',catalogId:'island',field:'hike',title:'섬앤산',goal:100,sortOrder:3,status:'active',version:1}],certifications:[{id:'x1',catalogId:'island',targetId:'가덕도',status:'valid',activityId:'a1',certifiedAt:new Date(2026,10,22),clubId:'c1'},{id:'x2',catalogId:'island',targetId:'금오산',status:'valid',activityId:'a2',certifiedAt:new Date(2026,9,3),clubId:'c1'},{id:'x3',catalogId:'island',targetId:'취소',status:'void',clubId:'c1'}],goals:[]};
 const o=certificationOverview(data,{today});
 await ok(()=>{assert.deepEqual(o.map(x=>[x.id,x.label,x.goal,x.count]),[['classic','100대 명산',100,0],['plus','100+ 명산',114,0],['island','섬앤산',100,2]]);});
 await ok(()=>{const i=o[2];assert.deepEqual(i.done.map(x=>[x.target,x.day,x.title,x.activityId]),[['가덕도','2026-11-22','가덕도 산행','a1'],['금오산','2026-10-03','',null]]);});
 await ok(()=>{assert.deepEqual(o[2].planned.map(x=>[x.target,x.day,x.scheduleId]),[['봉래산','2026-12-05','s1']]);assert.deepEqual(o[0].planned.map(x=>x.target),['설악산']);});
 await ok(()=>assert.equal(certificationOverview(data,{clubId:'c2',today})[2].count,0));
 const opened=[];const state={tab:'certs'};const host=document.createElement('main');const live={...data,schedules:data.schedules.map(s=>s.status==='planned'&&s.startDate>=today?{...s,startDate:'2999'+s.startDate.slice(4)}:s)};const draw=()=>host.replaceChildren(renderActivity(live,state,draw,{openSchedule:id=>opened.push(id)}));draw();
 const byClass=c=>host.all(x=>String(x.className||'').split(' ').includes(c));
 await ok(()=>{const cats=byClass('cert-catalog');assert.equal(cats.length,3);assert.equal(cats[0].getAttribute('aria-pressed'),'true');assert.ok(cats[2].textContent.includes('2 / 100'));});
 await ok(async()=>{await byClass('cert-catalog')[2].click();const hero=byClass('cert-hero')[0];assert.ok(hero.textContent.includes('섬앤산'));assert.ok(hero.textContent.includes('2% 달성 · 남은 곳 98곳'));});
 await ok(async()=>{assert.ok(host.textContent.includes('예정된 인증'));const row=host.find(x=>x.getAttribute?.('aria-label')?.startsWith('봉래산,'));assert.ok(row.textContent.includes('12.05('));assert.ok(row.textContent.includes(') · 부산 봉래산'));await row.click();assert.deepEqual(opened,['s1']);});
 await ok(async()=>{const row=host.find(x=>x.getAttribute?.('aria-label')?.startsWith('가덕도,'));assert.ok(row.textContent.includes('2026.11.22 · 가덕도 산행'));const gone=host.find(x=>x.getAttribute?.('aria-label')?.startsWith('금오산,'));assert.equal(gone.disabled,true);await row.click();assert.equal(state.detailId,'a1');state.detailId=null;draw();});
 await ok(async()=>{await byClass('cert-catalog')[0].click();assert.equal(state.certCatalog,'classic');assert.ok(host.textContent.includes('아직 인증한 곳이 없어요.'));assert.ok(host.textContent.includes('설악산'));});
 await ok(async()=>{await byClass('cert-catalog')[1].click();assert.ok(host.textContent.includes('캘린더에 예정된 100+ 명산 인증 일정이 없어요.'));});
 await ok(()=>{const s=readFileSync('moily-shell.mjs','utf8');assert.ok(s.includes("openSchedule:id=>{pendingDetail=id;pendingDetailFrom='activity';location.hash='calendar';}"));assert.ok(s.includes("from==='activity'?'‹ 기록'"));});
}

// 11-18-3a: empty 인증 대상 → the schedule title; no repeated title
{
 const {certificationOverview}=await import('../moily-activity.mjs?v=11-33-1');
 const data={challenges:[{id:'classic',templateId:'classic',catalogId:'classic',field:'hike',title:'100대 명산',goal:100,sortOrder:1,status:'active'}],activities:[{id:'a1',clubId:'c1',scheduleId:'s0',customValues:{completedDate:'2026-10-24'}}],schedules:[{id:'s0',clubId:'c1',title:'치악산',startDate:'2026-10-24',status:'completed'},{id:'s1',clubId:'c1',title:'팔봉산',startDate:'2026-12-05',endDate:'2026-12-06',status:'planned',customValues:{certificationType:'100대 명산',certificationTarget:''}},{id:'s2',clubId:'c1',title:'연인산 · 명지산',startDate:'2026-12-12',status:'planned',customValues:{certificationType:'100대 명산'}}],certifications:[{id:'x1',catalogId:'classic',targetId:'치악산',status:'valid',activityId:'a1',certifiedAt:new Date(2026,9,24)}]};
 const o=certificationOverview(data,{today:'2026-12-01'})[0];
 await ok(()=>{assert.deepEqual(o.planned.map(x=>[x.target,x.guess]),[['팔봉산',true]]);});
 await ok(()=>{const s=readFileSync('moily-activity.mjs','utf8');assert.ok(s.includes("c.title!==c.target&&c.title"));assert.ok(s.includes("p.title!==p.target&&p.title"));});
}
await ok(()=>assert.ok(readFileSync('moily-shell.css','utf8').includes('.activity-more-link{min-width:44px;justify-content:center}')));
console.log(n+' design assertions passed');
process.exit(0);
