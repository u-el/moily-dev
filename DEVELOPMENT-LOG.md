# MOILY 개발 일지

## 2026-11-27 — STEP 11-7-3
- 구현: 동호회 상세 대시보드, 홈/목록 진입, 4개 탭, 동호회별 데이터 필터, 빈 상태, 색상/아이콘, 해시 경로 유지.
- 커밋: b307eb44d3a398ade22e6ea833e3d7930f25d28d, aaeacd0d2a7ef03d2c201dd2c28b8277766df40e, 3c3c5043fb562e19d51aa10b3086fd5da191e281.
- 사용자 테스트 15/15 정상: 목록 진입, 이름/소개, 색상/아이콘, 홈, 일정, 활동 기록, 목표, 데이터 분리, 빈 상태, 목록 복귀, 홈 진입, 새로고침 유지, 기존 데이터 유지, 생성 기능, 다크모드.
- 남은 사항: 일정 등록 비활성화, 목표 진행률 연동 미완, Figma 정밀 비교 미검증, 아이콘 이모지 임시 적용.
- 다음: STEP 11-7-4 동호회 수정 및 관리. 코드 변경 전.
- 로드맵 원문 미확인으로 재구성본을 별도 저장. 원문 확인 시 정정 필요.

## 2026-11-27 — STEP 11-7-4 부분 구현
- 이름, 소개, 색상, 아이콘 수정 폼 및 Firebase 트랜잭션 연결.
- 커밋: 89f6e44cda54ed997982bfe63e19246a22b364c7, 66b86088354c2d9390e9d30b13491be0f855f434, 5dbc2ba1fdabaf83df345b4865383cefcb85525f.
- 사용자 테스트 대기. 실제 Firebase 보안 규칙 허용 여부 및 브라우저 동작 미검증. Figma 재조회 미완료, 기존 입력 UI 재사용.
- 활동 유형, 대표, 즐겨찾기, 보관/복원, 삭제는 미구현.


## 2026-11-30 — STEP 11-7-4
- A: edit controls and toggle fixed; full checklist pending.
- B: activity type management implemented; full checklist pending.
- C: primary/favorites — user reported 11/11 pass.
- D: archive/restore — user reported 14/14 pass.
- E: reversible trash — user reported 16/16 pass.
- STEP 11-7-5 integration verification pending. Concurrent primary selection, cross-account security, responsive layout and Figma fidelity not independently verified.

## 2026-11-30 — STEP 11-7-5
User reported 22/22 integration checks passed: basic information/activity types 6/6, feature integration 7/7, synchronization/account isolation 3/3, responsive UI/themes 6/6. STEP 11-7 user acceptance complete. Independent automated security tests, concurrent primary selection and Figma fidelity review remain outstanding. Next planned phase: STEP 11-8 calendar and schedule management.

## 2026-11-30 — STEP 11-8-1
Monthly calendar implemented in shell (399638243cd922166ddb4f57613691b68e9a3ee1), responsive CSS and cache version updated. User reported 15/15 acceptance checks passed. Actual populated schedule markers, multi-day events and visual fidelity remain unverified. Next: weekly, list and annual views.

## 2026-11-30 — STEP 11-8-2
Weekly, monthly list and annual views implemented (078cbb670ae95e57204a0b308d995f1f077e9b4d). User reported 19/19 acceptance checks passed. Week starts Sunday; list is monthly; annual view shows monthly counts. Populated schedule sorting/counts and visual fidelity remain unverified. Next: STEP 11-8-3 club and activity type filters.

## 2026-11-30 — STEP 11-8-3
Club and activity type filters implemented across all four calendar views (2874a68457f34c6bd7605353895a7ec95dadc664). User reported 20/20 acceptance checks passed; cumulative calendar acceptance 54/54. Single selection per filter, activity selection resets on club change, filters persist during navigation but reset on reload. Populated schedule filtering and visual fidelity remain unverified. Next: STEP 11-8-4 schedule creation.

## 2026-11-30 — STEP 11-8-4-A
Basic schedule creation implemented (sync 49eac3db0de33dc5bfc64113b893d57270a4ea9c; shell 51dd812280c6a509f79f08e07f1a3ce0b31f7d73). User reported 30/30 acceptance checks passed, including populated calendar markers, multi-day schedules, filters, sorting, annual counts, persistence and account isolation. Calendar cumulative acceptance 84/84. Independent security tests and visual fidelity remain unverified. Detailed entry, companions, organizer, transport, lodging, goals/certification, gear, budget, previous schedule reuse and draft saving remain pending. Next: detailed schedule entry.

## 2026-11-30 — Club list regression fix
Removed standalone upcoming schedule card from club list (1080fc0a8186c14f311c166140a46fbc1f74e89f). Retained club schedule counts and detail schedule tabs. User reported 5/5 regression checks passed; cumulative calendar-stage checks 89/89. Next: STEP 11-8-4-B detailed schedule entry.

## 2026-11-30 — STEP 11-8-4-B
Detailed schedule entry implemented (sync 8994007ebd73ad21488e08ec107e19240f35f3eb; shell 71645685d6e35af7ef74b0dec9d316e996b1012a). User reported 27/27 acceptance checks passed; cumulative calendar-stage checks 116/116. Category-specific fields use club template; certification and gear are text inputs. Detailed field readback, independent security tests and visual fidelity remain unverified. Next: STEP 11-8-4-C quick/detailed entry switching.

## 2026-11-30 — STEP 11-8-4-C
Quick/detailed entry switching implemented (c6d5394baaf4ad48011c0e85b637e9fdca5013bc). User reported 22/22 acceptance checks passed; cumulative calendar-stage checks 138/138. Quick mode is default; previously entered details are retained and submitted. Draft recovery, detailed field readback, independent security testing and visual fidelity remain pending. Next: STEP 11-8-4-D previous schedule reuse and draft saving.

## 2026-11-30 — STEP 11-8-4-C
Quick/detailed entry switching implemented (c6d5394baaf4ad48011c0e85b637e9fdca5013bc). User reported 22/22 acceptance checks passed; cumulative calendar-stage checks 138/138. Quick mode is default; entered detail values are retained and submitted even after switching to quick mode. Draft recovery, detailed field readback, independent security tests and visual fidelity remain pending. Next: STEP 11-8-4-D previous schedule reuse and draft saving.

## 2026-11-30 — STEP 11-8-4-D
Previous schedule reuse and local draft saving implemented (97a997dd96a85332382850369ade1e1e047f55b1). User reported 25/25 acceptance checks passed; cumulative calendar-stage checks 163/163. Drafts are manual, one per account per browser, not cloud-synced. Copy retains current dates and resets status to planned. Independent security, detailed field readback and Figma visual fidelity remain unverified. Next: STEP 11-8-4-E integrated schedule entry acceptance.

## 2026-11-30 — STEP 11-8-4-E
User reported all 28 integrated acceptance checks passed; cumulative 191/191. Schedule registration acceptance complete. Independent security and visual verification remain pending. Next: schedule detail.

## 2026-11-30 — STEP 11-8-5
Read-only schedule detail implemented (61fde8d92f80520166bfebd8416c968eb01e0e53). User reported 28/28 acceptance checks passed; cumulative calendar checks 219/219. Detailed field readback accepted. Edit/delete, sharing, favorites, completion and gear checklist remain pending. Independent security and rendered Figma fidelity verification remain pending. Next: STEP 11-8-6 schedule edit/delete.

## 2026-11-30 — STEP 11-8-6-A
Schedule edit form preview (3f128cabd7b7ed4c9ddc5cfba90ad76d981fe0b3): user reported 25/25 acceptance checks passed; cumulative calendar checks 244/244. Existing field prefill and cancellation accepted. Firebase update intentionally disabled until B. Independent security and Figma visual verification pending.

## 2026-11-30 — STEP 11-8-6-B
Transactional schedule update (9bf2f8cce05c7a431b388b2bb59c76aa4ee6a5dc, 64e234ab33503087708105a749ae540bd2bf8ad5). User reported 37/37 acceptance checks passed; cumulative calendar checks 281/281. User-reported conflict handling, cross-device sync, account isolation and failed-save protection accepted. Independent security tests, server-side detailed validation hardening and Figma visual comparison remain pending. Next: STEP 11-8-6-C soft deletion and confirmation.

## 2026-11-30 — STEP 11-8-6-C
Schedule soft deletion: sync ef7f7ffdb5ed4e43b74e82a8f2275aa2d15fc3fa; shell 6f4b31de11e00840d6bf6d0ffc4f5f472d0c26ea. User reported 31/31 acceptance checks passed; cumulative calendar checks 312/312. Cross-device deletion, cancellation, conflict handling and regression checks reported passed. Browser-native confirmation used because Figma detail design has no dedicated delete dialog. Independent security and visual verification pending. Restore requires schedule-specific rules change in D.

## 2026-11-30 — STEP 11-8-6-D
Schedule trash and restore: rules 62f1f6f1d9149bbdc5f95e0d764706837ad291bd, sync 0ecd61f45f15223e6b3c1e79681bf121f11da2a6, shell 396a019b1b3cb370e01514cd4bb32a3ba9df1946. Initial restore error resolved after rules deployment guidance; exact error code not captured. User reported 40/40 acceptance checks passed; cumulative calendar checks 352/352. Independent rules emulator tests, server-side active-club enforcement and visual verification remain pending. Next: E integrated regression tests.

## 2026-11-30 — STEP 11-8-6-E
Integrated schedule lifecycle acceptance: rules 2923db7ce909a10b27e1c8e66ac87d92f1bcae1b, shell 87954d4ae9420e5634c1b45716bb269ddf4884cf. User reported 41/41 passed; STEP 11-8-6 total 174/174, cumulative calendar 393/393. User functional acceptance complete. Independent rules emulator and browser tests, detailed server-side validation and Figma fidelity review remain pending. Next: STEP 11-8-7 recurrence.

## 2026-11-30 — STEP 11-8-7-A
Recurrence settings UI implemented in d33a34f13c97ef4a2c0c89c9c122a393b7e5c05d. Fixed click event incorrectly entering edit mode in 5a82217bb278b65bbd0db8fbfca3ac7e32ab6e5a. User reported 30/30 acceptance checks passed; cumulative calendar 423/423. Recurrence generation and persistence intentionally not implemented yet. Dedicated Figma recurrence design and independent browser/security verification remain pending. Next: recurrence rule and generation logic.

## 2026-11-30 — STEP 11-8-7-A weekday UI refinement
Selected weekdays highlighted green in a seven-column grid (shell 0e2522aa682533564d7347902da0b6912da7801d, CSS 0e30f9d9efc9262fd12ab3626aec0e9f9ce7427f). User reported 5/5 checks passed; A total 35/35, cumulative calendar 428/428. Independent visual verification remains pending. Next: B recurrence generation logic.

## 2026-11-30 — STEP 11-8-7-B recurrence generation
Implemented bounded recurrence date generation (ab727a2e4a0e2e03b8eee87c3e872dcefddcf3e6), test file (ed8d0b32fc7a71c0657dfd2a69144acfa858c5bc), and UI preview (9e20299ee7409e05e18a13b975dc6ba44916487e). Equivalent JavaScript assertions passed 14/14; Node test file not independently run. User acceptance 32/32, cumulative calendar user checks 460/460. Original weekday geometry restored with selected green styling. Month-end clamping, inclusive end date, duration preservation, preview capped at ten. Firebase persistence, cross-request deduplication, unbounded series policy and independent security verification pending. Next: C Firebase persistence and calendar integration.

## 2026-11-30 — STEP 11-8-7-C recurrence persistence
Atomic recurrence persistence (59e6382d95f9043ccff8ab03515e067b3c91d243), recurrence rules (f6d80b571899f9697848b71766a13b887df854b7), UI save and module cache fix (02f777176721233fa3350bdac76553afc7b56190, 17f1e5245cf6495b68416ea6079f683e661652ec). User reported 40/40 acceptance checks passed; cumulative calendar 500/500, recurrence A-C 107/107. Finite series capped at 400; no-end series initially 100 with no automatic extension. Same-request ID deduplication, not semantic deduplication across independent registrations. Maximum-size actual save and independent emulator security verification not established by reported checks. Next: D individual and group edits/deletion.

## 2026-11-30 — Firestore rules compilation fix
firestore.rules had failed to compile since f6d80b571899f9697848b71766a13b887df854b7: a string replacement expanded `$'` and inserted five copies of later rule text into the recurrence date/groupId patterns, and the recurrence-aware create/update rules landed only inside the inserted copy. Restored the intended validRecurrence and schedulesV2 create/update rules, added firebase.json and .firebaserc (project moily-dev-be0d4), compile-checked and deployed with Firebase CLI. Before this deploy the live rules were most likely 2923db7 (recurrence fields accepted without validation), so recurrence acceptance 40/40 ran without server-side recurrence validation. Rules emulator tests not run locally (no Java); recurrence save and edit should be rechecked against the deployed rules.

## 2026-11-30 — STEP 11-8-7-D recurrence scoped edit/delete/restore
Scoped trash/restore (0262aee8bb37120096ddd1f993b58d41cb0a2a7d, 137668c187aad0574c655886abce86d6121a16c8) and scoped edit (5e7dcf6): this only / this and following / all. Group edits apply shared fields in one transaction and keep each occurrence's dates and status; trashed or cancelled occurrences are skipped. moily-shell.mjs cache version bumped to 11-8-7e. User reported all acceptance checks passed (7 scenarios). Independent emulator security tests and Figma visual verification remain pending. GitHub Pages now deploys automatically on push to main.

## 2026-11-30 — Recurrence extension decision
User decided not to implement automatic extension of no-end recurrence series (first 100 occurrences only). Moving to STEP 11-9.

## 2026-11-30 — STEP 11-9-1 activity records
Activity tab: list, summary card, six-month chart, manual entry (ce59d25, Figma alignment bb03917/0c0e2ba). Initial saves failed because escaped regexes were stripped in createMoilyActivity; fixed in 6f201dc. User reported saving works after the fix. Goals/album/expense/analysis tabs and certification selection deferred.

## 2026-11-30 — STEP 11-9-2 schedule completion
Schedule completion to activity with certification selection (378f334): one transaction creates the linked activity, marks the schedule completed and adds deterministic-id certifications. User reported all 8 acceptance checks passed. Next: 11-9-3 activity edit, trash and restore.

## 2026-11-30 — STEP 11-9-3 activity edit, trash, restore
Activity detail/edit/trash/restore with linked schedule and certification reversal (4ed27cc, rules deployed). Fixes: calendar tab no longer reopens last schedule detail and home quick actions open forms (028d9e7); certification type is now a select of 100대 명산/100플러스 명산/섬앤산 (0bd975a). User reported all checks passed. Next: 11-9-4 goals.

## 2026-11-30 — STEP 11-9-4 goals
Goals screen, create/edit/delete, progress from activities and certifications with baseline (9f35d12, 932e3ce). User reported all 8 checks passed. Next: 11-9-5 home/club progress, primary goal, achievement record.

## 2026-11-30 — STEP 11-9-5 goal links and achievements
Home and club goal progress, primary goal, automatic achievedAt/snapshot with reversal, all-club goals on schedules (81d601c). User reported all 6 checks passed. Next: 11-9-6 integrated tests.

## 2026-11-30 — STEP 11-9-6 integrated tests
Rules tests extended for 11-9 (schedulesV2 status/recurrence/trash/restore with club check, activities edit lock/trash/restore, certifications revoke/revalidate, goals achievement/trash, primaryGoalId preference); all pass in the local emulator (JDK 21). Rules CI now checks out this repo and runs on pushes touching rules/tests. Pending: user integrated acceptance on the deployed app.

## 2026-11-30 — STEP 11-9-6 acceptance
User reported the integrated checklist passed; home calendar and other home cards widened to the column (70861b9, b105b5e).

