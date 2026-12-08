/* 11-30-1 공지사항: rules-matching checks and ordering, no Firebase here (sync.mjs writes, screens read).
   notices/{id}: {id, title ≤40, body ≤2000 (plain text), pinned, status draft|published, version, createdAt, updatedAt, publishedAt (null while draft), authorId}
   Only accounts with an admins/{uid} document (added in the Firebase console) may write; signed-in members read published ones. */
export const MOILY_NOTICE_LIMITS=Object.freeze({title:40,body:2000});
export const moilyNoticeIdPattern=/^[A-Za-z0-9_-]{1,64}$/;
const text=v=>typeof v==='string'?v.replace(/\r\n?/g,'\n').trim():'';
/* The fields a draft may change, cleaned; throws on what the rules would refuse. */
export function moilyNoticeDraft(d){
 const title=text(d?.title).replace(/\s+/g,' '),body=text(d?.body);
 if(!title)throw Object.assign(new Error('Title required'),{code:'moily/notice-title'});
 if(title.length>MOILY_NOTICE_LIMITS.title)throw Object.assign(new Error('Title too long'),{code:'moily/notice-title-long'});
 if(!body)throw Object.assign(new Error('Body required'),{code:'moily/notice-body'});
 if(body.length>MOILY_NOTICE_LIMITS.body)throw Object.assign(new Error('Body too long'),{code:'moily/notice-body-long'});
 return {title,body,pinned:d?.pinned===true};
}
const ms=v=>v?.toMillis?.()??(v instanceof Date?v.getTime():typeof v==='number'?v:0);
/* Members' list: published only, pinned first, then newest. Admins also see drafts (drafts first). */
export function moilySortNotices(list,{admin=false}={}){
 return (list||[]).filter(n=>n&&(admin||n.status==='published')).sort((a,b)=>
  (admin?Number(b.status==='draft')-Number(a.status==='draft'):0)||Number(b.pinned===true)-Number(a.pinned===true)
  ||ms(b.publishedAt||b.updatedAt)-ms(a.publishedAt||a.updatedAt)||String(a.id).localeCompare(String(b.id)));
}
/* New-notice dot: a published notice newer than the last one this device opened the list at (nothing seen yet → only the last 30 days count). */
export function moilyNoticeUnread(list,lastSeen,now=Date.now()){
 const since=Number(lastSeen)>0?Number(lastSeen):now-30*24*3600*1000;
 return (list||[]).filter(n=>n?.status==='published'&&ms(n.publishedAt)>since).length;
}
export const moilyNoticeSeenKey=uid=>'moily.noticeSeen.'+uid;
