'use strict';

// moily. 와 예전 개발용 캘린더(dev-calendar.html)가 함께 쓰는 오프라인 지원
// 11-13-6: 사이트 첫 주소(./, index.html)는 moily.로 보내는 안내 페이지
// - HTML 및 앱 파일: 요청 주소별 네트워크 우선, 연결 실패 시 동일 주소 저장본
//   (moily 모듈은 ?v= 버전이 주소에 있어 한 번 열면 그 버전이 저장되고, 새 버전을 받으면 예전 버전 저장본은 지움)
// - 페이지 이동(주소 끝 ?r= 등 검색어가 달라도)은 같은 페이지 저장본으로 열림
// - Firebase SDK, Pretendard·Manrope 글꼴: 버전이 주소에 들어 있어 저장본 우선
// - 일정 데이터, 로그인, 날씨 요청은 건드리지 않음

const CACHE = 'moily-dev-offline-v10';
const CORE = [
  './',
  './index.html',
  './icon-32.png?v=night',
  // 11-13-1 moily. 앱 껍데기
  './moily-shell.html',
  './moily-login.html',
  './moily-share.html',
  './moily-design.css?v=11-15-5',
  './moily.webmanifest',
  './moily-icon-192.png?v=symbol',
  './moily-icon-512.png?v=symbol',
  './moily-icon-32.png?v=symbol',
  './moily-apple-touch-icon.png?v=symbol'
];
// 11-29-7 예전 개발용 캘린더: 개발 사이트(GitHub Pages)에만 있고 운영(Firebase Hosting)에는 올리지 않으므로, 없으면 건너뜀
const LEGACY = [
  './dev-calendar.html',
  './oreunaerim-calendar.webmanifest?v=night',
  './oreunaerim-calendar-192.png?v=night',
  './forest-hiker-panda.webp',
  './crew-ribbon.jpeg',
  './crew-hike.jpeg'
];
const SDK_HOST = 'www.gstatic.com';
const FONT_PREFIXES = ['https://cdn.jsdelivr.net/gh/orioncactus/pretendard@', 'https://fonts.googleapis.com/css2', 'https://fonts.gstatic.com/'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE).then(() => Promise.all(LEGACY.map(url => cache.add(url).catch(() => {})))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith('moily-dev-offline-') && key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

async function remember(request,response){
 if(response?.ok && !response.redirected && ['basic','cors'].includes(response.type)){
  try{
   const cache=await caches.open(CACHE);await cache.put(request,response.clone());
   const url=new URL(request.url);
   if(url.origin===self.location.origin&&url.searchParams.has('v')){
    for(const key of await cache.keys()){const k=new URL(key.url);if(k.pathname===url.pathname&&k.search!==url.search&&k.searchParams.has('v'))await cache.delete(key);}
   }
  }catch{}
 }
 return response;
}
async function fresh(request){
 const cache=await caches.open(CACHE);
 try{return await remember(request,await fetch(request,{cache:'no-cache'}));}
 catch(error){
  const saved=await cache.match(request)||(request.mode==='navigate'?await cache.match(request,{ignoreSearch:true}):null);
  if(saved)return saved;throw error;
 }
}
async function sdk(request){
 return (await (await caches.open(CACHE)).match(request)) || fetch(request).then(response=>remember(request,response));
}
self.addEventListener('fetch',event=>{
 const {request}=event;if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin===self.location.origin && url.href.startsWith(self.registration.scope)){
  if(!url.pathname.endsWith('/sw.js'))event.respondWith(fresh(request));
 }else if((url.hostname===SDK_HOST&&url.pathname.startsWith('/firebasejs/'))||FONT_PREFIXES.some(p=>request.url.startsWith(p)))event.respondWith(sdk(request));
});

// 11-13-5 일정 알림을 누르면 열려 있는 moily. 창을 앞으로 가져오고(없으면 새로 열고) 알림에 담긴 화면으로 이동
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const target=new URL(event.notification.data?.url||'./moily-shell.html#home',self.registration.scope).href;
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  const open=list.find(c=>c.url.startsWith(self.registration.scope)&&c.url.includes('moily-shell.html'));
  if(open)return open.focus().then(c=>c&&c.navigate?c.navigate(target).catch(()=>c):c);
  return self.clients.openWindow(target);
 }));
});
