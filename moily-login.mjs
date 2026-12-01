import {button} from './moily-components.mjs';
import {nicknameProblem,cleanBio,profileInitial,NICK_MAX,BIO_MAX} from './moily-profile-core.mjs?v=11-20-3';
const $=id=>document.getElementById(id);
let api, busy=false, account=null, ready=false, generation=0, leaving=false;
const withdrawn=location.hash==='#withdrawn';
const home=new URL('./moily-shell.html',location.href);home.hash=withdrawn?'#home':location.hash;
/* 11-14-2: arriving here right after 회원 탈퇴 */
if(withdrawn){const note=document.createElement('p');note.className='moily-panel';note.setAttribute('role','status');note.textContent='탈퇴가 끝났어요. 계정과 모든 기록을 지웠어요. 그동안 moily.를 이용해 주셔서 고마워요.';document.querySelector('.social')?.before(note);}
$('welcome-start').href=home.href;
$('login-retry').onclick=()=>location.reload();
function goHome(){if(leaving)return;leaving=true;location.replace(home.href);}
const status=t=>{$('status').textContent=t;};
const kakao=$('kakao');
function refreshLogin(){google.disabled=kakao.disabled=!ready||busy||!!account;}
async function signIn(kind){
 if(!ready||busy||account)return;
 busy=true;refreshLogin();status(kind==='kakao'?'카카오 로그인 진행 중…':'Google 로그인 진행 중…');
 try{await (kind==='kakao'?api.loginKakao():api.login());}
 catch(e){
 const messages={'auth/popup-blocked':'팝업을 허용하고 다시 시도해 주세요.','auth/popup-closed-by-user':'로그인이 취소되었어요. 다시 시도할 수 있어요.','auth/cancelled-popup-request':'로그인이 취소되었어요. 다시 시도해 주세요.','auth/operation-not-allowed':'로그인 제공업체 설정을 확인해 주세요.','auth/unauthorized-domain':'허용된 인증 도메인을 확인해 주세요.','auth/account-exists-with-different-credential':'기존 로그인 방법으로 로그인해 주세요. 계정은 자동으로 통합되지 않아요.','auth/too-many-requests':'로그인 요청 한도에 도달했어요. 잠시 후 다시 시도해 주세요.','auth/network-request-failed':'인터넷 연결을 확인하고 다시 시도해 주세요.'};
 if(!account)status(messages[e?.code]||'로그인하지 못했어요. 외부 브라우저에서 다시 시도해 주세요.');
 }finally{busy=false;refreshLogin();}
}
const google=button('Google로 시작하기',{variant:'secondary',disabled:true,onClick:()=>signIn('google')});
/* 11-20-1 Google mark on the start button */
google.insertAdjacentHTML('afterbegin','<svg class="login-ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2-1.9 3.2-4.7 3.2-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>');
$('google').append(google);
kakao.addEventListener('click',()=>signIn('kakao'));
const out=button('로그아웃',{variant:'secondary',onClick:async()=>{out.disabled=true;try{await api.logout();}catch{status('로그아웃하지 못했어요. 다시 시도해 주세요.');out.disabled=false;}}});
$('logout').append(out);
/* 11-20-2: three required items (terms, privacy, age 14+) and one optional (marketing). */
const choices=['terms','privacy','age','marketing'].map($),required=choices.slice(0,3);
document.querySelectorAll('.ob-more').forEach(b=>b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));$(b.getAttribute('aria-controls')).hidden=!open;}));
const all=$('all-consent');
let saving=false;
const next=button('다음',{disabled:true,onClick:async()=>{
 if(saving||!account||!required.every(x=>x.checked))return;
 const uid=account.uid,g=generation;saving=true;refreshConsent();
 try{await api.saveMoilyConsent(uid,{terms:choices[0].checked,privacy:choices[1].checked,age:choices[2].checked,marketing:choices[3].checked});
 if(account?.uid!==uid||g!==generation)return;
 showProfile();
 }catch{if(account?.uid===uid)status('동의를 저장하지 못했어요. 다시 시도해 주세요.');}
 finally{saving=false;refreshConsent();}
}});
$('consent-next').append(next);
function refreshConsent(){all.checked=choices.every(x=>x.checked);all.indeterminate=!all.checked&&choices.some(x=>x.checked);next.disabled=saving||!required.every(x=>x.checked);all.disabled=saving;choices.forEach(x=>x.disabled=saving);}
all.addEventListener('change',()=>{choices.forEach(x=>x.checked=all.checked);refreshConsent();});
choices.forEach(x=>x.addEventListener('change',refreshConsent));
let draftProfile=null,profileSaving=false;
const nickname=$('nickname'), bio=$('bio'), interests=[...$('interests').querySelectorAll('input')];
/* 11-20-4: profile → interests screen; the draft is saved once, from the interests step. */
const profileNext=button('다음',{disabled:true,onClick:()=>{
 if(profileSaving||!account||nicknameProblem(nickname.value))return;
 $('profile-step').hidden=true;$('interests-step').hidden=false;refreshProfile();status('관심 활동을 골라 주세요.');globalThis.scrollTo?.(0,0);
}});
const interestsBack=button('이전',{variant:'secondary',onClick:()=>{if(profileSaving)return;$('interests-step').hidden=true;$('profile-step').hidden=false;status('닉네임과 소개를 설정해 주세요.');globalThis.scrollTo?.(0,0);}});
const interestsNext=button('다음',{onClick:async()=>{
 if(profileSaving||!account||nicknameProblem(nickname.value))return;
 const uid=account.uid,g=generation;profileSaving=true;refreshProfile();
 try{const saved=await api.saveMoilyProfile(uid,nickname.value,interests.filter(x=>x.checked).map(x=>x.value),cleanBio(bio.value));
 if(account?.uid!==uid||g!==generation)return;
 draftProfile=saved;await resumeClub();
 }catch{if(account?.uid===uid)status('프로필을 저장하지 못했어요. 다시 시도해 주세요.');}
 finally{profileSaving=false;refreshProfile();}
}});
$('profile-next').append(profileNext);$('interests-next').append(interestsNext);$('interests-back').append(interestsBack);
interests.forEach(x=>x.addEventListener('change',refreshProfile));
/* 11-20-3: first-letter preview, 2~12 check with a clear button, optional 소개. */
function refreshProfile(){const v=nickname.value,problem=nicknameProblem(v),help=$('nickname-help');
 $('nickname-count').textContent=Array.from(v.trim()).length+'/'+NICK_MAX;$('bio-count').textContent=Array.from(cleanBio(bio.value)).length+'/'+BIO_MAX;
 help.textContent=v.trim()&&problem?problem:'2~12자, 한글 · 영문 · 숫자';help.className=v.trim()&&problem?'is-error':'';
 const c=profileInitial(v);$('ob-avatar-letter').textContent=c;$('ob-avatar-empty').toggleAttribute('hidden',!!c);$('nickname-clear').hidden=!v||profileSaving;
 profileNext.disabled=profileSaving||!!problem;nickname.disabled=bio.disabled=profileSaving;interests.forEach(x=>x.disabled=profileSaving);
 interestsNext.disabled=profileSaving||!!problem;interestsBack.disabled=profileSaving;interestsNext.textContent=profileSaving?'저장 중…':'다음';
 const picked=interests.filter(x=>x.checked).length;$('interests-count').textContent=picked?picked+'개 골랐어요':'고르지 않고 넘어가도 돼요.';}
