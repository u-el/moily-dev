import {scheduleCard,goalCard} from './moily-components.mjs';
import {moilyActivityIcon,moilyActivityKind} from './moily-icons.mjs?v=11-15-1';
import {goalProgressCard} from './moily-goals.mjs?v=11-9-5';
import {activityDate} from './moily-activity.mjs?v=11-14-4';
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
export function renderClubs(data,templates,state,redraw,create,update,saveType,setPreference,setArchived,setTrashed,purge=null){
 if(state.selectedId&&!state.creating)return renderDetail(data,templates,state,redraw,update,saveType,setPreference,setArchived,setTrashed,purge);
 if(state.creating)return renderCreate(templates,state,redraw,create);
 const root=el('section','moily-clubs-view');
 /* Opened from My (보관함/즐겨찾기 chips or 휴지통 hub): offer the way back while that filter is shown. */
 if(state.myBack&&state.filter===state.myBack.filter){const back=el('button','moily-button moily-button--secondary',state.myBack.label);back.type='button';back.onclick=()=>{const go=state.myBack.go;state.myBack=null;go();};root.append(back);}
 root.append(el('h2','moily-heading','내 동호회'));
 const filters=el('div','clubs-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label','동호회 필터');
 for(const [key,label] of [['all','전체'],['favorite','즐겨찾기'],['archived','보관함'],['trashed','휴지통']]){const b=el('button','moily-button',label);b.type='button';b.setAttribute('aria-pressed',String((state.filter||'all')===key));b.onclick=()=>{state.filter=key;redraw();};filters.append(b);}root.append(filters);
 if(data.errors?.clubs||!Array.isArray(data.clubs)){root.append(el('p','moily-caption',data.errors?.clubs?'동호회 조회 실패. 새로고침해 주세요.':'동호회 확인 중…'));return root;}
 const filter=state.filter||'all',clubs=data.clubs.filter(c=>!c.deletedAt&&(filter==='trashed'?c.status==='trashed':filter==='archived'?c.status==='archived':c.status==='active'&&(filter!=='favorite'||c.isFavorite))).sort((a,b)=>Number(!!b.isPrimary)-Number(!!a.isPrimary)||(a.sortOrder??0)-(b.sortOrder??0)||a.id.localeCompare(b.id));
 const count=(key,predicate)=>data.errors?.[key]||!Array.isArray(data[key])?'—':data[key].filter(x=>!x.deletedAt&&predicate(x)).length;
 if(!clubs.length)root.append(el('p','moily-panel',filter==='trashed'?'휴지통이 비어 있어요.':filter==='archived'?'보관한 동호회가 없어요.':filter==='favorite'?'즐겨찾기한 동호회가 없어요.':'아직 등록한 동호회가 없어요.'));
 for(const c of clubs){const primary=c.isPrimary&&filter!=='archived',card=el('article','moily-panel clubs-card'+(primary?' clubs-primary':''));const type=Object.hasOwn(templates,c.category)?templates[c.category].label:'기타';const badge=moilyActivityIcon(moilyActivityKind(c.category));badge.classList.add('clubs-card-icon');badge.setAttribute('aria-hidden','true');card.append(badge,el('p','moily-caption',type+(primary?' · 대표 동호회':'')+(c.isFavorite?' · 즐겨찾기':'')),el('h3','moily-card-title',c.name));const planned=count('schedules',s=>s.clubId===c.id&&s.status==='planned');card.append(el('p',primary?'':'moily-caption','예정 '+planned+(primary?' · 활동 '+count('activities',s=>s.clubId===c.id)+' · 목표 '+count('goals',s=>s.clubId===c.id):'')));const open=el('button','moily-button moily-button--secondary','상세 보기');open.type='button';open.setAttribute('aria-label',c.name+' 상세 보기');open.onclick=()=>{location.hash='clubs/'+encodeURIComponent(c.id);};const actions=el('div','clubs-card-actions');actions.style.cssText='display:flex;flex-wrap:wrap;gap:12px;margin-top:12px';actions.append(open);if(c.status==='active'){const edit=el('button','moily-button moily-button--secondary','수정');edit.type='button';edit.setAttribute('aria-label',c.name+' 수정');edit.onclick=()=>{state.selectedId=c.id;state.edit={id:c.id,name:c.name,description:c.description||'',color:c.color,icon:c.icon,version:c.version};state.editError='';redraw();};actions.append(edit);
 for(const [kind,label] of [['primary',c.isPrimary?'대표 동호회':'대표 설정'],['favorite',c.isFavorite?'★ 즐겨찾기 해제':'☆ 즐겨찾기']]){
 const b=el('button','moily-button moily-button--secondary',label);b.type='button';b.disabled=!!state.preferenceBusy||(kind==='primary'&&!!c.isPrimary);b.setAttribute('aria-pressed',String(kind==='primary'?!!c.isPrimary:!!c.isFavorite));b.onclick=async()=>{if(state.preferenceBusy)return;state.preferenceBusy=true;state.preferenceError='';redraw();try{await setPreference(c.id,kind,c.version,data.clubs.filter(x=>x.status==='active'&&!x.deletedAt&&x.isPrimary).map(x=>x.id));}catch{state.preferenceError='설정 저장 실패. 다시 시도해 주세요.';}finally{state.preferenceBusy=false;redraw();}};actions.append(b);}
 }if(c.status!=='trashed')actions.append(archiveButton(c,state,redraw,setArchived));actions.append(trashButton(c,state,redraw,setTrashed));if(c.status==='trashed'&&purge)actions.append(purgeButton(c,state,redraw,purge));card.append(actions);root.append(card);}
 if(state.preferenceError)root.append(el('p','moily-caption',state.preferenceError));
 const add=el('button','moily-button','동호회 추가');add.onclick=()=>{state.creating=true;redraw();};root.append(add);return root;
}

