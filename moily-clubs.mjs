import {moilyEmpty,moilyLoading,moilyLoadError} from './moily-empty.mjs?v=11-29-8';
import {moilyAsk} from './moily-ask.mjs?v=11-27-6b';
import {scheduleCard,goalCard} from './moily-components.mjs';
import {moilyIcon,moilyActivityKind,moilyClubIconName,moilyTypeIconName,moilyActivityIconGroups,moilyClubKindLabel} from './moily-icons.mjs?v=11-29-6';
import {goalRow,goalProgress,sortGoals} from './moily-goals.mjs?v=11-29-8';
import {activityDate,certificationOverview} from './moily-activity.mjs?v=11-33-1';
import {moilyShrinkPhoto,moilyPhotoAccept,moilyPhotoMessage,moilyCoverUrl,moilyCoverImg,moilyCoverPos,moilyRecordPhotos,moilyPhotoViewer} from './moily-photo.mjs?v=11-28-3';
/* 11-26-1 kinds where a distance means something */
export const DISTANCE_KINDS=new Set(['hike','run','bike','swim','surf','drive','camp','travel']);
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
/* 11-28-1 대표 사진: only Firebase Storage links (the rules allow nothing else); 11-28-1b shown at the picked position */
export const clubCoverUrl=moilyCoverUrl;
export function renderClubs(data,templates,state,redraw,create,update,saveType,setPreference,setArchived,setTrashed,purge=null){
 if(state.selectedId&&!state.creating)return renderDetail(data,templates,state,redraw,update,saveType,setPreference,setArchived,setTrashed,purge);
 if(state.creating)return renderCreate(templates,state,redraw,create);
 const root=el('section','moily-clubs-view clubs-list');
 /* Opened from My (보관함/즐겨찾기 chips or MY → 휴지통 hub): offer the way back while that filter is shown. */
 if(state.myBack&&state.filter===state.myBack.filter){const back=el('button','moily-button moily-button--secondary',state.myBack.label);back.type='button';back.onclick=()=>{const go=state.myBack.go;state.myBack=null;go();};root.append(back);}
 const filter=state.filter||'all';
 /* 11-17-2 나의 모임 · 즐겨찾기 · 보관함; 삭제한 모임 (11-25-7) is a link under the list. */
 const segment=el('div','calendar-segment clubs-segment');segment.setAttribute('role','group');segment.setAttribute('aria-label','모임 보기');
 for(const [key,label] of [['all','나의 모임'],['favorite','즐겨찾기'],['archived','보관함']]){const b=el('button','calendar-segment-item',label);b.type='button';b.setAttribute('aria-pressed',String(filter===key));b.onclick=()=>{state.filter=key;state.menuId=null;redraw();};segment.append(b);}root.append(segment);
 if(data.errors?.clubs||!Array.isArray(data.clubs)){root.append(data.errors?.clubs?moilyLoadError({title:'모임을 불러오지 못했어요.'}):moilyLoading({label:'모임을 불러오는 중',rows:3}));return root;}
 const base=data.clubs.filter(c=>!c.deletedAt&&(filter==='trashed'?c.status==='trashed':filter==='archived'?c.status==='archived':c.status==='active'&&(filter!=='favorite'||c.isFavorite))).sort((a,b)=>Number(!!b.isPrimary)-Number(!!a.isPrimary)||(a.sortOrder??0)-(b.sortOrder??0)||a.id.localeCompare(b.id));
 /* 11-26-2 decision 2: kind chips (전체 · 등산 · 독서 …) when this list holds two or more kinds; view only, nothing saved */
 const kinds=[...new Set(base.map(c=>moilyClubKindLabel(c,templates)))];
 if(state.kindFilter&&!kinds.includes(state.kindFilter))state.kindFilter='';
 if(filter!=='trashed'&&kinds.length>=2){const row=el('div','clubs-kind-filter');row.setAttribute('role','group');row.setAttribute('aria-label','모임 종류');
  for(const k of ['',...kinds]){const b=el('button','moily-chip clubs-kind-chip',k||'전체');b.type='button';b.setAttribute('aria-pressed',String((state.kindFilter||'')===k));b.onclick=()=>{state.kindFilter=k;state.menuId=null;redraw();};row.append(b);}
  root.append(row);}
 const clubs=state.kindFilter?base.filter(c=>moilyClubKindLabel(c,templates)===state.kindFilter):base;
 const head=el('div','clubs-list-head');if(filter==='all'){/* 11-22-1 decision 9: 나의 모임 n개 */head.append(el('h2','clubs-list-title','나의 모임 '+clubs.length+'개'));}else head.append(el('h2','clubs-list-title',{all:'참여 중인 모임',favorite:'즐겨찾기한 모임',archived:'보관한 모임',trashed:'삭제한 모임'}[filter]||'참여 중인 모임'),el('span','clubs-list-count',String(clubs.length)));root.append(head);
 if(!clubs.length)root.append(moilyEmpty({icon:filter==='favorite'?'bookmark':'clubs',title:filter==='trashed'?'삭제한 모임이 없어요.':filter==='archived'?'보관한 모임이 없어요.':filter==='favorite'?'즐겨찾기한 모임이 없어요.':'아직 등록한 모임이 없어요.',text:filter==='all'?'모임을 만들면 일정과 활동 기록을 한곳에 모을 수 있어요.':''}));
 else{const cards=el('div','clubs-list-cards');for(const c of clubs)cards.append(clubCard(c,data,templates,state,redraw,{setPreference,setArchived,setTrashed,purge}));root.append(cards);}
 if(state.preferenceError)root.append(el('p','moily-caption',state.preferenceError));
 /* 11-25-7 this list holds deleted clubs only (user request): say where deleted schedules and records are. */
 if(filter==='trashed'){const note=el('p','moily-caption clubs-trash-note','삭제한 일정 · 활동 기록은 MY → 휴지통에 있어요. ');const go=el('a','clubs-trash-my','MY 휴지통 열기');go.href='#my/trash';note.append(go);root.append(note);}
 if(filter!=='trashed'){const trashed=data.clubs.filter(c=>!c.deletedAt&&c.status==='trashed').length,link=el('button','clubs-trash-link','삭제한 모임'+(trashed?' '+trashed:''));link.type='button';link.setAttribute('aria-label','삭제한 모임 '+trashed+'개');link.onclick=()=>{state.filter='trashed';state.menuId=null;redraw();};root.append(link);}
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
 const active=c.status==='active',primary=active&&!!c.isPrimary,kind=moilyClubIconName(c);
 const card=el('article','clubs-card'+(primary?' clubs-card--primary':''));card.dataset.club=c.id;
 const ready=Array.isArray(data.schedules)&&!data.errors?.schedules,next=ready?clubNextSchedule(data.schedules,c.id):null;
 const planned=ready?data.schedules.filter(s=>s.clubId===c.id&&!s.deletedAt&&s.status==='planned').length:null;
 const open=el('button','clubs-card-open');open.type='button';
 const cover=el('span','clubs-card-cover');cover.dataset.kind=kind;if(/^#[0-9a-f]{6}$/i.test(c.color||''))cover.setAttribute('style','--club-color:'+c.color);const coverUrl=clubCoverUrl(c);if(coverUrl){cover.classList.add('has-photo');cover.append(moilyCoverImg(coverUrl,'clubs-card-photo',moilyCoverPos(c.cover)));}else{const badge=el('span','clubs-card-badge');badge.append(moilyIcon(kind,{size:22}));cover.append(badge);}
 const body=el('span','clubs-card-body'),name=el('span','clubs-card-name');
 if(primary){const crown=moilyIcon('crown',{size:18,label:'대표 모임'});crown.classList.add('clubs-crown');name.append(crown);}
 name.append(el('span','clubs-card-title',c.name));
 const type=moilyClubKindLabel(c,templates);
 const nextLine=el('span','clubs-card-next');nextLine.append(moilyIcon('calendar',{size:16}),el('span','',!ready?'일정 불러오는 중…':next?'다음 모임 '+next.label+' '+(next.schedule.title||'일정'):'예정된 모임 없음'));
 body.append(name,el('span','clubs-card-meta',type+' · '+(ready?'예정 일정 '+planned+'개':'일정 불러오는 중')+(c.isFavorite?' · 즐겨찾기':'')),nextLine);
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
/* 11-22-2 the 모임 등록 pieces, shared with 모임 정보 수정 (decision 4: same look). */
function identityFields(draft,state,kindOf){
 const banner=el('div','clubs-create-banner');banner.setAttribute('aria-hidden','true');const bannerIcon=el('span','clubs-create-banner-icon');banner.append(bannerIcon);
 const photoUrl=()=>draft.coverPreview||(!draft.coverRemove?clubCoverUrl(draft):'');
 /* 11-28-1b 사진 위치: the part of the photo kept in view everywhere (home, list, detail), as x/y % */
 if(!Number.isFinite(draft.coverX)||!Number.isFinite(draft.coverY)){const p=moilyCoverPos(draft.cover);draft.coverX=p.x;draft.coverY=p.y;}
 let shown=null;
 const place=img=>{if(img)img.style.objectPosition=draft.coverX+'% '+draft.coverY+'%';banner.setAttribute('aria-valuetext','가로 '+draft.coverX+'%, 세로 '+draft.coverY+'%');};
 const paint=()=>{banner.style.background='color-mix(in srgb,'+draft.color+' 30%,var(--moily-card))';/* 11-22-5: the icon mixes the club color with the text color, so dark greens stay readable on dark cards */bannerIcon.style.color='color-mix(in srgb,'+draft.color+' 75%,var(--moily-text))';bannerIcon.replaceChildren(moilyIcon(kindOf(),{size:44}));
  /* 11-28-1 a picked photo fills the banner */const url=photoUrl();banner.classList.toggle('has-photo',!!url);shown?.remove?.();shown=url?moilyCoverImg(url,'clubs-banner-photo',{x:draft.coverX,y:draft.coverY}):null;if(shown)banner.append(shown);bannerIcon.hidden=!!url;
  /* with a photo the banner is the position control: drag it, or focus it and use the arrow keys */
  if(url){banner.removeAttribute('aria-hidden');banner.tabIndex=0;banner.setAttribute('role','group');banner.setAttribute('aria-label','사진 위치. 끌거나 화살표 키로 옮겨요');place(null);}
  else{banner.setAttribute('aria-hidden','true');banner.removeAttribute('tabindex');banner.removeAttribute('role');banner.removeAttribute('aria-label');banner.removeAttribute('aria-valuetext');}};
 const moveTo=(x,y)=>{const p=moilyCoverPos({x,y});draft.coverX=p.x;draft.coverY=p.y;place(shown);};
 let drag=null;
 banner.onpointerdown=e=>{const img=shown;if(!img||state.busy||state.editBusy)return;
  /* how far the photo reaches past the banner on each side (object-fit: cover) */
  const r=banner.getBoundingClientRect(),nw=img.naturalWidth||r.width,nh=img.naturalHeight||r.height,s=Math.max(r.width/nw,r.height/nh);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:draft.coverX,cy:draft.coverY,ox:nw*s-r.width,oy:nh*s-r.height};banner.setPointerCapture?.(e.pointerId);e.preventDefault?.();};
 banner.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;
  /* the photo follows the finger: dragging right shows more of its left side */
  moveTo(drag.ox>0?drag.cx-(e.clientX-drag.x)/drag.ox*100:drag.cx,drag.oy>0?drag.cy-(e.clientY-drag.y)/drag.oy*100:drag.cy);};
 banner.onpointerup=banner.onpointercancel=e=>{if(drag&&e.pointerId===drag.id){drag=null;banner.releasePointerCapture?.(e.pointerId);}};
 banner.onkeydown=e=>{if(!shown)return;const step=e.shiftKey?20:5;
  const k={ArrowLeft:[step,0],ArrowRight:[-step,0],ArrowUp:[0,step],ArrowDown:[0,-step]}[e.key];
  if(k){e.preventDefault();moveTo(draft.coverX+k[0],draft.coverY+k[1]);}else if(e.key==='Home'){e.preventDefault();moveTo(50,50);}};
 const nameLabel=el('label','clubs-field'),name=el('input','moily-input');nameLabel.append(el('span','clubs-field-label','모임 이름 *'),name);name.required=true;name.maxLength=60;name.placeholder='예) 주말 산행 모임';name.value=draft.name;name.oninput=()=>{draft.name=name.value;};
 const max=Math.max(CLUB_INTRO_MAX,String(draft.description||'').length);
 const introLabel=el('label','clubs-field'),introHead=el('span','clubs-field-label'),count=el('span','clubs-field-count'),intro=el('input','moily-input');introHead.append('한 줄 소개 ',el('small','','(선택)'));introLabel.append(introHead,intro,count);intro.maxLength=max;intro.placeholder='모임을 간단히 소개해 주세요.';intro.value=draft.description||'';const counted=()=>{count.textContent=intro.value.length+'/'+CLUB_INTRO_MAX;};intro.oninput=()=>{draft.description=intro.value;counted();};counted();
 const colorBox=el('div','clubs-field'),swatches=el('div','clubs-swatches');swatches.setAttribute('role','radiogroup');swatches.setAttribute('aria-label','대표 색상');colorBox.append(el('span','clubs-field-label','대표 색상'),swatches);
 const custom=el('input','clubs-swatch-custom');custom.type='color';custom.setAttribute('aria-label','색 직접 고르기');custom.value=draft.color;
 const drawSwatches=()=>{const own=!CLUB_COLORS.includes(String(draft.color).toUpperCase());swatches.replaceChildren(...CLUB_COLORS.map((c,i)=>{const b=el('button','clubs-swatch');b.type='button';b.style.background=c;b.setAttribute('role','radio');b.setAttribute('aria-label','색 '+(i+1));b.setAttribute('aria-checked',String(String(draft.color).toUpperCase()===c));b.onclick=()=>{if(state.busy||state.editBusy)return;draft.color=c;custom.value=c;drawSwatches();paint();};return b;}),custom);custom.className='clubs-swatch-custom'+(own?' is-picked':'');};
 custom.oninput=()=>{draft.color=custom.value.toUpperCase();drawSwatches();paint();};
 drawSwatches();paint();
 /* 11-28-1 대표 사진 (선택): shrunk on the phone, uploaded when the form is saved */
 const photoBox=el('div','clubs-field clubs-photo-field'),photoRow=el('div','clubs-photo-row'),photoMsg=el('p','moily-caption clubs-photo-msg',draft.coverError||'');photoMsg.setAttribute('role','status');
 const photoHead=el('span','clubs-field-label');photoHead.append('대표 사진 ',el('small','','(선택)'));
 const file=el('input','clubs-photo-input');file.type='file';file.accept=moilyPhotoAccept;file.hidden=true;file.setAttribute('aria-hidden','true');file.tabIndex=-1;
 const pick=el('button','moily-button moily-button--secondary clubs-photo-pick');pick.type='button';
 const drop=el('button','moily-button moily-button--secondary clubs-photo-drop','사진 빼기');drop.type='button';
 const hint=el('p','moily-caption clubs-photo-hint','사진을 끌어서 보일 부분을 맞춰 주세요. 홈과 모임 목록에도 같은 부분이 보여요.');
 const busy=()=>!!(state.busy||state.editBusy||draft.coverBusy);
 const drawPhoto=()=>{const has=!!photoUrl();pick.textContent=draft.coverBusy?'사진 준비 중…':has?'사진 바꾸기':'사진 고르기';pick.disabled=busy();drop.hidden=!has;drop.disabled=busy();hint.hidden=!has;photoMsg.textContent=draft.coverError||'';};
 pick.onclick=()=>{if(!busy())file.click();};
 file.onchange=async()=>{const f=file.files?.[0];file.value='';if(!f)return;draft.coverBusy=true;draft.coverError='';drawPhoto();
  try{const blob=await moilyShrinkPhoto(f);if(draft.coverPreview)URL.revokeObjectURL?.(draft.coverPreview);draft.coverBlob=blob;draft.coverPreview=URL.createObjectURL(blob);draft.coverRemove=false;draft.coverX=50;draft.coverY=50;}
  catch(e){draft.coverError=moilyPhotoMessage(e)||'사진을 준비하지 못했어요. 다른 사진을 골라 주세요.';}
  finally{draft.coverBusy=false;paint();drawPhoto();}};
 drop.onclick=()=>{if(busy())return;if(draft.coverPreview)URL.revokeObjectURL?.(draft.coverPreview);draft.coverPreview='';draft.coverBlob=null;draft.coverRemove=!!clubCoverUrl(draft);draft.coverError='';paint();drawPhoto();pick.focus?.();};
 photoRow.append(pick,drop);photoBox.append(photoHead,photoRow,hint,file,photoMsg);drawPhoto();
 return {banner,nameLabel,introLabel,colorBox,name,paint,photoBox};
}
/* 11-25-3 아이콘 바꾸기 (decisions 3, 7): the icon now in use, a button that opens a grid of the unlocked groups (운동 · 야외), a check on
   the current one. Picking closes the grid. The open flag is keyed by the draft id, so it never leaks into another form. Shared with 11-25-4. */
