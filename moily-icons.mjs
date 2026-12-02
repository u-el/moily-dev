/* 11-15-1 icon set for concept B: 24×24 line icons (stroke follows currentColor), drawn for moily. — not copied from a
   third-party icon pack. Activity icons sit on a soft round tint (moily-design.css .moily-activity-icon). */
const P={
 hike:'<path d="M3 19 9.5 8.5l3.8 6 2.2-3.2L21 19z"/><path d="M8.2 10.6l1.3 1.3 1.4-1.3"/><circle cx="17.5" cy="5.5" r="1.6"/>',
 run:'<circle cx="14.5" cy="4.6" r="1.8"/><path d="M7.5 21l3.2-5.2 3.3 2.2.9 3"/><path d="M6 11.2l3.4-2.6 3.6.8 2.2 3.2 3.3.9"/><path d="M13 9.4l-2.3 6.4"/>',
 bike:'<circle cx="6" cy="16" r="3.6"/><circle cx="18" cy="16" r="3.6"/><path d="M6 16l4-7h5.2L18 16"/><path d="M10 9l2.4 7H6"/><path d="M13.6 6h2.6"/>',
 tennis:'<circle cx="12" cy="12" r="8.5"/><path d="M5.2 6.8c2.6 1.6 3.9 3.4 3.9 5.2s-1.3 3.6-3.9 5.2"/><path d="M18.8 6.8c-2.6 1.6-3.9 3.4-3.9 5.2s1.3 3.6 3.9 5.2"/>',
 more:'<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>',
 home:'<path d="M4 11 12 4l8 7"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5"/>',
 calendar:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 clubs:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.4-3.3 3-5.2 6-5.2s5.6 1.9 6 5.2"/><circle cx="17" cy="9.5" r="2.5"/><path d="M15.8 14.6c2.6.1 4.8 1.7 5.2 4.6"/>',
 record:'<path d="M4 20V10.5L12 4l8 6.5V20z"/><path d="M9 17v-3.5M12 17v-6M15 17v-2"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4 3.9-6.3 8-6.3s7.4 2.3 8 6.3"/>',
 bell:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4z"/><path d="M10 21h4"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
 bookmark:'<path d="M6.5 3.5h11V21L12 17l-5.5 4z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 chevron:'<path d="m9 5.5 6.5 6.5L9 18.5"/>',
 filter:'<path d="M4 7h8.5M17.5 7H20M4 17h2.5M11.5 17H20"/><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>',
 today:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15.2" r="2"/>',
 check:'<path d="m6.5 12.5 3.6 3.6 7.4-8"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
 crown:'<path d="M4 18.5h16M4.5 16 3.5 7.5l5 4 3.5-6 3.5 6 5-4-1 8.5z"/>',
 camera:'<path d="M4 8h3.2l1.6-2.5h6.4L16.8 8H20v11H4z"/><circle cx="12" cy="13.3" r="3.3"/>',
 /* 11-22-2 설정 (gear) */
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.5"/>',
 /* 11-22-1 여행 (suitcase) */
 travel:'<rect x="4" y="7.5" width="16" height="12" rx="2.5"/><path d="M9 7.5V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6v1.9M9 11v5M15 11v5"/>',
 flag:'<path d="M6 21V4"/><path d="M6 4.5h11.5l-2.4 4 2.4 4H6"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'
};
export const moilyIconNames=Object.freeze(Object.keys(P));
/* Activity kind for a club template or activity type name. */
export function moilyActivityKind(categoryOrName){
 const v=String(categoryOrName||'');
 if(/^(hiking)$|산행|등산|백패킹|트레킹/.test(v))return 'hike';
 if(/^(running)$|러닝|달리기|마라톤/.test(v))return 'run';
 if(/^(cycling)$|자전거|라이딩|사이클/.test(v))return 'bike';
 if(/^(tennis)$|테니스/.test(v))return 'tennis';
 if(/^(travel)$|여행/.test(v))return 'travel';
 return 'more';
}
/* <svg class="moily-icon"> for a name above (unknown names draw nothing). label → role=img with a name, else hidden. */
export function moilyIcon(name,{label='',size=24}={}){
 const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
 s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width',String(size));s.setAttribute('height',String(size));s.setAttribute('class','moily-icon');
 s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');
 if(label){s.setAttribute('role','img');s.setAttribute('aria-label',label);}else s.setAttribute('aria-hidden','true');
 s.innerHTML=P[name]||'';
 return s;
}
/* Round tinted activity badge (등산·러닝·자전거·테니스·더보기). */
export function moilyActivityIcon(kind,{label=''}={}){
 const k=Object.hasOwn(P,kind)&&['hike','run','bike','tennis','travel','more'].includes(kind)?kind:'more';
 const span=document.createElement('span');span.className='moily-activity-icon';span.dataset.kind=k;
 span.append(moilyIcon(k,{label}));
 return span;
}
