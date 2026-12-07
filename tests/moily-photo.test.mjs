import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installFakeDom} from './fake-dom.mjs';
installFakeDom();globalThis.crypto??=await import('node:crypto');
let n=0;const ok=async f=>{await f();n++;};
/* 11-28-1 모임 대표 사진 */
const {moilyPhotoSize,moilyCoverPath,moilyPhotoMessage,MOILY_PHOTO_MAX_BYTES}=await import('../moily-photo.mjs?v=test-1128');
const sync=readFileSync('sync.mjs','utf8'),rules=readFileSync('storage.rules','utf8'),fsRules=readFileSync('firestore.rules','utf8'),fb=JSON.parse(readFileSync('firebase.json','utf8'));
const walk=root=>{const all=[];(function w(x){all.push(x);for(const c of x.children||[])w(c);})(root);return all;};

// ---------- shrinking and naming ----------
await ok(()=>{assert.deepEqual(moilyPhotoSize(4000,3000),{width:1600,height:1200});assert.deepEqual(moilyPhotoSize(3024,4032),{width:1200,height:1600});assert.deepEqual(moilyPhotoSize(800,600),{width:800,height:600});assert.throws(()=>moilyPhotoSize(0,10));});
await ok(()=>{const p=moilyCoverPath('alice','c-1',1796212492657);assert.equal(p,'accounts/alice/clubs/c-1/cover-1796212492657.jpg');assert.ok(/cover-[0-9]{13}[.]jpg$/.test(p));assert.throws(()=>moilyCoverPath('alice','../x'));assert.throws(()=>moilyCoverPath('a/b','c1'));});
await ok(()=>{assert.equal(MOILY_PHOTO_MAX_BYTES,2*1024*1024);assert.ok(moilyPhotoMessage({code:'moily/photo-unreadable'}).includes('JPG'));assert.ok(moilyPhotoMessage({code:'storage/unauthorized'}).includes('사진'));assert.equal(moilyPhotoMessage(new Error('x')),'');});

// ---------- rules and config ----------
await ok(()=>{assert.equal(fb.storage.rules,'storage.rules');assert.equal(fb.emulators.storage.port,9199);assert.ok(fb.hosting.ignore.includes('storage.rules'));});
await ok(()=>{for(const s of ["match /accounts/{uid}/{allPaths=**}","allow read, delete: if request.auth != null && request.auth.uid == uid;","resource == null","file.matches('cover-[0-9]{13}[.]jpg')","request.resource.contentType == 'image/jpeg'","request.resource.size < 2 * 1024 * 1024"])assert.ok(rules.includes(s),s);assert.ok(!/allow (write|update)/.test(rules));});
await ok(()=>{assert.ok(fsRules.includes('"sortOrder","cover","id"'));assert.ok(fsRules.includes('&& validCover(d);'));assert.ok(fsRules.includes('d.cover.path.matches("accounts/" + uid + "/clubs/" + id + "/cover-[0-9]{13}[.]jpg")'));});

// ---------- saving and cleaning up ----------
await ok(()=>{assert.ok(sync.includes("await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js')"));assert.ok(!/^import .*firebase-storage/m.test(sync));});
await ok(()=>{const w=sync.slice(sync.indexOf('export async function withdrawMoilyAccount'));assert.ok(w.indexOf("await deleteMoilyFolder('accounts/'+uid);")>0);assert.ok(w.indexOf("await deleteMoilyFolder('accounts/'+uid);")<w.indexOf('await deleteMoilyRefs(refs'));assert.ok(w.indexOf("deleteMoilyFolder")<w.indexOf('await deleteUser(user)'));});
await ok(()=>{const p=sync.slice(sync.indexOf('export async function purgeMoilyClub'));assert.ok(p.indexOf("await deleteMoilyFolder('accounts/'+uid+'/clubs/'+plan.club.id);")>0);assert.ok(p.indexOf('deleteMoilyFolder')<p.indexOf('batch.delete(plan.club)'));});
await ok(()=>{assert.ok(sync.includes("const cover=coverBlob?{...await uploadMoilyCover(uid,id,coverBlob),...moilyCoverPos({x:coverX,y:coverY})}:null"));assert.ok(sync.includes("finally{if(cover&&!saved)deleteMoilyFile(cover.path);}"));assert.ok(sync.includes("if(touch&&before&&before!==cover?.path)deleteMoilyFile(before);"));});
await ok(()=>assert.ok(readFileSync('moily-my.mjs','utf8').includes("photos:'사진을 지우는 중…'")));

