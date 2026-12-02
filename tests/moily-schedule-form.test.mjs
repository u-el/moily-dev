import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
let n=0;const ok=async f=>{await f();n++;};
const sh=readFileSync('moily-shell.mjs','utf8'),css=readFileSync('moily-shell.css','utf8'),html=readFileSync('moily-shell.html','utf8');

// ---------- 11-21-1 step frame ----------
await ok(()=>{assert.ok(!sh.includes("'빠른 등록'"));assert.ok(!sh.includes('setMode('));assert.ok(!sh.includes('schedule-mode-switch'));});
await ok(()=>{assert.ok(sh.includes("['기본정보','상세설정','확인'].map("));assert.ok(sh.includes("panes[1].append(...sections);syncAllDay();"));assert.ok(sh.includes("oldStart.replaceWith(whenField);oldTime.remove();"));});
await ok(()=>{assert.ok(sh.includes("if(!edit&&step<3){goStep(step+1);return;}"));assert.ok(sh.includes("save.hidden=!edit&&step!==3"));assert.ok(sh.includes("if(!edit)save.textContent='등록하기'"));});
await ok(()=>{assert.ok(sh.includes("!el.disabled&&!el.checkValidity()"));assert.ok(sh.includes("const p=panes.findIndex(x=>x.contains(e.target));if(p>=0&&p+1!==step)goStep(p+1,true);"));});
await ok(()=>{assert.ok(css.includes('/* 11-21-1 schedule form steps */'));assert.ok(css.includes('.moily .sched-pane[hidden]{display:none!important}'));assert.ok(html.replace(/\?v=[\w-]+/g,'?v=@').includes('moily-shell.mjs?v=@'));});

// ---------- 11-21-1b 일시 · 종일 · 장소 on step 1 ----------
await ok(()=>{assert.ok(sh.includes("whenField.append(calEl('span','','일시 *'),whenRow)"));assert.ok(sh.includes("whenRow.append(start,sTime)"));assert.ok(sh.includes("whenField.after(allDayLabel,placeLabel)"));});
await ok(()=>{assert.ok(sh.includes("calEl('span','sched-toggle-text','종일 일정')"));assert.ok(sh.includes("if(allDay.checked){sTime.value='';eTime.value='';}sTime.disabled=eTime.disabled=allDay.checked"));assert.ok(sh.includes("allDay.checked=!values.startTime;syncAllDay();"));});
await ok(()=>{assert.ok(sh.includes("textContent=edit?'종료일':'종료일 · 반복'"));assert.ok(sh.includes("panes[0].append(toolsPanel,basic,endPanel)"));assert.ok(sh.includes("detail.querySelector('summary').textContent='집결 시간 · 장소'"));});
await ok(()=>assert.ok(css.includes('/* 11-21-1b 일시 · 종일 · 장소 */')));

// ---------- 11-21-1d 종료 일시 row, folded tools, full-width steps ----------
await ok(()=>{assert.ok(sh.includes("endRow.append(end,eTime);endBox.append(calEl('span','','종료 일시'),endRow)"));assert.ok(sh.includes("sWrap.hidden=eWrap.hidden=allDay.checked;timeHints.forEach(x=>x());"));assert.ok(sh.includes("const sWrap=timeBox(sTime),eWrap=timeBox(eTime);"));assert.ok(css.includes('.moily .sched-time.is-empty::after{content:"시간"'));});
await ok(()=>{assert.ok(sh.includes("const toolsPanel=calEl('details','moily-panel moily-stack sched-tools')"));assert.ok(sh.includes("calEl('summary','','이전 일정 불러오기 · 임시 저장')"));assert.ok(!sh.includes("calEl('h3','moily-card-title','이전 일정 · 임시 저장')"));});
await ok(()=>{assert.ok(css.includes('.moily .sched-steps,.moily .sched-steps+.moily-caption{align-self:stretch;width:100%}'));assert.ok(css.includes('.moily .sched-tool-row .moily-button{flex:1 1 auto;min-height:40px'));assert.ok(html.replace(/\?v=[\w-]+/g,'?v=@').includes('moily-shell.mjs?v=@'));});

// ---------- 11-21-2 step 1: club chip, type tiles ----------
await ok(()=>{assert.ok(sh.includes("hero.remove();"));assert.ok(sh.includes("clubLabel.classList.add('sched-club-chip')"));assert.ok(sh.includes("clubLabel.after(titleLabel);titleLabel.after(typeField);"));assert.ok(sh.includes("titleLabel.querySelector('span').textContent='일정 제목 *'"));});
await ok(()=>{assert.ok(sh.includes("typeField.append(calEl('span','','일정 유형 *'),tiles,type);type.classList.add('sched-hidden-select')"));assert.ok(sh.includes("b.setAttribute('role','radio');b.setAttribute('aria-checked',String(o.value===type.value))"));assert.ok(sh.includes("club.addEventListener('change',renderTiles);renderTiles();"));assert.ok(sh.includes("syncAllDay();renderTiles();"));});
await ok(()=>{assert.ok(sh.includes("if(el===type){msg.textContent='일정 유형을 골라 주세요.'"));assert.ok(sh.includes("if(e.target===type)msg.textContent='일정 유형을 골라 주세요.'"));});
await ok(()=>{assert.ok(sh.includes("localStorage.getItem('moily.lastClub:'+account)"));assert.ok(sh.includes("monthView.clubFilter||lastClub||clubs.find(c=>c.isPrimary)"));assert.ok(sh.includes("localStorage.setItem('moily.lastClub:'+account,draft.clubId)"));});
await ok(()=>{assert.ok(sh.includes("function typeIcon(ty){return moilyIcon(moilyTypeIconName(ty,"));/* 11-25-2 shared icon */assert.ok(css.includes('/* 11-21-2 step 1: 모임 chip, 일정 유형 tiles */'));assert.ok(css.includes('.moily .sched-hidden-select{display:none!important}'));});

