import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
let n=0;const ok=async f=>{await f();n++;};
const html=readFileSync('moily-login.html','utf8'),js=readFileSync('moily-login.mjs','utf8');

// ---------- 11-20-1 login screen and step frame ----------
await ok(()=>{assert.ok(html.includes('class="login-art"'));assert.ok(html.includes('우리의 모든 모임, 모일리.'));});
await ok(()=>{assert.ok(html.includes('카카오로 시작하기'));assert.ok(js.includes("button('Google로 시작하기'"));assert.ok(html.indexOf('id="kakao"')<html.indexOf('id="google"'));});
await ok(()=>{assert.ok(html.includes('id="login-hint"'));assert.ok(js.includes("$('login-hint').hidden=!!user"));assert.ok(!html.includes('Apple'));assert.ok(!html.includes('이메일로'));});
await ok(()=>{const s=html.match(/<ol class="ob-steps"[^>]*>/g);assert.equal(s.length,2);assert.ok(s[0].includes('4단계 중 1단계'));assert.ok(s[1].includes('4단계 중 2단계'));});
await ok(()=>{for(const l of ['약관 동의','프로필','관심 활동','완료'])assert.ok(html.includes('<span class="ob-step-label">'+l+'</span>'),l);assert.ok(!/STEP 0\d \/ 04/.test(html));});
await ok(()=>{assert.equal((html.match(/aria-current="step"/g)||[]).length,2);assert.ok(html.includes('/* 11-20-1 login screen and step frame */'));assert.ok(html.includes('moily-login.mjs?v=11-20-3b'));});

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
console.log(n+' onboarding tests passed');
