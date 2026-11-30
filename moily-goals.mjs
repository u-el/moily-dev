import {button} from './moily-components.mjs';

/* 11-9-4 goals and certifications (Figma V2/13). Progress is computed here from activities and certifications. */
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
const pad=n=>String(n).padStart(2,'0');
const localDate=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const toDate=v=>v?.toDate?v.toDate():v instanceof Date?v:null;
const activityDay=a=>a.customValues?.completedDate||(toDate(a.completedAt)?localDate(toDate(a.completedAt)):'');
const formatNumber=n=>Number(n).toLocaleString('ko-KR',{maximumFractionDigits:1});

export const GOAL_METRICS=[['count','활동 횟수','회'],['distance','이동 거리','km'],['duration','활동 시간','시간'],['cert-classic','100대 명산 인증','개',100,'classic'],['cert-plus','100플러스 명산 인증','개',114,'plus'],['cert-island','섬앤산 인증','개',100,'island']];
const PERIODS=[['month','이번 달'],['year','올해'],['all','전체 기간']];
const metricOf=g=>GOAL_METRICS.find(m=>m[0]===g.metricType)||GOAL_METRICS[0];

export function goalProgress(goal,data){
 const now=localDate(new Date()),prefix=goal.period==='month'?now.slice(0,7):goal.period==='year'?now.slice(0,4):'';
 const inClub=x=>!goal.clubId||x.clubId===goal.clubId;
 const metric=metricOf(goal);let value=0,last=null;
 if(metric[4]){
  for(const c of data.certifications||[]){
   const day=toDate(c.certifiedAt)?localDate(toDate(c.certifiedAt)):'';
   if(c.catalogId!==metric[4]||c.status!=='valid'||c.deletedAt||!inClub(c)||!day.startsWith(prefix))continue;
   value++;if(!last||day>=last.day)last={day,label:c.targetId};
  }
 }else{
  for(const a of data.activities||[]){
   const day=activityDay(a);
   if(a.deletedAt||a.status==='cancelled'||!inClub(a)||!day||!day.startsWith(prefix))continue;
   value+=goal.metricType==='count'?1:goal.metricType==='distance'?(Number.isFinite(a.actualDistance)?a.actualDistance:0):(Number.isFinite(a.actualDuration)?a.actualDuration/60:0);
   if(!last||day>=last.day)last={day,label:''};
  }
 }
 const current=Math.round(((Number(goal.baseline)||0)+value)*10)/10,target=Number(goal.targetValue)||1;
 return {current,target,ratio:Math.min(1,current/target),done:current>=target,unit:metric[2],last,metric};
}

/* Goals whose stored achievement no longer matches computed progress. Runs only when every source collection is loaded. */
export function goalAchievementChanges(data){
 if(!['goals','activities','certifications'].every(k=>Array.isArray(data[k])&&!data.errors?.[k]))return [];
 const out=[];
 for(const g of data.goals){
  if(g.deletedAt||!Number.isSafeInteger(g.version))continue;
  const p=goalProgress(g,data);
  if(p.done&&g.achievedAt==null)out.push({goal:g,snapshot:{value:p.current,target:p.target,label:p.last?.label||''}});
  else if(!p.done&&g.achievedAt!=null)out.push({goal:g,snapshot:null});
 }
 return out;
}
const primaryId=data=>data.preferences?.primaryGoalId||null;

/* Compact progress card for home and club screens. */
export function goalProgressCard(goal,data,{caption='',href=''}={}){
 const p=goalProgress(goal,data),card=el(href?'a':'article','moily-panel moily-stack goal-card');if(href){card.href=href;card.dataset.intent='goals';}
 if(caption)card.append(el('span','moily-caption',caption));
 card.append(el('span','goal-card-title',goal.title),el('span','goal-value',formatNumber(p.current)+' / '+formatNumber(p.target)+' '+p.unit));
 const bar=el('progress','moily-progress');bar.max=p.target;bar.value=Math.min(p.current,p.target);bar.setAttribute('aria-label',goal.title+' 진행률 '+Math.floor(p.ratio*100)+'%');card.append(bar);
 if(p.done)card.append(el('span','moily-caption','달성'));
 return card;
}
export function sortGoals(goals,data){return goals.map(g=>({g,p:goalProgress(g,data)})).sort((a,b)=>(b.g.id===primaryId(data))-(a.g.id===primaryId(data))||a.p.done-b.p.done||b.p.ratio-a.p.ratio).map(x=>x.g);}

