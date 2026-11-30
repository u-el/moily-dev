import assert from 'node:assert/strict';
import {moilyLegacyBackup,moilyParseLegacyExport,moilyLegacyMinutes,moilyLegacyCertificationId} from '../moily-legacy-core.mjs';
import {moilyParseBackup} from '../moily-data-core.mjs';
let n=0;const ok=f=>{f();n++;};
const uuid=k=>'00000000-0000-4000-8000-'+String(k).padStart(12,'0');
/* Synthetic 오르내림 캘린더 backup covering every category, status and odd field the old app could save. */
const records=[
 {id:uuid(1),category:'club-hike',name:'북한산 정기 산행',region:'서울',start:'2026-03-14',end:'2026-03-14',status:'certified',certificationType:'classic',
  certified:['북한산','북한산'],peakNames:'북한산',people:'8명',transport:'대중교통',budget:'30,000원',memo:'우이동 집결',notice:'우천 시 취소',
  meetingTime:'7:30',meetingPlace:'우이역',host:'산대장',trailhead:'우이동',summit:'백운대',distance:'9.5',estimatedTime:'5시간',routeType:'원점회귀',
  actualDistance:'10.2km',actualTime:'5시간 40분',actualRoute:'우이동-백운대-우이동',actualAscent:'780',
  gear:[{label:'등산화',checked:true},{label:'식수',checked:false}],hikePhoto:'data:image/jpeg;base64,AAAA',hikeExtraPhotos:['data:image/jpeg;base64,BBBB'],hikeTrack:{points:[]}},
 {id:uuid(2),category:'backpacking',name:'굴업도 백패킹',start:'2026-05-02',end:'2026-05-03',status:'done',certificationType:'island',certified:['굴업도'],budget:'미정',actualTime:'6'},
 {id:uuid(3),category:'food',name:'뒤풀이',start:'2026-05-03',status:'planned',certified:['남산']},
 {id:uuid(4),category:'play',name:'볼링',start:'2026-06-01',end:'2026-05-30',status:'planned'},
 {id:uuid(5),category:'club-other',name:'정기 총회',start:'2026-07-01',status:'planned'},
 {id:uuid(6),name:'혼산 관악산',start:'2026-02-01',status:'done',peakNames:'관악산',certified:['관악산']},
 {id:uuid(7),category:'personal',name:'북한산 다시',start:'2026-09-01',status:'certified',certificationType:'classic',certified:['북한산']},
 {id:uuid(8),category:'club-hike',name:'미정 산행',start:'',status:'planned'},
 {id:uuid(9),category:'club-hike',name:'',start:'2026-01-01'},
 {id:uuid(10),category:'club-hike',name:'지운 일정',start:'2026-01-02',deleted:true},
 {id:uuid(1),category:'club-hike',name:'중복',start:'2026-01-03'},
 {id:'bad/id',name:'잘못된 id',start:'2026-01-04'},
 null,
 {id:uuid(11),category:'club-hike',name:'인증 미정',start:'2026-10-10',status:'done',certificationType:'undecided',certified:['도봉산']}
];
const file={version:1,records};
const now=new Date('2026-11-30T09:00:00Z');
const out=moilyLegacyBackup(file,{now});
const d=out.data,byId=(c,id)=>d[c].find(x=>x.id===id);

// ---------- File detection ----------
ok(()=>assert.throws(()=>moilyParseLegacyExport({app:'moily'}),/Not an oreunaerim backup/));
ok(()=>assert.throws(()=>moilyParseLegacyExport({version:2,records:[]})));
ok(()=>assert.equal(moilyParseLegacyExport(records).length,records.length));
ok(()=>assert.equal(moilyLegacyBackup([]).report.schedules,0));

// ---------- Report ----------
ok(()=>assert.deepEqual(out.report.skipped,{deleted:1,duplicate:1,invalid:2,noTitle:1,noDate:1}));
ok(()=>assert.equal(out.report.schedules,8));
ok(()=>assert.deepEqual(out.report.byClub,{oreunaerim:6,personal:2}));
ok(()=>assert.equal(out.report.activities,5)); // done/certified: records 1, 2, 6, 7, 11
ok(()=>assert.equal(out.report.photos,2));
ok(()=>assert.equal(out.report.tracks,1));
ok(()=>assert.equal(out.report.certificationsIgnored,2)); // planned 남산 + undecided 도봉산

