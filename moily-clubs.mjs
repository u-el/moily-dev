import {moilyAsk} from './moily-ask.mjs?v=11-21-3e';
import {scheduleCard,goalCard} from './moily-components.mjs';
import {moilyIcon,moilyActivityKind} from './moily-icons.mjs?v=11-22-1';
import {goalProgressCard} from './moily-goals.mjs?v=11-21-3f';
import {activityDate} from './moily-activity.mjs?v=11-21-3f';
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
export function renderClubs(data,templates,state,redraw,create,update,saveType,setPreference,setArchived,setTrashed,purge=null){
 if(state.selectedId&&!state.creating)return renderDetail(data,templates,state,redraw,update,saveType,setPreference,setArchived,setTrashed,purge);
 if(state.creating)return renderCreate(templates,state,redraw,create);
 const root=el('section','moily-clubs-view clubs-list');
 /* Opened from My (보관함/즐겨찾기 chips or 휴지통 hub): offer the way back while that filter is shown. */
 if(state.myBack&&state.filter===state.myBack.filter){const back=el('button','moily-button moily-button--secondary',state.myBack.label);back.type='button';back.onclick=()=>{const go=state.myBack.go;state.myBack=null;go();};root.append(back);}
 const filter=state.filter||'all';
 /* 11-17-2 나의 모임 · 즐겨찾기 · 보관함; 휴지통 is a link under the list. */
 const segment=el('div','calendar-segment clubs-segment');segment.setAttribute('role','group');segment.setAttribute('aria-label','모임 보기');
 for(const [key,label] of [['all','나의 모임'],['favorite','즐겨찾기'],['archived','보관함']]){const b=el('button','calendar-segment-item',label);b.type='button';b.setAttribute('aria-pressed',String(filter===key));b.onclick=()=>{state.filter=key;state.menuId=null;redraw();};segment.append(b);}root.append(segment);
 if(data.errors?.clubs||!Array.isArray(data.clubs)){root.append(el('p','moily-caption',data.errors?.clubs?'모임 조회 실패. 새로고침해 주세요.':'모임 확인 중…'));return root;}
 const clubs=data.clubs.filter(c=>!c.deletedAt&&(filter==='trashed'?c.status==='trashed':filter==='archived'?c.status==='archived':c.status==='active'&&(filter!=='favorite'||c.isFavorite))).sort((a,b)=>Number(!!b.isPrimary)-Number(!!a.isPrimary)||(a.sortOrder??0)-(b.sortOrder??0)||a.id.localeCompare(b.id));
 const head=el('div','clubs-list-head');if(filter==='all'){/* 11-22-1 decision 9: 나의 모임 n개 */head.append(el('h2','clubs-list-title','나의 모임 '+clubs.length+'개'));}else head.append(el('h2','clubs-list-title',{all:'참여 중인 모임',favorite:'즐겨찾기한 모임',archived:'보관한 모임',trashed:'휴지통'}[filter]||'참여 중인 모임'),el('span','clubs-list-count',String(clubs.length)));root.append(head);
 if(!clubs.length)root.append(el('p','moily-panel',filter==='trashed'?'휴지통이 비어 있어요.':filter==='archived'?'보관한 모임이 없어요.':filter==='favorite'?'즐겨찾기한 모임이 없어요.':'아직 등록한 모임이 없어요.'));
 else{const cards=el('div','clubs-list-cards');for(const c of clubs)cards.append(clubCard(c,data,templates,state,redraw,{setPreference,setArchived,setTrashed,purge}));root.append(cards);}
 if(state.preferenceError)root.append(el('p','moily-caption',state.preferenceError));
 if(filter!=='trashed'){const trashed=data.clubs.filter(c=>!c.deletedAt&&c.status==='trashed').length,link=el('button','clubs-trash-link','휴지통'+(trashed?' '+trashed:''));link.type='button';link.setAttribute('aria-label','휴지통, 모임 '+trashed+'개');link.onclick=()=>{state.filter='trashed';state.menuId=null;redraw();};root.append(link);}
 if(filter==='all'){/* 11-22-1 + 새 모임 등록하기 */const add=el('button','moily-button clubs-new-button');add.type='button';add.append(moilyIcon('plus',{size:20}),el('span','','새 모임 등록하기'));add.onclick=()=>{state.creating=true;state.menuId=null;redraw();};root.append(add);}
 return root;
}