// ---------- screens ----------
const {renderClubs,clubCoverUrl,clubSummary}=await import('../moily-clubs.mjs?v=test-1128');
const templates={hiking:{label:'등산',icon:'mountain',color:'#2F6B4F',activities:['산행']},other:{label:'기타',icon:'shapes',color:'#9A83C7',activities:['정기 모임']}};
const url='https://firebasestorage.googleapis.com/v0/b/moily/o/accounts%2Fu%2Fclubs%2Fc1%2Fcover-1796212492657.jpg?alt=media&token=t';
const club={id:'c1',name:'오르내림',category:'hiking',color:'#2F6B4F',icon:'mountain',status:'active',version:3,cover:{path:'accounts/u/clubs/c1/cover-1796212492657.jpg',url}};
await ok(()=>{assert.equal(clubCoverUrl(club),url);assert.equal(clubCoverUrl({cover:{url:'https://evil.example/a.jpg'}}),'');assert.equal(clubCoverUrl({cover:{url:'javascript:alert(1)'}}),'');assert.equal(clubCoverUrl({}),'');});
await ok(()=>{const all=walk(renderClubs({clubs:[club,{...club,id:'c2',name:'개인',cover:null}],schedules:[]},templates,{},()=>{},async()=>{}));
 const imgs=all.filter(x=>x.className==='clubs-card-photo');assert.equal(imgs.length,1);assert.equal(imgs[0].src,url);assert.equal(imgs[0].alt,'');
 assert.equal(all.filter(x=>String(x.className).includes('clubs-card-cover has-photo')).length,1);});
await ok(()=>{const all=walk(renderClubs({clubs:[club],schedules:[]},templates,{selectedId:'c1'},()=>{},async()=>{}));
 assert.ok(all.some(x=>x.className==='clubs-detail-banner has-photo'));assert.ok(all.some(x=>x.className==='clubs-banner-photo'&&x.src===url));});
// create: the photo field is there and an untouched form sends no photo
await ok(async()=>{let sent=null;const state={creating:true};const all=walk(renderClubs({clubs:[]},templates,state,()=>{},async d=>{sent=d;}));
 const pick=all.find(x=>x.className==='moily-button moily-button--secondary clubs-photo-pick');assert.equal(pick.textContent,'사진 고르기');
 const drop=all.find(x=>String(x.className).includes('clubs-photo-drop'));assert.equal(drop.hidden,true);
 const file=all.find(x=>x.className==='clubs-photo-input');assert.equal(file.type,'file');assert.ok(file.accept.includes('image/'));
 state.draft.name='새 모임';await all.find(x=>x.tagName==='FORM').onsubmit({preventDefault(){}});assert.equal(sent.coverBlob,null);});
// a picked photo waiting to be shrunk blocks saving
await ok(async()=>{let sent=null;const state={creating:true};const all=walk(renderClubs({clubs:[]},templates,state,()=>{},async d=>{sent=d;}));
 state.draft.name='새 모임';state.draft.coverBusy=true;await all.find(x=>x.tagName==='FORM').onsubmit({preventDefault(){}});assert.equal(sent,null);});
// edit: an existing photo can be taken off; the save asks to remove it
await ok(async()=>{let changes=null;const state={selectedId:'c1',edit:{id:'c1',name:'오르내림',description:'',color:'#2F6B4F',icon:'mountain',version:3}};
 const all=walk(renderClubs({clubs:[club],schedules:[],activityTypes:[]},templates,state,()=>{},async()=>{},async(id,c)=>{changes=c;}));
 assert.equal(all.find(x=>String(x.className).includes('clubs-photo-pick')).textContent,'사진 바꾸기');
 const drop=all.find(x=>String(x.className).includes('clubs-photo-drop'));assert.equal(drop.hidden,false);drop.onclick();
 assert.equal(state.edit.coverRemove,true);assert.equal(all.find(x=>String(x.className).includes('clubs-photo-pick')).textContent,'사진 고르기');
 await all.find(x=>x.tagName==='FORM').onsubmit({preventDefault(){}});assert.equal(changes.coverRemove,true);assert.equal(changes.coverBlob,null);});
await ok(()=>{const css=readFileSync('moily-shell.css','utf8');for(const s of ['.moily .clubs-card-photo{display:block;width:100%;height:100%;object-fit:cover}','.moily .clubs-banner-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}','.moily .clubs-detail-banner>:not(.clubs-banner-photo){position:relative;z-index:1}'])assert.ok(css.includes(s),s);});

