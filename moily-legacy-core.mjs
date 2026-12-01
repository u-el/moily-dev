/* 11-12-1 legacy import core (no Firebase).
   Converts an 오르내림 캘린더 backup ({version:1, records:[…]}, or the bare records array kept in localStorage)
   into a moily backup file, so the 11-11-4 restore flow (moilyParseBackup → planMoilyRestore → restoreMoilyBackup)
   can write it: only missing documents are created, and every id is derived from the legacy record id,
   so importing the same file again adds nothing.
   Decisions (roadmap 11-12, 2026-11-30): file upload first; photos/GPS tracks are not imported (memo notes how many);
   club "오르내림" with 산행·백패킹·먹벙·놀이벙·기타 plus a separate "개인 일정" club (type 등산; renamed from 개인 산행/산행 at the user's request, 2026-12-01); completed records also get
   an activity record and their certified peaks; gear sets are not imported. */

const dateRe=/^\d{4}-\d{2}-\d{2}$/;
const validDate=v=>typeof v==='string'&&dateRe.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const str=(v,n)=>typeof v==='string'?v.normalize('NFC').trim().slice(0,n):typeof v==='number'&&Number.isFinite(v)?String(v).slice(0,n):'';
const legacyId=v=>typeof v==='string'&&/^[A-Za-z0-9-]{1,100}$/.test(v);

/* Legacy category → [club key, activity type key]. Missing category was shown as 개인 산행 in the old app. */
export const moilyLegacyCategories=Object.freeze({
 personal:['personal','hike'],'club-hike':['oreunaerim','hike'],backpacking:['oreunaerim','backpacking'],
 food:['oreunaerim','food'],play:['oreunaerim','play'],'club-other':['oreunaerim','other']
});
export const moilyLegacyClubs=Object.freeze({
 oreunaerim:{name:'오르내림',description:'오르내림 캘린더에서 가져온 기록',color:'#2F6B4F',
  types:{hike:['산행','#2F6B4F'],backpacking:['백패킹','#BCA8E8'],food:['먹벙','#F4D36A'],play:['놀이벙','#A5D8F3'],other:['기타','#9A83C7']}},
 personal:{name:'개인 일정',description:'오르내림 캘린더에서 가져온 개인 일정',color:'#629FC7',
  types:{hike:['등산','#629FC7']}}
});
const typeOrder=['hike','backpacking','food','play','other'];
/* The old app counted certifications only for hike categories (개인 산행, 오르내림 산행, 백패킹). */
const hikeCategories=new Set(['personal','club-hike','backpacking']);
/* Old certification types; a record without one was counted as 섬앤산 by the old app. */
const catalogs={classic:['classic','100대 명산'],plus:['plus','100플러스 명산'],island:['island','섬앤산']};
/* Same id rule as sync.mjs moilyCertificationId, so later in-app certifications of the same peak line up. */
export function moilyLegacyCertificationId(catalogId,targetId){return (catalogId+'__'+targetId).replace(/[\/\s]+/g,'_').slice(0,300);}

/* Legacy detail fields that have no moily field: kept as labelled memo lines. */
const memoDetails=[['type','일정 유형'],['trailhead','들머리'],['waypoints','경유지'],['summit','정상'],['trailEnd','날머리'],
 ['routeType','코스 유형'],['plannedAscent','예상 상승고도 (m)'],['difficulty','난이도'],['parking','주차장'],['vehiclePickup','차량 회수'],
 ['mapUrl','지도 링크'],['overnight','숙박 형태'],['campsite','야영지'],['campBooking','야영 예약'],['waterSource','식수'],
 ['hikeNotes','산행 메모'],['facilityNotes','편의시설'],['parkingNotes','주차 메모'],['junctionNotes','갈림길 메모'],['returnNotes','하산 메모']];

/* "7:30" → "07:30"; anything else → "". */
function meetingTime(v){const m=str(v,5).match(/^(\d{1,2}):([0-5]\d)$/);if(!m||Number(m[1])>23)return '';return m[1].padStart(2,'0')+':'+m[2];}
/* Whole won amount ("30,000", "30000원") or null. */
function budget(v){const s=str(v,40).replace(/[,\s]/g,'').replace(/원$/,'');if(!/^\d{1,10}$/.test(s))return null;const n=Number(s);return n<=1000000000?n:null;}
/* "12.5", "12.5km" → 12.5; else null. */
function distance(v){const m=str(v,20).match(/^(\d{1,6}(?:\.\d+)?)\s*(?:km)?$/i);return m?Math.round(Number(m[1])*100)/100:null;}
/* "5:30", "5시간 30분", "5시간", "90분" → minutes; plain numbers are ambiguous and stay text. */
export function moilyLegacyMinutes(v){
 const s=str(v,40).replace(/\s+/g,'');let m;
 if((m=s.match(/^(\d{1,3}):([0-5]\d)$/)))return Number(m[1])*60+Number(m[2]);
 if((m=s.match(/^(?:(\d{1,3})시간)?(?:(\d{1,4})분)?$/))&&(m[1]||m[2])){const n=Number(m[1]||0)*60+Number(m[2]||0);return n<=10000?n:null;}
 return null;
}
const photoCount=r=>(typeof r.hikePhoto==='string'&&r.hikePhoto?1:0)+(Array.isArray(r.hikeExtraPhotos)?r.hikeExtraPhotos.filter(x=>typeof x==='string'&&x).length:0);
const hasTrack=r=>r.hikeTrack!=null&&r.hikeTrack!==''||(Array.isArray(r.hikePins)&&r.hikePins.length>0);

