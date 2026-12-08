/* 11-29-1 빈 화면: one look for "nothing here yet" across the app.
   moilyEmpty({icon,title,text,action,compact}) → a panel with a soft icon tile, a title, an optional line and an optional action
   (a button or link node built by the caller, so intents and handlers stay where they were).
   compact: a single row (small icon + text) for lists inside a card, e.g. a day with no schedules. */
import {moilyIcon} from './moily-icons.mjs?v=11-29-6';

const el=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text!=null)n.textContent=String(text);return n;};

/* 11-29-8 a small "!" mark for load errors (kept here so moily-icons does not change) */
function alertIcon(size){const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width',String(size));s.setAttribute('height',String(size));s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('aria-hidden','true');
 for(const [tag,attrs] of [['circle',{cx:'12',cy:'12',r:'8.5'}],['path',{d:'M12 7.6v5.2M12 16.3v.2'}]]){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);s.append(n);}return s;}
export function moilyEmpty({icon='calendar',title='',text='',action=null,compact=false,panel=true}={}){
 const box=el('div','moily-empty'+(compact?' moily-empty--compact':'')+(panel&&!compact?' moily-panel':''));
 const art=el('span','moily-empty-art');art.setAttribute('aria-hidden','true');art.append(icon==='alert'?alertIcon(compact?20:28):moilyIcon(icon,{size:compact?20:28}));
 const body=el('div','moily-empty-body');
 body.append(el('p','moily-empty-title',title));
 if(text)body.append(el('p','moily-empty-text',text));
 box.append(art,body);
 if(action)box.append(action);
 return box;
}

/* 11-29-8 불러오는 중: grey placeholder lines (shimmer) instead of "… 확인 중"; the words stay for screen readers. */
export function moilyLoading({label='불러오는 중',rows=2,compact=false}={}){
 const box=el('div','moily-skeleton'+(compact?' moily-skeleton--compact':' moily-panel'));box.setAttribute('role','status');box.setAttribute('aria-live','polite');
 box.append(el('span','moily-sr',label+'…'));
 for(let i=0;i<Math.max(1,rows);i++){const line=el('span','moily-skeleton-line');line.setAttribute('aria-hidden','true');line.style.width=[88,62,74,50][i%4]+'%';box.append(line);}
 return box;
}
/* 11-29-8 불러오지 못했어요: plain words and a 다시 시도 button (reloads the page) instead of "조회 실패". */
export function moilyLoadError({title='불러오지 못했어요.',text='인터넷 연결을 확인하고 다시 시도해 주세요.',compact=false,retry=true}={}){
 let action=null;
 if(retry){action=el('button','moily-button moily-button--secondary moily-retry','다시 시도');action.type='button';action.onclick=()=>location.reload();}
 const box=moilyEmpty({icon:'alert',title,text:compact?'':text,action,compact});box.classList.add('moily-load-error');box.setAttribute('role','alert');
 return box;
}
