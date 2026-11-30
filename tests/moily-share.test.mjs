import assert from 'node:assert/strict';
import {moilyShareSnapshot,moilyShareChanged,moilyShareIncludesMemo,moilySharedFields,moilyLegacyShare,moilyLegacyToken,moilyShareTokenKind,moilyDecodeLegacyToken,moilyShareTokenFromHash,moilyShareIdPattern} from '../moily-share-core.mjs';
let n=0;const ok=(f,msg)=>{f();n++;};

// Owner snapshot: only shared fields, memo opt-in, end date never before start.
const schedule={title:' 북한산 ',startDate:'2026-12-05',endDate:'2026-12-04',location:'북한산성',transport:'대중교통',memo:'아이젠',participants:'철수, 영희',budget:30000,gear:'아이젠',customValues:{startTime:'08:00',endTime:'15:00',meetingTime:'07:30',meetingPlace:'구파발역',goalId:'g1'}};
const snap=moilyShareSnapshot(schedule,'등산',false);
ok(()=>assert.deepEqual(Object.keys(snap).sort(),['activityTypeName','endDate','endTime','location','meetingPlace','meetingTime','memo','startDate','startTime','title','transport']));
ok(()=>assert.equal(snap.title,'북한산'));
ok(()=>assert.equal(snap.endDate,'2026-12-05'));
ok(()=>assert.equal(snap.memo,''));
ok(()=>assert.equal(moilyShareSnapshot(schedule,'등산',true).memo,'아이젠'));
ok(()=>assert.equal(moilyShareSnapshot({...schedule,title:'x'.repeat(250)},'',false).title.length,200));

// Change detection and memo inference for older links.
ok(()=>assert.equal(moilyShareChanged(snap,{...snap}),false));
ok(()=>assert.equal(moilyShareChanged(snap,{...snap,startTime:'09:00'}),true));
ok(()=>assert.equal(moilyShareChanged({...snap,memo:undefined},{...snap,memo:''}),false));
ok(()=>assert.equal(moilyShareIncludesMemo({includeMemo:false,snapshot:{memo:'x'}}),false));
ok(()=>assert.equal(moilyShareIncludesMemo({snapshot:{memo:'x'}}),true));
ok(()=>assert.equal(moilyShareIncludesMemo({snapshot:{memo:''}}),false));

// Recipient fields: invalid or reversed times dropped, empty memo never overwrites.
ok(()=>assert.equal('memo' in moilySharedFields(snap),false));
ok(()=>assert.equal(moilySharedFields({...snap,memo:'공유 메모'}).memo,'공유 메모'));
ok(()=>assert.deepEqual([moilySharedFields({...snap,startTime:'25:00'}).startTime,moilySharedFields({...snap,startTime:'25:00'}).endTime],['','']));
ok(()=>assert.equal(moilySharedFields({...snap,startTime:'10:00',endTime:'09:00'}).endTime,''));
ok(()=>assert.equal(moilySharedFields({...snap,startDate:'2026-12-05',endDate:'2026-12-06',startTime:'10:00',endTime:'09:00'}).endTime,'09:00'));
ok(()=>assert.equal(moilySharedFields({...snap,startTime:'',endTime:'09:00'}).endTime,''));
ok(()=>assert.equal(moilySharedFields({...snap,meetingTime:'7:30'}).meetingTime,''));

// Legacy records from the old calendar.
const uuid='0f8fad5b-d9cb-469f-a165-70867728950e';
const legacy={v:1,id:uuid,from:'  오르미   님 ',record:{name:'관악산',category:'club-hike',start:'2026-12-13',end:'2026-12-12',region:'관악구',meetingTime:'08:30',meetingPlace:'사당역',transport:'버스',trailhead:'관음사',summit:'연주대',distance:'8.2',mapUrl:'https://map.example/x',certificationType:'classic',peakNames:'관악산',gear:[{label:'아이젠'},{label:' '},{label:'헤드랜턴'}]}};
const l=moilyLegacyShare(legacy);
ok(()=>assert.equal(l.kind,'legacy'));
ok(()=>assert.equal(l.sourceId,'legacy:'+uuid));
ok(()=>assert.equal(l.fromName,'오르미 님'));
ok(()=>assert.equal(l.snapshot.endDate,'2026-12-13'));
ok(()=>assert.equal(l.snapshot.activityTypeName,'오르내림 산행'));
ok(()=>assert.equal(l.snapshot.memo,'들머리: 관음사\n정상: 연주대\n거리 (km): 8.2\n지도 링크: https://map.example/x'));
ok(()=>assert.deepEqual(l.extra,{gear:'아이젠, 헤드랜턴',certificationType:'100대 명산',certificationTarget:'관악산'}));
ok(()=>assert.equal(moilyLegacyShare({...legacy,record:{...legacy.record,certificationType:'undecided'}}).extra.certificationTarget,''));
ok(()=>assert.equal(moilyLegacyShare({...legacy,record:{...legacy.record,start:'2026-02-30'}}).snapshot.startDate,''));
ok(()=>assert.equal(moilyLegacyShare({...legacy,record:{...legacy.record,meetingTime:'아침'}}).snapshot.meetingTime,''));
ok(()=>assert.equal(moilyLegacyShare({...legacy,v:2}),null));
ok(()=>assert.equal(moilyLegacyShare({...legacy,id:'not-a-uuid'}),null));
ok(()=>assert.equal(moilyLegacyShare({...legacy,record:{...legacy.record,name:'  '}}),null));
ok(()=>assert.equal(moilyLegacyShare(null),null));

// Tokens and hashes.
const packed=moilyLegacyToken(JSON.stringify(legacy));
ok(()=>assert.equal(moilyShareTokenKind('Abc234Defg'),'legacy-short'));
ok(()=>assert.equal(moilyShareTokenKind('Abc234Def_'),null));
ok(()=>assert.equal(moilyShareTokenKind('A'.repeat(43)),'v2'));
ok(()=>assert.equal(moilyShareTokenKind(packed),'legacy-packed'));
ok(()=>assert.equal(moilyShareTokenKind('A'.repeat(20)),null));
ok(()=>assert.equal(moilyShareTokenKind('bad token!'),null));
ok(()=>assert.equal(moilyShareTokenKind(undefined),null));
ok(()=>assert.deepEqual(moilyDecodeLegacyToken(packed),l));
ok(()=>assert.equal(moilyDecodeLegacyToken('Z'.repeat(80)),null));
ok(()=>assert.equal(moilyShareTokenFromHash('#s='+packed+'.'),packed));
ok(()=>assert.equal(moilyShareTokenFromHash('#s=Abc234Defg 확인해줘'),'Abc234Defg'));
ok(()=>assert.equal(moilyShareTokenFromHash('#schedule='+encodeURIComponent(JSON.stringify(legacy))),packed));
ok(()=>assert.equal(moilyShareTokenFromHash('#schedule=%E0%A4%A'),''));
ok(()=>assert.equal(moilyShareTokenFromHash('#'+'B'.repeat(43)+')'),'B'.repeat(43)));
ok(()=>assert.equal(moilyShareTokenFromHash('#'+'x'.repeat(7000)),''));
ok(()=>assert.ok(moilyShareIdPattern.test('a'.repeat(43))&&!moilyShareIdPattern.test('a'.repeat(31))));
console.log(n+' share assertions passed');
