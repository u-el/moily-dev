import {button} from './moily-components.mjs';

/* 11-9-1 activity records, following Figma V2/07 (activity) and V2/14 (activity completion). */
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
const pad=n=>String(n).padStart(2,'0');
const localDate=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const activityDate=a=>a.customValues?.completedDate||(a.completedAt?.toDate?localDate(a.completedAt.toDate()):a.completedAt instanceof Date?localDate(a.completedAt):'');
const formatDuration=m=>m>=60?Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':''):m+'분';
const formatNumber=n=>Number(n).toLocaleString('ko-KR');
const RECENT=5;

function field(parent,label,name,kind,value='',required=false){
 const l=el('label','schedule-field'),n=el(kind==='select'?'select':kind==='textarea'?'textarea':'input','');
 if(kind!=='select'&&kind!=='textarea')n.type=kind;n.name=name;n.required=required;n.value=value;
 l.append(el('span','',label),n);parent.append(l);return n;
}
function options(select,rows){const v=select.value;select.replaceChildren(...rows.map(([value,label])=>{const o=el('option','',label);o.value=value;return o;}));if(rows.some(([x])=>x===v))select.value=v;}

function monthlyChart(rows){
 const now=new Date(),months=[];
 for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);months.push({key:d.getFullYear()+'-'+pad(d.getMonth()+1),label:(d.getMonth()+1)+'월'});}
 for(const m of months)m.count=rows.filter(a=>a.date.startsWith(m.key)).length;
 const max=Math.max(1,...months.map(m=>m.count));
 const panel=el('section','moily-panel moily-stack');panel.append(el('h3','moily-card-title','월별 활동'));
 const chart=el('div','activity-chart');chart.setAttribute('role','img');chart.setAttribute('aria-label','최근 6개월 활동 횟수: '+months.map(m=>m.label+' '+m.count+'회').join(', '));
 for(const [i,m] of months.entries()){
  const col=el('div','activity-chart-col'),bar=el('div','activity-chart-bar'+(i===months.length-1?' is-current':''));
  bar.style.height=Math.max(4,Math.round(m.count/max*100))+'%';bar.title=m.label+' '+m.count+'회';
  const track=el('div','activity-chart-track');track.append(bar);col.append(el('span','activity-chart-count',m.count?String(m.count):''),track,el('span','activity-chart-label',m.label));chart.append(col);
 }
 panel.append(chart);return panel;
}