function renderCreate(templates,state,redraw,create){
 const root=el('section','moily-clubs-view'),form=el('form','clubs-create'),fields=el('fieldset','clubs-create-fields');
 const draft=state.draft??={id:crypto.randomUUID(),category:'hiking',name:'',description:'',color:templates.hiking.color,icon:templates.hiking.icon,activities:templates.hiking.activities.join(', ')};
 const back=el('button','moily-button','목록으로');back.type='button';back.disabled=!!state.busy;back.onclick=()=>{state.creating=false;state.draft=null;state.error='';redraw();};
 root.append(el('h2','moily-heading','새 동호회'),back);
 const hero=el('div','moily-panel clubs-primary');hero.append(el('h3','moily-card-title','우리의 첫 모임.'),el('p','','관심 활동을 선택하세요.'));root.append(hero);
 const panel=el('div','moily-panel'),choices=el('div','clubs-filters');panel.append(el('h3','moily-card-title','활동 템플릿'),choices);
 for(const [key,t] of Object.entries(templates)){const b=el('button','moily-button',t.label);b.type='button';b.setAttribute('aria-pressed',String(draft.category===key));b.onclick=()=>{Object.assign(draft,{category:key,color:t.color,icon:t.icon,activities:t.activities.join(', ')});redraw();};choices.append(b);}fields.append(panel);
 const identity=el('div','moily-panel');
 function field(parent,label,key,tag='input',type='text'){const l=el('label','clubs-field'),n=el(tag,'moily-input');l.append(el('span','moily-caption',label),n);if(tag==='input')n.type=type;n.value=draft[key];n.oninput=()=>{draft[key]=n.value;};parent.append(l);return n;}
 const name=field(identity,'동호회 이름 (필수)','name');name.required=true;name.maxLength=60;name.placeholder='우리 모임 이름';
 const desc=field(identity,'소개','description','textarea');desc.maxLength=300;desc.placeholder='함께하는 활동을 소개해 주세요';
 const color=field(identity,'대표 컬러','color','input','color');color.className='clubs-color';fields.append(identity);
 const detail=el('div','moily-panel');detail.append(el('h3','moily-card-title','활동 유형 및 아이콘 설정'));
 const types=field(detail,'활동 유형 (쉼표로 구분)','activities','textarea');types.required=true;
 const label=el('label','clubs-field'),icons=el('select','moily-input');label.append(el('span','moily-caption','아이콘'),icons);for(const t of Object.values(templates)){const o=el('option','',t.label);o.value=t.icon;icons.append(o);}icons.value=draft.icon;icons.onchange=()=>{draft.icon=icons.value;};detail.append(label);fields.append(detail);
 const submit=el('button','moily-button',state.busy?'저장 중…':'동호회 만들기');submit.type='submit';fields.append(submit);fields.disabled=!!state.busy;form.append(fields);
 const msg=el('p','moily-caption',state.error||'');msg.setAttribute('role','status');form.append(msg);
 form.onsubmit=async e=>{e.preventDefault();if(state.busy)return;const activities=draft.activities.split(',').map(x=>x.trim()).filter(Boolean);if(!draft.name.trim()||!activities.length||activities.length>20||activities.some(x=>x.length>40)||new Set(activities).size!==activities.length){msg.textContent='이름과 활동 유형을 확인해 주세요. 활동 유형은 중복 없이 1~20개, 각 40자 이하입니다.';return;}state.busy=true;state.error='';redraw();try{await create({...draft,activities});state.creating=false;state.draft=null;state.filter='all';}catch{state.error='저장하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.';}finally{state.busy=false;redraw();}};
 root.append(form);return root;
}