// ---------- 11-28-1b position and the home cards ----------
const {moilyCoverPos,moilyCoverImg}=await import('../moily-photo.mjs?v=test-1128b');
await ok(()=>{assert.deepEqual(moilyCoverPos(null),{x:50,y:50});assert.deepEqual(moilyCoverPos({x:-5,y:140.6}),{x:0,y:100});assert.deepEqual(moilyCoverPos({x:'30',y:NaN}),{x:50,y:50});assert.equal(moilyCoverImg(url,'a',{x:20,y:70}).style.objectPosition,'20% 70%');});
const placed={...club,cover:{...club.cover,x:20,y:80}};
await ok(()=>{const all=walk(renderClubs({clubs:[placed],schedules:[]},templates,{},()=>{},async()=>{}));assert.equal(all.find(x=>x.className==='clubs-card-photo').style.objectPosition,'20% 80%');});
await ok(()=>{const all=walk(renderClubs({clubs:[placed],schedules:[]},templates,{selectedId:'c1'},()=>{},async()=>{}));assert.equal(all.find(x=>x.className==='clubs-banner-photo').style.objectPosition,'20% 80%');});
await ok(async()=>{const {renderHome}=await import('../moily-home.mjs?v=test-1128b');const host=document.createElement('main');
 host.append(renderHome({clubs:[placed,{...club,id:'c2',name:'개인',cover:null}],schedules:[],activities:[],goals:[],activityTypes:[]},templates,null,{},null));
 const imgs=walk(host).filter(x=>x.className==='home-club-photo');assert.equal(imgs.length,1);assert.equal(imgs[0].src,url);assert.equal(imgs[0].style.objectPosition,'20% 80%');});
// edit: the banner moves the photo with arrow keys and 가운데로, and the save sends the position without a new file
await ok(async()=>{let changes=null;const state={selectedId:'c1',edit:{id:'c1',name:'오르내림',description:'',color:'#2F6B4F',icon:'mountain',version:3}};
 const all=walk(renderClubs({clubs:[placed],schedules:[],activityTypes:[]},templates,state,()=>{},async()=>{},async(id,c)=>{changes=c;}));
 const banner=all.find(x=>String(x.className).startsWith('clubs-create-banner'));assert.equal(banner.tabIndex,0);assert.equal(banner.getAttribute('aria-hidden'),null);assert.ok(banner.getAttribute('aria-label').includes('사진 위치'));
 assert.equal(state.edit.coverX,20);assert.equal(state.edit.coverY,80);
 banner.onkeydown({key:'ArrowLeft',shiftKey:false,preventDefault(){}});banner.onkeydown({key:'ArrowDown',shiftKey:true,preventDefault(){}});
 assert.equal(state.edit.coverX,25);assert.equal(state.edit.coverY,60);assert.equal(banner.getAttribute('aria-valuetext'),'가로 25%, 세로 60%');
 assert.ok(!all.some(x=>String(x.className).includes('clubs-photo-center')));banner.onkeydown({key:'Home',shiftKey:false,preventDefault(){}});assert.equal(state.edit.coverX,50);assert.equal(state.edit.coverY,50);
 banner.onkeydown({key:'ArrowRight',shiftKey:false,preventDefault(){}});
 await all.find(x=>x.tagName==='FORM').onsubmit({preventDefault(){}});assert.equal(changes.coverX,45);assert.equal(changes.coverY,50);assert.equal(changes.coverBlob,undefined);});
await ok(()=>{assert.ok(sync.includes("const moved=!touch&&pos&&old.cover?.path&&(old.cover.x!==pos.x||old.cover.y!==pos.y)?{cover:{path:old.cover.path,url:old.cover.url,...pos}}:{};"));assert.ok(fsRules.includes('d.cover.keys().hasOnly(["path","url","x","y"])'));});