export function renderActivity(data,state,refresh,create){
 const root=el('section','moily-stack activity-page');
 const clubs=Array.isArray(data.clubs)?data.clubs.filter(c=>c.status==='active'&&!c.deletedAt):null;
 const ready=clubs&&Array.isArray(data.activities)&&Array.isArray(data.activityTypes);
 if(data.errors?.activities||data.errors?.clubs){root.append(el('p','moily-panel','활동 기록을 불러오지 못했어요. 연결 상태를 확인해 주세요.'));return root;}
 if(!ready){root.append(el('p','moily-caption','활동 기록을 불러오는 중…'));return root;}
 if(state.creating)return renderForm(data,clubs,state,refresh,create);

 const clubName=id=>(data.clubs||[]).find(c=>c.id===id)?.name||'동호회 미정';
 const typeName=a=>(data.activityTypes||[]).find(t=>t.id===a.activityTypeId&&t.clubId===a.clubId)?.name||'활동';
 if(state.clubFilter&&!clubs.some(c=>c.id===state.clubFilter))state.clubFilter='';
 const rows=data.activities.filter(a=>!a.deletedAt&&a.status!=='cancelled'&&(!state.clubFilter||a.clubId===state.clubFilter))
  .map(a=>({...a,date:activityDate(a)})).filter(a=>a.date).sort((a,b)=>b.date.localeCompare(a.date)||String(b.id).localeCompare(String(a.id)));
 const goals=Array.isArray(data.goals)?data.goals.filter(g=>!g.deletedAt&&g.status!=='archived'&&(!state.clubFilter||g.clubId===state.clubFilter)):[];

 const filter=el('select','activity-filter');filter.setAttribute('aria-label','동호회 필터');
 options(filter,[['','전체 동호회'],...clubs.map(c=>[c.id,c.name])]);filter.value=state.clubFilter||'';
 filter.onchange=()=>{state.clubFilter=filter.value;state.showAll=false;refresh();};
 root.append(filter);

 const month=localDate(new Date()).slice(0,7),monthly=rows.filter(a=>a.date.startsWith(month));
 const distance=monthly.reduce((t,a)=>t+(Number.isFinite(a.actualDistance)?a.actualDistance:0),0);
 const minutes=monthly.reduce((t,a)=>t+(Number.isFinite(a.actualDuration)?a.actualDuration:0),0);
 const hero=el('section','schedule-detail-hero moily-stack activity-hero');
 hero.append(el('h3','','작은 발걸음, 커다란 성취.'),el('p','','활동 '+rows.length+' · 목표 '+goals.length));
 hero.append(el('p','activity-hero-month','이번 달 '+monthly.length+'회'+(distance?' · '+formatNumber(Math.round(distance*10)/10)+'km':'')+(minutes?' · '+formatDuration(minutes):'')));
 root.append(hero,monthlyChart(rows));

 if(state.message){const m=el('p','moily-caption',state.message);m.setAttribute('role','status');root.append(m);}

 const recent=el('section','moily-panel moily-stack');recent.append(el('h3','moily-card-title','최근 활동'));
 if(!rows.length)recent.append(el('p','moily-caption','아직 기록한 활동이 없어요.'));
 for(const a of state.showAll?rows:rows.slice(0,RECENT)){
  const item=el('article','activity-item moily-stack');
  item.append(el('p','activity-item-title',clubName(a.clubId)+' · '+typeName(a)));const linked=a.scheduleId&&(data.schedules||[]).find(s=>s.id===a.scheduleId);if(linked)item.append(el('p','',linked.title));
  const facts=[Number.isFinite(a.actualDistance)&&formatNumber(a.actualDistance)+'km',Number.isFinite(a.actualDuration)&&formatDuration(a.actualDuration),Number.isFinite(a.actualCost)&&formatNumber(a.actualCost)+'원'].filter(Boolean);
  item.append(el('p','moily-caption',[a.date.slice(5).replace('-','월 ').replace(/^0/,'')+'일',...facts].join(' · ')));
  if(a.review)item.append(el('p','activity-review',a.review));
  recent.append(item);
 }
 if(rows.length>RECENT)recent.append(button(state.showAll?'접기':'전체 '+rows.length+'개 보기',{variant:'secondary',onClick:()=>{state.showAll=!state.showAll;refresh();}}));
 root.append(recent);

 root.append(button('활동 기록하기',{variant:'primary',disabled:!clubs.length,onClick:()=>{state.creating=true;state.message='';refresh();}}));
 if(!clubs.length)root.append(el('p','moily-caption','활동을 기록하려면 먼저 동호회를 만들어 주세요.'));
 return root;
}

