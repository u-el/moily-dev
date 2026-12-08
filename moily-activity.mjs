import {moilyEmpty,moilyLoading,moilyLoadError} from './moily-empty.mjs?v=11-29-8';
import {moilyAsk} from './moily-ask.mjs?v=11-27-6b';
import {button} from './moily-components.mjs';
import {renderGoals,renderGoalsTab} from './moily-goals.mjs?v=11-29-8';
import {moilyBookmarkButton} from './moily-bookmarks.mjs?v=11-29-8';
import {moilyIcon,moilyActivityKind,moilyTypeIconName,moilyClubKindLabel} from './moily-icons.mjs?v=11-29-6';
import {renderStatsTab} from './moily-stats.mjs?v=11-29-8';
import {moilyChallengeTemplates,moilyChallengeTemplate,moilyChallengeFields,moilyChallengeLimits,moilyValidChallengeDraft} from './moily-challenges.mjs?v=11-19-1';
import {moilyShrinkPhoto,moilyPhotoAccept,moilyPhotoMessage,moilyRecordPhotos,moilyPhotoViewer,MOILY_RECORD_PHOTO_MAX} from './moily-photo.mjs?v=11-28-3';

/* 11-9-1 activity records, following Figma V2/07 (activity) and V2/14 (activity completion). */
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
const pad=n=>String(n).padStart(2,'0');
const localDate=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const activityDate=a=>a.customValues?.completedDate||(a.completedAt?.toDate?localDate(a.completedAt.toDate()):a.completedAt instanceof Date?localDate(a.completedAt):'');
const formatDuration=m=>m>=60?Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':''):m+'분';
const formatNumber=n=>Number(n).toLocaleString('ko-KR');
const RECENT=3;
/* 11-28-2 활동기록 사진 in the record form: the photos kept (edit) and the new ones (shrunk on the device), up to 10.
   Lives in state so a redraw (new data arriving) keeps it; cleared when the form is left or saved. */
function photoField(state,recordId,edit){
 if(state.photoDraft?.id!==recordId){dropPhotoDraft(state);state.photoDraft={id:recordId,keep:moilyRecordPhotos(edit).map(p=>({path:p.path,url:p.url})),added:[],busy:false,error:''};}
 const pd=state.photoDraft,box=el('section','moily-panel moily-stack activity-photos'),head=el('div','activity-photos-head'),count=el('span','moily-caption activity-photos-count');
 head.append(el('span','clubs-field-label','사진 (선택)'),count);
 const grid=el('div','activity-photo-grid'),msg=el('p','moily-caption activity-photos-msg');msg.setAttribute('role','status');
 const file=el('input','activity-photo-input');file.type='file';file.accept=moilyPhotoAccept;file.multiple=true;file.hidden=true;file.tabIndex=-1;file.setAttribute('aria-hidden','true');
 const total=()=>pd.keep.length+pd.added.length;
 const draw=()=>{
  count.textContent=total()+'/'+MOILY_RECORD_PHOTO_MAX;msg.textContent=pd.busy?'사진 준비 중…':pd.error||'';
  const tiles=[...pd.keep.map(p=>({src:p.url,drop:()=>{pd.keep=pd.keep.filter(x=>x!==p);}})),...pd.added.map(p=>({src:p.preview,drop:()=>{URL.revokeObjectURL?.(p.preview);pd.added=pd.added.filter(x=>x!==p);}}))];
  grid.replaceChildren(...tiles.map((t,i)=>{const cell=el('div','activity-photo-cell'),img=el('img','activity-photo-thumb');img.src=t.src;img.alt='사진 '+(i+1);img.decoding='async';
   const x=el('button','activity-photo-remove');x.type='button';x.setAttribute('aria-label','사진 '+(i+1)+' 빼기');{const mark=el('span','','×');mark.setAttribute('aria-hidden','true');x.append(mark);}x.disabled=!!(pd.busy||state.busy);x.onclick=()=>{if(pd.busy||state.busy)return;t.drop();pd.error='';draw();(grid.querySelector?.('.activity-photo-add')||grid.querySelector?.('.activity-photo-remove'))?.focus?.();};
   cell.append(img,x);return cell;}));
  if(total()<MOILY_RECORD_PHOTO_MAX){const add=el('button','activity-photo-add');add.type='button';add.disabled=!!(pd.busy||state.busy);add.append(moilyIcon('plus',{size:22}),el('span','','사진 추가'));add.onclick=()=>{if(!pd.busy&&!state.busy)file.click();};grid.append(add);}
 };
 file.onchange=async()=>{const files=[...(file.files||[])];file.value='';if(!files.length)return;
  const room=MOILY_RECORD_PHOTO_MAX-total(),take=files.slice(0,room);pd.busy=true;pd.error='';draw();let failed=0;
  for(const f of take){try{const blob=await moilyShrinkPhoto(f);pd.added.push({blob,preview:URL.createObjectURL(blob)});}catch(e){failed++;pd.error=moilyPhotoMessage(e)||'사진을 준비하지 못했어요.';}}
  pd.busy=false;if(files.length>room)pd.error='사진은 '+MOILY_RECORD_PHOTO_MAX+'장까지 넣을 수 있어요.';else if(failed&&failed<take.length)pd.error=failed+'장은 열 수 없어 빼고 넣었어요.';draw();};
 box.append(head,grid,file,msg);draw();
 return box;
}
function dropPhotoDraft(state){for(const p of state.photoDraft?.added||[])URL.revokeObjectURL?.(p.preview);state.photoDraft=null;}
/* 11-28-2 the record's photos as a grid; tapping one opens it larger */
function photoGrid(a,label,cls='activity-photo-grid is-view'){
 const list=moilyRecordPhotos(a);if(!list.length)return null;
 const grid=el('div',cls);
 list.forEach((p,i)=>{const b=el('button','activity-photo-open');b.type='button';b.setAttribute('aria-label',label+' 사진 '+(i+1)+' / '+list.length+' 크게 보기');const img=el('img','activity-photo-thumb');img.src=p.url;img.alt='';img.loading='lazy';img.decoding='async';b.append(img);b.onclick=()=>moilyPhotoViewer(list,i,{label:label+' 사진'});grid.append(b);});
 return grid;
}

function field(parent,label,name,kind,value='',required=false){
 const l=el('label','schedule-field'),n=el(kind==='select'?'select':kind==='textarea'?'textarea':'input','');
 if(kind!=='select'&&kind!=='textarea')n.type=kind;n.name=name;n.required=required;n.value=value;
 l.append(el('span','',label),n);parent.append(l);return n;
}
function options(select,rows){const v=select.value;select.replaceChildren(...rows.map(([value,label])=>{const o=el('option','',label);o.value=value;return o;}));if(rows.some(([x])=>x===v))select.value=v;}

const clubNameOf=(data,id)=>(data.clubs||[]).find(c=>c.id===id)?.name||'모임 미정';
/* 11-26-2 decision 2: the filter is one club or one kind (모임 종류); returns the club ids in view, or null for all */
const activeClubsOf=data=>(Array.isArray(data.clubs)?data.clubs:[]).filter(c=>c.status==='active'&&!c.deletedAt);
export function activityScope(data,state,templates){if(state.clubFilter)return new Set([state.clubFilter]);if(state.kindFilter)return new Set(activeClubsOf(data).filter(c=>moilyClubKindLabel(c,templates)===state.kindFilter).map(c=>c.id));return null;}
const filterName=(data,state)=>state.clubFilter?clubNameOf(data,state.clubFilter):state.kindFilter||'';
const typeNameOf=(data,a)=>(data.activityTypes||[]).find(t=>t.id===a.activityTypeId&&t.clubId===a.clubId)?.name||'활동';
const factsOf=a=>[Number.isFinite(a.actualDistance)&&formatNumber(a.actualDistance)+'km',Number.isFinite(a.actualDuration)&&formatDuration(a.actualDuration),Number.isFinite(a.actualCost)&&formatNumber(a.actualCost)+'원'].filter(Boolean);
const shortDate=d=>Number(d.slice(5,7))+'월 '+Number(d.slice(8,10))+'일';
const certsOf=(data,id)=>(data.certifications||[]).filter(c=>c.activityId===id&&!c.deletedAt);