/* Accepts the old backup file or the bare records array. Throws on anything else. */
export function moilyParseLegacyExport(json){
 const records=Array.isArray(json)?json:json&&typeof json==='object'&&json.version===1&&Array.isArray(json.records)?json.records:null;
 if(!records)throw new Error('Not an oreunaerim backup');
 if(records.length>5000)throw new Error('Too many records');
 return records;
}

/* Legacy records → moily backup file (+ report). Options:
   now: Date used for sortOrder/exportedAt.
   targets: {oreunaerim|personal: {clubId, types:{hike|backpacking|food|play|other: activityTypeId}}} to put records into
   clubs/types the account already has; a club or type not given is created with a legacy-… id. */
export function moilyLegacyBackup(json,{now=new Date(),targets={}}={}){
 const records=moilyParseLegacyExport(json);
 const report={records:records.length,schedules:0,activities:0,certifications:0,byClub:{oreunaerim:0,personal:0},
  skipped:{deleted:0,duplicate:0,invalid:0,noTitle:0,noDate:0},photos:0,tracks:0,certificationsIgnored:0};
 const data={clubs:[],activityTypes:[],customFields:[],goals:[],schedulesV2:[],activities:[],certifications:[],challenges:[]}; // 11-18-4: programs are added on first load from the certifications (moilyChallengesToAdopt)
 const clubIds={},typeIds={},seen=new Set(),certs=new Map(),peakKeys=new Set(),peakNames=new Map();
 const clubFor=key=>{
  if(clubIds[key])return clubIds[key];
  const t=targets[key];if(t&&typeof t.clubId==='string'&&t.clubId)return clubIds[key]=t.clubId;
  const c=moilyLegacyClubs[key],id='legacy-'+key;
  data.clubs.push({id,schemaVersion:2,name:c.name,description:c.description,status:'active',category:'hiking',color:c.color,icon:'mountain',
   isPrimary:false,isFavorite:false,sortOrder:now.getTime()+data.clubs.length});
  return clubIds[key]=id;
 };
 const typeFor=(key,type)=>{
  const k=key+':'+type;if(typeIds[k])return typeIds[k];
  const given=targets[key]?.types?.[type];if(typeof given==='string'&&given)return typeIds[k]=given;
  const clubId=clubFor(key),[name,color]=moilyLegacyClubs[key].types[type],id=clubId+'-'+type;
  data.activityTypes.push({id,schemaVersion:2,clubId,name,color,icon:'mountain',templateId:'hiking',sortOrder:typeOrder.indexOf(type),isHidden:false});
  return typeIds[k]=id;
 };
 /* Duplicates are judged in file order (the first copy wins); then oldest first, so the earliest record of a peak earns its certification. */
 const unique=[];
 for(const r of records){
  if(!r||typeof r!=='object'||!legacyId(r.id)){report.skipped.invalid++;continue;}
  if(seen.has(r.id)){report.skipped.duplicate++;continue;}seen.add(r.id);unique.push(r);
 }
 const rows=unique.map((r,i)=>({r,i})).sort((a,b)=>str(a.r.start,10).localeCompare(str(b.r.start,10))||a.i-b.i);
 for(const {r} of rows){
  if(r.deleted===true){report.skipped.deleted++;continue;}
  const title=str(r.name,200);if(!title){report.skipped.noTitle++;continue;}
  const startDate=str(r.start,10);if(!validDate(startDate)){report.skipped.noDate++;continue;}
  const end=str(r.end,10),endDate=validDate(end)&&end>=startDate?end:startDate;
  const [clubKey,typeKey]=moilyLegacyCategories[r.category]||moilyLegacyCategories.personal;
  const clubId=clubFor(clubKey),activityTypeId=typeFor(clubKey,typeKey);
  const done=r.status==='done'||r.status==='certified';
  const catalog=catalogs[r.certificationType||'island']||null;
  const photos=photoCount(r),track=hasTrack(r);report.photos+=photos;if(track)report.tracks++;
  const money=budget(r.budget);
  const memo=[str(r.memo,3000),str(r.notice,1000)&&'공지: '+str(r.notice,1000),
   ...memoDetails.map(([k,label])=>str(r[k],600)&&label+': '+str(r[k],600)),
   money===null&&str(r.budget,100)&&'예산: '+str(r.budget,100),
   photos||track?'오르내림 캘린더의 '+[photos&&'사진 '+photos+'장',track&&'GPS 경로'].filter(Boolean).join(', ')+(track?'는':'은')+' 가져오지 않았어요.':''
  ].filter(Boolean).join('\n').slice(0,3000);
  const id='legacy-'+r.id;
  data.schedulesV2.push({id,schemaVersion:2,clubId,activityTypeId,title,status:done?'completed':'planned',startDate,endDate,startAt:null,endAt:null,
   location:str(r.region,300),participants:str(r.people,1000),transport:str(r.transport,100),budget:money,memo,
   gear:Array.isArray(r.gear)?r.gear.map(g=>str(g?.label,80)).filter(Boolean).slice(0,50).join(', ').slice(0,3000):'',
   customValues:{startTime:'',endTime:'',meetingTime:meetingTime(r.meetingTime),meetingPlace:str(r.meetingPlace,300),organizer:str(r.host,300),
    lodging:str(r.lodging,300),lodgingType:'',certificationType:catalog&&r.certificationType?catalog[1]:'',certificationTarget:catalog&&r.certificationType?(str(r.peakNames,300)||(Array.isArray(r.certified)?r.certified.map(p=>str(p,100)).filter(Boolean).join(' · ').slice(0,300):'')):'',
    goalId:'',distance:str(r.distance,300),duration:str(r.estimatedTime,300),route:str(r.routeType,300),court:''},
   sourceId:'legacy:'+r.id});
  report.schedules++;report.byClub[clubKey]++;
  const peaks=Array.isArray(r.certified)?[...new Set(r.certified.map(p=>str(p,200)).filter(Boolean))]:[];
  if(!done){report.certificationsIgnored+=peaks.length;continue;}
  const activityId=id+'-done',completedAt={$time:new Date(endDate+'T12:00:00').toISOString()};
  const minutes=moilyLegacyMinutes(r.actualTime);
  const review=[str(r.actualRoute,1000)&&'실제 코스: '+str(r.actualRoute,1000),str(r.actualAscent,40)&&'실제 상승고도: '+str(r.actualAscent,40)+'m',
   minutes===null&&str(r.actualTime,40)&&'실제 소요시간: '+str(r.actualTime,40),distance(r.actualDistance)===null&&str(r.actualDistance,40)&&'실제 거리: '+str(r.actualDistance,40)].filter(Boolean).join('\n').slice(0,3000);
  data.activities.push({id:activityId,schemaVersion:2,clubId,activityTypeId,completedAt,scheduleId:id,actualDistance:distance(r.actualDistance),
   actualDuration:minutes,actualCost:null,review,attachmentIds:[],customValues:{completedDate:endDate},status:'completed'});
  report.activities++;
  /* Same rule as the old app's countCertifiedPeaks: only hike categories count; a peak linked to a catalog entry
     (bacLinks) counts once per entry, otherwise once per name and region, so 가야산 in 경상 and in 충남 are two peaks.
     The first place a name appears keeps the bare name (as earlier imports did); another region of it gets "이름(지역)". */
  if(!catalog||!hikeCategories.has(r.category||'personal')){report.certificationsIgnored+=peaks.length;continue;}
  const region=str(r.region,200).replace(/\s+/g,' ');
  for(const name of peaks){
   const link=Array.isArray(r.bacLinks)?r.bacLinks.find(x=>x&&x.point===name&&typeof x.id==='string'&&x.id.startsWith(catalog[0]+':')):null;
   const nameKey=catalog[0]+'|'+name,known=peakNames.get(nameKey);
   let key;
   if(link)key=catalog[0]+'|id:'+link.id;
   else{
    /* A record without a region adds no region of its own (old app), so it never makes a second peak of a known name;
       and a name seen only without a region absorbs the first region given for it. */
    if(!region){if(known)continue;key=nameKey+'@';}
    else{key=nameKey+'@'+region;if(known&&!peakKeys.has(key)&&known.size===1&&known.has(nameKey+'@')){known.delete(nameKey+'@');known.add(key);peakKeys.add(key);continue;}}
   }
   if(peakKeys.has(key))continue;
   const names=known||new Set();
   const area=link?.id.slice(catalog[0].length+1).match(/\(([^)]+)\)$/)?.[1]||region.split(' ').slice(0,2).join(' ');
   const targetId=names.size===0?name:name+'('+(area||names.size+1)+')';
   names.add(key);peakNames.set(nameKey,names);peakKeys.add(key);
   const cid=moilyLegacyCertificationId(catalog[0],targetId);
   if(certs.has(cid))continue;
   certs.set(cid,{id:cid,schemaVersion:2,catalogId:catalog[0],targetId,status:'valid',activityId,certifiedAt:completedAt,clubId});
  }
 }
 data.certifications=[...certs.values()];report.certifications=data.certifications.length;
 return {app:'moily',kind:'backup',format:1,exportedAt:now.toISOString(),source:'oreunaerim-calendar',
  counts:Object.fromEntries(Object.entries(data).map(([c,l])=>[c,l.length])),profile:null,preferences:null,data,report};
}