function renderForm(data,clubs,state,refresh,create){
 const root=el('section','moily-stack activity-form');
 const form=el('form','moily-stack');
 root.append(button('‹ 활동 기록',{variant:'secondary',onClick:()=>{if(state.busy)return;state.creating=false;refresh();}}),el('h2','moily-heading','활동 기록하기'),form);
 const basic=el('section','moily-panel moily-stack');form.append(basic);
 const club=field(basic,'동호회 *','clubId','select','',true),type=field(basic,'활동 유형 *','activityTypeId','select','',true);
 options(club,clubs.map(c=>[c.id,c.name]));if(state.clubFilter&&clubs.some(c=>c.id===state.clubFilter))club.value=state.clubFilter;
 const updateTypes=()=>options(type,(data.activityTypes||[]).filter(t=>t.clubId===club.value&&!t.isHidden&&!t.deletedAt).sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0)).map(t=>[t.id,t.name]));
 club.onchange=updateTypes;updateTypes();
 const today=localDate(new Date());
 const date=field(basic,'활동 날짜 *','completedDate','date',today,true);date.max=today;

 const measure=el('section','moily-panel moily-stack');form.append(measure);
 const distance=field(measure,'이동 거리 (km)','actualDistance','number');distance.min='0';distance.max='100000';distance.step='0.01';distance.placeholder='km';
 const time=el('fieldset','activity-duration');time.append(el('legend','','소요 시간'));measure.append(time);
 const hours=field(time,'시간','durationHours','number');hours.min='0';hours.max='166';hours.step='1';hours.placeholder='시간';
 const mins=field(time,'분','durationMinutes','number');mins.min='0';mins.max='59';mins.step='1';mins.placeholder='분';

 const more=el('details','moily-panel moily-stack');more.append(el('summary','','후기 · 경비'));form.append(more);
 const review=field(more,'후기','review','textarea');review.maxLength=3000;
 const cost=field(more,'경비 (원)','actualCost','number');cost.min='0';cost.max='1000000000';cost.step='1';

 const msg=el('p','');msg.setAttribute('role','status');
 const save=button('기록 저장',{variant:'primary'});save.type='submit';form.append(msg,save);
 const id=crypto.randomUUID();
 form.onsubmit=async e=>{
  e.preventDefault();if(state.busy)return;
  if(!type.value){msg.textContent='활동 유형을 선택해 주세요. 동호회에 활동 유형이 없다면 동호회 관리에서 추가해 주세요.';return;}
  if(date.value>today){msg.textContent='오늘 이후 날짜는 기록할 수 없어요.';return;}
  const {durationHours,durationMinutes,...values}=Object.fromEntries(new FormData(form));
  const total=durationHours===''&&durationMinutes===''?'':Number(durationHours||0)*60+Number(durationMinutes||0);
  const draft={...values,actualDuration:total,id};
  state.busy=true;save.disabled=true;msg.textContent='저장 중…';
  try{await create(draft);state.busy=false;state.creating=false;state.showAll=false;state.message='활동을 기록했어요.';if(state.clubFilter&&state.clubFilter!==draft.clubId)state.clubFilter='';refresh();}
  catch{state.busy=false;save.disabled=false;msg.textContent='저장하지 못했어요. 입력값과 연결 상태를 확인해 주세요.';}
 };
 return root;
}

/* 11-9-2 schedule completion (Figma V2/14). Certification types follow the previous app: 100대 명산, 100플러스 명산, 섬앤산; any other text is a custom catalog without a fixed goal. */
const CATALOGS=[{id:'classic',label:'100대 명산',goal:100,names:['100대 명산','100대명산']},{id:'plus',label:'100플러스 명산',goal:114,names:['100플러스 명산','100+ 명산','100플러스','100+']},{id:'island',label:'섬앤산',goal:100,names:['섬앤산','섬&산']}];
export function certificationCatalog(text){
 const t=String(text||'').trim();if(!t)return null;
 const known=CATALOGS.find(c=>c.names.some(n=>n.replace(/\s/g,'')===t.replace(/\s/g,'')));
 return known?{id:known.id,label:known.label,goal:known.goal}:{id:t.slice(0,200),label:t.slice(0,200),goal:null};
}
export function certificationTargets(text){return [...new Set(String(text||'').split(/[,·\n\/]+/).map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean))].slice(0,50).map(x=>x.slice(0,200));}

