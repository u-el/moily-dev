/* 11-12-3 read 오르내림 캘린더 records straight from the old app, read-only.
   The old app is a separate Firebase project (oreunaerim-calendar) whose authorized domains include u-el.github.io,
   so moily can sign in to it with Google in a popup and list accounts/{uid}/schedules (owner-only rule).
   A second, named Firebase app keeps this apart from moily's own login: auth lives in memory only and Firestore uses
   a memory cache, so nothing of the old account stays in this browser; we sign out right after reading.
   Same origin also means the old app's signed-out records (localStorage) are readable here. Nothing is ever written
   to the old project. */
import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {initializeAuth,inMemoryPersistence,browserPopupRedirectResolver,GoogleAuthProvider,signInWithPopup,signOut} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {initializeFirestore,memoryLocalCache,collection,getDocsFromServer} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const legacyConfig={
 apiKey:'AIzaSyAvNt0OvhibmXN4wZr1gjP2UZMO91jnyR8',
 authDomain:'oreunaerim-calendar.firebaseapp.com',
 projectId:'oreunaerim-calendar',
 appId:'1:810927578233:web:ac23ad3356a1fb4e4d88a8'
};
export const moilyLegacyLocalKey='seom-mountain-log:v1';
let legacy=null;
/* Set up ahead of the click so the popup opens straight from the user's tap (browsers block late popups). */
export function prepareLegacyAccount(){
 if(legacy)return legacy;
 const app=initializeApp(legacyConfig,'oreunaerim-legacy');
 const auth=initializeAuth(app,{persistence:inMemoryPersistence,popupRedirectResolver:browserPopupRedirectResolver});
 const db=initializeFirestore(app,{localCache:memoryLocalCache()});
 return legacy={auth,db};
}
/* Google sign-in to the old project, read every schedule record of that account, sign out. */
export async function readLegacyAccount(){
 const {auth,db}=prepareLegacyAccount();
 const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
 const cred=await signInWithPopup(auth,provider);
 try{
  const snap=await getDocsFromServer(collection(db,'accounts',cred.user.uid,'schedules'));
  return {email:cred.user.email||'',records:snap.docs.map(d=>({...d.data(),id:d.id}))};
 }finally{await signOut(auth).catch(()=>{});}
}
/* Records the old app kept in this browser before any login (null when there are none). */
export function readLegacyLocalRecords(){
 try{const v=JSON.parse(localStorage.getItem(moilyLegacyLocalKey)||'null');return Array.isArray(v)&&v.length?v:null;}catch{return null;}
}