## 2026-11-30 — STEP 11-10-1 share links and public preview
Plan for 11-10 (no original detail plan found): 11-10-1 share link create/revoke + public preview, 11-10-2 import into own calendar, 11-10-3 update propagation, 11-10-4 legacy link compatibility, 11-10-5 integrated tests.
Rules: client-created links via shareOwnersV2 (owner map, owner-only read/list) + sharesV2 (public snapshot, no owner uid) in one batch; owner refresh/revoke; emulator tests added and passing; rules deployed. UI: schedule detail 일정 공유 screen (preview, optional memo, create/copy/share, active link list, stop), public page moily-share.html. Pending user acceptance.

## 2026-11-30 — STEP 11-10-1 acceptance / 11-10-2 import
User reported 11-10-1 checks passed. 11-10-2: public page "내 캘린더로 가져오기" opens moily-shell.html#share/<id>; the shell login redirect now keeps the hash so the link survives sign-in. Import screen (club, activity type, status) re-reads the share from the server and creates a one-off schedulesV2 with sourceId = share id; already-imported shares show "가져온 일정 보기". Rules: sourceId validated and immutable; emulator tests added and passing; rules deployed. Pending user acceptance.

## 2026-11-30 — STEP 11-10-2 acceptance / 11-10-3 change propagation
User reported 11-10-2 checks passed. 11-10-3 owner side: after a schedule edit (single or group) active share snapshots for the changed schedules are refreshed (refreshMoilyShares); share screen marks stale links with "최신 내용으로 업데이트". includeMemo stored on shares (older links inferred from a non-empty memo). Recipient side: imports store customValues.sourceVersion; schedule detail shows a 공유받은 일정 panel and, when the share version is newer and fields differ, a diff with 변경 사항 반영 / 이번 변경 무시 (participants, budget, gear kept; shared memo only replaces when non-empty). Rules: includeMemo bool; tests added and passing; rules deployed. Pending user acceptance.