function ring(ratio){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('class','goal-ring');svg.setAttribute('aria-hidden','true');
 for(const [cls,len] of [['goal-ring-track',1],['goal-ring-value',ratio]]){const c=document.createElementNS(ns,'circle');c.setAttribute('cx','50');c.setAttribute('cy','50');c.setAttribute('r','40');c.setAttribute('class',cls);c.setAttribute('pathLength','100');c.setAttribute('stroke-dasharray',(len*100)+' 100');svg.append(c);}
 return svg;
}
function goalCard(goal,data,onOpen,featured=false){
 const p=goalProgress(goal,data),card=el('button','moily-panel moily-stack goal-card'+(featured?' goal-featured':''));card.type='button';
 card.append(el('span','goal-card-title',goal.title));
 if(featured&&p.metric[4]){
  const row=el('span','goal-ring-row');row.append(ring(p.ratio));const nums=el('span','moily-stack');nums.append(el('span','goal-value',formatNumber(p.current)+' / '+formatNumber(p.target)),el('span','moily-caption',Math.floor(p.ratio*100)+'% 달성'));row.append(nums);card.append(row);
  if(p.last)card.append(el('span','moily-caption','최근 인증 · '+p.last.label));
 }else{
  card.append(el('span','goal-value',formatNumber(p.current)+' / '+formatNumber(p.target)+' '+p.unit));
  const bar=el('progress','moily-progress');bar.max=p.target;bar.value=Math.min(p.current,p.target);bar.setAttribute('aria-label',goal.title+' 진행률 '+Math.floor(p.ratio*100)+'%');card.append(bar);
 }
 card.onclick=onOpen;return card;
}
const activeGoals=(data,state)=>(data.goals||[]).filter(g=>!g.deletedAt&&g.status!=='archived'&&(!state.clubFilter||!g.clubId||g.clubId===state.clubFilter));

/* Small panel for the activity tab. */
export function renderGoalsPanel(data,state,refresh){
 const panel=el('section','moily-panel moily-stack');panel.append(el('h3','moily-card-title','목표'));
 const goals=activeGoals(data,state).map(g=>({g,p:goalProgress(g,data)})).filter(x=>!x.p.done).sort((a,b)=>b.p.ratio-a.p.ratio).slice(0,2);
 if(!goals.length)panel.append(el('p','moily-caption','진행 중인 목표가 없어요.'));
 for(const {g} of goals)panel.append(goalCard(g,data,()=>{state.goals=true;state.goalEdit=g.id;refresh();window.scrollTo(0,0);}));
 panel.append(button('목표 및 인증 보기',{variant:'secondary',onClick:()=>{state.goals=true;refresh();window.scrollTo(0,0);}}));
 return panel;
}

