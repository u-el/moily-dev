# store/ — 플레이 스토어 자료 (11-32-3)

운영 사이트에는 올라가지 않아요 (firebase.json hosting ignore에 `store/**`).

| 파일 | 내용 |
|---|---|
| play-listing.md | 앱 이름 · 설명 · 분류 · 콘텐츠 등급 · 타깃층 |
| data-safety.md | 데이터 보안 답안 |
| feature-graphic.png / .html | 1024x500 그래픽 이미지 |
| screen-1-home.png … screen-5-activity.png | 휴대전화 스크린샷 1080x2160 |
| screens.html / screens.mjs | 스크린샷용 화면: 앱 화면 코드에 예시 데이터(지우 · 주말 산행 크루 등)를 넣어 그림. Firebase · 로그인 없음 |
| frame.html | 375x750 틀에 screens.html을 그리고 2.88배로 키움 (headless Chrome은 창을 그만큼 못 줄임) |
| serve.cjs | 모듈을 열기 위한 작은 로컬 서버 (127.0.0.1:5188) |

## 다시 만들기 (Git Bash)

```sh
cd D:/source/moily-dev
node store/serve.cjs "D:\source\moily-dev" &
C="/c/Program Files/Google/Chrome/Application/chrome.exe"
i=1; for s in home home2 home3 clubs activity; do
  "$C" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=8000 --window-size=1080,2160 \
    --screenshot="D:\source\moily-dev\store\screen-$i-$s.png" "http://127.0.0.1:5188/store/frame.html?s=$s"; i=$((i+1)); done
"$C" --headless=new --disable-gpu --hide-scrollbars --window-size=1024,500 --virtual-time-budget=8000 \
  --screenshot="D:\source\moily-dev\store\feature-graphic.png" "file:///D:/source/moily-dev/store/feature-graphic.html"
```

· 날짜는 찍는 날 기준이에요 (오늘 일정이 D-day).
· 화면 코드의 ?v= 버전이 바뀌면 screens.mjs의 import 버전도 맞춰요.
· 캘린더 화면은 moily-shell.mjs 안에 있어 따로 못 그려서 빠졌어요.