// ---------- 11-28-2 활동기록 사진 ----------
const ph=await import('../moily-photo.mjs?v=test-1128-2');
const rph=i=>({path:'accounts/u/activities/r1/photo-1796212492657-'+i+'.jpg',url:'https://firebasestorage.googleapis.com/v0/b/m/o/p'+i+'?alt=media&token=t'});
await ok(()=>{assert.equal(ph.MOILY_RECORD_PHOTO_MAX,10);assert.equal(ph.moilyRecordPhotoPath('u','r-1',1796212492657,3),'accounts/u/activities/r-1/photo-1796212492657-3.jpg');assert.throws(()=>ph.moilyRecordPhotoPath('u','r1',1,100));assert.throws(()=>ph.moilyRecordPhotoPath('u','a/b'));});
await ok(()=>{assert.deepEqual(ph.moilyRecordPhotos({photos:[rph(0),{path:'x',url:'https://evil.example/a.jpg'},rph(1),null]}).map(p=>p.path),[rph(0).path,rph(1).path]);assert.deepEqual(ph.moilyRecordPhotos({}),[]);assert.equal(ph.moilyRecordPhotos({photos:Array.from({length:12},(_,i)=>rph(i))}).length,10);});
await ok(()=>{assert.equal(ph.moilyPhotoViewer([{url:'https://evil.example/a.jpg'}]),null);assert.ok(ph.moilyPhotoMessage({code:'moily/photo-offline'}).includes('인터넷'));});
const act=await import('../moily-activity.mjs?v=test-1128-2');
const adata={clubs:[{id:'c1',name:'오르내림',category:'hiking',status:'active'}],activityTypes:[{id:'t1',clubId:'c1',name:'산행',sortOrder:1}],
 activities:[{id:'r1',clubId:'c1',activityTypeId:'t1',version:2,customValues:{completedDate:'2026-11-29',title:'마량산'},photos:[rph(0),rph(1),rph(2)]},{id:'r2',clubId:'c1',activityTypeId:'t1',version:1,customValues:{completedDate:'2026-11-20'}}],
 schedules:[],certifications:[],goals:[],challenges:[]};
// new record: an empty photo section with the add tile, one id kept across redraws
await ok(()=>{const state={creating:true,createPreset:{clubId:'c1'}};const nodes=walk(act.renderActivity(adata,state,()=>{},{}));
 assert.ok(nodes.some(x=>x.className==='activity-photo-add'));assert.equal(nodes.find(x=>String(x.className).includes('activity-photos-count')).textContent,'0/10');
 const file=nodes.find(x=>x.className==='activity-photo-input');assert.equal(file.multiple,true);assert.equal(file.name||'',''); /* no name: FormData leaves it out */
 const id=state.newRecordId;assert.ok(id);act.renderActivity(adata,state,()=>{},{});assert.equal(state.newRecordId,id);assert.equal(state.photoDraft.id,id);});
// edit: the record's photos are listed; taking one out keeps the others in order
await ok(()=>{const state={detailId:'r1',editing:true};let nodes=walk(act.renderActivity(adata,state,()=>{},{}));
 assert.equal(nodes.filter(x=>x.className==='activity-photo-thumb').length,3);assert.equal(nodes.find(x=>String(x.className).includes('activity-photos-count')).textContent,'3/10');
 nodes.filter(x=>x.className==='activity-photo-remove')[1].onclick();assert.deepEqual(state.photoDraft.keep.map(p=>p.path),[rph(0).path,rph(2).path]);
 nodes=walk(act.renderActivity(adata,state,()=>{},{}));assert.equal(nodes.filter(x=>x.className==='activity-photo-thumb').length,2);});
// a full record has no add tile
await ok(()=>{const full={...adata,activities:[{...adata.activities[0],photos:Array.from({length:10},(_,i)=>rph(i))}]};const nodes=walk(act.renderActivity(full,{detailId:'r1',editing:true},()=>{},{}));assert.ok(!nodes.some(x=>x.className==='activity-photo-add'));});
// detail: a grid of buttons that open the viewer
await ok(()=>{const nodes=walk(act.renderActivity(adata,{detailId:'r1'},()=>{},{}));const opens=nodes.filter(x=>x.className==='activity-photo-open');assert.equal(opens.length,3);assert.ok(opens[0].getAttribute('aria-label').includes('마량산 사진 1 / 3'));
 assert.equal(walk(act.renderActivity(adata,{detailId:'r2'},()=>{},{})).filter(x=>x.className==='activity-photo-open').length,0);});
// club: 사진 N장 card in the 활동기록 tab and in the 활동 요약
await ok(()=>{const s=clubSummary(adata,'c1','');assert.equal(s.photos,3);});
await ok(()=>{const all=walk(renderClubs({...adata,clubs:[{...adata.clubs[0],version:1}]},templates,{selectedId:'c1',detailTab:'activities'},()=>{},async()=>{}));
 assert.ok(all.some(x=>x.textContent==='사진 3장'));assert.equal(all.filter(x=>x.className==='clubs-photo-open').length,3);});
