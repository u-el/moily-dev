# MOILY 개발 로드맵
기준일: 2026-11-27

주의: 아래 전체 단계는 현재 대화에서 재구성한 목록이며 기존 확정 원문과 대조되지 않았다. 원문 확보 시 대조 및 정정한다.

| 단계 | 내용 | 상태 |
|---|---|---|
| 11-1 | DB 및 기능 설계 | 이전 대화상 완료 |
| 11-2 | Firebase 및 보안 | 이전 대화상 완료 |
| 11-3 | 디자인 시스템 | 이전 대화상 완료 |
| 11-4 | 로그인 및 온보딩 | 이전 대화상 완료 |
| 11-5 | 공통 레이아웃 | 이전 대화상 완료 |
| 11-6 | 홈 화면 | 이전 대화상 완료 |
| 11-7 | 동호회 관리 | 진행 중 |
| 11-8 | 캘린더 및 일정 | 완료 |
| 11-9 | 활동 기록 및 목표 | 완료 |
| 11-10 | 일정 공유 및 가져오기 | 완료 |
| 11-11 | 마이페이지 및 설정 | 진행 중 |
| 11-12 | 기존 데이터 이전 | 예정 |
| 11-13 | 동기화 및 PWA | 예정 |

## 현재 위치
- 11-7-1 동호회 목록: 완료(이전 대화 기준)
- 11-7-2 동호회 생성 및 템플릿: 사용자 테스트 통과
- 11-7-3 동호회 상세 대시보드: 사용자 테스트 15/15 통과
- 11-7-4 동호회 수정 및 관리: 다음 단계, 원래 세부 계획 미확인. 현재 합의 초안: 이름/소개/색상/아이콘 수정, 활동 유형 추가/수정/숨기기, 대표 설정, 즐겨찾기, 보관/복원, 안전한 삭제, Firebase 동기화.

## 11-12 기존 데이터 이전: 세부 계획 (2026-11-30 초안, 같은 날 권장안으로 합의)
합의: 1 백업 파일 업로드(A)부터 / 2 사진·GPS 경로는 가져오지 않고 메모에 표시 / 3 "오르내림"(산행·백패킹·먹벙·놀이벙·기타) + "개인 산행" 동호회 / 4 완료 기록은 활동 기록과 인증까지 생성 / 5 장비 세트 제외 / 6 운영 Firebase는 11-13 무렵 결정.
진행: 11-12-1 변환 코어 구현(`moily-legacy-core.mjs`, 단위 테스트 55개), 11-12-2 가져오기 화면 구현(마이 → 데이터 관리 → 기존 기록 가져오기, `#my/legacy`). 둘 다 실제 예전 백업 파일과 사용자 확인 전. 11-12-4 진입점 연결(로그인 화면 안내 문구, 가입 완료 화면의 가져오기 버튼), 사용자 확인 전. 11-12-3 예전 계정 직접 연결(Google 로그인으로 읽기 전용) 및 이 브라우저의 로그인 전 기록 불러오기 구현, 실제 계정 확인 전.

### 조사 결과
- 예전 앱(오르내림 캘린더, u-el/oreunaerim-calendar main)은 별도 Firebase 프로젝트 `oreunaerim-calendar`를 쓴다. 계정 데이터: `accounts/{uid}/schedules`(일정), `settings/profile`(닉네임), `settings/gearSets`(장비 세트). 로그인 전 기록은 브라우저 localStorage `seom-mountain-log:v1`.
- 예전 앱에는 백업 내보내기가 있다: `오르내림-캘린더-YYYY-MM-DD.json` = `{version:1, records:[…]}`.
- 모일리는 `moily-dev-be0d4`(개발용)를 쓴다. 두 프로젝트는 같은 사람이라도 계정 UID가 달라 서버에서 자동으로 연결할 수 없다.
- 이미 있는 재료: `schedulesV2.sourceId` 필드(공유 가져오기가 `legacy:<id>`로 사용 중) → 중복 방지 키로 재사용. `moily-share-core.mjs`의 예전 카테고리·인증·상세 필드 변환(`moilyLegacyShare`). 11-11-4 복원 흐름(없는 항목만 추가, 400개 배치, 재실행 가능).