export function iconPicker(draft,state,redraw,current,{busy=()=>false,label='아이콘'}={}){
 const box=el('div','clubs-field clubs-icon-field'),open=state.iconOpen===draft.id,head=el('div','clubs-icon-head'),now=el('span','clubs-icon-now');
 now.append(moilyIcon(current(),{size:24}));
 const toggle=el('button','clubs-icon-toggle',open?'닫기':'아이콘 바꾸기');toggle.type='button';toggle.setAttribute('aria-expanded',String(open));toggle.onclick=()=>{if(busy())return;state.iconOpen=open?null:draft.id;redraw();};
 head.append(el('span','clubs-field-label',label),now,toggle);box.append(head);
 if(open)box.append(...iconGrid(current(),n=>{if(busy())return;draft.icon=n;state.iconOpen=null;redraw();}));
 return box;
}
/* 11-25-4 the grid alone (group label + 5-column radio grid per unlocked group), used by the club picker and by each activity type. */
function iconGrid(current,onPick){
 const out=[];
 for(const g of moilyActivityIconGroups){
  const grid=el('div','clubs-icon-grid');grid.setAttribute('role','radiogroup');grid.setAttribute('aria-label',g.label+' 아이콘');
  for(const [n,l] of g.icons){const b=el('button','clubs-icon-cell');b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',String(current===n));b.setAttribute('aria-label',l);b.append(moilyIcon(n,{size:24}),el('span','clubs-icon-name',l));b.onclick=()=>onPick(n);grid.append(b);}
  out.push(el('p','clubs-icon-group',g.label),grid);
 }
 return out;
}
/* 11-25-8 활동 유형 tiles + 직접 입력 (user request), shared by 모임 등록 and 모임 정보 수정. A typed kind is stored as the club's
   category itself (rules accept any text there); labels fall back to that text and the icon follows its name (독서 → 책). */
const CUSTOM_KIND='__custom';
function draftCategory(draft,templates){
 if(draft.category!==CUSTOM_KIND)return Object.hasOwn(templates,draft.category)?draft.category:'';
 const v=String(draft.customKind||'').trim();return v&&v.length<=20&&!Object.hasOwn(templates,v)&&v!==CUSTOM_KIND?v:null;
}
function kindField(draft,templates,busy,paint){
 const typeBox=el('div','clubs-field'),tiles=el('div','clubs-type-tiles');tiles.setAttribute('role','radiogroup');tiles.setAttribute('aria-label','활동 유형');typeBox.append(el('span','clubs-field-label','활동 유형 *'),tiles);
 const custom=el('input','moily-input clubs-kind-input');custom.type='text';custom.maxLength=20;custom.placeholder='예: 독서, 보드게임, 수영';custom.setAttribute('aria-label','활동 유형 직접 입력');custom.value=draft.customKind||'';
 custom.oninput=()=>{draft.customKind=custom.value;paint();};
 /* the kind's template icon was not picked by the user, so it follows the kind; a picked icon stays */
 const tplIcon=k=>(templates[k]||templates.other)?.icon;
 const tile=(key,label,icon)=>{const b=el('button','clubs-type-tile');b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',String(draft.category===key));b.append(moilyIcon(icon,{size:26}),el('span','',label));if(draft.category===key){const ok=el('span','clubs-type-check');ok.append(moilyIcon('check',{size:14}));b.append(ok);}
  b.onclick=()=>{if(busy())return;if(!draft.icon||draft.icon===tplIcon(draft.category))draft.icon=tplIcon(key);draft.category=key;draw();paint();if(key===CUSTOM_KIND)custom.focus?.();};return b;};
 const draw=()=>{tiles.replaceChildren(...Object.entries(templates).map(([key,tp])=>tile(key,tp.label,moilyActivityKind(key))),tile(CUSTOM_KIND,'직접 입력','edit'));custom.hidden=draft.category!==CUSTOM_KIND;};
 draw();typeBox.append(custom);return typeBox;
}
function renderCreate(templates,state,redraw,create){
 const root=el('section','moily-clubs-view clubs-create-view'),form=el('form','clubs-create'),fields=el('fieldset','clubs-create-fields');
 const first=Object.keys(templates)[0];
 const draft=state.draft??={id:crypto.randomUUID(),category:first,name:'',description:'',color:CLUB_COLORS[0],icon:templates[first].icon};
 const back=el('button','moily-button moily-button--secondary','‹ 모임 목록');back.type='button';back.disabled=!!state.busy;back.onclick=()=>{state.creating=false;state.draft=null;state.error='';redraw();};
 root.append(back,el('h2','moily-heading','모임 등록'));
 const {banner,nameLabel,introLabel,colorBox,name,paint,photoBox}=identityFields(draft,state,()=>moilyClubIconName({category:draftCategory(draft,templates)||'',icon:draft.icon}));
 const typeBox=kindField(draft,templates,()=>!!state.busy,paint);
 const submit=el('button','moily-button clubs-create-submit',state.busy?'등록 중…':'등록하기');submit.type='submit';
 const picker=iconPicker(draft,state,redraw,()=>moilyClubIconName({category:draftCategory(draft,templates)||'',icon:draft.icon}),{busy:()=>!!state.busy});
 fields.append(banner,photoBox,nameLabel,typeBox,picker,introLabel,colorBox,submit);fields.disabled=!!state.busy;form.append(fields);
 const msg=el('p','moily-caption',state.error||'');msg.setAttribute('role','status');form.append(msg);
 form.onsubmit=async e=>{e.preventDefault();if(state.busy||draft.coverBusy)return;const category=draftCategory(draft,templates),tp=templates[category]||(category?templates.other:null);if(!draft.name.trim()||!tp){msg.textContent=category===null?'직접 입력한 활동 유형을 1~20자로 적어 주세요.':'모임 이름과 활동 유형을 확인해 주세요.';(category===null?typeBox.querySelector?.('input'):name)?.focus?.();return;}
  state.busy=true;state.error='';redraw();try{await create({id:draft.id,category,name:draft.name,description:draft.description.slice(0,CLUB_INTRO_MAX),color:draft.color,icon:draft.icon||tp.icon,activities:Object.hasOwn(templates,category)?[...tp.activities]:[category],coverBlob:draft.coverBlob||null,coverX:draft.coverX,coverY:draft.coverY});if(draft.coverPreview)URL.revokeObjectURL?.(draft.coverPreview);state.creating=false;state.draft=null;state.filter='all';}catch(err){state.error=moilyPhotoMessage(err)||'저장하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.';}finally{state.busy=false;redraw();}};
 root.append(form);return root;
}

/* 11-22-2 모임 상세 (decisions 1, 4, 5): color + icon banner with 연필 (수정) and 톱니 (설정), name · 소개 · tags, underline tabs, 홈 = 다가오는 일정 + 활동 요약. */
export function clubSummary(data,clubId,year=''){
 const inYear=d=>!year||String(d||'').startsWith(year);
 const acts=(Array.isArray(data.activities)?data.activities:[]).filter(a=>a.clubId===clubId&&!a.deletedAt&&inYear(activityDate(a)));
 const certDate=x=>x.certifiedAt?.toDate?localDay(x.certifiedAt.toDate()):x.certifiedAt instanceof Date?localDay(x.certifiedAt):String(x.certifiedAt||'');
 const certs=new Set((Array.isArray(data.certifications)?data.certifications:[]).filter(x=>x.clubId===clubId&&x.status==='valid'&&!x.deletedAt&&inYear(certDate(x))).map(x=>x.catalogId+'/'+x.targetId));
 const km=acts.reduce((s,a)=>s+(Number.isFinite(a.actualDistance)?a.actualDistance:0),0);
 /* 11-28-2 사진: photos on the club's records in the period */
 const photos=acts.reduce((n,a)=>n+moilyRecordPhotos(a).length,0);
 return {activities:acts.length,certifications:certs.size,distance:Math.round(km*10)/10,photos};
}
const localDay=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export function clubScheduleRow(s,data,from=''){
 /* 11-22-3: with from, the row is a link that opens the schedule detail; its back button returns here. */
 const row=el(from?'a':'article','clubs-sched-row'),[y,m,d]=String(s.startDate||'').split('-').map(Number),day=Number.isFinite(d)?shortDays[new Date(y,m-1,d).getDay()]:'';
 /* 11-22-3b: a range shows ~end on the second line instead of the weekday, so the date column never overflows. */
 let sub=day?'('+day+')':'';if(s.endDate&&s.endDate!==s.startDate){const [,m2,d2]=s.endDate.split('-').map(Number);sub='~'+pad(m2)+'.'+pad(d2);}
 const date=el('div','clubs-sched-date');date.append(el('strong','',Number.isFinite(m)?pad(m)+'.'+pad(d):'미정'),el('span','',sub));
 const type=(data.activityTypes||[]).find(t=>t.clubId===s.clubId&&t.id===s.activityTypeId);
 const icon=el('span','clubs-sched-icon');icon.append(moilyIcon(moilyTypeIconName(type,(data?.clubs||[]).find(x=>x.id===s.clubId)),{size:22}));
 const body=el('div','clubs-sched-body');body.append(el('h4','clubs-sched-title',s.title||'일정'));if(s.location)body.append(el('p','clubs-sched-place',s.location));
 if(s.status==='completed')row.classList.add('is-done');
 row.append(date,icon,body);
 if(s.status==='completed'||s.status==='cancelled')row.append(el('span','clubs-sched-status'+(s.status==='cancelled'?' is-cancelled':''),s.status==='cancelled'?'취소':'완료'));
 if(from){row.href='#calendar';row.dataset.detail=s.id;row.dataset.from=from;row.setAttribute('aria-label',(s.title||'일정')+' 상세 보기');}
 return row;
}
/* 11-22-3 일정 tab (decision 6): month navigation, 전체/예정/완료 chips with counts, date-column rows that open the detail.
   The calendar button opens the calendar filtered to this club; + opens the schedule form with this club chosen. */
export function clubMonthSchedules(schedules,clubId,month){
 const [y,m]=String(month).split('-').map(Number),first=month+'-01',last=month+'-'+pad(new Date(y,m,0).getDate());
 return (Array.isArray(schedules)?schedules:[]).filter(s=>s.clubId===clubId&&!s.deletedAt&&/^\d{4}-\d{2}-\d{2}$/.test(s.startDate||'')&&s.startDate<=last&&(s.endDate||s.startDate)>=first)
  .sort((a,b)=>a.startDate.localeCompare(b.startDate)||String(a.startTime||'').localeCompare(String(b.startTime||'')));
}
function clubSchedulesTab(c,data,state,redraw,waitingNote){
 const box=el('section','moily-stack clubs-sched-tab'),now=new Date();
 if(!/^\d{4}-\d{2}$/.test(state.schedMonth||''))state.schedMonth=now.getFullYear()+'-'+pad(now.getMonth()+1);
 const [y,m]=state.schedMonth.split('-').map(Number),shift=n=>{const d=new Date(y,m-1+n,1);state.schedMonth=d.getFullYear()+'-'+pad(d.getMonth()+1);redraw();};
 const bar=el('div','clubs-month-bar'),nav=el('div','clubs-month-nav');
 const prev=el('button','clubs-month-step');prev.type='button';prev.setAttribute('aria-label','이전 달');prev.append(moilyIcon('chevron',{size:18}));prev.onclick=()=>shift(-1);
 const next=el('button','clubs-month-step is-next');next.type='button';next.setAttribute('aria-label','다음 달');next.append(moilyIcon('chevron',{size:18}));next.onclick=()=>shift(1);
 nav.append(prev,el('strong','clubs-month-label',y+'년 '+m+'월'),next);
 const tools=el('div','clubs-month-tools');
 const cal=el('a','clubs-round-tool');cal.href='#calendar';cal.dataset.intent='calendar-club';cal.dataset.club=c.id;cal.setAttribute('aria-label',c.name+' 일정을 캘린더에서 보기');cal.append(moilyIcon('calendar',{size:20}));tools.append(cal);
 if(c.status==='active'){/* 11-14-1: opens the calendar's new-schedule form with this club chosen */const add=el('a','clubs-round-tool is-primary');add.href='#calendar';add.dataset.intent='schedule';add.dataset.club=c.id;add.setAttribute('aria-label',c.name+' 일정 등록');add.append(moilyIcon('plus',{size:20}));tools.append(add);}
 bar.append(nav,tools);box.append(bar);
 if(waitingNote){box.append(waitingNote);return box;}
 const all=clubMonthSchedules(data.schedules,c.id,state.schedMonth),counts={all:all.length,planned:all.filter(s=>s.status==='planned').length,completed:all.filter(s=>s.status==='completed').length};
 const filter=['all','planned','completed'].includes(state.schedFilter)?state.schedFilter:'all';
 const chips=el('div','clubs-chips');chips.setAttribute('role','group');chips.setAttribute('aria-label','일정 상태');
 for(const [key,label] of [['all','전체'],['planned','예정'],['completed','완료']]){const b=el('button','clubs-chip',label+(key==='all'?'':' '+counts[key]));b.type='button';b.setAttribute('aria-pressed',String(filter===key));b.onclick=()=>{state.schedFilter=key;redraw();};chips.append(b);}
 box.append(chips);
 const rows=filter==='all'?all:all.filter(s=>s.status===filter),list=el('div','moily-panel clubs-sched-list');
 if(!rows.length)list.append(el('p','moily-caption clubs-sched-empty',filter==='all'?'이 달에 등록된 일정이 없어요.':filter==='planned'?'이 달에 예정된 일정이 없어요.':'이 달에 완료한 일정이 없어요.'));
 for(const s of rows)list.append(clubScheduleRow(s,data,'club:'+c.id));
 box.append(list);return box;
}
/* 11-22-4 활동기록 tab (decision 7): 인증 현황 card, type filter + 최신순/오래된순, cards that open the record; + opens 기록하기 with this club. */
export function clubActivityRows(activities,clubId,{type='',sort='new'}={}){
 const rows=(Array.isArray(activities)?activities:[]).filter(a=>a.clubId===clubId&&!a.deletedAt&&(!type||a.activityTypeId===type));
 return rows.sort((x,y)=>{const d=String(activityDate(y)).localeCompare(String(activityDate(x)));return sort==='old'?-d:d;});
}
function addTool(label,intent,clubId){const a=el('a','clubs-round-tool is-primary');a.href='#activity';a.dataset.intent=intent;a.dataset.club=clubId;a.setAttribute('aria-label',label);a.append(moilyIcon('plus',{size:20}));return a;}
function clubActivitiesTab(c,data,state,redraw,waitingNote){
 const box=el('section','moily-stack clubs-act-tab');
 if(waitingNote){box.append(waitingNote);return box;}
 const programs=certificationOverview(data,{clubId:c.id}).filter(p=>p.count||p.goal);
 if(programs.length){
  const cert=el('section','moily-panel moily-stack clubs-cert-card'),head=el('div','clubs-card-head');
  const more=el('a','clubs-more-link','전체보기');more.href='#activity';more.dataset.intent='activity-certs';more.append(moilyIcon('chevron',{size:16}));
  head.append(el('h3','moily-card-title','인증 현황'),more);cert.append(head);
  for(const p of programs.slice(0,3)){const row=el('div','clubs-cert-row'),top=el('div','clubs-cert-top');top.append(el('span','clubs-cert-name',p.label),el('strong','clubs-cert-count',p.count+(p.goal?' / '+p.goal:'')+'좌'));row.append(top);
   if(p.goal){const bar=el('progress','moily-progress');bar.max=p.goal;bar.value=Math.min(p.count,p.goal);bar.setAttribute('aria-label',p.label+' '+p.count+' / '+p.goal);row.append(bar);}cert.append(row);}
  box.append(cert);
 }
 /* 11-28-2 사진: the newest photos of this club's records (9, 더 보기 for all); tapping opens them larger */
 {const shots=clubActivityRows(data.activities,c.id).flatMap(a=>moilyRecordPhotos(a));
  if(shots.length){const sec=el('section','moily-panel moily-stack clubs-photo-card'),head=el('div','clubs-card-head');head.append(el('h3','moily-card-title','사진 '+shots.length+'장'));sec.append(head);
   const grid=el('div','clubs-photo-grid'),shown=state.photoAll?shots:shots.slice(0,9);
   shown.forEach((p,i)=>{const b=el('button','clubs-photo-open');b.type='button';b.setAttribute('aria-label','사진 '+(i+1)+' / '+shots.length+' 크게 보기');const img=el('img','clubs-photo-thumb');img.src=p.url;img.alt='';img.loading='lazy';img.decoding='async';b.append(img);b.onclick=()=>moilyPhotoViewer(shots,i,{label:c.name+' 사진'});grid.append(b);});
   sec.append(grid);if(shots.length>9){const more=el('button','moily-button moily-button--secondary clubs-photo-more',state.photoAll?'접기':'사진 더 보기 ('+(shots.length-9)+'장)');more.type='button';more.onclick=()=>{state.photoAll=!state.photoAll;redraw();};sec.append(more);}
   box.append(sec);}}
 const types=(data.activityTypes||[]).filter(x=>x.clubId===c.id&&!x.deletedAt);
 if(state.actType&&!types.some(x=>x.id===state.actType))state.actType='';
 const bar=el('div','clubs-act-bar'),type=el('select','clubs-range');type.setAttribute('aria-label','활동 유형');for(const [v,label] of [['','전체 유형'],...types.map(x=>[x.id,x.name])]){const o=el('option','',label);o.value=v;type.append(o);}type.value=state.actType||'';type.onchange=()=>{state.actType=type.value;state.actLimit=20;redraw();};
 const sort=el('select','clubs-range');sort.setAttribute('aria-label','정렬');for(const [v,label] of [['new','최신순'],['old','오래된순']]){const o=el('option','',label);o.value=v;sort.append(o);}sort.value=state.actSort==='old'?'old':'new';sort.onchange=()=>{state.actSort=sort.value;redraw();};
 const pick=el('div','clubs-act-picks');pick.append(type,sort);bar.append(pick);if(c.status==='active')bar.append(addTool(c.name+' 활동 기록하기','activity',c.id));box.append(bar);
 const rows=clubActivityRows(data.activities,c.id,{type:state.actType||'',sort:state.actSort});
 box.append(el('p','moily-caption clubs-act-count','기록 '+rows.length+'개'));
 if(!rows.length)box.append(moilyEmpty({icon:'record',title:state.actType?'이 유형의 활동 기록이 없어요.':'등록된 활동 기록이 없어요.',text:state.actType?'':'일정을 완료하면 활동 기록이 쌓여요.'}));
 const certified=new Set((data.certifications||[]).filter(x=>x.status==='valid'&&!x.deletedAt).map(x=>x.activityId));
/* 11-22-4b: 20 cards at a time, 더 보기 adds 20 more. */
 const limit=Math.max(20,Number(state.actLimit)||20);
 for(const a of rows.slice(0,limit)){
  const ty=types.find(x=>x.id===a.activityTypeId),linked=a.scheduleId&&(data.schedules||[]).find(s=>s.id===a.scheduleId);
  const card=el('a','moily-panel clubs-act-card');card.href='#activity';card.dataset.activity=a.id;const name=a.customValues?.title||linked?.title||ty?.name||'활동 기록';card.setAttribute('aria-label',name+' 기록 보기');
  const icon=el('span','clubs-sched-icon');icon.append(moilyIcon(moilyTypeIconName(ty,c),{size:22}));
  const body=el('div','clubs-act-body');body.append(el('h4','clubs-sched-title',name),el('p','clubs-sched-place',[activityDate(a),name!==ty?.name&&ty?.name].filter(Boolean).join(' · ')));
  const side=el('div','clubs-act-side');if(Number.isFinite(a.actualDistance))side.append(el('strong','',a.actualDistance.toLocaleString('ko-KR')+'km'));if(certified.has(a.id))side.append(el('span','clubs-sched-status','인증'));
  card.append(icon,body,side);box.append(card);
 }
 if(rows.length>limit){const more=el('button','moily-button moily-button--secondary clubs-act-more','더 보기 ('+(rows.length-limit)+'개 남음)');more.type='button';more.onclick=()=>{state.actLimit=limit+20;redraw();};box.append(more);}
 return box;
}
/* 11-22-4 목표 tab (decision 8): this club's goals as progress cards, 진행 중 first; 목표 추가 opens the goal form with this club. */
function clubGoalsTab(c,data,waitingNote){
 const box=el('section','moily-stack clubs-goal-tab');
 if(waitingNote){box.append(waitingNote);return box;}
 const goals=sortGoals((data.goals||[]).filter(g=>g.clubId===c.id&&!g.deletedAt),data),done=goals.filter(g=>goalProgress(g,data).done).length;
 const head=el('div','clubs-card-head');head.append(el('h3','moily-card-title','목표 '+goals.length+'개'+(goals.length?' · 달성 '+done:'')));
 if(c.status==='active'){const add=el('a','clubs-goal-add');add.href='#activity';add.dataset.intent='goal';add.dataset.club=c.id;add.append(moilyIcon('plus',{size:18}),el('span','','목표 추가'));head.append(add);}
 box.append(head);
 if(!goals.length)box.append(moilyEmpty({icon:'flag',title:'이 모임의 목표가 없어요.',text:'목표를 추가해 보세요.'}));
 if(goals.length){const list=el('div','moily-panel goal-list');for(const g of goals)list.append(goalRow(g,data,{href:'#activity'}));box.append(list);}
 return box;
}
function renderDetail(data,templates,state,redraw,update,saveType,setPreference,setArchived,setTrashed,purge){
 const root=el('section','moily-clubs-view clubs-detail');
 if(data.errors?.clubs||!Array.isArray(data.clubs)){root.append(data.errors?.clubs?moilyLoadError({title:'모임을 불러오지 못했어요.'}):moilyLoading({label:'모임을 불러오는 중',rows:3}));return root;}
 const c=data.clubs.find(x=>x.id===state.selectedId&&!x.deletedAt&&['active','archived','trashed'].includes(x.status));
 const back=el('a','moily-button moily-button--secondary','‹ 모임 목록');back.href='#clubs';back.onclick=e=>{if(location.hash==='#clubs'){e.preventDefault();state.selectedId=null;state.edit=null;redraw();}};
 if(!c){root.append(back,el('p','moily-panel','모임을 찾을 수 없어요.'));return root;}
 if(c.status==='active'&&state.edit?.id===c.id)return renderEdit(state,templates,redraw,update,c,data,saveType);
 const color=/^#[0-9a-f]{6}$/i.test(c.color||'')?c.color:'#2F6B4F',kind=moilyClubIconName(c);
 /* banner */
 const banner=el('div','clubs-detail-banner');banner.style.background='color-mix(in srgb,'+color+' 30%,var(--moily-card))';
 /* 11-28-1 대표 사진 fills the banner; the buttons keep their light backing */
 const coverUrl=clubCoverUrl(c);if(coverUrl){banner.classList.add('has-photo');banner.append(moilyCoverImg(coverUrl,'clubs-banner-photo',moilyCoverPos(c.cover)));}
 const bannerTools=el('div','clubs-detail-tools');banner.append(back,bannerTools);
 if(c.status==='active'){const edit=el('button','clubs-detail-tool');edit.type='button';edit.setAttribute('aria-label','모임 정보 수정');edit.append(moilyIcon('edit',{size:22}));edit.disabled=!!state.editBusy;edit.onclick=()=>{state.edit={id:c.id,name:c.name,description:c.description||'',color:c.color,icon:c.icon,version:c.version};state.settingsOpen=false;state.manageTypes=false;state.editError='';redraw();};bannerTools.append(edit);}
 const gear=el('button','clubs-detail-tool');gear.type='button';gear.setAttribute('aria-label','모임 설정');gear.setAttribute('aria-expanded',String(!!state.settingsOpen));gear.append(moilyIcon('settings',{size:22}));gear.onclick=()=>{state.settingsOpen=!state.settingsOpen;redraw();};bannerTools.append(gear);
 /* 11-22-4e: ‹ 모임 목록 is back inside the banner (user choice); the name row sits below the banner (11-22-4d), so they never meet. */
 root.append(banner);
 /* identity */
 const id=el('div','clubs-detail-id'),badge=el('span','clubs-detail-badge');badge.style.color='color-mix(in srgb,'+color+' 75%,var(--moily-text))';badge.style.background='color-mix(in srgb,'+color+' 18%,var(--moily-card))';badge.append(moilyIcon(kind,{size:30}));
 const idText=el('div','clubs-detail-id-text');idText.append(el('h2','clubs-detail-name',c.name),el('p','clubs-detail-desc',c.description||'우리의 모임 기록'));id.append(badge,idText);root.append(id);
 const tags=el('div','clubs-detail-tags');const tag=(text,cls='')=>{const s=el('span','moily-tag clubs-detail-tag'+cls,text);return s;};
 const tagIcon=tag('',' is-kind');tagIcon.append(moilyIcon(kind,{size:14}),el('span','',moilyClubKindLabel(c,templates)));tags.append(tagIcon);
 if(c.isPrimary&&c.status==='active')tags.append(tag('대표 모임'));if(c.isFavorite)tags.append(tag('즐겨찾기'));if(c.status==='archived')tags.append(tag('보관됨'));if(c.status==='trashed')tags.append(tag('삭제됨'));root.append(tags);
 if(state.preferenceError)root.append(el('p','moily-caption',state.preferenceError));
 /* settings menu (decision 4) */
 if(state.settingsOpen){const menu=el('div','moily-panel moily-stack clubs-settings');menu.setAttribute('role','group');menu.setAttribute('aria-label','모임 설정');
  if(c.status==='active'){
   const manage=el('button','moily-button moily-button--secondary','활동 유형 관리');manage.type='button';manage.disabled=!!state.typeBusy;manage.setAttribute('aria-expanded',String(!!state.manageTypes));manage.onclick=()=>{state.manageTypes=!state.manageTypes;redraw();};menu.append(manage);
   for(const [k,label] of [['primary','대표 모임으로 설정'],['favorite',c.isFavorite?'즐겨찾기 해제':'즐겨찾기']]){if(k==='primary'&&c.isPrimary)continue;const b=el('button','moily-button moily-button--secondary',label);b.type='button';b.disabled=!!state.preferenceBusy;b.onclick=async()=>{if(state.preferenceBusy)return;state.preferenceBusy=true;state.preferenceError='';redraw();try{await setPreference(c.id,k,c.version,data.clubs.filter(x=>x.status==='active'&&!x.deletedAt&&x.isPrimary).map(x=>x.id));}catch{state.preferenceError='설정 저장 실패. 다시 시도해 주세요.';}finally{state.preferenceBusy=false;redraw();}};menu.append(b);}
  }
  if(c.status!=='trashed')menu.append(archiveButton(c,state,redraw,setArchived));menu.append(trashButton(c,state,redraw,setTrashed));if(c.status==='trashed'&&purge)menu.append(purgeButton(c,state,redraw,purge));
  root.append(menu);
  if(state.manageTypes&&c.status==='active'){root.append(renderTypes(data,c,state,redraw,saveType,'활동 유형 관리',{deletable:true}));return root;}
 }
 /* tabs */
 const tabs=el('div','clubs-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','모임 상세 메뉴');
 const active=state.detailTab||'home';
 for(const [key,label] of [['home','홈'],['schedules','일정'],['activities','활동기록'],['goals','목표']]){const b=el('button','clubs-tab',label);b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(active===key));b.onclick=()=>{state.detailTab=key;redraw();};tabs.append(b);}root.append(tabs);
 const today=new Date().toLocaleDateString('sv-SE');
 const ready=key=>!data.errors?.[key]&&Array.isArray(data[key]);
 const waiting=key=>data.errors?.[key]?moilyLoadError({compact:true}):moilyLoading({rows:1,compact:true});
 if(active==='home'){
  const up=el('section','moily-panel moily-stack clubs-home-card'),head=el('div','clubs-card-head');const all=el('button','clubs-more-link','전체보기');all.type='button';all.append(moilyIcon('chevron',{size:16}));all.onclick=()=>{state.detailTab='schedules';redraw();};head.append(el('h3','moily-card-title','다가오는 일정'),all);up.append(head);
  if(!ready('schedules'))up.append(waiting('schedules'));else{const rows=data.schedules.filter(s=>s.clubId===c.id&&!s.deletedAt&&s.status==='planned'&&(s.endDate||s.startDate||'')>=today).sort((a,b)=>String(a.startDate).localeCompare(String(b.startDate))).slice(0,3);if(!rows.length)up.append(moilyEmpty({icon:'calendar',title:'예정된 일정이 없어요.',compact:true}));for(const s of rows)up.append(clubScheduleRow(s,data,'club:'+c.id));}
  root.append(up);
  const sum=el('section','moily-panel moily-stack clubs-home-card'),sumHead=el('div','clubs-card-head'),range=el('select','clubs-range');range.setAttribute('aria-label','활동 요약 기간');const year=String(new Date().getFullYear());for(const [v,label] of [['year','올해 기록'],['all','전체 기록']]){const o=el('option','',label);o.value=v;range.append(o);}range.value=state.summaryRange||'year';range.onchange=()=>{state.summaryRange=range.value;redraw();};
  sumHead.append(el('h3','moily-card-title','활동 요약'),range);sum.append(sumHead);
  if(!ready('activities'))sum.append(waiting('activities'));else{const s=clubSummary(data,c.id,range.value==='year'?year:'');const grid=el('div','clubs-stats');
   /* 11-26-1 decision 1: 거리 only for distance sports (by the club's icon or kind) or when some distance was recorded */
   const showDistance=s.distance>0||DISTANCE_KINDS.has(kind)||DISTANCE_KINDS.has(moilyActivityKind(c.category));if(!showDistance)grid.classList.add('clubs-stats--two');
   const cells=[[kind,'활동',s.activities+'회'],['check','인증',s.certifications+'좌'],...(showDistance?[['run','거리',s.distance>0?s.distance.toLocaleString('ko-KR')+'km':'—']]:[]),...(s.photos?[['photo','사진',s.photos.toLocaleString('ko-KR')+'장']]:[])];grid.classList.toggle('clubs-stats--two',cells.length===2);grid.classList.toggle('clubs-stats--four',cells.length===4);
   for(const [icon,label,value] of cells){const cell=el('div','clubs-stat');const ic=el('span','clubs-stat-icon');ic.append(moilyIcon(icon,{size:22}));const v=el('strong','clubs-stat-value'+(value==='—'?' clubs-stat-value--none':''),value);if(value==='—')v.setAttribute('aria-label','기록 없음');cell.append(ic,el('span','clubs-stat-label',label),v);grid.append(cell);}sum.append(grid);}
  root.append(sum);
 }
 if(active==='schedules')root.append(clubSchedulesTab(c,data,state,redraw,ready('schedules')?null:waiting('schedules')));
 if(active==='activities')root.append(clubActivitiesTab(c,data,state,redraw,ready('activities')?null:waiting('activities')));
 if(active==='goals')root.append(clubGoalsTab(c,data,ready('goals')?null:waiting('goals')));
 return root;
}