/* api: {create(draft), update(id,version,draft), trash(id,version,certIds), restore(id,version,certIds), purge(ids)} */
/* 11-33-2 a type name with its club under it; the whole label stays readable as one name for screen readers. */
function twoLine(cls,type,club){const n=el('span',cls);n.setAttribute('aria-label',club+' · '+type);const a=el('span',cls+'-type',type),b=el('span',cls+'-club',club);a.setAttribute('aria-hidden','true');b.setAttribute('aria-hidden','true');n.append(a,b);return n;}
export function renderActivity(data,state,refresh,api){
 const root=el('section','moily-stack activity-page');
 const clubs=Array.isArray(data.clubs)?data.clubs.filter(c=>c.status==='active'&&!c.deletedAt):null;
 const ready=clubs&&Array.isArray(data.activities)&&Array.isArray(data.activityTypes);
 if(data.errors?.activities||data.errors?.clubs){root.append(moilyLoadError({title:'활동 기록을 불러오지 못했어요.'}));return root;}
 if(!ready){root.append(moilyLoading({label:'활동 기록을 불러오는 중',rows:3}));return root;}
 if(state.creating)return renderForm(data,clubs,state,refresh,api,null);
 if(state.goalCreating||state.goalEdit){const form=renderGoals(data,state,refresh,api);if(form)return form;}
 if(state.goals){state.goals=false;state.tab='goals';}
 if(Array.isArray(data.challenges)){
  if(state.challengeOwn){const edit=state.challengeOwn.id?data.challenges.find(c=>c.id===state.challengeOwn.id&&c.status==='active'&&!c.templateId):null;if(!state.challengeOwn.id||edit)return renderChallengeOwn(data,state,refresh,api,edit);state.challengeOwn=null;}
  if(state.challengeAdd)return renderChallengeAdd(data,state,refresh,api);
 }
 if(state.trash)return renderTrash(data,state,refresh,api);
 if(state.detailId){
  const a=data.activities.find(x=>x.id===state.detailId&&!x.deletedAt);
  if(a)return state.editing?renderForm(data,clubs,state,refresh,api,a):renderDetail(data,a,state,refresh,api);
  state.detailId=null;state.editing=false;
 }

 if(state.clubFilter&&!clubs.some(c=>c.id===state.clubFilter))state.clubFilter='';
 const kinds=[...new Set(clubs.map(c=>moilyClubKindLabel(c,api?.templates)))];if(state.kindFilter&&!kinds.includes(state.kindFilter))state.kindFilter='';
 const scope=activityScope(data,state,api?.templates);
 state.createPreset=null;
 const rows=data.activities.filter(a=>!a.deletedAt&&a.status!=='cancelled'&&(!scope||scope.has(a.clubId)))
  .map(a=>({...a,date:activityDate(a)})).filter(a=>a.date).sort((a,b)=>b.date.localeCompare(a.date)||String(b.id).localeCompare(String(a.id)));
 const tab=['activity','certs','goals','stats'].includes(state.tab)?state.tab:'activity';
 root.classList.add('activity-tabs-page');

 /* 11-18-1 title row: 모임 필터 (applies to every tab), like the calendar. */
 const filterButton=el('button','calendar-tool activity-filter-tool');filterButton.type='button';
 const filterLabel=filterName(data,state)?'모임 필터 ('+filterName(data,state)+')':'모임 필터';
 filterButton.setAttribute('aria-label',filterLabel);filterButton.title=filterLabel;filterButton.setAttribute('aria-expanded',String(!!state.filtersOpen));filterButton.setAttribute('aria-controls','activity-filter-panel');if(scope)filterButton.dataset.active='true';
 filterButton.append(moilyIcon('filter'));filterButton.onclick=()=>{state.filtersOpen=!state.filtersOpen;refresh();};
 root.tools=[filterButton];

 const segment=el('div','calendar-segment activity-segment');segment.setAttribute('role','group');segment.setAttribute('aria-label','기록 보기');
 for(const [key,label] of [['activity','나의 활동'],['certs','인증·도전'],['goals','목표'],['stats','통계']]){const b=el('button','calendar-segment-item',label);b.type='button';b.setAttribute('aria-pressed',String(tab===key));b.onclick=()=>{state.tab=key;state.menuId=null;state.showAll=false;refresh();};segment.append(b);}
 root.append(segment);

 if(state.filtersOpen){
  const panel=el('section','moily-panel moily-stack activity-filter-panel');panel.id='activity-filter-panel';panel.setAttribute('aria-label','모임 필터');
  const chips=el('div','clubs-filters');chips.setAttribute('role','group');chips.setAttribute('aria-label','모임');
  for(const [id,name] of [['','전체 모임'],...clubs.map(c=>[c.id,c.name])]){const b=el('button','moily-button',name);b.type='button';b.setAttribute('aria-pressed',String((state.clubFilter||'')===id));b.onclick=()=>{state.clubFilter=id;state.kindFilter='';state.showAll=false;state.filtersOpen=false;refresh();};chips.append(b);}
  panel.append(el('h2','moily-card-title','모임'),chips);
  if(kinds.length>=2){const kc=el('div','clubs-filters');kc.setAttribute('role','group');kc.setAttribute('aria-label','모임 종류');
   for(const k of ['',...kinds]){const b=el('button','moily-button',k||'전체 종류');b.type='button';b.setAttribute('aria-pressed',String((state.kindFilter||'')===k&&!state.clubFilter));b.onclick=()=>{state.kindFilter=k;state.clubFilter='';state.showAll=false;state.filtersOpen=false;refresh();};kc.append(b);}
   panel.append(el('h2','moily-card-title','모임 종류'),kc);}
  panel.append(button('닫기',{onClick:()=>{state.filtersOpen=false;refresh();}}));root.append(panel);
 }else if(scope){const note=el('div','calendar-filter-note');note.append(el('span','moily-tag',filterName(data,state)),button('필터 초기화',{variant:'secondary',onClick:()=>{state.clubFilter='';state.kindFilter='';refresh();}}));root.append(note);}

 if(state.message){const m=el('p','moily-caption',state.message);m.setAttribute('role','status');root.append(m);}
 if(tab==='goals'){root.append(renderGoalsTab(data,state,refresh));return root;}
 if(tab==='stats'){root.append(renderStatsTab(rows.map(a=>({date:a.date,type:typeNameOf(data,a),distance:a.actualDistance,duration:a.actualDuration})),state,refresh,localDate(new Date())));return root;}
 if(tab==='certs'){root.append(renderCerts(data,state,refresh,api));return root;}

 const typeOf=a=>(data.activityTypes||[]).find(x=>x.id===a.activityTypeId&&x.clubId===a.clubId);
 const kindOf=a=>moilyTypeIconName(typeOf(a),(data.clubs||[]).find(c=>c.id===a.clubId));
 const colorOf=ty=>/^#[0-9a-f]{6}$/i.test(ty?.color||'')?ty.color:'';
 const tile=(kind,color,size=24)=>{const s=el('span','activity-tile');s.dataset.kind=kind;if(color)s.setAttribute('style','--type-color:'+color);s.append(moilyIcon(kind,{size}));return s;};
 const startCreate=preset=>{if(!clubs.length)return;state.creating=true;state.createPreset=preset||null;state.message='';refresh();window.scrollTo(0,0);};

 /* Banner: concept B hero with the activity icon in place of the photo; the pencil opens 활동 기록하기. */
 const banner=el('section','activity-banner'),text=el('div','activity-banner-text');
 text.append(el('h2','','나의 활동 기록'),el('p','','지금까지의 도전과 성장이 여기에 있어요'));
 const art=el('span','activity-banner-art');art.setAttribute('aria-hidden','true');art.append(moilyIcon(rows[0]?kindOf(rows[0]):'hike',{size:64}));
 const pencil=el('button','activity-banner-edit');pencil.type='button';pencil.setAttribute('aria-label','활동 기록하기');pencil.title='활동 기록하기';pencil.disabled=!clubs.length;pencil.append(moilyIcon('edit',{size:22}));pencil.onclick=()=>startCreate(null);
 banner.append(text,art,pencil);root.append(banner);
 if(!clubs.length){/* 11-29-3 no underlined link in a sentence: an empty block with a 모임 추가 button */const a=el('a','moily-button moily-button--secondary','모임 추가');a.href='#clubs';a.dataset.intent='club';root.append(moilyEmpty({icon:'clubs',title:'먼저 모임을 만들어 주세요.',text:'활동 기록은 모임 안에 쌓여요.',action:a}));}

 /* Quick record: the four most recorded activity types (then the rest of the visible ones). */
 const activeIds=new Set(clubs.map(c=>c.id)),used=new Map();for(const a of rows)used.set(a.clubId+'|'+a.activityTypeId,(used.get(a.clubId+'|'+a.activityTypeId)||0)+1);
 const types=(data.activityTypes||[]).filter(ty=>activeIds.has(ty.clubId)&&!ty.isHidden&&!ty.deletedAt&&(!scope||scope.has(ty.clubId)))
  .sort((x,y)=>(used.get(y.clubId+'|'+y.id)||0)-(used.get(x.clubId+'|'+x.id)||0)||(x.sortOrder||0)-(y.sortOrder||0)).slice(0,4);
 if(types.length){const quick=el('div','activity-quick');for(const ty of types){const b=el('button','activity-quick-item');b.type='button';b.setAttribute('aria-label',clubNameOf(data,ty.clubId)+' '+ty.name+' 기록하기');b.append(tile(moilyTypeIconName(ty,(data.clubs||[]).find(c=>c.id===ty.clubId)),colorOf(ty),26),twoLine('activity-quick-name',ty.name,clubNameOf(data,ty.clubId)));/* 11-33-2 활동 종류 크게, 모임 이름은 아래 작게 (was 모임 · 활동 on one line) */b.onclick=()=>startCreate({clubId:ty.clubId,activityTypeId:ty.id});quick.append(b);}root.append(quick);}

 /* Summary: count per activity type for the chosen period (올해 by default). */
 const period=['year','month','all'].includes(state.period)?state.period:'year',now=localDate(new Date());
 const inPeriod=rows.filter(a=>period==='all'||a.date.startsWith(period==='year'?now.slice(0,4):now.slice(0,7)));
 const summary=el('section','moily-panel activity-summary'),head=el('div','activity-section-head');
 const select=el('select','activity-period');select.setAttribute('aria-label','요약 기간');/* 11-23-3c the year as a number (2026) */options(select,[['year',now.slice(0,4)],['month','이번 달'],['all','전체']]);select.value=period;select.onchange=()=>{state.period=select.value;refresh();};
 head.append(el('h3','moily-card-title','나의 활동 요약'),select);summary.append(head);
 /* 11-23-3b one cell per club + type, labelled 오르내림 · 산행 */const byType=new Map();for(const a of inPeriod){const ty=typeOf(a),type=ty?.name||typeNameOf(data,a),key=a.clubId+'|'+type;const cur=byType.get(key)||{name:clubNameOf(data,a.clubId)+' · '+type,type,club:clubNameOf(data,a.clubId),count:0,kind:kindOf(a),color:colorOf(ty)};cur.count++;byType.set(key,cur);}
 const top=[...byType.values()].sort((x,y)=>y.count-x.count||x.name.localeCompare(y.name)).slice(0,4);
 if(!top.length)summary.append(moilyEmpty({icon:'record',title:period==='month'?'이번 달 기록이 아직 없어요.':period==='year'?now.slice(0,4)+'년 기록이 아직 없어요.':'아직 기록한 활동이 없어요.',compact:true}));
 else{const grid=el('div','activity-summary-grid');for(const x of top){const cell=el('div','activity-summary-item');const icon=el('span','activity-summary-icon');icon.dataset.kind=x.kind;if(x.color)icon.setAttribute('style','--type-color:'+x.color);icon.append(moilyIcon(x.kind,{size:26}));cell.append(icon,twoLine('activity-summary-name',x.type,x.club),el('strong','',x.count+'회'));grid.append(cell);}summary.append(grid);}
 root.append(summary);

 /* Recent records: three cards (전체보기 shows all), each with a ⋮ menu for 수정 · 삭제. */
 const recent=el('section','activity-recent'),rhead=el('div','activity-section-head');rhead.append(el('h3','moily-card-title','최근 기록'));
 if(rows.length>RECENT){const all=el('button','activity-more-link',state.showAll?'접기':'전체보기');all.type='button';all.setAttribute('aria-expanded',String(!!state.showAll));if(!state.showAll)all.append(moilyIcon('chevron',{size:16}));all.onclick=()=>{state.showAll=!state.showAll;refresh();};rhead.append(all);}
 recent.append(rhead);
 if(!rows.length)recent.append(moilyEmpty({icon:'record',title:'아직 기록한 활동이 없어요.',text:'일정을 완료하거나 활동 기록을 추가하면 여기에 쌓여요.'}));
 const dot=d=>d.replace(/-/g,'.');
 for(const a of state.showAll?rows:rows.slice(0,RECENT)){
  const ty=typeOf(a),linked=a.scheduleId&&(data.schedules||[]).find(s=>s.id===a.scheduleId),certs=certsOf(data,a.id).length;
  const card=el('article','activity-record');card.dataset.activity=a.id;
  const open=el('button','activity-record-open');open.type='button';
  const body=el('span','activity-record-body');
  const range=linked&&linked.endDate&&linked.endDate>linked.startDate&&linked.startDate===a.date?dot(linked.startDate)+' ~ '+(linked.endDate.slice(0,4)===linked.startDate.slice(0,4)?dot(linked.endDate.slice(5)):dot(linked.endDate)):dot(a.date);
  const meta=el('span','activity-record-meta');meta.append(el('span','',range));
  const tagEl=el('span','moily-tag activity-type-tag',ty?.name||typeNameOf(data,a));if(colorOf(ty))tagEl.setAttribute('style','--type-color:'+colorOf(ty));meta.append(tagEl);
  if(certs)meta.append(el('span','activity-record-certs','인증 '+certs));
  /* 11-23-3 활동 제목 first */body.append(el('span','activity-record-title',a.customValues?.title||linked?.title||clubNameOf(data,a.clubId)+' · '+typeNameOf(data,a)),meta);
  open.append(tile(kindOf(a),colorOf(ty),28),body);
  open.onclick=()=>{state.detailId=a.id;state.editing=false;state.message='';state.menuId=null;refresh();window.scrollTo(0,0);};
  const opened=state.menuId===a.id,more=el('button','calendar-tool activity-record-more');more.type='button';more.setAttribute('aria-label',(a.customValues?.title||linked?.title||typeNameOf(data,a))+' 메뉴');more.setAttribute('aria-expanded',String(opened));more.append(moilyIcon('more',{size:22}));
  const focus=sel=>document.querySelector?.('[data-activity="'+String(a.id).replace(/["\\]/g,'')+'"] '+sel)?.focus?.();
  more.onclick=()=>{state.menuId=opened?null:a.id;refresh();focus(opened?'.activity-record-more':'.activity-record-menu button');};
  card.append(open,more);
  if(opened){
   const menu=el('div','activity-record-menu');menu.setAttribute('role','group');menu.setAttribute('aria-label','기록 메뉴');menu.onkeydown=e=>{if(e.key==='Escape'){state.menuId=null;refresh();focus('.activity-record-more');}};
   menu.append(button('수정',{variant:'secondary',onClick:()=>{if(state.busy)return;state.menuId=null;state.detailId=a.id;state.editing=true;refresh();window.scrollTo(0,0);}}));
   menu.append(button('삭제',{variant:'secondary',onClick:async()=>{
    if(state.busy)return;
    const notes=[a.scheduleId&&linked?.status==='completed'&&'연결된 일정은 다시 "예정"으로 바뀌어요.',certs&&'이 기록으로 추가한 인증 '+certs+'개가 취소돼요.'].filter(Boolean);
    if(!await moilyAsk('이 활동 기록을 삭제하시겠어요?\n'+[...notes,'휴지통에서 복구할 수 있어요.'].join('\n')))return;
    state.busy=true;state.menuId=null;state.message='삭제 중…';refresh();
    try{await api.trash(a.id,a.version,certsOf(data,a.id).map(c=>c.id));state.message='활동 기록을 휴지통으로 옮겼어요.';}
    catch{state.message='삭제하지 못했어요. 다른 기기에서 변경되었거나 연결 상태에 문제가 있을 수 있어요.';}
    finally{state.busy=false;refresh();}
   }}));
   card.append(menu);
  }
  recent.append(card);
 }
 root.append(recent);

 const trashed=data.activities.filter(a=>a.deletedAt).length;
 const trashLink=el('button','clubs-trash-link','휴지통'+(trashed?' '+trashed:''));trashLink.type='button';trashLink.setAttribute('aria-label','휴지통, 활동 기록 '+trashed+'개');trashLink.onclick=()=>{state.trash=true;state.message='';state.menuId=null;refresh();window.scrollTo(0,0);};
 root.append(trashLink);
 return root;
}

function renderDetail(data,a,state,refresh,api){
 const root=el('section','moily-stack activity-form activity-detail'),date=activityDate(a);
 root.append(button('‹ 활동 기록',{variant:'secondary',onClick:()=>{if(state.busy)return;state.detailId=null;refresh();}}),el('h2','moily-heading','기록 상세'));
 const hero=el('section','schedule-detail-hero moily-stack');hero.append(...(a.customValues?.title?[el('h3','',a.customValues.title),el('p','activity-hero-kind',clubNameOf(data,a.clubId)+' · '+typeNameOf(data,a))]:[el('h3','',clubNameOf(data,a.clubId)+' · '+typeNameOf(data,a))]),el('p','',date+(factsOf(a).length?' · '+factsOf(a).join(' · '):'')));root.append(hero);if(api.bookmark){hero.className+=' has-bookmark';hero.append(moilyBookmarkButton(data,'activity',a.id,on=>api.bookmark('activity',a.id,on),{round:true}));}
 /* 11-28-2 the record's photos under the title */
 {const g=photoGrid(a,a.customValues?.title||typeNameOf(data,a));if(g){const box=el('section','moily-panel activity-photos-view');box.append(g);root.append(box);}}
 const info=el('section','moily-panel moily-stack');
 const row=(label,value)=>{const r=el('div','schedule-detail-row');r.append(el('span','moily-caption',label),el('p','',value));info.append(r);};
 const linked=a.scheduleId&&(data.schedules||[]).find(s=>s.id===a.scheduleId);
 if(a.scheduleId)row('연결된 일정',linked?linked.title+(linked.deletedAt?' (휴지통)':''):'삭제된 일정');
 const certs=certsOf(data,a.id).filter(c=>c.status==='valid');
 if(certs.length)row('인증',certs.map(c=>c.targetId).join(', '));
 row('후기',a.review||'없음');
 root.append(info);
 const msg=el('p','moily-caption');msg.setAttribute('role','status');
 const edit=button('기록 수정',{variant:'secondary',onClick:()=>{if(state.busy)return;state.editing=true;refresh();}});
 const trash=button('기록 삭제',{variant:'secondary',onClick:async()=>{
  if(state.busy)return;
  const notes=[a.scheduleId&&linked?.status==='completed'&&'연결된 일정은 다시 "예정"으로 바뀌어요.',certs.length&&'이 기록으로 추가한 인증 '+certs.length+'개가 취소돼요.'].filter(Boolean);
  if(!await moilyAsk('이 활동 기록을 삭제하시겠어요?\n'+[...notes,'휴지통에서 복구할 수 있어요.'].join('\n')))return;
  state.busy=true;edit.disabled=trash.disabled=true;msg.textContent='삭제 중…';
  try{await api.trash(a.id,a.version,certsOf(data,a.id).map(c=>c.id));state.busy=false;state.detailId=null;state.message='활동 기록을 휴지통으로 옮겼어요.';refresh();}
  catch{state.busy=false;edit.disabled=trash.disabled=false;msg.textContent='삭제하지 못했어요. 다른 기기에서 변경되었거나 연결 상태에 문제가 있을 수 있어요.';}
 }});
 trash.classList.add('schedule-trash-button');/* 11-23-2c 기록 수정 · 기록 삭제 side by side */const acts=el('div','activity-actions');acts.append(edit,trash);root.append(acts,msg);
 return root;
}

function renderTrash(data,state,refresh,api){
 const root=el('section','moily-stack activity-form');
 const back=state.trashBack;root.append(button(back?'‹ 휴지통':'‹ 활동 기록',{variant:'secondary',onClick:()=>{if(state.busy)return;state.trash=false;if(back){state.trashBack=null;back();return;}refresh();}}),el('h2','moily-heading','활동 기록 휴지통'));
 const rows=data.activities.filter(a=>a.deletedAt).map(a=>({...a,date:activityDate(a)})).sort((a,b)=>b.date.localeCompare(a.date));
 if(!rows.length)root.append(el('p','moily-panel','휴지통이 비어 있어요.'));
 const top=el('p','moily-caption',state.trashMessage||'');top.setAttribute('role','status');
 // Permanent delete: the record and the certifications it had earned are removed for good.
 const purge=async(ids,label)=>{
  if(state.busy||!api.purge||!await moilyAsk(label+'\n완전히 삭제한 기록은 되돌릴 수 없어요.'))return;
  state.busy=true;state.trashMessage='삭제 중…';refresh();
  try{const n=await api.purge(ids);state.trashMessage=n+'개 기록을 완전히 삭제했어요.';}catch{state.trashMessage='삭제하지 못했어요. 연결 상태를 확인해 주세요.';}
  state.busy=false;refresh();
 };
 if(rows.length&&api.purge){const empty=button('휴지통 비우기 ('+rows.length+')',{variant:'secondary',disabled:!!state.busy,onClick:()=>purge(rows.map(a=>a.id),'휴지통의 활동 기록 '+rows.length+'개를 모두 완전히 삭제할까요?')});empty.classList.add('trash-purge');root.append(empty);}
 root.append(top);
 for(const a of rows){
  const card=el('article','moily-panel moily-stack');
  card.append(el('p','activity-item-title',clubNameOf(data,a.clubId)+' · '+typeNameOf(data,a)),el('p','moily-caption',[a.date,...factsOf(a)].join(' · ')));
  const club=(data.clubs||[]).find(c=>c.id===a.clubId),active=club?.status==='active'&&!club.deletedAt;
  if(!active)card.append(el('p','moily-caption','모임을 먼저 복구해야 기록을 복구할 수 있어요.'));
  const msg=el('p','moily-caption');msg.setAttribute('role','status');
  const restore=button('복구하기',{variant:'secondary',disabled:!active,onClick:async()=>{
   if(state.busy||!await moilyAsk('이 활동 기록을 복구하시겠어요?'))return;
   state.busy=true;restore.disabled=true;msg.textContent='복구 중…';
   try{await api.restore(a.id,a.version,certsOf(data,a.id).map(c=>c.id));state.busy=false;state.message='활동 기록을 복구했어요.';refresh();}
   catch{state.busy=false;restore.disabled=false;msg.textContent='복구하지 못했어요. 연결 상태와 모임 상태를 확인해 주세요.';}
  }});
  const forever=api.purge?button('완전 삭제',{variant:'secondary',disabled:!!state.busy,onClick:()=>purge([a.id],'이 활동 기록을 완전히 삭제할까요?')}):null;if(forever)forever.classList.add('trash-purge');
  /* 11-25-6 복구하기 · 완전 삭제 side by side, like the schedule trash */
  const actions=el('div','trash-actions');actions.append(...[restore,forever].filter(Boolean));
  card.append(actions,msg);root.append(card);
 }
 return root;
}

function renderForm(data,clubs,state,refresh,api,edit){
 const root=el('section','moily-stack activity-form');
 const form=el('form','moily-stack');
 const leave=()=>{if(state.busy)return;dropPhotoDraft(state);state.newRecordId=null;if(edit)state.editing=false;else state.creating=false;refresh();};
 /* 11-23-2 활동기록 작성 (모임관리 시안): one-line head, 활동 제목 · 날짜 first, the club as a chip when it is already chosen,
    activity types as tiles, 거리 · 시간 · 후기 · 경비 folded into 더 입력하기, a full-width 저장하기. */
 const head=el('div','activity-form-head'),back=el('button','activity-form-back');back.type='button';back.setAttribute('aria-label',edit?'기록 상세로 돌아가기':'기록으로 돌아가기');back.append(moilyIcon('chevron',{size:22}));back.onclick=leave;
 head.append(back,el('h2','activity-form-title',edit?'기록 수정':'활동기록 작성'));root.append(head,form);
 const basic=el('section','moily-panel moily-stack');form.append(basic);
 const today=localDate(new Date());
 const title=field(basic,'활동 제목 (선택)','title','text',edit?.customValues?.title||'');title.maxLength=60;title.placeholder='예) 치악산 비로봉';
 const date=field(basic,'활동 날짜 *','completedDate','date',edit?activityDate(edit):today,true);date.max=today;
 let club=null,type=null;
 /* 11-28-2 the new record keeps one id while the form is open, so its photo folder and the photo draft stay with it */
 const id=edit?edit.id:(state.newRecordId??=crypto.randomUUID());
 form.append(photoField(state,id,edit));
 const pick=el('section','moily-panel moily-stack activity-pick');form.append(pick);
 if(edit)pick.append(el('p','activity-item-title',clubNameOf(data,edit.clubId)+' · '+typeNameOf(data,edit)));
 else{
  const preset=state.createPreset,fixed=preset&&clubs.some(c=>c.id===preset.clubId)?preset.clubId:'';
  if(fixed){club=el('input','');club.type='hidden';club.name='clubId';club.value=fixed;const row=el('div','activity-pick-row');row.append(el('span','clubs-field-label','모임'),el('span','moily-tag activity-club-chip',clubNameOf(data,fixed)));pick.append(row,club);}
  else{club=field(pick,'모임 *','clubId','select','',true);options(club,clubs.map(c=>[c.id,c.name]));if(state.clubFilter&&clubs.some(c=>c.id===state.clubFilter))club.value=state.clubFilter;if(!club.value&&clubs[0])club.value=clubs[0].id;}
  type=el('input','');type.type='hidden';type.name='activityTypeId';type.value='';
  const tiles=el('div','clubs-type-tiles activity-type-tiles');tiles.setAttribute('role','radiogroup');tiles.setAttribute('aria-label','활동 유형');pick.append(el('span','clubs-field-label','활동 유형 *'),tiles,type);
  const drawTypes=()=>{
   const list=(data.activityTypes||[]).filter(x=>x.clubId===club.value&&!x.isHidden&&!x.deletedAt).sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0));
   if(!list.some(x=>x.id===type.value))type.value=preset&&club.value===preset.clubId&&list.some(x=>x.id===preset.activityTypeId)?preset.activityTypeId:(list[0]?.id||'');
   tiles.replaceChildren(...list.map(x=>{const b=el('button','clubs-type-tile');b.type='button';b.setAttribute('role','radio');const on=x.id===type.value;b.setAttribute('aria-checked',String(on));b.append(moilyIcon(moilyTypeIconName(x,clubs.find(c=>c.id===x.clubId)),{size:26}),el('span','',x.name));if(on){const ok=el('span','clubs-type-check');ok.append(moilyIcon('check',{size:14}));b.append(ok);}b.onclick=()=>{type.value=x.id;drawTypes();};return b;}));
   if(!list.length)tiles.append(el('p','moily-caption','이 모임에 활동 유형이 없어요. 모임 설정 → 활동 유형 관리에서 추가해 주세요.'));
  };
  if(!fixed)club.onchange=()=>{type.value='';drawTypes();};drawTypes();
 }

 const more=el('details','moily-panel moily-stack activity-more');more.append(el('summary','','더 입력하기 (거리 · 시간 · 후기 · 경비)'));form.append(more);
 if(edit&&(Number.isFinite(edit.actualDistance)||Number.isFinite(edit.actualDuration)||edit.review||edit.actualCost!=null))more.open=true;
 const v=x=>x==null?'':String(x);
 const distance=field(more,'이동 거리 (km)','actualDistance','number',v(edit?.actualDistance));distance.min='0';distance.max='100000';distance.step='0.01';distance.placeholder='km';
 const time=el('fieldset','activity-duration');time.append(el('legend','','소요 시간'));more.append(time);
 const d=edit&&Number.isFinite(edit.actualDuration)?edit.actualDuration:null;
 const hours=field(time,'시간','durationHours','number',d===null?'':String(Math.floor(d/60)));hours.min='0';hours.max='166';hours.step='1';hours.placeholder='시간';
 const mins=field(time,'분','durationMinutes','number',d===null?'':String(d%60));mins.min='0';mins.max='59';mins.step='1';mins.placeholder='분';
 const review=field(more,'후기','review','textarea',edit?.review||'');review.maxLength=3000;
 const cost=field(more,'경비 (원)','actualCost','number',v(edit?.actualCost));cost.min='0';cost.max='1000000000';cost.step='1';

 const msg=el('p','');msg.setAttribute('role','status');
 const save=button(edit?'변경사항 저장':'저장하기',{variant:'primary'});save.type='submit';save.classList.add('activity-save');form.append(msg,save);
 form.onsubmit=async e=>{
  e.preventDefault();if(state.busy)return;if(state.photoDraft?.busy){msg.textContent='사진을 준비하고 있어요. 잠시 후 다시 눌러 주세요.';return;}
  if(type&&!type.value){msg.textContent='활동 유형을 골라 주세요. 모임에 활동 유형이 없다면 모임 관리에서 추가해 주세요.';return;}
  if(date.value>today){msg.textContent='오늘 이후 날짜는 기록할 수 없어요.';return;}
  const {durationHours,durationMinutes,...values}=Object.fromEntries(new FormData(form));
  const total=durationHours===''&&durationMinutes===''?'':Number(durationHours||0)*60+Number(durationMinutes||0);
  const pd=state.photoDraft,draft={...values,actualDuration:total,id,photoBlobs:(pd?.added||[]).map(p=>p.blob),...(edit?{photoKeep:(pd?.keep||[]).map(p=>p.path)}:{})};
  state.busy=true;save.disabled=true;msg.textContent='저장 중…';
  try{
   if(edit){await api.update(edit.id,edit.version,draft);dropPhotoDraft(state);state.busy=false;state.editing=false;state.message='';}
   else{await api.create(draft);dropPhotoDraft(state);state.newRecordId=null;state.busy=false;state.creating=false;state.showAll=false;state.message='활동을 기록했어요.';if(state.clubFilter&&state.clubFilter!==draft.clubId)state.clubFilter='';}
   refresh();
  }catch(err){state.busy=false;save.disabled=false;msg.textContent=moilyPhotoMessage(err)||(edit?'저장하지 못했어요. 다른 기기에서 변경되었거나 입력값·연결 상태에 문제가 있을 수 있어요.':'저장하지 못했어요. 입력값과 연결 상태를 확인해 주세요.');}
 };
 return root;
}