function renderDetail(data,templates,state,redraw,update,saveType,setPreference,setArchived,setTrashed,purge){
 const root=el('section','moily-clubs-view');
 const back=el('a','moily-button moily-button--secondary','‹ 동호회 목록');back.href='#clubs';back.onclick=e=>{if(location.hash==='#clubs'){e.preventDefault();state.selectedId=null;state.edit=null;redraw();}};root.append(back);
 if(data.errors?.clubs||!Array.isArray(data.clubs)){root.append(el('p','moily-panel',data.errors?.clubs?'동호회 조회 실패':'동호회 확인 중…'));return root;}
 const c=data.clubs.find(x=>x.id===state.selectedId&&!x.deletedAt&&['active','archived','trashed'].includes(x.status));
 if(!c){root.append(el('p','moily-panel','동호회를 찾을 수 없어요.'));return root;}
 const hero=el('article','moily-panel moily-stack');hero.style.borderInlineStart='6px solid '+(/^#[0-9a-f]{6}$/i.test(c.color)?c.color:'#2F6B4F');
 const icons={mountain:'⛰️',footprints:'👟',bike:'🚲','circle-dot':'🎾',shapes:'◆'};
 hero.append(el('p','moily-caption',(templates[c.category]?.label||'기타')+' 동호회'),el('h2','moily-heading',(icons[c.icon]||'◆')+' '+c.name),el('p','',c.description||'우리의 모임 기록'));root.append(hero);
 if(c.status==='archived')root.append(el('p','moily-caption','보관된 동호회 · 기록은 유지됩니다.'));
 if(c.status!=='trashed')root.append(archiveButton(c,state,redraw,setArchived));else root.append(el('p','moily-caption','휴지통에 있는 동호회 · 기록은 유지됩니다.'));root.append(trashButton(c,state,redraw,setTrashed));if(c.status==='trashed'&&purge)root.append(purgeButton(c,state,redraw,purge));if(state.preferenceError)root.append(el('p','moily-caption',state.preferenceError));
 if(c.status==='active'){
 const edit=el('button','moily-button moily-button--secondary','동호회 정보 수정');edit.type='button';edit.disabled=!!state.editBusy;edit.setAttribute('aria-expanded',String(state.edit?.id===c.id));edit.onclick=()=>{if(state.editBusy)return;state.edit=state.edit?.id===c.id?null:{id:c.id,name:c.name,description:c.description||'',color:c.color,icon:c.icon,version:c.version};state.manageTypes=false;state.editError='';redraw();};root.append(edit);
 const manage=el('button','moily-button moily-button--secondary','활동 유형 관리');manage.disabled=!!state.editBusy||!!state.typeBusy;manage.setAttribute('aria-expanded',String(!!state.manageTypes));manage.onclick=()=>{state.manageTypes=!state.manageTypes;state.edit=null;state.editError='';redraw();};root.append(manage);
 if(state.manageTypes&&!state.edit){root.append(renderTypes(data,c,state,redraw,saveType));return root;}
 if(state.edit?.id===c.id){root.append(renderEdit(state,templates,redraw,update));return root;}
 }
 const tabs=el('div','clubs-filters');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','동호회 상세 메뉴');
 const active=state.detailTab||'home';
 for(const [key,label] of [['home','홈'],['schedules','일정'],['activities','활동 기록'],['goals','목표']]){const b=el('button','moily-button',label);b.type='button';b.setAttribute('aria-pressed',String(active===key));b.onclick=()=>{state.detailTab=key;redraw();};tabs.append(b);}root.append(tabs);
 const today=new Date().toLocaleDateString('sv-SE');
 function section(key,label,empty,draw,filter=()=>true,limit=Infinity){
 const box=el('section','moily-stack');box.append(el('h3','moily-card-title',label));
 if(data.errors?.[key]||!Array.isArray(data[key]))box.append(el('p','moily-caption',data.errors?.[key]?'조회 실패. 새로고침해 주세요.':'확인 중…'));
 else{const rows=data[key].filter(x=>x.clubId===c.id&&!x.deletedAt&&filter(x));if(key==='schedules')rows.sort((a,b)=>String(a.startDate||'').localeCompare(String(b.startDate||'')));if(!rows.length)box.append(el('p','moily-panel',empty));else rows.slice(0,limit).forEach(x=>box.append(draw(x)));}root.append(box);}
 const schedule=s=>scheduleCard({date:s.startDate||'',title:s.title||'일정',subtitle:(data.activityTypes||[]).find(t=>t.clubId===c.id&&t.id===s.activityTypeId&&!t.deletedAt)?.name||'',status:({planned:'예정',completed:'완료',cancelled:'취소'})[s.status]||'미정'});
 const goal=g=>goalProgressCard(g,data,{href:'#activity'});
 if(active==='home'||active==='schedules')section('schedules',active==='home'?'다가오는 일정':'일정','등록된 일정이 없어요.',schedule,active==='home'?s=>s.status==='planned'&&(s.endDate||s.startDate||'')>=today:()=>true,active==='home'?3:Infinity);
 if(active==='activities')section('activities','활동 기록','등록된 활동 기록이 없어요.',a=>{const card=el('article','moily-panel moily-stack'),type=(data.activityTypes||[]).find(t=>t.id===a.activityTypeId&&t.clubId===a.clubId),linked=a.scheduleId&&(data.schedules||[]).find(s=>s.id===a.scheduleId);card.append(el('h4','moily-card-title',linked?.title||type?.name||'활동 기록'),el('p','moily-caption',[activityDate(a),Number.isFinite(a.actualDistance)&&a.actualDistance+'km'].filter(Boolean).join(' · ')));return card;});
 if(active==='home'||active==='goals')section('goals','목표','등록된 목표가 없어요.',goal);
 if(c.status==='active'&&(active==='home'||active==='schedules')){/* 11-14-1: opens the calendar's new-schedule form with this club chosen */const add=el('a','moily-button','+ 일정 등록');add.href='#calendar';add.dataset.intent='schedule';add.dataset.club=c.id;add.setAttribute('aria-label',c.name+' 일정 등록');root.append(add);}
 return root;
}

function renderEdit(state,templates,redraw,update){
 const draft=state.edit,form=el('form','moily-panel moily-stack'),fields=el('fieldset','clubs-create-fields');
 function field(label,key,tag='input',type='text'){const l=el('label','clubs-field'),n=el(tag,'moily-input');if(tag==='input')n.type=type;n.value=draft[key];n.oninput=()=>{draft[key]=n.value;};l.append(el('span','moily-caption',label),n);fields.append(l);return n;}
 const name=field('동호회 이름 (필수)','name');name.required=true;name.maxLength=60;
 field('소개','description','textarea').maxLength=300;
 field('대표 색상','color','input','color');
 const l=el('label','clubs-field'),select=el('select','moily-input');for(const t of Object.values(templates)){const o=el('option','',t.label);o.value=t.icon;select.append(o);}select.value=draft.icon;select.onchange=()=>{draft.icon=select.value;};l.append(el('span','moily-caption','아이콘'),select);fields.append(l);
 const save=el('button','moily-button',state.editBusy?'저장 중…':'저장'),cancel=el('button','moily-button moily-button--secondary','취소');save.type='submit';cancel.type='button';cancel.onclick=()=>{state.edit=null;state.editError='';redraw();};fields.append(save,cancel);fields.disabled=!!state.editBusy;form.append(fields);
 const msg=el('p','moily-caption',state.editError||'');msg.setAttribute('role','status');form.append(msg);
 form.onsubmit=async e=>{e.preventDefault();if(state.editBusy)return;if(!draft.name.trim()){msg.textContent='동호회 이름을 입력해 주세요.';return;}state.editBusy=true;state.editError='';redraw();try{await update(draft.id,{...draft});state.edit=null;}catch{state.editError='저장 실패. 연결 상태 또는 다른 기기의 변경 사항을 확인해 주세요.';}finally{state.editBusy=false;redraw();}};
 return form;
}

function renderTypes(data,c,state,redraw,saveType){
 const panel=el('section','moily-panel moily-stack');panel.append(el('h3','moily-card-title','활동 유형 관리'));
 if(!Array.isArray(data.activityTypes)||data.errors?.activityTypes){panel.append(el('p','moily-caption','활동 유형을 불러오는 중이거나 조회에 실패했어요.'));return panel;}
 const types=data.activityTypes.filter(t=>t.clubId===c.id&&!t.deletedAt).sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0));
 const msg=el('p','moily-caption','');msg.setAttribute('role','status');
 function row(t){const form=el('form','moily-stack'),input=el('input','moily-input'),save=el('button','moily-button','저장');input.value=t.name;input.placeholder='활동 유형 이름';input.setAttribute('aria-label','활동 유형 이름');input.required=true;input.maxLength=40;save.type='submit';form.append(input,save);
 async function persist(hidden){if(state.typeBusy)return;const name=input.value.trim();if(!name||types.some(x=>x.id!==t.id&&x.name===name)){msg.textContent='이름을 입력하고 중복 여부를 확인해 주세요.';return;}state.typeBusy=true;try{await saveType(c.id,{...t,name,isHidden:hidden});redraw();}catch{msg.textContent='저장 실패. 다시 시도해 주세요.';}finally{state.typeBusy=false;}}
 form.onsubmit=e=>{e.preventDefault();persist(!!t.isHidden);};if(t.version!=null){const toggle=el('button','moily-button moily-button--secondary',t.isHidden?'다시 표시':'숨기기');toggle.type='button';toggle.onclick=()=>persist(!t.isHidden);form.append(toggle);}return form;}
 types.forEach(t=>panel.append(row(t)));panel.append(el('h4','moily-card-title','새 활동 유형'),row({id:crypto.randomUUID(),name:'',isHidden:false}),msg);return panel;
}

