/* 11-13-3 offline behaviour (decision B, 2026-11-30): reading works offline from the device copy; a new schedule and a
   new activity record are saved on the device and sent on reconnect (sync.mjs); every other change needs a connection,
   so it is stopped at once with one clear message instead of each screen waiting for a server transaction to fail. */

/* Writes that keep working offline: the two creates above, plus theme/layout settings (plain writes Firestore queues). */
export const moilyOfflineWrites=Object.freeze(['createMoilySchedule','createMoilyActivity','saveMoilyTheme','saveMoilyLayout','setMoilyBookmark']);
export const moilyIsWrite=name=>/^(change|complete|create|import|link|purge|restore|revoke|save|set|sync|trash|update|refresh)Moily/.test(name);
export const moilyOfflineMessage='오프라인에서는 저장할 수 없어요. 인터넷에 연결된 뒤 다시 시도해 주세요.';

/* The sync API with online-only writes refusing immediately while offline. Everything else passes through unchanged. */
export function moilyOfflineGuard(api,{online=()=>true,onBlocked=()=>{}}={}){
 const out={};
 for(const [name,value] of Object.entries(api)){
  out[name]=typeof value==='function'&&moilyIsWrite(name)&&!moilyOfflineWrites.includes(name)
   ?(...args)=>{if(!online()){onBlocked(name);return Promise.reject(Object.assign(new Error('Offline'),{code:'moily/offline'}));}return value(...args);}
   :value;
 }
 return out;
}

/* What the banner under the page title says. pending = this device still has changes the server has not confirmed. */
export function moilyOfflineBanner({online=true,pending=false}={}){
 if(!online)return {show:true,tone:'offline',title:'오프라인이에요',text:'저장된 일정과 기록은 그대로 볼 수 있어요. 새 일정과 활동 기록은 지금 만들어도 연결되면 자동으로 저장되고, 그 밖의 수정은 연결된 뒤에 할 수 있어요.'};
 if(pending)return {show:true,tone:'pending',title:'다시 연결됐어요',text:'이 기기에서 저장한 변경 사항을 보내는 중이에요.'};
 return {show:false,tone:'online',title:'',text:''};
}

/* Short message at the bottom of the screen (above the tab bar); replaces any earlier one. */
export function moilyToast(doc,text,ms=4500){
 doc.getElementById('moily-toast')?.remove();
 const t=doc.createElement('div');t.id='moily-toast';t.setAttribute('role','status');t.textContent=text;
 t.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 104px);z-index:51;max-width:calc(100% - 32px);padding:12px 16px;border-radius:16px;background:var(--moily-forest,#183C2B);color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.18);font-size:14px;line-height:1.5';
 doc.body.append(t);setTimeout(()=>t.remove(),ms);
 return t;
}