/* 11-9-2 schedule completion (Figma V2/14). Certification types follow the previous app: 100대 명산, 100플러스 명산, 섬앤산; any other text is a custom catalog without a fixed goal. */
const CATALOGS=moilyChallengeTemplates.map(x=>({id:x.id,label:x.title,goal:x.goal,names:x.names}));
/* 11-18-3 인증 tab: 100대 명산 · 100플러스 명산 · 섬앤산 — what was certified (from the records) and what the calendar
   has planned (schedules with a certification type and targets, e.g. the 오르내림 calendar), per catalog. */
const toDay=v=>{const d=v?.toDate?v.toDate():v instanceof Date?v:typeof v==='string'?new Date(v):null;return d&&!Number.isNaN(d.getTime())?localDate(d):'';};
const weekday=s=>['일','월','화','수','목','금','토'][new Date(Number(s.slice(0,4)),Number(s.slice(5,7))-1,Number(s.slice(8,10))).getDay()];
/* 11-18-5 인증·도전: the member's own programs (opt-in), in their order. A certification or a schedule's 인증 유형 belongs
   to a program when it names the template ("100플러스 명산" → 100+), the program's catalog id, or the program's name. */
const squashText=s=>String(s||'').replace(/\s/g,'');
const catalogKey=text=>moilyChallengeTemplate(text)?.id||squashText(text);
/* A template program always reads with the template's current name and total (e.g. 100+ → 100+ 명산). */
const withTemplateName=c=>{const x=c.templateId&&moilyChallengeTemplates.find(y=>y.id===c.templateId);return x?{...c,title:x.title,goal:x.goal}:c;};
export function myChallenges(data){
 return Array.isArray(data.challenges)?data.challenges.filter(c=>c.status==='active'&&!c.deletedAt).map(withTemplateName).sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0)||String(a.title).localeCompare(String(b.title))):[];
}
export function certificationOverview(data,{clubId='',clubIds=null,today=localDate(new Date())}={}){
 const certs=(data.certifications||[]).filter(c=>c.status==='valid'&&!c.deletedAt&&(!clubId||c.clubId===clubId)&&(!clubIds||clubIds.has(c.clubId)));
 return myChallenges(data).map(p=>{
  const keys=new Set([catalogKey(p.templateId||p.catalogId),catalogKey(p.title)].filter(Boolean)),mine=text=>!!squashText(text)&&keys.has(catalogKey(text));
  const done=certs.filter(c=>mine(c.catalogId)).map(c=>{const a=(data.activities||[]).find(x=>x.id===c.activityId&&!x.deletedAt),s=a?.scheduleId&&(data.schedules||[]).find(x=>x.id===a.scheduleId);return {id:c.id,target:c.targetId,day:toDay(c.certifiedAt)||(a?activityDate(a):''),activityId:a?a.id:null,title:s?.title||''};})
   .sort((x,y)=>y.day.localeCompare(x.day)||x.target.localeCompare(y.target));
  const have=new Set(done.map(x=>x.target)),planned=[];
  for(const s of data.schedules||[]){
   const cv=s.customValues||{};if(s.deletedAt||s.status!=='planned'||(clubId&&s.clubId!==clubId)||!mine(cv.certificationType))continue;
   const end=s.endDate&&s.endDate>=s.startDate?s.endDate:s.startDate;if(typeof end!=='string'||end<today)continue;
   /* 인증 대상 left empty: the schedule title is the place (e.g. 팔봉산). */
   const targets=certificationTargets(cv.certificationTarget),guess=!targets.length&&certificationTargets(s.title).length===1;
   for(const target of guess?certificationTargets(s.title):targets)if(!have.has(target))planned.push({target,day:s.startDate,scheduleId:s.id,title:s.title||'일정',guess});
  }
  planned.sort((x,y)=>x.day.localeCompare(y.day)||x.target.localeCompare(y.target));
  return {id:p.id,label:p.title,goal:Number.isInteger(p.goal)&&p.goal>0?p.goal:null,count:have.size,done,planned,program:p};
 });
}
function renderCerts(data,state,refresh,api){
 const root=el('section','cert-tab');
 if(data.errors?.challenges||data.errors?.certifications){root.append(moilyLoadError({title:'인증·도전을 불러오지 못했어요.'}));return root;}
 if(!Array.isArray(data.challenges)||!Array.isArray(data.certifications)){root.append(moilyLoading({label:'인증·도전을 불러오는 중',rows:3}));return root;}
 const overview=certificationOverview(data,{clubIds:activityScope(data,state,api?.templates)});
 const openAdd=()=>{state.challengeAdd=true;state.challengeField=null;state.challengePick=[];state.challengeMenu=null;state.message='';refresh();window.scrollTo(0,0);};
 const listHead=el('div','activity-section-head'),add=el('button','goal-add');add.type='button';add.append(moilyIcon('plus',{size:18}),el('span','','추가'));add.setAttribute('aria-label','인증·도전 추가');add.onclick=openAdd;
 listHead.append(el('h3','moily-card-title','나의 인증·도전'),add);root.append(listHead);
 if(!overview.length){
  const empty=el('section','moily-panel cert-empty'),art=el('span','goal-row-icon cert-empty-art');art.setAttribute('aria-hidden','true');art.append(moilyIcon('crown',{size:28}));
  empty.append(art,el('p','cert-empty-title','아직 추가한 인증·도전이 없어요'),el('p','moily-caption','100대 명산처럼 정해진 도전을 고르거나, 나만의 인증·도전을 만들어 기록을 모아 보세요.'),button('인증·도전 추가하기',{onClick:openAdd}));
  root.append(empty);return root;
 }
 const sel=overview.find(x=>x.id===state.certCatalog)||overview[0];
 const countText=x=>x.goal?' / '+x.goal:'곳';
 const bar=(ratio,label)=>{const b=el('span','goal-row-bar');b.setAttribute('role','progressbar');b.setAttribute('aria-valuemin','0');b.setAttribute('aria-valuemax','100');b.setAttribute('aria-valuenow',String(Math.floor(ratio*100)));b.setAttribute('aria-label',label);const fill=el('span','goal-row-fill');fill.setAttribute('style','width:'+Math.round(ratio*100)+'%');b.append(fill);return b;};
 const pick=el('div','cert-catalogs');pick.setAttribute('role','group');pick.setAttribute('aria-label','인증 종류');
 for(const x of overview){const b=el('button','cert-catalog');b.type='button';b.setAttribute('aria-pressed',String(x===sel));const nums=el('span','cert-catalog-count');nums.append(el('strong','',String(x.count)),countText(x));b.append(el('span','cert-catalog-name',x.label),nums);if(x.goal)b.append(bar(Math.min(1,x.count/x.goal),x.label+' 진행률'));b.onclick=()=>{state.certCatalog=x.id;state.certAll=false;state.challengeMenu=null;refresh();};pick.append(b);}
 root.append(pick);
 const hero=el('section','cert-hero'),big=el('p','cert-hero-count');big.append(el('strong','',String(sel.count)),countText(sel));
 const top=el('div','cert-hero-top'),more=el('button','cert-hero-more');more.type='button';more.setAttribute('aria-label',sel.label+' 메뉴');more.setAttribute('aria-expanded',String(state.challengeMenu===sel.id));more.append(moilyIcon('more',{size:22}));
 const focusIn=s=>document.querySelector?.(s)?.focus?.();
 more.onclick=()=>{const was=state.challengeMenu===sel.id;state.challengeMenu=was?null:sel.id;refresh();focusIn(was?'.cert-hero-more':'.cert-menu-item');};top.append(el('h3','',sel.label),more);hero.append(top,big);
 if(sel.goal){const ratio=Math.min(1,sel.count/sel.goal);hero.append(el('p','cert-hero-sub',Math.floor(ratio*100)+'% 달성 · 남은 곳 '+Math.max(0,sel.goal-sel.count)+'곳'),bar(ratio,sel.label+' 진행률'));}
 else hero.append(el('p','cert-hero-sub','전체 수 없이 인증한 곳을 모으고 있어요'));
 if(state.challengeMenu===sel.id){
  const menu=el('div','cert-menu');menu.setAttribute('role','group');menu.setAttribute('aria-label',sel.label+' 메뉴');menu.onkeydown=e=>{if(e.key==='Escape'){state.challengeMenu=null;refresh();focusIn('.cert-hero-more');}};
  const item=(label,fn)=>{const b=el('button','cert-menu-item',label);b.type='button';b.onclick=fn;menu.append(b);};
  if(!sel.program.templateId)item('수정',()=>{state.challengeMenu=null;state.challengeOwn={id:sel.id};state.message='';refresh();window.scrollTo(0,0);});
  item('빼기',async()=>{
   if(state.busy||!await moilyAsk('「'+sel.label+'」을(를) 인증·도전에서 뺄까요?\n인증 기록은 그대로 남고, 다시 추가하면 돌아와요.'))return;
   state.busy=true;state.challengeMenu=null;
   try{await api.removeChallenge(sel.id,sel.program.version);state.certCatalog=null;state.message='「'+sel.label+'」을(를) 뺐어요. 인증 기록은 그대로 있어요.';}
   catch{state.message='빼지 못했어요. 다른 기기에서 바뀌었거나 연결 상태에 문제가 있을 수 있어요.';}
   state.busy=false;refresh();
  });
  hero.append(menu);
 }
 root.append(hero);
 const icon=(name,cls)=>{const s=el('span','goal-row-icon '+cls);s.append(moilyIcon(name,{size:24}));return s;};
 const section=(title,count)=>{const s=el('section','cert-section'),h=el('div','activity-section-head');const t=el('h3','moily-card-title',title);if(count!=null)t.append(el('span','cert-section-count',' '+count));h.append(t);s.append(h);return [s,h];};
 const [plan]=section('예정된 인증',sel.planned.length);
 if(!sel.planned.length)plan.append(moilyEmpty({icon:'calendar',title:'캘린더에 예정된 '+sel.label+' 인증 일정이 없어요.',compact:true}));
 else{const list=el('div','moily-panel goal-list');for(const p of sel.planned){const row=el('button','goal-row cert-row');row.type='button';const body=el('span','goal-row-body cert-row-body');body.append(el('span','goal-row-title',p.target),el('span','cert-row-meta',[p.day.slice(5).replace('-','.')+'('+weekday(p.day)+')',p.title!==p.target&&p.title,p.guess&&'인증 대상은 일정 제목으로'].filter(Boolean).join(' · ')));row.append(icon('calendar','is-planned'),body,el('span','moily-tag cert-planned-tag','예정'));row.setAttribute('aria-label',p.target+', '+p.day+' '+p.title+', 일정 보기');row.onclick=()=>api.openSchedule?.(p.scheduleId);list.append(row);}plan.append(list);}
 root.append(plan);
 const [done,head]=section('인증한 곳',sel.done.length);
 if(sel.done.length>10){const all=el('button','activity-more-link',state.certAll?'접기':'전체보기');all.type='button';all.setAttribute('aria-expanded',String(!!state.certAll));if(!state.certAll)all.append(moilyIcon('chevron',{size:16}));all.onclick=()=>{state.certAll=!state.certAll;refresh();};head.append(all);}
 if(!sel.done.length)done.append(moilyEmpty({icon:'crown',title:'아직 인증한 곳이 없어요.',compact:true}));
 else{const list=el('div','moily-panel goal-list');for(const c of state.certAll?sel.done:sel.done.slice(0,10)){const row=el('button','goal-row cert-row');row.type='button';row.disabled=!c.activityId;const body=el('span','goal-row-body cert-row-body');body.append(el('span','goal-row-title',c.target),el('span','cert-row-meta',[c.day.replace(/-/g,'.'),c.title!==c.target&&c.title].filter(Boolean).join(' · ')));const mark=el('span','goal-done-mark');mark.append(moilyIcon('check',{size:18,label:'인증'}));row.append(icon('hike','is-done'),body,mark);row.setAttribute('aria-label',c.target+', '+(c.day||'날짜 없음')+' 인증'+(c.activityId?', 기록 보기':''));if(c.activityId)row.onclick=()=>{state.detailId=c.activityId;state.editing=false;state.message='';refresh();window.scrollTo(0,0);};list.append(row);}done.append(list);}
 root.append(done);
 return root;
}

