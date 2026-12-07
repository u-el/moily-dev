/* 11-28-1 사진: shrink a picked photo on the device before it is uploaded (long side 1600px, JPEG 0.82, under 2 MB),
   so uploads stay small and the Storage rules (storage.rules) accept them. */
export const MOILY_PHOTO_MAX_SIDE=1600;
export const MOILY_PHOTO_MAX_BYTES=2*1024*1024;
export const moilyPhotoAccept='image/jpeg,image/png,image/webp,image/heic,image/heif,image/*';

/* The size to draw at: the long side at most `max`, never enlarged. */
export function moilyPhotoSize(width,height,max=MOILY_PHOTO_MAX_SIDE){
 if(!(width>0&&height>0))throw new Error('Invalid image size');
 const scale=Math.min(1,max/Math.max(width,height));
 return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}

/* Storage file name for a new cover; a new name each time, so an old link never shows the new picture from cache. */
export function moilyCoverPath(uid,clubId,now=Date.now()){
 if(!/^[A-Za-z0-9_-]{1,128}$/.test(String(uid))||!/^[A-Za-z0-9_-]{1,100}$/.test(String(clubId)))throw new Error('Invalid photo path');
 return 'accounts/'+uid+'/clubs/'+clubId+'/cover-'+String(Math.floor(now)).padStart(13,'0').slice(-13)+'.jpg';
}

const blobOf=(canvas,quality)=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Image encode failed')),'image/jpeg',quality));

/* File → small JPEG Blob. Phones turn HEIC into JPEG when a page asks for image/*; a format the browser cannot read throws 'moily/photo-unreadable'. */
export async function moilyShrinkPhoto(file,{max=MOILY_PHOTO_MAX_SIDE,doc=globalThis.document}={}){
 if(!file||typeof file.size!=='number'||!file.size)throw Object.assign(new Error('No photo'),{code:'moily/photo-unreadable'});
 if(file.size>40*1024*1024)throw Object.assign(new Error('Photo too large'),{code:'moily/photo-too-large'});
 let bitmap;
 try{bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});}
 catch{throw Object.assign(new Error('Unreadable photo'),{code:'moily/photo-unreadable'});}
 try{
  const size=moilyPhotoSize(bitmap.width,bitmap.height,max),canvas=doc.createElement('canvas');
  canvas.width=size.width;canvas.height=size.height;
  const g=canvas.getContext('2d');g.fillStyle='#FFFFFF';g.fillRect(0,0,size.width,size.height);g.drawImage(bitmap,0,0,size.width,size.height);
  for(const q of [0.82,0.7,0.55]){const out=await blobOf(canvas,q);if(out.size<MOILY_PHOTO_MAX_BYTES)return out;}
  throw Object.assign(new Error('Photo too large'),{code:'moily/photo-too-large'});
 }finally{bitmap.close?.();}
}

/* 11-28-3 프로필 사진: a 512px square (the middle of the photo), JPEG under 1 MB, at accounts/{uid}/profile/avatar-{time}.jpg */
export const MOILY_AVATAR_SIDE=512;
export const MOILY_AVATAR_MAX_BYTES=1024*1024;
export function moilyAvatarPath(uid,now=Date.now()){
 if(!/^[A-Za-z0-9_-]{1,128}$/.test(String(uid)))throw new Error('Invalid photo path');
 return 'accounts/'+uid+'/profile/avatar-'+String(Math.floor(now)).padStart(13,'0').slice(-13)+'.jpg';
}
/* The square to cut from a width x height photo: the largest centred square. */
export function moilySquareCrop(width,height){
 if(!(width>0&&height>0))throw new Error('Invalid image size');
 const side=Math.min(width,height);return {sx:Math.floor((width-side)/2),sy:Math.floor((height-side)/2),side};
}
export async function moilyShrinkAvatar(file,{side=MOILY_AVATAR_SIDE,doc=globalThis.document}={}){
 if(!file||typeof file.size!=='number'||!file.size)throw Object.assign(new Error('No photo'),{code:'moily/photo-unreadable'});
 if(file.size>40*1024*1024)throw Object.assign(new Error('Photo too large'),{code:'moily/photo-too-large'});
 let bitmap;
 try{bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});}
 catch{throw Object.assign(new Error('Unreadable photo'),{code:'moily/photo-unreadable'});}
 try{
  const c=moilySquareCrop(bitmap.width,bitmap.height),out=Math.max(1,Math.min(side,c.side)),canvas=doc.createElement('canvas');
  canvas.width=out;canvas.height=out;
  const g=canvas.getContext('2d');g.fillStyle='#FFFFFF';g.fillRect(0,0,out,out);g.drawImage(bitmap,c.sx,c.sy,c.side,c.side,0,0,out,out);
  for(const q of [0.85,0.72,0.6]){const b=await blobOf(canvas,q);if(b.size<MOILY_AVATAR_MAX_BYTES)return b;}
  throw Object.assign(new Error('Photo too large'),{code:'moily/photo-too-large'});
 }finally{bitmap.close?.();}
}
export const moilyAvatarUrl=profile=>moilyCoverUrl({cover:profile?.photo});

