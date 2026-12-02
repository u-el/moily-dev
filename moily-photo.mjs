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

/* 11-28-1b a club cover as shown everywhere (home, club list, club detail): only Firebase Storage links, and the part of the
   photo to keep in view (x, y in % for object-position, 50/50 = centre). */
export const moilyCoverUrl=c=>{const u=c?.cover?.url;return typeof u==='string'&&/^https:\/\/firebasestorage\.googleapis\.com\//.test(u)?u:'';};
const pct=v=>Number.isFinite(v)?Math.min(100,Math.max(0,Math.round(v))):50;
export const moilyCoverPos=cover=>({x:pct(cover?.x),y:pct(cover?.y)});
export function moilyCoverImg(url,cls,pos={x:50,y:50},doc=globalThis.document){
 const i=doc.createElement('img');i.className=cls;i.src=url;i.alt='';i.loading='lazy';i.decoding='async';i.draggable=false;
 const p=moilyCoverPos(pos);i.style.objectPosition=p.x+'% '+p.y+'%';return i;
}

export function moilyPhotoMessage(e){
 const c=e?.code||'';
 if(c==='moily/photo-unreadable')return '이 사진은 열 수 없어요. JPG나 PNG 사진을 골라 주세요.';
 if(c==='moily/photo-too-large')return '사진이 너무 커요. 다른 사진을 골라 주세요.';
 if(c==='storage/unauthorized'||c==='storage/unknown'||c==='storage/bucket-not-found'||c==='storage/project-not-found')return '사진을 올리지 못했어요. 사진 저장소가 아직 준비되지 않았을 수 있어요.';
 if(c==='storage/quota-exceeded')return '사진 저장 공간이 부족해요. 잠시 후 다시 시도해 주세요.';
 if(c==='storage/retry-limit-exceeded'||c==='storage/canceled')return '사진을 올리는 중에 연결이 끊겼어요. 다시 시도해 주세요.';
 return '';
}