/* 11-18-5 인증·도전 추가: 분야 → 템플릿 체크 → 고른 항목 → 추가, or 나만의 인증·도전 만들기. */
function renderChallengeAdd(data,state,refresh,api){
 const root=el('section','moily-stack activity-form challenge-add');
 const leave=()=>{if(state.busy)return;state.challengeAdd=false;state.challengeField=null;state.challengePick=[];refresh();window.scrollTo(0,0);};
 root.append(button('‹ 인증·도전',{variant:'secondary',onClick:leave}),el('h2','moily-heading','인증·도전 추가'));
 const active=new Set(myChallenges(data).map(c=>c.templateId).filter(Boolean)),pick=(state.challengePick||=[]).filter(id=>!active.has(id));state.challengePick=pick;
 const fieldPanel=el('section','moily-panel moily-stack'),chips=el('div','clubs-filters challenge-fields');chips.setAttribute('role','group');chips.setAttribute('aria-label','분야');
 for(const [key,label] of moilyChallengeFields){const b=el('button','moily-button',label);b.type='button';b.setAttribute('aria-pressed',String(state.challengeField===key));b.onclick=()=>{state.challengeField=key;refresh();};chips.append(b);}
 fieldPanel.append(el('h3','moily-card-title','분야'),chips);root.append(fieldPanel);
 const list=el('section','moily-panel moily-stack');list.append(el('h3','moily-card-title','템플릿'));
 if(!state.challengeField)list.append(el('p','moily-caption','분야를 고르면 고를 수 있는 인증·도전이 보여요.'));
 else{
  const temps=moilyChallengeTemplates.filter(x=>x.field===state.challengeField);
  if(!temps.length)list.append(el('p','moily-caption','이 분야는 아직 준비된 템플릿이 없어요. 나만의 인증·도전을 만들어 보세요.'));
  else{const box=el('div','challenge-options');box.setAttribute('role','group');box.setAttribute('aria-label','템플릿');
   for(const x of temps){const on=active.has(x.id),picked=pick.includes(x.id),b=el('button','challenge-option');b.type='button';b.setAttribute('role','checkbox');b.setAttribute('aria-checked',String(on||picked));b.disabled=on;
    const mark=el('span','challenge-option-mark');if(on||picked)mark.append(moilyIcon('check',{size:16}));
    const body=el('span','challenge-option-body');body.append(el('span','challenge-option-title',x.title),el('span','challenge-option-meta',on?'이미 추가했어요':'전체 '+x.goal+'곳'));
    b.append(mark,body);b.onclick=()=>{state.challengePick=picked?pick.filter(id=>id!==x.id):[...pick,x.id];refresh();};box.append(b);}
   list.append(box);}
 }
 const own=button('+ 나만의 인증·도전 만들기',{variant:'secondary',onClick:()=>{state.challengeOwn={field:state.challengeField||''};state.message='';refresh();window.scrollTo(0,0);}});own.classList.add('challenge-own-button');list.append(own);
 root.append(list);
 const chosen=el('section','moily-panel moily-stack');chosen.append(el('h3','moily-card-title','고른 항목 '+pick.length));
 if(!pick.length)chosen.append(el('p','moily-caption','아직 고른 항목이 없어요.'));
 else{const row=el('div','challenge-chosen');for(const id of pick){const x=moilyChallengeTemplates.find(y=>y.id===id),b=el('button','moily-tag challenge-chip');b.type='button';b.setAttribute('aria-label',x.title+' 선택 해제');b.append(el('span','',x.title),el('span','challenge-chip-x','×'));b.onclick=()=>{state.challengePick=pick.filter(y=>y!==id);refresh();};row.append(b);}chosen.append(row);}
 const msg=el('p','');msg.setAttribute('role','status');
 const save=button(pick.length?pick.length+'개 추가':'추가',{disabled:!pick.length||!!state.busy,onClick:async()=>{
  if(state.busy||!pick.length)return;state.busy=true;save.disabled=true;msg.textContent='추가 중…';
  try{const ids=await api.saveChallenges(pick.map(id=>({templateId:id})));state.busy=false;state.challengeAdd=false;state.challengeField=null;state.challengePick=[];state.certCatalog=ids?.[0]||pick[0];state.message=pick.map(id=>moilyChallengeTemplates.find(y=>y.id===id).title).join(' · ')+'을(를) 추가했어요.';refresh();window.scrollTo(0,0);}
  catch{state.busy=false;save.disabled=false;msg.textContent='추가하지 못했어요. 연결 상태를 확인해 주세요.';}
 }});
 chosen.append(msg,save);root.append(chosen);
 return root;
}
/* 나만의 인증·도전: name, field, optional total. The same name again brings back a program that was taken out. */
function renderChallengeOwn(data,state,refresh,api,edit){
 const root=el('section','moily-stack activity-form challenge-own'),form=el('form','moily-stack');
 const leave=()=>{if(state.busy)return;state.challengeOwn=null;refresh();window.scrollTo(0,0);};
 root.append(button(edit?'‹ 인증·도전':'‹ 인증·도전 추가',{variant:'secondary',onClick:leave}),el('h2','moily-heading',edit?'인증·도전 수정':'나만의 인증·도전'),form);
 const panel=el('section','moily-panel moily-stack');form.append(panel);
 const title=field(panel,'이름 *','title','text',edit?.title||'',true);title.maxLength=moilyChallengeLimits.title;title.placeholder='예: 지리산 둘레길 완주, 풀코스 마라톤';
 const kind=field(panel,'분야 *','field','select');options(kind,[['','분야 선택'],...moilyChallengeFields]);kind.value=edit?.field||state.challengeOwn?.field||'';kind.required=true;
 const goal=field(panel,'전체 수','goal','number',edit?.goal?String(edit.goal):'');goal.min='1';goal.max=String(moilyChallengeLimits.goal);goal.step='1';goal.placeholder='정해진 수가 없으면 비워 두세요';
 panel.append(el('p','moily-caption','인증할 때 같은 이름을 고르면 인증한 곳이 이 인증·도전에 모여요.'));
 const msg=el('p','');msg.setAttribute('role','status');
 const save=button(edit?'변경사항 저장':'만들기',{variant:'primary'});save.type='submit';form.append(msg,save);
 form.onsubmit=async e=>{
  e?.preventDefault?.();if(state.busy)return;
  const draft={field:kind.value,title:title.value.trim(),goal:goal.value.trim()?Number(goal.value):null};
  if(!draft.title){msg.textContent='이름을 입력해 주세요.';return;}
  if(!draft.field){msg.textContent='분야를 골라 주세요.';return;}
  if(!moilyValidChallengeDraft(draft)){msg.textContent='전체 수는 1부터 '+formatNumber(moilyChallengeLimits.goal)+' 사이의 정수로 넣어 주세요.';return;}
  const all=Array.isArray(data.challenges)?data.challenges:[],same=c=>c.id!==edit?.id&&squashText(c.title)===squashText(draft.title);
  if(moilyChallengeTemplate(draft.title)){msg.textContent='「'+moilyChallengeTemplate(draft.title).title+'」은(는) 템플릿에서 골라 추가해 주세요.';return;}
  if(all.some(c=>c.status==='active'&&same(c))){msg.textContent='같은 이름의 인증·도전이 있어요. 다른 이름을 써 주세요.';return;}
  const removed=!edit&&all.find(c=>c.status!=='active'&&!c.templateId&&same(c));
  if(!edit&&!removed&&myChallenges(data).length>=moilyChallengeLimits.count){msg.textContent='인증·도전은 '+moilyChallengeLimits.count+'개까지 추가할 수 있어요.';return;}
  state.busy=true;save.disabled=true;msg.textContent='저장 중…';
  try{
   let id=edit?.id,note;
   if(edit){await api.updateChallenge(edit.id,edit.version,draft);note='「'+draft.title+'」을(를) 수정했어요.';}
   else if(removed){[id]=await api.saveChallenges([{...draft,id:removed.id,catalogId:removed.catalogId}]);id||=removed.id;note='예전에 뺀 「'+removed.title+'」을(를) 다시 추가했어요. 인증 기록도 그대로 돌아왔어요.';}
   else{[id]=await api.saveChallenges([draft]);note='「'+draft.title+'」을(를) 만들었어요.';}
   state.busy=false;state.challengeOwn=null;state.challengeAdd=false;state.challengeField=null;state.challengePick=[];state.certCatalog=id||null;state.message=note;state.tab='certs';refresh();window.scrollTo(0,0);
  }catch{state.busy=false;save.disabled=false;msg.textContent='저장하지 못했어요. 입력값과 연결 상태를 확인해 주세요.';}
 };
 return root;
}

