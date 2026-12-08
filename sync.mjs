import {generateOccurrences} from './moily-recurrence.mjs?v=11-8-7b';
import {moilyFirebaseConfig} from './moily-env.mjs?v=11-27-3b';
import {moilyShareIdPattern,moilyShareSnapshot,moilyShareChanged,moilyShareIncludesMemo,moilySharedFields,moilyLegacyShare,moilyShareTokenKind,moilyDecodeLegacyToken} from './moily-share-core.mjs?v=11-10-5';
import {moilyBackupCollections,moilyBackupFile,moilyFromJson} from './moily-data-core.mjs?v=11-19-1';
import {moilyChallengeTemplates,moilyValidChallengeDraft,moilyChallengeLimits} from './moily-challenges.mjs?v=11-19-1';
import {validInterests} from './moily-profile-core.mjs?v=11-26-3';
import {moilyActivityIconNames} from './moily-icons.mjs?v=11-29-6';
import {moilyNoticeDraft,moilyNoticeIdPattern} from './moily-notice-core.mjs?v=11-30-1';
import {moilyCoverPath,moilyCoverPos,moilyRecordPhotoPath,MOILY_RECORD_PHOTO_MAX,moilyAvatarPath} from './moily-photo.mjs?v=11-28-3';
/* 11-25-3 a club icon is a template icon (not picked) or one of the pickable icons */
const validClubIcon=icon=>Object.values(moilyClubTemplates).some(t=>t.icon===icon)||moilyActivityIconNames.includes(icon);
export {moilyShareSnapshot,moilyShareChanged,moilyShareIncludesMemo,moilySharedFields,moilyLegacyToken,moilyShareTokenPattern} from './moily-share-core.mjs?v=11-10-5';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, OAuthProvider, onAuthStateChanged, signInWithPopup, linkWithPopup, reauthenticateWithPopup, deleteUser, reload, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, terminate, clearIndexedDbPersistence, collection, doc, getDoc, getDocFromCache, getDocFromServer, getDocs, getDocsFromServer, query, where, limit, writeBatch, serverTimestamp, Timestamp, onSnapshot, runTransaction, setDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

/* 11-27-3 the Firebase project follows the address: development site → moily-dev-be0d4, otherwise production */
const app = initializeApp(moilyFirebaseConfig());
const auth = getAuth(app);
// 마지막으로 받은 계정 일정을 기기에 저장해 두고 오프라인에서도 보여 줌
const db = initializeFirestore(app, {localCache: persistentLocalCache({tabManager: persistentMultipleTabManager()})});
/* 11-28-1 사진 (Firebase Storage): the SDK loads only when a photo is uploaded or deleted. */
let storageApi=null;
async function moilyStorage(){if(!storageApi){const S=await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js');storageApi={S,storage:S.getStorage(app)};}return storageApi;}
const storageMissing=e=>['storage/object-not-found','storage/bucket-not-found','storage/project-not-found'].includes(e?.code);
async function uploadMoilyCover(uid,clubId,blob){
 if(!(blob instanceof Blob)||blob.type!=='image/jpeg'||!blob.size||blob.size>=2*1024*1024)throw new Error('Invalid photo');
 const {S,storage}=await moilyStorage(),path=moilyCoverPath(uid,clubId),r=S.ref(storage,path);
 await S.uploadBytes(r,blob,{contentType:'image/jpeg',cacheControl:'private, max-age=31536000'});
 return {path,url:await S.getDownloadURL(r)};
}
async function uploadMoilyAvatar(uid,blob){
 if(!(blob instanceof Blob)||blob.type!=='image/jpeg'||!blob.size||blob.size>=1024*1024)throw new Error('Invalid photo');
 const {S,storage}=await moilyStorage(),path=moilyAvatarPath(uid),r=S.ref(storage,path);
 await S.uploadBytes(r,blob,{contentType:'image/jpeg',cacheControl:'private, max-age=31536000'});
 return {path,url:await S.getDownloadURL(r)};
}
async function deleteMoilyFile(path){if(!path)return;try{const {S,storage}=await moilyStorage();await S.deleteObject(S.ref(storage,path));}catch{}}
/* 11-28-2 record photos: new ones go up in order; if one fails, those already up are removed again. */
async function uploadMoilyRecordPhotos(uid,activityId,blobs){
 if(!blobs.length)return [];
 const {S,storage}=await moilyStorage(),now=Date.now(),done=[];
 try{for(const [i,blob] of blobs.entries()){
  if(!(blob instanceof Blob)||blob.type!=='image/jpeg'||!blob.size||blob.size>=2*1024*1024)throw new Error('Invalid photo');
  const path=moilyRecordPhotoPath(uid,activityId,now,i),r=S.ref(storage,path);
  await S.uploadBytes(r,blob,{contentType:'image/jpeg',cacheControl:'private, max-age=31536000'});done.push({path,url:await S.getDownloadURL(r)});
 }}catch(e){done.forEach(p=>deleteMoilyFile(p.path));throw e;}
 return done;
}
const recordPhotoBlobs=draft=>{const b=Array.isArray(draft?.photoBlobs)?draft.photoBlobs:[];if(b.length>MOILY_RECORD_PHOTO_MAX)throw new Error('Too many photos');return b;};
/* Every file under a folder (and its sub-folders). A folder or bucket that does not exist counts as already empty. */
export async function deleteMoilyFolder(prefix){
 const {S,storage}=await moilyStorage();
 const walk=async r=>{const l=await S.listAll(r);await Promise.all(l.items.map(i=>S.deleteObject(i).catch(e=>{if(!storageMissing(e))throw e;})));for(const p of l.prefixes)await walk(p);};
 try{await walk(S.ref(storage,prefix));}catch(e){if(!storageMissing(e))throw e;}
}
const provider = new GoogleAuthProvider();
provider.setCustomParameters({prompt:'select_account'});

function schedules(uid) {
  return collection(db, 'accounts', uid, 'schedules');
}

export function observeAccount(callback) {
  return onAuthStateChanged(auth, callback);
}

export function observeSchedules(uid, onRecords, onError) {
  return onSnapshot(schedules(uid), {includeMetadataChanges:true}, snapshot => {
    onRecords(snapshot.docs.map(item => ({...item.data(),id:item.id})), snapshot.metadata.fromCache);
  }, onError);
}

export function login() {
  return signInWithPopup(auth, provider);
}

// 11-13-4: 같은 브라우저의 다른 moily 탭에도 로그아웃을 알려, 그 탭들이 기기 저장본을 놓아야 지울 수 있음
const sessionChannel=typeof BroadcastChannel==='function'?new BroadcastChannel('moily-session'):null;
if(sessionChannel)sessionChannel.onmessage=async event=>{
  if(event.data!=='logout')return;
  try{await terminate(db);}catch{}
  location.replace(new URL('moily-login.html',location.href).href);
};
/* moily keys this browser keeps for the signed-in person (schedule drafts); the old calendar's own keys are left alone. */
export function moilyDeviceKeys(keys){return keys.filter(k=>typeof k==='string'&&(k.startsWith('moily.scheduleDraft.')||k.startsWith('moily.notified.')));}

/* 11-14-2 회원 탈퇴 (decision: delete at once). Order matters:
   1 sign in again (deleting the sign-in account needs a recent login; the popup must open straight from the tap),
   2 write settings/moilyWithdrawal (the rules then let the owner delete everything under the account),
   3 delete share links, every record and setting, then the marker, 4 drop this device's copy, 5 delete the sign-in account.
   A failure before step 5 can simply be retried: the marker stays, and documents already gone are skipped. */
export const moilyWithdrawCollections=Object.freeze(['bookmarks','challenges','certifications','activities','schedulesV2','goals','customFields','activityTypes','clubs','preferences','schedules','attachments','migration','backups']);
export const moilyWithdrawSettings=Object.freeze(['moilyProfile','moilyConsent','profile','gearSets']);
export async function withdrawMoilyAccount(uid,onProgress=()=>{}){
 const user=auth.currentUser;
 if(!user||user.uid!==uid)throw new Error('Account mismatch');
 const ids=user.providerData.map(p=>p.providerId);
 const provider=ids.includes('google.com')?new GoogleAuthProvider():ids.find(p=>p.startsWith('oidc.'))?new OAuthProvider(ids.find(p=>p.startsWith('oidc.'))):null;
 if(!provider)throw Object.assign(new Error('No sign-in method'),{code:'moily/no-provider'});
 await reauthenticateWithPopup(user,provider);
 if(auth.currentUser?.uid!==uid)throw new Error('Account changed');
 onProgress('start',0,0);
 await setDoc(doc(db,'accounts',uid,'settings','moilyWithdrawal'),{requestedAt:serverTimestamp()});
 /* 11-28-1 photos first: once the login is gone nobody can reach them to delete them */
 onProgress('photos',0,0);
 await deleteMoilyFolder('accounts/'+uid);
 const owners=await getDocsFromServer(query(collection(db,'shareOwnersV2'),where('ownerId','==',uid)));
 await deleteMoilyRefs(owners.docs.flatMap(d=>[doc(db,'sharesV2',d.id),doc(db,'shareOwnersV2',d.id)]));
 const refs=[];
 for(const c of moilyWithdrawCollections){const snap=await getDocsFromServer(collection(db,'accounts',uid,c));refs.push(...snap.docs.map(d=>d.ref));}
 refs.push(...moilyWithdrawSettings.map(id=>doc(db,'accounts',uid,'settings',id)));
 await deleteMoilyRefs(refs,(done,all)=>onProgress('data',done,all));
 await deleteMoilyRefs([doc(db,'accounts',uid,'settings','moilyWithdrawal')]);
 onProgress('device',0,0);
 sessionChannel?.postMessage('logout');
 try{await terminate(db);}catch{}
 for(let attempt=0;attempt<6;attempt++){try{await clearIndexedDbPersistence(db);break;}catch{await new Promise(r=>setTimeout(r,300));}}
 try{const keys=[];for(let i=0;i<localStorage.length;i++)keys.push(localStorage.key(i));for(const k of keys)if(typeof k==='string'&&k.startsWith('moily.'))localStorage.removeItem(k);}catch{}
 onProgress('account',0,0);
 await deleteUser(user);
 return refs.length;
}

export async function logout() {
  sessionChannel?.postMessage('logout');
  await signOut(auth);
  // 같이 쓰는 기기에 계정 일정이 남지 않도록 기기 저장본을 지움
  try{const keys=[];for(let i=0;i<localStorage.length;i++)keys.push(localStorage.key(i));for(const k of moilyDeviceKeys(keys))localStorage.removeItem(k);}catch{}
  try{await terminate(db);}catch{}
  // 다른 탭이 저장본을 놓을 때까지 잠깐 기다리며 다시 시도
  for(let attempt=0;attempt<6;attempt++){
    try{await clearIndexedDbPersistence(db);break;}catch{await new Promise(r=>setTimeout(r,300));}
  }
  location.reload();
}

export function saveSchedule(uid, record) {
  const ref = doc(schedules(uid), record.id);
  return runTransaction(db, async transaction => {
    const current = await transaction.get(ref);
    if (current.data()?.deleted === true) throw new Error('Schedule was deleted');
    transaction.set(ref, record);
  });
}

export function removeSchedule(uid, id) {
  const ref = doc(schedules(uid), id);
  return runTransaction(db, async transaction => {
    const current = await transaction.get(ref);
    if (current.exists() && current.data().deleted !== true) {
      transaction.update(ref, {deleted: true});
    }
  });
}

export async function importSchedules(uid, records) {
  const groupSize = 75;
  for (let index = 0; index < records.length; index += groupSize) {
    const group = records.slice(index,index+groupSize);
    await runTransaction(db, async transaction => {
      const refs = group.map(record => doc(schedules(uid),record.id));
      const existing = await Promise.all(refs.map(ref => transaction.get(ref)));
      for (const [offset,record] of group.entries()) {
        if (!existing[offset].exists()) transaction.set(refs[offset],record);
      }
    });
  }
}

export function addSharedSchedule(uid, record) {
  const ref = doc(schedules(uid), record.id);
  return runTransaction(db, async transaction => {
    const current = await transaction.get(ref);
    if (current.exists() && current.data()?.deleted !== true) return false;
    transaction.set(ref, record);
    return true;
  });
}

function gearSetsDoc(uid) {
  return doc(db, 'accounts', uid, 'settings', 'gearSets');
}

export function observeGearSets(uid, onSets, onError) {
  return onSnapshot(gearSetsDoc(uid), snapshot => {
    const sets = snapshot.data()?.sets;
    onSets(Array.isArray(sets) ? sets : []);
  }, onError);
}

export function saveGearSets(uid, sets) {
  return setDoc(gearSetsDoc(uid), {sets, updatedAt: Date.now()});
}

function profileDoc(uid) {
  return doc(db, 'accounts', uid, 'settings', 'profile');
}

export function observeProfile(uid, onProfile, onError) {
  return onSnapshot(profileDoc(uid), snapshot => onProfile(snapshot.data() || {}), onError);
}

export function saveProfile(uid, nickname) {
  return setDoc(profileDoc(uid), {nickname, updatedAt: Date.now()});
}

// 짧은 공유 링크: 공유 내용을 shares/{id}에 저장하고 주소에는 id만 넣음
const shareAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
function shareId() {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, byte => shareAlphabet[byte % shareAlphabet.length]).join('');
}

export async function createShare(uid, payload) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const id = shareId();
    try {
      await setDoc(doc(db, 'shares', id), {...payload, owner: uid, createdAt: Date.now()});
      return id;
    } catch (error) {
      // 같은 id가 이미 있으면(규칙상 덮어쓰기 불가) 다른 id로 다시 시도
      if (error?.code !== 'permission-denied' || attempt === 2) throw error;
    }
  }
}

