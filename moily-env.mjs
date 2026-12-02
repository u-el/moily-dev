/* 11-27-1 개발 / 운영 구분. The GitHub Pages site and local servers are the development site;
   11-27-3 will pick the Firebase settings from the same check. */
export const MOILY_DEV_HOSTS=Object.freeze(['u-el.github.io','localhost','127.0.0.1']);
export function moilyIsDev(host=globalThis.location?.hostname||''){host=String(host).toLowerCase();return MOILY_DEV_HOSTS.includes(host)||host.endsWith('.localhost');}

/* 11-27-3 decision 1: one codebase, two Firebase projects. The development site keeps moily-dev-be0d4;
   any other address is production and uses MOILY_FIREBASE.prod, filled in once the user has made that project
   (Firebase console → 프로젝트 설정 → 내 앱 → SDK 설정 및 구성). Web API keys are public by design; access is
   guarded by firestore.rules and the allowed sign-in domains. */
export const MOILY_FIREBASE=Object.freeze({
 dev:Object.freeze({
  apiKey:'AIzaSyD4uA0-Pyc-Gs0Ek_ZAZ3tgEh4dSb7o8i8',
  authDomain:'moily-dev-be0d4.firebaseapp.com',
  projectId:'moily-dev-be0d4',
  storageBucket:'moily-dev-be0d4.firebasestorage.app',
  messagingSenderId:'837889312863',
  appId:'1:837889312863:web:3c3d310f5dd9e06b8cf3ea'
 }),
 /* 11-27-3 production project moily-bb130 (created by the user 2026-12-02) */
 prod:Object.freeze({
  apiKey:'AIzaSyDAAAdpdnpM1T5wIKibU-Z8A7fiQurssmM',
  authDomain:'moily-bb130.firebaseapp.com',
  projectId:'moily-bb130',
  storageBucket:'moily-bb130.firebasestorage.app',
  messagingSenderId:'99851826501',
  appId:'1:99851826501:web:fcf880a5365d5e78043a2c'
 })
});
export function moilyFirebaseConfig(host=globalThis.location?.hostname||''){
 if(moilyIsDev(host))return MOILY_FIREBASE.dev;
 if(MOILY_FIREBASE.prod)return MOILY_FIREBASE.prod;
 throw new Error('moily: production Firebase settings are not filled in yet (moily-env.mjs MOILY_FIREBASE.prod)');
}
