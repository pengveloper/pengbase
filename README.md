# 펭베이스 (pengbase.com)

펭귄 좋아하는 개발자의 개인 작업실. 만드는 과정을 열어 두는 곳입니다.

혼자 운영하는 개인 공간입니다. 여기서는 아무것도 팔지 않습니다.

## 만든 방식

빌드 단계가 없는 정적 사이트입니다. HTML·CSS·JS 를 손으로 씁니다.
Cloudflare Pages 가 `main` 을 그대로 내보냅니다.

```
index.html                    한 장짜리 본문 — 첫 화면 / 지금 어디까지 / 기지 지도 / 작업 일지 / 한마디
en/                           영문판 (첫 화면·게시판·개인정보처리방침)
board/                        게시판. 한국어·영문 게시판이 같은 글을 함께 본다
admin/                        관리 화면 (Cloudflare Access 로 운영자만)
privacy/                      개인정보처리방침
functions/api/[[path]].js     게시판·로드맵 API (Pages Functions, D1 'pengbase-board')
db/schema.sql                 D1 표 (글·댓글·로드맵·추천·빈도 제한)
db/seed-roadmap.sql           로드맵 첫 항목 (몇 번 돌려도 한 번만 들어간다)
assets/styles.css             모든 스타일
assets/app.js                 첫 화면(글자·눈·시차), 로드맵 물고기, 기지 지도, 머리말. 없어도 페이지는 읽힌다
assets/board.js, admin.js     게시판과 관리 화면
assets/art/                   펭귄과 건물 그림
assets/fonts/bagel-sub.woff2  제목 글꼴(쓰는 글자만 남긴 것)
tools/stamp_assets.py         자산 주소에 내용 해시를 붙인다
tools/subset_display_font.py  제목 글꼴을 쓰는 글자만 남겨 굽는다
tools/fonts/                  제목 글꼴 원본과 라이선스(OFL)
tools/hooks/                  커밋 검사 훅 (CONTRIBUTING.md)
_headers                      Cloudflare Pages 응답 헤더
```

## 손볼 때

- 제목 글을 고쳤으면 `python3 tools/subset_display_font.py`, 그다음 `python3 tools/stamp_assets.py`.

- 자바스크립트가 꺼져 있어도 본문이 전부 읽혀야 한다.
- 움직임을 줄인 사람에게는 애니메이션이 멈춰야 한다 (`prefers-reduced-motion`).
- 한국어가 먼저고, 폰이 먼저다.
- 로그인과 개인정보 수집은 두지 않는다. 한마디는 게시판(로그인 없음, Turnstile)과 메일로 받는다.
- 로드맵 항목은 관리 화면에서 고친다. 첫 화면 HTML 의 목록은 서버에 닿지 못할 때 보이는 대신이므로, 크게 바뀌면 같이 맞춘다.
- 표를 바꿨으면 `db/schema.sql` 을 실제 D1 에도 먼저 적용하고 나서 올린다.
- 이 사이트에는 사업자 표기를 두지 않는다. 개인 공간이고 아무것도 팔지 않는다.

## 앞으로

- 바뀐 것 모아 보기와 RSS
- 게시판 글에도 추천 누르기
