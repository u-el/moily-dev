import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
/* 11-18-4 인증·도전 storage: templates, draft checks, programs adopted from existing certifications, wiring. */
const {moilyChallengeFields,moilyChallengeTemplates,moilyChallengeTemplate,moilyValidChallengeDraft,moilyChallengesToAdopt}=await import('../moily-challenges.mjs?v=11-18-4');
let n=0;const ok=f=>{f();n++;};

// ---------- Fields and templates ----------
ok(()=>assert.deepEqual(moilyChallengeFields.map(x=>x[1]),['등산','러닝','자전거','테니스','골프','여행','스터디','기타']));
ok(()=>assert.deepEqual(moilyChallengeTemplates.map(t=>[t.id,t.field,t.title,t.goal]),[['classic','hike','100대 명산',100],['plus','hike','100+ 명산',114],['island','hike','섬앤산',100],['parks','hike','국립공원 탐방',23]]));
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
ok(()=>{const files=['sync.mjs',...['moily-shell.mjs','moily-my.mjs','moily-activity.mjs']];for(const f of files){const s=readFileSync(f,'utf8');for(const m of s.matchAll(/\.\/(sync|moily-data-core|moily-challenges)\.mjs\?v=([\w-]+)/g))assert.equal(m[2],m[1]==='sync'?'11-25-3d':'11-19-1',f+' '+m[0]);}});


