import {shareCard} from './moily-share.mjs?v=11-10-3a';
import {button} from './moily-components.mjs';
/* 11-10 public share page: anyone with the link can view the snapshot without signing in. */
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const status=text=>{$('share-status').textContent=text;$('share-status').hidden=!text;};
async function load(){
 const id=location.hash.slice(1),view=$('share-view');view.replaceChildren();status('공유 일정을 불러오는 중…');
 let share;
 try{const api=await import('./sync.mjs?v=11-10-3');share=await api.getMoilyShare(id);}
 catch{status('공유 일정을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.');view.append(button('다시 시도',{variant:'secondary',onClick:load}));return;}
 if(!share?.snapshot){status('공유가 중지되었거나 없는 링크예요.');document.title='공유 일정 · moily.';return;}
 status('');document.title=share.snapshot.title+' · moily.';
 const actions=el('section','moily-panel moily-stack share-page-actions'),open=el('a','moily-button','내 캘린더로 가져오기');open.href='./moily-shell.html#share/'+id;
 actions.append(open,el('p','moily-caption','모일리 계정으로 로그인하면 내 동호회 일정으로 저장할 수 있어요.'));
 view.append(shareCard(share.snapshot,share.fromName),actions);
}
window.addEventListener('hashchange',load);
load();
