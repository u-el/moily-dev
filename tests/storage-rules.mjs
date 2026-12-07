import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { ref, uploadBytes, getBytes, deleteObject, listAll } from 'firebase/storage';
import { readFileSync } from 'node:fs';
/* 11-28-1 photo rules: only the owner reads, lists, uploads and deletes; uploads are shrunk JPEG club covers with a fixed name. */
const env = await initializeTestEnvironment({projectId:'demo-moily',storage:{rules:readFileSync('storage.rules','utf8')}});
let n=0;const ok=async p=>{const t=new Promise((_,r)=>setTimeout(()=>r(new Error('step '+(n+1)+' timed out')),20000));await Promise.race([p,t]);n++;};
try {
 const a=env.authenticatedContext('alice').storage(), b=env.authenticatedContext('bob').storage(), guest=env.unauthenticatedContext().storage();
 const jpeg={contentType:'image/jpeg'},bytes=new Uint8Array([0xFF,0xD8,0xFF,0xE0,1,2,3,4]);
 const path='accounts/alice/clubs/c1/cover-1796212492657.jpg';
 await ok(assertSucceeds(uploadBytes(ref(a,path),bytes,jpeg)));
 await ok(assertSucceeds(getBytes(ref(a,path))));
 await ok(assertFails(getBytes(ref(b,path))));
 await ok(assertFails(getBytes(ref(guest,path))));
 await ok(assertSucceeds(listAll(ref(a,'accounts/alice'))));
 await ok(assertFails(listAll(ref(b,'accounts/alice'))));
 // someone else's folder, wrong names, wrong type, too big, empty
 await ok(assertFails(uploadBytes(ref(b,'accounts/alice/clubs/c1/cover-1796212492658.jpg'),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(guest,'accounts/alice/clubs/c1/cover-1796212492658.jpg'),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/clubs/c1/photo.jpg'),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/clubs/c1/cover-1796212492658.png'),bytes,{contentType:'image/png'})));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/clubs/c1/cover-1796212492658.jpg'),bytes,{contentType:'text/html'})));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/clubs/c1/cover-1796212492658.jpg'),new Uint8Array(2*1024*1024),jpeg)));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/clubs/c1/cover-1796212492658.jpg'),new Uint8Array(0),jpeg)));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/other/cover-1796212492658.jpg'),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/clubs/c1/x/cover-1796212492658.jpg'),bytes,jpeg)));
 // an existing file cannot be overwritten (a new cover gets a new name)
 await ok(assertFails(uploadBytes(ref(a,path),bytes,jpeg)));
 // 11-28-2 record photos
 const rp='accounts/alice/activities/a-1/photo-1796212492657-3.jpg';
 await ok(assertSucceeds(uploadBytes(ref(a,rp),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(a,rp),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(b,'accounts/alice/activities/a-1/photo-1796212492657-4.jpg'),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/activities/a-1/photo-1796212492657-100.jpg'),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/activities/a-1/cover-1796212492657.jpg'),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/activities/a-1/photo-1796212492657-5.jpg'),bytes,{contentType:'image/png'})));
 await ok(assertSucceeds(getBytes(ref(a,rp))));
 await ok(assertFails(getBytes(ref(b,rp))));
 await ok(assertSucceeds(deleteObject(ref(a,rp))));
 await ok(assertFails(deleteObject(ref(b,path))));
 await ok(assertSucceeds(deleteObject(ref(a,path))));
 // 11-28-3 프로필 사진: avatar-{time}.jpg in the owner's profile folder, JPEG under 1 MB
 const av='accounts/alice/profile/avatar-1796212492657.jpg';
 await ok(assertSucceeds(uploadBytes(ref(a,av),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(a,av),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(b,'accounts/alice/profile/avatar-1796212492658.jpg'),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(guest,'accounts/alice/profile/avatar-1796212492658.jpg'),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/profile/photo-1796212492658.jpg'),bytes,jpeg)));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/profile/avatar-1796212492658.jpg'),bytes,{contentType:'image/png'})));
 await ok(assertFails(uploadBytes(ref(a,'accounts/alice/profile/avatar-1796212492659.jpg'),new Uint8Array(1024*1024),jpeg)));
 await ok(assertSucceeds(getBytes(ref(a,av))));
 await ok(assertFails(getBytes(ref(b,av))));
 await ok(assertSucceeds(deleteObject(ref(a,av))));
 console.log(n+' storage rule assertions passed');
} finally { await env.cleanup(); }
process.exit(0);
