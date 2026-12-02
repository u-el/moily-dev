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
/* 11-20-4 관심 활동 12 (decision 7). The first five are the original values; club templates stay at those five.
   11-26-3 (11-26 decision 3): +8 before 기타 → 20. firestore.rules lists the same values. */
export const MOILY_INTERESTS=Object.freeze([["hiking","등산"],["running","러닝"],["cycling","자전거"],["tennis","테니스"],["golf","골프"],["travel","여행"],["study","스터디"],["photo","사진"],["camping","캠핑"],["food","맛집/먹방"],["culture","놀이/문화"],["swimming","수영"],["yoga","요가 · 필라테스"],["fitness","헬스"],["climbing","클라이밍"],["soccer","축구 · 풋살"],["badminton","배드민턴"],["reading","독서"],["boardgame","보드게임"],["other","기타"]].map(x=>Object.freeze(x)));
export const MOILY_INTEREST_VALUES=Object.freeze(MOILY_INTERESTS.map(x=>x[0]));
export function interestLabel(value){return MOILY_INTERESTS.find(x=>x[0]===value)?.[1]||'';}
export function validInterests(list){return Array.isArray(list)&&list.length<=MOILY_INTEREST_VALUES.length&&list.every(x=>MOILY_INTEREST_VALUES.includes(x));}
