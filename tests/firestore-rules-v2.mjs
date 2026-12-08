import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, getDocs, serverTimestamp, Timestamp, writeBatch, query, where, deleteField } from 'firebase/firestore';
import { readFileSync } from 'node:fs';
const env = await initializeTestEnvironment({projectId:'demo-moily',firestore:{rules:readFileSync('firestore.rules','utf8')}});
try {
 const a=env.authenticatedContext('alice').firestore(), b=env.authenticatedContext('bob').firestore(), guest=env.unauthenticatedContext().firestore();
 const path='accounts/alice/clubs/c1';
 const data={id:'c1',name:'Test',status:'active',schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null};
 await assertSucceeds(setDoc(doc(a,path),data));
 await assertSucceeds(getDoc(doc(a,path)));
 await assertFails(getDoc(doc(b,path)));
 await assertFails(getDoc(doc(guest,path)));
 await assertFails(updateDoc(doc(b,path),{name:'bad'}));
 await assertFails(deleteDoc(doc(a,path)));
 await assertFails(setDoc(doc(a,'accounts/alice/clubs/c2'),{...data,id:'c2',status:'invalid'}));
 await assertFails(updateDoc(doc(a,path),{name:'stale',version:1,updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(a,path),{status:'trashed',deletedAt:serverTimestamp(),version:2,updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,path),{status:'active',deletedAt:null,version:3,updatedAt:serverTimestamp()}));
 const valid='a'.repeat(32), expired='b'.repeat(32), revoked='c'.repeat(32);
 await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore();
  await setDoc(doc(db,'sharesV2',valid),{snapshot:{title:'Test'},revokedAt:null,expiresAt:null});
  await setDoc(doc(db,'sharesV2',expired),{snapshot:{title:'Test'},revokedAt:null,expiresAt:Timestamp.fromMillis(1)});
  await setDoc(doc(db,'sharesV2',revoked),{snapshot:{title:'Test'},revokedAt:Timestamp.now(),expiresAt:null});
 });
 await assertSucceeds(getDoc(doc(guest,'sharesV2',valid)));
 await assertFails(getDoc(doc(guest,'sharesV2',expired)));
 await assertFails(getDoc(doc(guest,'sharesV2',revoked)));
 await assertFails(getDocs(collection(guest,'sharesV2')));
 await assertFails(setDoc(doc(a,'sharesV2','d'.repeat(32)),{revokedAt:null,expiresAt:null}));
 await assertSucceeds(setDoc(doc(a,'accounts/alice/schedules/legacy'),{id:'legacy',name:'Legacy',gear:[],certified:[]}));
 await assertFails(getDoc(doc(b,'accounts/alice/schedules/legacy')));
 const profile='accounts/alice/settings/moilyProfile';
 const draft={schemaVersion:2,nickname:'',interests:[],onboardingCompleted:false,createdAt:serverTimestamp(),updatedAt:serverTimestamp()};
 await assertSucceeds(getDoc(doc(a,profile)));
 await assertFails(setDoc(doc(b,profile),draft));
 await assertFails(setDoc(doc(guest,profile),draft));
 await assertSucceeds(setDoc(doc(a,profile),draft));
 await assertSucceeds(getDoc(doc(a,profile)));
 await assertFails(getDoc(doc(b,profile)));
 await assertFails(getDoc(doc(guest,profile)));
 await assertFails(updateDoc(doc(b,profile),{nickname:'bad',updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(a,profile),{nickname:'테스트',interests:['hiking','running'],updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,profile),{nickname:'x'.repeat(21),updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,profile),{interests:['invalid'],updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,profile),{interests:Array(21).fill('hiking'),updatedAt:serverTimestamp()}));
 // 11-20-4 twelve interests (11-26-3: twenty)
 await assertSucceeds(updateDoc(doc(a,profile),{interests:['hiking','running','cycling','tennis','golf','travel','study','photo','camping','food','culture','other'],updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(a,profile),{interests:['swimming','yoga','fitness','climbing','soccer','badminton','reading','boardgame'],updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(doc(a,profile),{interests:['skiing'],updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(a,profile),{nickname:'테스트',interests:['hiking','running'],updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,profile),{onboardingCompleted:true,updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,profile),{createdAt:Timestamp.fromMillis(1),updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,profile),{updatedAt:Timestamp.fromMillis(1)}));
 await assertFails(updateDoc(doc(a,profile),{extra:true,updatedAt:serverTimestamp()}));
 await assertFails(deleteDoc(doc(a,profile)));
 await assertFails(getDocs(collection(a,'accounts/alice/settings')));
 const consent='accounts/alice/settings/moilyConsent';
 const agreement={termsVersion:'v1',privacyVersion:'v1',termsAccepted:true,privacyAccepted:true,ageConfirmed:true,marketingAccepted:false,acceptedAt:serverTimestamp()};
 await assertSucceeds(getDoc(doc(a,consent)));
 await assertFails(setDoc(doc(b,consent),agreement));
 await assertFails(setDoc(doc(guest,consent),agreement));
 await assertFails(setDoc(doc(a,consent),{...agreement,termsAccepted:false}));
 await assertFails(setDoc(doc(a,consent),{...agreement,privacyAccepted:false}));
 await assertFails(setDoc(doc(a,consent),{...agreement,marketingAccepted:'yes'}));
 await assertFails(setDoc(doc(a,consent),{...agreement,termsVersion:'old'}));
 await assertFails(setDoc(doc(a,consent),{...agreement,privacyVersion:'old'}));
 await assertFails(setDoc(doc(a,consent),{...agreement,acceptedAt:Timestamp.fromMillis(1)}));
 await assertFails(setDoc(doc(a,consent),{...agreement,extra:true}));
 // 11-20-2 age 14+ is required on new consents
 await assertFails(setDoc(doc(a,consent),{...agreement,ageConfirmed:false}));
 await assertFails(setDoc(doc(a,consent),{...agreement,ageConfirmed:'yes'}));
 const {ageConfirmed,...missingAge}=agreement;
 await assertFails(setDoc(doc(a,consent),missingAge));
 const {marketingAccepted,...missingMarketing}=agreement;
 await assertFails(setDoc(doc(a,consent),missingMarketing));
 await assertSucceeds(setDoc(doc(a,consent),agreement));
 await assertSucceeds(getDoc(doc(a,consent)));
 await assertSucceeds(setDoc(doc(b,'accounts/bob/settings/moilyConsent'),{...agreement,marketingAccepted:true}));
 await assertFails(getDoc(doc(b,consent)));
 await assertFails(getDoc(doc(guest,consent)));
 await assertFails(updateDoc(doc(a,consent),{marketingAccepted:true}));
 await assertFails(updateDoc(doc(b,consent),{marketingAccepted:true}));
 await assertFails(deleteDoc(doc(a,consent)));
 await assertFails(getDocs(collection(a,'accounts/alice/settings')));
 // 11-27-5 an agreement for an older version can be replaced by a full v1 agreement, a current one cannot
 await assertFails(setDoc(doc(a,consent),{...agreement,marketingAccepted:true}));
 await env.withSecurityRulesDisabled(async ctx=>{await setDoc(doc(ctx.firestore(),'accounts/carol/settings/moilyConsent'),{...agreement,termsVersion:'test-1',privacyVersion:'test-1',marketingUpdatedAt:Timestamp.fromMillis(1)});});
 const cz=env.authenticatedContext('carol').firestore();
 await assertFails(setDoc(doc(cz,'accounts/carol/settings/moilyConsent'),{...agreement,termsVersion:'test-1',privacyVersion:'test-1'}));
 await assertFails(setDoc(doc(cz,'accounts/carol/settings/moilyConsent'),{...agreement,ageConfirmed:false}));
 await assertFails(setDoc(doc(b,'accounts/carol/settings/moilyConsent'),agreement));
 await assertSucceeds(setDoc(doc(cz,'accounts/carol/settings/moilyConsent'),agreement));
 await assertFails(setDoc(doc(cz,'accounts/carol/settings/moilyConsent'),{...agreement,marketingAccepted:true}));
 await assertFails(updateDoc(doc(a,profile),{nickname:'',onboardingCompleted:true,updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(b,profile),{onboardingCompleted:true,updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(guest,profile),{onboardingCompleted:true,updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(a,profile),{onboardingCompleted:true,updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,profile),{onboardingCompleted:false,updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,profile),{nickname:'',updatedAt:serverTimestamp()}));
 await assertFails(setDoc(doc(b,'accounts/bob/settings/moilyProfile'),{...draft,nickname:'Bob',onboardingCompleted:true}));
 await assertSucceeds(setDoc(doc(b,'accounts/bob/settings/moilyProfile'),{...draft,nickname:'Bob'}));
 await assertSucceeds(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{onboardingCompleted:true,updatedAt:serverTimestamp()}));
 // 11-19-1 optional one-line 소개 (40)
 await assertSucceeds(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{bio:'산과 여행을 좋아해요',updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{bio:'가'.repeat(40),updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{bio:'가'.repeat(41),updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{bio:7,updatedAt:serverTimestamp()}));
 // 11-28-3 프로필 사진
 await assertSucceeds(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{photo:{path:'accounts/bob/profile/avatar-1796212492657.jpg',url:'https://firebasestorage.googleapis.com/v0/b/x/o/a'},updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{photo:null,updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{photo:{path:'accounts/alice/profile/avatar-1796212492657.jpg',url:'https://firebasestorage.googleapis.com/v0/b/x/o/a'},updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{photo:{path:'accounts/bob/clubs/c1/cover-1796212492657.jpg',url:'https://firebasestorage.googleapis.com/v0/b/x/o/a'},updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{photo:{path:'accounts/bob/profile/avatar-1796212492657.jpg',url:'https://example.com/a.jpg'},updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{photo:{path:'accounts/bob/profile/avatar-1796212492657.jpg'},updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{photo:{path:'accounts/bob/profile/avatar-1796212492657.jpg',url:'https://firebasestorage.googleapis.com/v0/b/x/o/a',x:1},updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(b,'accounts/bob/settings/moilyProfile'),{photo:'avatar.jpg',updatedAt:serverTimestamp()}));
 const common='accounts/alice/preferences/common', mobile='accounts/alice/preferences/mobile', desktop='accounts/alice/preferences/desktop';
 const layout={order:['hero','clubs','calendar','upcoming','goals'],hidden:[],cardSize:'standard'};
 await assertSucceeds(setDoc(doc(a,common),{theme:'dark',updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,common),{theme:'invalid',updatedAt:serverTimestamp()}));
 await assertSucceeds(setDoc(doc(a,mobile),{homeLayout:layout,calendarView:'month',updatedAt:serverTimestamp()}));
 await assertSucceeds(setDoc(doc(a,desktop),{homeLayout:{...layout,cardSize:'large'},calendarView:'week',updatedAt:serverTimestamp()}));
 await assertFails(getDoc(doc(b,mobile)));
 await assertFails(getDoc(doc(guest,mobile)));
 await assertFails(updateDoc(doc(b,mobile),{calendarView:'list',updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,mobile),{calendarView:'invalid',updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,mobile),{homeLayout:{...layout,order:Array(5).fill('hero')},updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,mobile),{homeLayout:{...layout,hidden:['hero','hero']},updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,mobile),{homeLayout:{...layout,cardSize:'invalid'},updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,mobile),{homeLayout:{...layout,hidden:['unknown']},updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(a,mobile),{homeLayout:{...layout,hidden:['hero']},updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(a,mobile),{homeLayout:layout,calendarView:'month',updatedAt:serverTimestamp()}));
 // 11-9: schedules, activity records, certifications, goals and primary goal preference.
 const base=id=>({id,schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null});
 const rev=v=>({version:v,updatedAt:serverTimestamp()});
 await assertSucceeds(setDoc(doc(a,'accounts/alice/clubs/c9'),{...base('c9'),name:'Club',status:'active'}));
 const sch='accounts/alice/schedulesV2/s1';
 const schedule={...base('s1'),clubId:'c9',activityTypeId:'t1',title:'북한산',status:'planned',startDate:'2026-11-01',endDate:'2026-11-01'};
 await assertFails(setDoc(doc(a,sch),{...schedule,status:'done'}));
 await assertFails(setDoc(doc(b,'accounts/alice/schedulesV2/s1'),schedule));
 await assertSucceeds(setDoc(doc(a,sch),schedule));
 await assertFails(updateDoc(doc(a,sch),{status:'completed',...rev(1)}));
 await assertSucceeds(updateDoc(doc(a,sch),{status:'completed',...rev(2)}));
 await assertSucceeds(updateDoc(doc(a,sch),{status:'planned',...rev(3)}));
 const recur={frequency:'weekly',interval:1,days:[6],ending:'count',until:null,count:3,groupId:'g1',anchorStart:'2026-11-07',anchorEnd:'2026-11-07',index:1,generatedCount:3,generatedThrough:'2026-11-21'};
 const rs={...schedule,startDate:'2026-11-07',endDate:'2026-11-07',recurrence:recur};
 await assertFails(setDoc(doc(a,'accounts/alice/schedulesV2/wrong'),{...rs,id:'wrong'}));
 await assertFails(setDoc(doc(a,'accounts/alice/schedulesV2/g1'),{...rs,id:'g1',recurrence:{...recur,days:[]}}));
 await assertFails(setDoc(doc(a,'accounts/alice/schedulesV2/g1'),{...rs,id:'g1',recurrence:{...recur,count:2}}));
 await assertSucceeds(setDoc(doc(a,'accounts/alice/schedulesV2/g1'),{...rs,id:'g1'}));
 await assertFails(setDoc(doc(a,'accounts/alice/schedulesV2/g1_2026-11-15'),{...rs,id:'g1_2026-11-15',startDate:'2026-11-14',endDate:'2026-11-14',recurrence:{...recur,index:2}}));
 await assertSucceeds(setDoc(doc(a,'accounts/alice/schedulesV2/g1_2026-11-14'),{...rs,id:'g1_2026-11-14',startDate:'2026-11-14',endDate:'2026-11-14',recurrence:{...recur,index:2}}));
 await assertFails(updateDoc(doc(a,'accounts/alice/schedulesV2/g1'),{'recurrence.interval':2,...rev(2)}));
 await assertSucceeds(updateDoc(doc(a,'accounts/alice/schedulesV2/g1'),{title:'토요 산행',...rev(2)}));
 await assertSucceeds(updateDoc(doc(a,'accounts/alice/schedulesV2/g1'),{deletedAt:serverTimestamp(),...rev(3)}));
 await assertFails(updateDoc(doc(a,'accounts/alice/schedulesV2/g1'),{title:'trashed edit',...rev(4)}));
 await assertSucceeds(updateDoc(doc(a,'accounts/alice/schedulesV2/g1'),{deletedAt:null,...rev(4)}));
 await assertSucceeds(updateDoc(doc(a,'accounts/alice/schedulesV2/g1'),{deletedAt:serverTimestamp(),...rev(5)}));
 await assertSucceeds(updateDoc(doc(a,'accounts/alice/clubs/c9'),{status:'trashed',deletedAt:serverTimestamp(),...rev(2)}));
 await assertFails(updateDoc(doc(a,'accounts/alice/schedulesV2/g1'),{deletedAt:null,...rev(6)}));
 await assertFails(deleteDoc(doc(b,sch)));
 const act='accounts/alice/activities/a1';
 const activity={...base('a1'),clubId:'c9',activityTypeId:'t1',scheduleId:'s1',completedAt:Timestamp.fromDate(new Date('2026-11-01T09:00:00Z')),actualDistance:12.5,actualDuration:300,actualCost:null,review:'',attachmentIds:[],customValues:{},status:'completed'};
 await assertFails(setDoc(doc(a,act),{...activity,completedAt:'2026-11-01'}));
 await assertFails(setDoc(doc(a,act),{...activity,extra:true}));
 await assertFails(setDoc(doc(a,act),{...activity,version:2}));
 await assertFails(setDoc(doc(b,act),activity));
 await assertSucceeds(setDoc(doc(a,act),activity));
 await assertFails(getDoc(doc(b,act)));
 await assertFails(getDoc(doc(guest,act)));
 await assertFails(updateDoc(doc(a,act),{review:'stale',...rev(1)}));
 await assertFails(updateDoc(doc(a,act),{clubId:'other',...rev(2)}));
 await assertFails(updateDoc(doc(a,act),{scheduleId:'s2',...rev(2)}));
 await assertFails(updateDoc(doc(b,act),{review:'bob',...rev(2)}));
 await assertSucceeds(updateDoc(doc(a,act),{review:'좋았다',actualDistance:13,...rev(2)}));
 await assertFails(updateDoc(doc(a,act),{deletedAt:serverTimestamp(),review:'x',...rev(3)}));
 await assertFails(updateDoc(doc(a,act),{deletedAt:Timestamp.fromMillis(1),...rev(3)}));
 await assertSucceeds(updateDoc(doc(a,act),{deletedAt:serverTimestamp(),...rev(3)}));
 await assertFails(updateDoc(doc(a,act),{review:'trashed edit',...rev(4)}));
 await assertFails(updateDoc(doc(a,act),{deletedAt:null,review:'x',...rev(4)}));
 await assertFails(updateDoc(doc(a,act),{deletedAt:null,...rev(5)}));
 await assertSucceeds(updateDoc(doc(a,act),{deletedAt:null,...rev(4)}));
 await assertSucceeds(updateDoc(doc(a,act),{review:'복원 후 수정',...rev(5)}));
 await assertFails(deleteDoc(doc(b,act)));
 await assertSucceeds(setDoc(doc(a,'accounts/alice/activities/a2'),{...activity,...base('a2'),scheduleId:null}));
 await assertFails(updateDoc(doc(a,'accounts/alice/activities/a2'),{scheduleId:'s1',...rev(2)}));
 const certId='classic__북한산'.replace(/[\/\s]+/g,'_'), cert=`accounts/alice/certifications/${certId}`;
 const certification={...base(certId),catalogId:'classic',targetId:'북한산',status:'valid',activityId:'a1',certifiedAt:serverTimestamp(),clubId:'c9'};
 await assertFails(setDoc(doc(a,cert),{...certification,status:'pending'}));
 await assertFails(setDoc(doc(a,cert),{...certification,catalogId:''}));
 await assertFails(setDoc(doc(b,cert),certification));
 await assertSucceeds(setDoc(doc(a,cert),certification));
 await assertFails(getDoc(doc(b,cert)));
 await assertSucceeds(updateDoc(doc(a,cert),{status:'revoked',...rev(2)}));
 await assertSucceeds(updateDoc(doc(a,cert),{status:'valid',activityId:'a2',...rev(3)}));
 await assertFails(updateDoc(doc(a,cert),{status:'valid',...rev(3)}));
 await assertFails(deleteDoc(doc(b,cert)));
 const goal='accounts/alice/goals/goal1';
 const goalData={...base('goal1'),clubId:null,title:'100대 명산 완등',targetValue:100,baseline:3,metricType:'cert-classic',unit:'개',period:'all',displayType:'ring',status:'active',achievedAt:null,achievementSnapshot:null};
 await assertFails(setDoc(doc(a,goal),{...goalData,targetValue:0}));
 await assertFails(setDoc(doc(a,goal),{...goalData,title:''}));
 await assertFails(setDoc(doc(a,goal),{...goalData,extra:1}));
 await assertFails(setDoc(doc(b,goal),goalData));
 await assertSucceeds(setDoc(doc(a,goal),goalData));
 await assertFails(getDoc(doc(b,goal)));
 await assertSucceeds(updateDoc(doc(a,goal),{title:'명산 100',targetValue:50,...rev(2)}));
 await assertFails(updateDoc(doc(a,goal),{title:'stale',...rev(2)}));
 await assertSucceeds(updateDoc(doc(a,goal),{achievedAt:serverTimestamp(),achievementSnapshot:{value:50,target:50,label:'50/50개'},...rev(3)}));
 await assertSucceeds(updateDoc(doc(a,goal),{achievedAt:null,achievementSnapshot:null,...rev(4)}));
 await assertSucceeds(updateDoc(doc(a,goal),{deletedAt:serverTimestamp(),...rev(5)}));
 await assertFails(updateDoc(doc(a,goal),{deletedAt:null,...rev(6)}));
 await assertFails(deleteDoc(doc(b,goal)));
 await assertSucceeds(setDoc(doc(a,common),{primaryGoalId:'goal1',updatedAt:serverTimestamp()},{merge:true}));
 await assertSucceeds(setDoc(doc(a,common),{primaryGoalId:null,updatedAt:serverTimestamp()},{merge:true}));
 await assertFails(setDoc(doc(a,common),{primaryGoal:'goal1',updatedAt:serverTimestamp()},{merge:true}));
 await assertFails(setDoc(doc(b,common),{primaryGoalId:'goal1',updatedAt:serverTimestamp()},{merge:true}));
 await assertFails(setDoc(doc(a,'accounts/alice/preferences/other'),{primaryGoalId:'goal1',updatedAt:serverTimestamp()}));
 // 11-10: client-created share links (shareOwnersV2 + sharesV2 in one batch), public read, revoke.
 const link='L'.repeat(43), snap={title:'북한산',startDate:'2026-12-05',endDate:'2026-12-05',startTime:'08:00',endTime:'',location:'북한산성 입구',meetingTime:'07:30',meetingPlace:'구파발역',transport:'대중교통',memo:'',activityTypeName:'등산'};
 const shareDoc=(over={})=>({schemaVersion:2,snapshot:snap,fromName:'앨리스',createdAt:serverTimestamp(),updatedAt:serverTimestamp(),revokedAt:null,expiresAt:null,version:1,...over});
 const ownerDoc=(over={})=>({ownerId:'alice',scheduleId:'s1',createdAt:serverTimestamp(),revokedAt:null,...over});
 const pair=(db,id,share,owner)=>{const w=writeBatch(db);w.set(doc(db,'sharesV2',id),share);w.set(doc(db,'shareOwnersV2',id),owner);return w.commit();};
 await assertFails(setDoc(doc(a,'sharesV2',link),shareDoc()));
 await assertFails(setDoc(doc(a,'shareOwnersV2',link),ownerDoc()));
 await assertFails(pair(a,link,shareDoc(),ownerDoc({ownerId:'bob'})));
 await assertFails(pair(a,link,shareDoc(),ownerDoc({scheduleId:'missing'})));
 await assertFails(pair(a,link,shareDoc({snapshot:{...snap,extra:'x'}}),ownerDoc()));
 await assertFails(pair(a,link,shareDoc({snapshot:{...snap,title:''}}),ownerDoc()));
 await assertFails(pair(a,link,shareDoc({snapshot:{...snap,endDate:'2026-12-01'}}),ownerDoc()));
 await assertFails(pair(a,link,shareDoc({ownerId:'alice'}),ownerDoc()));
 await assertFails(pair(a,link,shareDoc({version:2}),ownerDoc()));
 await assertFails(pair(a,'short',shareDoc(),ownerDoc()));
 await assertFails(pair(guest,link,shareDoc(),ownerDoc()));
 await assertSucceeds(pair(a,link,shareDoc(),ownerDoc()));
 await assertFails(pair(b,link,shareDoc(),ownerDoc({ownerId:'bob'})));
 await assertFails(pair(a,link,shareDoc(),ownerDoc()));
 await assertSucceeds(getDoc(doc(guest,'sharesV2',link)));
 await assertSucceeds(getDoc(doc(b,'sharesV2',link)));
 await assertFails(getDocs(collection(guest,'sharesV2')));
 await assertFails(getDoc(doc(guest,'shareOwnersV2',link)));
 await assertFails(getDoc(doc(b,'shareOwnersV2',link)));
 await assertSucceeds(getDoc(doc(a,'shareOwnersV2',link)));
 await assertSucceeds(getDocs(query(collection(a,'shareOwnersV2'),where('ownerId','==','alice'),where('scheduleId','==','s1'))));
 await assertFails(getDocs(query(collection(b,'shareOwnersV2'),where('ownerId','==','alice'))));
 await assertFails(getDocs(collection(a,'shareOwnersV2')));
 await assertFails(updateDoc(doc(b,'sharesV2',link),{snapshot:{...snap,title:'hijack'},updatedAt:serverTimestamp(),version:2}));
 await assertFails(updateDoc(doc(a,'sharesV2',link),{snapshot:{...snap,title:'stale'},updatedAt:serverTimestamp(),version:1}));
 await assertSucceeds(updateDoc(doc(a,'sharesV2',link),{snapshot:{...snap,title:'북한산 (변경)'},updatedAt:serverTimestamp(),version:2}));
 await assertFails(updateDoc(doc(a,'shareOwnersV2',link),{scheduleId:'other'}));
 await assertFails(updateDoc(doc(b,'shareOwnersV2',link),{revokedAt:serverTimestamp()}));
 const revoke=(db,id,version)=>{const w=writeBatch(db);w.update(doc(db,'sharesV2',id),{revokedAt:serverTimestamp(),updatedAt:serverTimestamp(),version});w.update(doc(db,'shareOwnersV2',id),{revokedAt:serverTimestamp()});return w.commit();};
 await assertSucceeds(revoke(a,link,3));
 await assertFails(getDoc(doc(guest,'sharesV2',link)));
 await assertFails(getDoc(doc(b,'sharesV2',link)));
 await assertSucceeds(getDoc(doc(a,'sharesV2',link)));
 await assertFails(updateDoc(doc(a,'sharesV2',link),{revokedAt:null,updatedAt:serverTimestamp(),version:4}));
 await assertFails(updateDoc(doc(a,'shareOwnersV2',link),{revokedAt:null}));
 await assertFails(deleteDoc(doc(a,'sharesV2',link)));
 await assertFails(deleteDoc(doc(a,'shareOwnersV2',link)));
 // 11-10-2: importing a share creates a schedule in the recipient's account with sourceId = share id; sourceId is fixed afterwards.
 const link2='M'.repeat(43);
 await assertSucceeds(setDoc(doc(b,'accounts/bob/clubs/bc1'),{...base('bc1'),name:'B',status:'active'}));
 await assertSucceeds(pair(a,link2,shareDoc(),ownerDoc()));
 await assertSucceeds(getDoc(doc(b,'sharesV2',link2)));
 const imported='accounts/bob/schedulesV2/imp1', importDoc={...base('imp1'),clubId:'bc1',activityTypeId:'bt1',title:snap.title,status:'planned',startDate:snap.startDate,endDate:snap.endDate,location:snap.location,memo:'',transport:snap.transport,sourceId:link2};
 await assertFails(setDoc(doc(b,imported),{...importDoc,sourceId:'bad/id'}));
 await assertFails(setDoc(doc(b,imported),{...importDoc,sourceId:42}));
 await assertFails(setDoc(doc(b,imported),{...importDoc,sourceId:''}));
 await assertFails(setDoc(doc(a,imported),importDoc));
 await assertSucceeds(setDoc(doc(b,imported),importDoc));
 await assertFails(getDoc(doc(a,imported)));
 await assertSucceeds(getDocs(query(collection(b,'accounts/bob/schedulesV2'),where('sourceId','==',link2))));
 await assertFails(updateDoc(doc(b,imported),{sourceId:'N'.repeat(43),...rev(2)}));
 await assertFails(updateDoc(doc(b,imported),{sourceId:deleteField(),...rev(2)}));
 await assertSucceeds(updateDoc(doc(b,imported),{title:'내 북한산',...rev(2)}));
 await assertSucceeds(updateDoc(doc(b,imported),{deletedAt:serverTimestamp(),...rev(3)}));
 await assertSucceeds(updateDoc(doc(b,imported),{deletedAt:null,...rev(4)}));
 // 11-10-3: owner refreshes a live snapshot (includeMemo kept); recipient records the share version it took.
 await assertFails(updateDoc(doc(a,'sharesV2',link2),{snapshot:{...snap,title:'토요 북한산'},includeMemo:'yes',updatedAt:serverTimestamp(),version:2}));
 await assertSucceeds(updateDoc(doc(a,'sharesV2',link2),{snapshot:{...snap,title:'토요 북한산',startDate:'2026-12-06',endDate:'2026-12-06'},includeMemo:false,updatedAt:serverTimestamp(),version:2}));
 await assertFails(updateDoc(doc(b,'sharesV2',link2),{snapshot:{...snap,title:'bob'},includeMemo:false,updatedAt:serverTimestamp(),version:3}));
 if((await getDoc(doc(b,'sharesV2',link2))).data().version!==2)throw new Error('Share refresh not visible to recipient');
 await assertSucceeds(updateDoc(doc(b,imported),{title:'토요 북한산',startDate:'2026-12-06',endDate:'2026-12-06','customValues.sourceVersion':2,...rev(5)}));
 await assertFails(updateDoc(doc(b,imported),{sourceId:link,...rev(6)}));
 const link3='P'.repeat(43);
 await assertSucceeds(pair(a,link3,shareDoc({includeMemo:true,snapshot:{...snap,memo:'아이젠'}}),ownerDoc()));
 await assertFails(pair(a,'Q'.repeat(43),shareDoc({includeMemo:1}),ownerDoc()));
 // 11-10-4: legacy short links stay readable by anyone with the id; legacy imports use sourceId legacy:<uuid>.
 const legacyId='Abc234Defg', legacyUuid='0f8fad5b-d9cb-469f-a165-70867728950e';
 await assertSucceeds(setDoc(doc(a,'shares',legacyId),{v:1,id:legacyUuid,record:{name:'관악산',category:'personal',start:'2026-12-13'},from:'앨리스',owner:'alice',createdAt:Date.now()}));
 await assertSucceeds(getDoc(doc(guest,'shares',legacyId)));
 await assertFails(getDocs(collection(guest,'shares')));
 await assertFails(updateDoc(doc(a,'shares',legacyId),{from:'x'}));
 const legacyImport={...importDoc,...base('imp2'),sourceId:'legacy:'+legacyUuid};
 await assertSucceeds(setDoc(doc(b,'accounts/bob/schedulesV2/imp2'),legacyImport));
 await assertFails(setDoc(doc(b,'accounts/bob/schedulesV2/imp3'),{...legacyImport,...base('imp3'),sourceId:'legacy:bad id'}));
 await assertFails(updateDoc(doc(b,'accounts/bob/schedulesV2/imp2'),{sourceId:'legacy:'+'1'.repeat(36),...rev(2)}));
 // 11-11-2 account management: profile edits after onboarding and the optional marketing choice.
 await assertSucceeds(updateDoc(doc(a,profile),{nickname:'새닉네임',interests:['cycling'],updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,profile),{nickname:' ',interests:[],updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(b,profile),{nickname:'남의계정',updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(a,consent),{marketingAccepted:true,marketingUpdatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(a,consent),{marketingAccepted:false,marketingUpdatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,consent),{marketingAccepted:'yes',marketingUpdatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(a,consent),{marketingAccepted:true}));
 await assertFails(updateDoc(doc(a,consent),{marketingAccepted:true,marketingUpdatedAt:Timestamp.fromMillis(1)}));
 await assertFails(updateDoc(doc(a,consent),{marketingAccepted:true,marketingUpdatedAt:serverTimestamp(),termsAccepted:false}));
 await assertFails(updateDoc(doc(a,consent),{marketingAccepted:true,marketingUpdatedAt:serverTimestamp(),extra:1}));
 await assertFails(updateDoc(doc(b,consent),{marketingAccepted:true,marketingUpdatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(guest,consent),{marketingAccepted:true,marketingUpdatedAt:serverTimestamp()}));
 if((await getDoc(doc(a,consent))).data().termsAccepted!==true)throw new Error('Consent changed');
 // 11-11-4 restore: backup documents recreated as new version-1 documents in one batch pass the create rules.
 {
  const when=Timestamp.fromDate(new Date('2026-10-01T00:00:00Z'));
  const fresh=id=>({id,schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null});
  const restore=writeBatch(a);
  restore.set(doc(a,'accounts/alice/clubs/rc1'),{...fresh('rc1'),name:'복원 산악회',status:'active',description:'',category:'hiking',color:'#2F6B4F',icon:'mountain',isPrimary:false,isFavorite:false,sortOrder:1});
  restore.set(doc(a,'accounts/alice/activityTypes/rc1-0'),{...fresh('rc1-0'),clubId:'rc1',name:'등산',color:'#2F6B4F',icon:'mountain',templateId:'hiking',sortOrder:0,isHidden:false});
  restore.set(doc(a,'accounts/alice/schedulesV2/rs1'),{...schedule,...fresh('rs1'),clubId:'rc1',activityTypeId:'rc1-0'});
  restore.set(doc(a,'accounts/alice/activities/ra1'),{...activity,...fresh('ra1'),clubId:'rc1',activityTypeId:'rc1-0',scheduleId:'rs1',completedAt:when});
  restore.set(doc(a,'accounts/alice/goals/rg1'),{...goalData,...fresh('rg1')});
  restore.set(doc(a,'accounts/alice/certifications/classic__관악산'),{...certification,...fresh('classic__관악산'),targetId:'관악산',activityId:'ra1',certifiedAt:when,clubId:'rc1'});
  await assertSucceeds(restore.commit());
  // Restoring over an existing document is an update and must fail (restore never overwrites).
  const again=writeBatch(a);again.set(doc(a,'accounts/alice/clubs/rc1'),{...fresh('rc1'),name:'덮어쓰기',status:'active'});
  await assertFails(again.commit());
  const other=writeBatch(b);other.set(doc(b,'accounts/alice/clubs/rc2'),{...fresh('rc2'),name:'남의 계정',status:'active'});
  await assertFails(other.commit());
 }
 // 11-12 legacy import: 오르내림 캘린더 records converted by moily-legacy-core and written the way restoreMoilyBackup
 // writes them (create-only batch) pass the create rules, into new legacy clubs and into an existing club; a second import is refused.
 {
  const {moilyLegacyBackup}=await import('../moily-legacy-core.mjs');
  const {moilyParseBackup,moilyFromJson,moilyBackupCollections}=await import('../moily-data-core.mjs');
  const u=k=>'00000000-0000-4000-8000-'+String(k).padStart(12,'0');
  const records=[
   {id:u(1),category:'club-hike',name:'북한산 정기 산행',region:'서울',start:'2026-03-14',status:'certified',certificationType:'classic',certified:['북한산 백운대'],
    people:'8명',budget:'30,000원',meetingTime:'7:30',host:'산대장',actualDistance:'10.2',actualTime:'5:40',gear:[{label:'등산화'}],hikePhoto:'data:image/jpeg;base64,AA'},
   {id:u(2),category:'backpacking',name:'굴업도',start:'2026-05-02',end:'2026-05-03',status:'done',certified:['굴업도']},
   {id:u(3),name:'혼산',start:'2026-06-01',status:'planned'},
   {id:u(4),category:'food',name:'뒤풀이',start:'2026-06-02',status:'planned'}];
  const write=async(db,uid,backup)=>{
   const parsed=moilyParseBackup(JSON.parse(JSON.stringify(backup)));const batch=writeBatch(db);
   for(const c of moilyBackupCollections)for(const d of parsed.data[c])
    batch.set(doc(db,'accounts',uid,c,d.id),{...moilyFromJson(d,x=>Timestamp.fromDate(x)),id:d.id,schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null});
   return batch.commit();
  };
  const fresh=moilyLegacyBackup({version:1,records});
  await assertSucceeds(write(a,'alice',fresh));
  const s=(await getDoc(doc(a,'accounts/alice/schedulesV2/legacy-'+u(1)))).data();
  if(s.sourceId!=='legacy:'+u(1)||s.clubId!=='legacy-oreunaerim'||s.status!=='completed')throw new Error('Legacy schedule mismatch');
  if(!(await getDoc(doc(a,'accounts/alice/certifications/classic__북한산_백운대'))).exists())throw new Error('Legacy certification missing');
  // Same records again: every id already exists, so the batch is an update and is refused (the app plans it away first).
  await assertFails(write(a,'alice',moilyLegacyBackup({version:1,records})));
  await assertFails(write(b,'alice',moilyLegacyBackup({version:1,records:[{id:u(9),name:'남의 계정',start:'2026-01-01'}]})));
  // Into an existing club: reuse its 산행 type, create the missing ones under it.
  await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore();
   await setDoc(doc(db,'accounts/alice/clubs/my-club'),{id:'my-club',name:'오르내림',status:'active',schemaVersion:2,version:1,deletedAt:null});
   await setDoc(doc(db,'accounts/alice/activityTypes/my-club-0'),{id:'my-club-0',clubId:'my-club',name:'산행',schemaVersion:2,version:1,deletedAt:null});});
  const into=moilyLegacyBackup({version:1,records:records.map(r=>({...r,id:r.id.replace(/^0/,'1')}))},{targets:{oreunaerim:{clubId:'my-club',types:{hike:'my-club-0'}},personal:{clubId:'my-club',types:{hike:'my-club-0'}}}});
  await assertSucceeds(write(a,'alice',{...into,data:{...into.data,certifications:[]}}));
  if((await getDoc(doc(a,'accounts/alice/activityTypes/my-club-food'))).data()?.clubId!=='my-club')throw new Error('Legacy type not created in existing club');
 }
 // Trash → permanent delete.
 {
  const P='accounts/alice/';const gone=Timestamp.now();
  await env.withSecurityRulesDisabled(async ctx=>{
   const db=ctx.firestore();const put=(p,d)=>setDoc(doc(db,P+p),{schemaVersion:2,version:1,deletedAt:null,...d});
   await put('clubs/pc1',{id:'pc1',name:'삭제할 동호회',status:'active'});
   await put('activityTypes/pc1-0',{id:'pc1-0',clubId:'pc1',name:'등산'});
   await put('customFields/pf1',{id:'pf1',clubId:'pc1',label:'코스',type:'text'});
   await put('schedulesV2/ps1',{id:'ps1',clubId:'pc1',title:'살아있는 일정',status:'planned'});
   await put('schedulesV2/ps2',{id:'ps2',clubId:'pc1',title:'휴지통 일정',status:'planned',deletedAt:gone});
   await put('activities/pa1',{id:'pa1',clubId:'pc1',status:'completed',deletedAt:gone});
   await put('activities/pa2',{id:'pa2',clubId:'pc1',status:'completed'});
   await put('certifications/classic__관악산',{id:'classic__관악산',clubId:'',activityId:'pa1',status:'revoked'});
   await put('certifications/classic__도봉산',{id:'classic__도봉산',clubId:'',activityId:'pa2',status:'revoked'});
   await put('certifications/classic__수락산',{id:'classic__수락산',clubId:'',activityId:'pa1',status:'valid'});
   await put('goals/pg1',{id:'pg1',clubId:'pc1',title:'목표'});
   await put('goals/pg2',{id:'pg2',clubId:null,title:'전체 목표',deletedAt:gone});
   for(let i=0;i<40;i++)await put('schedulesV2/pm'+i,{id:'pm'+i,clubId:'pc1',title:'반복 '+i,status:'planned'});
  });
  // Only trashed records can go while the club is alive.
  await assertFails(deleteDoc(doc(a,P+'schedulesV2/ps1')));
  await assertFails(deleteDoc(doc(b,P+'schedulesV2/ps2')));
  await assertFails(deleteDoc(doc(guest,P+'schedulesV2/ps2')));
  await assertSucceeds(deleteDoc(doc(a,P+'schedulesV2/ps2')));
  await assertFails(deleteDoc(doc(a,P+'activities/pa2')));
  await assertFails(deleteDoc(doc(a,P+'certifications/classic__도봉산')));
  await assertFails(deleteDoc(doc(a,P+'certifications/classic__수락산')));
  const act=writeBatch(a);act.delete(doc(a,P+'activities/pa1'));act.delete(doc(a,P+'certifications/classic__관악산'));
  await assertSucceeds(act.commit());
  await assertSucceeds(deleteDoc(doc(a,P+'goals/pg2')));
  await assertFails(deleteDoc(doc(a,P+'goals/pg1')));
  await assertFails(deleteDoc(doc(a,P+'activityTypes/pc1-0')));
  await assertFails(deleteDoc(doc(a,P+'customFields/pf1')));
  await assertFails(deleteDoc(doc(a,P+'clubs/pc1')));
  // A trashed club: everything under it goes, in large batches, then the club itself.
  await env.withSecurityRulesDisabled(ctx=>updateDoc(doc(ctx.firestore(),P+'clubs/pc1'),{status:'trashed'}));
  await assertFails(deleteDoc(doc(b,P+'schedulesV2/ps1')));
  const cascade=writeBatch(a);
  for(const p of ['activityTypes/pc1-0','customFields/pf1','schedulesV2/ps1','activities/pa2','goals/pg1',...Array.from({length:40},(_,i)=>'schedulesV2/pm'+i)])cascade.delete(doc(a,P+p));
  await assertSucceeds(cascade.commit());
  await assertSucceeds(deleteDoc(doc(a,P+'clubs/pc1')));
  // Leftovers of a club that is already gone can still be removed (retry after a partial delete).
  await assertSucceeds(deleteDoc(doc(a,P+'certifications/classic__도봉산')));
  await assertFails(deleteDoc(doc(a,'accounts/alice/clubs/rc1')));
  if((await getDoc(doc(a,P+'schedulesV2/pm0'))).exists())throw new Error('Cascade delete failed');
 }
 if((await getDoc(doc(a,desktop))).data().calendarView!=='week'||(await getDoc(doc(a,common))).data().theme!=='dark')throw new Error('Preference isolation failed');
 // 11-14-2 회원 탈퇴: only with the owner's settings/moilyWithdrawal marker can live records, settings and share links be deleted.
 {
  const c=env.authenticatedContext('carol').firestore(),P='accounts/carol/';
  await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore();const put=(p,d)=>setDoc(doc(db,p),d);
   await put(P+'clubs/wc1',{id:'wc1',name:'탈퇴 동호회',status:'active',schemaVersion:2,version:1,deletedAt:null});
   await put(P+'schedulesV2/ws1',{id:'ws1',clubId:'wc1',title:'살아 있는 일정',status:'planned',schemaVersion:2,version:1,deletedAt:null});
   await put(P+'settings/moilyProfile',{nickname:'캐럴',onboardingCompleted:true});
   await put(P+'settings/moilyConsent',{termsAccepted:true});
   await put(P+'preferences/common',{theme:'dark'});
   await put('shareOwnersV2/'+'w'.repeat(32),{ownerId:'carol',scheduleId:'ws1',revokedAt:null});
   await put('sharesV2/'+'w'.repeat(32),{snapshot:{title:'t'},revokedAt:null,expiresAt:null});
   await put('shareOwnersV2/'+'x'.repeat(32),{ownerId:'alice',scheduleId:'s',revokedAt:null});
  });
  // Without the marker nothing live can go.
  await assertFails(deleteDoc(doc(c,P+'schedulesV2/ws1')));
  await assertFails(deleteDoc(doc(c,P+'settings/moilyProfile')));
  await assertFails(deleteDoc(doc(c,'sharesV2/'+'w'.repeat(32))));
  // The marker: owner only, server time, nothing else.
  await assertFails(setDoc(doc(b,P+'settings/moilyWithdrawal'),{requestedAt:serverTimestamp()}));
  await assertFails(setDoc(doc(c,P+'settings/moilyWithdrawal'),{requestedAt:serverTimestamp(),extra:1}));
  await assertSucceeds(setDoc(doc(c,P+'settings/moilyWithdrawal'),{requestedAt:serverTimestamp()}));
  await assertFails(setDoc(doc(c,P+'settings/moilyWithdrawal'),{requestedAt:serverTimestamp()})); // no update
  // Another person still cannot delete carol's data, nor carol someone else's link.
  await assertFails(deleteDoc(doc(b,P+'schedulesV2/ws1')));
  await assertFails(deleteDoc(doc(c,'shareOwnersV2/'+'x'.repeat(32))));
  await assertFails(deleteDoc(doc(a,'accounts/alice/clubs/rc1')));
  // With the marker the owner deletes everything, share links first (as the app does), the marker last.
  const wipe=writeBatch(c);
  wipe.delete(doc(c,'sharesV2/'+'w'.repeat(32)));wipe.delete(doc(c,'shareOwnersV2/'+'w'.repeat(32)));
  for(const p of ['schedulesV2/ws1','clubs/wc1','settings/moilyProfile','settings/moilyConsent','preferences/common','settings/profile','schedules/none'])wipe.delete(doc(c,P+p));
  await assertSucceeds(wipe.commit());
  await assertSucceeds(deleteDoc(doc(c,P+'settings/moilyWithdrawal')));
  // Marker gone: deleting live records is refused again.
  await env.withSecurityRulesDisabled(async ctx=>{await setDoc(doc(ctx.firestore(),P+'schedulesV2/ws2'),{id:'ws2',clubId:'wc9',title:'t',status:'planned',schemaVersion:2,version:1,deletedAt:null});await setDoc(doc(ctx.firestore(),P+'clubs/wc9'),{id:'wc9',name:'x',status:'active',schemaVersion:2,version:1,deletedAt:null});});
  await assertFails(deleteDoc(doc(c,P+'schedulesV2/ws2')));
 }
 // 11-14-4 bookmarks: owner creates "<kind>_<targetId>" with server time, may delete, never edits; others cannot touch them.
 {
  const P='accounts/alice/bookmarks/';
  await assertSucceeds(setDoc(doc(a,P+'schedule_s1'),{kind:'schedule',targetId:'s1',createdAt:serverTimestamp()}));
  await assertSucceeds(setDoc(doc(a,P+'activity_a-1'),{kind:'activity',targetId:'a-1',createdAt:serverTimestamp()}));
  await assertSucceeds(getDocs(collection(a,'accounts/alice/bookmarks')));
  await assertFails(getDocs(collection(b,'accounts/alice/bookmarks')));
  await assertFails(setDoc(doc(a,P+'schedule_s1'),{kind:'schedule',targetId:'s1',createdAt:serverTimestamp()})); // no edit
  await assertFails(setDoc(doc(a,P+'schedule_s2'),{kind:'schedule',targetId:'s9',createdAt:serverTimestamp()})); // id must match
  await assertFails(setDoc(doc(a,P+'club_c1'),{kind:'club',targetId:'c1',createdAt:serverTimestamp()}));
  await assertFails(setDoc(doc(a,P+'schedule_s3'),{kind:'schedule',targetId:'s3',createdAt:serverTimestamp(),note:'x'}));
  await assertFails(setDoc(doc(a,P+'schedule_s4'),{kind:'schedule',targetId:'s4',createdAt:Timestamp.fromMillis(1)}));
  await assertFails(setDoc(doc(b,P+'schedule_s5'),{kind:'schedule',targetId:'s5',createdAt:serverTimestamp()}));
  await assertFails(deleteDoc(doc(b,P+'schedule_s1')));
  await assertSucceeds(deleteDoc(doc(a,P+'schedule_s1')));
 }
 // 11-18-4 인증·도전: owner adds templates or their own programs, edits, hides (status removed); template ids and catalog ids are fixed; never deleted.
 {
  const P='accounts/alice/challenges/';
  const now={schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null};
  const tpl={id:'classic',field:'hike',templateId:'classic',catalogId:'classic',title:'100대 명산',goal:100,sortOrder:1,status:'active',...now};
  const own={id:'own1',field:'run',templateId:null,catalogId:'own1',title:'풀코스 마라톤',goal:null,sortOrder:2,status:'active',...now};
  const r=n=>({version:n,updatedAt:serverTimestamp()});
  await assertSucceeds(setDoc(doc(a,P+'classic'),tpl));
  await assertSucceeds(setDoc(doc(a,P+'own1'),own));
  await assertFails(getDoc(doc(b,P+'classic')));
  await assertFails(setDoc(doc(b,'accounts/alice/challenges/x1'),{...own,id:'x1',catalogId:'x1'}));
  await assertFails(setDoc(doc(a,P+'plus'),{...tpl,id:'plus',templateId:'plus',catalogId:'classic'})); // template catalog must match
  await assertFails(setDoc(doc(a,P+'bad1'),{...own,id:'bad1',catalogId:'bad1',field:'swim'}));
  await assertFails(setDoc(doc(a,P+'bad2'),{...own,id:'bad2',catalogId:'bad2',goal:0}));
  await assertFails(setDoc(doc(a,P+'bad3'),{...own,id:'bad3',catalogId:'bad3',goal:1.5}));
  await assertFails(setDoc(doc(a,P+'bad4'),{...own,id:'bad4',catalogId:'bad4',title:'x'.repeat(61)}));
  await assertFails(setDoc(doc(a,P+'bad5'),{...own,id:'bad5',catalogId:'bad5',templateId:'nope'}));
  await assertFails(setDoc(doc(a,P+'bad6'),{...own,id:'bad6',catalogId:'bad6',extra:1}));
  await assertSucceeds(updateDoc(doc(a,P+'own1'),{title:'하프 마라톤',goal:12,...r(2)}));
  await assertFails(updateDoc(doc(a,P+'own1'),{catalogId:'other',...r(3)}));
  await assertFails(updateDoc(doc(a,P+'own1'),{title:'stale',...r(2)}));
  await assertSucceeds(updateDoc(doc(a,P+'classic'),{status:'removed',...r(2)}));
  await assertSucceeds(updateDoc(doc(a,P+'classic'),{status:'active',...r(3)}));
  await assertFails(updateDoc(doc(a,P+'classic'),{deletedAt:serverTimestamp(),...r(4)}));
  await assertFails(deleteDoc(doc(a,P+'classic')));
  await assertFails(updateDoc(doc(b,P+'classic'),{status:'removed',...r(4)}));
 }
 // 11-28-1 club cover: this club's own Storage path and a Firebase download link, or null
 {const p='accounts/alice/clubs/cv1',base={id:'cv1',name:'Cover',status:'active',schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null};
  const good={path:'accounts/alice/clubs/cv1/cover-1796212492657.jpg',url:'https://firebasestorage.googleapis.com/v0/b/x/o/a?alt=media&token=t'};
  await assertSucceeds(setDoc(doc(a,p),{...base,cover:good}));
  await assertSucceeds(updateDoc(doc(a,p),{cover:null,version:2,updatedAt:serverTimestamp()}));
  // 11-28-1b photo position x/y (0–100)
  await assertSucceeds(updateDoc(doc(a,p),{cover:{...good,x:30,y:100},version:3,updatedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(doc(a,p),{cover:{...good,x:0,y:0},version:4,updatedAt:serverTimestamp()}));
  for(const bad of [{...good,x:101},{...good,y:-1},{...good,x:'50'},{url:good.url,x:50,y:50},{path:good.path}])
   await assertFails(updateDoc(doc(a,p),{cover:bad,version:5,updatedAt:serverTimestamp()}));
  for(const bad of [{...good,path:'accounts/bob/clubs/cv1/cover-1796212492657.jpg'},{...good,path:'accounts/alice/clubs/other/cover-1796212492657.jpg'},{...good,url:'https://evil.example/x.jpg'},{...good,extra:1},'https://firebasestorage.googleapis.com/x'])
   await assertFails(updateDoc(doc(a,p),{cover:bad,version:5,updatedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(doc(a,p),{cover:{...good,x:50,y:50},version:5,updatedAt:serverTimestamp()}));}
 // 11-28-2 record photos: up to 10 {path,url} of this record's own files
 {const p='accounts/alice/activities/ph1',rec={id:'ph1',schemaVersion:2,version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deletedAt:null,clubId:'c9',activityTypeId:'t1',scheduleId:null,completedAt:Timestamp.fromDate(new Date('2026-11-01T09:00:00Z')),actualDistance:null,actualDuration:null,actualCost:null,review:'',attachmentIds:[],customValues:{},status:'completed'};
  const ph=n=>({path:'accounts/alice/activities/ph1/photo-1796212492657-'+n+'.jpg',url:'https://firebasestorage.googleapis.com/v0/b/x/o/p'+n+'?alt=media&token=t'});
  await assertSucceeds(setDoc(doc(a,p),{...rec,photos:[ph(0),ph(1)]}));
  await assertSucceeds(updateDoc(doc(a,p),{photos:Array.from({length:10},(_,i)=>ph(i)),version:2,updatedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(doc(a,p),{photos:[],version:3,updatedAt:serverTimestamp()}));
  for(const bad of [Array.from({length:11},(_,i)=>ph(i%10)),[{...ph(0),path:'accounts/alice/activities/other/photo-1796212492657-0.jpg'}],[{...ph(0),path:'accounts/bob/activities/ph1/photo-1796212492657-0.jpg'}],[ph(0),{...ph(1),url:'https://evil.example/a.jpg'}],[{path:ph(0).path}],[{...ph(0),x:1}],'photo',[ph(0),ph(1),ph(2),ph(3),ph(4),ph(5),ph(6),ph(7),ph(8),{...ph(9),path:'x'}]])
   await assertFails(updateDoc(doc(a,p),{photos:bad,version:4,updatedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(doc(a,p),{photos:[ph(3)],version:4,updatedAt:serverTimestamp()}));}
 /* 11-30-1 공지사항 */
 {
  await env.withSecurityRulesDisabled(async ctx=>{await setDoc(doc(ctx.firestore(),'admins/alice'),{addedAt:Timestamp.now()});});
  const n=(id,o={})=>({id,title:'점검 안내',body:'12월 10일 새벽에 잠깐 점검해요.',pinned:false,status:'draft',version:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),publishedAt:null,authorId:'alice',...o});
  await assertSucceeds(getDoc(doc(a,'admins/alice')));
  await assertFails(getDoc(doc(b,'admins/alice')));
  await assertSucceeds(getDoc(doc(b,'admins/bob')));
  await assertFails(getDocs(collection(a,'admins')));
  await assertFails(setDoc(doc(b,'admins/bob'),{addedAt:serverTimestamp()}));
  await assertFails(setDoc(doc(a,'admins/bob'),{addedAt:serverTimestamp()}));
  await assertFails(setDoc(doc(b,'notices/n1'),n('n1',{authorId:'bob'})));
  await assertFails(setDoc(doc(guest,'notices/n1'),n('n1')));
  await assertSucceeds(setDoc(doc(a,'notices/n1'),n('n1')));
  await assertFails(getDoc(doc(b,'notices/n1')));
  await assertSucceeds(getDoc(doc(a,'notices/n1')));
  await assertSucceeds(getDocs(collection(a,'notices')));
  await assertFails(getDocs(collection(b,'notices')));
  for(const bad of [{title:''},{title:'가'.repeat(41)},{body:''},{body:'가'.repeat(2001)},{pinned:'yes'},{status:'hidden'},{status:'published'},{publishedAt:Timestamp.now()},{authorId:'bob'},{extra:1},{version:2}])
   await assertFails(setDoc(doc(a,'notices/n2'),n('n2',bad)));
  await assertFails(setDoc(doc(a,'notices/n3'),n('n4')));
  await assertSucceeds(updateDoc(doc(a,'notices/n1'),{status:'published',publishedAt:serverTimestamp(),version:2,updatedAt:serverTimestamp()}));
  await assertSucceeds(getDoc(doc(b,'notices/n1')));
  await assertFails(getDoc(doc(guest,'notices/n1')));
  await assertSucceeds(getDocs(query(collection(b,'notices'),where('status','==','published'))));
  await assertFails(getDocs(collection(b,'notices')));
  await assertFails(updateDoc(doc(b,'notices/n1'),{title:'바꿈',version:3,updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(doc(a,'notices/n1'),{title:'오래된 버전',version:2,updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(doc(a,'notices/n1'),{authorId:'bob',version:3,updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(doc(a,'notices/n1'),{publishedAt:null,version:3,updatedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(doc(a,'notices/n1'),{pinned:true,title:'점검 안내 (수정)',version:3,updatedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(doc(a,'notices/n1'),{status:'draft',publishedAt:null,version:4,updatedAt:serverTimestamp()}));
  await assertFails(getDoc(doc(b,'notices/n1')));
  await assertFails(deleteDoc(doc(b,'notices/n1')));
  await assertSucceeds(deleteDoc(doc(a,'notices/n1')));
 }
 console.log('All rules assertions and preference isolation checks passed');
} finally { await env.cleanup(); }
