import {moilyEmpty,moilyLoading,moilyLoadError} from './moily-empty.mjs?v=11-29-8';
/* 11-14-4 bookmarks (decisions 2026-12-01: stored on the account so every device sees them; schedules and activity
   records — clubs already have favourites). One document per bookmark, id "<kind>_<targetId>". */

export const moilyBookmarkId=(kind,id)=>kind+'_'+id;
export function moilyIsBookmarked(data,kind,id){return (data.bookmarks||[]).some(b=>b.kind===kind&&b.targetId===id);}

const fmt=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d.replace(/-/g,'.'):'';
const ms=v=>v?.toMillis?v.toMillis():typeof v?.seconds==='number'?v.seconds*1000:0;

/* Pure: bookmarks resolved to what they point at, newest bookmark first. Bookmarks whose record is gone, in the trash,
   or belongs to a club in the trash are left out (they come back if the record is restored). */
export function moilyBookmarkItems(data){
 const clubs=new Map((data.clubs||[]).filter(c=>!c.deletedAt&&c.status!=='trashed').map(c=>[c.id,c]));
 const types=new Map((data.activityTypes||[]).map(t=>[t.id,t]));
 const schedules=new Map((data.schedules||[]).map(s=>[s.id,s])),activities=new Map((data.activities||[]).map(a=>[a.id,a]));
 const out=[];
 for(const b of [...(data.bookmarks||[])].sort((x,y)=>ms(y.createdAt)-ms(x.createdAt))){
  if(b.kind==='schedule'){const s=schedules.get(b.targetId);if(!s||s.deletedAt||!clubs.has(s.clubId))continue;
   out.push({kind:'schedule',id:s.id,title:s.title||'일정',sub:['일정',fmt(s.startDate),clubs.get(s.clubId).name,s.location].filter(Boolean).join(' · ')});}
  else if(b.kind==='activity'){const a=activities.get(b.targetId);if(!a||a.deletedAt||!clubs.has(a.clubId))continue;
   const s=schedules.get(a.scheduleId);
   out.push({kind:'activity',id:a.id,title:a.customValues?.title||s?.title||(types.get(a.activityTypeId)?.name||'활동')+' 기록',sub:['활동 기록',fmt(a.customValues?.completedDate),clubs.get(a.clubId).name].filter(Boolean).join(' · ')});}
 }
 return out;
}

/* "☆ 북마크" / "★ 북마크됨" for a detail screen. toggle(on) returns a promise; the button reflects the change at once. */
export function moilyBookmarkButton(data,kind,id,toggle,{round=false}={}){
 /* 11-23-2b round: just ☆ / ★ in a circle, placed on a detail card's top-right corner. */
 const b=document.createElement('button');b.type='button';b.className=round?'bookmark-round':'moily-button moily-button--secondary bookmark-toggle';
 let on=moilyIsBookmarked(data,kind,id),busy=false;
 const draw=()=>{b.textContent=round?(on?'★':'☆'):on?'★ 북마크됨':'☆ 북마크';if(round)b.className='bookmark-round'+(on?' is-on':'');b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'북마크 해제':'북마크에 추가');};
 b.onclick=async()=>{if(busy)return;busy=true;const next=!on;on=next;draw();
  try{await toggle(next);}catch{on=!next;draw();b.title='북마크를 저장하지 못했어요. 연결 상태를 확인해 주세요.';}
  busy=false;};
 draw();return b;
}

/* The 북마크 page (#bookmarks). */
export function renderBookmarks(data,open,remove){
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const root=el('section','moily-stack bookmarks-page');
 if(!Array.isArray(data.bookmarks)||!Array.isArray(data.schedules)){root.append(moilyLoading({label:'북마크를 불러오는 중',rows:3}));return root;}
 const items=moilyBookmarkItems(data);
 if(!items.length){root.append(moilyEmpty({icon:'bookmark',title:'아직 북마크가 없어요.',text:'일정이나 활동 기록 상세 화면에서 북마크를 누르면 여기에 모여요.'}));return root;}
 const box=el('section','moily-panel moily-stack search-group');box.append(el('h3','moily-card-title','북마크 '+items.length));
 for(const it of items){
  const row=el('div','bookmark-row');
  const b=el('button','search-item');b.type='button';b.append(el('span','search-item-title',it.title),el('span','moily-caption search-item-sub',it.sub));b.onclick=()=>open(it.kind,it.id);
  const x=el('button','bookmark-remove','★');x.type='button';x.setAttribute('aria-label',it.title+' 북마크 해제');x.onclick=()=>remove(it.kind,it.id);
  row.append(b,x);box.append(row);
 }
 root.append(box);return root;
}
