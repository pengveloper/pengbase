# 펭베이스 (pengbase.com)

펭귄 좋아하는 개발자의 개인 작업실. 만드는 과정을 열어 두는 곳입니다.

혼자 운영하는 개인 공간입니다. 여기서는 아무것도 팔지 않습니다.

## 만든 방식

빌드 단계가 없는 정적 사이트입니다. HTML·CSS·JS 를 손으로 씁니다.
Cloudflare Pages 가 `main` 을 그대로 내보냅니다.

```
index.html          한 장짜리 본문
assets/styles.css   모든 스타일
assets/app.js       떠오름과 현재 구역 표시. 없어도 페이지는 읽힌다
_headers            Cloudflare Pages 응답 헤더
```

## 손볼 때

- 자바스크립트가 꺼져 있어도 본문이 전부 읽혀야 한다.
- 움직임을 줄인 사람에게는 애니메이션이 멈춰야 한다 (`prefers-reduced-motion`).
- 한국어가 먼저고, 폰이 먼저다.
- 로그인과 개인정보 수집은 두지 않는다. 한마디는 GitHub 이슈와 메일로 받는다.
- 이 사이트에는 사업자 표기를 두지 않는다. 개인 공간이고 아무것도 팔지 않는다.

## 앞으로

- 여기서 바로 쓰는 한마디 자리 (Cloudflare Worker + Turnstile)
- 로드맵에 추천 누르기
- 바뀐 것 모아 보기