export function renderCompletion(data,schedule,{onBack,onSave}){
 const root=el('section','moily-stack activity-form activity-completion');
 const cv=schedule.customValues||{},catalog=certificationCatalog(cv.certificationType),targets=catalog?certificationTargets(cv.certificationTarget):[];
 const certified=new Set((data.certifications||[]).filter(c=>catalog&&c.catalogId===catalog.id&&c.status==='valid'&&!c.deletedAt).map(c=>c.targetId));
 root.append(button('‹ 일정 상세',{variant:'secondary',onClick:()=>{if(!form.dataset.busy)onBack();}}),el('h2','moily-heading','활동 완료'));
 const hero=el('section','schedule-detail-hero moily-stack');hero.append(el('h3','',schedule.title||'일정'),el('p','',targets.length?'실제 인증 항목 선택':schedule.startDate+(schedule.endDate&&schedule.endDate!==schedule.startDate?' ~ '+schedule.endDate:'')));root.append(hero);
 const form=el('form','moily-stack');root.append(form);

 const boxes=[];let none=null,projection=null;
 if(targets.length){
  const panel=el('section','moily-panel moily-stack activity-cert');panel.append(el('h3','moily-card-title','실제 인증 항목'));
  for(const name of targets){
   const label=el('label','activity-check'),box=el('input','');box.type='checkbox';box.checked=!certified.has(name);box.disabled=certified.has(name);
   label.append(box,el('span','',name+(certified.has(name)?' (이미 인증)':'')));panel.append(label);boxes.push({box,name});
  }
  const noneLabel=el('label','activity-check');none=el('input','');none.type='checkbox';noneLabel.append(none,el('span','','인증 없이 활동만 기록'));panel.append(noneLabel);
  form.append(panel);
  projection=el('section','moily-panel moily-stack activity-projection');form.append(projection);
 }
 function updateProjection(){
  for(const {box,name} of boxes)if(!certified.has(name)){box.disabled=none.checked;if(none.checked)box.checked=false;}
  if(!projection)return;
  const next=certified.size+boxes.filter(x=>x.box.checked&&!certified.has(x.name)).length;
  projection.replaceChildren(el('p','moily-caption',catalog.label+' 예상 진행률'),el('p','activity-projection-value',certified.size+' → '+next+(catalog.goal?' / '+catalog.goal:'개')));
  if(catalog.goal){const bar=el('progress','moily-progress');bar.max=catalog.goal;bar.value=Math.min(next,catalog.goal);bar.setAttribute('aria-label',catalog.label+' 진행률');projection.append(bar);}
 }
 for(const {box} of boxes)box.addEventListener('change',()=>{if(box.checked&&none)none.checked=false;updateProjection();});
 if(none)none.addEventListener('change',updateProjection);
 updateProjection();

 const today=localDate(new Date()),end=schedule.endDate||schedule.startDate;
 const measure=el('section','moily-panel moily-stack');form.append(measure);
 const date=field(measure,'활동 날짜 *','completedDate','date',end&&end<today?end:today,true);date.max=today;
 const plannedDistance=parseFloat(String(cv.distance||'').replace(/[^\d.]/g,''));
 const distance=field(measure,'이동 거리 (km)','actualDistance','number',Number.isFinite(plannedDistance)?String(plannedDistance):'');distance.min='0';distance.max='100000';distance.step='0.01';distance.placeholder='km';
 const time=el('fieldset','activity-duration');time.append(el('legend','','소요 시간'));measure.append(time);
 const hours=field(time,'시간','durationHours','number');hours.min='0';hours.max='166';hours.step='1';hours.placeholder='시간';
 const mins=field(time,'분','durationMinutes','number');mins.min='0';mins.max='59';mins.step='1';mins.placeholder='분';
 const more=el('details','moily-panel moily-stack');more.append(el('summary','','후기 · 경비'));form.append(more);
 const review=field(more,'후기','review','textarea');review.maxLength=3000;
 const cost=field(more,'경비 (원)','actualCost','number');cost.min='0';cost.max='1000000000';cost.step='1';
 const msg=el('p','');msg.setAttribute('role','status');
 const save=button('기록 저장',{variant:'primary'});save.type='submit';form.append(msg,save);
 const id=crypto.randomUUID();
 form.onsubmit=async e=>{
  e.preventDefault();if(form.dataset.busy)return;
  if(date.value>today){msg.textContent='오늘 이후 날짜는 기록할 수 없어요.';return;}
  const {durationHours,durationMinutes,...values}=Object.fromEntries(new FormData(form));
  const total=durationHours===''&&durationMinutes===''?'':Number(durationHours||0)*60+Number(durationMinutes||0);
  const draft={...values,actualDuration:total,id,clubId:schedule.clubId,activityTypeId:schedule.activityTypeId};
  const certs=boxes.filter(x=>x.box.checked&&!certified.has(x.name)).map(x=>({catalogId:catalog.id,targetId:x.name}));
  form.dataset.busy='1';save.disabled=true;msg.textContent='저장 중…';
  try{await onSave(draft,certs);}
  catch{delete form.dataset.busy;save.disabled=false;msg.textContent='저장하지 못했어요. 일정이 변경되었거나 동호회·활동 유형을 사용할 수 없는 상태일 수 있어요.';}
 };
 return root;
}
