/* 11-21-3e in-app confirm. window.confirm() can be blocked or auto-cancelled (embedded browsers, "don't show more dialogs"), so deletes silently did nothing. moilyAsk() draws its own dialog and resolves true/false. */
export function moilyAsk(message,{ok='확인',cancel='취소',danger=false}={}){
 return new Promise(resolve=>{
  const doc=globalThis.document,probe=typeof doc?.createElement==='function'?doc.createElement('dialog'):null;
  /* No real dialog support (tests, very old browsers): fall back to the native confirm. */
  if(typeof doc?.querySelector!=='function'||typeof probe?.showModal!=='function'){resolve(typeof globalThis.confirm==='function'?!!globalThis.confirm(String(message)):false);return;}
  const host=doc.querySelector('.moily')||doc.body,d=probe;d.className='moily-ask';
  const text=doc.createElement('p');text.className='moily-ask-text';text.id='moily-ask-'+Math.random().toString(36).slice(2);text.textContent=String(message);d.setAttribute('aria-labelledby',text.id);
  const row=doc.createElement('div');row.className='moily-ask-row';
  const no=doc.createElement('button');no.type='button';no.className='moily-button moily-button--secondary';no.textContent=cancel;
  const yes=doc.createElement('button');yes.type='button';yes.className='moily-button'+(danger?' moily-ask-danger':'');yes.textContent=ok;
  let done=false;const finish=v=>{if(done)return;done=true;try{d.close();}catch{}d.remove();resolve(v);};
  no.onclick=()=>finish(false);yes.onclick=()=>finish(true);
  d.addEventListener('cancel',e=>{e.preventDefault();finish(false);});
  d.addEventListener('click',e=>{if(e.target===d)finish(false);});
  row.append(no,yes);d.append(text,row);host.append(d);
  d.showModal();
  no.focus();
 });
}
