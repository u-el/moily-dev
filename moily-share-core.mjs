/* 11-10 share logic without Firebase: snapshots, change detection, legacy link decoding and token handling.
   Used by sync.mjs and the public share page; unit tested in tests/moily-share.test.mjs. */
export const moilyShareIdPattern=/^[A-Za-z0-9_-]{32,64}$/;
export const moilyShareTokenPattern=/^[A-Za-z0-9_-]{10,6500}$/;
const moilyTime=x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x||'');

/* Owner side: what a link shows. Participants, budget, gear and club name are never shared. */
export function moilyShareSnapshot(schedule,typeName,includeMemo){
 const cv=schedule.customValues||{},s=(v,n)=>String(v??'').trim().slice(0,n);
 return {title:s(schedule.title,200),startDate:schedule.startDate,endDate:schedule.endDate&&schedule.endDate>=schedule.startDate?schedule.endDate:schedule.startDate,startTime:s(cv.startTime,5),endTime:s(cv.endTime,5),location:s(schedule.location,300),meetingTime:s(cv.meetingTime,5),meetingPlace:s(cv.meetingPlace,300),transport:s(schedule.transport,100),memo:includeMemo?s(schedule.memo,3000):'',activityTypeName:s(typeName,200)};
}
const shareFields=['title','startDate','endDate','startTime','endTime','location','meetingTime','meetingPlace','transport','memo','activityTypeName'];
export const moilyShareChanged=(a,b)=>shareFields.some(k=>(a?.[k]??'')!==(b?.[k]??''));
/* Older links have no includeMemo flag: a non-empty shared memo means the memo was included. */
export const moilyShareIncludesMemo=share=>typeof share?.includeMemo==='boolean'?share.includeMemo:!!share?.snapshot?.memo;

/* Recipient side: fields copied into a schedule on import/apply. Invalid times are dropped; a shared memo only appears when non-empty. */
export function moilySharedFields(s){
 const startTime=moilyTime(s.startTime)?s.startTime:'',endTime=startTime&&moilyTime(s.endTime)&&!(s.startDate===s.endDate&&s.endTime<startTime)?s.endTime:'';
 return {title:s.title,startDate:s.startDate,endDate:s.endDate,startTime,endTime,location:s.location||'',meetingTime:moilyTime(s.meetingTime)?s.meetingTime:'',meetingPlace:s.meetingPlace||'',transport:s.transport||'',...(s.memo?{memo:s.memo}:{})};
}

/* Legacy calendar links: short (#s=<10 chars>, shares/{id}), packed (#s=<base64url JSON>) or #schedule=<JSON>. */
const legacyCategories={personal:'개인 산행','club-hike':'오르내림 산행',backpacking:'오르내림 백패킹',food:'오르내림 먹벙',play:'오르내림 놀이벙','club-other':'오르내림 기타'};
const legacyCertifications={classic:'100대 명산',plus:'100플러스 명산',island:'섬앤산'};
const legacyDetails=[['type','일정 유형'],['trailhead','들머리'],['waypoints','경유지'],['summit','정상'],['trailEnd','날머리'],['routeType','코스 유형'],['distance','거리 (km)'],['estimatedTime','예상 소요시간'],['plannedAscent','예상 상승고도 (m)'],['difficulty','난이도'],['parking','주차장'],['vehiclePickup','차량 회수'],['mapUrl','지도 링크']];
export function moilyLegacyToken(json){const bytes=new TextEncoder().encode(json);let b='';for(let i=0;i<bytes.length;i+=0x8000)b+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function legacyBase64(value){const b=atob(value.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((value.length+3)%4));return new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0)));}
export function moilyLegacyShare(data){
 if(data?.v!==1||typeof data.id!=='string'||!/^[a-f0-9-]{36}$/.test(data.id)||!data.record||typeof data.record!=='object')return null;
 const r=data.record,str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'',date=v=>{const x=str(v,10);return /^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x?x:'';};
 const title=str(r.name,200);if(!title)return null;
 const startDate=date(r.start),end=date(r.end),endDate=startDate&&end>=startDate?end:startDate;
 const memo=legacyDetails.map(([k,label])=>str(r[k],600)?label+': '+str(r[k],600):'').filter(Boolean).join('\n').slice(0,3000);
 const certificationType=legacyCertifications[r.certificationType]||'';
 return {kind:'legacy',sourceId:'legacy:'+data.id,version:null,fromName:typeof data.from==='string'?data.from.normalize('NFC').replace(/\s+/g,' ').trim().slice(0,20):'',
  snapshot:{title,startDate,endDate,startTime:'',endTime:'',location:str(r.region,300),meetingTime:moilyTime(str(r.meetingTime,5))?str(r.meetingTime,5):'',meetingPlace:str(r.meetingPlace,300),transport:str(r.transport,100),memo,activityTypeName:legacyCategories[r.category]||''},
  extra:{gear:Array.isArray(r.gear)?r.gear.map(g=>str(g?.label,80)).filter(Boolean).slice(0,25).join(', '):'',certificationType,certificationTarget:certificationType?str(r.peakNames,300):''}};
}
/* Token kinds: 10 alphanumerics = legacy short id, 32-64 = V2 share id, longer = packed legacy payload. */
export function moilyShareTokenKind(token){
 if(typeof token!=='string'||!moilyShareTokenPattern.test(token))return null;
 if(token.length===10)return /^[A-Za-z0-9]{10}$/.test(token)?'legacy-short':null;
 if(token.length>=32&&token.length<=64)return 'v2';
 return token.length>64?'legacy-packed':null;
}
export function moilyDecodeLegacyToken(token){try{return moilyLegacyShare(JSON.parse(legacyBase64(token)));}catch{return null;}}
/* Share page hash → token. Messengers may append punctuation or spaces after a link. */
export function moilyShareTokenFromHash(hash){
 if(typeof hash!=='string'||hash.length>6600)return '';
 if(hash.startsWith('#s='))return hash.slice(3).replace(/[^A-Za-z0-9_-].*$/s,'');
 if(hash.startsWith('#schedule=')){try{return moilyLegacyToken(decodeURIComponent(hash.slice(10)));}catch{return '';}}
 return hash.slice(1).replace(/[^A-Za-z0-9_-].*$/s,'');
}
