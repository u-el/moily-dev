/* 11-21-3e in-app confirm. window.confirm() can be blocked or auto-cancelled (embedded browsers, "don't show more dialogs"), so deletes silently did nothing. moilyAsk() draws its own dialog and resolves true/false. */
/* 11-25-10 match: the confirm button stays off until the typed text equals it (모임 삭제 types the club name). */
export function moilyAsk(message,{ok='확인',cancel='취소',danger=false,match=null,matchLabel='확인 입력'}={}){
 return new Promise(resolve=>{
  const doc=globalThis.document,probe=typeof doc?.createElement==='function'?doc.createElement('dialog'):null;
  /* No real dialog support (tests, very old browsers): fall back to the native confirm. */
  if(typeof doc?.querySelector!=='function'||typeof probe?.showModal!=='function'){if(match!=null){resolve(typeof globalThis.prompt==='function'&&globalThis.prompt(String(message))===String(match));return;}resolve(typeof globalThis.confirm==='function'?!!globalThis.confirm(String(message)):false);return;}
  const host=doc.querySelector('.moily')||doc.body,d=probe;d.className='moily-ask';
  const text=doc.createElement('p');text.className='moily-ask-text';text.id='moily-ask-'+Math.random().toString(36).slice(2);text.textContent=String(message);d.setAttribute('aria-labelledby',text.id);
  const row=doc.createElement('div');row.className='moily-ask-row';
  const no=doc.createElement('button');no.type='button';no.className='moily-button moily-button--secondary';no.textContent=cancel;
  const yes=doc.createElement('button');yes.type='button';yes.className='moily-button'+(danger?' moily-ask-danger':'');yes.textContent=ok;
  /* 11-27-6b: put keyboard focus back where it was (or on the page heading if that part of the screen was redrawn). */
  const opener=doc.activeElement;
  let done=false;const finish=v=>{if(done)return;done=true;try{d.close();}catch{}d.remove();resolve(v);
   setTimeout(()=>{const back=opener&&opener.isConnected&&opener!==doc.body?opener:doc.getElementById('shell-title')||doc.querySelector('main');try{back?.focus?.({preventScroll:true});}catch{}},0);};
  no.onclick=()=>finish(false);yes.onclick=()=>finish(true);
  d.addEventListener('cancel',e=>{e.preventDefault();finish(false);});
  d.addEventListener('click',e=>{if(e.target===d)finish(false);});
  let field=null;
  if(match!=null){field=doc.createElement('input');field.type='text';field.className='moily-input moily-ask-input';field.setAttribute('aria-label',matchLabel);field.autocomplete='off';field.placeholder=String(match);
   const sync=()=>{yes.disabled=field.value!==String(match);};field.oninput=sync;field.onkeydown=e=>{if(e.key==='Enter'&&!yes.disabled){e.preventDefault();finish(true);}};sync();}
  row.append(no,yes);d.append(...[text,field,row].filter(Boolean));host.append(d);
  d.showModal();
  (field||no).focus();
 });
}