// ---------- 11-21-3 step 2: 숙박 · 교통 · 준비물 · 예산 · 메모, 더 많은 정보 ----------
await ok(()=>{assert.ok(sh.includes("calEl('span','sched-toggle-text','숙박')"));assert.ok(sh.includes("function syncLodge(){if(!lodgeOn.checked){lodgingType.value='';lodgingEl.value='';}lodgeBox.hidden=!lodgeOn.checked;}"));assert.ok(sh.includes("lodgeOn.checked=!!(values.lodgingType||values.lodging);syncLodge();"));});
await ok(()=>{assert.ok(sh.includes("budget.previousElementSibling.textContent='예산 (1인, 원)'"));assert.ok(sh.includes("lodgeLabel,lodgeBox,transport.parentElement,gearEl.parentElement,budget.parentElement,memoEl.parentElement);detail.remove();"));});
await ok(()=>{assert.ok(sh.includes("calEl('summary','','더 많은 정보')"));assert.ok(sh.includes("mainPanel.append(meetTimeLabel,meetPlace.parentElement,lodgeLabel,lodgeBox,"));assert.ok(!sh.includes("moreGroup(detail,"));assert.ok(sh.includes("moreGroup(travel,'벙주 · 동행인');moreGroup(goalSection,'목표 및 인증');const actGroup=moreGroup(activity,'활동별 상세');"));assert.ok(sh.includes("statusGroup.append(calEl('h4','sched-more-title','일정 상태'),status.parentElement)"));assert.ok(sh.includes("panes[1].replaceChildren(mainPanel,more);syncLodge();"));});
await ok(()=>{assert.ok(sh.includes("club.onchange=()=>{clubChange();actGroup.hidden=activity.hidden;}"));assert.ok(css.includes('/* 11-21-3 step 2: 상세 정보 rows, 더 많은 정보 */'));});

// ---------- 11-21-3c detail actions row ----------
await ok(()=>{assert.ok(sh.includes("hero.append(bmBtn);const actions=calEl('div','schedule-actions');hero.after(actions);actions.append(editBtn,shareBtn,trash);"));assert.ok(sh.includes("{round:true}),editBtn="));assert.ok(sh.includes("trash.setAttribute('aria-label','일정 삭제')"));assert.ok(css.includes('.moily .schedule-actions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))'));});

// ---------- 11-21-3e in-app confirm ----------
const ask=readFileSync('moily-ask.mjs','utf8');
await ok(()=>{assert.ok(!/[^.\w]confirm\(/.test(sh));assert.ok(sh.replace(/\?v=[\w-]+/g,'?v=@').includes("import {moilyAsk} from './moily-ask.mjs?v=@';"));assert.ok(sh.includes("{ok:'삭제',danger:true}"));});
await ok(()=>{assert.ok(ask.includes("export function moilyAsk("));assert.ok(ask.includes("d.showModal();"));assert.ok(ask.includes("d.addEventListener('cancel',e=>{e.preventDefault();finish(false);});"));assert.ok(css.includes('/* 11-21-3e in-app confirm (moily-ask.mjs) */'));});
await ok(async()=>{const {moilyAsk}=await import('../moily-ask.mjs');assert.equal(await moilyAsk('x'),false);});
console.log(n+' schedule form tests passed');
// ---------- 11-21-3f every screen uses moilyAsk ----------
for(const m of ['moily-account','moily-activity','moily-clubs','moily-goals','moily-my','moily-share']){const s=readFileSync(m+'.mjs','utf8');assert.ok(!/[^.\w]confirm\(|window\.confirm\(/.test(s),m);assert.ok(s.replace(/\?v=[\w-]+/g,'?v=@').includes("import {moilyAsk} from './moily-ask.mjs?v=@';"),m);}
console.log('11-21-3f moilyAsk on every screen ok');
// ---------- 11-21-3g full-width nav ----------
assert.ok(css.includes('.moily .schedule-form>.sched-pane,.moily .sched-pane>.moily-panel,.moily .schedule-form>.sched-nav{align-self:stretch;width:100%;box-sizing:border-box}'));assert.ok(css.includes('.moily .sched-nav>.moily-button{min-height:52px;padding:0 12px;border-radius:14px;white-space:nowrap'));
console.log('11-21-3g nav ok');
// ---------- 11-21-4 confirm banner, completion screen ----------
assert.ok(sh.includes("function schedBannerColors(hex)"));assert.ok(sh.includes("schedBannerColors(ty?.color)||schedBannerColors(c?.color)"));assert.ok(sh.includes("fix.onclick=()=>goStep(n);"));
assert.ok(sh.includes("if(edit)refreshCalendar();else showScheduleDone(draft,made);"));assert.ok(sh.includes("openScheduleForm(null,draft.clubId)"));assert.ok(sh.includes("if(monthView.done){if(current==='calendar'&&document.querySelector('.sched-done'))return;delete monthView.done;}"));
assert.ok(sh.includes('class="sched-done-art"'));assert.ok(css.includes('/* 11-21-4 confirm banner, grouped summary, completion screen */'));
console.log('11-21-4 ok');
// ---------- 11-21-5 edit flow ----------
assert.ok(sh.includes("save.textContent='변경사항 저장';/* 11-21-5 edit: 변경사항 저장 is the one primary button; 다음 steps back. */next.classList.add('moily-button--secondary');"));
assert.ok(sh.includes("if((values.endDate&&values.endDate!==values.startDate)||values.endTime)endPanel.open=true;"));
console.log('11-21-5 ok');
