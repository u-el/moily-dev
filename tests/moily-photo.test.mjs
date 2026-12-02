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
await ok(()=>{assert.ok(sync.includes("const cover=coverBlob?await uploadMoilyCover(uid,id,coverBlob):null"));assert.ok(sync.includes("finally{if(cover&&!saved)deleteMoilyFile(cover.path);}"));assert.ok(sync.includes("if(touch&&before&&before!==cover?.path)deleteMoilyFile(before);"));});
await ok(()=>assert.ok(readFileSync('moily-my.mjs','utf8').includes("photos:'사진을 지우는 중…'")));

// ---------- screens ----------
const {renderClubs,clubCoverUrl}=await import('../moily-clubs.mjs?v=test-1128');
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

console.log(n+' photo assertions passed');
process.exit(0);
