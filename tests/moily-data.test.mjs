import assert from 'node:assert/strict';
import {icsEscape,icsFold,moilyExportSchedules,moilyIcs,moilyToJson,moilyFromJson,moilyBackupFile,moilyParseBackup} from '../moily-data-core.mjs';
process.env.TZ='Asia/Seoul';
let n=0;const ok=f=>{f();n++;};

// Escaping and folding (RFC 5545).
ok(()=>assert.equal(icsEscape('a,b;c\\d\ne'),'a\\,b\\;c\\\\d\\ne'));
const long='SUMMARY:'+'가'.repeat(40);
const folded=icsFold(long).split('\r\n');
ok(()=>assert.ok(folded.length>1));
ok(()=>assert.ok(folded.every(l=>new TextEncoder().encode(l).length<=75)));
ok(()=>assert.equal(folded.map((l,i)=>i?l.slice(1):l).join(''),long));

// Which schedules are exported.
const data={clubs:[{id:'c1',name:'산악회',status:'active'},{id:'c2',name:'러닝',status:'trashed'}],activityTypes:[{id:'t1',name:'등산'}],schedules:[
 {id:'s1',clubId:'c1',activityTypeId:'t1',title:'북한산, 정기',startDate:'2026-12-05',endDate:'2026-12-05',status:'planned',location:'구파발',memo:'아이젠',customValues:{startTime:'08:00',endTime:'15:00',meetingTime:'07:30',meetingPlace:'구파발역'}},
 {id:'s2',clubId:'c1',title:'지리산 종주',startDate:'2026-12-20',endDate:'2026-12-21',status:'planned'},
 {id:'s3',clubId:'c1',title:'지난 산행',startDate:'2026-11-01',endDate:'2026-11-01',status:'completed'},
 {id:'s4',clubId:'c1',title:'취소',startDate:'2026-12-10',status:'cancelled'},
 {id:'s5',clubId:'c1',title:'삭제',startDate:'2026-12-11',status:'planned',deletedAt:{seconds:1}},
 {id:'s6',clubId:'c2',title:'휴지통 동호회',startDate:'2026-12-12',status:'planned'}]};
ok(()=>assert.deepEqual(moilyExportSchedules(data,{today:'2026-12-01'}).map(s=>s.id),['s1','s2']));
ok(()=>assert.deepEqual(moilyExportSchedules(data,{scope:'all',today:'2026-12-01'}).map(s=>s.id),['s3','s1','s2']));
ok(()=>assert.deepEqual(moilyExportSchedules(data,{scope:'all',clubId:'c2',today:'2026-12-01'}),[]));

// Event content.
const ics=moilyIcs(moilyExportSchedules(data,{today:'2026-12-01'}),data,{now:new Date('2026-12-01T00:00:00Z')});
const unfolded=ics.replace(/\r\n /g,'');
ok(()=>assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n')&&ics.endsWith('END:VCALENDAR\r\n')));
ok(()=>assert.equal((ics.match(/BEGIN:VEVENT/g)||[]).length,2));
ok(()=>assert.ok(unfolded.includes('UID:s1@moily')));
ok(()=>assert.ok(unfolded.includes('DTSTART:20261204T230000Z')));
ok(()=>assert.ok(unfolded.includes('DTEND:20261205T060000Z')));
ok(()=>assert.ok(unfolded.includes('SUMMARY:북한산\\, 정기')));
ok(()=>assert.ok(unfolded.includes('DESCRIPTION:산악회 · 등산\\n모임: 07:30 구파발역')));
ok(()=>assert.ok(!unfolded.includes('아이젠')));
ok(()=>assert.ok(unfolded.includes('DTSTART;VALUE=DATE:20261220')&&unfolded.includes('DTEND;VALUE=DATE:20261222')));
ok(()=>assert.ok(moilyIcs([data.schedules[0]],data,{includeMemo:true}).replace(/\r\n /g,'').includes('아이젠')));
// Start time without end time → one hour.
ok(()=>assert.ok(moilyIcs([{id:'x',title:'x',startDate:'2026-12-05',customValues:{startTime:'10:00'}}],data).includes('DTEND:20261205T020000Z')));

// Backup round trip with timestamps.
class Ts{constructor(d){this.d=d;this.seconds=Math.floor(d/1000);}toDate(){return new Date(this.d);}}
const created=new Ts(Date.parse('2026-10-01T00:00:00Z'));
const docs={clubs:[{id:'c1',name:'산악회',status:'active',schemaVersion:2,version:3,createdAt:created,updatedAt:created,deletedAt:null,extra:'x'},{id:'c9',name:'삭제',status:'trashed',schemaVersion:2,deletedAt:created}],
 activities:[{id:'a1',clubId:'c1',activityTypeId:'t1',completedAt:created,status:'completed',schemaVersion:2,deletedAt:null,customValues:{at:created}}]};
const file=moilyBackupFile(docs,{profile:{nickname:'오르미',interests:['hiking'],onboardingCompleted:true},now:new Date('2026-12-01T00:00:00Z')});
ok(()=>assert.equal(file.app,'moily'));
ok(()=>assert.deepEqual(file.counts,{clubs:2,activityTypes:0,customFields:0,goals:0,schedulesV2:0,activities:1,certifications:0,challenges:0}));
ok(()=>assert.deepEqual(file.data.activities[0].completedAt,{$time:'2026-10-01T00:00:00.000Z'}));
ok(()=>assert.deepEqual(file.profile,{nickname:'오르미',interests:['hiking']}));
const parsed=moilyParseBackup(JSON.parse(JSON.stringify(file)));
ok(()=>assert.deepEqual(parsed.data.clubs.map(c=>c.id),['c1']));
ok(()=>assert.equal(parsed.skipped.clubs,1));
ok(()=>assert.equal('extra' in parsed.data.clubs[0]||'version' in parsed.data.clubs[0]||'createdAt' in parsed.data.clubs[0],false));
const back=moilyFromJson(parsed.data.activities[0],d=>new Ts(d.getTime()));
ok(()=>assert.ok(back.completedAt instanceof Ts&&back.completedAt.toDate().toISOString()==='2026-10-01T00:00:00.000Z'));
ok(()=>assert.ok(back.customValues.at instanceof Ts));
ok(()=>assert.deepEqual(moilyToJson([1,{a:undefined,b:'x'}]),[1,{b:'x'}]));

// Rejected files and documents.
ok(()=>assert.throws(()=>moilyParseBackup({app:'other'}),/Not a moily backup/));
ok(()=>assert.throws(()=>moilyParseBackup(null)));
ok(()=>assert.throws(()=>moilyFromJson({$time:'not a date'},d=>d)));
const bad=moilyParseBackup({app:'moily',kind:'backup',format:1,data:{clubs:[{id:'../x',schemaVersion:2},{id:'ok',schemaVersion:1},{id:'dup',schemaVersion:2},{id:'dup',schemaVersion:2}],goals:'nope'}});
ok(()=>assert.deepEqual(bad.data.clubs.map(c=>c.id),['dup']));
ok(()=>assert.equal(bad.skipped.clubs,3));
ok(()=>assert.deepEqual(bad.data.goals,[]));
ok(()=>assert.deepEqual(moilyParseBackup({app:'moily',kind:'backup',format:1,data:{certifications:[{id:'classic__북한산',schemaVersion:2,catalogId:'classic'},{id:'__x__',schemaVersion:2}]}}).data.certifications.map(c=>c.id),['classic__북한산']));
console.log(n+' data assertions passed');