nickname.addEventListener('input',refreshProfile);bio.addEventListener('input',refreshProfile);
$('nickname-clear').addEventListener('click',()=>{nickname.value='';refreshProfile();nickname.focus();});
function showProfile(){ $('consent').hidden=true; $('continue').hidden=true; nickname.value=draftProfile?.nickname||'';bio.value=draftProfile?.bio||'';interests.forEach(x=>x.checked=(draftProfile?.interests||[]).includes(x.value));refreshProfile();$('interests-step').hidden=true;$('profile-step').hidden=false;status('닉네임과 소개를 설정해 주세요.');}
async function resumeProfile(){if(draftProfile?.nickname?.trim())await resumeClub();else showProfile();}
let clubSaving=false;
const clubName=$('club-name'),clubDescription=$('club-description'),clubColor=$('club-color');
const clubIcons={hiking:'⛰',running:'🏃',cycling:'🚲',tennis:'🎾',other:'◇'};
function selectedClubType(){return $('club-types').querySelector('input:checked')?.value||'hiking';}
function refreshClub(){
 const key=selectedClubType(),t=api.moilyClubTemplates[key],c=clubColor.value;
 $('club-preview').style.backgroundColor=c;
 const rgb=c.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 $('club-preview').style.color=(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])>.179?'#000':'#fff';
 $('club-preview-icon').textContent=clubIcons[key];$('club-preview-name').textContent=clubName.value.trim()||'나의 첫 모임';
 $('club-preview-description').textContent=clubDescription.value.trim()||t.label+' · 함께하는 즐거움';
 $('club-template').textContent='기본 활동: '+t.activities.join(' · ');
 createClub.disabled=clubSaving||!clubName.value.trim();skipClub.disabled=clubSaving;
 [clubName,clubDescription,clubColor,...$('club-types').querySelectorAll('input')].forEach(x=>x.disabled=clubSaving);
}
async function finishClub(){
 const uid=account.uid,g=generation;
 const result=await api.completeMoilyOnboarding(uid);
 if(account?.uid!==uid||g!==generation)return;
 $('club-step').hidden=true;$('profile-step').hidden=true;$('interests-step').hidden=true;$('continue').hidden=true;
 $('welcome-name').textContent=result.nickname+'님, 모일리에 오신 것을 환영해요!';
 const card=$('welcome-club');card.hidden=!result.club;card.textContent='';
 if(result.club){card.textContent=result.club.name+' · '+api.moilyClubTemplates[result.club.category]?.label+' · 첫 모임';card.style.border='2px solid '+result.club.color;}
 $('welcome').hidden=false;status('가입 완료');
}
const createClub=button('첫 모임 만들기',{disabled:true,onClick:async()=>{
 if(clubSaving||!account||!clubName.value.trim())return;
 const uid=account.uid;clubSaving=true;refreshClub();
 try{await api.createMoilyFirstClub(uid,{category:selectedClubType(),name:clubName.value,description:clubDescription.value,color:clubColor.value});
 if(account?.uid===uid)await finishClub();
 }catch{if(account?.uid===uid)status('모임을 저장하지 못했어요. 다시 시도해 주세요.');}
 finally{clubSaving=false;refreshClub();}
}});
const skipClub=button('나중에 만들기',{variant:'secondary',onClick:async()=>{if(!account||clubSaving)return;const uid=account.uid;clubSaving=true;refreshClub();try{await finishClub();}catch{if(account?.uid===uid)status('가입 완료 상태를 저장하지 못했어요. 다시 시도해 주세요.');}finally{clubSaving=false;refreshClub();}}});
$('club-create').append(createClub);$('club-skip').append(skipClub);
[clubName,clubDescription,clubColor].forEach(x=>x.addEventListener('input',refreshClub));
function showClub(){
 $('profile-step').hidden=true;$('interests-step').hidden=true;$('continue').hidden=true;
 const group=$('club-types');group.querySelectorAll('label').forEach(x=>x.remove());
 const picked=draftProfile?.interests||[],preferred=picked.find(x=>api.moilyClubTemplates[x])||(picked.length?'other':'hiking');
 Object.entries(api.moilyClubTemplates).forEach(([key,t])=>{const label=document.createElement('label'),input=document.createElement('input');input.type='radio';input.name='club-type';input.value=key;input.checked=key===preferred;label.append(input,document.createTextNode(clubIcons[key]+' '+t.label));group.append(label);input.addEventListener('change',()=>{clubColor.value=t.color;refreshClub();});});
 clubName.value='';clubDescription.value='';clubColor.value=api.moilyClubTemplates[selectedClubType()].color;refreshClub();$('club-step').hidden=false;status('첫 모임을 만들거나 나중에 만들 수 있어요.');
}
async function resumeClub(){const uid=account.uid;const existing=await api.getMoilyFirstClub(uid);if(account?.uid!==uid)return;if(existing){showClub();clubName.value=existing.name;clubDescription.value=existing.description||'';clubColor.value=existing.color;const radio=[...$('club-types').querySelectorAll('input')].find(x=>x.value===existing.category);if(radio)radio.checked=true;refreshClub();await finishClub();}else showClub();}
try{api=await import('./sync.mjs?v=11-20-4');api.observeAccount(async user=>{
 const current=++generation;account=user;$('login-retry').hidden=true;draftProfile=null;$('welcome').hidden=true;$('welcome-name').textContent='';$('welcome-club').textContent='';$('club-step').hidden=true;clubName.value='';clubDescription.value='';$('profile-step').hidden=true;$('interests-step').hidden=true;nickname.value='';bio.value='';interests.forEach(x=>x.checked=false);refreshProfile();$('consent').hidden=true;choices.forEach(x=>x.checked=false);refreshConsent();ready=true;refreshLogin();
 $('google').hidden=!!user;kakao.hidden=!!user;$('login-hint').hidden=!!user;$('continue').hidden=true;$('logout').hidden=!user;
 if(!user){status('카카오 또는 Google 계정으로 시작해 주세요.');return;}
 status('모일리 프로필 확인 중…');
 try{const profile=await api.ensureMoilyProfile(user.uid);if(current!==generation)return;draftProfile=profile;
 if(profile.onboardingCompleted===true){status('모일리 가입 완료 계정입니다.');goHome();return;}
 const consent=await api.getMoilyConsent(user.uid);if(current!==generation)return;
 if(consent?.termsVersion==='test-1'&&consent?.privacyVersion==='test-1'&&consent.termsAccepted===true&&consent.privacyAccepted===true){await resumeProfile();}
 else{status('가입을 위해 약관에 동의해 주세요.');$('consent').hidden=false;}
 }catch(e){if(current!==generation)return;$('login-retry').hidden=false;status('프로필을 확인하지 못했어요. 연결 및 개발용 보안 규칙을 확인한 뒤 새로고침해 주세요.');}
 });}catch{$('login-retry').hidden=false;status('인증을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.');}