/* Display name for a stored certification type ("100플러스 명산" → "100+ 명산"). */
export function certificationLabel(text){return certificationCatalog(text)?.label||'';}
/* 11-18-6: with data, a member's own program is found by name and its catalog id is used (decision 4). */
export function certificationCatalog(text,data){
 const t=String(text||'').trim();if(!t)return null;
 const known=CATALOGS.find(c=>c.names.some(n=>n.replace(/\s/g,'')===t.replace(/\s/g,'')));
 if(known)return {id:known.id,label:known.label,goal:known.goal};
 const own=data&&Array.isArray(data.challenges)&&data.challenges.find(c=>!c.templateId&&!c.deletedAt&&squashText(c.title)===squashText(t));
 if(own)return {id:own.catalogId||own.id,label:own.title,goal:Number.isInteger(own.goal)?own.goal:null};
 return {id:t.slice(0,200),label:t.slice(0,200),goal:null};
}
/* 11-18-6 schedule 인증 유형: picked from my programs (decision 6). The stored value is the program name; an older
   value ("100플러스 명산") selects its program, anything else stays as it is. */
export function certificationOptions(data){return [['','선택 안 함'],...myChallenges(data).map(c=>[c.title,c.title])];}
export function certificationOptionValue(data,text){
 const t=String(text||'').trim();if(!t)return '';
 const cat=certificationCatalog(t,data),hit=myChallenges(data).find(c=>(c.templateId||c.catalogId)===cat.id||squashText(c.title)===squashText(t));
 return hit?hit.title:t;
}
export function certificationTargets(text){return [...new Set(String(text||'').split(/[,·\n\/]+/).map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean))].slice(0,50).map(x=>x.slice(0,200));}

export function renderCompletion(data,schedule,{onBack,onSave}){
 const root=el('section','moily-stack activity-form activity-completion');
 const cv=schedule.customValues||{},catalog=certificationCatalog(cv.certificationType,data),targets=catalog?certificationTargets(cv.certificationTarget):[];
 const certified=new Set((data.certifications||[]).filter(c=>catalog&&(c.catalogId===catalog.id||squashText(c.catalogId)===squashText(catalog.label))&&c.status==='valid'&&!c.deletedAt).map(c=>c.targetId));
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
  catch{delete form.dataset.busy;save.disabled=false;msg.textContent='저장하지 못했어요. 일정이 변경되었거나 모임·활동 유형을 사용할 수 없는 상태일 수 있어요.';}
 };
 return root;
}