### 필드 매핑 초안
| 예전 기록 | 모일리 |
|---|---|
| `id` (uuid) | `sourceId: 'legacy:<id>'` (재실행 시 중복 방지) |
| `category` personal / club-hike / backpacking / food / play / club-other | 동호회 + 활동 유형 (구성은 결정 3) |
| `name`, `start`, `end`, `region` | `title`, `startDate`, `endDate`, `location` |
| `people`, `transport`, `budget`, `memo` + `notice` | `participants`, `transport`, `budget`, `memo` |
| `meetingTime`, `meetingPlace`, `trailhead`·`summit`·`trailEnd`·`distance`·`estimatedTime`·`difficulty` 등 | `customValues` 또는 메모(산행 템플릿 필드와 대조 필요) |
| `gear` [{label,checked}] | `gear` 텍스트 |
| `status` planned / done / certified | planned / completed (+ 활동 기록, 결정 4) |
| `certificationType` + `certified`[봉우리] | `certifications` (100대 명산 / 100플러스 / 섬앤산 카탈로그) |
| `actualDistance`, `actualTime`, `actualRoute` | 활동 기록 `actualDistance`, `actualDuration`, `review` |
| `hikePhoto`, `hikeExtraPhotos` (base64 JPEG, 일정당 최대 5장), `hikeTrack`, `hikePins` | 대응 필드 없음 (결정 2) |
| `deleted: true` | 건너뜀 |
| `settings/gearSets` | 대응 기능 없음 (결정 5) |

### 사용자 결정 필요
1. 가져오는 방법: A 백업 파일 업로드(권장, 권한 문제 없음) / B 모일리 안에서 예전 계정에 한 번 더 로그인해 직접 읽기(예전 프로젝트 승인 도메인·카카오 설정 확인 필요) / C 같은 브라우저의 로그인 전 기록(localStorage) 읽기.
2. 사진·GPS 경로: 버림 / 메모에 "사진 n장 있었음" 표시 / 저장소(Firebase Storage)까지 새로 만들기.
3. 동호회 구성: "오르내림" 동호회 하나에 활동 유형 5개(산행·백패킹·먹벙·놀이벙·기타) + 개인 산행은 별도 "개인" 동호회?
4. 완료·인증 일정: 일정만 완료로 옮길지, 활동 기록과 인증까지 만들어 목표 진행률에 반영할지.
5. 장비 세트: 이번에는 제외할지.
6. 정식 출시 때 모일리 운영 Firebase 프로젝트를 따로 만들지(이전은 그 프로젝트 기준으로 다시 실행).

### 세부 단계 초안
- 11-12-1 변환 코어: `moily-legacy-core.mjs`(Firebase 없음) — 예전 기록 → 동호회·활동 유형·일정·활동 기록·인증 계획. 단위 테스트(실제 백업 파일 표본 포함).
- 11-12-2 가져오기 화면: 마이 → 데이터 관리 → "기존 기록 가져오기". 파일 선택 → 미리보기(추가 n, 이미 있음 n, 건너뜀 n과 이유) → 실행. `sourceId`로 중복 방지, 중간 실패 후 재실행 가능. 규칙 에뮬레이터 테스트.
- 11-12-3 (결정 1에 따라) 예전 계정 직접 연결 또는 로컬 기록 가져오기.
- 11-12-4 진입점: 로그인·온보딩의 "기존 기록 가져오기는 추후 제공됩니다" 자리를 실제 기능으로 연결.
- 11-12-5 통합 테스트 및 사용자 인수.

## 운영 원칙
작업 시작 전 이 문서와 DEVELOPMENT-LOG.md, 최신 코드 및 Figma를 확인한다. 구현 커밋과 사용자 테스트 결과를 기록하고, 미검증 항목을 완료로 표시하지 않는다. 기존 기록을 보존한다.
Figma: https://www.figma.com/design/o8WIwD89J3dtOaU8o6pJgW/moily.
