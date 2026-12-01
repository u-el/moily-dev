/* 11-11-4 data management core (no Firebase): calendar export (.ics) and backup file format. */
const dateRe=/^\d{4}-\d{2}-\d{2}$/,timeRe=/^([01]\d|2[0-3]):[0-5]\d$/;
const validDate=v=>typeof v==='string'&&dateRe.test(v)&&!isNaN(new Date(v+'T00:00:00Z'));
const text=v=>typeof v==='string'?v.trim():'';

/* ---------- iCalendar ---------- */
export function icsEscape(v){return String(v).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');}
/* Fold content lines at 75 octets without splitting UTF-8 characters (RFC 5545 3.1). */
export function icsFold(line){
 const enc=new TextEncoder(),out=[];let cur='',size=0,limit=75;
 for(const ch of line){const n=enc.encode(ch).length;if(size+n>limit){out.push(cur);cur=' ';size=1;limit=75;}cur+=ch;size+=n;}
 out.push(cur);return out.join('\r\n');
}
const compactDate=d=>d.replace(/-/g,'');
const nextDay=d=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+1);return x.toISOString().slice(0,10);};
const utcStamp=date=>date.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
/* Local wall time (the viewer's time zone) to a UTC iCalendar stamp. */
const localStamp=(day,time)=>utcStamp(new Date(day+'T'+time+':00'));

export function moilyExportSchedules(data,{scope='upcoming',clubId='',today}={}){
 const clubs=new Map((data.clubs||[]).filter(c=>!c.deletedAt&&c.status!=='trashed').map(c=>[c.id,c]));
 return (data.schedules||[]).filter(s=>!s.deletedAt&&s.status!=='cancelled'&&clubs.has(s.clubId)&&validDate(s.startDate)
  &&(!clubId||s.clubId===clubId)&&(scope==='all'||(s.status==='planned'&&(validDate(s.endDate)?s.endDate:s.startDate)>=today)))
  .sort((a,b)=>a.startDate.localeCompare(b.startDate)||String(a.id).localeCompare(String(b.id)));
}

export function moilyIcs(schedules,data,{includeMemo=false,now=new Date()}={}){
 const clubs=new Map((data.clubs||[]).map(c=>[c.id,c])),types=new Map((data.activityTypes||[]).map(t=>[t.id,t]));
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//moily//calendar export//KO','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:moily 일정'];
 for(const s of schedules){
  const cv=s.customValues||{},start=s.startDate,end=validDate(s.endDate)&&s.endDate>=start?s.endDate:start;
  const st=timeRe.test(cv.startTime||'')?cv.startTime:'',et=timeRe.test(cv.endTime||'')?cv.endTime:'';
  lines.push('BEGIN:VEVENT','UID:'+icsEscape(s.id)+'@moily','DTSTAMP:'+utcStamp(now));
  if(st){
   lines.push('DTSTART:'+localStamp(start,st));
   const endAt=et&&(end>start||et>st)?new Date(end+'T'+et+':00'):new Date(new Date(start+'T'+st+':00').getTime()+3600000);
   lines.push('DTEND:'+utcStamp(endAt));
  }else lines.push('DTSTART;VALUE=DATE:'+compactDate(start),'DTEND;VALUE=DATE:'+compactDate(nextDay(end)));
  lines.push('SUMMARY:'+icsEscape(text(s.title)||'일정'));
  if(text(s.location))lines.push('LOCATION:'+icsEscape(text(s.location)));
  const desc=[[clubs.get(s.clubId)?.name,types.get(s.activityTypeId)?.name].map(text).filter(Boolean).join(' · ')];
  if(timeRe.test(cv.meetingTime||'')||text(cv.meetingPlace))desc.push('모임: '+[timeRe.test(cv.meetingTime||'')?cv.meetingTime:'',text(cv.meetingPlace)].filter(Boolean).join(' '));
  if(includeMemo&&text(s.memo))desc.push(text(s.memo));
  const d=desc.filter(Boolean).join('\n');if(d)lines.push('DESCRIPTION:'+icsEscape(d));
  lines.push('STATUS:CONFIRMED','END:VEVENT');
 }
 lines.push('END:VCALENDAR');
 return lines.map(icsFold).join('\r\n')+'\r\n';
}

