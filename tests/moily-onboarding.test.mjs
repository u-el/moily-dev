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
await ok(()=>{assert.equal((html.match(/aria-current="step"/g)||[]).length,2);assert.ok(html.includes('/* 11-20-1 login screen and step frame */'));assert.ok(html.includes('moily-login.mjs?v=11-20-1'));});
console.log(n+' onboarding tests passed');