/* api: {saveGoal(draft,version|null), trashGoal(id,version)} */
export function renderGoals(data,state,refresh,api){
 if(state.goalCreating)return renderGoalForm(data,state,refresh,api,null);
 if(state.goalEdit){const g=(data.goals||[]).find(x=>x.id===state.goalEdit&&!x.deletedAt);if(g)return renderGoalForm(data,state,refresh,api,g);state.goalEdit=null;}
 const root=el('section','moily-stack activity-form goals-page');
 root.append(button('‹ 활동 기록',{variant:'secondary',onClick:()=>{state.goals=false;refresh();}}),el('h2','moily-heading','목표 및 인증'));
 const filter=state.goalFilter||'all',chips=el('div','goal-filter');chips.setAttribute('role','group');chips.setAttribute('aria-label','목표 상태');
 for(const [v,label] of [['all','전체'],['active','진행 중'],['done','완료']]){const b=button(label,{variant:'secondary',onClick:()=>{state.goalFilter=v;refresh();}});b.setAttribute('aria-pressed',String(filter===v));chips.append(b);}
 root.append(chips);
 const rows=activeGoals(data,state).map(g=>({g,p:goalProgress(g,data)}));
 const featured=rows.find(x=>x.g.id===primaryId(data)&&!x.p.done)||rows.filter(x=>x.p.metric[4]&&!x.p.done).sort((a,b)=>b.p.ratio-a.p.ratio)[0];
 const hero=el('section','schedule-detail-hero moily-stack');hero.append(el('h3','','작은 발걸음, 커다란 성취.'),el('p','',featured?featured.g.title+' '+formatNumber(featured.p.current)+' / '+formatNumber(featured.p.target):'진행 중 '+rows.filter(x=>!x.p.done).length+' · 완료 '+rows.filter(x=>x.p.done).length));root.append(hero);
 if(state.message){const m=el('p','moily-caption',state.message);m.setAttribute('role','status');root.append(m);}
 const open=g=>()=>{state.goalEdit=g.id;state.message='';refresh();window.scrollTo(0,0);};
 const shown=rows.filter(x=>filter==='all'||(filter==='done')===x.p.done);
 const inProgress=shown.filter(x=>!x.p.done).sort((a,b)=>(b===featured)-(a===featured)||b.p.ratio-a.p.ratio);
 for(const x of inProgress)root.append(goalCard(x.g,data,open(x.g),x===featured));
 const done=shown.filter(x=>x.p.done);
 for(const x of done){
  const card=el('button','moily-panel moily-stack goal-card goal-done');card.type='button';card.onclick=open(x.g);
  card.append(el('span','moily-caption','명예의 전당'),el('span','goal-card-title',x.g.title+(x.p.metric[4]?' 완등':' 달성')));
  const at=toDate(x.g.achievedAt),day=at?localDate(at):x.p.last?.day,label=x.g.achievementSnapshot?.label??x.p.last?.label;
  if(day)card.append(el('span','moily-caption',day.replace(/-/g,'.')+(label?' · '+label:'')));
  root.append(card);
 }
 if(!shown.length)root.append(el('p','moily-panel',filter==='done'?'아직 달성한 목표가 없어요.':'아직 등록된 목표가 없어요.'));
 root.append(button('목표 만들기',{variant:'primary',onClick:()=>{state.goalCreating=true;state.message='';refresh();window.scrollTo(0,0);}}));
 return root;
}

function field(parent,label,name,kind,value='',required=false){
 const l=el('label','schedule-field'),n=el(kind==='select'?'select':'input','');if(kind!=='select')n.type=kind;n.name=name;n.required=required;n.value=value;l.append(el('span','',label),n);parent.append(l);return n;
}
function options(select,rows,value){select.replaceChildren(...rows.map(([v,label])=>{const o=el('option','',label);o.value=v;return o;}));if(value!=null)select.value=value;}

