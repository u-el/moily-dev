/* 11-13-1 moily. as an installable, offline-capable web app.
   Registers the shared service worker (sw.js, scope ./) and, on the main app page, tells the user when a newer
   version has been deployed: every versioned moily file the page links (scripts and stylesheets, "name?v=…") is compared
   with a fresh moily-shell.html, so a style-only release is noticed too (11-13-4b; before, only moily-shell.mjs counted). */
export function moilyAssetSignature(text){return [...new Set(String(text).match(/moily[\w.-]*\.(?:mjs|css)\?v=[\w.-]+/g)||[])].sort().join(' ');}

export function moilyRegisterServiceWorker(nav=globalThis.navigator,loc=globalThis.location){
 if(!nav?.serviceWorker||!(loc?.protocol==='https:'||loc?.hostname==='localhost'))return null;
 return nav.serviceWorker.register('./sw.js').catch(()=>null);
}

/* current = signature of the running page. Returns the deployed signature when it differs, else ''. Offline (or the cached copy) → ''. */
export async function moilyNewerVersion(current,fetchPage=()=>fetch('moily-shell.html',{cache:'no-store'})){
 if(!current)return '';
 try{const r=await fetchPage();if(!r.ok)return '';const v=moilyAssetSignature(await r.text());return v&&v!==current?v:'';}catch{return '';}
}

function showUpdate(doc=document){
 if(doc.getElementById('moily-update'))return;
 const bar=doc.createElement('div');bar.id='moily-update';bar.setAttribute('role','status');
 bar.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 104px);z-index:50;/* 11-25-13 one line: left:50% left only half the screen for the bar, so the text wrapped */display:flex;align-items:center;gap:10px;width:max-content;max-width:calc(100% - 32px);box-sizing:border-box;white-space:nowrap;line-height:1.2;padding:8px 8px 8px 16px;border-radius:16px;background:var(--moily-forest,#183C2B);color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.18);font-size:14px';
 const text=doc.createElement('span');text.textContent='새 버전이 있어요.';text.style.cssText='flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis';
 const go=doc.createElement('button');go.type='button';go.textContent='새로고침';
 go.style.cssText='flex:none;display:inline-flex;align-items:center;justify-content:center;margin:0;line-height:1;border:0;border-radius:12px;padding:0 14px;background:#fff;color:var(--moily-forest,#183C2B);font:inherit;font-weight:600;min-height:36px';
 go.onclick=()=>location.reload();
 const close=doc.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','닫기');
 close.style.cssText='flex:none;display:inline-flex;align-items:center;justify-content:center;margin:0;padding:0;line-height:1;border:0;background:transparent;color:#fff;font-size:22px;width:36px;height:36px;min-height:36px';
 close.onclick=()=>bar.remove();
 bar.append(text,go,close);doc.body.append(bar);
}

export function moilyWatchUpdates(doc=document){
 if(![...doc.scripts].some(s=>/moily-shell\.mjs\?v=/.test(s.src)))return; // app page only
 const current=moilyAssetSignature([...doc.scripts].map(s=>s.src).concat([...doc.querySelectorAll('link[rel="stylesheet"]')].map(l=>l.href)).join(' '));
 if(!current)return;
 let last=0;
 const check=async()=>{if(Date.now()-last<60000)return;last=Date.now();if(await moilyNewerVersion(current))showUpdate(doc);};
 doc.addEventListener('visibilitychange',()=>{if(doc.visibilityState==='visible')check();});
 addEventListener('online',check);
 setInterval(check,30*60000);
}

/* 11-13-2 install. Chrome/Edge/Samsung fire beforeinstallprompt (kept here, since it can come before the app
   modules load); iPhone/iPad Safari has no prompt, so the My screen shows the Share → 홈 화면에 추가 steps. */
let deferredPrompt=null,installedNow=false;
const notifyInstall=()=>{try{dispatchEvent(new Event('moily-install'));}catch{}};
/* Pure: what the install screen should offer for this browser. */
export function moilyInstallState({ua='',standalone=false,canPrompt=false,installedNow=false,maxTouchPoints=0}={}){
 const ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&maxTouchPoints>1);
 const platform=ios?'ios':/Android/.test(ua)?'android':'desktop';
 const installed=!!(standalone||installedNow);
 return {installed,canPrompt:!installed&&!!canPrompt,platform,iosSafari:ios&&!/CriOS|FxiOS|EdgiOS/.test(ua)};
}
export function moilyInstallInfo(){
 const standalone=!!(globalThis.matchMedia?.('(display-mode: standalone)').matches||globalThis.navigator?.standalone);
 return moilyInstallState({ua:globalThis.navigator?.userAgent||'',standalone,canPrompt:!!deferredPrompt,installedNow,maxTouchPoints:globalThis.navigator?.maxTouchPoints||0});
}
/* Shows the browser's own install dialog. Resolves 'accepted', 'dismissed' or 'unavailable'. */
export async function moilyPromptInstall(){
 const e=deferredPrompt;if(!e)return 'unavailable';
 deferredPrompt=null;
 try{await e.prompt();const {outcome}=await e.userChoice;if(outcome==='accepted')installedNow=true;return outcome==='accepted'?'accepted':'dismissed';}
 catch{return 'unavailable';}
 finally{notifyInstall();}
}

/* 11-29-15 one install tip on home: a phone browser (not installed), from the second app visit, in one visit only.
   localStorage keeps {visits, shown}; sessionStorage keeps this visit's answer so redraws neither count again nor flip it. */
export const moilyInstallTipKey='moily.installTip';
export function moilyInstallTipDue(info,{visits=0,shown=false}={}){return !!info&&!info.installed&&(info.platform==='ios'||info.platform==='android')&&visits>=2&&!shown;}
export function moilyInstallTipVisit(info,store=globalThis.localStorage,session=globalThis.sessionStorage){
 try{
  const now=session?.getItem(moilyInstallTipKey);if(now)return now==='show'&&!info?.installed;
  let s={};try{s=JSON.parse(store?.getItem(moilyInstallTipKey)||'{}')||{};}catch{}
  const next={visits:(Number(s.visits)||0)+1,shown:s.shown===true},due=moilyInstallTipDue(info,next);
  if(due)next.shown=true;
  store?.setItem(moilyInstallTipKey,JSON.stringify(next));session?.setItem(moilyInstallTipKey,due?'show':'seen');
  return due;
 }catch{return false;}
}
export function moilyInstallTipClose(session=globalThis.sessionStorage){try{session?.setItem(moilyInstallTipKey,'seen');}catch{}}

if(typeof document!=='undefined'){
 moilyRegisterServiceWorker();
 moilyWatchUpdates();
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;notifyInstall();});
 addEventListener('appinstalled',()=>{deferredPrompt=null;installedNow=true;notifyInstall();});
}
