const DAY=86400000;
function parse(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('날짜를 확인해 주세요.');const d=new Date(s+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s||d.getUTCFullYear()<1900)throw Error('날짜를 확인해 주세요.');return d;}
const key=d=>d.toISOString().slice(0,10);
const add=(d,n)=>new Date(+d+n*DAY);
function month(d,n){const x=new Date(+d);x.setUTCDate(1);x.setUTCMonth(x.getUTCMonth()+n);const last=new Date(+x);last.setUTCMonth(last.getUTCMonth()+1,0);x.setUTCDate(Math.min(d.getUTCDate(),last.getUTCDate()));return x;}
export function generateOccurrences({startDate,endDate=startDate,frequency,interval=1,days=[],ending='never',until,count=10},limit=10){
 const start=parse(startDate),end=parse(endDate),duration=(end-start)/DAY;
 if(duration<0||!['daily','weekly','monthly','yearly'].includes(frequency)||!Number.isInteger(interval)||interval<1||interval>99||!Number.isInteger(limit)||limit<1||limit>999||!['never','date','count'].includes(ending))throw Error('반복 조건을 확인해 주세요.');
 const stop=ending==='date'?parse(until):null;if(stop&&stop<start)throw Error('종료일은 시작일 이후여야 합니다.');
 if(ending==='count'&&(!Number.isInteger(count)||count<1||count>999))throw Error('반복 횟수를 확인해 주세요.');
 if(frequency==='weekly'&&(!Array.isArray(days)||!days.length||days.some(d=>!Number.isInteger(d)||d<0||d>6)))throw Error('반복 요일을 선택해 주세요.');
 const weekdays=[...new Set(days)].sort((a,b)=>a-b),rows=[],seen=new Set(),target=Math.min(limit+1,ending==='count'?count:Infinity);
 const week=add(start,-start.getUTCDay());
 function emit(d){if(d<start)return true;if(d.getUTCFullYear()>9999|| (stop&&d>stop))return false;const k=key(d);if(!seen.has(k)){const e=add(d,duration);if(e.getUTCFullYear()>9999)throw Error('일정 날짜 범위를 초과했어요.');seen.add(k);rows.push({startDate:k,endDate:key(e)});}return rows.length<target;}
 outer:for(let i=0;rows.length<target;i++){if(frequency==='weekly'){for(const w of weekdays)if(!emit(add(week,i*interval*7+w)))break outer;}else{const d=frequency==='daily'?add(start,i*interval):month(start,i*interval*(frequency==='yearly'?12:1));if(!emit(d))break;}}
 return {occurrences:rows.slice(0,limit),hasMore:rows.length>limit};
}
