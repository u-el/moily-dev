import {moilyEmpty} from './moily-empty.mjs?v=11-29-6';
/* 11-18-7 기록 → 통계 tab: year picker, total with a donut by activity type (top 4 + 기타) and a legend with count and
   share, and the monthly trend for that year with this month highlighted. Rows: {date:'YYYY-MM-DD', type, distance?, duration?}. */
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
const svg=(tag,attrs)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;};
const pad=n=>String(n).padStart(2,'0');
const formatNumber=n=>Number(n).toLocaleString('ko-KR');
const formatDuration=m=>m>=60?formatNumber(Math.floor(m/60))+'시간'+(m%60?' '+m%60+'분':''):m+'분';
export const STAT_SLICES=4;

/* Years that have records, plus this year, newest first. */
export function statYears(rows,today){
 const now=Number(today.slice(0,4));
 return [...new Set([now,...rows.map(r=>Number(String(r.date).slice(0,4))).filter(y=>y>=2000&&y<=now)])].sort((a,b)=>b-a);
}
export function activityStats(rows,year,today){
 const y=String(year),list=rows.filter(r=>String(r.date).startsWith(y+'-'));
 const byType=new Map();for(const r of list){const k=r.type||'활동';byType.set(k,(byType.get(k)||0)+1);}
 const sorted=[...byType].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));
 const types=sorted.slice(0,STAT_SLICES);
 if(sorted.length>STAT_SLICES)types.push({name:'기타',count:sorted.slice(STAT_SLICES).reduce((s,x)=>s+x.count,0),other:true});
 const total=list.length;for(const t of types)t.ratio=total?t.count/total:0;
 const current=today.slice(0,4)===y?Number(today.slice(5,7)):null,last=current||12;
 const months=Array.from({length:last},(_,i)=>({month:i+1,count:list.filter(r=>r.date.slice(5,7)===pad(i+1)).length,current:current===i+1}));
 const sum=k=>list.reduce((s,r)=>s+(Number.isFinite(r[k])&&r[k]>0?r[k]:0),0);
 return {year:Number(y),total,types,months,distance:Math.round(sum('distance')*10)/10,duration:Math.round(sum('duration'))};
}
/* Shares as whole percents that add up to 100. */
export function percents(values){
 const total=values.reduce((s,v)=>s+v,0);if(!total)return values.map(()=>0);
 const raw=values.map(v=>v/total*100),out=raw.map(Math.floor);let left=100-out.reduce((s,v)=>s+v,0);
 for(const i of raw.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])){if(left<=0)break;out[i]++;left--;}
 return out;
}

export function renderStatsTab(rows,state,refresh,today){
 const root=el('section','stats-tab'),years=statYears(rows,today);
 const year=years.includes(Number(state.statYear))?Number(state.statYear):years[0],s=activityStats(rows,year,today);
 const head=el('div','activity-section-head'),select=el('select','activity-period');select.setAttribute('aria-label','통계 연도');
 select.replaceChildren(...years.map(y=>{const o=el('option','',y+'년');o.value=String(y);return o;}));select.value=String(year);select.onchange=()=>{state.statYear=Number(select.value);refresh();};
 head.append(el('h3','moily-card-title','활동 통계'),select);root.append(head);

 const card=el('section','moily-panel stats-card');
 if(!s.total){card.append(moilyEmpty({icon:'record',title:year+'년에는 기록한 활동이 없어요.',compact:true}));root.append(card);}
 else{
  const top=el('div','stats-total');top.append(el('span','stats-total-label','총 활동'),el('strong','stats-total-value',formatNumber(s.total)+'회'));
  const facts=[s.distance>0&&'이동 거리 '+formatNumber(s.distance)+'km',s.duration>0&&'활동 시간 '+formatDuration(s.duration)].filter(Boolean);
  if(facts.length)top.append(el('span','stats-total-facts',facts.join(' · ')));
  const pct=percents(s.types.map(t=>t.count));
  const body=el('div','stats-breakdown'),ring=svg('svg',{viewBox:'0 0 42 42',class:'stats-donut',role:'img','aria-label':year+'년 종류별 활동: '+s.types.map((t,i)=>t.name+' '+t.count+'회 '+pct[i]+'%').join(', ')});
  ring.append(svg('circle',{cx:21,cy:21,r:15.915,class:'stats-donut-track'}));
  let at=0;s.types.forEach((t,i)=>{const len=t.count/s.total*100;if(len>0)ring.append(svg('circle',{cx:21,cy:21,r:15.915,class:'stats-donut-slice','data-slice':String(t.other?5:i+1),'stroke-dasharray':len+' '+(100-len),'stroke-dashoffset':String(25-at)}));at+=len;});
  const center=svg('text',{x:21,y:21.5,class:'stats-donut-center','text-anchor':'middle','dominant-baseline':'middle'});center.textContent=formatNumber(s.total);ring.append(center);
  const legend=el('ul','stats-legend');
  s.types.forEach((t,i)=>{const li=el('li','stats-legend-row'),dot=el('span','stats-dot');dot.dataset.slice=String(t.other?5:i+1);li.append(dot,el('span','stats-legend-name',t.name),el('span','stats-legend-count',t.count+'회'),el('span','stats-legend-ratio',pct[i]+'%'));legend.append(li);});
  body.append(ring,legend);card.append(top,body);root.append(card);
 }

 const trend=el('section','moily-panel moily-stack stats-trend');trend.append(el('h3','moily-card-title','월별 활동 추이'));
 const max=Math.max(1,...s.months.map(m=>m.count));
 const chart=el('div','activity-chart stats-chart');chart.setAttribute('role','img');chart.setAttribute('aria-label',year+'년 월별 활동: '+s.months.map(m=>m.month+'월 '+m.count+'회').join(', '));
 chart.setAttribute('style','grid-template-columns:repeat('+s.months.length+',minmax(0,1fr))');
 for(const m of s.months){
  const col=el('div','activity-chart-col'+(m.current?' is-current':'')),bar=el('div','activity-chart-bar'+(m.current?' is-current':''));
  bar.setAttribute('style','height:'+(m.count?Math.max(6,Math.round(m.count/max*100)):0)+'%');
  const track=el('div','activity-chart-track');track.append(bar);
  col.append(m.current?el('span','stats-bubble',m.count+'회'):el('span','activity-chart-count',m.count?String(m.count):''),track,el('span','activity-chart-label',m.month+'월'));chart.append(col);
 }
 trend.append(chart);if(!s.total)trend.append(el('p','moily-caption','기록이 쌓이면 달마다 몇 번 활동했는지 보여 드려요.'));
 root.append(trend);
 return root;
}
