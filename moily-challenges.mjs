/* 11-18-4 인증·도전 (opt-in programs). A member starts with none and adds templates per activity field, or makes their own.
   Certification records keep pointing at a catalog id: templates use their fixed id (classic · plus · island · parks),
   a member's own program uses its document id. Removing a program only hides it (status 'removed'); records stay. */
export const moilyChallengeFields=Object.freeze([['hike','등산'],['run','러닝'],['bike','자전거'],['tennis','테니스'],['golf','골프'],['travel','여행'],['study','스터디'],['etc','기타']]);
export const moilyChallengeTemplates=Object.freeze([
 {id:'classic',field:'hike',title:'100대 명산',goal:100,names:['100대 명산','100대명산']},
 {id:'plus',field:'hike',title:'100+ 명산',goal:114,names:['100+ 명산','100+','100플러스 명산','100플러스','백플']},
 {id:'island',field:'hike',title:'섬앤산',goal:100,names:['섬앤산','섬&산']},
 {id:'parks',field:'hike',title:'국립공원 탐방',goal:23,names:['국립공원 탐방','국립공원']}
].map(t=>Object.freeze({...t,names:Object.freeze(t.names)})));
const squash=s=>String(s||'').replace(/\s/g,'');
/* Template for a stored certification type or catalog id ("100플러스 명산", "plus" → 100+), or null. */
export function moilyChallengeTemplate(text){
 const t=squash(text);if(!t)return null;
 return moilyChallengeTemplates.find(x=>x.id===t||x.names.some(n=>squash(n)===t))||null;
}
export const moilyChallengeLimits=Object.freeze({title:60,goal:10000,count:100});
export function moilyValidChallengeDraft(d){
 return !!d&&moilyChallengeFields.some(([k])=>k===d.field)&&typeof d.title==='string'&&d.title.trim().length>=1&&d.title.trim().length<=moilyChallengeLimits.title
  &&(d.goal==null||(Number.isInteger(d.goal)&&d.goal>=1&&d.goal<=moilyChallengeLimits.goal));
}
/* Programs a member should start with (decision 2): every catalog that already has a valid certification but no program
   document yet (a removed program stays removed). Returns drafts for saveMoilyChallenges. */
export function moilyChallengesToAdopt(data){
 if(!Array.isArray(data.challenges)||!Array.isArray(data.certifications)||data.errors?.challenges||data.errors?.certifications)return [];
 const known=new Set(data.challenges.flatMap(c=>[c.id,c.catalogId]));
 const out=new Map();
 for(const c of data.certifications){
  if(c.deletedAt||c.status!=='valid'||typeof c.catalogId!=='string'||!c.catalogId.trim())continue;
  const t=moilyChallengeTemplate(c.catalogId),key=t?t.id:c.catalogId.trim();
  if(known.has(key)||out.has(key))continue;
  out.set(key,t?{templateId:t.id}:{field:'hike',title:key.slice(0,moilyChallengeLimits.title),goal:null,catalogId:key});
 }
 return [...out.values()];
}
