import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
let n=0;const ok=async f=>{await f();n++;};
const html=readFileSync('moily-login.html','utf8'),js=readFileSync('moily-login.mjs','utf8');

// ---------- 11-20-1 login screen and step frame ----------
await ok(()=>{assert.ok(html.includes('class="login-art"'));assert.ok(html.includes('우리의 모든 모임, 모일리.'));});
await ok(()=>{assert.ok(html.includes('카카오로 시작하기'));assert.ok(js.includes("button('Google로 시작하기'"));assert.ok(html.indexOf('id="kakao"')<html.indexOf('id="google"'));});
await ok(()=>{assert.ok(html.includes('id="login-hint"'));assert.ok(js.includes("$('login-hint').hidden=!!user"));assert.ok(!html.includes('Apple'));assert.ok(!html.includes('이메일로'));});
await ok(()=>{const s=html.match(/<ol class="ob-steps"[^>]*>/g);assert.equal(s.length,4);s.forEach((x,i)=>assert.ok(x.includes('4단계 중 '+(i+1)+'단계')));});
await ok(()=>{for(const l of ['약관 동의','프로필','관심 활동','완료'])assert.ok(html.includes('<span class="ob-step-label">'+l+'</span>'),l);assert.ok(!/STEP 0\d \/ 04/.test(html));});
await ok(()=>{assert.equal((html.match(/aria-current="step"/g)||[]).length,4);assert.ok(html.includes('/* 11-20-1 login screen and step frame */'));assert.ok(html.replace(/\?v=[\w-]+/g,'?v=@').includes('moily-login.mjs?v=@'));});

// ---------- 11-20-2 consent screen ----------
const sync=readFileSync('sync.mjs','utf8'),rules=readFileSync('firestore.rules','utf8');
await ok(()=>{assert.ok(html.includes('모두 동의합니다'));const ids=[...html.matchAll(/<div class="ob-consent-row"><label><input type="checkbox" id="(\w+)">/g)].map(m=>m[1]);assert.deepEqual(ids,['terms','privacy','age','marketing']);});
await ok(()=>{assert.equal((html.match(/class="ob-tag is-required">필수/g)||[]).length,3);assert.equal((html.match(/class="ob-tag">선택/g)||[]).length,1);assert.ok(html.includes('만 14세 이상입니다'));assert.ok(!html.includes('위치기반'));});
await ok(()=>{assert.equal((html.match(/class="ob-more" aria-expanded="false" aria-controls="(\w+)-note"/g)||[]).length,4);for(const id of ['terms','privacy','age','marketing'])assert.ok(html.includes('id="'+id+'-note" class="ob-note moily-caption" hidden'),id);});
await ok(()=>{assert.ok(js.includes("const choices=['terms','privacy','age','marketing'].map($),required=choices.slice(0,3);"));assert.ok(js.includes('age:choices[2].checked,marketing:choices[3].checked'));assert.ok(js.includes('next.disabled=saving||!required.every(x=>x.checked);'));});
await ok(()=>{assert.ok(sync.includes("choices.age!==true"));assert.ok(sync.includes('ageConfirmed:true,marketingAccepted:choices.marketing'));assert.ok(rules.includes("&& d.ageConfirmed == true"));});
await ok(()=>{assert.ok(html.includes('/* 11-20-2 consent screen */'));assert.ok(!html.includes('<details>'));});

// ---------- 11-20-3 profile step ----------
const {nicknameProblem,cleanBio,profileInitial}=await import('../moily-profile-core.mjs?v=11-20-3');
await ok(()=>{assert.equal(nicknameProblem('뚜기'),'');assert.equal(nicknameProblem('Ab12'),'');assert.equal(nicknameProblem(' 열두글자닉네임입니다요 '),'');});
await ok(()=>{assert.equal(nicknameProblem('  '),'닉네임을 입력해 주세요.');assert.ok(nicknameProblem('가').includes('2~12자'));assert.ok(nicknameProblem('a'.repeat(13)).includes('2~12자'));});
await ok(()=>{for(const v of ['새 이름','뚜기!','ㄱㄴ','😀😀'])assert.ok(nicknameProblem(v).includes('한글, 영문, 숫자만')||nicknameProblem(v).includes('2~12'),v);});
await ok(()=>{assert.equal(cleanBio('  산과   여행 '),'산과 여행');assert.equal(profileInitial(' moily'),'M');assert.equal(profileInitial(''),'');});
await ok(()=>{for(const k of ['id="ob-avatar-letter"','id="nickname-clear"','maxlength="12"','id="nickname-help">2~12자, 한글 · 영문 · 숫자','id="bio" class="moily-input" type="text" maxlength="40"','한 줄 소개 <span class="ob-opt">(선택)</span>','/* 11-20-3 profile step */'])assert.ok(html.includes(k),k);});
await ok(()=>{assert.ok(js.includes('cleanBio(bio.value)'));assert.ok(js.includes("$('ob-avatar-empty').toggleAttribute('hidden',!!c)"));assert.ok(js.includes("profileNext.disabled=profileSaving||!!problem"));assert.ok(js.includes("bio.value=draftProfile?.bio||''"));assert.ok(sync.includes('...(bio?{bio}:{}),updatedAt:serverTimestamp()});'));});