export async function getShare(id) {
  const snapshot = await getDoc(doc(db, 'shares', id));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function ensureMoilyProfile(uid) {
  if (!auth.currentUser || auth.currentUser.uid !== uid) throw new Error('Account mismatch');
  const ref = doc(db,'accounts',uid,'settings','moilyProfile');
  return runTransaction(db, async tx => {
    const snapshot = await tx.get(ref);
    if (snapshot.exists()) return snapshot.data();
    const draft = {schemaVersion:2,nickname:'',interests:[],onboardingCompleted:false};
    tx.set(ref,{...draft,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
    return draft;
  });
}

/* 11-27-5 the 이용약관 / 개인정보 처리방침 version people agree to. Keep in step with firestore.rules (validConsent). */
export const MOILY_CONSENT_VERSION='v1';
export const moilyConsentCurrent=c=>c?.termsVersion===MOILY_CONSENT_VERSION&&c?.privacyVersion===MOILY_CONSENT_VERSION&&c?.termsAccepted===true&&c?.privacyAccepted===true;
export async function getMoilyConsent(uid) {
  if(auth.currentUser?.uid!==uid) throw new Error('Account mismatch');
  const snap=await getDoc(doc(db,'accounts',uid,'settings','moilyConsent'));
  return snap.exists()?snap.data():null;
}
export async function saveMoilyConsent(uid, choices) {
  if(auth.currentUser?.uid!==uid || choices.terms!==true || choices.privacy!==true || choices.age!==true || typeof choices.marketing!=='boolean') throw new Error('Invalid consent');
  const ref=doc(db,'accounts',uid,'settings','moilyConsent');
  return runTransaction(db,async tx=>{
    const snap=await tx.get(ref);
    if(snap.exists()&&moilyConsentCurrent(snap.data())) return snap.data();
    // 11-27-5 no document yet, or one for an older version: write the whole agreement again for the current version
    const data={termsVersion:MOILY_CONSENT_VERSION,privacyVersion:MOILY_CONSENT_VERSION,termsAccepted:true,privacyAccepted:true,ageConfirmed:true,marketingAccepted:choices.marketing};
    tx.set(ref,{...data,acceptedAt:serverTimestamp()});
    return data;
  });
}

export async function saveMoilyProfile(uid,nickname,interests,bio) {
  nickname=nickname.trim();bio=String(bio??'').trim().replace(/\s+/g,' ');
  if(auth.currentUser?.uid!==uid || !nickname || nickname.length>20 || bio.length>40 || !validInterests(interests)) throw new Error('Invalid profile');
  const ref=doc(db,'accounts',uid,'settings','moilyProfile');
  return runTransaction(db,async tx=>{
    const snap=await tx.get(ref);
    if(!snap.exists()||snap.data().onboardingCompleted!==false)throw new Error('Invalid draft');
    tx.update(ref,{nickname,interests:[...new Set(interests)],...(bio?{bio}:{}),updatedAt:serverTimestamp()});
    return {...snap.data(),nickname,interests:[...new Set(interests)],...(bio?{bio}:{})};
  });
}

export const moilyClubTemplates={
 hiking:{label:'등산',icon:'mountain',color:'#2F6B4F',activities:['산행','백패킹','먹벙','놀이벙']},
 running:{label:'러닝',icon:'footprints',color:'#E58D65',activities:['러닝','훈련','대회']},
 cycling:{label:'자전거',icon:'bike',color:'#629FC7',activities:['라이딩','훈련','대회']},
 tennis:{label:'테니스',icon:'circle-dot',color:'#91AB56',activities:['연습','경기','레슨']},
 travel:{label:'여행',icon:'travel',color:'#3E8E9E',activities:['여행','맛집','캠핑']},
 other:{label:'기타',icon:'shapes',color:'#9A83C7',activities:['정기 모임','번개 모임']}
};
export async function getMoilyFirstClub(uid){
 if(auth.currentUser?.uid!==uid)throw new Error('Account mismatch');
 const snap=await getDoc(doc(db,'accounts',uid,'clubs','onboarding-first'));
 return snap.exists()?snap.data():null;
}
export async function createMoilyFirstClub(uid,{category,name,description,color}){
 name=name.trim();description=description.trim();
 const template=Object.hasOwn(moilyClubTemplates,category)?moilyClubTemplates[category]:null;
 if(auth.currentUser?.uid!==uid||!template||!name||name.length>60||description.length>300||!/^#[0-9A-Fa-f]{6}$/.test(color))throw new Error('Invalid club');
 const id='onboarding-first',ref=doc(db,'accounts',uid,'clubs',id);
 return runTransaction(db,async tx=>{
 const [existing,profile,consent]=await Promise.all([tx.get(ref),tx.get(doc(db,'accounts',uid,'settings','moilyProfile')),tx.get(doc(db,'accounts',uid,'settings','moilyConsent'))]);
 if(existing.exists())return existing.data();
 if(!profile.data()?.nickname?.trim()||profile.data()?.onboardingCompleted!==false||consent.data()?.termsAccepted!==true||consent.data()?.privacyAccepted!==true)throw new Error('Incomplete onboarding');
 const common={schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null};
 const club={id,name,description,category,color,icon:template.icon,status:'active',isPrimary:true,isFavorite:false,sortOrder:0};
 const refs=template.activities.map((_,i)=>doc(db,'accounts',uid,'activityTypes',id+'-'+i));
 const prior=await Promise.all(refs.map(r=>tx.get(r)));
 if(prior.some(x=>x.exists()))throw new Error('Template conflict');
 tx.set(ref,{...club,...common});
 template.activities.forEach((name,i)=>tx.set(refs[i],{...common,id:refs[i].id,clubId:id,name,color:category==='hiking'?['#2F6B4F','#BCA8E8','#F4D36A','#A5D8F3'][i]:color,icon:template.icon,templateId:category,sortOrder:i,isHidden:false}));
 return club;
 });
}

export async function completeMoilyOnboarding(uid){
 if(auth.currentUser?.uid!==uid)throw new Error('Account mismatch');
 const ref=doc(db,'accounts',uid,'settings','moilyProfile');
 return runTransaction(db,async tx=>{
 const [p,c,club]=await Promise.all([tx.get(ref),tx.get(doc(db,'accounts',uid,'settings','moilyConsent')),tx.get(doc(db,'accounts',uid,'clubs','onboarding-first'))]);
 const profile=p.data(),consent=c.data();
 if(!profile?.nickname?.trim()||!moilyConsentCurrent(consent))throw new Error('Incomplete onboarding');
 if(!profile.onboardingCompleted)tx.update(ref,{onboardingCompleted:true,updatedAt:serverTimestamp()});
 return {nickname:profile.nickname,club:club.exists()?club.data():null};
 });
}

export function loginKakao() {
 const kakao = new OAuthProvider('oidc.kakao');
 return signInWithPopup(auth,kakao);
}

export async function getMoilyLoginMethods(uid) {
 const user=auth.currentUser;
 if(!user||user.uid!==uid)throw new Error('Account mismatch');
 await reload(user);
 if(auth.currentUser!==user)throw new Error('Account changed');
 return user.providerData.map(p=>p.providerId);
}
export async function linkMoilyLogin(uid,kind) {
 const user=auth.currentUser;
 if(!user||user.uid!==uid)throw new Error('Account mismatch');
 if(kind!=='google'&&kind!=='kakao')throw new Error('Invalid provider');
 const p=kind==='google'?new GoogleAuthProvider():new OAuthProvider('oidc.kakao');
 if(kind==='google')p.setCustomParameters({prompt:'select_account'});
 if(user.providerData.some(x=>x.providerId===p.providerId))return;
 const result=await linkWithPopup(user,p);
 if(result.user.uid!==uid||auth.currentUser?.uid!==uid)throw new Error('Account changed');
}

const moilyThemes=['system','light','dark'];
export function observeMoilyTheme(uid,onTheme,onError){
 if(auth.currentUser?.uid!==uid)throw new Error('Account mismatch');
 return onSnapshot(doc(db,'accounts',uid,'preferences','common'),{includeMetadataChanges:true},snap=>{
  if(auth.currentUser?.uid!==uid)return;
  const value=snap.data()?.theme;
  onTheme(moilyThemes.includes(value)?value:'system',snap.metadata);
 },onError);
}
export function saveMoilyTheme(uid,theme){
 if(auth.currentUser?.uid!==uid||!moilyThemes.includes(theme))throw new Error('Invalid theme or account');
 return setDoc(doc(db,'accounts',uid,'preferences','common'),{theme,updatedAt:serverTimestamp()},{merge:true});
}

export const moilyHomeCards=Object.freeze(['hero','clubs','calendar','upcoming','goals']);
export function defaultMoilyLayout(){return {homeLayout:{order:[...moilyHomeCards],hidden:[],cardSize:'standard'},calendarView:'month'};}
export function normalizeMoilyLayout(data){
 const h=data?.homeLayout;
 const order=Array.isArray(h?.order)?[...new Set(h.order.filter(x=>moilyHomeCards.includes(x)))]:[];
 const hidden=Array.isArray(h?.hidden)?[...new Set(h.hidden.filter(x=>moilyHomeCards.includes(x)))]:[];
 return {homeLayout:{order:[...order,...moilyHomeCards.filter(x=>!order.includes(x))],hidden,cardSize:['standard','compact','large'].includes(h?.cardSize)?h.cardSize:'standard'},calendarView:['month','week','list'].includes(data?.calendarView)?data.calendarView:'month'};
}
function moilyLayoutRef(uid,device){
 if(auth.currentUser?.uid!==uid||!['mobile','tablet','desktop'].includes(device))throw new Error('Invalid device or account');
 return doc(db,'accounts',uid,'preferences',device);
}
export function observeMoilyLayout(uid,device,onLayout,onError){
 return onSnapshot(moilyLayoutRef(uid,device),{includeMetadataChanges:true},snap=>{
 if(auth.currentUser?.uid===uid)onLayout(normalizeMoilyLayout(snap.data()),snap.metadata);
 },onError);
}
export function saveMoilyLayout(uid,device,layout){
 return setDoc(moilyLayoutRef(uid,device),{...normalizeMoilyLayout(layout),updatedAt:serverTimestamp()},{merge:true});
}

export function observeMoilyHome(uid,onData,onError){
 if(auth.currentUser?.uid!==uid)throw new Error('Account mismatch');
 const state={clubs:null,schedules:null};const stops=[];
 // 11-11: per-listener metadata → sync status (pending local writes, cache-only data, last time everything was server-confirmed).
 const pending=new Set(),cached=new Set();let syncedAt=null;
 let active=true;
 const watch=(key,path,isCollection)=>onSnapshot(isCollection?collection(db,'accounts',uid,...path):doc(db,'accounts',uid,...path),{includeMetadataChanges:true},snap=>{
 if(!active||auth.currentUser?.uid!==uid)return;
 state[key]=isCollection?snap.docs.map(d=>({...d.data(),id:d.id})):snap.data()||{};
 snap.metadata.hasPendingWrites?pending.add(key):pending.delete(key);snap.metadata.fromCache?cached.add(key):cached.delete(key);
 if(!pending.size&&!cached.size)syncedAt=Date.now();
 onData({...state,sync:{pending:pending.size>0,fromCache:cached.size>0,syncedAt}});
 },error=>{if(active&&auth.currentUser?.uid===uid)onError(key,error);});
 try{for(const [key,path,isCollection] of [['clubs',['clubs'],true],['schedules',['schedulesV2'],true],['profile',['settings','moilyProfile'],false],['activityTypes',['activityTypes'],true],['goals',['goals'],true],['activities',['activities'],true],['certifications',['certifications'],true],['challenges',['challenges'],true],['preferences',['preferences','common'],false],['bookmarks',['bookmarks'],true]])stops.push(watch(key,path,isCollection));}
 catch(error){active=false;stops.forEach(stop=>stop());throw error;}
 return ()=>{active=false;stops.forEach(stop=>stop());};
}

function customClubKind(k){return typeof k==='string'&&k.trim()===k&&k.length>=1&&k.length<=20&&!Object.hasOwn(moilyClubTemplates,k)&&k!=='__custom';}
export async function createMoilyClub(uid,{id,category,name,description,color,icon,activities,coverBlob=null,coverX,coverY}){
 name=name.trim();description=description.trim();
 /* 11-25-8 a typed kind (1~20 chars) is kept as the category and uses the 기타 template */
 const template=Object.hasOwn(moilyClubTemplates,category)?moilyClubTemplates[category]:customClubKind(category)?moilyClubTemplates.other:null;
 if(auth.currentUser?.uid!==uid||!template||!name||name.length>60||description.length>300||!/^#[0-9a-f]{6}$/i.test(color)||!validClubIcon(icon)||!Array.isArray(activities)||activities.length<1||activities.length>20||activities.some(a=>typeof a!=='string'||!a.trim()||a.length>40)||new Set(activities).size!==activities.length||!/^[a-f0-9-]{36}$/.test(id))throw new Error('Invalid club');
 const ref=doc(db,'accounts',uid,'clubs',id),refs=activities.map((_,i)=>doc(db,'accounts',uid,'activityTypes',id+'-'+i));
 /* 11-28-1 대표 사진: uploaded first, then saved with the club; removed again if the club is not saved */
 const cover=coverBlob?{...await uploadMoilyCover(uid,id,coverBlob),...moilyCoverPos({x:coverX,y:coverY})}:null;let saved=false;
 try{return await runTransaction(db,async tx=>{saved=false;
 const [existing,profile,...prior]=await Promise.all([tx.get(ref),tx.get(doc(db,'accounts',uid,'settings','moilyProfile')),...refs.map(r=>tx.get(r))]);
 if(auth.currentUser?.uid!==uid||profile.data()?.onboardingCompleted!==true)throw new Error('Account changed');
 if(existing.exists())return existing.data();
 if(prior.some(x=>x.exists()))throw new Error('Template conflict');
 const common={schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null};
 const club={id,name,description,category,color,icon,status:'active',isPrimary:false,isFavorite:false,sortOrder:Date.now(),...(cover?{cover}:{})};
 tx.set(ref,{...club,...common});saved=true;
 activities.forEach((name,i)=>tx.set(refs[i],{...common,id:refs[i].id,clubId:id,name,color:category==='hiking'&&template.activities.includes(name)?['#2F6B4F','#BCA8E8','#F4D36A','#A5D8F3'][template.activities.indexOf(name)]:color,icon:template.icon,templateId:category,sortOrder:i,isHidden:false}));
 return club;
 });}catch(e){saved=false;throw e;}finally{if(cover&&!saved)deleteMoilyFile(cover.path);}
}

export async function updateMoilyClub(uid,id,changes){
 if(auth.currentUser?.uid!==uid||!/^[a-zA-Z0-9_-]+$/.test(id))throw new Error('Invalid account or club');
 const name=changes.name.trim(),description=changes.description.trim(),{color,icon}=changes;
 if(!name||name.length>60||description.length>300||!/^#[0-9a-f]{6}$/i.test(color)||!validClubIcon(icon))throw new Error('Invalid club');
 /* 11-25-8 활동 유형 can change: a template key or a typed kind */
 const category=changes.category;if(category!==undefined&&!Object.hasOwn(moilyClubTemplates,category)&&!customClubKind(category))throw new Error('Invalid club');
 const ref=doc(db,'accounts',uid,'clubs',id);
 /* 11-28-1 대표 사진: coverBlob = a new photo, coverRemove = take it off. The old file is deleted once the club points elsewhere. */
 /* 11-28-1b coverX/coverY = the part of the photo kept in view; moving it alone keeps the same file */
 const pos=Number.isFinite(changes.coverX)&&Number.isFinite(changes.coverY)?moilyCoverPos({x:changes.coverX,y:changes.coverY}):null;
 const cover=changes.coverBlob?{...await uploadMoilyCover(uid,id,changes.coverBlob),...(pos||{x:50,y:50})}:null,touch=!!cover||changes.coverRemove===true;let before=null,saved=false;
 try{await runTransaction(db,async tx=>{
 const snap=await tx.get(ref),old=snap.data();saved=false;
 if(auth.currentUser?.uid!==uid||!old||old.deletedAt||old.status!=='active'||old.version!==changes.version)throw new Error('Club changed');
 before=old.cover?.path||null;
 const moved=!touch&&pos&&old.cover?.path&&(old.cover.x!==pos.x||old.cover.y!==pos.y)?{cover:{path:old.cover.path,url:old.cover.url,...pos}}:{};
 tx.update(ref,{name,description,color,icon,...(category===undefined?{}:{category}),...(touch?{cover:cover||null}:moved),version:old.version+1,updatedAt:serverTimestamp()});saved=true;
 });}catch(e){saved=false;throw e;}finally{if(cover&&!saved)deleteMoilyFile(cover.path);}
 if(touch&&before&&before!==cover?.path)deleteMoilyFile(before);
}

/* 11-25-3d 세부 활동 유형 삭제 (모임 정보 수정): a soft delete (deletedAt), refused with 'Activity type in use' while a schedule
   that is not in the trash still uses the type. Records keep their type id, and lookups by id still find the name. */
export async function deleteMoilyActivityType(uid,clubId,draft){
 const id=draft?.id;
 if(auth.currentUser?.uid!==uid||!/^[-\w]+$/.test(clubId)||!/^[-\w]+$/.test(id||'')||!Number.isInteger(draft.version))throw new Error('Invalid activity type');
 const used=await getDocs(query(collection(db,'accounts',uid,'schedulesV2'),where('activityTypeId','==',id),where('deletedAt','==',null),limit(1)));
 if(!used.empty)throw new Error('Activity type in use');
 const clubRef=doc(db,'accounts',uid,'clubs',clubId),ref=doc(db,'accounts',uid,'activityTypes',id);
 return runTransaction(db,async tx=>{
 const [clubSnap,snap]=await Promise.all([tx.get(clubRef),tx.get(ref)]),club=clubSnap.data(),old=snap.data();
 if(auth.currentUser?.uid!==uid||!club||club.deletedAt||club.status!=='active')throw new Error('Invalid club');
 if(!old||old.clubId!==clubId||old.deletedAt||old.version!==draft.version)throw new Error('Activity changed');
 tx.update(ref,{deletedAt:serverTimestamp(),version:old.version+1,updatedAt:serverTimestamp()});
 });
}
export async function saveMoilyActivityType(uid,clubId,draft){
 if(draft?.deleted===true)return deleteMoilyActivityType(uid,clubId,draft);
 const name=String(draft.name||'').trim(),id=draft.id;
 if(auth.currentUser?.uid!==uid||!name||name.length>40||!/^[-\w]+$/.test(clubId)||!/^[-\w]+$/.test(id)||typeof draft.isHidden!=='boolean')throw new Error('Invalid activity type');
 const clubRef=doc(db,'accounts',uid,'clubs',clubId),ref=doc(db,'accounts',uid,'activityTypes',id);
 return runTransaction(db,async tx=>{
 const [clubSnap,snap]=await Promise.all([tx.get(clubRef),tx.get(ref)]),club=clubSnap.data(),old=snap.data();
 if(auth.currentUser?.uid!==uid||!club||club.deletedAt||club.status!=='active')throw new Error('Invalid club');
 if(old){if(old.clubId!==clubId||old.deletedAt||old.version!==draft.version)throw new Error('Activity changed');
  /* 11-25-4 a type's own icon and color: a pickable icon or the one it already has, and a #rrggbb color */
  const icon=draft.icon===undefined||draft.icon===old.icon?old.icon:draft.icon,color=draft.color===undefined?old.color:draft.color;
  if(icon!==old.icon&&!moilyActivityIconNames.includes(icon))throw new Error('Invalid activity type');
  if(color!==old.color&&!/^#[0-9a-f]{6}$/i.test(String(color)))throw new Error('Invalid activity type');
  tx.update(ref,{name,isHidden:draft.isHidden,icon:icon??null,color:color??null,version:old.version+1,updatedAt:serverTimestamp()});}
 else{if(draft.version!=null)throw new Error('Activity missing');tx.set(ref,{id,clubId,name,color:club.color,icon:(moilyClubTemplates[club.category]||moilyClubTemplates.other).icon,templateId:club.category,sortOrder:Date.now(),isHidden:false,schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null});}
 });
}

export async function setMoilyClubPreference(uid,id,kind,expectedVersion,primaryIds=[]){
 if(auth.currentUser?.uid!==uid||!/^[-\w]+$/.test(id)||!['primary','favorite'].includes(kind))throw new Error('Invalid preference');
 const ids=[...new Set([id,...(kind==='primary'?primaryIds:[])])];
 if(ids.some(x=>!/^[-\w]+$/.test(x)))throw new Error('Invalid club');
 const refs=ids.map(x=>doc(db,'accounts',uid,'clubs',x));
 return runTransaction(db,async tx=>{
 const snaps=await Promise.all(refs.map(r=>tx.get(r))),target=snaps[0].data();
 if(auth.currentUser?.uid!==uid||!target||target.deletedAt||target.status!=='active'||target.version!==expectedVersion)throw new Error('Club changed');
 snaps.forEach((snap,i)=>{const old=snap.data();if(!old||old.deletedAt||old.status!=='active')return;
 const patch=kind==='favorite'?{isFavorite:!old.isFavorite}:{isPrimary:i===0};
 if(Object.keys(patch).some(k=>old[k]!==patch[k]))tx.update(refs[i],{...patch,version:old.version+1,updatedAt:serverTimestamp()});
 });
 });
}

export async function setMoilyClubArchived(uid,id,archived,version){
 if(auth.currentUser?.uid!==uid||!/^[-\w]+$/.test(id)||typeof archived!=='boolean')throw new Error('Invalid club');
 const ref=doc(db,'accounts',uid,'clubs',id);
 return runTransaction(db,async tx=>{
 const old=(await tx.get(ref)).data();
 if(auth.currentUser?.uid!==uid||!old||old.deletedAt||old.version!==version||old.status!==(archived?'active':'archived'))throw new Error('Club changed');
 tx.update(ref,{status:archived?'archived':'active',isPrimary:false,version:old.version+1,updatedAt:serverTimestamp()});
 });
}

export async function setMoilyClubTrashed(uid,id,trash,version,confirmation){
 if(auth.currentUser?.uid!==uid||!/^[-\w]+$/.test(id)||typeof trash!=='boolean')throw new Error('Invalid club');
 const ref=doc(db,'accounts',uid,'clubs',id);
 return runTransaction(db,async tx=>{
 const old=(await tx.get(ref)).data();
 if(auth.currentUser?.uid!==uid||!old||old.deletedAt||old.version!==version||!(trash?['active','archived'].includes(old.status):old.status==='trashed')||(trash&&confirmation!==old.name))throw new Error('Club changed');
 tx.update(ref,{status:trash?'trashed':'archived',isPrimary:false,version:old.version+1,updatedAt:serverTimestamp()});
 });
}

export async function createMoilySchedule(uid,draft){return writeMoilySchedule(uid,draft,null);}
export async function updateMoilySchedule(uid,draft,expectedVersion){if(!Number.isSafeInteger(expectedVersion)||expectedVersion<1)throw new Error('Invalid version');return writeMoilySchedule(uid,draft,expectedVersion);}
/* Scoped recurrence edit: 'one' may change dates and status; 'future'/'all' apply shared fields and keep each occurrence's dates and status. */
export async function updateMoilyRecurrence(uid,draft,selected,scope,versions){if(scope==='one')return updateMoilySchedule(uid,draft,selected.version);if(!['future','all'].includes(scope)||!selected?.recurrence||!Number.isSafeInteger(selected.version)||selected.version<1)throw new Error('Invalid operation');return writeMoilySchedule(uid,draft,selected.version,{scope,versions:versions||{}});}
function recurrenceIds(r,fromIndex){const rows=generateOccurrences({startDate:r.anchorStart,endDate:r.anchorEnd,...r},r.generatedCount).occurrences;if(rows.length!==r.generatedCount)throw Error('Invalid group');return rows.map((row,i)=>({id:i===0?r.groupId:r.groupId+'_'+row.startDate,index:i+1})).filter(x=>x.index>=fromIndex).map(x=>x.id);}
async function writeMoilySchedule(uid,draft,expectedVersion,group=null){
 const {id,clubId,activityTypeId,startDate,endDate,status}=draft;
 const title=String(draft.title||'').trim(),location=String(draft.location||'').trim(),memo=String(draft.memo||'').trim();
 const validDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 const validTime=x=>!x||/^([01]\d|2[0-3]):[0-5]\d$/.test(x);
 if(auth.currentUser?.uid!==uid||![id,clubId,activityTypeId].every(x=>typeof x==='string'&&/^[-\w]+$/.test(x))||!title||title.length>200||!validDate(startDate)||!validDate(endDate)||endDate<startDate||!validTime(draft.startTime)||!validTime(draft.endTime)||(!draft.startTime&&draft.endTime)||(startDate===endDate&&draft.startTime&&draft.endTime&&draft.endTime<draft.startTime)||!['planned','undecided','interested',...(expectedVersion!==null?['completed']:[])].includes(status)||location.length>300||memo.length>3000)throw new Error('Invalid schedule');
 const repeating=expectedVersion===null&&draft.repeatFrequency&&draft.repeatFrequency!=='none';
 const rule=repeating?{frequency:draft.repeatFrequency,interval:Number(draft.repeatInterval),days:draft.repeatFrequency==='weekly'?[...new Set(String(draft.repeatDays||'').split(',').filter(Boolean).map(Number))].sort((a,b)=>a-b):[],ending:draft.repeatEnding,until:draft.repeatEnding==='date'?draft.repeatUntil:null,count:draft.repeatEnding==='count'?Number(draft.repeatCount):null}:null;
 const generated=rule?generateOccurrences({startDate,endDate,...rule},rule.ending==='never'?100:400):null;
 if(generated&&(!generated.occurrences.length||(rule.ending!=='never'&&generated.hasMore)))throw Error('반복 일정은 한 번에 최대 400개까지 저장할 수 있어요.');
 const ref=doc(db,'accounts',uid,'schedulesV2',id);
 const startAt=draft.startTime?new Date(startDate+'T'+draft.startTime):null,endAt=draft.endTime?new Date(endDate+'T'+draft.endTime):null;
 const extra={};for(const k of ['meetingPlace','organizer','lodging','lodgingType','certificationType','certificationTarget','goalId','distance','duration','route','court']){extra[k]=String(draft[k]||'').trim();if(extra[k].length>300)throw new Error('Invalid detail');}if(!validTime(draft.meetingTime))throw new Error('Invalid meeting time');extra.meetingTime=draft.meetingTime||'';const participants=String(draft.participants||'').trim(),transport=String(draft.transport||'').trim(),gear=String(draft.gear||'').trim(),budget=draft.budget==null||draft.budget===''?null:Number(draft.budget);if(participants.length>1000||transport.length>100||gear.length>3000||(budget!==null&&(!Number.isSafeInteger(budget)||budget<0||budget>1000000000)))throw new Error('Invalid detail');
 const record={id,clubId,activityTypeId,title,status,startDate,endDate,startAt,endAt,location,memo,participants,transport,gear,budget,customValues:{...extra,startTime:draft.startTime||'',endTime:draft.endTime||''},schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null};
 if(expectedVersion===null&&draft.sourceId!=null){if(typeof draft.sourceId!=='string'||!(moilyShareIdPattern.test(draft.sourceId)||/^legacy:[a-f0-9-]{36}$/.test(draft.sourceId)))throw new Error('Invalid source');record.sourceId=draft.sourceId;}
 if(draft.sourceVersion!=null){if(!Number.isSafeInteger(draft.sourceVersion)||draft.sourceVersion<1)throw new Error('Invalid source version');record.customValues.sourceVersion=draft.sourceVersion;}
 /* 11-13-3: a new schedule made offline is checked against this device's copy and queued; Firestore sends it on reconnect.
    (Edits, completions and imports keep the server-checked transaction and stay online-only.) */
 if(expectedVersion===null&&record.sourceId==null&&moilyOffline()){
  const [c,t]=await Promise.all([cached(doc(db,'accounts',uid,'clubs',clubId)),cached(doc(db,'accounts',uid,'activityTypes',activityTypeId))]);
  if(auth.currentUser?.uid!==uid||c?.status!=='active'||c?.deletedAt||!t||t.clubId!==clubId||t.isHidden||t.deletedAt)throw new Error('Invalid club or activity');
  if(extra.goalId){const goal=await cached(doc(db,'accounts',uid,'goals',extra.goalId));if(!goal||goal.deletedAt||(goal.clubId&&goal.clubId!==clubId))throw new Error('Invalid goal');}
  const batch=writeBatch(db);
  if(!rule)batch.set(ref,record);
  else{const rows=generated.occurrences;for(const [i,row] of rows.entries()){const r=i===0?ref:doc(db,'accounts',uid,'schedulesV2',id+'_'+row.startDate);batch.set(r,{...record,...row,id:r.id,startAt:draft.startTime?new Date(row.startDate+'T'+draft.startTime):null,endAt:draft.endTime?new Date(row.endDate+'T'+draft.endTime):null,recurrence:{...rule,groupId:id,anchorStart:startDate,anchorEnd:endDate,index:i+1,generatedCount:rows.length,generatedThrough:rows[rows.length-1].startDate}});}}
  queueOffline(batch,'schedule',title);return;
 }
 return runTransaction(db,async tx=>{
 const [existing,c,t]=await Promise.all([tx.get(ref),tx.get(doc(db,'accounts',uid,'clubs',clubId)),tx.get(doc(db,'accounts',uid,'activityTypes',activityTypeId))]);
 if(auth.currentUser?.uid!==uid||c.data()?.status!=='active'||c.data()?.deletedAt||!t.exists()||t.data().clubId!==clubId||t.data().isHidden||t.data().deletedAt)throw new Error('Invalid club or activity');
 if(extra.goalId){const goal=(await tx.get(doc(db,'accounts',uid,'goals',extra.goalId))).data();if(!goal||goal.deletedAt||(goal.clubId&&goal.clubId!==clubId))throw new Error('Invalid goal');}
 if(expectedVersion===null){
 if(existing.exists())throw new Error('Schedule already exists');
 if(!rule){tx.set(ref,record);return;}
 const rows=generated.occurrences;
 const refs=rows.map((row,i)=>i===0?ref:doc(db,'accounts',uid,'schedulesV2',id+'_'+row.startDate));
 const others=await Promise.all(refs.slice(1).map(x=>tx.get(x)));
 if(others.some(x=>x.exists()))throw Error('Schedule already exists');
 for(const [i,row] of rows.entries()){const occurrenceId=refs[i].id;tx.set(refs[i],{...record,...row,id:occurrenceId,startAt:draft.startTime?new Date(row.startDate+'T'+draft.startTime):null,endAt:draft.endTime?new Date(row.endDate+'T'+draft.endTime):null,recurrence:{...rule,groupId:id,anchorStart:startDate,anchorEnd:endDate,index:i+1,generatedCount:rows.length,generatedThrough:rows[rows.length-1].startDate}});}
 return;
 }
 const old=existing.data();if(!old||old.deletedAt||old.status==='cancelled'||old.version!==expectedVersion)throw new Error('Schedule changed');
 if(status==='completed'&&old.status!=='completed')throw new Error('Invalid completion');
 if(group){
  const r=old.recurrence;if(!r||startDate!==old.startDate||endDate!==old.endDate||status!==old.status)throw new Error('Group edit keeps dates and status');
  const rows=await Promise.all(recurrenceIds(r,group.scope==='all'?1:r.index).map(async x=>({id:x,data:(await tx.get(doc(db,'accounts',uid,'schedulesV2',x))).data()})));
  const live=rows.filter(x=>x.data);
  if(auth.currentUser?.uid!==uid||!live.some(x=>x.id===old.id)||live.some(({id,data})=>data.recurrence?.groupId!==r.groupId||(id!==old.id&&data.version!==group.versions[id])))throw new Error('Schedule changed');
  const {createdAt,deletedAt,schemaVersion,id:recordId,version,status:_status,startDate:_start,endDate:_end,startAt:_startAt,endAt:_endAt,...shared}=record;
  const targets=live.filter(({data})=>!data.deletedAt&&data.status!=='cancelled');
  for(const {id,data} of targets)tx.update(doc(db,'accounts',uid,'schedulesV2',id),{...shared,startAt:draft.startTime?new Date(data.startDate+'T'+draft.startTime):null,endAt:draft.endTime?new Date(data.endDate+'T'+draft.endTime):null,customValues:{...(data.customValues||{}),...shared.customValues},version:data.version+1});
  return targets.map(({id,data})=>({id,version:data.version}));
 }
 const {createdAt,deletedAt,schemaVersion,id:recordId,version,...changes}=record;
 tx.update(ref,{...changes,customValues:{...(old.customValues||{}),...changes.customValues},version:old.version+1});

 });
}

export async function trashMoilySchedule(uid,id,expectedVersion){
 if(auth.currentUser?.uid!==uid||typeof id!=='string'||!/^[-\w]+$/.test(id)||!Number.isSafeInteger(expectedVersion)||expectedVersion<1)throw new Error('Invalid schedule');
 const ref=doc(db,'accounts',uid,'schedulesV2',id);
 return runTransaction(db,async tx=>{
  const old=(await tx.get(ref)).data();
  if(auth.currentUser?.uid!==uid||!old||old.deletedAt||old.version!==expectedVersion)throw new Error('Schedule changed');
  tx.update(ref,{deletedAt:serverTimestamp(),updatedAt:serverTimestamp(),version:old.version+1});
 });
}

export async function restoreMoilySchedule(uid,id,expectedVersion){
 if(auth.currentUser?.uid!==uid||typeof id!=='string'||!/^[-\w]+$/.test(id)||!Number.isSafeInteger(expectedVersion)||expectedVersion<1)throw new Error('Invalid schedule');
 const ref=doc(db,'accounts',uid,'schedulesV2',id);
 return runTransaction(db,async tx=>{
  const old=(await tx.get(ref)).data();
  if(auth.currentUser?.uid!==uid||!old?.deletedAt||old.version!==expectedVersion)throw new Error('Schedule changed');
  const club=(await tx.get(doc(db,'accounts',uid,'clubs',old.clubId))).data();
  if(!club||club.deletedAt||club.status!=='active')throw new Error('Restore club first');
  tx.update(ref,{deletedAt:null,updatedAt:serverTimestamp(),version:old.version+1});
 });
}

/* Activity records (11-9). completedDate keeps the user's local calendar date; completedAt is noon local time for ordering. */
function moilyActivityRecord(uid,draft,scheduleId){
 const {id,clubId,activityTypeId,completedDate}=draft;
 const validDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 const num=(v,max,int)=>{if(v==null||v==='')return null;const n=Number(v);if(!Number.isFinite(n)||n<0||n>max||(int&&!Number.isSafeInteger(n)))throw new Error('Invalid activity');return int?n:Math.round(n*100)/100;};
 const review=String(draft.review||'').trim(),title=String(draft.title||'').trim().slice(0,60);/* 11-23-2 optional 활동 제목 lives in customValues (rules keep that map free) */
 if(auth.currentUser?.uid!==uid||![id,clubId,activityTypeId].every(x=>typeof x==='string'&&/^[-\w]+$/.test(x))||!validDate(completedDate)||review.length>3000)throw new Error('Invalid activity');
 return {id,clubId,activityTypeId,completedAt:new Date(completedDate+'T12:00:00'),scheduleId,actualDistance:num(draft.actualDistance,100000,false),actualDuration:num(draft.actualDuration,10000,true),actualCost:num(draft.actualCost,1000000000,true),review,attachmentIds:[],customValues:title?{completedDate,title}:{completedDate},status:'completed',schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null};
}
function validActivityTarget(c,t,clubId){return c.data()?.status==='active'&&!c.data()?.deletedAt&&t.exists()&&t.data().clubId===clubId&&!t.data().isHidden&&!t.data().deletedAt;}
/* 11-13-3 offline creates: the browser's own flag says we are offline; the local copy stands in for the server check,
   and the write is committed without waiting (Firestore keeps it and sends it when the connection returns). If the
   server later refuses it (e.g. the club was archived on another device meanwhile), the app is told by an event. */
export function moilyOffline(){return typeof navigator!=='undefined'&&navigator.onLine===false;}
async function cached(ref){try{const s=await getDocFromCache(ref);return s.exists()?s.data():null;}catch{return null;}}
function queueOffline(batch,kind,title){
 batch.commit().catch(()=>{try{dispatchEvent(new CustomEvent('moily-offline-write-failed',{detail:{kind,title}}));}catch{}});
}
/* 11-14-4 bookmarks (account, every device). Offline the write is queued and sent on reconnect, like the offline creates. */
export async function setMoilyBookmark(uid,kind,targetId,on){
 if(auth.currentUser?.uid!==uid||!['schedule','activity'].includes(kind)||typeof targetId!=='string'||!/^[-\w]{1,200}$/.test(targetId))throw new Error('Invalid bookmark');
 const batch=writeBatch(db),ref=doc(db,'accounts',uid,'bookmarks',kind+'_'+targetId);
 if(on)batch.set(ref,{kind,targetId,createdAt:serverTimestamp()});else batch.delete(ref);
 if(moilyOffline()){queueOffline(batch,'bookmark','');return;}
 return batch.commit();
}
export async function createMoilyActivity(uid,draft){
 const blobs=recordPhotoBlobs(draft);
 /* 11-28-2 a record can still be saved offline, but its photos need the connection */
 if(blobs.length&&moilyOffline())throw Object.assign(new Error('Photos need a connection'),{code:'moily/photo-offline'});
 const record=moilyActivityRecord(uid,draft,null);
 const ref=doc(db,'accounts',uid,'activities',record.id);
 if(moilyOffline()){
  const [c,t]=await Promise.all([cached(doc(db,'accounts',uid,'clubs',record.clubId)),cached(doc(db,'accounts',uid,'activityTypes',record.activityTypeId))]);
  if(auth.currentUser?.uid!==uid||c?.status!=='active'||c?.deletedAt||!t||t.clubId!==record.clubId||t.isHidden||t.deletedAt)throw new Error('Invalid club or activity');
  const batch=writeBatch(db);batch.set(ref,record);queueOffline(batch,'activity','');return;
 }
 const photos=await uploadMoilyRecordPhotos(uid,record.id,blobs);if(photos.length)record.photos=photos;
 let saved=false;
 try{return await runTransaction(db,async tx=>{saved=false;
  const [existing,c,t]=await Promise.all([tx.get(ref),tx.get(doc(db,'accounts',uid,'clubs',record.clubId)),tx.get(doc(db,'accounts',uid,'activityTypes',record.activityTypeId))]);
  if(auth.currentUser?.uid!==uid||existing.exists()||!validActivityTarget(c,t,record.clubId))throw new Error('Invalid club or activity');
  tx.set(ref,record);saved=true;
 });}catch(e){saved=false;throw e;}finally{if(!saved)photos.forEach(p=>deleteMoilyFile(p.path));}
}
/* Certification ids are deterministic per catalog and target, so certifying the same peak twice keeps one record. */
export function moilyCertificationId(catalogId,targetId){return (catalogId+'__'+targetId).replace(/[\/\s]+/g,'_').slice(0,300);}
/* 11-9-2: complete a schedule. One transaction creates the linked activity, marks the schedule completed and adds new certifications. */
export async function completeMoilySchedule(uid,scheduleId,expectedVersion,draft,certifications=[]){
 if(typeof scheduleId!=='string'||!/^[-\w]+$/.test(scheduleId)||!Number.isSafeInteger(expectedVersion)||expectedVersion<1||!Array.isArray(certifications)||certifications.length>50)throw new Error('Invalid schedule');
 const certs=certifications.map(x=>({catalogId:String(x.catalogId||'').trim(),targetId:String(x.targetId||'').trim()}));
 if(certs.some(x=>!x.catalogId||!x.targetId||x.catalogId.length>200||x.targetId.length>200))throw new Error('Invalid certification');
 const record=moilyActivityRecord(uid,draft,scheduleId);
 const scheduleRef=doc(db,'accounts',uid,'schedulesV2',scheduleId),activityRef=doc(db,'accounts',uid,'activities',record.id);
 const certRefs=[...new Map(certs.map(x=>[moilyCertificationId(x.catalogId,x.targetId),x])).entries()].map(([id,x])=>({...x,id,ref:doc(db,'accounts',uid,'certifications',id)}));
 return runTransaction(db,async tx=>{
  const [schedule,existing,c,t]=await Promise.all([tx.get(scheduleRef),tx.get(activityRef),tx.get(doc(db,'accounts',uid,'clubs',record.clubId)),tx.get(doc(db,'accounts',uid,'activityTypes',record.activityTypeId))]);
  const old=schedule.data();
  if(auth.currentUser?.uid!==uid||!old||old.deletedAt||old.version!==expectedVersion||['completed','cancelled'].includes(old.status)||old.clubId!==record.clubId||existing.exists()||!validActivityTarget(c,t,record.clubId))throw new Error('Schedule changed');
  const certDocs=await Promise.all(certRefs.map(x=>tx.get(x.ref)));
  tx.set(activityRef,record);
  tx.update(scheduleRef,{status:'completed',updatedAt:serverTimestamp(),version:old.version+1});
  const added=[];
  for(const [i,x] of certRefs.entries()){
   const prev=certDocs[i].data();
   if(prev&&prev.status==='revoked'&&!prev.deletedAt){tx.update(x.ref,{status:'valid',activityId:record.id,certifiedAt:record.completedAt,clubId:record.clubId,updatedAt:serverTimestamp(),version:prev.version+1});added.push(x.id);continue;}
   if(prev)continue;
   tx.set(x.ref,{id:x.id,catalogId:x.catalogId,targetId:x.targetId,status:'valid',activityId:record.id,certifiedAt:record.completedAt,clubId:record.clubId,schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null});
   added.push(x.id);
  }
  return {activityId:record.id,certifications:added};
 });
}

/* 11-9-3 activity lifecycle. Trash revokes certifications this activity created and returns a linked completed schedule to planned; restore reverses both where nothing else has changed them. */
function activityIdOk(id){return typeof id==='string'&&/^[-\w]+$/.test(id);}
export async function updateMoilyActivity(uid,id,expectedVersion,draft){
 if(!activityIdOk(id)||!Number.isSafeInteger(expectedVersion)||expectedVersion<1)throw new Error('Invalid activity');
 const ref=doc(db,'accounts',uid,'activities',id);
 /* 11-28-2 photos: photoKeep = paths of the photos to keep, in order (absent = leave them as they are); photoBlobs = new ones
    added after them. New files go up first; photos taken out are deleted once the record no longer lists them. */
 const blobs=recordPhotoBlobs(draft),keep=Array.isArray(draft.photoKeep)?draft.photoKeep.filter(x=>typeof x==='string'):null;
 const added=await uploadMoilyRecordPhotos(uid,id,blobs);let removed=[],saved=false;
 try{await runTransaction(db,async tx=>{saved=false;
  const old=(await tx.get(ref)).data();
  if(auth.currentUser?.uid!==uid||!old||old.deletedAt||old.version!==expectedVersion)throw new Error('Activity changed');
  const next=moilyActivityRecord(uid,{...draft,id,clubId:old.clubId,activityTypeId:old.activityTypeId},old.scheduleId??null);
  const before=Array.isArray(old.photos)?old.photos:[],touch=keep!==null||added.length>0;
  const photos=[...(keep===null?before:keep.map(p=>before.find(x=>x.path===p)).filter(Boolean)),...added];
  if(photos.length>MOILY_RECORD_PHOTO_MAX)throw new Error('Too many photos');
  removed=touch?before.filter(x=>!photos.some(y=>y.path===x.path)):[];
  tx.update(ref,{completedAt:next.completedAt,actualDistance:next.actualDistance,actualDuration:next.actualDuration,actualCost:next.actualCost,review:next.review,customValues:(()=>{const cv={...(old.customValues||{}),completedDate:next.customValues.completedDate};if(next.customValues.title)cv.title=next.customValues.title;else delete cv.title;return cv;})(),...(touch?{photos}:{}),updatedAt:serverTimestamp(),version:old.version+1});saved=true;
 });}catch(e){saved=false;throw e;}finally{if(!saved)added.forEach(p=>deleteMoilyFile(p.path));}
 removed.forEach(p=>deleteMoilyFile(p.path));
}
async function changeMoilyActivity(uid,id,expectedVersion,certificationIds,operation){
 if(!activityIdOk(id)||!Number.isSafeInteger(expectedVersion)||expectedVersion<1||!Array.isArray(certificationIds)||certificationIds.length>50||certificationIds.some(x=>typeof x!=='string'||!x||x.includes('/')))throw new Error('Invalid activity');
 const ref=doc(db,'accounts',uid,'activities',id);
 return runTransaction(db,async tx=>{
  const old=(await tx.get(ref)).data();
  const restoring=operation==='restore';
  if(auth.currentUser?.uid!==uid||!old||old.version!==expectedVersion||(restoring?!old.deletedAt:!!old.deletedAt))throw new Error('Activity changed');
  const scheduleRef=old.scheduleId?doc(db,'accounts',uid,'schedulesV2',old.scheduleId):null;
  const certRefs=[...new Set(certificationIds)].map(x=>doc(db,'accounts',uid,'certifications',x));
  const [schedule,club,...certs]=await Promise.all([scheduleRef?tx.get(scheduleRef):null,restoring?tx.get(doc(db,'accounts',uid,'clubs',old.clubId)):null,...certRefs.map(x=>tx.get(x))]);
  if(restoring&&(club.data()?.status!=='active'||club.data()?.deletedAt))throw new Error('Restore club first');
  tx.update(ref,{deletedAt:restoring?null:serverTimestamp(),updatedAt:serverTimestamp(),version:old.version+1});
  for(const [i,c] of certs.entries()){
   const d=c.data();
   if(!d||d.deletedAt||d.activityId!==id||d.status!==(restoring?'revoked':'valid'))continue;
   tx.update(certRefs[i],{status:restoring?'valid':'revoked',updatedAt:serverTimestamp(),version:d.version+1});
  }
  const s=schedule?.data();
  if(s&&!s.deletedAt&&s.status===(restoring?'planned':'completed'))tx.update(scheduleRef,{status:restoring?'completed':'planned',updatedAt:serverTimestamp(),version:s.version+1});
 });
}
export function trashMoilyActivity(uid,id,expectedVersion,certificationIds=[]){return changeMoilyActivity(uid,id,expectedVersion,certificationIds,'trash');}
export function restoreMoilyActivity(uid,id,expectedVersion,certificationIds=[]){return changeMoilyActivity(uid,id,expectedVersion,certificationIds,'restore');}

/* 11-9-4 goals. metricType: count | distance | duration | cert-classic | cert-plus | cert-island; unit is the display unit. Progress is computed on the client from activities and certifications. */
export const moilyGoalMetrics=Object.freeze({count:'회',distance:'km',duration:'시간','cert-classic':'개','cert-plus':'개','cert-island':'개'});
export async function saveMoilyGoal(uid,draft,expectedVersion=null){
 const id=draft.id,title=String(draft.title||'').trim(),metricType=draft.metricType,period=draft.period,clubId=draft.clubId||null;
 const targetValue=Number(draft.targetValue),baseline=draft.baseline===''||draft.baseline==null?0:Number(draft.baseline);
 if(auth.currentUser?.uid!==uid||typeof id!=='string'||!/^[-\w]+$/.test(id)||!title||title.length>200||!Object.hasOwn(moilyGoalMetrics,metricType)||!['month','year','all'].includes(period)
  ||!Number.isFinite(targetValue)||targetValue<=0||targetValue>1000000||!Number.isFinite(baseline)||baseline<0||baseline>1000000||(clubId!==null&&(typeof clubId!=='string'||!/^[-\w]+$/.test(clubId)))
  ||(expectedVersion!==null&&(!Number.isSafeInteger(expectedVersion)||expectedVersion<1)))throw new Error('Invalid goal');
 const fields={clubId,title,targetValue,baseline,metricType,unit:moilyGoalMetrics[metricType],period,displayType:metricType.startsWith('cert-')?'ring':'bar'};
 const ref=doc(db,'accounts',uid,'goals',id);
 return runTransaction(db,async tx=>{
  const [old,club]=await Promise.all([tx.get(ref),clubId?tx.get(doc(db,'accounts',uid,'clubs',clubId)):null]);
  if(auth.currentUser?.uid!==uid||(club&&(club.data()?.status!=='active'||club.data()?.deletedAt)))throw new Error('Invalid club');
  if(expectedVersion===null){
   if(old.exists())throw new Error('Goal exists');
   tx.set(ref,{id,...fields,status:'active',achievedAt:null,achievementSnapshot:null,schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null});
   return;
  }
  const d=old.data();
  if(!d||d.deletedAt||d.version!==expectedVersion)throw new Error('Goal changed');
  tx.update(ref,{...fields,updatedAt:serverTimestamp(),version:d.version+1});
 });
}
export async function trashMoilyGoal(uid,id,expectedVersion){
 if(auth.currentUser?.uid!==uid||typeof id!=='string'||!/^[-\w]+$/.test(id)||!Number.isSafeInteger(expectedVersion)||expectedVersion<1)throw new Error('Invalid goal');
 const ref=doc(db,'accounts',uid,'goals',id);
 return runTransaction(db,async tx=>{
  const d=(await tx.get(ref)).data();
  if(!d||d.deletedAt||d.version!==expectedVersion)throw new Error('Goal changed');
  tx.update(ref,{deletedAt:serverTimestamp(),updatedAt:serverTimestamp(),version:d.version+1});
 });
}

/* 11-9-5: primary goal lives in preferences/common; achievement is recorded when computed progress reaches the target and cleared if it falls back. */
export function setMoilyPrimaryGoal(uid,goalId){
 if(auth.currentUser?.uid!==uid||(goalId!==null&&(typeof goalId!=='string'||!/^[-\w]+$/.test(goalId))))throw new Error('Invalid goal');
 return setDoc(doc(db,'accounts',uid,'preferences','common'),{primaryGoalId:goalId,updatedAt:serverTimestamp()},{merge:true});
}
export async function setMoilyGoalAchievement(uid,id,expectedVersion,snapshot){
 if(auth.currentUser?.uid!==uid||typeof id!=='string'||!/^[-\w]+$/.test(id)||!Number.isSafeInteger(expectedVersion)||expectedVersion<1)throw new Error('Invalid goal');
 if(snapshot!==null&&!(snapshot&&Number.isFinite(snapshot.value)&&Number.isFinite(snapshot.target)&&typeof snapshot.label==='string'&&snapshot.label.length<=200))throw new Error('Invalid snapshot');
 const ref=doc(db,'accounts',uid,'goals',id);
 return runTransaction(db,async tx=>{
  const d=(await tx.get(ref)).data();
  if(auth.currentUser?.uid!==uid||!d||d.deletedAt||d.version!==expectedVersion||(snapshot===null)===(d.achievedAt==null))throw new Error('Goal changed');
  tx.update(ref,{achievedAt:snapshot?serverTimestamp():null,achievementSnapshot:snapshot?{value:snapshot.value,target:snapshot.target,label:snapshot.label}:null,updatedAt:serverTimestamp(),version:d.version+1});
 });
}

/* 11-18-4 인증·도전. drafts: {templateId} for a template (its id is the document id), or {field,title,goal,catalogId?,id?} for
   the member's own (catalogId defaults to the document id). Adding one that was removed brings it back with its records. */
export async function saveMoilyChallenges(uid,drafts){
 if(auth.currentUser?.uid!==uid||!Array.isArray(drafts)||drafts.length<1||drafts.length>20)throw new Error('Invalid challenges');
 const items=drafts.map(d=>{
  if(d&&d.templateId){const t=moilyChallengeTemplates.find(x=>x.id===d.templateId);if(!t)throw new Error('Invalid template');return {id:t.id,fields:{field:t.field,templateId:t.id,catalogId:t.id,title:t.title,goal:t.goal}};}
  const id=d?.id||crypto.randomUUID(),catalogId=String(d?.catalogId||id).trim();
  if(!/^[-\w]+$/.test(id)||id.length>200||!moilyValidChallengeDraft(d)||!catalogId||catalogId.length>200)throw new Error('Invalid challenge');
  return {id,fields:{field:d.field,templateId:null,catalogId,title:d.title.trim(),goal:d.goal??null}};
 });
 if(new Set(items.map(x=>x.id)).size!==items.length)throw new Error('Duplicate challenge');
 const refs=items.map(x=>doc(db,'accounts',uid,'challenges',x.id)),order=Date.now();
 return runTransaction(db,async tx=>{
  const olds=await Promise.all(refs.map(r=>tx.get(r)));
  if(auth.currentUser?.uid!==uid)throw new Error('Account changed');
  items.forEach((x,i)=>{const old=olds[i].data();
   if(!old)tx.set(refs[i],{id:x.id,...x.fields,sortOrder:order+i,status:'active',schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null});
   else if(old.status!=='active')tx.update(refs[i],{status:'active',sortOrder:order+i,updatedAt:serverTimestamp(),version:old.version+1});
  });
  return items.map(x=>x.id);
 });
}
/* The member's own program: name, field and total can change; templates keep their name and total. */
export async function updateMoilyChallenge(uid,id,expectedVersion,draft){
 if(auth.currentUser?.uid!==uid||typeof id!=='string'||!/^[-\w]+$/.test(id)||!Number.isSafeInteger(expectedVersion)||expectedVersion<1||!moilyValidChallengeDraft(draft))throw new Error('Invalid challenge');
 const ref=doc(db,'accounts',uid,'challenges',id);
 return runTransaction(db,async tx=>{
  const d=(await tx.get(ref)).data();
  if(auth.currentUser?.uid!==uid||!d||d.version!==expectedVersion||d.templateId)throw new Error('Challenge changed');
  tx.update(ref,{field:draft.field,title:draft.title.trim(),goal:draft.goal??null,updatedAt:serverTimestamp(),version:d.version+1});
 });
}
/* Remove from the 인증·도전 tab: hidden, certification records untouched. */
export async function removeMoilyChallenge(uid,id,expectedVersion){
 if(auth.currentUser?.uid!==uid||typeof id!=='string'||!/^[-\w]+$/.test(id)||!Number.isSafeInteger(expectedVersion)||expectedVersion<1)throw new Error('Invalid challenge');
 const ref=doc(db,'accounts',uid,'challenges',id);
 return runTransaction(db,async tx=>{
  const d=(await tx.get(ref)).data();
  if(auth.currentUser?.uid!==uid||!d||d.version!==expectedVersion||d.status!=='active')throw new Error('Challenge changed');
  tx.update(ref,{status:'removed',updatedAt:serverTimestamp(),version:d.version+1});
 });
}

/* Scoped recurrence lifecycle: all reads precede writes. */
export async function changeMoilyRecurrence(uid,selected,scope,operation,versions){
 if(auth.currentUser?.uid!==uid||!['one','future','all'].includes(scope)||!['trash','restore'].includes(operation))throw Error('Invalid operation');
 const ref=id=>doc(db,'accounts',uid,'schedulesV2',id);
 return runTransaction(db,async tx=>{
 const anchor=(await tx.get(ref(selected.id))).data();
 if(!anchor||anchor.version!==selected.version)throw Error('Schedule changed');
 const r=anchor.recurrence;
 let ids=[anchor.id];
 if(r&&scope!=='one'){
 ids=recurrenceIds(r,scope==='all'?1:r.index);
 }
 const records=(await Promise.all(ids.map(async id=>({id,data:(await tx.get(ref(id))).data()})))).filter(x=>x.data);
 if(auth.currentUser?.uid!==uid||!records.some(x=>x.id===anchor.id)||records.some(({id,data})=>data.version!==versions[id]||(r&&data.recurrence?.groupId!==r.groupId)))throw Error('Schedule changed');
 const targets=records.filter(({data})=>operation==='restore'?!!data.deletedAt:!data.deletedAt);
 if(operation==='restore'){
 const clubs=await Promise.all([...new Set(targets.map(x=>x.data.clubId))].map(id=>tx.get(doc(db,'accounts',uid,'clubs',id))));
 if(clubs.some(c=>c.data()?.status!=='active'||c.data()?.deletedAt))throw Error('Restore club first');
 }
 for(const {id,data} of targets)tx.update(ref(id),{deletedAt:operation==='restore'?null:serverTimestamp(),updatedAt:serverTimestamp(),version:data.version+1});
 return targets.map(({id,data})=>({id,version:data.version}));
 });
}
/* 11-10 schedule share links: a random 43-char id; the owner map (shareOwnersV2) and public snapshot (sharesV2) are written in one batch. Participants, budget and gear are never shared. */
function moilyShareId(){const b=crypto.getRandomValues(new Uint8Array(32));return btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
export async function createMoilyShare(uid,scheduleId,snapshot,fromName){
 if(auth.currentUser?.uid!==uid||typeof scheduleId!=='string'||!/^[-\w]+$/.test(scheduleId)||!snapshot?.title)throw new Error('Invalid share');
 const id=moilyShareId(),batch=writeBatch(db);
 batch.set(doc(db,'sharesV2',id),{schemaVersion:2,snapshot,includeMemo:!!snapshot.memo,fromName:String(fromName||'').trim().slice(0,20),createdAt:serverTimestamp(),updatedAt:serverTimestamp(),revokedAt:null,expiresAt:null,version:1});
 batch.set(doc(db,'shareOwnersV2',id),{ownerId:uid,scheduleId,createdAt:serverTimestamp(),revokedAt:null});
 await batch.commit();
 return id;
}
export async function listMoilyShares(uid,scheduleId){
 if(auth.currentUser?.uid!==uid||typeof scheduleId!=='string'||!/^[-\w]+$/.test(scheduleId))throw new Error('Invalid share');
 const owners=await getDocs(query(collection(db,'shareOwnersV2'),where('ownerId','==',uid),where('scheduleId','==',scheduleId)));
 const rows=await Promise.all(owners.docs.filter(d=>d.data().revokedAt==null).map(async d=>{const s=await getDoc(doc(db,'sharesV2',d.id));return s.exists()&&s.data().revokedAt==null?{id:d.id,...s.data()}:null;}));
 return rows.filter(Boolean).sort((x,y)=>(y.createdAt?.toMillis?.()||0)-(x.createdAt?.toMillis?.()||0));
}
export async function revokeMoilyShare(uid,id){
 if(auth.currentUser?.uid!==uid||typeof id!=='string'||!moilyShareIdPattern.test(id))throw new Error('Invalid share');
 const shareRef=doc(db,'sharesV2',id),ownerRef=doc(db,'shareOwnersV2',id);
 return runTransaction(db,async tx=>{
  const [share,owner]=await Promise.all([tx.get(shareRef),tx.get(ownerRef)]);
  if(auth.currentUser?.uid!==uid||!share.exists()||!owner.exists()||owner.data().ownerId!==uid||share.data().revokedAt!=null)throw new Error('Share changed');
  tx.update(shareRef,{revokedAt:serverTimestamp(),updatedAt:serverTimestamp(),version:share.data().version+1});
  tx.update(ownerRef,{revokedAt:serverTimestamp()});
 });
}
/* Public read: works signed out. Revoked, expired or unknown links resolve to null. */
export async function getMoilyShare(id){
 if(typeof id!=='string'||!moilyShareIdPattern.test(id))return null;
 try{const s=await getDocFromServer(doc(db,'sharesV2',id));return s.exists()?s.data():null;}
 catch(e){if(e?.code==='permission-denied'||e?.code==='not-found')return null;throw e;}
}
/* 11-10-2/4 import: resolves the token again (V2 share or legacy link) and creates a one-off schedule with sourceId; V2 copies remember the share version. */
export async function importMoilySharedSchedule(uid,token,{clubId,activityTypeId,status,startDate}){
 if(auth.currentUser?.uid!==uid||!['planned','interested','undecided'].includes(status))throw new Error('Invalid import');
 const share=await resolveMoilyShare(token);
 if(!share?.snapshot)throw new Error('Share unavailable');
 const s=share.snapshot.startDate?share.snapshot:{...share.snapshot,startDate,endDate:startDate,startTime:'',endTime:''};
 const id=crypto.randomUUID();
 await writeMoilySchedule(uid,{id,clubId,activityTypeId,status,memo:'',...moilySharedFields(s),...share.extra,sourceId:share.sourceId,...(share.kind==='v2'?{sourceVersion:Number.isSafeInteger(share.version)&&share.version>0?share.version:1}:{}),repeatFrequency:'none'},null);
 return id;
}
/* 11-10-3 owner side: keep active share snapshots in step with the schedule. includeMemo is stored on the share (older links: inferred from a non-empty memo). */
export async function updateMoilyShareSnapshot(uid,id,schedule,typeName){
 if(auth.currentUser?.uid!==uid||typeof id!=='string'||!moilyShareIdPattern.test(id))throw new Error('Invalid share');
 const ref=doc(db,'sharesV2',id);
 return runTransaction(db,async tx=>{
  const share=(await tx.get(ref)).data();
  if(auth.currentUser?.uid!==uid||!share||share.revokedAt!=null)throw new Error('Share changed');
  const includeMemo=moilyShareIncludesMemo(share),snapshot=moilyShareSnapshot(schedule,typeName,includeMemo);
  if(!moilyShareChanged(share.snapshot,snapshot))return false;
  tx.update(ref,{snapshot,includeMemo,updatedAt:serverTimestamp(),version:share.version+1});
  return true;
 });
}
export async function refreshMoilyShares(uid,scheduleIds){
 if(auth.currentUser?.uid!==uid)throw new Error('Account mismatch');
 for(const scheduleId of new Set(scheduleIds)){
  if(typeof scheduleId!=='string'||!/^[-\w]+$/.test(scheduleId))continue;
  const owners=(await getDocs(query(collection(db,'shareOwnersV2'),where('ownerId','==',uid),where('scheduleId','==',scheduleId)))).docs.filter(d=>d.data().revokedAt==null);
  if(!owners.length)continue;
  const schedule=(await getDoc(doc(db,'accounts',uid,'schedulesV2',scheduleId))).data();
  if(!schedule||schedule.deletedAt)continue;
  const typeName=(await getDoc(doc(db,'accounts',uid,'activityTypes',schedule.activityTypeId))).data()?.name||'';
  for(const owner of owners)await updateMoilyShareSnapshot(uid,owner.id,schedule,typeName).catch(()=>false);
 }
}
/* 11-10-3 recipient side: customValues.sourceVersion is the share version the copy last took (or dismissed). Apply copies shared fields; a shared memo only replaces mine when it is non-empty. */
const moilyScheduleExtras=['meetingPlace','organizer','lodging','lodgingType','certificationType','certificationTarget','goalId','distance','duration','route','court','meetingTime'];
export async function syncMoilySharedSchedule(uid,scheduleId,expectedVersion,mode){
 if(auth.currentUser?.uid!==uid||!['apply','dismiss'].includes(mode)||typeof scheduleId!=='string'||!/^[-\w]+$/.test(scheduleId))throw new Error('Invalid sync');
 const old=(await getDoc(doc(db,'accounts',uid,'schedulesV2',scheduleId))).data();
 if(!old?.sourceId||old.deletedAt||old.version!==expectedVersion||old.recurrence)throw new Error('Schedule changed');
 const share=await getMoilyShare(old.sourceId);
 if(!share?.snapshot)throw new Error('Share unavailable');
 const cv=old.customValues||{};
 const draft={id:old.id,clubId:old.clubId,activityTypeId:old.activityTypeId,status:old.status,title:old.title,startDate:old.startDate,endDate:old.endDate,startTime:cv.startTime||'',endTime:cv.endTime||'',location:old.location||'',memo:old.memo||'',participants:old.participants||'',transport:old.transport||'',gear:old.gear||'',budget:old.budget??null,sourceVersion:share.version};
 for(const k of moilyScheduleExtras)draft[k]=cv[k]||'';
 if(mode==='apply')Object.assign(draft,moilySharedFields(share.snapshot));
 await writeMoilySchedule(uid,draft,expectedVersion);
 return share.version;
}
/* 11-10-4 legacy links from the old calendar: short (#s=<10 chars>, shares/{id}), packed (#s=<base64url JSON>) or #schedule=<JSON>.
   Tokens: 10 chars = legacy short, 32-64 = V2 share id, longer = packed legacy payload. Legacy copies use sourceId legacy:<uuid> and never receive updates. */
export async function resolveMoilyShare(token){
 const kind=moilyShareTokenKind(token);
 if(kind==='v2'){const s=await getMoilyShare(token);return s?.snapshot?{kind:'v2',sourceId:token,version:s.version,fromName:s.fromName||'',snapshot:s.snapshot,extra:{}}:null;}
 if(kind==='legacy-short'){
  try{const s=await getDocFromServer(doc(db,'shares',token));return s.exists()?moilyLegacyShare(s.data()):null;}
  catch(e){if(e?.code==='permission-denied'||e?.code==='not-found')return null;throw e;}
 }
 return kind==='legacy-packed'?moilyDecodeLegacyToken(token):null;
}
/* 11-11-2 account management after onboarding: profile edits, optional marketing choice, sign-in methods. */
export async function updateMoilyProfile(uid,nickname,interests,bio){
 nickname=String(nickname||'').trim();const hasBio=bio!==undefined;bio=String(bio??'').trim().replace(/\s+/g,' ');
 if(auth.currentUser?.uid!==uid||!nickname||nickname.length>20||bio.length>40||!validInterests(interests))throw new Error('Invalid profile');
 const ref=doc(db,'accounts',uid,'settings','moilyProfile'),list=[...new Set(interests)];
 return runTransaction(db,async tx=>{
  const snap=await tx.get(ref);
  if(auth.currentUser?.uid!==uid||!snap.exists()||snap.data().onboardingCompleted!==true)throw new Error('Invalid profile');
  tx.update(ref,{nickname,interests:list,...(hasBio?{bio}:{}),updatedAt:serverTimestamp()});
 });
}
/* 11-28-3 프로필 사진: blob = a new photo (already a 512px square JPEG), null = take it off. The old file goes once the profile points elsewhere. */
export async function setMoilyProfilePhoto(uid,blob){
 if(auth.currentUser?.uid!==uid||(blob!==null&&!(blob instanceof Blob)))throw new Error('Invalid profile');
 if(blob&&moilyOffline())throw Object.assign(new Error('Photos need a connection'),{code:'moily/photo-offline'});
 const ref=doc(db,'accounts',uid,'settings','moilyProfile'),photo=blob?await uploadMoilyAvatar(uid,blob):null;let before=null,saved=false;
 try{await runTransaction(db,async tx=>{
  const snap=await tx.get(ref);
  if(auth.currentUser?.uid!==uid||!snap.exists()||snap.data().onboardingCompleted!==true)throw new Error('Invalid profile');
  before=snap.data().photo?.path||null;
  tx.update(ref,{photo,updatedAt:serverTimestamp()});saved=true;
 });}catch(e){saved=false;throw e;}finally{if(photo&&!saved)deleteMoilyFile(photo.path);}
 if(before&&before!==photo?.path)deleteMoilyFile(before);
 return photo;
}
export async function setMoilyMarketing(uid,accepted){
 if(auth.currentUser?.uid!==uid||typeof accepted!=='boolean')throw new Error('Invalid consent');
 const ref=doc(db,'accounts',uid,'settings','moilyConsent');
 return runTransaction(db,async tx=>{
  const snap=await tx.get(ref);
  if(auth.currentUser?.uid!==uid||!snap.exists())throw new Error('Missing consent');
  if(snap.data().marketingAccepted===accepted)return;
  tx.update(ref,{marketingAccepted:accepted,marketingUpdatedAt:serverTimestamp()});
 });
}
export async function getMoilyAccountInfo(uid){
 const user=auth.currentUser;
 if(!user||user.uid!==uid)throw new Error('Account mismatch');
 await reload(user);
 if(auth.currentUser!==user)throw new Error('Account changed');
 return {providers:user.providerData.map(p=>({id:p.providerId,email:p.email||'',name:p.displayName||''})),createdAt:user.metadata.creationTime||'',lastSignInAt:user.metadata.lastSignInTime||''};
}

/* 11-11-4 backup and restore. Restore only creates documents missing from the account (never updates or deletes). */
export async function exportMoilyBackup(uid){
 if(auth.currentUser?.uid!==uid)throw new Error('Account mismatch');
 const docs={};
 for(const c of moilyBackupCollections){const snap=await getDocs(collection(db,'accounts',uid,c));docs[c]=snap.docs.map(d=>({...d.data(),id:d.id}));}
 const [profile,common]=await Promise.all([getDoc(doc(db,'accounts',uid,'settings','moilyProfile')),getDoc(doc(db,'accounts',uid,'preferences','common'))]);
 if(auth.currentUser?.uid!==uid)throw new Error('Account changed');
 return moilyBackupFile(docs,{profile:profile.data()||null,preferences:common.data()||null});
}
export async function planMoilyRestore(uid,parsed){
 if(auth.currentUser?.uid!==uid)throw new Error('Account mismatch');
 const have={};
 for(const c of moilyBackupCollections){const snap=await getDocsFromServer(collection(db,'accounts',uid,c));have[c]=new Map(snap.docs.map(d=>[d.id,d.data()]));}
 const create={},counts={},existing={},orphans={};
 for(const c of moilyBackupCollections){create[c]=[];existing[c]=0;orphans[c]=0;}
 const liveClubs=new Set([...have.clubs].filter(([,d])=>d.deletedAt==null).map(([id])=>id));
 for(const c of moilyBackupCollections)for(const d of parsed.data[c]){
  if(have[c].has(d.id)){existing[c]++;continue;}
  if(c!=='clubs'&&d.clubId&&!liveClubs.has(d.clubId)&&!parsed.data.clubs.some(x=>x.id===d.clubId&&!have.clubs.has(x.id))){orphans[c]++;continue;}
  create[c].push(d);
 }
 for(const c of moilyBackupCollections)counts[c]=create[c].length;
 return {create,counts,existing,orphans};
}
export async function restoreMoilyBackup(uid,plan,onProgress=()=>{}){
 if(auth.currentUser?.uid!==uid)throw new Error('Account mismatch');
 const items=moilyBackupCollections.flatMap(c=>plan.create[c].map(d=>[c,d]));
 let done=0;onProgress(0,items.length);
 for(let i=0;i<items.length;i+=400){
  if(auth.currentUser?.uid!==uid)throw new Error('Account changed');
  const batch=writeBatch(db);
  for(const [c,d] of items.slice(i,i+400)){
   const value=moilyFromJson(d,date=>Timestamp.fromDate(date));
   batch.set(doc(db,'accounts',uid,c,d.id),{...value,id:d.id,schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null});
  }
  await batch.commit();done=Math.min(items.length,i+400);onProgress(done,items.length);
 }
 return done;
}

/* Trash → permanent delete. Rules only allow deleting trashed records (or anything of a trashed club); share links of deleted schedules are revoked first. */
async function revokeMoilySharesFor(uid,scheduleIds){
 const ids=new Set(scheduleIds);if(!ids.size)return;
 const owners=await getDocs(query(collection(db,'shareOwnersV2'),where('ownerId','==',uid)));
 for(const d of owners.docs)if(ids.has(d.data().scheduleId)&&d.data().revokedAt==null)await revokeMoilyShare(uid,d.id).catch(()=>{});
}
async function deleteMoilyRefs(refs,onProgress=()=>{}){
 for(let i=0;i<refs.length;i+=200){const batch=writeBatch(db);refs.slice(i,i+200).forEach(r=>batch.delete(r));await batch.commit();onProgress(Math.min(refs.length,i+200),refs.length);}
}
export async function purgeMoilySchedules(uid,ids){
 if(auth.currentUser?.uid!==uid||!Array.isArray(ids)||!ids.length||ids.some(id=>typeof id!=='string'||!/^[-\w]+$/.test(id)))throw new Error('Invalid schedule');
 const rows=await Promise.all([...new Set(ids)].map(id=>getDocFromServer(doc(db,'accounts',uid,'schedulesV2',id))));
 const targets=rows.filter(s=>s.exists()&&s.data().deletedAt);
 if(auth.currentUser?.uid!==uid)throw new Error('Account changed');
 await revokeMoilySharesFor(uid,targets.map(s=>s.id));
 await deleteMoilyRefs(targets.map(s=>s.ref));
 return targets.length;
}
export async function purgeMoilyActivities(uid,ids){
 if(auth.currentUser?.uid!==uid||!Array.isArray(ids)||!ids.length||ids.some(id=>!activityIdOk(id)))throw new Error('Invalid activity');
 let count=0;
 for(const id of new Set(ids)){
  const a=await getDocFromServer(doc(db,'accounts',uid,'activities',id));
  if(!a.exists()||!a.data().deletedAt)continue;
  // Certifications this record had earned were revoked when it went to the trash; they go with it.
  const certs=await getDocsFromServer(query(collection(db,'accounts',uid,'certifications'),where('activityId','==',id)));
  if(auth.currentUser?.uid!==uid)throw new Error('Account changed');
  /* 11-28-2 the record's photos go first, so a failure leaves the record in the trash to try again */
  if(Array.isArray(a.data().photos)&&a.data().photos.length)await deleteMoilyFolder('accounts/'+uid+'/activities/'+id);
  const batch=writeBatch(db);batch.delete(a.ref);certs.docs.filter(c=>c.data().status==='revoked').forEach(c=>batch.delete(c.ref));
  await batch.commit();count++;
 }
 return count;
}
/* Counts shown before deleting a trashed club for good. */
export async function planMoilyClubPurge(uid,clubId){
 if(auth.currentUser?.uid!==uid||typeof clubId!=='string'||!/^[-\w]+$/.test(clubId))throw new Error('Invalid club');
 const club=await getDocFromServer(doc(db,'accounts',uid,'clubs',clubId));
 if(!club.exists()||club.data().status!=='trashed')throw new Error('Club not in trash');
 const parts={};
 for(const c of ['activityTypes','customFields','schedulesV2','activities','certifications','goals']){const snap=await getDocsFromServer(query(collection(db,'accounts',uid,c),where('clubId','==',clubId)));parts[c]=snap.docs.map(d=>d.ref);}
 return {club:club.ref,name:club.data().name,version:club.data().version,parts,counts:Object.fromEntries(Object.entries(parts).map(([c,r])=>[c,r.length]))};
}
export async function purgeMoilyClub(uid,plan,confirmation,onProgress=()=>{}){
 if(auth.currentUser?.uid!==uid||!plan?.club||confirmation!==plan.name)throw new Error('Invalid club');
 const club=await getDocFromServer(plan.club);
 if(!club.exists()||club.data().status!=='trashed'||club.data().version!==plan.version)throw new Error('Club changed');
 await revokeMoilySharesFor(uid,plan.parts.schedulesV2.map(r=>r.id));
 // Children first and the club last, so a retry after a partial failure still finds the club in the trash.
 const refs=['certifications','activities','schedulesV2','goals','customFields','activityTypes'].flatMap(c=>plan.parts[c]);
 /* 11-28-2 photos of the club's records go before the records (a failure can be retried from the trash) */
 for(const a of plan.parts.activities){const x=await getDocFromServer(a);if(Array.isArray(x.data()?.photos)&&x.data().photos.length)await deleteMoilyFolder('accounts/'+uid+'/activities/'+a.id);}
 await deleteMoilyRefs(refs,onProgress);
 /* 11-28-1 the club's photos go before the club, so a failed delete can be retried from the trash */
 if(club.data().cover)await deleteMoilyFolder('accounts/'+uid+'/clubs/'+plan.club.id);
 const batch=writeBatch(db);batch.delete(plan.club);await batch.commit();
 return refs.length+1;
}
/* 11-30-1 공지사항. admins/{uid} exists only for accounts added in the Firebase console; members read published notices,
   admins read all and write. Saving needs the connection (a transaction), so an offline save fails at once. */
export async function isMoilyAdmin(uid){
 if(!uid||auth.currentUser?.uid!==uid)return false;
 try{return (await getDocFromServer(doc(db,'admins',uid))).exists();}catch{try{return (await getDocFromCache(doc(db,'admins',uid))).exists();}catch{return false;}}
}
export function observeMoilyNotices(admin,onList,onError){
 const q=admin?query(collection(db,'notices'),limit(200)):query(collection(db,'notices'),where('status','==','published'),limit(200));
 return onSnapshot(q,s=>onList(s.docs.map(d=>({...d.data(),id:d.id}))),onError);
}
/* publish: true → published, false → draft, null → keep. Returns the notice id. */
export async function saveMoilyNotice(uid,id,draft,publish=null){
 if(auth.currentUser?.uid!==uid)throw new Error('Not signed in');
 if(id!=null&&!moilyNoticeIdPattern.test(id))throw new Error('Invalid notice');
 const clean=moilyNoticeDraft(draft);
 if(moilyOffline())throw Object.assign(new Error('Notices need a connection'),{code:'moily/notice-offline'});
 return runTransaction(db,async tx=>{
  const ref=id?doc(db,'notices',id):doc(collection(db,'notices'));
  const old=id?(await tx.get(ref)):null;
  if(id&&!old.exists())throw Object.assign(new Error('Notice gone'),{code:'moily/notice-gone'});
  const o=old?.data()||null,status=publish==null?(o?.status||'draft'):(publish?'published':'draft');
  const publishedAt=status==='published'?(o?.status==='published'&&o.publishedAt?o.publishedAt:serverTimestamp()):null;
  tx.set(ref,{id:ref.id,...clean,status,version:o?o.version+1:1,createdAt:o?o.createdAt:serverTimestamp(),updatedAt:serverTimestamp(),publishedAt,authorId:o?o.authorId:uid});
  return ref.id;
 });
}
export async function deleteMoilyNotice(uid,id){
 if(auth.currentUser?.uid!==uid||!moilyNoticeIdPattern.test(id||''))throw new Error('Invalid notice');
 if(moilyOffline())throw Object.assign(new Error('Notices need a connection'),{code:'moily/notice-offline'});
 const batch=writeBatch(db);batch.delete(doc(db,'notices',id));return batch.commit();
}
