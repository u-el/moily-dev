import {button} from './moily-components.mjs';

/* 11-9-1 activity records: list, monthly summary, manual entry. */
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
const pad=n=>String(n).padStart(2,'0');
const localDate=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const activityDate=a=>a.customValues?.completedDate||(a.completedAt?.toDate?localDate(a.completedAt.toDate()):a.completedAt instanceof Date?localDate(a.completedAt):'');
const formatDuration=m=>m>=60?Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':''):m+'분';
const formatNumber=n=>Number(n).toLocaleString('ko-KR');

function field(parent,label,name,kind,value='',required=false){
 const l=el('label','schedule-field'),n=el(kind==='select'?'select':kind==='textarea'?'textarea':'input','');
 if(kind!=='select'&&kind!=='textarea')n.type=kind;n.name=name;n.required=required;n.value=value;
 l.append(el('span','',label),n);parent.append(l);return n;
}
function options(select,rows){const v=select.value;select.replaceChildren(...rows.map(([value,label])=>{const o=el('option','',label);o.value=value;return o;}));if(rows.some(([x])=>x===v))select.value=v;}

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

 const filter=el('select','');filter.setAttribute('aria-label','동호회 필터');
 options(filter,[['','전체 동호회'],...clubs.map(c=>[c.id,c.name])]);filter.value=state.clubFilter||'';
 filter.onchange=()=>{state.clubFilter=filter.value;refresh();};
 root.append(filter);

 const month=localDate(new Date()).slice(0,7),monthly=rows.filter(a=>a.date.startsWith(month));
 const distance=monthly.reduce((t,a)=>t+(Number.isFinite(a.actualDistance)?a.actualDistance:0),0);
 const minutes=monthly.reduce((t,a)=>t+(Number.isFinite(a.actualDuration)?a.actualDuration:0),0);
 const summary=el('section','moily-panel moily-stack activity-summary');
 summary.append(el('h3','moily-card-title','이번 달 활동'),el('p','',monthly.length+'회'+(distance?' · '+formatNumber(Math.round(distance*10)/10)+'km':'')+(minutes?' · '+formatDuration(minutes):'')));
 root.append(summary);

 root.append(button('+ 활동 기록',{disabled:!clubs.length,onClick:()=>{state.creating=true;state.message='';refresh();}}));
 if(!clubs.length)root.append(el('p','moily-caption','활동을 기록하려면 먼저 동호회를 만들어 주세요.'));
 if(state.message){const m=el('p','moily-caption',state.message);m.setAttribute('role','status');root.append(m);}

 if(!rows.length)root.append(el('p','moily-panel','아직 기록한 활동이 없어요.'));
 const list=el('div','moily-stack');
 for(const a of rows){
  const card=el('article','moily-panel moily-stack activity-card');
  card.append(el('p','moily-caption',a.date+' · '+clubName(a.clubId)),el('h3','moily-card-title',typeName(a)));
  const facts=[Number.isFinite(a.actualDistance)&&formatNumber(a.actualDistance)+'km',Number.isFinite(a.actualDuration)&&formatDuration(a.actualDuration),Number.isFinite(a.actualCost)&&formatNumber(a.actualCost)+'원'].filter(Boolean);
  if(facts.length)card.append(el('p','',facts.join(' · ')));
  if(a.review)card.append(el('p','activity-review',a.review));
  list.append(card);
 }
 root.append(list);
 return root;
}

function renderForm(data,clubs,state,refresh,create){
 const root=el('section','moily-stack activity-form');
 const form=el('form','moily-stack');form.noValidate=false;
 root.append(button('‹ 활동 기록',{variant:'secondary',onClick:()=>{if(state.busy)return;state.creating=false;refresh();}}),el('h2','moily-heading','활동 기록하기'),form);
 const club=field(form,'동호회 *','clubId','select','',true),type=field(form,'활동 유형 *','activityTypeId','select','',true);
 options(club,clubs.map(c=>[c.id,c.name]));if(state.clubFilter&&clubs.some(c=>c.id===state.clubFilter))club.value=state.clubFilter;
 const updateTypes=()=>options(type,(data.activityTypes||[]).filter(t=>t.clubId===club.value&&!t.isHidden&&!t.deletedAt).sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0)).map(t=>[t.id,t.name]));
 club.onchange=updateTypes;updateTypes();
 const today=localDate(new Date());
 const date=field(form,'활동 날짜 *','completedDate','date',today,true);date.max=today;
 const distance=field(form,'거리 (km)','actualDistance','number');distance.min='0';distance.max='100000';distance.step='0.01';
 const duration=field(form,'소요 시간 (분)','actualDuration','number');duration.min='0';duration.max='10000';duration.step='1';
 const cost=field(form,'비용 (원)','actualCost','number');cost.min='0';cost.max='1000000000';cost.step='1';
 const review=field(form,'후기','review','textarea');review.maxLength=3000;
 const msg=el('p','');msg.setAttribute('role','status');
 const save=button('기록 저장',{variant:'primary'});save.type='submit';form.append(msg,save);
 const id=crypto.randomUUID();
 form.onsubmit=async e=>{
  e.preventDefault();if(state.busy)return;
  if(!type.value){msg.textContent='활동 유형을 선택해 주세요. 동호회에 활동 유형이 없다면 동호회 관리에서 추가해 주세요.';return;}
  if(date.value>today){msg.textContent='오늘 이후 날짜는 기록할 수 없어요.';return;}
  const draft={...Object.fromEntries(new FormData(form)),id};
  state.busy=true;save.disabled=true;msg.textContent='저장 중…';
  try{await create(draft);state.busy=false;state.creating=false;state.message='활동을 기록했어요.';state.clubFilter=state.clubFilter&&state.clubFilter!==draft.clubId?'':state.clubFilter;refresh();}
  catch{state.busy=false;save.disabled=false;msg.textContent='저장하지 못했어요. 입력값과 연결 상태를 확인해 주세요.';}
 };
 return root;
}
