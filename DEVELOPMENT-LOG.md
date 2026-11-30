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