## 2026-11-30 — STEP 11-10-3 acceptance / 11-10-4 legacy links
User reported 11-10-3 checks passed. 11-10-4: index.html share links (#s=<10-char id>, #s=<packed base64url>, #schedule=<JSON>) redirect to moily-share.html; resolveMoilyShare handles V2 ids and all legacy forms. Legacy record mapped to snapshot (name, dates, region, meeting, transport, category label; course details into memo) plus gear and certification (classic/plus/island labels, peakNames). Import uses sourceId legacy:<uuid>, asks for a date when the original has none, and never receives updates. No rules change (legacy shares get stays public by id); rules tests added and passing. Links made on the original oreunaerim-calendar site/project are not covered. Pending user acceptance.

## 2026-11-30 — STEP 11-10-4 acceptance / 11-10-5 integrated tests
User reported 11-10-4 checks passed. 11-10-5: pure share logic (snapshot, change detection, memo inference, recipient fields, legacy decoding, token kinds, hash parsing) moved to moily-share-core.mjs (no Firebase) and covered by tests/moily-share.test.mjs (49 assertions). New CI workflow "Moily unit tests" runs recurrence and share unit tests on push; rules emulator suite covers share links, imports, refresh and legacy sources. Pending user integrated acceptance.

## 2026-11-30 — STEP 11-10 complete / 11-11-1 my page home
User reported the 11-10 integrated checklist passed; roadmap 11-10 marked complete.
11-11 plan (Figma V2 / 08 / 마이): 11-11-1 my page home, 11-11-2 account management (profile, login links, marketing consent), 11-11-3 display/theme/notification settings (move aside theme/layout here), 11-11-4 data management (external calendar export, backup/restore, trash), 11-11-5 integrated tests.
11-11-1: moily-my.mjs — summary card (nickname, clubs, activities, certifications), shortcut chips (favorites/theme/archive; notifications pending), sync status from snapshot metadata (pending writes, cache, last server-confirmed time, offline), menus (account → moily-account.html, display → aside settings, trash hub → club/schedule/activity trash), support placeholder, logout with confirm. Pending user acceptance.

## 2026-11-30 — STEP 11-11-1 acceptance / 11-11-2 account management
User reported 11-11-1 checks passed. 11-11-2: 계정 관리 now opens inside My (no more moily-account.html hop): profile edit (nickname 1–20, interests up to 5; updateMoilyProfile only after onboarding), login methods (Google / 카카오 status with email; link with confirm, existing error messages, never merges accounts), optional marketing toggle (setMoilyMarketing writes marketingAccepted + marketingUpdatedAt; terms/privacy cannot change), account info (가입일, 최근 로그인), 회원 탈퇴 shown as 준비 중. Rules: consent update limited to marketingAccepted/marketingUpdatedAt with server time; completed profile nickname must not be blank after trim. Emulator tests added and passing; rules deployed. Pending user acceptance.

## 2026-11-30 — STEP 11-11-2 acceptance / 11-11-3 display settings
User reported 11-11-2 checks passed. 11-11-3: the dev-only aside (theme + per-device home layout) is gone from the page; its live controls now mount inside My → 화면 및 테마 (theme for all devices, home card order/visibility/size and default calendar view for this device, save / restore defaults). Shell handlers unchanged; element lookups fall back to the settings node while it is outside the document. The 테마 chip opens the same view. Without the aside column the main area now spans the full width on tablet and desktop. 알림 설정 stays 준비 중 (planned with PWA in 11-13). No rules change. Pending user acceptance.

## 2026-11-30 — Home upcoming schedules open detail (user request)
Tapping a schedule in the home 다가오는 일정 card opens that schedule's detail in the calendar tab (scrolled to top); the back button there reads "‹ 홈" and returns home. Opening detail from the calendar itself is unchanged. 11-11-3 acceptance still pending.

## 2026-11-30 — STEP 11-11-3 acceptance / 11-11-4 data management
User reported 11-11-3 checks (and the home upcoming → detail change) passed. 11-11-4: moily-data-core.mjs (no Firebase) with .ics export (RFC 5545 escaping and 75-octet folding, timed events in UTC from the viewer's local time, all-day events with exclusive end, optional memo, scope upcoming/all, club filter; trashed clubs, deleted and cancelled schedules excluded) and the backup file format (timestamps as {"$time": ISO}, rule-allowed keys only, deleted/invalid/duplicate ids skipped). My → 외부 캘린더 downloads the .ics; My → 백업 및 복원 downloads a JSON backup (clubs, activity types, custom fields, goals, schedules, activities, certifications, profile name/interests, common preferences) and restores by creating only documents missing from the account (server check, items whose club is gone skipped, 400-document batches, rerunnable after a partial failure). No rules change; emulator test proves restored documents pass create rules and cannot overwrite. Unit tests: tests/moily-data.test.mjs (35 assertions) added to the unit CI. Pending user acceptance.

## 2026-11-30 — Trash permanent delete (user request, before 11-11-5)
Permanent delete (완전 삭제) added to all three trash views: schedules (per item, recurrence scope one/future/all among trashed occurrences, and 휴지통 비우기), activity records (per item and 휴지통 비우기; revoked certifications that record had earned go with it), and trashed clubs (shows counts, requires typing the club name, deletes its schedules, activities, certifications, goals, activity types and custom fields, then the club; children first so a retry resumes). Share links of deleted schedules are revoked first. Rules: delete allowed only for the owner on trashed records or anything of a club that is trashed or already gone (clubGone/activityGone helpers); emulator tests cover denial for live records/other users, activity + certification batch, a 45-document cascade batch and leftover cleanup; three older "delete always fails" asserts now check another user instead. Series edit/trash/restore skip occurrences that no longer exist. Also fixed: getDocsFromServer was not imported in sync.mjs, which would have broken 11-11-4 restore planning. Rules deployed. Pending user acceptance.

## 2026-11-30 — Trash permanent delete acceptance / STEP 11-11-5 integrated tests
User moved on to 11-11-5 after the permanent delete change. 11-11-5: tests/fake-dom.mjs (minimal DOM for Node) and tests/moily-my.test.mjs (40 assertions) drive the real My page views end to end: sync status states; home summary, disabled 준비 중 items, shortcut routing, logout confirm; trash hub counts and back navigation; account (loading, linked providers, blank/trimmed nickname, interests, marketing toggle, credential-already-in-use message then successful link, 회원 탈퇴 disabled); display settings mount and missing-node fallback; calendar export counts by scope, .ics download content, empty state; backup download, non-moily and non-JSON files rejected, restore preview and restore call, offline disabling. Added to the unit CI with recurrence (14), share (49) and data (35) suites. Rules emulator suite covers consent/profile edits, restore creates and permanent delete. 390px sweep on the deployed modules: no horizontal overflow on My home, account, display, export, backup and trash views. Pending user integrated acceptance; roadmap 11-11 stays 진행 중 until then.

## 2026-11-30 — STEP 11-11-5a integrated acceptance fixes
Claude browser walkthrough of the deployed My page (logged in, read-only: no restore, purge, profile save or link): all six views render, sync status/counts correct, no horizontal overflow at 390px. Schedule trash 100 items = one never-ending recurring series (100-occurrence cap), not a query limit. User asked to fix the four findings:
1. My → 휴지통 → 일정/활동 기록/동호회 used to land in that tab with "‹ 캘린더"/"‹ 활동 기록" (or no back button for clubs). Now those views show "‹ 휴지통", which returns to the My trash hub (history.back when the hub is the previous entry, else #my/trash). Opened from their own tab they are unchanged.
2. My sub-views now have their own hash routes (#my/account, #my/display, #my/export, #my/backup, #my/trash): browser/phone back returns to My home, reload and re-login reopen the same view; "‹ 마이페이지" pops the pushed entry so back is never needed twice.
3. Home layout wording: layouts are stored per account per device kind, so "이 기기에만 적용돼요" → "내 계정의 같은 종류 기기(PC·태블릿·모바일)에 함께 적용돼요"; status "레이아웃 설정 동기화 완료/저장 완료"; button "기본 레이아웃으로 복원".
4. Login page: removed the duplicated "moily." heading and tagline above the brand lockup; the wordmark is now the page h1.
Module versions bumped to 11-11-5a (shell, clubs, activity); My footer shows 11-11-5a. New tests/moily-trash-back.test.mjs (6 assertions) added to the unit CI; recurrence 14, share 49, data 35, my 40 still pass locally (Node 26). The shell hash routing (item 2) has no automated test; verify in the browser after deploy. Still to check by the user: theme change persists, .ics import into an external calendar, backup → restore (no duplicates on rerun), trash restore/purge, offline, 카카오 link. Pending user integrated acceptance; roadmap 11-11 stays 진행 중.
## 2026-11-30 — STEP 11-11-5b My shortcut chips return to My (user report)
Deployed 11-11-5a verified in the browser: trash hub back buttons (schedule/activity/club → #my/trash), browser back (calendar → #my/trash → #my), #my/<view> reload, "‹ 마이페이지" without extra history entries, layout wording, single login heading; Actions unit/rules/deploy green for fadca30. User then reported My → 보관함 lands in the club archive with no way back to My; 즐겨찾기 had the same gap. Club lists opened from My now show "‹ 마이페이지" (보관함/즐겨찾기) or "‹ 휴지통" (trash hub) while that filter is shown; it returns to My (history.back when My is the previous entry, else #my / #my/trash) and disappears once another filter is picked. tests/moily-trash-back.test.mjs now 8 assertions; all suites pass locally. Shell 11-11-5b, clubs 11-11-5b. Pending user integrated acceptance; roadmap 11-11 stays 진행 중.
## 2026-11-30 — STEP 11-12 plan / 11-12-1 legacy import core
Investigation: the old app (u-el/oreunaerim-calendar) uses its own Firebase project `oreunaerim-calendar` (accounts/{uid}/schedules, settings/profile, settings/gearSets; signed-out records in localStorage `seom-mountain-log:v1`) and can export `오르내림-캘린더-YYYY-MM-DD.json` = {version:1, records}. Accounts differ between the two projects, so no server-side move. Plan and field mapping written to the roadmap; user accepted the recommended options (file upload first; photos/GPS not imported, noted in memo; 오르내림 club with 산행·백패킹·먹벙·놀이벙·기타 plus 개인 산행 club; completed records get an activity and certifications; gear sets skipped; production Firebase decided around 11-13).
11-12-1: moily-legacy-core.mjs (no Firebase) turns the old backup (or the bare localStorage array) into a moily backup file, so 11-12-2 can reuse moilyParseBackup → planMoilyRestore → restoreMoilyBackup. Ids derive from the legacy id (schedule legacy-<id>, activity legacy-<id>-done, clubs legacy-oreunaerim / legacy-personal, types <club>-<type>, certifications catalog__peak like moilyCertificationId), so a second import adds nothing; schedules carry sourceId legacy:<id>. Only clubs/types in use are created; `targets` lets records go into existing clubs/types. Mapping: name/start/end/region/people/transport → title/dates/location/participants/transport; budget to whole won or memo; meetingTime padded; host/lodging/distance/estimatedTime/routeType/certification into customValues; notice and trail/camp details as labelled memo lines; done/certified → completed + activity (actualDistance km, actualTime parsed to minutes when unambiguous, actual route/ascent in review) + valid certifications (earliest record per peak; type missing = 섬앤산 as in the old app; undecided or planned records add none). Skipped and counted: deleted, duplicate ids (first copy in file wins), invalid ids, no title, no valid date. tests/moily-legacy.test.mjs (54 assertions, synthetic sample, round trip through moilyParseBackup) added to the unit CI. Not yet tried on a real old backup file. Next: 11-12-2 import screen in My → 데이터 관리.
## 2026-11-30 — STEP 11-12-2 legacy import screen
My → 데이터 관리 → 기존 기록 가져오기 (#my/legacy). Explains where the file comes from (오르내림 캘린더 footer "백업 내보내기" → 오르내림-캘린더-날짜.json) and what is not imported (photos, GPS tracks, gear sets). Picking the file converts it with moily-legacy-core and plans with the existing planMoilyRestore (create-only, server check). "넣을 동호회" shows one select per legacy club that has records (오르내림 n / 개인 산행 n): create the new club, or put the records into an active club the account already has (default: an active club with the same name); in an existing club, visible activity types with the same name are reused and missing ones are created; changing the choice re-plans. Summary lists what will be added per collection, items already imported, records not imported (deleted, no date, no title, duplicate, unreadable), photos/GPS not imported and certified peaks left out. 가져오기 confirms, writes with restoreMoilyBackup (400-doc batches, progress), and a rerun after a partial failure adds only what is missing. Disabled offline. moily-legacy-core report gains byClub counts. Tests: moily-my 52 (12 new for this screen), legacy 55; all suites pass locally. Shell/My 11-12-2. Not yet run against a real old backup or the deployed site. Pending user acceptance.
## 2026-11-30 — STEP 11-12-2a / 11-12-4 import entry points
11-12-2 deployed (319c847, Actions green). On the deployed site #my/legacy opens; a 3-record synthetic file previewed against the real account (existing 오르내림 club chosen by default, 개인 산행 → new club, 6 items to add, 1 deleted record skipped); 가져오기 was not pressed, no data written. 11-12-2a: the summary names only photos/GPS tracks that exist (a3ce8b5).
11-12-4: login page placeholder "기존 기록 가져오기는 추후 제공됩니다." replaced with a pointer to My → 기존 기록 가져오기; the sign-up welcome panel adds "오르내림 캘린더 기록 가져오기" (moily-shell.html#my/legacy) under 모일리 시작하기. HTML only, no module change. 11-12-3 (reading the old account directly) stays on hold until needed. Pending user acceptance with a real old backup file.
## 2026-11-30 — STEP 11-12-3 read the old account directly
11-12-4 deployed (a6cbff4): login caption and welcome "오르내림 캘린더 기록 가져오기" link checked in the deployed HTML; the welcome panel itself was not rendered (needs a new sign-up).
11-12-3: the old project's authorized domains include u-el.github.io (Identity Toolkit project config) and it signs in with Google only, so moily-legacy-account.mjs creates a second Firebase app "oreunaerim-legacy" (old config, in-memory auth, memory Firestore cache), signs in with a Google popup (select_account), reads accounts/{uid}/schedules from the server, then signs out. Read-only: nothing is written to the old project and nothing of the old account stays in the browser. Same origin also exposes the old app's signed-out records (localStorage seom-mountain-log:v1). The import screen gains "예전 계정에서 바로 가져오기" (Google button; "이 브라우저의 예전 기록 불러오기" when such records exist); every source feeds the same converter → plan → create-only import, and the summary shows where the records came from. The reader is set up when the screen opens (so the popup opens straight from the tap) and is loaded lazily by the shell, so a failed load never blocks the app. Messages for a closed or blocked popup and for an account without records. Tests: moily-my 59 (7 new); all suites pass locally. Shell/My 11-12-3. Not yet tried with a real old Google account. Pending user acceptance.
## 2026-11-30 — STEP 11-12-5 integrated check (started)
11-12-3 deployed (bf7be39, Actions green). On the deployed site the import screen shows "예전 계정에서 바로 가져오기"; opening it creates the second Firebase app (oreunaerim-legacy / oreunaerim-calendar) beside moily's (moily-dev-be0d4) with no new errors. The real Google popup and old-account read need the user's own old account.
Rules emulator test added (tests/firestore-rules-v2.mjs): records converted by moily-legacy-core and written as restoreMoilyBackup writes them pass the create rules (new legacy clubs; existing club with a reused 산행 type and created missing types); a second import of the same records is refused; another user cannot write. Runs in CI only (no Java emulator locally).
User acceptance checklist (16 items) given in chat: entry points 3, file import 5, old account 4, results in the app 4. Pending user results.
## 2026-11-30 — STEP 11-12-5 fix: certification counts after a real import
Rules emulator test for legacy import passed in CI (2a9cc73). User imported real data: goals showed 백대명산 82 and 섬앤산 7, actual 100 and 13. Read-only check of the account: 97 classic / 13 island / 8 plus certifications were created; (1) both goals are scoped to the 오르내림 club, while the 개인 산행 records went to the new 개인 산행 club (classic 15, island 6 there), so the goals miss them — the old app counted across all records; fix by setting the goals to 전체 동호회 (user's choice). (2) The converter deduplicated peaks by name only, but the old countCertifiedPeaks counts a peak once per catalog link (bacLinks) or else once per name and region, a record without a region adding none (e.g. 가야산 경상/충남 are two peaks). moily-legacy-core now follows that rule, counts only hike categories (개인 산행, 오르내림 산행, 백패킹) like the old app, keeps the bare name for the first place a name appears (same ids as the earlier import) and names other regions "이름(지역)"; certificationTarget falls back to the certified list when peakNames is empty. Re-importing the same source adds only the missing certifications (expected 3 classic). Certifications the earlier import created that the new rule would not (two names linked to one catalog entry, non-hike categories) are not removed by a re-import. Tests: legacy 59. Shell/My/legacy core 11-12-5.
## 2026-11-30 — STEP 11-12-5 certification counts match the old app
After deploying 4c74d9f the user re-imported the same source: only the 3 split peaks were added (classic__가야산(경상), classic__감악산(파주), classic__백운산(광양)); account totals now classic 100, island 13, plus 8, matching the old app. With the user's OK, Claude changed both goals (백대명산, 섬앤산 완등) from the 오르내림 club to 전체 동호회 in the app's goal editor; home now shows 백대명산 100/100 (달성, 명예의 전당) and 섬앤산 완등 13/100. Remaining 11-12-5 checklist items: user results pending.
## 2026-11-30 — STEP 11-11 acceptance / 11-13 plan
User reported the 11-11 integrated checks complete (theme, .ics import, backup/restore, trash, offline, 카카오 link); roadmap 11-11 marked 완료. Roadmap 11-7 status corrected to 완료 per the 11-7-5 entry (22/22), and 현재 위치 updated.
11-13 investigation: Firestore persistent cache and live listeners already sync across devices and show cached data offline, but 18 write paths use transactions and fail offline; sw.js and the webmanifest belong to the old dev calendar (index.html), so moily pages cannot be installed or opened offline; root index.html is still the old dev calendar; real push needs Cloud Functions (pay-as-you-go plan). Plan draft and five decisions written to the roadmap; not agreed yet.
## 2026-11-30 — STEP 11-13 decisions / 11-13-1 PWA basics
User accepted the recommended 11-13 options; app name "moily." (user). 11-13-1: moily.webmanifest (name/short_name "moily.", start moily-shell.html#home, scope ./, standalone, theme #183C2B, background #F3F6F4) with temporary wordmark icons generated locally (moily-icon-192/512, maskable 512, apple-touch 180, favicon 32: white "moily" and a green dot on forest green). moily-shell/login/share pages link the manifest, theme colour, icons and load moily-pwa.mjs, which registers the shared sw.js and, on the app page, compares its moily-shell.mjs?v= with a fresh moily-shell.html when the tab becomes visible, on reconnect and every 30 min, showing "새 버전이 있어요 · 새로고침". sw.js (cache v3) also precaches the moily pages, design CSS, manifest and icons; versioned modules are cached on first load and older versions of the same file are dropped; page loads with a different query (?r=) fall back to the cached page offline; Google Fonts added to cache-first. The old dev calendar keeps using the same worker. Shell title "moily.". tests/moily-pwa.test.mjs (21) added to the unit CI; all suites pass locally. Not yet checked on the deployed site (install prompt, offline open).
## 2026-11-30 — STEP 11-13-1a brand identity
11-13-1 deployed (9f24c72, Actions green): manifest, icons and service worker live; second load cached all 19 resources the app page uses. User shared brand images and set brand colour #32866C and background #F2F6F2. Icons regenerated in that style (green "moily." in Noto Sans KR Bold on #F2F6F2; any/maskable/apple/favicon). Tagline "우리의 모든 모임, 하나의 캘린더." → "우리의 모든 모임, 모일리." on login, app header and manifest. moily-design.css: --moily-cloud (page background) #F2F6F2 and new --moily-brand #32866C (dark theme #6DB896), used for the logo on the app header, login and share pages; manifest theme/background and the pages' theme-color #F2F6F2 (dark #151D18). Buttons and cards keep the Figma tokens. CSS links cache-busted to 11-13-1a, worker cache v4. PWA tests 23; all suites pass locally.
## 2026-11-30 — STEP 11-13-1b app icon = Figma brand symbol
b1a0184 deployed (brand colours/tagline verified on the site). User pointed to the symbol in Figma (moily. — Cover): a monoline "m" (two round arches, three stems with round ends) with a dot over the middle stem. Measured on the cover at 150% (stroke 24, stem spacing 78, dot diameter = stroke, about 180 x 181) and redrawn as vectors for all icons in the brand colour #32866C on #F2F6F2, the dot in the brand colour at 50% on the background (#92BEAF) as on the cover; the cover itself uses a darker green (~#456A52), brand colour chosen per the user's colour spec. Icon URLs versioned (?v=symbol) and worker cache v5 so installed apps pick them up.
## 2026-11-30 — STEP 11-13-2 install as an app
07e0145 deployed (symbol icons served with ?v=symbol). 11-13-2: moily-pwa.mjs keeps the browser's beforeinstallprompt (it can fire before the app modules load), tracks appinstalled and standalone display, and exposes moilyInstallState (pure: platform ios/android/desktop incl. iPadOS reporting a Mac, iOS Safari vs other iOS browsers), moilyInstallInfo and moilyPromptInstall ('accepted' / 'dismissed' / 'unavailable'); it fires a moily-install event the shell uses to redraw My. My → 계정 및 개인화 → 앱으로 설치 (#my/install, "설치됨" when running installed): explains the benefit (home-screen icon, full screen, last loaded data offline); with a browser prompt shows "앱 설치하기" and the result; otherwise platform steps — iPhone/iPad Safari: 공유 → 홈 화면에 추가 → 추가; other iOS browsers: same, or open in Safari; Android: menu ⋮ → 앱 설치 / 홈 화면에 추가; computer: Chrome/Edge install icon or menu, Mac Safari 파일 → Dock에 추가. Shell imports moily-pwa.mjs?v=11-13-2 (same URL as the page script tag, one module instance). Tests: my 67 (8 new), pwa 32 (9 new); all suites pass locally. Shell/My/PWA 11-13-2. Not yet tried on real phones.
## 2026-11-30 — STEP 11-13-3 offline behaviour
11-13-2 deployed (94fe154); #my/install renders on the site (desktop steps in the embedded browser, which has no install prompt). Remote Control turned on for this session at the user's request.
11-13-3 (decision B): sync.mjs — a brand-new schedule (single or recurring, not a share/legacy import) and a new activity record made while the browser reports offline are checked against this device's Firestore copy (club active, type visible, goal valid) and written with a batch that is not awaited, so Firestore queues it and sends it on reconnect; if the server refuses it later, a moily-offline-write-failed event names it. Online, both keep the server-checked transaction. moily-offline.mjs — moilyOfflineGuard wraps the sync API in the shell: every other write (update/trash/complete/purge/restore/import/link/share/goal/club…) is refused at once while offline with one message ("오프라인에서는 저장할 수 없어요…" as a toast) instead of waiting for a transaction to fail; theme/layout settings still queue. Banner under the page title: offline → what works and what waits; back online with unsent changes → "다시 연결됐어요 · 보내는 중"; hidden otherwise. Toast when a queued create was refused. tests/moily-offline.test.mjs (16) added to the unit CI; all suites pass locally. Shell 11-13-3, sync 11-13-3. Real offline (airplane mode) not yet tried.
## 2026-11-30 — STEP 11-13-4 sync review
11-13-3 deployed (4a13022). On the site with the browser forced offline: the banner appears under the page title and goes away online; the refused-offline-create toast shows; no data-changing buttons were pressed.
Review: every edit/trash/restore/complete path is a version-checked transaction ("Schedule/Club/Activity/Goal changed"), so a change already made on another device or tab is refused, and the screens say "다른 기기에서 변경되었거나…"; live listeners (multi-tab persistent cache) show other devices' changes; queued writes are sent on reconnect and the banner/My sync status show them pending. Gaps fixed in sync.mjs logout: (1) schedule drafts (localStorage moily.scheduleDraft.v1:<uid>) were left on the device — now removed (moilyDeviceKeys; the old calendar's own keys untouched); (2) with another moily tab open, clearIndexedDbPersistence failed silently and the account's cached data stayed — logout now tells other tabs over BroadcastChannel('moily-session') to terminate Firestore and go to the login page, then retries clearing for up to ~2 s. Offline tests 19 (3 new, incl. the draft key/prefix match). Shell/sync 11-13-4.
Device checklist for the user (10): two devices — edit on A appears on B; same schedule edited on both, the later save is refused with the message; offline create on A appears on B after reconnect; two tabs — change in one shows in the other; sign out with two tabs open — both go to login, drafts gone, data not shown when signing in with another account.
## 2026-11-30 — 11-13-4a phone layout fix (user report)
ac95ae3 deployed (Actions green; sync.mjs?v=11-13-4 with the logout channel and draft cleanup live). User screenshot from the installed iPhone app: My page cards stopped short of the right edge and a green frame surrounded the content. Cause 1: moily-design.css caps .moily-stack at min(320px,100%), and the shell's full-width override existed only in the tablet/desktop media queries, so on phones My, Calendar and Activity were 320px in a 350px column (Home and Clubs had their own overrides). Cause 2: #shell-main (tabindex -1) is focused on each route change and iOS Safari drew the :focus-visible outline. moily-shell.css now applies #shell-main .moily-stack/.moily-field width 100% at all sizes and removes the outline on #shell-main only. Previewed on the deployed site at 390px by injecting the rules: all five tabs 350/350, no horizontal overflow, no frame. PWA test checks both rules sit outside media queries (34). Shell CSS 11-13-4a.
## 2026-11-30 — 11-13-4b update notice covers style-only releases
31d8054 deployed and checked at 390px on the site (moily-shell.css?v=11-13-4a: Home/Calendar/Activity/My 350/350, no frame, no overflow). The "새 버전이 있어요" notice compared only moily-shell.mjs?v=, so this CSS-only release showed no notice (said so to the user; installed app needs a close/reopen). moily-pwa.mjs now compares a signature of every versioned moily script and stylesheet the app page links (moilyAssetSignature over the page's own script/link URLs vs. a fresh moily-shell.html). This release also changes moily-shell.mjs, so apps still running the old check are notified too. PWA tests 39 (signature, style-only release, page = shell import URL for moily-pwa). Shell/PWA 11-13-4b.
## 2026-11-30 — STEP 11-13-4 acceptance
7fe76ff deployed (Actions green): a page still on 11-13-4 showed "새 버전이 있어요", 새로고침 loaded shell 11-13-4b with shell CSS 11-13-4a, and a fresh page did not show the notice again. User reported the 11-13-4 device checklist complete (two devices, two tabs, sign-out; includes the offline create/refuse items 4–5 for 11-13-3). The user's iPhone runs the installed app (My shows 설치됨). Next: 11-13-5 notifications (decision A: in-app, no server).
## 2026-12-01 — STEP 11-13-5 schedule reminders (no server)
moily-notify.mjs: per-device settings (on/off; 하루 전 / 3시간 전 / 1시간 전) in localStorage; moilyDueReminders (pure) picks planned schedules of live clubs that start within the lead and have not started yet, schedules without a time count from 09:00; each schedule + start time + lead is shown once (moily.notified.v1, pruned after 3 days). The shell runs the check on login, whenever the home data changes, when the app comes back to the screen and every minute: a system notification through the service worker when this device allowed it, otherwise an in-app message. Nothing arrives while the app is closed (real push needs a server; decision 2). My → 알림 설정 (#my/notify, also the 알림 chip and the display screen's link; "켜짐" when on): explains that limit; turning it on asks the device permission in the same tap; shows the device state (allowed / blocked / browser without support / iPhone browser → only the installed app can notify, with a link to 앱으로 설치); 알림 미리 보기. sw.js (cache v6): tapping a notification focuses the open moily. window (or opens one) on the calendar. Sign-out also forgets which reminders were shown. Tests: notify 23 (new, in CI), my 75 (8 new); all 9 suites pass locally. Shell 11-13-5, sync 11-13-5. Not yet tried on a phone.

## 2026-12-01 — 11-13-5a 개인 산행 → 개인 일정 (user request)
0d449ad pushed; unit and rules tests green, the Pages deploy failed with the recurring "No artifacts named github-pages" error (user will re-run it from Actions). User asked to rename the personal club "개인 산행" to "개인 일정" with "등산" to choose inside it. moily-legacy-core: personal club "개인 일정" (description updated), its type "등산" (key/id unchanged: legacy-personal, legacy-personal-hike), so new or repeated imports match the renamed records by id and the import screen preselects a club named 개인 일정. Tests: legacy 60, my 75. Shell/My 11-13-5a, legacy core 11-13-5a. The account's existing club/type still need renaming in the app (club edit, activity type management).
With the user signed in on the laptop, Claude renamed the account data in the app: club legacy-personal "개인 산행" → "개인 일정" (description updated, version 2) via 동호회 정보 수정, and its activity type legacy-personal-hike "산행" → "등산" via 활동 유형 관리; checked on the server. Existing schedules, activities and certifications keep their ids and links.

## 2026-12-01 — Pages deploy workflow split
97f291c: tests green, Pages deploy failed again with "No artifacts named github-pages were found" (4th time: a07f0cf, 5a2b32c, 0d449ad, 97f291c). deploy-pages.yml now follows GitHub's Pages starter: a build job (checkout, configure-pages, upload-pages-artifact) and a deploy job that needs it, and a running deployment is no longer cancelled by a newer push (cancel-in-progress false). Action versions unchanged.

## 2026-12-01 — STEP 11-13-6 first page and launch prep
1f9b8e3 deployed (build and deploy jobs both green; site on 11-13-5a). Decision 4: the old development calendar moved from index.html to dev-calendar.html (git mv; its brand link, its manifest start_url and the shell's "기존 개발용 캘린더 열기" link follow; manual tests/smoke.js points there). New index.html is a small page that opens moily.: old calendar share links (#s=…, #schedule=…) go to moily-share.html, any other #… is kept on moily-shell.html (#home when empty); it links the moily. manifest and icons. Worker cache v7 precaches both pages. Decision 5 stays deferred; a launch-prep checklist (9 items: production Firebase project and providers, rules deploy and the test-1 consent version in rules/sync/login, legal texts, development labels, address/hosting and the old project's authorized domain, notice in the old app, backups and billing alerts, push decision, final review) is in the roadmap. PWA tests 45 (root redirect cases, moved calendar wiring); all 9 suites pass locally.

## 2026-12-01 — STEP 11-12 and 11-13 accepted
f63d033 deployed (all three workflows green). On the site the root address opens moily-shell.html#home, a root #s=… link opens moily-share.html, and dev-calendar.html serves the old development calendar. User reported all remaining checks confirmed: the 11-12-5 legacy import checklist, the 11-13-5 reminders on the phone and the 11-13 integrated check (11-13-7). Roadmap 11-12 and 11-13 marked 완료; every roadmap stage 11-1 to 11-13 is now complete. Next is the launch-prep list in the roadmap (production Firebase etc., deferred to just before launch) or new feature planning.

## 2026-12-01 — STEP 11-14 plan (new features)
User chose new feature planning over launch prep, and from the remaining placeholders picked 회원 탈퇴, 검색, 알림함·북마크 (photo attachments left out: Storage needs the pay-as-you-go plan). Investigation and a draft plan with four decisions are in the roadmap (withdrawal needs rules changes and re-authentication; search can run on the data the app already holds; bookmarks need a new collection to sync). Not agreed yet.

## 2026-12-01 — STEP 11-14 decisions / 11-14-1 small fixes
User accepted the recommended 11-14 options (withdrawal deletes at once after a backup prompt, typing 탈퇴 and signing in again; bookmarks stored on the account; bookmarks for schedules and activity records; inbox = planned schedules in the next 7 days plus reminders this device showed). 11-14-1: the club detail's disabled "+ 일정 등록 (준비 중)" is now a link to the calendar's new-schedule form with that club chosen (data-club travels with the existing data-intent click handling into openScheduleForm(null, presetClub); only active clubs show it); the home empty state says to add a first club with a 동호회 추가 link instead of the stale "다음 개발 단계" text. Test fake DOM gains dataset. Tests: trash-back 12 (club detail and home), offline 20; all 9 suites pass locally. Shell 11-14-1, clubs 11-14-1, home 11-14-1.

## 2026-12-01 — STEP 11-14-2 회원 탈퇴
firestore.rules: settings/moilyWithdrawal marker (owner create with requestedAt == request.time only, owner get/delete, no update); while it exists the owner may delete any document under accounts/{uid} (recursive match, incl. live records, profile, consent, preferences and the old dev calendar documents) and their own sharesV2/shareOwnersV2 links. sync.mjs withdrawMoilyAccount: re-authenticate with the account's provider (Google or oidc.*; nothing awaited before the popup), write the marker, delete share links, every document of the account's collections and known settings, then the marker; tell other tabs, drop the device copy and moily.* local keys; delete the sign-in account. A failure before the last step can be retried and continues. My → 계정 관리 → 회원 탈퇴 (#my/withdraw): what is deleted (counts incl. trash) and what stays (old 오르내림 캘린더 data, downloaded files, the Google/Kakao accounts), backup download, type 탈퇴 to enable the button, progress, messages for a closed/blocked popup, a different account and partial failure; afterwards the login page says the withdrawal finished (#withdrawn). Tests: rules emulator block for withdrawal (CI), my 84 (9 new), offline 25 (order of steps, popup first, wiring); all 9 unit suites pass locally. Shell/My/sync/login 11-14-2. The rules must be deployed to the Firebase project (firebase deploy --only firestore:rules) before withdrawal works on the site.
Rules deployed by the user on 2026-12-01 from C:\dev\moily-dev (firebase-tools 15.37.0): firebase deploy --only firestore:rules --project moily-dev-be0d4 → compiled successfully, released, Deploy complete. Note: the account also has a separate project moily-dev (54268777644); the app uses moily-dev-be0d4.

## 2026-12-01 — STEP 11-14-3 search
moily-search.mjs: moilySearch (pure) over the data the app already holds — schedules (title, place, memo, participants, transport, gear, meeting place, organizer, certification target, route, club and type names), activity records (review, linked schedule, club/type), clubs (name, description) and goals (title, club); every typed word must appear, in any order, spaces inside words ignored; trash and trashed clubs's records excluded, archived clubs included (badge 보관함); schedules upcoming-soonest first then past-latest first; up to 50 per group with a count. renderSearch builds the page once per visit (typing keeps focus), shows 5 per group with 더 보기, and follows live data via update(). Shell: #search page (pageRoutes, not a bottom tab; title 검색), header 검색 is now a link (북마크·알림 stay disabled until 11-14-4/5), active header tool marked; results open where they live — schedule detail with a "‹ 검색" back button, activity record detail, club page, goals view. Tests: search 20 (new, in CI), offline 27; all 10 suites pass locally. Shell 11-14-3, shell CSS 11-14-3.
11-14-3 deployed (0532aa4, Actions green). On the site: header 검색 opens #search (title 검색, header link marked current), "북한산" lists 일정 1 and 활동 기록 1, a result opens the schedule detail with "‹ 검색", which returns to #search with the query kept. Found: the search box was not focused on arrival because the shell focuses #shell-main after every route render; 11-14-3a focuses the search box after that (to ship with 11-14-4).

## 2026-12-01 — STEP 11-14-4 bookmarks
firestore.rules: accounts/{uid}/bookmarks/{id} — owner read; create only {kind schedule|activity, targetId, createdAt == request.time} with id "<kind>_<targetId>"; owner delete; no update. sync.mjs: setMoilyBookmark(uid,kind,targetId,on) as a batch (queued offline like the offline creates; added to the offline guard's allowed writes), home listener for bookmarks, bookmarks included in withdrawal. moily-bookmarks.mjs: moilyBookmarkItems resolves bookmarks newest first and leaves out records that are gone, in the trash or in a trashed club; moilyBookmarkButton (☆ 북마크 / ★ 북마크됨, optimistic, reverts on failure) on schedule detail and activity record detail; renderBookmarks for the #bookmarks page (open in place, ★ to remove), header 북마크 is now a link; schedule detail opened from it shows "‹ 북마크". Includes 11-14-3a (search box focus). Tests: bookmarks 16 (new, in CI), rules emulator block for bookmarks; all 11 unit suites pass locally. Shell/activity/clubs 11-14-4, shell CSS 11-14-4. The rules must be deployed again (firebase deploy --only firestore:rules --project moily-dev-be0d4) before bookmarks save on the site.
0684fb4: site deploy and unit tests green, rules test failed. With Java (Temurin 21, installed on the laptop at the user's request) and the emulator run locally: the rules did not compile — inserting the bookmark block with String.replace turned the $' at the end of the targetId pattern into "rest of the file" and pasted the file into itself. The user's rules deploy of that file could not have compiled, so Firebase most likely still has the 11-14-2 rules. Rebuilt firestore.rules from a9af60b plus the 12-line bookmark block by plain concatenation; the full emulator suite passes locally (All rules assertions … passed). Bookmarks test checks the rules file is whole and its braces balance. .gitignore added (node_modules, emulator logs). Other edited files checked: no duplication.
Rules redeployed by the user (compiled successfully, Deploy complete). On the site the bookmark still did not save: setMoilyBookmark refused every id because the client check had become /^[-w]{1,200}$/ — the shell heredoc used for that edit dropped the backslash of w. Fixed with the editor; scanned every regex added since 7fe76ff, no other damage. Bookmarks test now runs the pattern from sync.mjs against real ids (18). Shell/sync 11-14-4a.
11-14-4a deployed (356c288, Actions green). On the site: ☆ on the 북한산 schedule saved schedule_legacy-726ed268… on the server, the #bookmarks page listed it, ★ removed it from the server (account back as before). Seen while saving online: the "다시 연결됐어요 · 보내는 중" banner flashed because any save has pending writes for a moment; 11-14-4b shows it only after this visit was actually offline.

## 2026-12-01 — STEP 11-14-5 알림함
552f6a1 deployed (Actions green, site on 11-14-4b). moily-notify.mjs: shown reminders are also logged on the device (moily.notified.log.v1: id, title, body, time; newest first, 14 days, 50 at most; keys under moily.notified. so sign-out clears them), an unseen count against moily.notified.seen.v1, and moilyUpcomingWeek (planned schedules of active clubs from today through 7 days ahead, with 오늘/내일/n일 후 and time). moily-inbox.mjs renders #inbox: 다가오는 일정 · 7일, 받은 일정 알림 · 이 기기 (opens the schedule if it still exists), and a link to 알림 설정 with its on/off state. Shell: header 알림 is now a link with a badge for reminders not yet seen (cleared on opening the inbox), the inbox follows live data and new reminders (moily-reminders event), schedule detail opened from it shows "‹ 알림". No rules change. Tests: inbox 17 (new, in CI); all suites pass locally. Shell/notify/inbox 11-14-5, shell CSS 11-14-5.

## 2026-12-01 — STEP 11-14 accepted
1780700 deployed (all workflows green). On the site: the header tools 검색 · 북마크 · 알림 are all links now; #inbox listed 팔봉산 (4일 후, 오르내림 · 강원도 홍천) under 다가오는 일정 · 7일, showed how to turn reminders on (off in this browser), and opened the schedule with "‹ 알림". User reported the 11-14-6 checklist (12 items: withdrawal with a test account, search, bookmarks across devices, inbox badge and week, club-page schedule creation) all confirmed. Roadmap 11-14 marked 완료.

## 2026-12-01 — STEP 11-15 plan (design, concept B)
User shared design concepts A/B/C with a design-system sheet and a B-based home with main-banner examples; chose B and "screen look only" (no photo upload, shared clubs, member counts or ad management). Colours sampled from the concept image (WIC decode): #1F5D3E, #B2CFBA, #E5ECEA, white, tag #E5F1D2. The repository's crew-*.jpeg images are the old 오르내림 mascot with third-party marks and characters, so not usable. Plan and five decisions written to the roadmap; not agreed yet.

## 2026-12-01 — STEP 11-15 decisions / 11-15-1 design tokens and icons
User accepted the recommended 11-15 options (no photos yet — colour fields and line illustrations; header logo + search/inbox/MY icons, bookmarks via MY; tabs 기록 and MY; 2–3 banners, no ads; keep Pretendard). 11-15-1: moily-design.css gains a concept-B layer — action #1F5D3E, mint #B2CFBA, mist #E5ECEA (selected), tag #E5F1D2, softer borders, card radius 20 with a light shadow, pill buttons, secondary = white with a green outline, .moily-tag, activity tints (등산 green, 러닝 orange, 자전거 blue, 테니스 lime, 더보기 grey); dark theme gets a lighter action colour for now (full dark pass is 11-15-5). moily-icons.mjs: 16 line icons drawn for moily. (activities, tabs, header tools, chevron, plus, camera, bookmark), moilyActivityIcon round badges and moilyActivityKind (template/type name → icon). components: tag(). The component gallery shows tags and both icon sets. Design CSS 11-15-1 on every page, worker cache v8. Every screen picks up the new buttons and cards at once; layout changes come in 11-15-2…4. Tests: design 10 (new, in CI); all suites pass locally.

## 2026-12-01 — STEP 11-15-1 accepted / 11-15-2 header and tabs
User reported 11-15-1 checks passed. 11-15-2 (concept B): header is the moily. logo plus round icon buttons 검색 · 알림 (new-reminder count kept) · MY with hidden text labels; the tagline line under the header is gone; 북마크 moved from the header to the MY shortcut chips (opens #bookmarks). Bottom tabs reordered to 홈 · 캘린더 · 동호회 · 기록 · MY with line icons (moily-icons) — white floating bar with a soft shadow on phones and tablets, selected tab a dark green (#1F5D3E) rounded fill; desktop sidebar is white with pill items. navigationItem takes an optional icon. Page titles follow the tab names (기록, MY). Tests: design 15 (5 new), header assertions in inbox/offline/bookmarks updated; all 13 unit suites pass locally. Shell 11-15-2, My 11-15-2.

## 2026-12-01 — STEP 11-15-2 accepted / 11-15-3 home
User reported 11-15-2 checks passed. 11-15-3 (concept B home), moily-home.mjs rewritten: greeting line, a main banner of 3 swipeable slides (brand "좋아하는 활동을 함께, 더 자주." with this month's meeting count and activity icons; 일정 알림 → #my/notify; 앱으로 설치 → #my/install; no ads) with dot buttons, and an activity row 등산 · 러닝 · 자전거 · 테니스 · 더보기 that opens the first club of that kind or starts adding a club. 이번 주 일정: planned schedules from today through 6 days ahead as date-block cards (month/day/weekday, club · type · time · place, D-day tag), 4 at most, next schedule shown when the week is empty; a card opens the schedule detail. 나의 동호회: horizontal cards with a tinted cover and activity icon, 예정 일정 n개 tag, and an add card. 목표 달성률: up to 3 goals as progress rings, the first in dark green. Card keys and the per-device layout settings unchanged (activity row lives in the hero card). Tests: design 23 (8 new); all 13 unit suites pass locally. Shell 11-15-3, shell CSS 11-15-3, home 11-15-3.

## 2026-12-01 — STEP 11-15-3 accepted / 11-15-4 other screens
303a7e2 deployed (all workflows green); user reported the 11-15-3 checklist passed. 11-15-4: looked at every screen on the site at phone width and unified what still used the old look. One green (action #1F5D3E) for the 기록 hero, schedule detail hero, MY hero, primary club card, selected filters (동호회, 목표, 일정 입력 방식, 반복 요일) and checkbox accents; the calendar summary card is white instead of grey; month bars mint with the current month green; search/inbox badges, MY shortcut chips and the synced panel use the tag colour; filter chips are 40px pills. Back buttons (every button whose label starts with "‹ ") are a light text button instead of a full outlined one, and "‹ 마이페이지" reads "‹ MY". Club cards in the 동호회 list show their activity icon and smaller action buttons. CSS-only apart from the back-button class, the label and the club icon. Tests: design 26 (3 new), my and trash-back labels updated; all 13 unit suites pass locally. Shell 11-15-4, shell CSS 11-15-4, clubs/my 11-15-4.

## 2026-12-01 — STEP 11-15-4 accepted / 11-15-5 dark mode
5318c36 deployed (all workflows green); user reported the 11-15-4 checklist passed. Note from that check: back buttons only picked up their new style after the browser dropped its cached moily-components.mjs (Pages caches about 10 minutes; components is imported without a version). 11-15-5: looked at the site in dark (this account saves 화면 테마 = 라이트, so dark was switched on in the page only, not saved). Problems were bright mint hero blocks (they used the light-green dark action colour), pastel activity circles, light card outlines and hard-coded grey text. moily-design.css gains a dark set for both 다크 and 시스템(다크): page #111814, card #1B241E, border #2C3A31, muted #9AAEA2, mist/selected #253229, mint #3F6B53, tag #24362A, darker activity tints with lighter inks; new tokens --moily-hero/--moily-on-hero (deep green #1F5D3E with white text in light, #1E4D36 with #EAF3EE in dark), --moily-hero-alt for the third banner, and --moily-muted in both themes. moily-shell.css 11-15-5 layer puts banner slides, the main goal, schedule detail, MY hero, primary club and featured goal on the hero colours; text on the action colour (selected tab, D-day tag) uses --moily-on-action; finished goals use the tag colour. Design CSS 11-15-5 on every page, worker cache v9. Tests: design 29 (3 new); all 13 unit suites pass locally. Shell 11-15-5.

## 2026-12-01 — STEP 11-15-5 accepted / 11-15-6 integrated check
b88f5a0 deployed (all workflows green); user reported the 11-15-5 checklist passed. 11-15-6 automatic pass on the site (b88f5a0) at 390x844, 768x1024 and 1280x800, light and dark (dark switched on in the page only; the account keeps 라이트), over 11 screens (홈, 캘린더, 동호회, 기록, MY, 검색, 알림함, 북마크, 알림 설정, 화면 및 테마, 휴지통): no horizontal overflow anywhere; every visible text at contrast 4.2:1 or more except the moily. logo (#32866C on the light page, 4.0:1, large bold text, passes the 3:1 large-text rule); every link and button in the content and header at least 40px tall except the banner dots (24px, the WCAG 2.2 minimum). No code change. Observation: on PC the home banner and activity row stretch to the full content width. Waiting for the side-by-side comparison with the concept by the user on phone and PC.

## 2026-12-01 — STEP 11-15 accepted
User compared the site with concept B on phone and PC and reported the 11-15-6 checklist passed (no changes requested, including the full-width home on PC). Roadmap 11-15 marked 완료.

## 2026-12-01 — STEP 11-16 plan (calendar concept)
User shared a calendar concept (month and week screens, concept-B colours). Compared with the current calendar: the concept has a title row with 월/주/목록 and two icon buttons, no year view, no visible filters or trash button, coloured dots, day cards with a status pill, a floating + button and a timed week grid; it also shows a profile photo, a photo inside an event block and tabs 모임/파트너. The app has no attendance data (statuses are 관심·미정·예정·완료·취소), times are optional and type colours are user-defined. Plan, seven decisions and four sub-steps written to the roadmap; not agreed yet.

## 2026-12-01 — STEP 11-16 decisions / 11-16-1 calendar title row
User accepted the seven recommended 11-16 options. 11-16-1: moily-shell.html wraps the page title in .shell-title-row with a #shell-title-tools slot (cleared on every route change and hidden unless the calendar view is on screen). The calendar fills it with a 월 · 주 · 목록 segmented control, a 오늘로 이동 icon button and a 필터와 휴지통 icon button (orange dot while a filter is on). The 통합 캘린더 heading, the 휴지통 button, the four mode buttons, the always-visible filter chips and the grey summary card are gone; the filters, 필터 초기화, 휴지통 and 닫기 live in a panel under the title row; with the panel closed an active filter shows as a tag with 필터 초기화. The month bar is ‹ title › with line chevrons; the month title opens the year view and the year title returns to the month view (연간 is no longer a button). Icons: filter, today. Tests: design 33 (4 new); all 13 unit suites pass locally. Shell 11-16-1, shell CSS 11-16-1, icons 11-16-1.

## 2026-12-01 — STEP 11-16-1 accepted / 11-16-2 month view
cb4ec20 deployed (all workflows green); user reported the 11-16-1 checklist passed. 11-16-2: new moily-calendar-view.mjs (pure helpers plus DOM builders). Month grid covers whole weeks with the neighbouring months days faded (tapping one selects it and moves to that month); weekday header 일 red and 토 green, Sunday dates red; today has a green ring, the selected day a filled green circle; up to three round dots in the activity type colour (+ beyond three); each day button reads as "12월 5일 토요일, 오늘, 일정 2개". Under the grid: "12월 1일(화)" with "n개의 일정". Schedule cards replace the old card with its 일정 상세 보기 button: the whole card opens the detail; left bar and icon tile in the activity type colour, icon from the activity kind (type name first, then club category; others get the calendar icon), time as 오전 7:00 – 오후 4:00 / 오후 7:00 / 종일 / 12월 5일 – 12월 7일, title, club · type, status tag (예정 green, 관심 purple, 미정 orange, 완료 grey). List and year views use the same cards with the date in front. The + 일정 등록 button is now a floating round + button (above the tab bar on phones, bottom right elsewhere). Week view keeps its grid with the new cells until 11-16-3. Tests: design 45 (12 new); all 13 unit suites pass locally. Shell 11-16-2, shell CSS 11-16-2, calendar view 11-16-2.
d5212b3 deployed (all workflows green). On the site (390px): 35 day cells for December with Nov 29–30 and Jan 1–2 faded, today ring on the 1st, selected 5th filled, dots, 12월 5일(토) · 1개의 일정, a card opening 팔봉산 detail (no + button there), list view with 4 cards, dark theme fine, no overflow. Found: in list/year views a multi-day card repeated its date (12월 5일(토) · 12월 5일 – 12월 6일), and types such as 먹벙 and 놀이벙 got the mountain icon from their club category. 11-16-2a: multi-day cards show only the range; the icon comes from the type name, the club category only when there is no type name (먹벙 → calendar icon, as decision 4 says). Shell 11-16-2a, calendar view 11-16-2a.

## 2026-12-01 — STEP 11-16-2 accepted / 11-16-3 week timeline
567b06c deployed (all workflows green); user reported the 11-16-2 checklist passed. 11-16-3: the week view keeps the 7-day strip (Sunday first, like the month grid) and shows the selected day as a timeline below the day heading, as in the concept. calendarTimeline (pure): schedules without a start time or over several days go to the 종일 row; a missing or equal end time counts as one hour, an end before the start runs to 24:00, at least 15 minutes; hours run 07:00–22:00 and stretch to the earliest/latest schedule; hours with a schedule are 64px, runs of empty hours fold into one 36px row (dashed line); overlapping schedules share the width in lanes; blocks are at least 44px tall. calendarTimelineView draws hour labels and lines and coloured blocks (activity type colour, kind icon, title, 07:00 – 16:00 · club); a block opens the schedule detail. Month, list and year views unchanged. Tests: design 53 (8 new); all 13 unit suites pass locally. Shell 11-16-3, shell CSS 11-16-3, calendar view 11-16-3.
fbcb2b4 deployed (all workflows green). On the site (390px) the week strip and the 종일 row (팔봉산, two days) work, but the week title 2026-11-29 ~ 2026-12-05 wrapped onto two lines. 11-16-3a: week title as in the concept, 11월 29일 – 12월 5일 (year only when it is not this year), 18px. Shell 11-16-3a, shell CSS 11-16-3a.
7a8ec0b deployed (site and unit tests green; this commit did not start the rules workflow). Timeline checked on the site with sample schedules drawn on the page only (nothing saved): a 07:00–16:00 schedule took about 580px. 11-16-3b: only hours where a schedule starts get full height; hours that only continue a schedule fold into one 40px row (07:00 · 08:00 · 09:00–16:00 as one row), empty runs stay 36px dashed. Tests: design 53. Shell 11-16-3b, calendar view 11-16-3b.

## 2026-12-01 — 11-16-3c home calendar dots
131ea88 deployed (all workflows green). User asked for the home calendar card to show schedules in the activity type colours (먹벙, 놀이벙, 백패킹 …) like the calendar page. moily-home: the single square marker per day is replaced by up to three round dots in the activity type colour (club colour when the type has none, + beyond three), with a light ring on the selected day; day buttons read "5일, 일정 2개". homeDotColor exported for tests. Tests: design 55 (2 new). Home 11-16-3c, shell 11-16-3c, shell CSS 11-16-3c.

## 2026-12-01 — STEP 11-16-3 accepted / 11-16-4 year view and check
75346f9 deployed (all workflows green); user reported the 11-16-3 checklist and the home calendar dots passed. 11-16-4: the year view months are tiles instead of outlined buttons — month name, schedule count, up to four dots in the distinct activity type colours of that month; this month has a green ring, the month you came from is filled green; 3 columns on phones, 4 on tablets, 6 on PC. The year list below is grouped under month headings (12월 · 4개) using the same schedule cards; the list view already used them (11-16-2). Tests: design 59 (4 new); all 13 unit suites pass locally. Shell 11-16-4, shell CSS 11-16-4, calendar view 11-16-4.
219bf55 deployed (all workflows green). Automatic check of the four calendar views at 390px in light and dark: no overflow, no buttons under 38px; text below 4.2:1 was Sunday red on dark cards (3.5:1) and the 완료 tag in light (4.0:1). 11-16-4a: --moily-sunday #D14343 / #FF8F8F on dark; 완료 tag text mixed towards the text colour. Shell CSS 11-16-4a.
169dfd1 deployed (site workflow green; CSS-only commit did not start the test workflows). Automatic check again on the site (shell CSS 11-16-4a) for 월 · 주 · 목록 · 연간 at 390x844, 768x1024 and 1280x800, light and dark (dark switched on in the page only): no overflow, every text at 4.2:1 or more (large text 3:1), no button under 38px. Waiting for the 11-16 side-by-side check by the user.

## 2026-12-01 — STEP 11-16 accepted
User compared the calendar with the concept on phone and PC and reported the 11-16-4 checklist passed (no changes requested). Roadmap 11-16 marked 완료.

## 2026-12-01 — STEP 11-17 plan (모임 concept)
User shared the 모임 concept (나의 모임 and 전체 모임 screens) and asked to build it around 나의 모임 and to rename the 동호회 tab to 모임. 전체 모임/추천 모임 need public clubs and joining, member counts and photos do not exist, so they stay out. About 85 visible strings say 동호회; stored names (clubs) and routes (#clubs) can stay. Plan, six decisions and three sub-steps written to the roadmap; not agreed yet.

## 2026-12-01 — STEP 11-17 decisions / 11-17-1 동호회 → 모임
User accepted the six recommended 11-17 options. 11-17-1: every visible 동호회 in the app modules and pages (shell, clubs, home, activity, goals, my, search, share, share page, login, components gallery) now reads 모임, with particles fixed (동호회를 → 모임을, 동호회가 → 모임이, 동호회와 → 모임과); the bottom tab, page title and home layout label are 모임. Stored names (clubs) and routes (#clubs) unchanged. The home banner count "이번 달 모임 n개" (it counts schedules) now reads "이번 달 일정 n개" so it does not clash. Every changed module gets ?v=11-17-1 where it is imported. Tests updated for the new wording (design, my, trash-back, search); design 61 (2 new: no 동호회 left in app files, tab label). All 13 unit suites pass locally. Shell 11-17-1.

## 2026-12-01 — STEP 11-17-2 나의 모임 list
User confirmed 11-17-1. The 모임 tab list now follows the concept: a round + in the title row (shown only while the list is open) and a bottom banner "새로운 모임을 시작해 보세요" both open 모임 추가; a segment 나의 모임 · 즐겨찾기 · 보관함 replaces the four filter chips, and 휴지통 is a small link with its count under the list (My → 휴지통 still opens it with ‹ 휴지통). The heading shows 참여 중인 모임 and the count. Cards: colour cover with the activity icon, crown for the primary club, "종류 · 예정 일정 n개", "다음 모임 MM.DD(요일) 제목" from the nearest planned schedule that has not ended ("예정된 모임 없음" otherwise), and an orange dot when it starts within seven days (screen readers get the same as text). Tapping the card opens the club; the ⋯ button opens a menu under the card with 수정 · 대표 모임으로 설정 · 즐겨찾기 · 보관하기 · 삭제하기 (trashed: 휴지통에서 복원 · 완전 삭제); Escape closes it. New crown icon (icons 11-17-2). Tests: design 72 (11 new, two older assertions follow the new card and title-row rule), trash-back uses 나의 모임; all 13 suites pass. Shell 11-17-2.

## 2026-12-01 — STEP 11-17-3 모임 dark mode and integrated check
User confirmed 11-17-2. Live scan of the 모임 list (나의 모임, ⋯ menu open, 즐겨찾기, 보관함, 휴지통) at 360/390/768/1280 px × light/dark for page overflow, text contrast and touch size: one finding, the 휴지통 link at 4.43 in light (muted grey on the page colour), now the text colour. Non-text marks raised to 3:1 on the card: crown #C98A12 (2.95 on white) → #A86F0A light / #E3A63E dark, soon dot #E8833A (2.71) → #D46A1C light, #E8833A kept in dark (5.87). Design 74 (2 new). All 13 suites pass. CSS 11-17-3.

## 2026-12-01 — STEP 11-17 complete
User confirmed the integrated check (phone and PC, light and dark). STEP 11-17 (모임 screen: 동호회 → 모임, 나의 모임 list, contrast) is complete.

## 2026-12-01 — STEP 11-18 plan (기록 concept)
User shared the 기록 concept (나의 활동 and 목표 tabs). Today the record screen is one page (club select, hero, six-month bars, goals panel, recent list, buttons) with goals on a sub-page; certifications have no list of their own; photos do not exist. Plan, eight decisions and four sub-steps written to the roadmap; not agreed yet.

## 2026-12-01 — STEP 11-18 decisions / 11-18-1 기록 tabs and 나의 활동
User accepted the recommendations and added: keep the 인증 내역 tab and fill it with 등산 certifications (100대 명산 · 100플러스 · 섬앤산) taken from the 오르내림 calendar schedules and certification records — planned as 11-18-3 (목표 11-18-2, 통계 11-18-4, check 11-18-5). 11-18-1: segment 나의 활동 · 인증 내역 · 목표 · 통계 (goals tab shows the existing goals panel, stats the six-month bars, 인증 a short note until 11-18-3); the club select moved to a filter button in the title row (panel with club chips, note + 필터 초기화 while on) and applies to every tab; banner 나의 활동 기록 with the latest activity icon and a pencil that opens 활동 기록하기; quick record buttons for the four most recorded types (tie → type order) that open the form with that club and type chosen; 나의 활동 요약 per type for 올해 / 이번 달 / 전체; 최근 기록 cards (type colour tile, schedule title, date or multi-day range, type tag, 인증 n) — three, 전체보기 for all — with a ⋮ menu 수정 · 삭제 (same confirm as the detail page); 휴지통 as a small link. New pencil icon (icons 11-18-1). Design 88 (14 new; two older assertions follow the new title-row rule and no longer pin the CSS version). All 13 suites pass. Shell 11-18-1.

11-18-1a: live scan (390 px, light/dark, menu and filter open): the 백패킹 tag text was 3.93 in light (light purple type colour) — tag text now mixes 40% type colour with the text colour; the banner sentence broke inside a word, now keep-all. Design 89. CSS 11-18-1a.

## 2026-12-01 — STEP 11-18-2 목표 tab
User confirmed 11-18-1. The 목표 tab is one list as in the concept: heading 나의 목표 with an outlined + 목표 추가, rows with an activity tile (hike for certification goals, the club kind otherwise), title (대표 tag for the primary goal), current / target, a progress bar and a chevron; achieved goals go to the bottom with a green check. Order: in progress first (대표 first, then by progress), achieved last. Tapping a row opens 목표 수정; the form back button reads ‹ 목표. The old 목표 및 인증 page (상태 칩, featured ring, 명예의 전당) and the goals panel are gone; links that opened it (home goal card, 목표 만들기 shortcut, search) now land on the 목표 tab. New check icon (icons 11-18-2). Design 97 (8 new). All 13 suites pass. Shell 11-18-2.

11-18-2a: user noticed the 기록 tab bar stayed short on a wide window (max-width 520px from 11-18-1); it now fills the content width. Design 98. CSS 11-18-2a.

## 2026-12-01 — STEP 11-18-3 인증 tab
User confirmed 11-18-2. The 인증 내역 tab (agreed addition) shows 100대 명산 (100) · 100플러스 명산 (114) · 섬앤산 (100): three catalog cards with count / total and a bar (the one with the most certifications is open first), a green hero with the count, % and places left, 예정된 인증 — targets from planned calendar schedules that carry a certification type and targets (the 오르내림 calendar) and are not certified yet, nearest first, "12.05(토) · 일정 제목", tapping opens that schedule (back button ‹ 기록) — and 인증한 곳 — valid certifications, newest first, date and linked schedule title, tapping opens the record (10 shown, 전체보기 for all; a certification whose record is gone stays listed but cannot be opened). The club filter applies. certificationOverview(data,{clubId,today}) is exported and tested. Design 109 (11 new). All 13 suites pass. Shell 11-18-3.

11-18-3a: live check — 예정된 인증 was empty: the 오르내림 schedule 팔봉산 (12.05, 1박 2일) has 인증 유형 100대 명산 but no 인증 대상. When the target is empty and the title is a single place, the title becomes the target (shown with "인증 대상은 일정 제목으로"). Rows no longer repeat the title when it equals the place (치악산 · 치악산). Design 111. Shell 11-18-3a. (CI checked on the Actions page: the anonymous GitHub API hit its hourly limit.)

11-18-3b: live scan of the 인증 tab (390 px, light/dark): no contrast findings; 팔봉산 correctly stays out of 예정된 인증 (certified 2024.03.17). The 접기 link was under 44 px wide — min-width 44px. Design 112. CSS 11-18-3b.

## 2026-12-01 — STEP 11-18 re-plan: 인증·도전 선택형
User shared a planning note: the 인증 tab becomes 인증·도전, opt-in — new members start empty and add programs per activity field from templates (등산: 100대 명산 · 백플 · 섬앤산 · 국립공원 탐방) or make their own; certifications record programs/achievements, goals are personal numbers and periods; December scope is templates, personal certifications (add/edit/delete), goals and basic stats; club/brand/official challenges later. Today the three catalogs are fixed in code and nothing stores which programs a member chose, so a new challenges collection with rules is needed. Plan 11-18-4..8 and nine decisions written to the roadmap; not agreed yet. 11-18-3 not yet confirmed by the user.

## 2026-12-01 — STEP 11-18 인증·도전 decisions / 11-18-4 storage
User accepted the nine recommendations and asked that 백플 read "100+": the plus catalog label, the schedule 인증 유형 option, the schedule detail (stored "100플러스 명산" shows as 100+, certificationLabel) and the goal metric ("100+ 인증") now say 100+. 11-18-4: new moily-challenges.mjs — eight fields (등산 · 러닝 · 자전거 · 테니스 · 골프 · 여행 · 스터디 · 기타), four 등산 templates (100대 명산 100 · 100+ 114 · 섬앤산 100 · 국립공원 탐방 23, with the names old data uses), draft limits (name 1–60, total 1–10000 or none) and moilyChallengesToAdopt (catalogs with a valid certification but no program document). accounts/{uid}/challenges/{id}: {field, templateId, catalogId, title, goal, sortOrder, status active|removed}; rules check fields, template ids, catalogId = templateId for templates, fixed templateId/catalogId on update, no delete (withdrawal still removes everything). sync: watched with the account data, saveMoilyChallenges (templates use their id; adding a removed one brings it back), updateMoilyChallenge (own programs only), removeMoilyChallenge (status removed, records untouched); in backup/restore and withdrawal. The shell adopts programs for members who already have certifications once data comes from the server (own types get a stable id adopt-<hash>). The 인증 tab still lists the three fixed catalogs until 11-18-5. Tests: new moily-challenges suite 14 (added to CI), rules test block for challenges, data/legacy counts include challenges; all 14 suites pass locally. Shell 11-18-4.

11-18-4 live check (after the user deployed the rules): challenges read and save work. On the open session the programs were not adopted automatically; the same moilyChallengesToAdopt run on a fresh server snapshot of this account returns classic · island · plus, so the likely cause is the challenges listener that failed with permission-denied before the deploy (a failed listener is not retried until reload). The three programs were saved with saveMoilyChallenges; the account now has 100대 명산 · 100+ · 섬앤산 active.

## 2026-12-01 — STEP 11-18-5 인증·도전 tab
User confirmed 11-18-4 and asked that the schedule detail show "100+ 명산" (schedule 인증 유형 option and detail label; the program itself stays "100+").
- Tab renamed 인증 내역 → 인증·도전. The tab now lists only the member's programs (status active, by sortOrder); certifications and planned schedules belong to a program by template name, catalog id or the program name (own programs accumulate by name).
- Empty state with 인증·도전 추가하기; loading and failure messages.
- 인증·도전 추가: 분야 chips → template checklist (already added shown as 이미 추가했어요) → 고른 항목 chips with × → n개 추가 (saveMoilyChallenges; removed templates come back).
- 나만의 인증·도전: 이름 · 분야 · 전체 수(optional, 1–10,000). Same name as an active program or a template name is refused; the name of a removed own program brings it back.
- Hero ⋯ menu: 수정 (own programs) · 빼기 (confirm; records stay). Programs without a total show the count only.
- Shell passes saveChallenges / updateChallenge / removeChallenge; the own form is not redrawn by snapshots.
- Tests: challenges 37 (new UI flow), design 112 (11-18-3 data now has programs; default selection is the first program). All suites pass. Shell 11-18-5.

## 2026-12-01 — STEP 11-18-6 인증 유형 from my programs, goal metrics
User confirmed 11-18-5 and asked that 100+ read "100+ 명산" in 인증·도전 too.
- Template plus is now titled 100+ 명산. A template program always shows the template's current name and total (the stored "100+" title on existing documents is not rewritten; rules do not allow changing template documents).
- Schedule edit 인증 유형 lists 선택 안 함 + my active programs (value = program name) with a hint; an older value (100플러스 명산, 백플, 100+) selects its program; anything else stays as "(인증·도전에 없음)". Schedule detail label comes from the template name, no special case.
- certificationCatalog(text,data): templates by name (now including 국립공원 탐방), then my own program by name → its catalog id. Activity completion uses it, and a target counts as certified when stored under the program's id or its name.
- Goals: new goals offer 활동 횟수 · 이동 거리 · 활동 시간; an existing certification goal keeps its type when edited. Label 100+ 명산 인증.
- tests/fake-dom gains insertBefore. Tests: challenges 47, design 112; all suites pass. Shell, sync, challenges, activity, goals 11-18-6.

## 2026-12-01 — STEP 11-18-7 통계 tab
User confirmed 11-18-6.
- New moily-stats.mjs: statYears (years with records + this year), activityStats (total, top 4 types + 기타, months of the year — up to this month for this year — distance and duration), percents (whole percents adding to 100).
- 통계 tab: 활동 통계 with a year select; 총 활동 N회 with distance/time; SVG donut by type (5 slice colors as --stat-1..5 tokens with dark values) and a legend with count and share; 월별 활동 추이 bars for the year with this month highlighted and an "N회" bubble. The club filter applies. Empty year and empty trend messages.
- The old 6-month chart (monthlyChart) is removed.
- Tests: new tests/moily-stats.test.mjs (15), registered in CI. All suites pass. Shell 11-18-7.

## 2026-12-01 — STEP 11-18-8 기록 dark mode and integrated check
User confirmed 11-18-7 ("11-18-8 가자").
- Live scan at 375px, light and dark: 나의 활동, 기록 상세, 기록 ⋮ menu, 활동 기록하기 form, 휴지통, 인증·도전 (cards, ⋯ menu, 추가, 나만의), 목표 and goal form, 통계. No overflow; no text under 4.5:1 (two first hits were the checker misreading color(srgb …) values; measured 5.2–7.9). One small target: the 후기 · 경비 toggle was 24px tall.
- Fixes: the toggle gets 10px vertical padding (44px). The 인증·도전 ⋯ menu now behaves like the record menu: a group of buttons (no menu role without arrow keys), focus moves into it on open, Escape closes it and returns focus to ⋯.
- Tests: challenges 50. All suites pass. Shell 11-18-8.

## 2026-12-01 — STEP 11-18 complete
User confirmed 11-18-8 and closed 11-18 ("11-18 완료"). 기록 screen: 나의 활동 · 인증·도전 (opt-in programs) · 목표 · 통계, dark mode checked.

## 2026-12-01 — STEP 11-19 plan (MY 시안)
User shared the MY concept (profile, PLUS banner, 4 shortcuts, activity at a glance, goal achievement, menu groups). Draft plan with 7 decisions written to the roadmap; paid/partner items have no backing feature yet.

## 2026-12-01 — STEP 11-19-1 MY profile area
User accepted the seven recommendations ("권장안대로 진행").
- Profile: optional one-line bio (40) on settings/moilyProfile — rules allow the key (string ≤ 40), updateMoilyProfile takes bio, 계정 관리 has a 한 줄 소개 field with a counter. Rules test covers 40 / 41 / non-string.
- MY top: round first-letter mark with a pencil badge, name, bio (or 관심 활동, or a prompt), › — the whole row opens 계정 관리. The old 나의 모일리 hero and counts are gone (11-19-2 brings the summaries).
- Sync: a slim line only while offline / saving / checking; nothing when saved.
- 프로필 수정 outline button above 로그아웃 (moves under the goals in 11-19-2).
- Header MY tool shows the first-letter mark once the profile is loaded.
- Tests: my 92; all suites pass. Shell, sync, my 11-19-1. Rules need the user deploy; until then saving the profile from 계정 관리 is refused.

## 2026-12-01 — STEP 11-19-2 MY shortcuts and summaries
User confirmed 11-19-1.
- The 5 chips become 4 tiles with counts: 관심 모임 (active favourites) · 북마크 (bookmarks that still resolve — schedules and activity records, so the tile reads 북마크 rather than 찜한 일정) · 알림함 (unseen reminders) · 인증·도전 (active programs). 보관함 and 테마 stay reachable from 모임 and 화면 및 테마.
- 나의 활동 한눈에: this year by activity type, top 4, icon from the type name, then the club category; the header opens 기록 → 통계.
- 나의 목표 달성률: donut of the mean progress of all goals, the top 3 (대표 first) with current / target and a check when achieved; 전체보기 opens 기록 → 목표.
- Shell: MY intents activity-stats / activity-goals / activity-certs open those tabs; inbox opens 알림함 with ‹ MY. 프로필 수정 now sits under the summaries.
- Tests: my 102; all suites pass. Shell and my 11-19-2.

## 2026-12-01 — STEP 11-19-3 MY menu groups
User confirmed 11-19-2.
- Three cards with a tinted title band, rows of icon · title · one-line description · meta · › (decision 6):
  - 나의 모일리: 회원 정보 관리 (was 계정 관리) · 화면 및 테마 · 알림 설정 · 앱으로 설치 (when the install helper exists).
  - 활동 및 데이터: 나의 활동 통계 (→ 기록 통계) · 외부 캘린더 · 백업 및 복원 · 기존 기록 가져오기 · 휴지통.
  - 고객지원: 고객센터 and 이용약관 및 정책 as plain rows marked 출시 전 연결, 버전, 로그아웃 (same confirm).
- Rows without an action are not buttons (no dimmed disabled buttons). The old 개인정보 · 고객 지원 card and the separate 로그아웃 button are gone.
- Tests: my 108; all suites pass. Shell and my 11-19-3.

## 2026-12-01 — STEP 11-19-4 MY dark mode and integrated check
User confirmed 11-19-3.
- Live scan at 375px, light and dark: MY, 회원 정보 관리, 화면 및 테마, 알림 설정, 앱으로 설치, 외부 캘린더, 백업 및 복원, 기존 기록 가져오기, 휴지통. No overflow, no text under 4.5:1.
- Found: inputs and selects inside .moily-field on MY pages had no border and were 24px tall (they did not read as fields). Now bordered, 44px, with a focus ring (MY pages and the desktop settings aside).
- The account page heading and the withdraw back button now say 회원 정보 관리, matching the menu.
- 11-19-3a (same day): the 버전 row reads the shell module version instead of a fixed 11-14-5.
- Tests: my 109; all suites pass. Shell and my 11-19-4.

## 2026-12-01 — STEP 11-19 complete
User confirmed 11-19-4 and closed 11-19 ("다 됨 11-19 완료"). MY screen: profile with one-line bio, 4 shortcuts, activity at a glance, goal achievement, three menu groups, dark mode checked.

## 2026-12-01 — STEP 11-20 plan draft
User shared the sign-up and onboarding concept (login, consent, profile, interests, welcome). Compared it with moily-login and wrote the 11-20 plan with 9 decisions in the roadmap. No code changes yet.

## 2026-12-01 — STEP 11-20-1 login screen and step frame
User agreed to the 11-20 recommendations. Login page: illustration, tagline, Kakao first then Google ("시작하기" with marks), one-line hint that the same button signs up or logs in. Shared 4-step indicator (약관 동의 · 프로필 · 관심 활동 · 완료) replaces the STEP captions; the first-club step shows "첫 모임 (선택)" until 11-20-5. New tests/moily-onboarding.test.mjs (6) in CI. CI passed; live check at 375px light/dark: no overflow, stepper and buttons fine.

## 2026-12-01 — STEP 11-20-2 consent screen
Consent screen per concept: 모두 동의합니다 box, 필수 서비스 이용약관 · 개인정보 수집 및 이용 · 만 14세 이상, 선택 마케팅 정보 수신. Each row has a 44px › button that opens a short note (본문은 출시 전 연결). No location item (decision 3). New consents store ageConfirmed:true; rules require it on create (old consents untouched, decision 9) — rules test cases added, user must deploy rules. Onboarding tests 12. CI passed (unit, rules, deploy). Live 375px light/dark: no overflow; fixed the all-consent hint contrast (4.03 → mixed toward text).
User deployed the firestore rules for ageConfirmed (released successfully).

## 2026-12-01 — STEP 11-20-3 profile step
Profile step per concept: round first-letter preview (no photo, decision 6), 닉네임 * with clear button and 2~12자 한글 · 영문 · 숫자 check (new moily-profile-core.mjs: nicknameProblem, cleanBio, profileInitial), optional 한 줄 소개 0/40 saved with the draft profile (sync.saveMoilyProfile bio; rules already allow bio). 회원 정보 관리 uses the same check only when the name changes, so older names stay (decision 4); also fixed the bio-too-long path that left saving stuck. Live check found the SVG placeholder not hiding (SVG has no .hidden) — fixed with toggleAttribute (a8d544c). Tests: onboarding 18, my 110. CI passed; 375px light/dark clean.

## 2026-12-01 — STEP 11-20-4 interests step
Interests moved to their own step (stepper 3) with 12 icon tiles (등산 · 러닝 · 자전거 · 테니스 · 골프 · 여행 · 스터디 · 사진 · 캠핑 · 맛집/먹방 · 놀이/문화 · 기타), check badge on select, count line, 다음 (saves the draft) and 이전. List lives in moily-profile-core (MOILY_INTERESTS, validInterests); sync both profile writers use it; MY 회원 정보 관리 shows all 12. Rules: interests up to 12 of the 12 values (rules test cases added) — user must deploy. First-club template picks the first interest that has a template, else 기타. sync imports now versioned 11-20-4 everywhere (login/entry/account were unversioned). Tests: onboarding 25. CI passed; 375px light/dark clean, tiles 88px.
User deployed the firestore rules for the 12 interests (released successfully).

## 2026-12-01 — STEP 11-20-5 welcome screen
First-club step removed from sign-up (decision 8): after the interests step the profile is saved and onboarding completed, then the welcome screen shows stepper 4, illustration, 환영해요! + 닉네임 line, 3 tips (모임 · 일정 · 활동 기록), 모일리 시작하기, 첫 모임 만들기 (hidden if an older first club exists) and a text link to 기록 가져오기. Shell route #clubs-new opens the new-club form (checked live: lands on #clubs with the 새 모임 form). Tests: onboarding 31. CI passed; 375px light/dark clean.

## 2026-12-01 — STEP 11-20 complete
User confirmed 11-20-5 and closed 11-20 ("다 됨 11-20 완료"). Sign-up and onboarding: login screen, 4-step indicator, consent with age 14+, profile (2~12 name, bio), 12 interests, welcome screen. Apple and email sign-up added to the pre-release list.
Follow-up: 첫 모임 만들기 button was less rounded than the other buttons — an old inline #welcome-club card style (border-radius 16px) from the removed first-club card overrode the pill shape. Removed it and the other dead #club-* / #welcome-mark styles (11-20-5b).
Follow-up: welcome illustration replaced with the user-supplied calendar-check SVG (11-20-5c), colors mapped to theme tokens so it follows dark mode.

## 2026-12-01 — STEP 11-21 plan draft
User shared the schedule registration concept (3-step form: basic, details, confirm, then a done screen). Compared it with openScheduleForm and wrote the 11-21 plan with 9 decisions. No code changes yet.

## 2026-12-01 — STEP 11-21-1 schedule form steps
User agreed to the 11-21 recommendations. Schedule form now has a 3-step indicator (기본정보 · 상세설정 · 확인; chips jump between steps) and 이전 / 다음 / 등록하기. Step 1: tools + basic + repeat, step 2: the five detail groups, step 3: a plain summary (styled in 11-21-4). 다음 checks the required fields of the step being left; Enter on step 1/2 moves on instead of saving; a hidden invalid field jumps to its step. Quick/full mode removed. Edit keeps 변경사항 저장 visible on every step. New tests/moily-schedule-form.test.mjs (5) in CI. Live (logged in, not saved): empty activity type blocked step 1, steps 2 and 3 show, summary filled; 375px light/dark clean.
Follow-up (user request): step 1 now matches the concept for time and place — 일시 * row (날짜 + 시간), 종일 일정 switch (clears and hides the times), 장소 below; 종료 날짜 · 종료 시간 moved into the folded 종료일 · 반복 box (edit: 종료일 box); the old 시간 및 장소 group is now 집결 시간 · 장소. Fields now fill the card width (11-21-1c). Checked live at 375px.
Follow-up (user request, 11-21-1d~f): 종료 일시 is one row (date + time) like 일시, and 종일 hides both times; 이전 일정 · 임시 저장 is a folded panel with 40px compact buttons (불러오기 next to the select; 임시 저장 · 임시 저장 불러오기 · 삭제 in one row); the step bar and its hint span the full width. Checked live at 375px.
Follow-up (user, phone): date and time inputs overlapped on the phone — the row inputs now drop the native appearance, take width 100% with min-width 0 (11-21-1g). Folded boxes (종료일 · 반복 and the step 2 groups) lay out as blocks so 종료 일시 and 반복 주기 fill the width. Checked at 360px in Chrome; iOS Safari not checked here.
Follow-up (user, phone): empty time boxes showed nothing on the phone, so both start and end time boxes now show a 시간 hint until a time is picked (11-21-1h). Checked live at 375px.

## 11-21-2 Schedule form step 1 (기본정보)
Step 1 follows the concept (decision 2): the 기본 정보 hero card is gone. A 모임 chip sits on top. It defaults to the club picked last time (stored per account after a create), then the 대표 모임. Below it are 일정 제목 * with an example placeholder, then 일정 유형 * as icon tiles built from that club's activity types (radio group). The select stays hidden as the saved value. Food, play and tent icons are added for 먹벙 / 놀이벙 / 백패킹 names. Leaving step 1 without a type says 일정 유형을 골라 주세요. Picking a tile clears it. The user asked to build the frame first and polish the form later.
Fix (11-21-2b, 11-21-2c): the first push crashed when the form opened. The title input was looked up through the form while step 1's pane was not attached yet, so it is now looked up inside the 기본 정보 panel. Live at 375px: the form opens, the chip shows the club, 4 tiles render, a tile click selects, and there is no sideways scroll. Dark mode follows the app theme setting and was not switched here (11-21-5).

## 11-21-3 Schedule form step 2 (상세설정)
Step 2 follows the concept (decisions 4 and 5). A 상세 정보 card holds a 숙박 switch first. Turning it on shows 숙박 일정 and 숙소; turning it off clears them. Below it are 교통, 준비물 (one per line), 예산 (1인, 원) and 메모. The stored value is unchanged; only the label says 1인. Everything else folds into 더 많은 정보, grouped as 집결, 벙주 · 동행인, 목표 및 인증, 활동별 상세 (hidden when the club category has none) and 일정 상태 (moved from step 1). Field names are unchanged, so saving, drafts and 이전 일정 불러오기 work as before. A loaded or restored value turns 숙박 on, and editing opens 더 많은 정보 when it has values.
Live at 375px (logged in, not saved): step 2 shows the rows in order, the 숙박 switch shows and clears its fields, 더 많은 정보 stays folded until tapped, 다음 reaches the 확인 summary, and there was no console error or sideways scroll.
Follow-up (user request, 11-21-3b): 집결 시간 and 집결 장소 now come first in 상세 정보 instead of the fold. The time box shows the 시간 hint like 일시. 더 많은 정보 keeps 벙주 · 동행인, 목표 및 인증, 활동별 상세 and 일정 상태. Checked live at 375px.
Follow-up (user, 11-21-3c/d): on 일정 상세, 북마크 · 수정 · 공유 · 삭제 now share one row of four under the title. Screen readers still hear 일정 수정 / 일정 공유 / 일정 삭제. 활동 완료 stays the one full-width button. Checked live at 375px.
Delete report (user: 삭제가 안돼): not reproduced. A new schedule and an edited schedule both moved to the trash in the browser. All 133 live schedules were read (no writes) and every one passes the trash rule's field checks. Waiting for the user to say which schedule fails and what the screen shows.
Fix (user: 웹에서 삭제가 안돼, 11-21-3e/f): window.confirm() can return false right away without showing anything. That happens in the desktop app's built-in browser (measured: false in 3ms), and in Chrome after "이 페이지에서 추가 대화상자 차단". So 삭제 asked, got 취소, and did nothing. New moily-ask.mjs draws its own <dialog> (취소 / 확인, red for deletes) and resolves true or false. It falls back to the native confirm only where <dialog> is missing (Node tests). All 24 confirm() calls now use it: schedule form, detail, trash, layout reset, clubs, activity, goals, MY, share and account. Live: a real click on 일정 삭제 opened the dialog and moved the test schedule to the trash. MY 로그아웃 opened it, and 취소 kept the session.
Follow-up (user, 11-21-3g): on step 3, 이전 / 등록하기 were round pills and 등록하기 wrapped to 등록하 / 기. The cause: the nav row (and the panes) shrank to 159px inside the flex-start form. The nav and panes now stretch to the full width. The buttons are 52px rounded rectangles (radius 14px) that never wrap, and 등록하기 takes twice the width of 이전. Live at 375px: nav 335px, 이전 118 × 52, 등록하기 209 × 52, and the step 1 다음 button is full width.

## 11-21-4 Schedule form step 3 (확인) and completion screen
- 확인 step (decision 6): a banner in the activity type's color (else the club color, else the action color). It shows the type icon, 모임 · 유형 and the title; text turns dark on light colors.
- Below the banner are two summary cards, 기본 정보 (일시, 장소, 반복) and 상세 정보 (집결, 숙박, 교통, 준비물 up to 3 plus a count, 예산 (1인), 메모). Each card has a 수정 button that jumps back to its step. Empty groups say 입력한 내용이 없어요.
- Completion (decision 8): a new schedule no longer drops straight into the calendar. It shows the calendar-check art with 일정이 등록됐어요 (or N개 일정이 등록됐어요 for a repeat), a summary card, 계속 등록하기 (same club, empty form) and 캘린더에서 보기 (that date selected).
- While the completion screen is up, snapshot refreshes leave it alone. Leaving it any other way clears the state. Editing still returns to the calendar as before.
- Fix (11-21-4b): the banner and the group heads now span the full width.
- Live at 375px (test schedule registered, then moved to the trash): banner, summary and 준비물 count are right, 수정 jumps to step 2, and the completion screen stayed after the snapshot refresh. 계속 등록하기 opened an empty form with the same club. The new schedule shows on the calendar. There is no sideways scroll.

## 11-21-5 Schedule form edit flow, dark mode, wrap-up
- Edit (decision 9) already uses the same three steps. The step chips are tappable, and 변경사항 저장 shows on every step.
- Now 변경사항 저장 is the only primary button; 다음 is secondary while editing.
- 종료일 opens by itself when the schedule spans days or has an end time. This also applies to 이전 일정 불러오기 and draft restore.
- Live at 375px: editing 팔봉산 (12-05 ~ 12-06, not saved) opened with 종료일 unfolded and 다음 secondary.
- Dark mode was checked by switching the page theme temporarily, not saved: step 1 tiles and switch, the 종료일 box, the step 3 banner and summary, and the in-app confirm dialog all read well. A contrast scan flagged only two false positives (an unreadable color format, and the empty time box that is transparent on purpose).
- Noted for the user: 오르내림 운영진 회식 was moved to the trash at 08:14:51, 38 seconds after Claude's last test delete (삭제 테스트3, 08:14:13). There were no browser actions by Claude at that time. It can be restored from the trash.

11-21 complete (user confirmed): schedule registration redesign done. The 3 steps (기본정보 → 상세설정 → 확인), completion screen, edit flow and in-app confirm dialog are all live.

## 11-22-1 모임 목록 버튼 · 모임 등록 화면 (모임관리 시안)
- Plan agreed 2026-12-02 with the recommended options (roadmap "11-22 모임 관리").
- List (decision 9): the 나의 모임 tab's heading is now 나의 모임 n개. The 새로운 모임을 시작해 보세요 banner became a full-width pill, + 새 모임 등록하기.
- 모임 등록 (decisions 2 and 3) is one screen. A color + activity icon banner previews the choice (no photo). Below it are 모임 이름 *, 활동 유형 * as six tiles (등산 · 러닝 · 자전거 · 테니스 · 여행 · 기타, check badge on the picked one), 한 줄 소개 (선택, 40 with a counter), and 대표 색상 (six dots plus a custom color circle), then 등록하기.
- The activity types come from the template. The comma field and the icon picker are gone; types are edited later under 활동 유형 관리.
- New 여행 template (icon travel = suitcase; 여행 · 맛집 · 캠핑; #3E8E9E). The club category is free text in the rules, so no rule change was needed.
- sync.mjs moved to 11-22-1 in shell, account, entry, login and share-page. moily-icons 11-22-1 adds travel to moilyActivityKind and moilyActivityIcon.
- New tests/moily-clubs-manage.test.mjs (6, in CI) renders the create screen in the fake DOM, picks 여행 and checks that the template's types, icon and the default color are sent.

11-22-1 complete (user confirmed).

## 11-22-2 모임 상세 헤더 · 설정 · 탭 · 홈 (모임관리 시안)
- Header (decision 4): a color banner with ‹ 모임 목록, a pencil (모임 정보 수정) and a gear (모임 설정). Under it the identity badge, name, one-line intro and tags (category + 대표 모임).
- The gear opens a settings card: 활동 유형 관리, 대표 모임 (hidden when already primary), 즐겨찾기, 보관하기, 삭제하기.
- The pencil opens 모임 정보 수정, built from the same parts as 모임 등록 (banner, 이름, 한 줄 소개 with counter, 대표 색상). The activity kind is shown as a caption; detailed types stay in 활동 유형 관리.
- Underline tabs 홈 · 일정 · 활동기록 · 목표 (decision 5). 홈 shows 다가오는 일정 (3, 전체보기 jumps to 일정) and 활동 요약 with 올해/전체: 활동 n회, 인증 n좌 (distinct valid catalog targets), 거리 km.
- 일정, 활동기록 and 목표 tabs show basic lists for now; their full layouts are 11-22-3 and 11-22-4.
- tests/moily-clubs-manage.test.mjs gained 11-22-2 checks (summary counts, banner tools, tabs, home text, settings, edit counter 9/40). CI green on 253b6ea.
- Live at 375px: list 나의 모임 2개; 모임 등록 with 여행 picked; 오르내림 detail shows pencil + gear, tags 등산 · 대표 모임, 활동 38회 · 인증 37좌 · 거리 0km; settings menu and edit view open without overflow. Nothing was saved.

11-22-2 complete (user confirmed).

## 11-22-3 모임 상세 일정 탭 (모임관리 시안)
- Decision 6. The tab has a month bar (‹ 2026년 12월 ›) with two round tools: a calendar button and a green + button.
- The calendar button uses the new intent calendar-club; the shell opens the calendar with the club filter set to this club.
- + keeps the 11-14-1 intent: the schedule form opens with this club chosen.
- Chips 전체 · 예정 n · 완료 n count the schedules of the shown month (a schedule counts when its date range overlaps the month). Deleted schedules are left out; completed and cancelled ones carry a 완료 / 취소 badge.
- Rows (date column, type icon, title, place) are now links. They also open from 홈 다가오는 일정. The schedule detail back button reads ‹ 모임 and returns to the club with the 일정 tab open (clubState.returnTab).
- 11-22-3b: a multi-day schedule shows ~end date on the second line instead of the weekday (12.05~12.06 overflowed the 64px column), and the list now fills the width.
- clubMonthSchedules is exported and tested. tests/moily-clubs-manage.test.mjs covers the month filter, chip counts, row links, the + and calendar intents, and month stepping. trash-back finds the + link by its intent instead of its old text.
- Live at 375px on 오르내림: 12월 shows 전체 / 예정 4 / 완료 0 with 4 rows; 11월 shows 완료 3. A row opened 일정 상세 with ‹ 모임, which returned to the 일정 tab. The calendar button opened the calendar filtered to 오르내림. No overflow, nothing saved. CI green on c16aeda; unit tests and deploy green on 6bc1608.

11-22-3 complete (user confirmed).

## 11-22-4 모임 상세 활동기록 · 목표 탭 (모임관리 시안)
- 활동기록 (decision 7):
  - An 인증 현황 card (certificationOverview for this club, up to 3 programs with n / goal좌 and a bar; 전체보기 → 기록 인증 tab).
  - Then a type filter (전체 유형 + this club's types), 최신순/오래된순, a green + (기록하기 with this club), 기록 n개, and cards (type icon, schedule title or type name, date · type, distance, 인증 badge).
  - Cards open 기록 상세 (new data-activity link).
- 11-22-4b: cards show 20 at a time with 더 보기 (n개 남음); 오르내림 has 100 records. The 인증 현황 bars now fill the card.
- 목표 (decision 8): 목표 n개 · 달성 n with a 목표 추가 pill, then this club's goals as progress cards (sortGoals). 목표 추가 opens 목표 만들기 with this club chosen (activityState.goalPresetClub, cleared when the form closes).
- The shell passes the club on the activity and goal intents: activityState.createPreset={clubId} and goalPresetClub.
- moily-goals and moily-activity moved to 11-22-4 in every importer (clubs, shell, activity, home, my) so one module instance is shared.
- clubActivityRows is exported and tested (club, deleted, type filter, both sort orders). The fake-DOM render checks the cards, 인증 badge, distance, + intent, goal list and 목표 추가 intent.
- Live at 375px on 오르내림:
  - 인증 현황 shows 100대 명산 85 / 100좌, 섬앤산 7 / 100좌 and 100+ 명산 7 / 114좌.
  - The list shows 20 cards, then 40 after 더 보기 (80개 남음). Filtering to 백패킹 leaves 기록 1개.
  - A card opened 기록 상세.
  - The 목표 tab shows 목표 0개 (this club has none). 목표 추가 opened 목표 만들기 with 오르내림 chosen, and + opened 활동 기록하기 with 오르내림 chosen. Both forms were left without saving.
- No overflow. CI green on de5cb95 and f4c5540.
- 11-22-4c (user feedback): ‹ 모임 목록 moved out of the banner to a full-width button above it, so it can never cover the club name; the banner keeps only the pencil and gear. In 홈 the 다가오는 일정 rows (were 219px) and the 활동 요약 grid (170px) now fill the card (align-self:stretch). Live at 360px: rows and stats 286px, no overflow. Unit tests and deploy green on 59b8cca.
- 11-22-4d (user feedback with screenshot: the name row touched the green banner): the identity row no longer pulls up into the banner (margin-top 0, no top padding, no badge ring), so the badge and name sit fully below it. CSS only (moily-shell.css 11-22-4d), deployed. Not seen live: the browser pane had been signed out, so the user checks on the phone.
- 11-22-4e (user request): ‹ 모임 목록 is back inside the banner, top left, with the pencil and gear on the right. The name row stays below the banner (11-22-4d), so the button cannot cover the name.

11-22-4 complete (user confirmed).

## 11-22-5 모임 관리 다크 모드 · 통합 점검
- Code audit of all 11-22 CSS and inline styles: everything uses theme tokens except the #fff fallback for on-action text.
- One fix: the detail badge icon and the create-banner icon used the raw club color, which is too dark on dark cards (#2F6B4F). They now mix 75% club color with the text color (moily-clubs 11-22-5).
- Live at 375px on 1b289f4, theme switched to dark on the page only (not saved, reloaded afterwards):
  - A contrast scan (text vs. the nearest opaque background, threshold 3:1) found nothing on 홈, the settings menu, 일정, 활동기록, 목표, 모임 정보 수정, the list and 모임 등록.
  - Screenshots of the detail and the create screen read well.
- Light mode: the name row sits 18px below the banner; ‹ 모임 목록 is inside the banner (11-22-4e).
- Integration on both clubs (오르내림, 개인 일정):
  - All four tabs render with data and no overflow.
  - A 일정 row opened 일정 상세 with ‹ 모임, which returned to the 일정 tab.
  - An activity card opened 기록 상세.
  - The console had only Cross-Origin-Opener-Policy messages from the sign-in popup.
- CI green on 1b289f4.

11-22 complete (user confirmed 2026-12-02): club management redesign done. The list, the one-page create screen, the detail header and settings, and the 홈 · 일정 · 활동기록 · 목표 tabs are live. Dark mode and integration were checked.

## 11-23-1 목표 카드 · 목표 관리 (모임관리 시안 추가 화면)
- Plan agreed 2026-12-02 with the recommended options (roadmap "11-23 목표 관리 · 활동기록 작성").
- New shared goalRow in moily-goals (decision 6). The icon follows the goal kind (goalKind): 횟수 = flag, 거리 = run, 시간 = clock, 인증 = mountain.
- Each kind has its own color, mixed with the card and text colors so it also reads in dark mode. Under the title: "진행률 13 / 100개 (13%)", then the bar, and a check when achieved.
- 기록 → 목표 tab: the heading is now 목표 관리 with 목표 추가 (decision 7, no separate screen). Rows still open the goal for editing.
- The club 목표 tab uses the same rows inside one panel, linking to 기록 → 목표. Home keeps its own goal tiles, which already show %.
- New icons flag and clock (moily-icons 11-23-1). moily-goals moved to 11-23-1 in every importer, and clubs, activity, home and my moved with it.
- Tests: goalKind, goalRow (href, kind, "/ 4회 (25%)"), icons and CSS in clubs-manage; the design test reads 목표 관리.
- Live at 375px: 기록 → 목표 shows 목표 관리, 섬앤산 완등 진행률 13 / 100개 (13%) and 백대명산 100 / 100개 (100%) with the check. Both are 인증 goals, so the other kind colors were not seen live. No overflow. Unit tests and deploy green on b5b351b.

11-23-1 complete (user confirmed).

## 11-23-2 활동기록 작성 화면 (모임관리 시안 추가 화면)
- Head (decision 5): one line, a back arrow and 활동기록 작성 (기록 수정 when editing), instead of the ‹ 활동 기록 button over a big heading.
- First card: 활동 제목 (선택, 60 characters, e.g. 치악산 비로봉) and 활동 날짜 * (decisions 2 and 3).
- Second card (decision 4): 모임 becomes a fixed chip when the form opens with a club (club tab +, schedule). Otherwise it stays a select that defaults to the first club. 활동 유형 * uses the 11-22 tiles with the check badge, backed by a hidden activityTypeId, and the first type is preselected.
- 거리 · 소요 시간 · 후기 · 경비 are folded into 더 입력하기. The fold opens by itself when an edited record has any of them. 저장하기 is full width (52px). Photos stay out (decision 1).
- sync.mjs (11-23-2) stores the title in customValues.title and leaves it out when empty. Edits keep the other customValues and drop the title when it is cleared. No rule change: the rules keep customValues a free map.
- sync.mjs moved to 11-23-2 in shell, account, entry, login and share-page. moily-activity, clubs, home and my also moved to 11-23-2.
- Tests (clubs-manage) cover the head, the club chip with no club select, tiles that switch the hidden type, 더 입력하기, 저장하기, the select fallback without a preset, and the sync title handling.
- Live at 375px, nothing saved:
  - From 오르내림 → 활동기록 → +: 활동기록 작성 with chip 오르내림, tiles 산행 ✓ · 백패킹 · 먹벙 · 놀이벙, 저장하기 335px, no overflow. The back arrow returned to 기록.
  - 기록 → 활동 기록하기: a 모임 select (개인 일정).
  - 마장터 → 기록 수정: 기록 수정, 오르내림 · 백패킹, 더 입력하기 closed, 변경사항 저장. Back returned to 기록 상세.
- Unit tests and deploy green on 735e5b6.
- 11-23-2b (user request): in 기록 상세 the full-width ☆ 북마크 button became a round 44px button with just ☆ / ★, on the top-right of the 오르내림 · 백패킹 card. It is gold when on, and its aria-label still reads 북마크에 추가 / 북마크 해제. moilyBookmarkButton gained {round:true}; the schedule detail keeps its labelled button. Live at 375px it sits 12px from the card's top and right edges; not clicked live (that would save a bookmark), the click is covered by the bookmarks test.
- 11-23-2c (user request): 일정 상세 also uses the round ☆ / ★ on the top-right of its green card. The action row is now 수정 · 공유 · 삭제 in three equal columns (108px each at 375px). 기록 상세 shows 기록 수정 · 기록 삭제 side by side (164px each). The shell imports moily-bookmarks 11-23-2b. Checked live on 팔봉산 and 마장터: no overflow, and nothing was clicked that saves.

11-23-2 complete (user confirmed, with 11-23-2b/2c).

## 11-23-3 활동 제목 표시 · 다크 모드 · 통합 점검
- Decision 8. A record's 활동 제목 (customValues.title) now comes first; without one, the old fallbacks still apply. It is used in:
  - 기록 list title and the ⋯ menu label;
  - 기록 상세 hero: the title, then a 모임 · 유형 line, then the date;
  - search results, which also match the title;
  - 북마크 items;
  - the club 활동기록 tab card (the type stays in the meta line).
- Home has no per-record names, so nothing changed there. moily-search, moily-bookmarks, moily-my and moily-activity moved to 11-23-3.
- Tests (clubs-manage) use a record titled 치악산 비로봉 linked to 치악산 일정 and check the list, detail, search for 비로봉, bookmarks and the club tab.
- Live at 375px, with dark mode switched on the page only (not saved, reloaded afterwards):
  - A contrast scan (3:1) found nothing on 기록 목록, 목표 관리, 기록 상세, 기록 수정 (더 입력하기 open), 기록 작성, the club 목표 tab and 일정 상세.
  - The dark screenshot of 기록 상세 shows the round star and 기록 수정 · 기록 삭제 in one row. No overflow.
  - No record has a title yet: a live title would need a save, so it is covered by tests and the user checks after writing one.
- CI green on e3e56b5.
- 11-23-3b (user request): 기록 → 나의 활동 요약 now counts per club + type and labels each cell 모임 · 활동 (오르내림 · 산행 37회, 개인 일정 · 등산 7회, 오르내림 · 백패킹 1회 live at 375px). Before, cells were keyed by type name alone, so the same name in two clubs was merged. Labels wrap on two lines (keep-all) instead of being cut off. Test added in clubs-manage.
- 11-23-3c (user request): 나의 활동 요약 period select shows the year as a number (2026 / 이번 달 / 전체), and the empty message reads "2026년 기록이 아직 없어요.". The calendar note 등록된 일정이 없어요. now fills the width (335px at 375px). A raw NUL separator in the summary key was replaced with '|' (test asserts it is gone). CI green on e2b6011.
- 11-23-3d (aa09395, user request): 기록 → 나의 활동 quick cards read 모임 · 활동 like the summary (오르내림 · 산행, 개인 일정 · 등산, 오르내림 · 백패킹, 오르내림 · 먹벙 live at 375px) instead of "산행 기록". Labels wrap to two lines (keep-all), no clipping. The 11-23-3c test had a raw NUL byte; it is now the \u0000 escape. Unit tests and deploy green.
- 11-23-3e (user request): 나의 활동 quick card names 13px → 12px.
- 11-23 complete: user confirmed on 2026-12-02 ("다 됨 11-23 완료"). Roadmap table and 현재 위치 updated. Next candidate noted: Kakao open-chat schedules (iPhone saves to the built-in calendar, so the plan is a .ics "내 캘린더에 추가" export plus paste-to-fill on the schedule form).
- 11-24 (external calendars: .ics export, Kakao/Band paste) drafted, then deferred by the user on 2026-12-02 until after the real app launch and growth. Draft kept in the roadmap.
- 11-25 decisions agreed as recommended (2026-12-02).
- 11-25-1 (fb80933): 25 new line icons (swim, yoga, gym, golf, soccer, basketball, badminton, bowling, climb, camp, fish, ski, dog, food, cafe, drink, meet, flash, book, photo, music, show, volunteer, study, game) on the same 24 grid. moilyActivityIconGroups (운동 12 · 야외 6 · 모임 6 · 취미 7 = 31 pickable) and moilyActivityIconNames exported. moilyActivityKind matches more names (먹벙/맛집 → food, 보드게임 → game before 보드 → ski, 번개 모임 → flash; 술 · 책 · 기타 left out so 기술 · 산책 · 기타 모임 stay more). moilyActivityIcon accepts every pickable name. Preview page moily-icon-preview.html shows the groups on light and dark cards plus a 48px row; checked live. Icon import version cascaded to 11-25-1 (activity, calendar-view, clubs, goals, home, my, shell, components). All tests pass.
- 11-25-2 (4bbd2c5, user said 다 됨 11-25-2 가자): moilyClubIconName(club) and moilyTypeIconName(type,club) in moily-icons decide every activity icon. Type order: picked icon → name (먹벙 → bowl) → club icon → club kind; the name comes before the club so 오르내림 · 먹벙 stays a bowl even if the club later picks a mountain (refines decision 6). Old template icons (mountain, footprints, bike, circle-dot, travel, shapes) count as not picked when they equal the club kind's template icon. Replaced: activity (record list kind, quick cards, form tiles), clubs (list card, detail head, edit banner, schedule rows, activity cards), home club cards, MY glance + goals, calendar cards/timeline (new kind option), schedule form tiles + confirm banner (old extraIcons food/play/tent removed; 놀이 → game, 문화 → show). Live at 375px: 오르내림 · 먹벙 quick card shows the bowl; calendar, clubs, home, MY draw every icon (none empty), no new console errors. User asked whether colors can change: club color already editable; type color picker added to 11-25-4.
- 11-25-2b (e95b2ce, user request "모임이랑 취미 아이콘은 잠궈놓자"): icon groups carry locked; 모임 (food, cafe, drink, meet, flash) and 취미 (book, photo, music, show, volunteer, study, game) are locked. moilyActivityIconGroups now offers 운동 · 야외 only, moilyLockedIconGroups holds the rest, moilyActivityIconNames = 18 + more. moilyActivityKind returns more for a locked kind, so names like 먹벙 no longer match; a type with no own icon and a nameless match falls back to its club icon (오르내림 · 먹벙 shows the mountain, live). Locked picks count as not picked. Preview page shows the locked groups greyed with 잠김. Drawings stay in the code; unlocking is locked:false.
- 11-25-3 (1a7568a): iconPicker(draft,state,redraw,current) in moily-clubs (shared with 11-25-4): label 아이콘, the icon in use, 아이콘 바꾸기/닫기 (aria-expanded), a 5-column grid per unlocked group (운동 · 야외, 18 cells) with a check on the current icon; picking sets draft.icon and closes. The open flag is state.iconOpen = draft id. Placed under 활동 유형 in 모임 등록 and under the kind caption in 모임 정보 수정; the banner follows the pick. Create sends draft.icon (template icon when untouched). sync: validClubIcon accepts template icons or pickable icons (create + update); activity types now always get the template icon, never the club's pick, so a picked club icon does not override type names (also for types added later in 활동 유형 관리). sync version 11-25-3 everywhere. No rules change. Live at 375px (nothing saved): grid opens with 18 cells, 산행 · 등산 checked by default, cells 62px, no horizontal scroll; picking 수영 updates the banner and the chip and closes the grid.
- 11-25-3b (d8c7ede, user request "모임 정보 수정에서 세부 유형을 바꿀 수 있게"): 모임 정보 수정 shows a 세부 활동 유형 card (the same rows as 설정 → 활동 유형 관리: rename, 숨기기/다시 표시, 새 활동 유형) between the form and 변경사항 저장. The rows are forms, so the card sits after the edit form and the save button submits it through form=clubs-edit-form-<id>. The caption no longer says to go to 활동 유형 관리. The settings entry stays. renderEdit gets data and saveType.
- 11-25-3c (c5b1ff9): type rows on one line (name, 저장, 숨기기), 46px high. Live at 375px (nothing saved): 오르내림 edit shows 산행 · 백패킹 · 먹벙 · 놀이벙 rows + 새 활동 유형, then 변경사항 저장; no horizontal scroll.
- 11-25-3d (a7d580c, user request: 숨기기 → 삭제, and ask to change the schedules' type first): in 모임 정보 수정 each type row is 저장 · 삭제 (설정 → 활동 유형 관리 keeps 숨기기). 삭제 checks: last type → "활동 유형은 하나 이상 있어야 해요."; schedules not in the trash that use it → "'산행' 유형으로 등록된 일정이 N개 있어요. 그 일정의 활동 유형을 먼저 바꾼 뒤 삭제해 주세요."; else moilyAsk, then saveType with deleted:true. sync deleteMoilyActivityType re-checks on the server side (schedulesV2 where activityTypeId == id and deletedAt == null, limit 1 → 'Activity type in use', same message) and soft-deletes (deletedAt, version+1) in a transaction; rules already allow it (revision with deletedAt from null). Records keep their type id and still show the name. The card's status line moved under the title. limit added to the Firestore import. sync and clubs 11-25-3d. Live at 375px: rows show 저장/삭제; 삭제 on 산행 shows the in-use message (106 schedules), nothing deleted.
- 11-25-3e (5d24e1b, user request): home drops the 등산 · 러닝 · 자전거 · 테니스 · 더보기 row (activityRow and its CSS removed), so 나의 모임 comes right after the banner (top 466px at 375px). The ‹ 모임 목록 tab on the club banner has no border or shadow.
- 11-25-3f (3f5be68): that tab also loses the link underline. Live at 375px: border 0, no underline.
- 11-25-4 (c12686c): each saved type row in 세부 활동 유형 (and 설정 → 활동 유형 관리) starts with a round button showing the type's icon on its color (aria-label '<name> 아이콘 · 색 바꾸기', aria-expanded). It opens a box under the row: the icon grid (shared iconGrid, 운동 · 야외 18 cells, check on the current icon) and 색 (the six club colors + 직접 고르기). A pick saves at once with the saved name (an unsaved rename is not sent). sync saveMoilyActivityType updates icon and color: a new icon must be pickable (an unchanged old icon is kept), a new color must be #rrggbb. No rules change (icon and color keys were already allowed). iconPicker now uses iconGrid. Live at 375px (nothing saved): 4 look buttons, 먹벙 box has 18 icons and 6 swatches + custom (its yellow marked), no horizontal scroll.
- 11-25-4b (7f776d9, user request 아이콘 모임이랑 취미 열어놓자): 모임 · 취미 groups lose locked:true, so the picker and each type box show 4 groups (운동 · 야외 · 모임 · 취미, 30 cells) and names match again (먹벙/맛집 → food, 카페 → cafe, 술자리 → drink, 번개 → flash, 정모 → meet, 독서 → book, 출사 → photo, 합주 → music, 전시 → show, 봉사 → volunteer, 스터디/세미나 → study, 보드게임/놀이벙 → game). The lock mechanism stays (moilyLockedIconGroups is empty). Icons and importers 11-25-4b (sync too). Live: preview page shows no 잠김; new club form picker at 375px has 30 cells in 4 groups (nothing saved, left with back); moilyTypeIconName 먹벙 → food.