await ok(()=>{for(const s of ["if(blobs.length&&moilyOffline())throw Object.assign(new Error('Photos need a connection'),{code:'moily/photo-offline'});","finally{if(!saved)photos.forEach(p=>deleteMoilyFile(p.path));}","removed.forEach(p=>deleteMoilyFile(p.path));","if(Array.isArray(a.data().photos)&&a.data().photos.length)await deleteMoilyFolder('accounts/'+uid+'/activities/'+id);","if(club.data().cover)await deleteMoilyFolder("])assert.ok(sync.includes(s),s);
 assert.ok(rules.includes("file.matches('photo-[0-9]{13}-[0-9]{1,2}[.]jpg')"));assert.ok(fsRules.includes('&& validPhotos(d);'));assert.ok(fsRules.includes('"customValues","photos","status"'));});

/* 11-28-3 프로필 사진 */
await ok(async()=>{const p=await import('../moily-photo.mjs?v=test-1128-3');
 assert.equal(p.moilyAvatarPath('u1',1796212492657),'accounts/u1/profile/avatar-1796212492657.jpg');
 assert.throws(()=>p.moilyAvatarPath('../x'));
 assert.deepEqual(p.moilySquareCrop(400,300),{sx:50,sy:0,side:300});assert.deepEqual(p.moilySquareCrop(300,500),{sx:0,sy:100,side:300});assert.deepEqual(p.moilySquareCrop(10,10),{sx:0,sy:0,side:10});
 assert.equal(p.MOILY_AVATAR_SIDE,512);assert.equal(p.MOILY_AVATAR_MAX_BYTES,1024*1024);
 const u='https://firebasestorage.googleapis.com/v0/b/x/o/a';assert.equal(p.moilyAvatarUrl({photo:{path:'x',url:u}}),u);assert.equal(p.moilyAvatarUrl({photo:{url:'https://evil.example/a.jpg'}}),'');assert.equal(p.moilyAvatarUrl({}),'');assert.equal(p.moilyAvatarUrl(null),'');});
await ok(async()=>{const {myAvatar}=await import('../moily-my.mjs?v=test-1128-3');
 const u='https://firebasestorage.googleapis.com/v0/b/x/o/a';const s=myAvatar('뚜기','lg',u);
 assert.ok(s.className.includes('has-photo'));const img=s.querySelector?s.querySelector('img'):s.children.find(x=>x.tagName==='IMG');assert.ok(img);assert.equal(img.src,u);assert.equal(img.alt,'');
 const s2=myAvatar('뚜기','lg');assert.ok(!s2.className.includes('has-photo'));assert.equal(s2.textContent,'뚜');});
await ok(()=>{const my=readFileSync('moily-my.mjs','utf8'),sh=readFileSync('moily-shell.mjs','utf8'),css=readFileSync('moily-shell.css','utf8');
 assert.ok(sync.includes('export async function setMoilyProfilePhoto(uid,blob)'));assert.ok(sync.includes("throw Object.assign(new Error('Photos need a connection'),{code:'moily/photo-offline'})"));
 assert.ok(sync.includes('if(before&&before!==photo?.path)deleteMoilyFile(before);'));assert.ok(sync.includes('blob.size>=1024*1024'));
 assert.ok(my.includes('await api.setPhoto(blobOrNull)'));assert.ok(my.includes("'사진 빼기'"));assert.ok(my.includes('moilyShrinkAvatar(f)'));assert.ok(my.includes("mark.append(myAvatar(nick,'lg',moilyAvatarUrl(p)));"));
 assert.ok(sh.includes('setPhoto:blob=>themeApi.setMoilyProfilePhoto(uid,blob)'));assert.ok(sh.includes("i.className='shell-avatar-img'"));
 assert.ok(css.includes('.my-avatar-img,.shell-avatar-img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%}'));
 assert.ok(rules.includes("file.matches('avatar-[0-9]{13}[.]jpg')"));assert.ok(rules.includes('request.resource.size < 1024 * 1024'));
 assert.ok(fsRules.includes("d.photo.path.matches('accounts/' + uid + '/profile/avatar-[0-9]{13}[.]jpg')"));assert.ok(fsRules.includes("'bio','photo'])"));});

console.log(n+' photo assertions passed');
process.exit(0);