function renderEdit(state,templates,redraw,update,c,data={},saveType=null){
 const draft=state.edit,root=el('section','moily-clubs-view clubs-create-view'),form=el('form','clubs-create'),fields=el('fieldset','clubs-create-fields');
 const back=el('button','moily-button moily-button--secondary','‹ 모임 상세');back.type='button';back.disabled=!!state.editBusy;back.onclick=()=>{state.edit=null;state.editError='';redraw();};
 root.append(back,el('h2','moily-heading','모임 정보 수정'));
 /* 11-25-8 활동 유형 can be changed here too (user request); a typed kind comes back into 직접 입력 */
 if(draft.category===undefined){const k=c?.category;if(Object.hasOwn(templates,k)){draft.category=k;draft.customKind='';}else if(String(k||'').trim()){draft.category=CUSTOM_KIND;draft.customKind=k;}else{draft.category='other';draft.customKind='';}}
 if(draft.cover===undefined)draft.cover=c?.cover||null;
 const {banner,nameLabel,introLabel,colorBox,paint,photoBox}=identityFields(draft,state,()=>moilyClubIconName({category:draftCategory(draft,templates)||'',icon:draft.icon}));
 /* 11-25-11 세부 활동 유형 stay when the kind changes (schedules and records use them). Say so, and offer the new kind's default types. */
 const note=el('div','clubs-kind-note');note.setAttribute('role','status');
 const refreshNote=()=>{const cat=draftCategory(draft,templates);note.replaceChildren();note.hidden=!cat||cat===c?.category;if(note.hidden)return;
  const names=Object.hasOwn(templates,cat)?[...templates[cat].activities]:[cat];
  const have=new Set((data.activityTypes||[]).filter(x=>x.clubId===c.id&&!x.deletedAt).map(x=>x.name));const missing=names.filter(n=>!have.has(n));
  note.append(el('p','moily-caption','세부 활동 유형은 그대로 남아요. 필요하면 아래 세부 활동 유형에서 바꿔 주세요.'));
  if(missing.length&&saveType){const add=el('button','moily-button moily-button--secondary clubs-kind-add',moilyClubKindLabel({category:cat},templates)+' 기본 유형 더하기 ('+missing.join(' · ')+')');add.type='button';
   add.onclick=async()=>{if(state.typeBusy||state.editBusy)return;state.typeBusy=true;add.disabled=true;try{for(const name of missing)await saveType(c.id,{id:crypto.randomUUID(),name,isHidden:false});}catch{state.editError='유형을 더하지 못했어요. 다시 시도해 주세요.';}finally{state.typeBusy=false;redraw();}};note.append(add);}};
 const kind=kindField(draft,templates,()=>!!state.editBusy,()=>{paint();refreshNote();});refreshNote();
 const save=el('button','moily-button clubs-create-submit',state.editBusy?'저장 중…':'변경사항 저장');save.type='submit';
 const picker=iconPicker(draft,state,redraw,()=>moilyClubIconName({category:draftCategory(draft,templates)||'',icon:draft.icon}),{busy:()=>!!state.editBusy});
 /* 11-25-3b 세부 활동 유형 is edited right here (user request), in its own card after the form: the rows are forms of their own,
    so the card cannot sit inside this form. 변경사항 저장 comes last and submits the form through form=. */
 form.id='clubs-edit-form-'+String(c?.id||'club').replace(/[^\w-]/g,'');save.setAttribute('form',form.id);save.disabled=!!state.editBusy;
 fields.append(banner,photoBox,nameLabel,kind,note,picker,introLabel,colorBox);fields.disabled=!!state.editBusy;form.append(fields);
 const msg=el('p','moily-caption',state.editError||'');msg.setAttribute('role','status');
 form.onsubmit=async e=>{e.preventDefault();if(state.editBusy||draft.coverBusy)return;if(!draft.name.trim()){msg.textContent='모임 이름을 입력해 주세요.';return;}const category=draftCategory(draft,templates);if(!category){msg.textContent='직접 입력한 활동 유형을 1~20자로 적어 주세요.';return;}state.editBusy=true;state.editError='';redraw();try{const {customKind,...rest}=draft;await update(draft.id,{...rest,category});if(draft.coverPreview)URL.revokeObjectURL?.(draft.coverPreview);state.edit=null;}catch(err){state.editError=moilyPhotoMessage(err)||'저장 실패. 연결 상태 또는 다른 기기의 변경 사항을 확인해 주세요.';}finally{state.editBusy=false;redraw();}};
 root.append(form);
 if(saveType)root.append(renderTypes(data,c,state,redraw,saveType,'세부 활동 유형',{deletable:true}));
 root.append(save,msg);return root;
}

