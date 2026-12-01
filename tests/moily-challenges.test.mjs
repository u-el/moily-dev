import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
/* 11-18-4 인증·도전 storage: templates, draft checks, programs adopted from existing certifications, wiring. */
const {moilyChallengeFields,moilyChallengeTemplates,moilyChallengeTemplate,moilyValidChallengeDraft,moilyChallengesToAdopt}=await import('../moily-challenges.mjs?v=11-18-4');
let n=0;const ok=f=>{f();n++;};

// ---------- Fields and templates ----------
ok(()=>assert.deepEqual(moilyChallengeFields.map(x=>x[1]),['등산','러닝','자전거','테니스','골프','여행','스터디','기타']));
ok(()=>assert.deepEqual(moilyChallengeTemplates.map(t=>[t.id,t.field,t.title,t.goal]),[['classic','hike','100대 명산',100],['plus','hike','100+',114],['island','hike','섬앤산',100],['parks','hike','국립공원 탐방',23]]));
ok(()=>{for(const [text,id] of [['100플러스 명산','plus'],['100+','plus'],['백플','plus'],['plus','plus'],['100대명산','classic'],['섬&산','island'],['국립공원','parks']])assert.equal(moilyChallengeTemplate(text)?.id,id,text);assert.equal(moilyChallengeTemplate('지리산 종주'),null);assert.equal(moilyChallengeTemplate(''),null);});
ok(()=>assert.ok(Object.isFrozen(moilyChallengeTemplates)&&Object.isFrozen(moilyChallengeTemplates[0])));

// ---------- Draft checks (same limits as the rules) ----------
ok(()=>{assert.equal(moilyValidChallengeDraft({field:'run',title:'풀코스 마라톤',goal:null}),true);assert.equal(moilyValidChallengeDraft({field:'run',title:'  하프  ',goal:12}),true);});
ok(()=>{for(const bad of [{field:'swim',title:'x',goal:null},{field:'run',title:' ',goal:null},{field:'run',title:'x'.repeat(61),goal:null},{field:'run',title:'x',goal:0},{field:'run',title:'x',goal:1.5},{field:'run',title:'x',goal:10001},null])assert.equal(moilyValidChallengeDraft(bad),false,JSON.stringify(bad));});

// ---------- Programs to start with (decision 2) ----------
const certs=[{catalogId:'classic',status:'valid'},{catalogId:'classic',status:'valid'},{catalogId:'100플러스 명산',status:'valid'},{catalogId:'island',status:'revoked'},{catalogId:'지리산 종주',status:'valid'},{catalogId:'plus',status:'valid',deletedAt:1}];
ok(()=>assert.deepEqual(moilyChallengesToAdopt({challenges:[],certifications:certs}),[{templateId:'classic'},{templateId:'plus'},{field:'hike',title:'지리산 종주',goal:null,catalogId:'지리산 종주'}]));
// a removed program stays removed; one already there is not added twice
ok(()=>assert.deepEqual(moilyChallengesToAdopt({challenges:[{id:'classic',catalogId:'classic',status:'removed'},{id:'adopt-1',catalogId:'지리산 종주',status:'active'}],certifications:certs}),[{templateId:'plus'}]));
// nothing while either list is loading or failed
ok(()=>{assert.deepEqual(moilyChallengesToAdopt({certifications:certs}),[]);assert.deepEqual(moilyChallengesToAdopt({challenges:[],certifications:certs,errors:{challenges:'x'}}),[]);});

// ---------- Wiring ----------
const sync=readFileSync('sync.mjs','utf8'),shell=readFileSync('moily-shell.mjs','utf8'),core=readFileSync('moily-data-core.mjs','utf8'),rules=readFileSync('firestore.rules','utf8');
ok(()=>{assert.ok(sync.includes("['challenges',['challenges'],true]"));assert.ok(sync.includes("moilyWithdrawCollections=Object.freeze(['bookmarks','challenges',"));for(const f of ['saveMoilyChallenges','updateMoilyChallenge','removeMoilyChallenge'])assert.ok(sync.includes('export async function '+f+'('),f);});
ok(()=>{assert.ok(core.includes("'certifications','challenges']"));assert.ok(core.includes("challenges:['field','templateId','catalogId','title','goal','sortOrder','status']"));});
ok(()=>{assert.ok(shell.includes('reconcileGoals();reconcileChallenges();'));assert.ok(shell.includes('homeData.sync.fromCache)return'));});
ok(()=>{assert.ok(rules.includes('match /accounts/{uid}/challenges/{id}'));assert.ok(rules.includes("d.templateId in ['classic','plus','island','parks']"));});
ok(()=>{const files=['sync.mjs',...['moily-shell.mjs','moily-my.mjs','moily-activity.mjs']];for(const f of files){const s=readFileSync(f,'utf8');for(const m of s.matchAll(/\.\/(sync|moily-data-core|moily-challenges)\.mjs\?v=([\w-]+)/g))assert.equal(m[2],'11-18-4',f+' '+m[0]);}});

console.log(n+' challenges assertions passed');
process.exit(0);
