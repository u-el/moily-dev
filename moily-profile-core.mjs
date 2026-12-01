/* 11-20-3 profile input rules shared by sign-up and 회원 정보 관리 (11-20 decisions 4, 5). */
export const NICK_MIN=2,NICK_MAX=12,BIO_MAX=40;
export function nicknameProblem(value){
 const v=String(value??'').trim();
 if(!v)return '닉네임을 입력해 주세요.';
 const n=Array.from(v).length;
 if(n<NICK_MIN||n>NICK_MAX)return '닉네임은 '+NICK_MIN+'~'+NICK_MAX+'자로 입력해 주세요.';
 if(!/^[0-9A-Za-z가-힣]+$/.test(v))return '닉네임은 한글, 영문, 숫자만 쓸 수 있어요.';
 return '';
}
export function cleanBio(value){return String(value??'').trim().replace(/\s+/g,' ');}
export function profileInitial(value){const c=Array.from(String(value??'').trim())[0];return c?c.toUpperCase():'';}
