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
 /* 11-29-6 기록: a rising line on axes (the old house-with-bars looked like 홈) */record:'<path d="M4 4v16h16"/><path d="M7.5 15.5l3.5-4.2 3 2.6 5-6.4"/><path d="M16 7.5h3v3"/>',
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
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 /* 11-25-1 activity icons to choose from (same 24 grid, 1.8 stroke, round ends) */
 swim:'<circle cx="16.5" cy="6" r="1.7"/><path d="M5 12l4.5-3 3 2.4 3.5-2"/><path d="M3 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0"/><path d="M3 19.8c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0"/>',
 yoga:'<circle cx="12" cy="4.8" r="1.8"/><path d="M12 8v5.5"/><path d="M5.5 8.5 12 10.5l6.5-2"/><path d="M4.5 19c2.4-.4 4.6-1.8 7.5-4.8 2.9 3 5.1 4.4 7.5 4.8"/><path d="M8 19.5h8"/>',
 gym:'<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
 golf:'<path d="M9 19V3.5l7.5 3.2L9 10"/><path d="M4 20c1.5-.8 3-1.2 5-1.2s3.5.4 5 1.2"/><circle cx="18" cy="17" r="1.7"/>',
 soccer:'<circle cx="12" cy="12" r="8.5"/><path d="M12 8.2l3.2 2.3-1.2 3.8h-4l-1.2-3.8z"/><path d="M12 8.2V3.5M15.2 10.5l4.3-1.4M14 14.3l2.6 3.8M10 14.3l-2.6 3.8M8.8 10.5 4.5 9.1"/>',
 basketball:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17"/><path d="M6 6c2 1.8 3 3.8 3 6s-1 4.2-3 6M18 6c-2 1.8-3 3.8-3 6s1 4.2 3 6"/>',
 badminton:'<circle cx="12" cy="18.3" r="2.6"/><path d="M10 16.4 7 4.5h10l-3 11.9"/><path d="M10.7 4.5l.6 11.3M13.3 4.5l-.6 11.3M8.1 9.2h7.8"/>',
 bowling:'<path d="M8 3.5c-1.4 0-1.8 1.6-1.2 3.2.5 1.3-1.8 3.5-1.8 7.3 0 3 1 5.5 1.5 6.5h3c.5-1 1.5-3.5 1.5-6.5 0-3.8-2.3-6-1.8-7.3.6-1.6.2-3.2-1.2-3.2z"/><path d="M6.7 8.5h2.6"/><circle cx="16.5" cy="16" r="4.2"/><circle cx="15.5" cy="14.6" r=".5"/><circle cx="17.5" cy="14.9" r=".5"/>',
 climb:'<path d="M4.5 21 8 3.5h11l1.5 17.5z"/><circle cx="11" cy="8" r="1.1"/><circle cx="16" cy="10.8" r="1.1"/><circle cx="11.6" cy="14.6" r="1.1"/><circle cx="16.6" cy="17.4" r="1.1"/>',
 camp:'<path d="M3 20 12 5l9 15"/><path d="M2 20h20"/><path d="M12 13.5 9.5 20M12 13.5l2.5 6.5"/>',
 fish:'<path d="M5 12c2.5-3.5 5.3-5 8.5-5 3 0 5.3 1.9 6.5 5-1.2 3.1-3.5 5-6.5 5-3.2 0-6-1.5-8.5-5z"/><path d="M5 12 2.5 8.5M5 12l-2.5 3.5"/><circle cx="16" cy="11" r=".9"/>',
 ski:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.6 4.6 12 6.6l2.4-2M9.6 19.4 12 17.4l2.4 2"/>',
 dog:'<circle cx="6.8" cy="10.2" r="1.8"/><circle cx="10.3" cy="6.4" r="1.8"/><circle cx="13.7" cy="6.4" r="1.8"/><circle cx="17.2" cy="10.2" r="1.8"/><path d="M12 12c-3 0-5.5 3.5-5.5 5.8 0 1.6 1.2 2.4 2.7 2.4 1.2 0 1.9-.6 2.8-.6s1.6.6 2.8.6c1.5 0 2.7-.8 2.7-2.4 0-2.3-2.5-5.8-5.5-5.8z"/>',
 food:'<path d="M3.5 11.5h17c0 4.4-3.8 8-8.5 8s-8.5-3.6-8.5-8z"/><path d="M13.5 3.5l-2.5 8M19 4.5l-5.5 7"/>',
 cafe:'<path d="M4.5 9h12v5.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-1.8"/><path d="M8.5 3.5c-.8 1 .8 2 0 3M12.5 3.5c-.8 1 .8 2 0 3"/>',
 drink:'<path d="M4.5 4h6.5l-.5 6a2.75 2.75 0 0 1-5.5 0z"/><path d="M7.75 12.8V19.5M5.3 19.5h4.9"/><path d="M13 4h6.5l-.5 6a2.75 2.75 0 0 1-5.5 0z"/><path d="M16.25 12.8V19.5M13.8 19.5h4.9"/>',
 meet:'<path d="M3.5 4.5h11.5v8.5H9l-3.5 3v-3h-2z"/><path d="M15 8.5h5.5V16H19v2.8L16 16h-4.5v-3"/>',
 flash:'<path d="M13.5 2.5 5 13.5h6l-1 8 9-11.5h-6z"/>',
 book:'<path d="M12 6.5C10 5 7.5 4.5 3.5 4.5v14c4 0 6.5.5 8.5 2 2-1.5 4.5-2 8.5-2v-14c-4 0-6.5.5-8.5 2z"/><path d="M12 6.5v14"/>',
 photo:'<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17.5l5-4.5 3.5 3 3-2.5 4.5 4"/>',
 music:'<path d="M9 18V5.5l11-2V16"/><path d="M9 9.5l11-2"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
 show:'<path d="M3.5 7h17v3.2a1.8 1.8 0 0 0 0 3.6V17h-17v-3.2a1.8 1.8 0 0 0 0-3.6z"/><path d="M14.5 8.5v1.5M14.5 12v1.5M14.5 15.5v.5"/>',
 volunteer:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
 study:'<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6v4.4c1.5 1.4 3.4 2 5.5 2s4-.6 5.5-2v-4.4"/><path d="M21.5 9.5v5"/>',
 game:'<path d="M7.5 8h9a4.5 4.5 0 0 1 4.4 5.4l-.7 3.5a2.4 2.4 0 0 1-4.2 1L14.5 16h-5L8 17.9a2.4 2.4 0 0 1-4.2-1l-.7-3.5A4.5 4.5 0 0 1 7.5 8z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="15.5" cy="11.6" r=".7"/><circle cx="17.3" cy="13.4" r=".7"/>',
 /* 11-25-9 14 more (user chose 1 · 2순위, 2026-12-02), drawn on the same grid; kept in the locked 추가 후보 group until the user checks them */
 pingpong:'<circle cx="11" cy="9" r="6"/><path d="M9.6 14.8v4.7a1.4 1.4 0 0 0 2.8 0v-4.7"/><circle cx="19" cy="17" r="1.8"/>',
 baseball:'<path d="M4.4 18.4 16.6 4.6a2 2 0 0 1 2.8 2.8L5.6 19.6z"/><path d="m3.4 18.8 1.8 1.8"/><circle cx="7" cy="7" r="2.4"/>',
 volleyball:'<circle cx="12" cy="12" r="8.5"/><path d="M12 12c0-3.4-1.6-6.3-4.3-7.9"/><path d="M12 12c2.9 1.7 6.3 1.7 8.4.2"/><path d="M12 12c-2.9 1.7-4.6 4.6-4.1 7.8"/>',
 billiards:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="10.6" r="3.8"/><circle cx="12" cy="9.4" r="1"/><circle cx="12" cy="11.8" r="1.2"/>',
 dance:'<circle cx="13.5" cy="4.6" r="1.8"/><path d="M7.5 4l3.3 4.6 4.2.9 3.5-3"/><path d="M10.8 8.6l1.2 6-4.6 6.4"/><path d="M12 14.6l4.2 2.6-.6 3.8"/>',
 martial:'<path d="M8 3.5 4 6v14.5h16V6l-4-2.5"/><path d="m8 3.5 4 7 4-7"/><path d="M4 12.5h16"/><path d="m10.5 12.5-2 4M13.5 12.5l2 4"/>',
 surf:'<path d="M3 16.5C5.5 10.6 9.6 6.4 16 5c-3 2-4 4.5-3.5 7.5 1.5-1 3.5-1.2 5-.5"/><path d="M3 20.5c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0"/>',
 drive:'<path d="M3.8 16V12.8l2-4.4a2 2 0 0 1 1.8-1.2h8.8a2 2 0 0 1 1.8 1.2l2 4.4V16z"/><path d="M3.8 12.8h16.4"/><circle cx="7.6" cy="16.6" r="1.9"/><circle cx="16.4" cy="16.6" r="1.9"/>',
 cook:'<path d="M7 14.5a4 4 0 0 1-.8-7.9A5 5 0 0 1 12 3.5a5 5 0 0 1 5.8 3.1 4 4 0 0 1-.8 7.9"/><path d="M7 14.5V20h10v-5.5"/><path d="M7 17h10"/>',
 draw:'<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 2-.8 2-1.8 0-1.4-1.2-1.7-1.2-2.9 0-1 .8-1.8 1.8-1.8h2.4a3.5 3.5 0 0 0 3.5-3.5c0-4-3.8-7-8.5-7z"/><circle cx="7.8" cy="11.2" r="1"/><circle cx="10.4" cy="7.4" r="1"/><circle cx="15" cy="7.8" r="1"/>',
 craft:'<circle cx="10.5" cy="13.5" r="7"/><path d="M5 9.6c3 .5 6 2.5 8 6.5M5.6 16.6c2.5-.5 5.5.5 8.5 3M8.6 7c3 1.5 5 4 6 7.5"/><path d="M15 3.5l6 6"/>',
 plant:'<path d="M7 14h10l-1.3 6.5H8.3z"/><path d="M12 14V8.8"/><path d="M12 8.8c0-3 2-5 5.5-5 0 3.2-2 5-5.5 5zM12 10.6C12 8.1 10.3 6.6 7 6.6c0 2.6 1.8 4 5 4z"/>',
 language:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5M12 3.5C9.6 5.9 8.4 8.7 8.4 12s1.2 6.1 3.6 8.5"/>',
 invest:'<path d="M3.5 20.5h17"/><path d="M5 16l4.5-4.5 3.5 3 6-6.5"/><path d="M15 8h4v4"/>'
};
export const moilyIconNames=Object.freeze(Object.keys(P));
/* 11-25-1 the icons a club or activity type can pick, in four groups (decision 1). Labels are what the picker shows. */
/* 11-25-2b a group can be locked (locked:true): drawn, but not offered in the picker and not matched by name. 기타 (more) stays as the fallback.
   11-25-4b 모임 · 취미 unlocked again (user, 2026-12-02), so every group is open now.
   11-25-11 the 14 추가 후보 are placed (운동 +6, 야외 +2, 취미 +2, new 창작 · 배움) and unlocked after the user checked them. */