const pad=n=>String(n).padStart(2,'0'),dayKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),shortDays=['일','월','화','수','목','금','토'];
/* 11-17-2 the club's nearest planned schedule that has not ended yet; soon = it starts within seven days (or is under way). */
export function clubNextSchedule(schedules,clubId,today=new Date()){
 if(!Array.isArray(schedules))return null;
 const now=dayKey(today),soon=dayKey(new Date(today.getFullYear(),today.getMonth(),today.getDate()+7));
 const valid=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s),last=s=>valid(s.endDate)&&s.endDate>=s.startDate?s.endDate:s.startDate;
 const next=schedules.filter(s=>s.clubId===clubId&&!s.deletedAt&&s.status==='planned'&&valid(s.startDate)&&last(s)>=now).sort((a,b)=>a.startDate.localeCompare(b.startDate)||String(a.startTime||'').localeCompare(String(b.startTime||'')))[0];
 if(!next)return null;
 const [y,m,d]=next.startDate.split('-').map(Number);
 return {schedule:next,label:pad(m)+'.'+pad(d)+'('+shortDays[new Date(y,m-1,d).getDay()]+')',soon:next.startDate<=soon};
}
/* 11-17-2 card: tap opens the club; 수정·대표 설정·즐겨찾기·보관·삭제 live in the ⋯ menu. */
function clubCard(c,data,templates,state,redraw,{setPreference,setArchived,setTrashed,purge}){
 const active=c.status==='active',primary=active&&!!c.isPrimary,kind=moilyActivityKind(c.category);
 const card=el('article','clubs-card'+(primary?' clubs-card--primary':''));card.dataset.club=c.id;
 const ready=Array.isArray(data.schedules)&&!data.errors?.schedules,next=ready?clubNextSchedule(data.schedules,c.id):null;
 const planned=ready?data.schedules.filter(s=>s.clubId===c.id&&!s.deletedAt&&s.status==='planned').length:null;
 const open=el('button','clubs-card-open');open.type='button';
 const cover=el('span','clubs-card-cover');cover.dataset.kind=kind;if(/^#[0-9a-f]{6}$/i.test(c.color||''))cover.style.background='color-mix(in srgb,'+c.color+' 22%,var(--moily-card))';cover.append(moilyIcon(kind,{size:30}));
 const body=el('span','clubs-card-body'),name=el('span','clubs-card-name');
 if(primary){const crown=moilyIcon('crown',{size:18,label:'대표 모임'});crown.classList.add('clubs-crown');name.append(crown);}
 name.append(el('span','clubs-card-title',c.name));
 const type=Object.hasOwn(templates,c.category)?templates[c.category].label:'기타';
 const nextLine=el('span','clubs-card-next');nextLine.append(moilyIcon('calendar',{size:16}),el('span','',!ready?'일정 확인 중…':next?'다음 모임 '+next.label+' '+(next.schedule.title||'일정'):'예정된 모임 없음'));
 body.append(name,el('span','clubs-card-meta',type+' · '+(ready?'예정 일정 '+planned+'개':'일정 확인 중')+(c.isFavorite?' · 즐겨찾기':'')),nextLine);
 if(active&&next?.soon)body.append(el('span','clubs-sr','7일 안에 일정이 있어요'));
 open.append(cover,body);open.onclick=()=>{state.menuId=null;location.hash='clubs/'+encodeURIComponent(c.id);};
 card.append(open);
 if(active&&next?.soon){const dot=el('span','clubs-soon-dot');dot.setAttribute('aria-hidden','true');dot.title='7일 안에 일정';card.append(dot);}
 const opened=state.menuId===c.id,more=el('button','calendar-tool clubs-more');more.type='button';more.setAttribute('aria-label',c.name+' 메뉴');more.setAttribute('aria-expanded',String(opened));more.append(moilyIcon('more',{size:22}));
 const focus=sel=>document.querySelector?.('[data-club="'+String(c.id).replace(/["\\]/g,'')+'"] '+sel)?.focus?.();
 more.onclick=()=>{state.menuId=opened?null:c.id;redraw();focus(opened?'.clubs-more':'.clubs-menu button:not([disabled])');};
 card.append(more);
 if(opened){
  const menu=el('div','clubs-menu');menu.setAttribute('role','group');menu.setAttribute('aria-label',c.name+' 메뉴');
  menu.onkeydown=e=>{if(e.key==='Escape'){state.menuId=null;redraw();focus('.clubs-more');}};
  if(active){
   const edit=el('button','moily-button moily-button--secondary','수정');edit.type='button';edit.setAttribute('aria-label',c.name+' 수정');edit.onclick=()=>{state.menuId=null;state.selectedId=c.id;state.edit={id:c.id,name:c.name,description:c.description||'',color:c.color,icon:c.icon,version:c.version};state.editError='';redraw();};menu.append(edit);
   for(const [kind,label] of [['primary','대표 모임으로 설정'],['favorite',c.isFavorite?'즐겨찾기 해제':'즐겨찾기']]){
    if(kind==='primary'&&c.isPrimary)continue;
    const b=el('button','moily-button moily-button--secondary',label);b.type='button';b.disabled=!!state.preferenceBusy;if(kind==='favorite')b.setAttribute('aria-pressed',String(!!c.isFavorite));b.onclick=async()=>{if(state.preferenceBusy)return;state.preferenceBusy=true;state.preferenceError='';state.menuId=null;redraw();try{await setPreference(c.id,kind,c.version,data.clubs.filter(x=>x.status==='active'&&!x.deletedAt&&x.isPrimary).map(x=>x.id));}catch{state.preferenceError='설정 저장 실패. 다시 시도해 주세요.';}finally{state.preferenceBusy=false;redraw();}};menu.append(b);}
  }
  if(c.status!=='trashed')menu.append(archiveButton(c,state,redraw,setArchived));menu.append(trashButton(c,state,redraw,setTrashed));if(c.status==='trashed'&&purge)menu.append(purgeButton(c,state,redraw,purge));
  card.append(menu);
 }
 return card;
}

/* 11-22-1 모임 등록 (decision 3): 색 + 아이콘 배너, 모임 이름 *, 활동 유형 6칸, 한 줄 소개 40자, 대표 색상 6개 + 직접 고르기. Activity types come from the template; edit them later under 활동 유형 관리. */
export const CLUB_COLORS=['#2F6B4F','#8FCB9B','#E9B949','#EFA49B','#9A83C7','#629FC7'];
export const CLUB_INTRO_MAX=40;
function renderCreate(templates,state,redraw,create){
 const root=el('section','moily-clubs-view clubs-create-view'),form=el('form','clubs-create'),fields=el('fieldset','clubs-create-fields');
 const first=Object.keys(templates)[0];
 const draft=state.draft??={id:crypto.randomUUID(),category:first,name:'',description:'',color:CLUB_COLORS[0],icon:templates[first].icon};
 const back=el('button','moily-button moily-button--secondary','‹ 모임 목록');back.type='button';back.disabled=!!state.busy;back.onclick=()=>{state.creating=false;state.draft=null;state.error='';redraw();};
 root.append(back,el('h2','moily-heading','모임 등록'));
 const banner=el('div','clubs-create-banner');banner.setAttribute('aria-hidden','true');const bannerIcon=el('span','clubs-create-banner-icon');banner.append(bannerIcon);
 const paint=()=>{banner.style.background='color-mix(in srgb,'+draft.color+' 30%,var(--moily-card))';bannerIcon.style.color=draft.color;bannerIcon.replaceChildren(moilyIcon(moilyActivityKind(draft.category),{size:44}));};
 const nameLabel=el('label','clubs-field'),name=el('input','moily-input');nameLabel.append(el('span','clubs-field-label','모임 이름 *'),name);name.required=true;name.maxLength=60;name.placeholder='예) 주말 산행 모임';name.value=draft.name;name.oninput=()=>{draft.name=name.value;};
 const typeBox=el('div','clubs-field'),tiles=el('div','clubs-type-tiles');tiles.setAttribute('role','radiogroup');tiles.setAttribute('aria-label','활동 유형');typeBox.append(el('span','clubs-field-label','활동 유형 *'),tiles);
 const drawTiles=()=>{tiles.replaceChildren(...Object.entries(templates).map(([key,tp])=>{const b=el('button','clubs-type-tile');b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',String(draft.category===key));b.append(moilyIcon(moilyActivityKind(key),{size:26}),el('span','',tp.label));if(draft.category===key){const ok=el('span','clubs-type-check');ok.append(moilyIcon('check',{size:14}));b.append(ok);}b.onclick=()=>{if(state.busy)return;draft.category=key;draft.icon=tp.icon;drawTiles();paint();};return b;}));};
 const introLabel=el('label','clubs-field'),introHead=el('span','clubs-field-label'),count=el('span','clubs-field-count'),intro=el('input','moily-input');introHead.append('한 줄 소개 ',el('small','','(선택)'));introLabel.append(introHead,intro,count);intro.maxLength=CLUB_INTRO_MAX;intro.placeholder='모임을 간단히 소개해 주세요.';intro.value=draft.description.slice(0,CLUB_INTRO_MAX);const counted=()=>{count.textContent=intro.value.length+'/'+CLUB_INTRO_MAX;};intro.oninput=()=>{draft.description=intro.value;counted();};counted();
 const colorBox=el('div','clubs-field'),swatches=el('div','clubs-swatches');swatches.setAttribute('role','radiogroup');swatches.setAttribute('aria-label','대표 색상');colorBox.append(el('span','clubs-field-label','대표 색상'),swatches);
 const custom=el('input','clubs-swatch-custom');custom.type='color';custom.setAttribute('aria-label','색 직접 고르기');custom.value=draft.color;
 const drawSwatches=()=>{const own=!CLUB_COLORS.includes(draft.color.toUpperCase());swatches.replaceChildren(...CLUB_COLORS.map((c,i)=>{const b=el('button','clubs-swatch');b.type='button';b.style.background=c;b.setAttribute('role','radio');b.setAttribute('aria-label','색 '+(i+1));b.setAttribute('aria-checked',String(draft.color.toUpperCase()===c));b.onclick=()=>{if(state.busy)return;draft.color=c;custom.value=c;drawSwatches();paint();};return b;}),custom);custom.className='clubs-swatch-custom'+(own?' is-picked':'');};
 custom.oninput=()=>{draft.color=custom.value.toUpperCase();drawSwatches();paint();};
 drawTiles();drawSwatches();paint();
 const submit=el('button','moily-button clubs-create-submit',state.busy?'등록 중…':'등록하기');submit.type='submit';
 fields.append(banner,nameLabel,typeBox,introLabel,colorBox,submit);fields.disabled=!!state.busy;form.append(fields);
 const msg=el('p','moily-caption',state.error||'');msg.setAttribute('role','status');form.append(msg);
 form.onsubmit=async e=>{e.preventDefault();if(state.busy)return;const tp=templates[draft.category];if(!draft.name.trim()||!tp){msg.textContent='모임 이름과 활동 유형을 확인해 주세요.';name.focus();return;}
  state.busy=true;state.error='';redraw();try{await create({id:draft.id,category:draft.category,name:draft.name,description:draft.description.slice(0,CLUB_INTRO_MAX),color:draft.color,icon:tp.icon,activities:[...tp.activities]});state.creating=false;state.draft=null;state.filter='all';}catch{state.error='저장하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.';}finally{state.busy=false;redraw();}};
 root.append(form);return root;
}

function renderDetail(data,templates,state,redraw,update,saveType,setPreference,setArchived,setTrashed,purge){
 const root=el('section','moily-clubs-view');
 const back=el('a','moily-button moily-button--secondary','‹ 모임 목록');back.href='#clubs';back.onclick=e=>{if(location.hash==='#clubs'){e.preventDefault();state.selectedId=null;state.edit=null;redraw();}};root.append(back);
 if(data.errors?.clubs||!Array.isArray(data.clubs)){root.append(el('p','moily-panel',data.errors?.clubs?'모임 조회 실패':'모임 확인 중…'));return root;}
 const c=data.clubs.find(x=>x.id===state.selectedId&&!x.deletedAt&&['active','archived','trashed'].includes(x.status));
 if(!c){root.append(el('p','moily-panel','모임을 찾을 수 없어요.'));return root;}
 const hero=el('article','moily-panel moily-stack');hero.style.borderInlineStart='6px solid '+(/^#[0-9a-f]{6}$/i.test(c.color)?c.color:'#2F6B4F');
 const icons={mountain:'⛰️',footprints:'👟',bike:'🚲','circle-dot':'🎾',travel:'🧳',shapes:'◆'};
 hero.append(el('p','moily-caption',(templates[c.category]?.label||'기타')+' 모임'),el('h2','moily-heading',(icons[c.icon]||'◆')+' '+c.name),el('p','',c.description||'우리의 모임 기록'));root.append(hero);
 if(c.status==='archived')root.append(el('p','moily-caption','보관된 모임 · 기록은 유지됩니다.'));
 if(c.status!=='trashed')root.append(archiveButton(c,state,redraw,setArchived));else root.append(el('p','moily-caption','휴지통에 있는 모임 · 기록은 유지됩니다.'));root.append(trashButton(c,state,redraw,setTrashed));if(c.status==='trashed'&&purge)root.append(purgeButton(c,state,redraw,purge));if(state.preferenceError)root.append(el('p','moily-caption',state.preferenceError));
 if(c.status==='active'){
 const edit=el('button','moily-button moily-button--secondary','모임 정보 수정');edit.type='button';edit.disabled=!!state.editBusy;edit.setAttribute('aria-expanded',String(state.edit?.id===c.id));edit.onclick=()=>{if(state.editBusy)return;state.edit=state.edit?.id===c.id?null:{id:c.id,name:c.name,description:c.description||'',color:c.color,icon:c.icon,version:c.version};state.manageTypes=false;state.editError='';redraw();};root.append(edit);
 const manage=el('button','moily-button moily-button--secondary','활동 유형 관리');manage.disabled=!!state.editBusy||!!state.typeBusy;manage.setAttribute('aria-expanded',String(!!state.manageTypes));manage.onclick=()=>{state.manageTypes=!state.manageTypes;state.edit=null;state.editError='';redraw();};root.append(manage);
 if(state.manageTypes&&!state.edit){root.append(renderTypes(data,c,state,redraw,saveType));return root;}
 if(state.edit?.id===c.id){root.append(renderEdit(state,templates,redraw,update));return root;}
 }
 const tabs=el('div','clubs-filters');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','모임 상세 메뉴');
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
 const name=field('모임 이름 (필수)','name');name.required=true;name.maxLength=60;
 field('소개','description','textarea').maxLength=300;
 field('대표 색상','color','input','color');
 const l=el('label','clubs-field'),select=el('select','moily-input');for(const t of Object.values(templates)){const o=el('option','',t.label);o.value=t.icon;select.append(o);}select.value=draft.icon;select.onchange=()=>{draft.icon=select.value;};l.append(el('span','moily-caption','아이콘'),select);fields.append(l);
 const save=el('button','moily-button',state.editBusy?'저장 중…':'저장'),cancel=el('button','moily-button moily-button--secondary','취소');save.type='submit';cancel.type='button';cancel.onclick=()=>{state.edit=null;state.editError='';redraw();};fields.append(save,cancel);fields.disabled=!!state.editBusy;form.append(fields);
 const msg=el('p','moily-caption',state.editError||'');msg.setAttribute('role','status');form.append(msg);
 form.onsubmit=async e=>{e.preventDefault();if(state.editBusy)return;if(!draft.name.trim()){msg.textContent='모임 이름을 입력해 주세요.';return;}state.editBusy=true;state.editError='';redraw();try{await update(draft.id,{...draft});state.edit=null;}catch{state.editError='저장 실패. 연결 상태 또는 다른 기기의 변경 사항을 확인해 주세요.';}finally{state.editBusy=false;redraw();}};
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
 b.onclick=async()=>{if(state.archiveBusy)return;if(!await moilyAsk(archive?c.name+' 모임을 보관할까요? 기존 기록은 유지됩니다.':c.name+' 모임을 복원할까요?'))return;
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
   const answer=window.prompt('「'+c.name+'」 모임을 완전히 삭제합니다.\n'+(parts.length?'함께 삭제: '+parts.join(', ')+'\n':'')+'되돌릴 수 없어요. 계속하려면 모임 이름을 정확히 입력하세요.');
   if(answer===null){state.purgeBusy=null;redraw();return;}
   if(answer!==c.name){window.alert('모임 이름이 일치하지 않습니다.');state.purgeBusy=null;redraw();return;}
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
 if(trash){confirmation=window.prompt('모임을 휴지통으로 이동합니다. 기존 기록은 보존됩니다. 삭제하려면 모임 이름을 정확히 입력하세요: '+c.name);if(confirmation===null)return;if(confirmation!==c.name){window.alert('모임 이름이 일치하지 않습니다.');return;}}
 else if(!await moilyAsk('모임을 보관함으로 복원할까요?'))return;
 state.trashBusy=true;state.preferenceError='';redraw();try{await setTrashed(c.id,trash,c.version,confirmation);state.edit=null;state.manageTypes=false;state.filter=trash?'trashed':'archived';state.selectedId=null;location.hash='clubs';}catch{state.preferenceError='변경하지 못했어요. 다시 시도해 주세요.';}finally{state.trashBusy=false;redraw();}};
 return b;
}
