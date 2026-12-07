/* 11-29-1 빈 화면: one look for "nothing here yet" across the app.
   moilyEmpty({icon,title,text,action,compact}) → a panel with a soft icon tile, a title, an optional line and an optional action
   (a button or link node built by the caller, so intents and handlers stay where they were).
   compact: a single row (small icon + text) for lists inside a card, e.g. a day with no schedules. */
import {moilyIcon} from './moily-icons.mjs?v=11-25-11';

const el=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text!=null)n.textContent=String(text);return n;};

export function moilyEmpty({icon='calendar',title='',text='',action=null,compact=false,panel=true}={}){
 const box=el('div','moily-empty'+(compact?' moily-empty--compact':'')+(panel&&!compact?' moily-panel':''));
 const art=el('span','moily-empty-art');art.setAttribute('aria-hidden','true');art.append(moilyIcon(icon,{size:compact?20:28}));
 const body=el('div','moily-empty-body');
 body.append(el('p','moily-empty-title',title));
 if(text)body.append(el('p','moily-empty-text',text));
 box.append(art,body);
 if(action)box.append(action);
 return box;
}
