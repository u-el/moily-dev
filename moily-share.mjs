import {moilyAsk} from './moily-ask.mjs?v=11-27-6b';
import {button} from './moily-components.mjs';
import {moilyEmpty,moilyLoading,moilyLoadError} from './moily-empty.mjs?v=11-29-8';
/* 11-10 schedule sharing: card shared by the in-app share screen and the public share page. */
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const dayLabel=d=>{const x=new Date(d+'T00:00:00');return (x.getMonth()+1)+'월 '+x.getDate()+'일 ('+'일월화수목금토'[x.getDay()]+')';};
export function shareDateLabel(s){
 if(!s.startDate)return '날짜 미정';
 let t=s.startDate.slice(0,4)+'년 '+dayLabel(s.startDate);
 if(s.endDate&&s.endDate!==s.startDate)t+=' ~ '+dayLabel(s.endDate);
 if(s.startTime)t+=' · '+s.startTime+(s.endTime?' ~ '+s.endTime:'');
 return t;
}
export function shareCard(s,fromName){
 const card=el('article','moily-panel moily-stack share-card');
 if(fromName)card.append(el('p','moily-caption',fromName+'님이 공유한 일정'));
 if(s.activityTypeName)card.append(el('span','moily-chip',s.activityTypeName));
 card.append(el('h3','moily-heading',s.title),el('p','share-card-date',shareDateLabel(s)));
 const meeting=[s.meetingTime,s.meetingPlace].filter(Boolean).join(' · ');
 for(const [label,value] of [['장소',s.location],['집결',meeting],['교통',s.transport],['메모',s.memo]]){
  if(!value)continue;const row=el('div','schedule-detail-row');row.append(el('span','moily-caption',label),el('p','',value));card.append(row);
 }
 return card;
}
export const shareLink=id=>new URL('moily-share.html#'+id,location.href).href;
function linkBox(id,title,setMessage){
 const box=el('div','share-link'),field=el('input','moily-input');field.readOnly=true;field.value=shareLink(id);field.setAttribute('aria-label','공유 링크');field.onfocus=()=>field.select();
 const actions=el('div','share-link-actions');
 actions.append(button('링크 복사',{variant:'secondary',onClick:async()=>{try{await navigator.clipboard.writeText(field.value);setMessage('링크를 복사했어요.');}catch{field.select();setMessage('복사하지 못했어요. 링크를 길게 눌러 복사해 주세요.');}}}));
 if(navigator.share)actions.append(button('공유하기',{variant:'secondary',onClick:()=>navigator.share({title,text:title+' 일정을 공유해요.',url:field.value}).catch(()=>{})}));
 box.append(field,actions);return box;
}
/* state: {includeMemo, busy, created, list (null = not loaded), loading, listError, message}. refresh() re-renders only while this screen is current. */
export function renderShareManager(x,{state,typeName,fromName,api,onBack,refresh}){
 const root=el('section','moily-stack share-manager');
 root.append(button('‹ 일정 상세',{variant:'secondary',onClick:onBack}),el('h2','moily-heading','일정 공유'));
 const snapshot=api.snapshot(x,typeName,!!state.includeMemo);
 root.append(shareCard(snapshot,fromName));
 if(String(x.memo||'').trim()){
  const label=el('label','share-option'),check=document.createElement('input');check.type='checkbox';check.checked=!!state.includeMemo;check.onchange=()=>{state.includeMemo=check.checked;refresh();};
  label.append(check,el('span','','메모도 함께 공유'));root.append(label);
 }
 root.append(el('p','moily-caption','링크를 받은 사람은 로그인하지 않아도 위 내용을 볼 수 있어요. 동행, 예산, 준비물, 모임 이름은 공유되지 않아요.'));
 const status=el('p','moily-caption share-status',state.message||'');status.setAttribute('role','status');
 const setMessage=text=>{state.message=text;status.textContent=text;};
 const load=()=>{if(state.loading)return;state.loading=true;api.list().then(list=>{state.list=Array.isArray(list)?list:[];state.listError=false;},()=>{state.listError=true;state.list=[];}).finally(()=>{state.loading=false;refresh();});};
 const create=button(state.busy?'만드는 중…':'공유 링크 만들기',{onClick:async()=>{
  if(state.busy)return;state.busy=true;state.message='';refresh();
  try{state.created=await api.create(snapshot);state.message='공유 링크를 만들었어요. 복사하거나 바로 공유해 보세요.';state.list=null;}
  catch{state.message='링크를 만들지 못했어요. 연결 상태를 확인해 주세요.';}
  state.busy=false;refresh();
 }});create.disabled=!!state.busy;
 root.append(create);
 if(state.created)root.append(linkBox(state.created,snapshot.title,setMessage));
 root.append(status);
 const list=el('section','moily-panel moily-stack share-list');list.append(el('h3','moily-card-title','공유 중인 링크'));
 if(state.list===null){list.append(moilyLoading({label:'공유 링크를 불러오는 중',rows:2,compact:true}));load();}
 else if(state.listError)list.append(moilyLoadError({title:'공유 링크를 불러오지 못했어요.',compact:true}));
 else if(!state.list.length)list.append(el('p','moily-caption','공유 중인 링크가 없어요.'));
 else for(const item of state.list){
  const row=el('div','share-list-item'),created=item.createdAt?.toDate?.();
  const withMemo=api.includesMemo(item),stale=api.changed(item.snapshot,api.snapshot(x,typeName,withMemo));
  row.append(el('p','moily-caption',(created?created.toLocaleDateString('ko-KR')+' 만듦':'방금 만듦')+(withMemo?' · 메모 포함':'')),linkBox(item.id,item.snapshot?.title||snapshot.title,setMessage));
  if(stale){
   const update=button('최신 내용으로 업데이트',{onClick:async()=>{
    if(update.disabled)return;update.disabled=true;
    try{await api.update(item.id);state.list=null;state.message='공유 내용을 최신 일정으로 바꿨어요.';}
    catch{state.message='공유 내용을 바꾸지 못했어요. 다시 시도해 주세요.';update.disabled=false;}
    refresh();
   }});
   row.append(el('p','share-stale','일정이 바뀌어 이 링크에는 예전 내용이 보이고 있어요.'),update);
  }
  const stop=button('공유 중지',{variant:'secondary',onClick:async()=>{
   if(stop.disabled||!await moilyAsk('이 링크로 더 이상 일정을 볼 수 없게 할까요?\n중지한 링크는 다시 켤 수 없어요.'))return;
   stop.disabled=true;
   try{await api.revoke(item.id);state.list=state.list.filter(s=>s.id!==item.id);if(state.created===item.id)state.created=null;state.message='공유를 중지했어요.';}
   catch{state.message='공유를 중지하지 못했어요. 다시 시도해 주세요.';}
   refresh();
  }});stop.classList.add('share-stop');row.append(stop);list.append(row);
 }
 root.append(list);
 return root;
}
/* 11-10-2 import screen. state: {id, share (undefined = loading, null = unavailable), loadError, clubId, typeId, status, busy, message}. */
export function renderShareImport(state,{clubs,types,findExisting,api,refresh,onCancel,onOpen}){
 const root=el('section','moily-stack share-manager share-import');
 root.append(button('‹ 캘린더',{variant:'secondary',onClick:onCancel}),el('h2','moily-heading','공유 일정 가져오기'));
 if(state.share===undefined){
  root.append(moilyLoading({label:'공유 일정을 불러오는 중',rows:3}));
  if(!state.loading){state.loading=true;api.get(state.id).then(s=>{state.share=s??null;state.loadError=false;},()=>{state.loadError=true;}).finally(()=>{state.loading=false;if(state.loadError)state.share=null;refresh();});}
  return root;
 }
 if(!state.share?.snapshot){
  root.append(el('p','moily-panel',state.loadError?'공유 일정을 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.':'공유가 중지되었거나 없는 링크예요.'));
  if(state.loadError)root.append(button('다시 시도',{variant:'secondary',onClick:()=>{state.share=undefined;state.loadError=false;refresh();}}));
  return root;
 }
 root.append(shareCard(state.share.snapshot,state.share.fromName));
 if(state.share.kind==='legacy')root.append(el('p','moily-caption','예전 오르내림 캘린더에서 공유된 일정이에요. 코스 정보는 메모로, 준비물과 인증 정보는 각 항목으로 가져와요.'));
 const existing=findExisting(state.share.sourceId);
 if(existing){
  root.append(el('p','moily-panel','이미 내 캘린더로 가져온 일정이에요.'),button('가져온 일정 보기',{onClick:()=>onOpen(existing.id)}));
  return root;
 }
 if(!clubs){root.append(el('p','moily-caption','내 모임을 확인하는 중…'));return root;}
 if(!clubs.length){root.append(el('p','moily-panel','일정을 넣을 모임이 없어요. 모임을 먼저 만들어 주세요.'));return root;}
 if(!clubs.some(c=>c.id===state.clubId))state.clubId=clubs[0].id;
 const clubTypes=types.filter(t=>t.clubId===state.clubId);
 if(!clubTypes.some(t=>t.id===state.typeId))state.typeId=clubTypes[0]?.id||'';
 state.status??='planned';
 const needsDate=!state.share.snapshot.startDate;
 if(needsDate&&!/^\d{4}-\d{2}-\d{2}$/.test(state.startDate||'')){const d=new Date();state.startDate=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
 const form=el('form','moily-panel moily-stack share-import-form');form.noValidate=true;
 const field=(label,options,value,onChange)=>{const wrap=el('label','moily-field'),select=el('select','moily-input');wrap.append(el('span','moily-caption',label),select);for(const [v,text] of options){const o=el('option','',text);o.value=v;select.append(o);}select.value=value;select.disabled=!!state.busy;select.onchange=()=>onChange(select.value);return wrap;};
 form.append(el('h3','moily-card-title','어디에 넣을까요?'),
  field('모임',clubs.map(c=>[c.id,c.name]),state.clubId,v=>{state.clubId=v;state.typeId='';refresh();}),
  clubTypes.length?field('활동 유형',clubTypes.map(t=>[t.id,t.name]),state.typeId,v=>{state.typeId=v;}):el('p','moily-caption','이 모임에 사용할 수 있는 활동 유형이 없어요. 모임 관리에서 활동 유형을 추가해 주세요.'),
  field('일정 상태',[['planned','예정'],['interested','관심'],['undecided','미정']],state.status,v=>{state.status=v;}));
 if(needsDate){const wrap=el('label','moily-field'),input=el('input','moily-input');input.type='date';input.value=state.startDate;input.disabled=!!state.busy;input.onchange=()=>{state.startDate=input.value;};wrap.append(el('span','moily-caption','날짜 (원본에 날짜가 없어요)'),input);form.append(wrap);}
 const status=el('p','moily-caption share-status',state.message||'');status.setAttribute('role','status');
 const submit=button(state.busy?'추가하는 중…':'내 캘린더에 추가',{onClick:async()=>{
  if(state.busy||!state.typeId)return;state.busy=true;state.message='';refresh();
  try{const id=await api.import(state.id,{clubId:state.clubId,activityTypeId:state.typeId,status:state.status,...(needsDate?{startDate:state.startDate}:{})});state.busy=false;onOpen(id,true);return;}
  catch(e){state.message=e?.message==='Share unavailable'?'공유가 중지되어 가져올 수 없어요.':'가져오지 못했어요. 연결 상태를 확인한 뒤 다시 시도해 주세요.';}
  state.busy=false;refresh();
 }});submit.disabled=!!state.busy||!state.typeId;
 form.append(el('p','moily-caption','가져온 일정은 내 일정으로 저장되어 자유롭게 수정할 수 있어요.'),submit,status);
 root.append(form);
 return root;
}
/* 11-10-3 recipient panel on an imported schedule. state: {scheduleId, share (undefined = loading, null = unavailable), error, loadedAt, busy, message}. */
export function renderSourcePanel(x,state,{api,refresh}){
 const panel=el('section','moily-panel moily-stack share-source');panel.append(el('h3','moily-card-title','공유받은 일정'));
 if(String(x.sourceId).startsWith('legacy:')){panel.append(el('p','moily-caption','예전 오르내림 캘린더에서 공유받은 일정이에요. 이 일정은 원본 변경을 받지 않아요.'));return panel;}
 const load=()=>{if(state.loading)return;state.loading=true;api.get(x.sourceId).then(s=>{state.share=s??null;state.error=false;},()=>{state.error=true;state.share=null;}).finally(()=>{state.loading=false;state.loadedAt=Date.now();refresh();});};
 if(state.share===undefined){panel.append(el('p','moily-caption','원본 일정을 확인하는 중…'));load();return panel;}
 if(state.error){panel.append(el('p','moily-caption','원본 일정을 확인하지 못했어요.'),button('다시 확인',{variant:'secondary',onClick:()=>{state.share=undefined;state.error=false;refresh();}}));return panel;}
 if(!state.share?.snapshot){panel.append(el('p','moily-caption','원본 공유가 중지되어 더 이상 변경 사항을 받을 수 없어요.'));return panel;}
 const share=state.share,cv=x.customValues||{},seen=Number.isSafeInteger(cv.sourceVersion)?cv.sourceVersion:1,next=api.fields(share.snapshot);
 const dates=(a,b)=>a+(b&&b!==a?' ~ '+b:'');
 const mine={title:x.title,date:dates(x.startDate,x.endDate),startTime:cv.startTime||'',endTime:cv.endTime||'',location:x.location||'',meetingTime:cv.meetingTime||'',meetingPlace:cv.meetingPlace||'',transport:x.transport||'',memo:x.memo||''};
 const theirs={...next,date:dates(next.startDate,next.endDate)};
 const diffs=[['title','제목'],['date','날짜'],['startTime','시작 시간'],['endTime','종료 시간'],['location','장소'],['meetingTime','집결 시간'],['meetingPlace','집결 장소'],['transport','교통'],['memo','메모']].filter(([k])=>k in theirs&&(theirs[k]||'')!==(mine[k]||''));
 const from=share.fromName?share.fromName+'님이 공유한 일정을 가져왔어요.':'공유 링크에서 가져온 일정이에요.';
 if(share.version<=seen||!diffs.length){panel.append(el('p','moily-caption',from+(state.message?' '+state.message:'')));return panel;}
 panel.classList.add('share-source-changed');
 panel.append(el('p','',(share.fromName?share.fromName+'님이 ':'')+'원본 일정을 바꿨어요.'));
 for(const [k,label] of diffs){const row=el('div','schedule-detail-row');row.append(el('span','moily-caption',label),el('p','',(mine[k]||'없음')+' → '+(theirs[k]||'없음')));panel.append(row);}
 const status=el('p','moily-caption share-status',state.message||'');status.setAttribute('role','status');
 const run=mode=>async()=>{
  if(state.busy)return;state.busy=true;state.message='';refresh();
  try{await api.sync(mode);state.message=mode==='apply'?'변경 사항을 반영했어요.':'이번 변경은 반영하지 않았어요.';}
  catch(e){state.message=e?.message==='Share unavailable'?'원본 공유가 중지되었어요.':'저장하지 못했어요. 일정이 바뀌었거나 연결 상태에 문제가 있을 수 있어요.';if(e?.message==='Share unavailable')state.share=null;}
  state.busy=false;refresh();
 };
 const apply=button(state.busy?'반영하는 중…':'변경 사항 반영',{onClick:run('apply')}),skip=button('이번 변경 무시',{variant:'secondary',onClick:run('dismiss')});
 apply.disabled=skip.disabled=!!state.busy;
 const actions=el('div','share-link-actions');actions.append(apply,skip);
 panel.append(el('p','moily-caption','반영하면 위 항목만 바뀌고 동행, 예산, 준비물 같은 내 정보는 그대로예요.'),actions,status);
 return panel;
}