/* ---------- Backup file ---------- */
export const moilyBackupCollections=Object.freeze(['clubs','activityTypes','customFields','goals','schedulesV2','activities','certifications','challenges']);
/* Same key sets the Firestore rules accept on create. */
export const moilyBackupKeys=Object.freeze({
 clubs:['name','status','description','category','color','icon','region','joinedAt','isPrimary','isFavorite','sortOrder'],
 activityTypes:['clubId','name','color','icon','templateId','sortOrder','isHidden'],
 customFields:['clubId','activityTypeId','label','type','required','options','sortOrder','status'],
 goals:['clubId','title','targetValue','status','metricType','baseline','unit','period','displayType','achievedAt','achievementSnapshot'],
 schedulesV2:['clubId','activityTypeId','title','status','startAt','endAt','startDate','endDate','location','participants','transport','budget','memo','gear','customValues','recurrence','sourceId'],
 activities:['clubId','activityTypeId','completedAt','scheduleId','actualDistance','actualDuration','actualCost','review','attachmentIds','customValues','status'],
 certifications:['catalogId','targetId','status','activityId','certifiedAt','clubId'],
 challenges:['field','templateId','catalogId','title','goal','sortOrder','status']
});
/* Firestore document ids: no slash, not . or .., not __reserved__ (ids like classic__북한산 are valid). */
const validId=v=>typeof v==='string'&&v.length>=1&&v.length<=200&&!v.includes('/')&&v!=='.'&&v!=='..'&&!/^__.*__$/.test(v);
const isTimestamp=v=>v&&typeof v==='object'&&typeof v.toDate==='function'&&Number.isFinite(v.seconds);
/* Firestore values → JSON; timestamps become {"$time": ISO}. */
export function moilyToJson(v){
 if(isTimestamp(v))return {$time:v.toDate().toISOString()};
 if(v instanceof Date)return {$time:v.toISOString()};
 if(Array.isArray(v))return v.map(moilyToJson);
 if(v&&typeof v==='object'){const o={};for(const [k,x] of Object.entries(v))if(x!==undefined)o[k]=moilyToJson(x);return o;}
 return v;
}
/* JSON → Firestore values using the given timestamp factory (ISO string → Timestamp). */
export function moilyFromJson(v,toTime){
 if(Array.isArray(v))return v.map(x=>moilyFromJson(x,toTime));
 if(v&&typeof v==='object'){
  const keys=Object.keys(v);
  if(keys.length===1&&keys[0]==='$time'){const d=new Date(v.$time);if(typeof v.$time!=='string'||isNaN(d))throw new Error('Bad time');return toTime(d);}
  const o={};for(const [k,x] of Object.entries(v))o[k]=moilyFromJson(x,toTime);return o;
 }
 return v;
}
export function moilyBackupFile(docs,{profile=null,preferences=null,now=new Date()}={}){
 const data={};for(const c of moilyBackupCollections)data[c]=(docs[c]||[]).map(moilyToJson);
 return {app:'moily',kind:'backup',format:1,exportedAt:now.toISOString(),counts:Object.fromEntries(moilyBackupCollections.map(c=>[c,data[c].length])),profile:profile?moilyToJson({nickname:profile.nickname,interests:profile.interests}):null,preferences:preferences?moilyToJson(preferences):null,data};
}
/* Validate a parsed backup and keep only restorable, live documents with allowed keys. Throws on a file that is not a moily backup. */
export function moilyParseBackup(json){
 if(!json||json.app!=='moily'||json.kind!=='backup'||json.format!==1||!json.data||typeof json.data!=='object')throw new Error('Not a moily backup');
 const out={},skipped={};
 for(const c of moilyBackupCollections){
  const list=Array.isArray(json.data[c])?json.data[c]:[];out[c]=[];skipped[c]=0;const seen=new Set();
  for(const d of list){
   if(!d||typeof d!=='object'||!validId(d.id)||seen.has(d.id)||d.deletedAt!=null||d.schemaVersion!==2){skipped[c]++;continue;}
   seen.add(d.id);const x={id:d.id};for(const k of moilyBackupKeys[c])if(k in d&&d[k]!==undefined)x[k]=d[k];out[c].push(x);
  }
  if(out[c].length>5000)throw new Error('Too many documents');
 }
 return {exportedAt:typeof json.exportedAt==='string'?json.exportedAt:'',data:out,skipped};
}