function renderTypes(data,c,state,redraw,saveType,title='활동 유형 관리',{deletable=false}={}){
 const panel=el('section','moily-panel moily-stack clubs-types-card');panel.append(el('h3','moily-card-title',title));
 if(!Array.isArray(data.activityTypes)||data.errors?.activityTypes){panel.append(data.errors?.activityTypes?moilyLoadError({title:'활동 유형을 불러오지 못했어요.',compact:true}):moilyLoading({label:'활동 유형을 불러오는 중',rows:2,compact:true}));return panel;}
 const types=data.activityTypes.filter(t=>t.clubId===c.id&&!t.deletedAt).sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0));
 const msg=el('p','moily-caption','');msg.setAttribute('role','status');
 function row(t){const form=el('form','moily-stack'),input=el('input','moily-input'),save=el('button','moily-button','저장');input.value=t.name;input.placeholder='활동 유형 이름';input.setAttribute('aria-label','활동 유형 이름');input.required=true;input.maxLength=40;save.type='submit';form.append(input,save);
 async function persist(hidden){if(state.typeBusy)return;const name=input.value.trim();if(!name||types.some(x=>x.id!==t.id&&x.name===name)){msg.textContent='이름을 입력하고 중복 여부를 확인해 주세요.';return;}state.typeBusy=true;try{await saveType(c.id,{...t,name,isHidden:hidden});redraw();}catch{msg.textContent='저장 실패. 다시 시도해 주세요.';}finally{state.typeBusy=false;}}
 form.onsubmit=e=>{e.preventDefault();persist(!!t.isHidden);};
 /* 11-25-3d in 모임 정보 수정 the second button is 삭제 (user request). A type that a schedule still uses is not deleted: the message asks
    to change those schedules' type first. The last type stays, so the club can still take schedules. */
 if(deletable&&t.version!=null){const del=el('button','moily-button moily-button--secondary clubs-type-delete','삭제');del.type='button';del.setAttribute('aria-label',t.name+' 삭제');
  const inUse=n=>'\''+t.name+'\' 유형으로 등록된 일정이 '+(n?n+'개 ':'')+'있어요. 그 일정의 활동 유형을 먼저 바꾼 뒤 삭제해 주세요.';
  del.onclick=async()=>{if(state.typeBusy)return;msg.textContent='';
   if(types.length<=1){msg.textContent='활동 유형은 하나 이상 있어야 해요.';return;}
   const n=(data.schedules||[]).filter(s=>s.activityTypeId===t.id&&s.clubId===c.id&&!s.deletedAt).length;if(n){msg.textContent=inUse(n);return;}
   if(!await moilyAsk('\''+t.name+'\' 유형을 삭제할까요? 이 유형으로 남긴 기록은 그대로 남아요.'))return;
   state.typeBusy=true;try{await saveType(c.id,{...t,deleted:true});redraw();}catch(e){msg.textContent=e?.message==='Activity type in use'?inUse(0):'삭제하지 못했어요. 다시 시도해 주세요.';}finally{state.typeBusy=false;}};
  form.append(del);return form;}
 if(t.version!=null){const toggle=el('button','moily-button moily-button--secondary',t.isHidden?'다시 표시':'숨기기');toggle.type='button';toggle.onclick=()=>persist(!t.isHidden);form.append(toggle);}return form;}
 /* 11-25-3d the message sits under the title so a 삭제 answer is seen right away */
 /* 11-25-4 아이콘 · 색 per type (decisions 2, 3 + the user's color question): the round button before the name shows the type's icon on its
    color and opens the icon grid and the color swatches under the row. A pick is saved at once (with the saved name, so an unsaved
    rename is not sent by accident). */
 const colorOf=t=>/^#[0-9a-f]{6}$/i.test(t.color||'')?t.color:(/^#[0-9a-f]{6}$/i.test(c.color||'')?c.color:'#2F6B4F');
 async function saveLook(t,patch){if(state.typeBusy)return;state.typeBusy=true;msg.textContent='';try{await saveType(c.id,{...t,isHidden:!!t.isHidden,...patch});redraw();}catch{msg.textContent='저장 실패. 다시 시도해 주세요.';}finally{state.typeBusy=false;}}
 function typeRow(t){
  const form=row(t);if(t.version==null)return [form];
  const open=state.typeLookOpen===t.id,color=colorOf(t),look=el('button','clubs-type-look');look.type='button';look.setAttribute('aria-label',t.name+' 아이콘 · 색 바꾸기');look.setAttribute('aria-expanded',String(open));
  look.style.background='color-mix(in srgb,'+color+' 22%,var(--moily-card))';look.style.color='color-mix(in srgb,'+color+' 75%,var(--moily-text))';look.append(moilyIcon(moilyTypeIconName(t,c),{size:22}));
  look.onclick=()=>{if(state.typeBusy)return;state.typeLookOpen=open?null:t.id;redraw();};
  form.insertBefore(look,form.firstChild||form.children?.[0]||null);
  if(!open)return [form];
  const box=el('div','clubs-type-lookbox');
  box.append(el('p','clubs-icon-group',t.name+' 아이콘'),...iconGrid(moilyTypeIconName(t,c),n=>saveLook(t,{icon:n})));
  const sw=el('div','clubs-swatches');sw.setAttribute('role','radiogroup');sw.setAttribute('aria-label',t.name+' 색');
  const custom=el('input','clubs-swatch-custom'+(CLUB_COLORS.includes(color.toUpperCase())?'':' is-picked'));custom.type='color';custom.value=color;custom.setAttribute('aria-label','색 직접 고르기');custom.onchange=()=>saveLook(t,{color:custom.value.toUpperCase()});
  sw.append(...CLUB_COLORS.map((x,i)=>{const b=el('button','clubs-swatch');b.type='button';b.style.background=x;b.setAttribute('role','radio');b.setAttribute('aria-label','색 '+(i+1));b.setAttribute('aria-checked',String(color.toUpperCase()===x));b.onclick=()=>saveLook(t,{color:x});return b;}),custom);
  box.append(el('p','clubs-icon-group','색'),sw);
  return [form,box];
 }
 panel.append(msg);types.forEach(t=>panel.append(...typeRow(t)));panel.append(el('h4','moily-card-title','새 활동 유형'),row({id:crypto.randomUUID(),name:'',isHidden:false}));return panel;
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
   /* 11-25-10 in-app dialog: 완전 삭제 stays off until the club name is typed */
   const ok=await moilyAsk('「'+c.name+'」 모임을 완전히 삭제할까요?\n'+(parts.length?'함께 삭제: '+parts.join(', ')+'\n':'')+'되돌릴 수 없어요. 확인을 위해 모임 이름을 입력해 주세요.',{ok:'완전 삭제',danger:true,match:c.name,matchLabel:'모임 이름 입력'});
   if(!ok){state.purgeBusy=null;redraw();return;}
   await purge.run(plan,c.name,(done,all)=>{state.purgeProgress=done+'/'+all;redraw();});
   state.selectedId=null;state.filter='trashed';state.preferenceError='';location.hash='clubs';
  }catch{state.preferenceError='완전 삭제하지 못했어요. 다시 시도하면 남은 항목부터 이어서 삭제해요.';}
  state.purgeBusy=null;state.purgeProgress='';redraw();
 };
 return b;
}
function trashButton(c,state,redraw,setTrashed){
 const trash=c.status!=='trashed',b=el('button','moily-button moily-button--secondary',trash?'삭제하기':'복원하기');b.type='button';b.disabled=!!state.trashBusy||!!state.archiveBusy||!!state.editBusy||!!state.typeBusy||!!state.preferenceBusy;
 b.onclick=async()=>{if(state.trashBusy)return;let confirmation=null;
 /* 11-25-10 the app's own dialog instead of the browser prompt (user request): the club name is typed in it, 삭제하기 stays off until it matches */
 if(trash){if(!await moilyAsk('「'+c.name+'」 모임을 삭제한 모임으로 옮길까요?\n기록은 그대로 남고, 삭제한 모임에서 다시 복원할 수 있어요.\n확인을 위해 모임 이름을 입력해 주세요.',{ok:'삭제하기',danger:true,match:c.name,matchLabel:'모임 이름 입력'}))return;confirmation=c.name;}
 else if(!await moilyAsk('「'+c.name+'」 모임을 보관함으로 복원할까요?',{ok:'복원하기'}))return;
 state.trashBusy=true;state.preferenceError='';redraw();try{await setTrashed(c.id,trash,c.version,confirmation);state.edit=null;state.manageTypes=false;state.filter=trash?'trashed':'archived';state.selectedId=null;location.hash='clubs';}catch{state.preferenceError='변경하지 못했어요. 다시 시도해 주세요.';}finally{state.trashBusy=false;redraw();}};
 return b;
}