// ---------- 11-18-5 인증·도전 tab ----------
{
 const {installFakeDom}=await import('./fake-dom.mjs');installFakeDom();globalThis.window??={scrollTo(){}};
 const {renderActivity,certificationOverview,myChallenges}=await import('../moily-activity.mjs?v=11-18-5');
 const base={clubs:[{id:'c1',name:'오르내림',category:'hiking',status:'active'}],activityTypes:[],activities:[],schedules:[{id:'s1',clubId:'c1',title:'둘레길 3코스',startDate:'2999-01-02',status:'planned',customValues:{certificationType:'지리산 둘레길',certificationTarget:'3코스'}}],goals:[],
  certifications:[{id:'x1',catalogId:'100플러스 명산',targetId:'가리산',status:'valid'},{id:'x2',catalogId:'지리산 둘레길',targetId:'1코스',status:'valid'},{id:'x3',catalogId:'parks',targetId:'설악산',status:'valid'}]};
 const progs=[{id:'own1',templateId:null,catalogId:'own1',field:'hike',title:'지리산 둘레길',goal:22,sortOrder:2,status:'active',version:3},{id:'plus',templateId:'plus',catalogId:'plus',field:'hike',title:'100+',goal:114,sortOrder:1,status:'active',version:1},{id:'parks',templateId:'parks',catalogId:'parks',field:'hike',title:'국립공원 탐방',goal:23,sortOrder:3,status:'removed',version:2},{id:'old',templateId:null,catalogId:'old',field:'run',title:'풀코스',goal:null,sortOrder:4,status:'removed',version:2}];
 const data={...base,challenges:progs};
 ok(()=>assert.deepEqual(myChallenges(data).map(c=>c.id),['plus','own1']));
 ok(()=>{const o=certificationOverview(data,{today:'2026-12-01'});assert.deepEqual(o.map(x=>[x.id,x.label,x.goal,x.count]),[['plus','100+ 명산',114,1],['own1','지리산 둘레길',22,1]]);assert.deepEqual(o[1].planned.map(x=>x.target),['3코스']);});
 const calls=[];const api={saveChallenges:async d=>{calls.push(['save',d]);return d.map(x=>x.templateId||x.id||'new1');},updateChallenge:async(...a)=>{calls.push(['update',...a]);},removeChallenge:async(...a)=>{calls.push(['remove',...a]);}};
 const host=document.createElement('main');let cur=data;const state={tab:'certs'};const draw=()=>host.replaceChildren(renderActivity(cur,state,draw,api));
 const cls=c=>host.all(x=>String(x.className||'').split(' ').includes(c));const btn=txt=>host.find(x=>x.tagName==='BUTTON'&&x.textContent.includes(txt));
 // empty, loading, failed
 cur={...base,challenges:[]};draw();
 ok(()=>{assert.ok(host.textContent.includes('아직 추가한 인증·도전이 없어요'));assert.equal(cls('cert-catalog').length,0);assert.ok(btn('인증·도전 추가하기'));});
 ok(()=>{cur={...base,challenges:null};draw();assert.ok(host.textContent.includes('인증·도전을 불러오는 중'));cur={...base,challenges:[],errors:{challenges:true}};draw();assert.ok(host.textContent.includes('불러오지 못했어요'));});
 ok(()=>{const seg=cls('activity-segment')[0];assert.equal(seg.children[1].textContent,'인증·도전');});
 // add sheet: field → templates → chosen → 추가
 cur=data;draw();
 await btn('추가').click();
 ok(()=>{assert.equal(state.challengeAdd,true);assert.ok(host.textContent.includes('분야를 고르면'));});
 await host.find(x=>x.tagName==='BUTTON'&&x.textContent==='러닝').click();
 ok(()=>assert.ok(host.textContent.includes('이 분야는 아직 준비된 템플릿이 없어요')));
 await host.find(x=>x.tagName==='BUTTON'&&x.textContent==='등산').click();
 ok(()=>{const o=cls('challenge-option');assert.deepEqual(o.map(x=>[x.textContent.includes('이미 추가했어요'),x.disabled]),[[false,false],[true,true],[false,false],[false,false]]);assert.equal(btn('추가').disabled,true);});
 await cls('challenge-option')[0].click();await cls('challenge-option')[3].click();
 ok(()=>{assert.deepEqual(state.challengePick,['classic','parks']);assert.equal(cls('challenge-chip').length,2);assert.ok(btn('2개 추가'));});
 await cls('challenge-chip')[1].click();
 ok(()=>assert.deepEqual(state.challengePick,['classic']));
 await btn('1개 추가').click();
 ok(()=>{assert.deepEqual(calls.pop(),['save',[{templateId:'classic'}]]);assert.equal(state.challengeAdd,false);assert.equal(state.certCatalog,'classic');assert.ok(state.message.includes('100대 명산'));});
 // own: create, name checks, revive a removed one
 state.challengeAdd=true;draw();await btn('나만의 인증·도전 만들기').click();
 const form=()=>host.find(x=>x.tagName==='FORM'),inp=n=>host.find(x=>x.name===n);
 const submit=async(title,field,goal)=>{inp('title').value=title;inp('field').value=field;inp('goal').value=goal;await form().fire('submit');};
 await submit('지리산 둘레길','hike','');ok(()=>{assert.ok(host.textContent.includes('같은 이름의 인증·도전이 있어요'));assert.equal(calls.length,0);});
 await submit('백플','hike','');ok(()=>{assert.ok(host.textContent.includes('템플릿에서 골라'));assert.equal(calls.length,0);});
 await submit('하프','','');ok(()=>assert.ok(host.textContent.includes('분야를 골라')));
 await submit('하프','run','0');ok(()=>assert.ok(host.textContent.includes('1부터 10,000')));
 await submit(' 하프 마라톤 ','run','12');ok(()=>{assert.deepEqual(calls.pop(),['save',[{field:'run',title:'하프 마라톤',goal:12}]]);assert.equal(state.challengeOwn,null);assert.equal(state.challengeAdd,false);});
 state.challengeOwn={field:''};draw();await submit('풀 코스','run','');
 ok(()=>{assert.deepEqual(calls.pop(),['save',[{field:'run',title:'풀 코스',goal:null,id:'old',catalogId:'old'}]]);assert.ok(state.message.includes('다시 추가했어요'));});
 // ⋯ menu: own has 수정 · 빼기, a template only 빼기
 state.certCatalog='own1';draw();await cls('cert-hero-more')[0].click();
 ok(()=>assert.deepEqual(cls('cert-menu-item').map(x=>x.textContent),['수정','빼기']));
 await btn('수정').click();
 ok(()=>{assert.equal(inp('title').value,'지리산 둘레길');assert.equal(inp('goal').value,'22');});
 await submit('지리산 둘레길 완주','hike','22');
 ok(()=>assert.deepEqual(calls.pop(),['update','own1',3,{field:'hike',title:'지리산 둘레길 완주',goal:22}]));
 state.certCatalog='plus';draw();await cls('cert-hero-more')[0].click();
 ok(()=>assert.deepEqual(cls('cert-menu-item').map(x=>x.textContent),['빼기']));
 await btn('빼기').click();
 ok(()=>{assert.deepEqual(calls.pop(),['remove','plus',1]);assert.ok(state.message.includes('뺐어요'));});
 // shell wiring and the schedule label
 const sh=readFileSync('moily-shell.mjs','utf8');
 ok(()=>{for(const k of ['saveChallenges:drafts=>themeApi.saveMoilyChallenges(uid,drafts)','removeChallenge:(id,version)=>themeApi.removeMoilyChallenge(uid,id,version)','&&!activityState.challengeOwn)refreshActivity();'])assert.ok(sh.includes(k),k);});
}