// ---------- Clubs and activity types: only what is used ----------
ok(()=>assert.deepEqual(d.clubs.map(c=>[c.id,c.name]),[['legacy-personal','개인 일정'],['legacy-oreunaerim','오르내림']]));
ok(()=>assert.equal(d.activityTypes.find(x=>x.id==='legacy-personal-hike').name,'등산'));
ok(()=>assert.deepEqual(d.activityTypes.map(t=>t.id).sort(),['legacy-oreunaerim-backpacking','legacy-oreunaerim-food','legacy-oreunaerim-hike','legacy-oreunaerim-other','legacy-oreunaerim-play','legacy-personal-hike']));
ok(()=>assert.ok(d.clubs.every(c=>c.status==='active'&&c.category==='hiking'&&/^#[0-9A-F]{6}$/i.test(c.color))));

// ---------- Schedule mapping ----------
const s1=byId('schedulesV2','legacy-'+uuid(1));
ok(()=>assert.equal(s1.clubId,'legacy-oreunaerim'));
ok(()=>assert.equal(s1.activityTypeId,'legacy-oreunaerim-hike'));
ok(()=>assert.equal(s1.status,'completed'));
ok(()=>assert.equal(s1.sourceId,'legacy:'+uuid(1)));
ok(()=>assert.equal(s1.budget,30000));
ok(()=>assert.equal(s1.gear,'등산화, 식수'));
ok(()=>assert.equal(s1.customValues.meetingTime,'07:30'));
ok(()=>assert.equal(s1.customValues.certificationType,'100대 명산'));
ok(()=>assert.equal(s1.customValues.organizer,'산대장'));
ok(()=>assert.ok(s1.memo.startsWith('우이동 집결\n공지: 우천 시 취소')));
ok(()=>assert.ok(s1.memo.includes('들머리: 우이동')&&s1.memo.includes('정상: 백운대')));
ok(()=>assert.ok(s1.memo.endsWith('사진 2장, GPS 경로는 가져오지 않았어요.')));
const s2=byId('schedulesV2','legacy-'+uuid(2));
ok(()=>assert.equal(s2.budget,null));
ok(()=>assert.ok(s2.memo.includes('예산: 미정')));
ok(()=>assert.equal(s2.endDate,'2026-05-03'));
ok(()=>assert.equal(byId('schedulesV2','legacy-'+uuid(4)).endDate,'2026-06-01')); // end before start → one day
ok(()=>assert.equal(byId('schedulesV2','legacy-'+uuid(6)).clubId,'legacy-personal')); // no category → 개인 일정
ok(()=>assert.equal(byId('schedulesV2','legacy-'+uuid(5)).activityTypeId,'legacy-oreunaerim-other'));

// ---------- Activities ----------
const a1=byId('activities','legacy-'+uuid(1)+'-done');
ok(()=>assert.equal(a1.scheduleId,s1.id));
ok(()=>assert.equal(a1.actualDistance,10.2));
ok(()=>assert.equal(a1.actualDuration,340));
ok(()=>assert.ok(a1.review.includes('실제 코스: 우이동-백운대-우이동')&&a1.review.includes('실제 상승고도: 780m')));
ok(()=>assert.equal(new Date(a1.completedAt.$time).getTime(),new Date('2026-03-14T12:00:00').getTime()));
const a2=byId('activities','legacy-'+uuid(2)+'-done');
ok(()=>assert.equal(a2.actualDuration,null));
ok(()=>assert.ok(a2.review.includes('실제 소요시간: 6'))); // a bare number is ambiguous: kept as text
ok(()=>assert.equal(a2.customValues.completedDate,'2026-05-03'));
ok(()=>assert.equal(byId('activities','legacy-'+uuid(3)+'-done'),undefined)); // planned → no activity

// ---------- Certifications ----------
ok(()=>assert.deepEqual(d.certifications.map(c=>c.id).sort(),['classic__북한산','island__관악산','island__굴업도']));
const c1=byId('certifications','classic__북한산');
ok(()=>assert.equal(c1.activityId,a1.id)); // earliest record wins; the September repeat adds nothing
ok(()=>assert.equal(c1.status,'valid'));
ok(()=>assert.equal(byId('certifications','island__관악산').clubId,'legacy-personal'));
ok(()=>assert.equal(moilyLegacyCertificationId('classic','북한산 백운대'),'classic__북한산_백운대'));

// ---------- Peak identity as the old app counted it (user report: 100대 명산 97 instead of 100) ----------
{
 const peaks=moilyLegacyBackup({version:1,records:[
  {id:uuid(101),category:'club-hike',name:'가야산 경상',region:'경북 성주',start:'2025-01-01',status:'done',certificationType:'classic',certified:['가야산']},
  {id:uuid(102),category:'personal',name:'가야산 충남',region:'충남 서산',start:'2025-02-01',status:'done',certificationType:'classic',certified:['가야산']},
  {id:uuid(103),category:'personal',name:'가야산 다시',region:'경북 성주',start:'2025-03-01',status:'done',certificationType:'classic',certified:['가야산']},
  {id:uuid(104),category:'personal',name:'지역 없음',start:'2025-04-01',status:'done',certificationType:'classic',certified:['가야산','덕유산']},
  {id:uuid(105),category:'personal',name:'덕유산 지역',region:'전북 무주',start:'2025-05-01',status:'done',certificationType:'classic',certified:['덕유산']},
  {id:uuid(106),category:'club-hike',name:'연결 1',region:'서울',start:'2025-06-01',status:'done',certificationType:'classic',certified:['백운대'],bacLinks:[{point:'백운대',id:'classic:북한산'}]},
  {id:uuid(107),category:'club-hike',name:'연결 2',region:'경기',start:'2025-07-01',status:'done',certificationType:'classic',certified:['북한산'],bacLinks:[{point:'북한산',id:'classic:북한산'}]},
  {id:uuid(108),category:'food',name:'먹벙',region:'서울',start:'2025-08-01',status:'done',certificationType:'classic',certified:['남산']}
 ]});
 const ids=peaks.data.certifications.map(c=>c.id).sort();
 ok(()=>assert.deepEqual(ids,['classic__가야산','classic__가야산(충남_서산)','classic__덕유산','classic__백운대'])); // 4 peaks, as the old app counts
 ok(()=>assert.equal(peaks.data.certifications.find(c=>c.id==='classic__가야산(충남_서산)').targetId,'가야산(충남 서산)'));
 ok(()=>assert.equal(peaks.report.certificationsIgnored,1)); // 먹벙 is not a hike category
 ok(()=>assert.equal(peaks.data.schedulesV2.find(s=>s.title==='지역 없음').customValues.certificationTarget,'가야산 · 덕유산')); // certified list when peakNames is empty
}

// ---------- Duration parsing ----------
ok(()=>assert.deepEqual(['5:30','5시간 30분','5시간','90분','6','반나절',''].map(moilyLegacyMinutes),[330,330,300,90,null,null,null]));

// ---------- Existing clubs/types as targets ----------
const into=moilyLegacyBackup(file,{now,targets:{oreunaerim:{clubId:'my-club',types:{hike:'my-hike'}}}});
ok(()=>assert.deepEqual(into.data.clubs.map(c=>c.id),['legacy-personal']));
ok(()=>assert.equal(into.data.schedulesV2.find(s=>s.title==='북한산 정기 산행').activityTypeId,'my-hike'));
ok(()=>assert.equal(into.data.activityTypes.find(t=>t.id==='my-club-food').clubId,'my-club'));

// ---------- The result is a valid moily backup that the restore flow keeps whole ----------
const parsed=moilyParseBackup(JSON.parse(JSON.stringify(out)));
ok(()=>assert.ok(Object.values(parsed.skipped).every(x=>x===0)));
ok(()=>assert.deepEqual(Object.fromEntries(Object.entries(parsed.data).map(([c,l])=>[c,l.length])),out.counts));
ok(()=>assert.equal(parsed.data.schedulesV2.find(s=>s.id===s1.id).sourceId,s1.sourceId));
ok(()=>assert.ok(parsed.data.schedulesV2.every(s=>/^[-\w]+$/.test(s.id)&&/^[-A-Za-z0-9_:.]{1,200}$/.test(s.sourceId))));

// ---------- Same file twice → same ids (restore then adds nothing) ----------
const again=moilyLegacyBackup(file,{now:new Date('2027-01-01T00:00:00Z')});
ok(()=>assert.deepEqual(Object.values(again.data).flat().map(x=>x.id),Object.values(d).flat().map(x=>x.id)));

console.log(n+' legacy import assertions passed');
process.exit(0);