/* 11-28-1b a club cover as shown everywhere (home, club list, club detail): only Firebase Storage links, and the part of the
   photo to keep in view (x, y in % for object-position, 50/50 = centre). */
export const moilyCoverUrl=c=>{const u=c?.cover?.url;return typeof u==='string'&&/^https:\/\/firebasestorage\.googleapis\.com\//.test(u)?u:'';};
const pct=v=>Number.isFinite(v)?Math.min(100,Math.max(0,Math.round(v))):50;
export const moilyCoverPos=cover=>({x:pct(cover?.x),y:pct(cover?.y)});
export function moilyCoverImg(url,cls,pos={x:50,y:50},doc=globalThis.document){
 const i=doc.createElement('img');i.className=cls;i.src=url;i.alt='';i.loading='lazy';i.decoding='async';i.draggable=false;
 const p=moilyCoverPos(pos);i.style.objectPosition=p.x+'% '+p.y+'%';return i;
}

/* 11-28-2 활동기록 사진: up to 10 per record, each {path,url}; files are accounts/{uid}/activities/{id}/photo-{time}-{n}.jpg */
export const MOILY_RECORD_PHOTO_MAX=10;
export function moilyRecordPhotoPath(uid,activityId,now=Date.now(),n=0){
 if(!/^[A-Za-z0-9_-]{1,128}$/.test(String(uid))||!/^[A-Za-z0-9_-]{1,200}$/.test(String(activityId))||!Number.isInteger(n)||n<0||n>99)throw new Error('Invalid photo path');
 return 'accounts/'+uid+'/activities/'+activityId+'/photo-'+String(Math.floor(now)).padStart(13,'0').slice(-13)+'-'+n+'.jpg';
}
/* the record's photos that can be shown (Storage links only), in order */
export const moilyRecordPhotos=a=>(Array.isArray(a?.photos)?a.photos:[]).filter(p=>typeof p?.path==='string'&&moilyCoverUrl({cover:p})).slice(0,MOILY_RECORD_PHOTO_MAX);

/* A plain photo viewer: one photo at a time, 이전 / 다음, 닫기 (Esc too). Uses the native dialog; returns focus to the opener. */
export function moilyPhotoViewer(photos,start=0,{label='사진',doc=globalThis.document}={}){
 const list=photos.filter(p=>moilyCoverUrl({cover:p}));if(!list.length)return null;
 const d=doc.createElement('dialog');if(typeof d.showModal!=='function'){globalThis.open?.(list[Math.min(start,list.length-1)].url,'_blank','noopener');return null;}
 const opener=doc.activeElement;let i=Math.max(0,Math.min(start,list.length-1));
 d.className='moily-photo-viewer';d.setAttribute('aria-label',label);
 const img=doc.createElement('img');img.className='moily-photo-viewer-img';img.decoding='async';
 const count=doc.createElement('p');count.className='moily-photo-viewer-count';count.setAttribute('aria-live','polite');
 const btn=(text,cls,fn)=>{const b=doc.createElement('button');b.type='button';b.className='moily-button moily-button--secondary '+cls;b.textContent=text;b.onclick=fn;return b;};
 const prev=btn('이전','moily-photo-viewer-prev',()=>show(i-1)),next=btn('다음','moily-photo-viewer-next',()=>show(i+1)),close=btn('닫기','moily-photo-viewer-close',()=>d.close());
 const show=n=>{i=(n+list.length)%list.length;img.src=list[i].url;img.alt=label+' '+(i+1)+' / '+list.length;count.textContent=(i+1)+' / '+list.length;};
 const bar=doc.createElement('div');bar.className='moily-photo-viewer-bar';if(list.length>1)bar.append(prev,count,next);else bar.append(count);
 d.append(img,bar,close);
 d.addEventListener('keydown',e=>{if(list.length>1&&e.key==='ArrowLeft'){e.preventDefault();show(i-1);}else if(list.length>1&&e.key==='ArrowRight'){e.preventDefault();show(i+1);}});
 d.addEventListener('click',e=>{if(e.target===d)d.close();});
 d.addEventListener('close',()=>{d.remove();try{opener?.focus?.({preventScroll:true});}catch{}});
 show(i);(doc.querySelector('.moily')||doc.body).append(d);d.showModal();close.focus();
 return d;
}

export function moilyPhotoMessage(e){
 const c=e?.code||'';
 if(c==='moily/photo-unreadable')return '이 사진은 열 수 없어요. JPG나 PNG 사진을 골라 주세요.';
 if(c==='moily/photo-too-large')return '사진이 너무 커요. 다른 사진을 골라 주세요.';
 if(c==='moily/photo-offline')return '사진은 인터넷에 연결된 뒤 올릴 수 있어요.';
 if(c==='storage/unauthorized'||c==='storage/unknown'||c==='storage/bucket-not-found'||c==='storage/project-not-found')return '사진을 올리지 못했어요. 사진 저장소가 아직 준비되지 않았을 수 있어요.';
 if(c==='storage/quota-exceeded')return '사진 저장 공간이 부족해요. 잠시 후 다시 시도해 주세요.';
 if(c==='storage/retry-limit-exceeded'||c==='storage/canceled')return '사진을 올리는 중에 연결이 끊겼어요. 다시 시도해 주세요.';
 return '';
}