// ---------- 11-18-6 인증 유형 from my programs; goal metrics ----------
{
 const {certificationOptions,certificationOptionValue,certificationCatalog,certificationLabel,renderCompletion,myChallenges}=await import('../moily-activity.mjs?v=11-18-6');
 const data={challenges:[{id:'plus',templateId:'plus',catalogId:'plus',field:'hike',title:'100+',goal:114,sortOrder:1,status:'active'},{id:'own1',templateId:null,catalogId:'own1',field:'hike',title:'지리산 둘레길',goal:22,sortOrder:2,status:'active'},{id:'parks',templateId:'parks',catalogId:'parks',field:'hike',title:'국립공원 탐방',goal:23,sortOrder:3,status:'removed'}],
  certifications:[{id:'x1',catalogId:'지리산 둘레길',targetId:'1코스',status:'valid'},{id:'x2',catalogId:'own1',targetId:'2코스',status:'valid'}],activities:[],schedules:[]};
 // a template program stored as "100+" reads with the template name
 ok(()=>assert.deepEqual(myChallenges(data).map(c=>c.title),['100+ 명산','지리산 둘레길']));
 ok(()=>assert.deepEqual(certificationOptions(data),[['','선택 안 함'],['100+ 명산','100+ 명산'],['지리산 둘레길','지리산 둘레길']]));
 ok(()=>assert.deepEqual(certificationOptions({challenges:[]}),[['','선택 안 함']]));
 // old values select their program; unknown or removed stay as typed
 ok(()=>{for(const [v,want] of [['100플러스 명산','100+ 명산'],['백플','100+ 명산'],['100+','100+ 명산'],['지리산둘레길','지리산 둘레길'],['국립공원','국립공원'],['섬앤산','섬앤산'],['',''],[null,'']])assert.equal(certificationOptionValue(data,v),want,String(v));});
 ok(()=>{assert.deepEqual(certificationCatalog('지리산 둘레길',data),{id:'own1',label:'지리산 둘레길',goal:22});assert.equal(certificationCatalog('지리산 둘레길').id,'지리산 둘레길');assert.equal(certificationLabel('100플러스 명산'),'100+ 명산');assert.equal(certificationLabel('국립공원'),'국립공원 탐방');});
 // completion: an own program's certifications under its name or its id both count as done
 ok(()=>{const host=document.createElement('main');host.append(renderCompletion(data,{id:'s1',clubId:'c1',title:'둘레길',startDate:'2026-12-05',customValues:{certificationType:'지리산 둘레길',certificationTarget:'1코스, 2코스, 3코스'}},{onBack(){},onSave(){}}));
  const boxes=host.all(x=>x.tagName==='INPUT'&&x.type==='checkbox');assert.ok(boxes.length>=3);assert.ok(host.textContent.includes('3코스'));
  const done=host.all(x=>x.tagName==='INPUT'&&x.type==='checkbox'&&x.disabled).length;assert.equal(done,2);});
 // goals: new goals offer count · distance · duration; an existing cert goal keeps its type
 const {renderGoals,GOAL_METRICS}=await import('../moily-goals.mjs?v=11-18-6');
 ok(()=>assert.equal(GOAL_METRICS.find(m=>m[0]==='cert-plus')[1],'100+ 명산 인증'));
 ok(()=>{const s={goalCreating:true};const f=renderGoals({goals:[],clubs:[]},s,()=>{},{});const sel=f.find(x=>x.name==='metricType');assert.deepEqual(sel.children.map(o=>o.value),['count','distance','duration']);});
 ok(()=>{const s={goalEdit:'g1'};const f=renderGoals({goals:[{id:'g1',title:'섬앤산 30',metricType:'cert-island',period:'all',targetValue:30,version:1}],clubs:[],certifications:[],activities:[]},s,()=>{},{});const sel=f.find(x=>x.name==='metricType');assert.deepEqual(sel.children.map(o=>o.value),['count','distance','duration','cert-island']);assert.equal(sel.value,'cert-island');});
 const sh=readFileSync('moily-shell.mjs','utf8');
 ok(()=>{for(const k of ['options(certType,certificationOptions(homeData));','certificationOptionValue(homeData,values[n.name])',"value+' (인증·도전에 없음)'","['인증 유형',certificationLabel(cv.certificationType)]"])assert.ok(sh.includes(k),k);assert.ok(!sh.includes("['100플러스 명산','100+"));});
}

// ---------- 11-18-8 기록 check ----------
{
 const {renderActivity}=await import('../moily-activity.mjs?v=11-18-8');
 const data={clubs:[],activityTypes:[],activities:[],schedules:[],goals:[],certifications:[],challenges:[{id:'classic',templateId:'classic',catalogId:'classic',field:'hike',title:'100대 명산',goal:100,sortOrder:1,status:'active',version:1}]};
 const host=document.createElement('main');const state={tab:'certs'};const draw=()=>host.replaceChildren(renderActivity(data,state,draw,{}));draw();
 const cls=c=>host.all(x=>String(x.className||'').split(' ').includes(c));
 await cls('cert-hero-more')[0].click();
 ok(()=>{const m=cls('cert-menu')[0];assert.equal(m.getAttribute('role'),'group');assert.equal(cls('cert-hero-more')[0].getAttribute('aria-expanded'),'true');assert.equal(cls('cert-hero-more')[0].getAttribute('aria-haspopup'),null);});
 await cls('cert-menu')[0].onkeydown({key:'Escape'});
 ok(()=>{assert.equal(state.challengeMenu,null);assert.equal(cls('cert-menu').length,0);});
 ok(()=>assert.ok(readFileSync('moily-shell.css','utf8').includes('.moily .activity-form details>summary{padding:10px 0;cursor:pointer}')));
}
console.log(n+' challenges assertions passed');
process.exit(0);