function archiveButton(c,state,redraw,setArchived){
 const archive=c.status==='active',b=el('button','moily-button moily-button--secondary',archive?'보관하기':'복원하기');b.type='button';b.disabled=!!state.archiveBusy||!!state.editBusy||!!state.typeBusy||!!state.preferenceBusy;
 b.onclick=async()=>{if(state.archiveBusy)return;if(!window.confirm(archive?c.name+' 동호회를 보관할까요? 기존 기록은 유지됩니다.':c.name+' 동호회를 복원할까요?'))return;
 state.archiveBusy=true;state.preferenceError='';redraw();try{await setArchived(c.id,archive,c.version);state.edit=null;state.manageTypes=false;state.filter=archive?'archived':'all';state.selectedId=null;location.hash='clubs';}catch{state.preferenceError='변경하지 못했어요. 다시 시도해 주세요.';}finally{state.archiveBusy=false;redraw();}};
 return b;
}

/* Permanent delete of a trashed club with everything recorded under it; the user sees the counts and types the club name. */
const purgeLabels={schedulesV2:'일정',activities:'활동 기록',certifications:'인증',goals:'목표',activityTypes:'활동 유형',customFields:'사용자 항목'};
function purgeButton(c,state,redraw,purge){
 const b=el('button','moily-button moily-button--secondary trash-purge',state.purgeBusy===c.id?'삭제 중… '+(state.purgeProgress||''):'완전 삭제');b.type='button';b.disabled=!!state.purgeBusy||!!state.trashBusy;
 b.onclick=async()=>{
  if(state.purgeBusy)return;state.purgeBusy=c.id;state.preferenceError='';redraw();
  try{
   const plan=await purge.plan(c.id);
   const parts=Object.entries(plan.counts).filter(([,n])=>n).map(([k,n])=>purgeLabels[k]+' '+n+'개');
   const answer=window.prompt('「'+c.name+'」 동호회를 완전히 삭제합니다.\n'+(parts.length?'함께 삭제: '+parts.join(', ')+'\n':'')+'되돌릴 수 없어요. 계속하려면 동호회 이름을 정확히 입력하세요.');
   if(answer===null){state.purgeBusy=null;redraw();return;}
   if(answer!==c.name){window.alert('동호회 이름이 일치하지 않습니다.');state.purgeBusy=null;redraw();return;}
   await purge.run(plan,answer,(done,all)=>{state.purgeProgress=done+'/'+all;redraw();});
   state.selectedId=null;state.filter='trashed';state.preferenceError='';location.hash='clubs';
  }catch{state.preferenceError='완전 삭제하지 못했어요. 다시 시도하면 남은 항목부터 이어서 삭제해요.';}
  state.purgeBusy=null;state.purgeProgress='';redraw();
 };
 return b;
}
function trashButton(c,state,redraw,setTrashed){
 const trash=c.status!=='trashed',b=el('button','moily-button moily-button--secondary',trash?'삭제하기':'휴지통에서 복원');b.type='button';b.disabled=!!state.trashBusy||!!state.archiveBusy||!!state.editBusy||!!state.typeBusy||!!state.preferenceBusy;
 b.onclick=async()=>{if(state.trashBusy)return;let confirmation=null;
 if(trash){confirmation=window.prompt('동호회를 휴지통으로 이동합니다. 기존 기록은 보존됩니다. 삭제하려면 동호회 이름을 정확히 입력하세요: '+c.name);if(confirmation===null)return;if(confirmation!==c.name){window.alert('동호회 이름이 일치하지 않습니다.');return;}}
 else if(!window.confirm('동호회를 보관함으로 복원할까요?'))return;
 state.trashBusy=true;state.preferenceError='';redraw();try{await setTrashed(c.id,trash,c.version,confirmation);state.edit=null;state.manageTypes=false;state.filter=trash?'trashed':'archived';state.selectedId=null;location.hash='clubs';}catch{state.preferenceError='변경하지 못했어요. 다시 시도해 주세요.';}finally{state.trashBusy=false;redraw();}};
 return b;
}
