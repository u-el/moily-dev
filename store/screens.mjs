/* 11-32-3 스토어 스크린샷: 앱 화면 코드(renderHome · renderClubs · renderActivity)에 예시 데이터를 넣어 그려요.
   ?s=home | home2 | home3 | clubs | activity. 실제 회원 데이터와 Firebase는 쓰지 않아요. */
import {renderHome} from '../moily-home.mjs?v=11-31-3';
import {renderClubs} from '../moily-clubs.mjs?v=11-29-8';
import {renderActivity} from '../moily-activity.mjs?v=11-29-8';
import {navigation} from '../moily-components.mjs';
import {moilyIcon} from '../moily-icons.mjs?v=11-29-6';
window.onerror=(m,src,l)=>{document.title='ERR '+m+' @'+src+':'+l;};
window.addEventListener('unhandledrejection',e=>{document.title='ERR '+(e.reason?.message||e.reason);});
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const day=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return key(d);};
const ts=k=>{const d=new Date(k+'T09:00:00');return {toDate:()=>d,toMillis:()=>d.getTime()};};
const clubs=[
 {id:'c1',name:'주말 산행 크루',category:'등산',color:'#4CAF6A',isPrimary:true,sortOrder:0},
 {id:'c2',name:'한강 러닝 클럽',category:'러닝',color:'#5B9BE6',sortOrder:1},
 {id:'c3',name:'목요 테니스',category:'테니스',color:'#F4A23C',sortOrder:2},
 {id:'c4',name:'동네 맛집 탐방',category:'먹벙',color:'#EF6F8E',sortOrder:3}
].map(c=>({status:'active',deletedAt:null,ownerId:'demo',...c}));
const types=[['t1','c1','산행','#4CAF6A'],['t2','c1','백패킹','#2F8F6B'],['t3','c2','러닝','#5B9BE6'],['t4','c3','테니스','#F4A23C'],['t5','c4','먹벙','#EF6F8E']]
 .map(([id,clubId,name,color])=>({id,clubId,name,color,deletedAt:null}));
const sch=(id,clubId,activityTypeId,title,startDate,o={})=>({id,clubId,activityTypeId,title,startDate,endDate:o.endDate||startDate,status:o.status||'planned',location:o.location||'',customValues:{startTime:o.time||''},deletedAt:null});
const schedules=[
 sch('s1','c1','t1','북한산 백운대 산행',day(0),{time:'08:00',location:'북한산성 탐방지원센터'}),
 sch('s2','c2','t3','한강 야간 10K',day(1),{time:'20:00',location:'여의나루역'}),
 sch('s3','c3','t4','목요 정기 테니스',day(3),{time:'19:30',location:'올림픽공원 테니스장'}),
 sch('s4','c4','t5','성수동 브런치 모임',day(5),{time:'11:00',location:'성수'}),
 sch('s5','c1','t2','가평 백패킹',day(9),{endDate:day(10),location:'가평'}),
 sch('s6','c2','t3','하프 마라톤 연습',day(12),{time:'07:00'}),
 ...[-3,-6,-10,-13,-17,-20,-24].map((n,i)=>sch('p'+i,clubs[i%4].id,['t1','t3','t4','t5'][i%4],'지난 모임 '+(i+1),day(n),{status:'completed'}))
];
const act=(id,clubId,activityTypeId,title,n,o={})=>({id,clubId,activityTypeId,status:'completed',completedAt:ts(day(n)),customValues:{completedDate:day(n),title},actualDistance:o.km,actualDuration:o.min,photos:[],deletedAt:null,version:1});
const activities=[
 act('a1','c1','t1','관악산 연주대 일출 산행',-2,{km:8.4,min:280}),
 act('a2','c2','t3','반포 한강 5K',-4,{km:5.2,min:31}),
 act('a3','c3','t4','목요 정기 테니스',-6,{min:120}),
 act('a4','c1','t1','도봉산 신선대',-9,{km:9.1,min:300}),
 act('a5','c2','t3','잠실 10K',-11,{km:10.1,min:58}),
 act('a6','c4','t5','을지로 노포 투어',-13),
 act('a7','c2','t3','한강 야간 런',-16,{km:7.0,min:42}),
 act('a8','c1','t2','홍천 백패킹',-20,{km:6.3,min:200}),
 act('a9','c3','t4','목요 정기 테니스',-27,{min:120})
];
const goals=[
 {id:'g1',title:'이번 달 산행 4번',period:'month',metricType:'count',targetValue:4,clubId:'c1',status:'active',deletedAt:null},
 {id:'g2',title:'올해 러닝 300km',period:'year',metricType:'distance',targetValue:300,clubId:'c2',baseline:212,status:'active',deletedAt:null},
 {id:'g3',title:'이번 달 활동 12번',period:'month',metricType:'count',targetValue:12,status:'active',deletedAt:null}
];
const data={profile:{nickname:'지우'},clubs,schedules,activityTypes:types,activities,goals,certifications:[],challenges:[],bookmarks:[],errors:{}};
const s=new URLSearchParams(location.search).get('s')||'home';
const route=s.startsWith('home')?'home':s;
const routes={home:'홈',calendar:'캘린더',clubs:'모임',activity:'기록',my:'MY'},icons={home:'home',calendar:'calendar',clubs:'clubs',activity:'record',my:'user'};
document.getElementById('shell-nav-items').replaceChildren(navigation(Object.entries(routes).map(([k,label])=>({label,active:k===route,href:'#'+k,icon:moilyIcon(icons[k])}))));
for(const a of document.querySelectorAll('.shell-tool[data-icon]'))a.prepend(moilyIcon(a.dataset.icon));
document.getElementById('shell-main').dataset.page=route;
document.getElementById('shell-title').textContent=routes[route];
const content=document.getElementById('shell-content'),noop=async()=>{};
try{localStorage.setItem('moily-start-guide-hidden','1');}catch{}
if(route==='home'){
 content.replaceChildren(renderHome(data,{},null,{},null,{installed:true}));
 const card=content.querySelector('.home-recent-card');
 if(card&&!card.querySelector('img')){card.classList.remove('is-plain');const img=document.createElement('img');img.className='home-recent-img';img.src='../moily-home-hero.webp';img.alt='';card.prepend(img);}
}else if(route==='clubs'){
 const redraw=()=>content.replaceChildren(renderClubs(data,{},{},redraw,noop,noop,noop,noop,noop,noop));redraw();
}else if(route==='activity'){
 const state={},redraw=()=>content.replaceChildren(renderActivity(data,state,redraw,{templates:{},bookmark:noop,create:noop,update:noop}));redraw();
}
document.fonts.ready.then(()=>{
 const target=s==='home2'?'.home-week':s==='home3'?'.home-goals':'';if(target){const t=content.querySelector(target);if(t)window.scrollTo(0,t.getBoundingClientRect().top+scrollY-64);}
 document.body.dataset.ready='1';
});
