import {moilyEmpty,moilyLoading,moilyLoadError} from './moily-empty.mjs?v=11-29-8';
/* 11-14-3 search. Runs on the data the app already holds (live listeners), so it needs no server and works offline.
   Every word typed must appear (in any order, spaces inside words ignored) in a schedule, activity record, club or goal.
   Records in the trash, and records of clubs in the trash, are not searched — the same things the other screens show. */

export const moilySearchNormalize=v=>String(v??'').normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
const squash=v=>v.replace(/\s+/g,'');

function matcher(query){
 const words=moilySearchNormalize(query).split(' ').filter(Boolean);
 if(!words.length)return null;
 return parts=>{const hay=moilySearchNormalize(parts.filter(Boolean).join(' ')),flat=squash(hay);return words.every(w=>hay.includes(w)||flat.includes(squash(w)));};
}
const fmt=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d.replace(/-/g,'.'):'';
const statusLabel={planned:'예정',completed:'완료',interested:'관심',undecided:'미정',cancelled:'취소'};

/* Pure: grouped results. today = 'YYYY-MM-DD' (upcoming schedules first, soonest first; then past ones, latest first). */
export function moilySearch(data,query,{today=new Date().toISOString().slice(0,10),max=50}={}){
 const match=matcher(query);
 const groups=[];
 if(!match)return {query:moilySearchNormalize(query),total:0,groups};
 const clubs=new Map((data.clubs||[]).filter(c=>!c.deletedAt&&c.status!=='trashed').map(c=>[c.id,c]));
 const types=new Map((data.activityTypes||[]).map(t=>[t.id,t]));
 const schedules=new Map((data.schedules||[]).map(s=>[s.id,s]));
 const add=(kind,label,items)=>{if(items.length)groups.push({kind,label,count:items.length,items:items.slice(0,max)});};

 const sch=(data.schedules||[]).filter(s=>!s.deletedAt&&clubs.has(s.clubId)).filter(s=>{const cv=s.customValues||{};
  return match([s.title,s.location,s.memo,s.participants,s.transport,s.gear,cv.meetingPlace,cv.organizer,cv.certificationTarget,cv.route,clubs.get(s.clubId)?.name,types.get(s.activityTypeId)?.name]);})
  .sort((a,b)=>{const fa=(a.startDate||'')>=today,fb=(b.startDate||'')>=today;if(fa!==fb)return fa?-1:1;return fa?String(a.startDate).localeCompare(b.startDate):String(b.startDate).localeCompare(a.startDate);})
  .map(s=>({kind:'schedule',id:s.id,title:s.title||'일정',sub:[fmt(s.startDate),clubs.get(s.clubId)?.name,types.get(s.activityTypeId)?.name,s.location].filter(Boolean).join(' · '),badge:statusLabel[s.status]||''}));
 add('schedule','일정',sch);

 const act=(data.activities||[]).filter(a=>!a.deletedAt&&clubs.has(a.clubId)).map(a=>({a,s:schedules.get(a.scheduleId),day:a.customValues?.completedDate||''}))
  .filter(({a,s})=>match([a.customValues?.title,a.review,s?.title,s?.location,clubs.get(a.clubId)?.name,types.get(a.activityTypeId)?.name]))
  .sort((x,y)=>String(y.day).localeCompare(x.day))
  .map(({a,s,day})=>({kind:'activity',id:a.id,title:a.customValues?.title||s?.title||(types.get(a.activityTypeId)?.name||'활동')+' 기록',sub:[fmt(day),clubs.get(a.clubId)?.name,types.get(a.activityTypeId)?.name].filter(Boolean).join(' · '),badge:''}));
 add('activity','활동 기록',act);

 const cl=[...clubs.values()].filter(c=>match([c.name,c.description]))
  .map(c=>({kind:'club',id:c.id,title:c.name,sub:c.description||'',badge:c.status==='archived'?'보관함':''}));
 add('club','모임',cl);

 const gl=(data.goals||[]).filter(g=>!g.deletedAt&&(!g.clubId||clubs.has(g.clubId))).filter(g=>match([g.title,clubs.get(g.clubId)?.name]))
  .map(g=>({kind:'goal',id:g.id,title:g.title||'목표',sub:g.clubId?clubs.get(g.clubId)?.name||'':'전체 모임',badge:g.achievedAt?'달성':''}));
 add('goal','목표',gl);

 return {query:moilySearchNormalize(query),total:groups.reduce((n,g)=>n+g.count,0),groups};
}

/* The screen. Built once per visit so typing never loses focus; update(data) refreshes results when data changes. */
export function renderSearch(data,state,open){
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const root=el('section','moily-stack search-page');
 const field=el('label','moily-field search-field'),input=document.createElement('input');
 input.type='search';input.className='moily-input';input.placeholder='일정·활동 기록·모임·목표 검색';input.value=state.query||'';input.setAttribute('enterkeyhint','search');input.setAttribute('aria-label','검색어');
 field.append(input);
 const results=el('div','moily-stack search-results');results.setAttribute('aria-live','polite');
 root.append(field,results);
 let current=data,timer=null;
 const draw=()=>{
  results.replaceChildren();
  const r=moilySearch(current,state.query||'');
  if(!r.query){results.append(el('p','moily-caption','제목, 장소, 메모, 모임 이름으로 찾을 수 있어요. 여러 단어를 넣으면 모두 들어 있는 항목만 보여요.'));return;}
  if(!Array.isArray(current.schedules)){results.append(moilyLoading({label:'기록을 불러오는 중',rows:3}));return;}
  if(!r.total){results.append(moilyEmpty({icon:'search',title:'"'+(state.query||'').trim()+'"에 맞는 결과가 없어요.',text:'다른 낱말로 찾아보세요.'}));return;}
  for(const g of r.groups){
   const box=el('section','moily-panel moily-stack search-group');box.append(el('h3','moily-card-title',g.label+' '+g.count));
   const shown=state.more?.[g.kind]?g.items:g.items.slice(0,5);
   for(const it of shown){
    const b=el('button','search-item');b.type='button';
    const head=el('span','search-item-title',it.title);if(it.badge){head.append(el('span','search-item-badge',it.badge));}
    b.append(head);if(it.sub)b.append(el('span','moily-caption search-item-sub',it.sub));
    b.onclick=()=>open(it.kind,it.id);box.append(b);
   }
   if(g.items.length>shown.length){const more=el('button','moily-button moily-button--secondary','더 보기 ('+(g.items.length-shown.length)+')');more.type='button';more.onclick=()=>{state.more={...state.more,[g.kind]:true};draw();};box.append(more);}
   if(g.count>g.items.length)box.append(el('p','moily-caption','결과가 많아 '+g.items.length+'개까지 보여요. 검색어를 더 넣어 보세요.'));
   results.append(box);
  }
 };
 input.oninput=()=>{state.query=input.value;state.more={};clearTimeout(timer);timer=setTimeout(draw,120);};
 root.update=d=>{current=d;draw();};
 root.focusInput=()=>{try{input.focus();}catch{}};
 draw();
 return root;
}