const ICON_GROUPS=[
 {label:'운동',icons:[['run','러닝'],['bike','자전거'],['tennis','테니스'],['swim','수영'],['yoga','요가 · 필라테스'],['gym','헬스'],['golf','골프'],['soccer','축구 · 풋살'],['basketball','농구'],['badminton','배드민턴'],['bowling','볼링'],['climb','클라이밍'],['pingpong','탁구'],['baseball','야구 · 소프트볼'],['volleyball','배구'],['billiards','당구'],['dance','댄스'],['martial','무술 · 격투기']]},
 {label:'야외',icons:[['hike','산행 · 등산'],['camp','캠핑'],['fish','낚시'],['ski','스키 · 보드'],['travel','여행'],['dog','반려견'],['surf','서핑 · 수상 스포츠'],['drive','드라이브 · 바이크']]},
 {label:'모임',icons:[['food','맛집 · 먹벙'],['cafe','카페'],['drink','술자리'],['meet','정기 모임'],['flash','번개']]},
 {label:'취미',icons:[['book','독서'],['photo','사진'],['music','음악'],['show','공연 · 전시'],['volunteer','봉사'],['study','스터디'],['game','게임'],['cook','요리 · 베이킹'],['plant','원예 · 식물']]},
 {label:'창작 · 배움',icons:[['draw','그림 · 드로잉'],['craft','공예 · 뜨개'],['language','외국어 · 언어교환'],['invest','재테크 · 투자']]}
].map(g=>Object.freeze({label:g.label,locked:!!g.locked,icons:Object.freeze(g.icons.map(x=>Object.freeze(x)))}));
/* the groups the picker offers, and the locked ones (shown greyed on the preview page only) */
export const moilyActivityIconGroups=Object.freeze(ICON_GROUPS.filter(g=>!g.locked));
export const moilyLockedIconGroups=Object.freeze(ICON_GROUPS.filter(g=>g.locked));
export const moilyActivityIconNames=Object.freeze([...moilyActivityIconGroups.flatMap(g=>g.icons.map(([n])=>n)),'more']);
const LOCKED_ICONS=new Set(moilyLockedIconGroups.flatMap(g=>g.icons.map(([n])=>n)));
/* Activity kind for a club template or activity type name. */
export function moilyActivityKind(categoryOrName){const k=activityKindByName(String(categoryOrName||''));return LOCKED_ICONS.has(k)?'more':k;}
function activityKindByName(v){
 if(/^(hiking)$|산행|등산|백패킹|트레킹/.test(v))return 'hike';
 if(/^(running)$|러닝|달리기|마라톤/.test(v))return 'run';
 if(/오토바이|모터|드라이브|캠핑카/.test(v))return 'drive';
 if(/^(cycling)$|자전거|라이딩|사이클/.test(v))return 'bike';
 if(/바이크/.test(v))return 'drive';
 if(/^(tennis)$|테니스/.test(v))return 'tennis';
 if(/^(travel)$|여행/.test(v))return 'travel';
 /* 11-25-1 more names (decision 5). Order matters: 보드게임 before 보드, 번개 모임 before 모임. Generic words like 술 · 책 · 기타 are left out on purpose (기술 · 산책 · 기타 모임). */
 /* 11-25-11 the 14 added icons. 서핑 before 수영 (스쿠버 다이빙) and 스키 (패들보드); 오토바이 · 캠핑카 before 자전거 (모터사이클) and 캠핑. */
 if(/서핑|카약|패들|스쿠버|요트|웨이크|수상 ?스포츠/.test(v))return 'surf';
 if(/수영|스노클|다이빙/.test(v))return 'swim';
 if(/요가|필라테스|명상/.test(v))return 'yoga';
 if(/헬스|웨이트|크로스핏/.test(v))return 'gym';
 if(/골프/.test(v))return 'golf';
 if(/축구|풋살/.test(v))return 'soccer';
 if(/농구/.test(v))return 'basketball';
 if(/배드민턴/.test(v))return 'badminton';
 if(/볼링/.test(v))return 'bowling';
 if(/클라이밍|볼더링|암벽/.test(v))return 'climb';
 if(/탁구/.test(v))return 'pingpong';
 if(/야구|소프트볼/.test(v))return 'baseball';
 if(/배구/.test(v))return 'volleyball';
 if(/당구|포켓볼/.test(v))return 'billiards';
 if(/댄스|춤|발레|살사|탱고/.test(v))return 'dance';
 if(/무술|태권도|복싱|주짓수|유도|검도|합기도|격투|무에타이/.test(v))return 'martial';
 if(/게임|놀이/.test(v))return 'game';
 if(/캠핑|글램핑|차박/.test(v))return 'camp';
 if(/낚시/.test(v))return 'fish';
 if(/스키|스노보드|보드/.test(v))return 'ski';
 if(/반려|강아지|댕댕/.test(v))return 'dog';
 if(/먹벙|맛집|식사|회식|밥벙/.test(v))return 'food';
 if(/카페|커피|브런치/.test(v))return 'cafe';
 if(/술자리|술벙|와인|맥주|호프|막걸리/.test(v))return 'drink';
 if(/번개|벙개/.test(v))return 'flash';
 if(/정기 ?모임|정모/.test(v))return 'meet';
 if(/독서|북클럽|책모임/.test(v))return 'book';
 if(/사진|출사/.test(v))return 'photo';
 if(/음악|노래|합주|악기/.test(v))return 'music';
 if(/공연|전시|뮤지컬|영화|콘서트|문화/.test(v))return 'show';
 if(/요리|베이킹|쿠킹|제빵|제과|홈쿡/.test(v))return 'cook';
 if(/원예|식물|가드닝|텃밭|플랜테리어|꽃꽂이|화분/.test(v))return 'plant';
 if(/그림|드로잉|미술|수채화|페인팅|스케치/.test(v))return 'draw';
 if(/공예|뜨개|자수|도자기|목공|퀼트|가죽/.test(v))return 'craft';
 if(/외국어|영어|일본어|중국어|언어/.test(v))return 'language';
 if(/재테크|투자|주식|부동산|경제/.test(v))return 'invest';
 if(/봉사/.test(v))return 'volunteer';
 if(/스터디|공부|세미나/.test(v))return 'study';
 return 'more';
}
/* 11-25-2 one place that decides which icon a club or an activity type shows (decision 4, 6).
   Clubs and types made before 11-25 carry their template's old icon (mountain · footprints · bike · circle-dot · travel · shapes),
   which was never chosen by the user, so that value counts as "not picked". */