function renderGoalForm(data,state,refresh,api,edit){
 const root=el('section','moily-stack activity-form goal-form'),form=el('form','moily-stack');
 const leave=()=>{if(state.busy)return;state.goalCreating=false;state.goalEdit=null;refresh();};
 root.append(button('‹ 목표 및 인증',{variant:'secondary',onClick:leave}),el('h2','moily-heading',edit?'목표 수정':'목표 만들기'),form);
 const panel=el('section','moily-panel moily-stack');form.append(panel);
 const title=field(panel,'목표 이름 *','title','text',edit?.title||'',true);title.maxLength=200;title.placeholder='예: 섬앤산 완등, 월간 러닝 50km';
 const metric=field(panel,'목표 종류','metricType','select');options(metric,GOAL_METRICS.map(m=>[m[0],m[1]]),edit?.metricType||'count');
 const period=field(panel,'기간','period','select');options(period,PERIODS,edit?.period||'month');
 const clubs=(data.clubs||[]).filter(c=>c.status==='active'&&!c.deletedAt);
 const club=field(panel,'동호회','clubId','select');options(club,[['','전체 동호회'],...clubs.map(c=>[c.id,c.name])],edit?.clubId||state.clubFilter||'');
 const target=field(panel,'목표 값 *','targetValue','number',edit?String(edit.targetValue):'',true);target.min='0.1';target.max='1000000';target.step='0.1';
 const baseline=field(panel,'이미 달성한 값','baseline','number',edit&&edit.baseline?String(edit.baseline):'');baseline.min='0';baseline.max='1000000';baseline.step='0.1';
 const hint=el('p','moily-caption');panel.append(hint);
 const primaryLabel=el('label','activity-check'),primary=el('input','');primary.type='checkbox';primary.checked=!!edit&&primaryId(data)===edit.id;
 primaryLabel.append(primary,el('span','','대표 목표로 설정 (홈과 목표 화면 맨 위에 보여요)'));panel.append(primaryLabel);
 let lastDefault=null;
 function update(){
  const m=GOAL_METRICS.find(x=>x[0]===metric.value);
  hint.textContent=m[4]?'이미 인증한 '+m[1].replace(' 인증','')+' 수를 "이미 달성한 값"에 넣으면 진행률에 더해져요.':'모일리 이전 기록이 있다면 "이미 달성한 값"에 넣어 주세요. 단위: '+m[2];
  if(m[3]&&(!target.value||target.value===lastDefault)){target.value=String(m[3]);lastDefault=target.value;if(!edit)period.value='all';}
 }
 metric.onchange=update;update();
 const msg=el('p','');msg.setAttribute('role','status');
 const save=button(edit?'변경사항 저장':'목표 저장',{variant:'primary'});save.type='submit';form.append(msg,save);
 const id=edit?edit.id:crypto.randomUUID();
 form.onsubmit=async e=>{
  e.preventDefault();if(state.busy)return;
  const draft={...Object.fromEntries(new FormData(form)),id};
  state.busy=true;save.disabled=true;msg.textContent='저장 중…';
  try{await api.saveGoal(draft,edit?edit.version:null);
   const wasPrimary=!!edit&&primaryId(data)===edit.id;
   let note=edit?'목표를 수정했어요.':'목표를 만들었어요.';
   if(primary.checked!==wasPrimary)await api.setPrimaryGoal(primary.checked?id:null).catch(()=>{note='목표는 저장했지만 대표 목표 설정은 실패했어요.';});
   state.busy=false;state.goalCreating=false;state.goalEdit=null;state.message=note;refresh();window.scrollTo(0,0);}
  catch{state.busy=false;save.disabled=false;msg.textContent='저장하지 못했어요. 입력값과 연결 상태를 확인해 주세요.';}
 };
 if(edit){
  const p=goalProgress(edit,data);root.insertBefore(el('p','moily-caption','현재 '+formatNumber(p.current)+' / '+formatNumber(p.target)+' '+p.unit),form);
  const trash=button('목표 삭제',{variant:'secondary',onClick:async()=>{
   if(state.busy||!confirm('「'+edit.title+'」 목표를 삭제하시겠어요?\n삭제한 목표는 복구할 수 없어요. 활동 기록과 인증은 그대로 남아요.'))return;
   state.busy=true;trash.disabled=save.disabled=true;msg.textContent='삭제 중…';
   try{await api.trashGoal(edit.id,edit.version);if(primaryId(data)===edit.id)await api.setPrimaryGoal(null).catch(()=>{});state.busy=false;state.goalEdit=null;state.message='목표를 삭제했어요.';refresh();}
   catch{state.busy=false;trash.disabled=save.disabled=false;msg.textContent='삭제하지 못했어요. 다른 기기에서 변경되었거나 연결 상태에 문제가 있을 수 있어요.';}
  }});
  trash.classList.add('schedule-trash-button');root.append(trash);
 }
 return root;
}