// ---------- 11-20-4 interests step ----------
const core=await import('../moily-profile-core.mjs?v=11-26-3');
await ok(()=>{assert.equal(core.MOILY_INTERESTS.length,20);assert.equal(core.MOILY_INTEREST_VALUES.at(-1),'other');assert.deepEqual(core.MOILY_INTEREST_VALUES.slice(0,5),['hiking','running','cycling','tennis','golf']);assert.equal(core.interestLabel('food'),'맛집/먹방');assert.equal(core.interestLabel('x'),'');});
await ok(()=>{assert.ok(core.validInterests([]));assert.ok(core.validInterests(core.MOILY_INTEREST_VALUES));assert.ok(core.validInterests(['swimming','boardgame']));assert.ok(!core.validInterests(['skiing']));assert.ok(!core.validInterests('hiking'));assert.ok(!core.validInterests(Array(21).fill('hiking')));});
await ok(()=>{const vals=[...html.matchAll(/<label class="ob-tile"><input type="checkbox" value="(\w+)">/g)].map(m=>m[1]);assert.deepEqual(vals,[...core.MOILY_INTEREST_VALUES]);for(const [,l] of core.MOILY_INTERESTS)assert.ok(html.includes('<span class="ob-tile-label">'+l+'</span>'),l);});
await ok(()=>{assert.ok(html.indexOf('id="profile-next"')<html.indexOf('id="interests-step"'));assert.equal((html.match(/class="ob-tile-check"/g)||[]).length,20);assert.ok(html.includes('.ob-tile:has(input:checked) .ob-tile-check{display:block}'));});
await ok(()=>{assert.ok(js.includes("const interestsNext=button('다음'"));assert.ok(js.includes("const interestsBack=button('이전'"));});
await ok(()=>{const r=readFileSync('firestore.rules','utf8');assert.ok(r.includes("d.interests.size() <= 20"));for(const v of core.MOILY_INTEREST_VALUES)assert.ok(r.includes("'"+v+"'"),v);const s2=readFileSync('sync.mjs','utf8');assert.equal((s2.match(/!validInterests\(interests\)/g)||[]).length,2);assert.ok(!s2.includes("interests.length>5"));});
await ok(()=>{const my=readFileSync('moily-my.mjs','utf8');assert.ok(my.includes('const interestLabels=MOILY_INTERESTS;'));});

// ---------- 11-20-5 welcome screen ----------
await ok(()=>{assert.ok(!html.includes('id="club-step"'));assert.ok(!js.includes('createMoilyFirstClub'));assert.ok(!js.includes('resumeClub'));assert.ok(!/STEP 0\d/.test(html));});
await ok(()=>{assert.ok(html.includes('<h2 id="welcome-title" class="moily-heading">환영해요!</h2>'));assert.equal((html.match(/<li><span class="ob-tip-ico"/g)||[]).length,3);for(const k of ['관심 모임을 만들어 보세요','일정을 등록하고 함께해요','활동을 기록하고 성과를 확인해요'])assert.ok(html.includes(k),k);});
await ok(()=>{assert.ok(html.indexOf('id="welcome-start"')<html.indexOf('id="welcome-club"'));assert.ok(html.includes('href="./moily-shell.html#clubs-new">첫 모임 만들기</a>'));assert.ok(html.includes('id="welcome-legacy" class="ob-text-link"'));});
await ok(()=>{assert.ok(js.includes("draftProfile=saved;await finishOnboarding();"));assert.ok(js.includes("$('welcome-club').hidden=!!result.club;"));assert.ok(js.includes("'님, 모일리 회원이 되었어요.'"));assert.ok(js.includes("c.hash='#clubs-new'"));});
await ok(()=>{const sh=readFileSync('moily-shell.mjs','utf8');assert.ok(sh.includes("if(key==='clubs-new'){pendingIntent='club';"));assert.ok(sh.includes("if(intent==='club'&&next==='clubs')clubState.creating=true;"));});
await ok(()=>{assert.ok(html.includes('<svg class="ob-welcome-art" viewBox="0 0 280 130"'));assert.ok(html.includes('M124 76L136 87L158 62'));assert.ok(html.includes('/* 11-20-5 welcome screen */'));assert.ok(!html.includes('#welcome-club{'));assert.ok(!html.includes('#club-'));});
console.log(n+' onboarding tests passed');