const LEGACY_ICON={hiking:'mountain',running:'footprints',cycling:'bike',tennis:'circle-dot',travel:'travel',other:'shapes'};
const picked=(icon,category)=>typeof icon==='string'&&moilyActivityIconNames.includes(icon)&&icon!==LEGACY_ICON[category]?icon:'';
/* club: its picked icon, else from its kind (등산 → 산). */
export function moilyClubIconName(club){return picked(club?.icon,club?.category)||moilyActivityKind(club?.category||'');}
/* activity type: its picked icon, else from its name (먹벙 → 맛집), else the club's icon. The club comes before the name only when
   the name tells nothing, so 오르내림 · 먹벙 stays a bowl even if 오르내림 picked a mountain. */
export function moilyTypeIconName(type,club){
 const own=picked(type?.icon,club?.category);if(own)return own;
 const byName=moilyActivityKind(type?.name||'');if(byName!=='more')return byName;
 return club?moilyClubIconName(club):'more';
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
 const k=Object.hasOwn(P,kind)&&moilyActivityIconNames.includes(kind)?kind:'more';
 const span=document.createElement('span');span.className='moily-activity-icon';span.dataset.kind=k;
 span.append(moilyIcon(k,{label}));
 return span;
}
/* 11-25-11 the name of a club's kind: the template label (등산), a typed kind (독서, 11-25-8), else 기타. Use this wherever a kind is shown,
   so future stats and filters treat typed kinds the same way. */
export function moilyClubKindLabel(club,templates){const k=club?.category;if(templates&&Object.hasOwn(templates,k))return templates[k].label;const s=String(k||'').trim();return s&&s!=='__custom'?s:'기타';}
