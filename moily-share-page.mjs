import {shareCard} from './moily-share.mjs?v=11-10-4';
import {button} from './moily-components.mjs';
/* 11-10 public share page: anyone with the link can view the snapshot without signing in.
   Accepts V2 links (#<id>) and legacy calendar links (#s=<short id or packed>, #schedule=<JSON>). */
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const status=text=>{$('share-status').textContent=text;$('share-status').hidden=!text;};
function tokenFromHash(api,hash){
 if(hash.length>6600)return '';
 // Messengers may append punctuation or spaces after a link.
 if(hash.startsWith('#s='))return hash.slice(3).replace(/[^A-Za-z0-9_-].*$/s,'');
 if(hash.startsWith('#schedule=')){try{return api.moilyLegacyToken(decodeURIComponent(hash.slice(10)));}catch{return '';}}
 return hash.slice(1).replace(/[^A-Za-z0-9_-].*$/s,'');
}
async function load(){
 const view=$('share-view');view.replaceChildren();status('공유 일정을 불러오는 중…');
 let share,token;
 try{const api=await import('./sync.mjs?v=11-10-4');token=tokenFromHash(api,location.hash);share=await api.resolveMoilyShare(token);}
 catch{status('공유 일정을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.');view.append(button('다시 시도',{variant:'secondary',onClick:load}));return;}
 if(!share?.snapshot){status('공유가 중지되었거나 없는 링크예요.');document.title='공유 일정 · moily.';return;}
 status('');document.title=share.snapshot.title+' · moily.';
 const actions=el('section','moily-panel moily-stack share-page-actions'),open=el('a','moily-button','내 캘린더로 가져오기');open.href='./moily-shell.html#share/'+token;
 actions.append(open,el('p','moily-caption','모일리 계정으로 로그인하면 내 동호회 일정으로 저장할 수 있어요.'));
 if(share.kind==='legacy')actions.prepend(el('p','moily-caption','예전 오르내림 캘린더에서 공유된 일정이에요.'));
 view.append(shareCard(share.snapshot,share.fromName),actions);
}
window.addEventListener('hashchange',load);
load();
