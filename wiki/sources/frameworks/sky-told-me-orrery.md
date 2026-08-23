---
title: "sky.told.me (rath/orrery) 소스 스냅샷"
type: source
category: frameworks
url: "https://sky.told.me/"
author: "Jang-Ho Hwang (rath)"
created: 2026-08-23
tags: [saju, ziwei, natal-chart, ephemeris, agpl]
domains: [saju-engine, frontend-arch]
status: active
---

## 왜 중요한가

사주·자미두수·서양 점성술 natal chart 를 **백엔드 API 없이 순수 클라이언트 계산**으로 제공하는 실사례.
계산 엔진(`@orrery/core`)이 AGPL 로 공개되어 있어, 이 레포에서 사주 계산 레이어를 자체 구현할지 / 참고할지 판단하는 근거가 된다.

## 발췌 / 스냅샷

2026-08 캡처. 원본: https://sky.told.me/ , 소스: https://github.com/rath/orrery

**호스팅·스택**
- GitHub Pages + Fastly CDN. `public/CNAME` 커스텀 도메인, canonical `https://rath.github.io/orrery/`
- Vite 7 + React 19 + TypeScript 5.9 + Tailwind v4, 패키지 매니저 bun, 모노레포(`packages/*`)
- 배포: `.github/workflows/deploy.yml` — push to main → `bun install --frozen-lockfile` → `bun run build` → `actions/deploy-pages@v4`

**API 없음의 증거** (번들 `index-CrbvdjiE.js`, 1,044,894 bytes / gzip 373,647)
- 전체 번들에서 `fetch(` 는 단 1회, Vite modulepreload polyfill:
  ```js
  function l(Y){if(Y.ep)return;Y.ep=!0;const f=o(Y);fetch(Y.href,f)}
  ```
- `XMLHttpRequest`·`axios`·`WebSocket`·`sendBeacon`·`gtag`·`dataLayer`·`plausible`·`umami` 0건
- 외부 요청은 폰트 CSS 뿐 (Google Fonts Noto Sans KR, jsDelivr Pretendard)
- 영속화는 localStorage 만: `orrery-birth-input`, `orrery-theme`, locale 키

**계산 엔진 `@orrery/core` (v0.4.2, AGPL-3.0-only)**
- `ephemeris/`: Swiss Ephemeris **Moshier 모드를 순수 TypeScript 로 포팅** (`swemplan.c` 기반, 원저자 Steve Moshier / Dieter Koch). WASM·외부 데이터 파일 없음 — 행성 계수 테이블을 소스로 인라인 (`planet-coefficients.ts` 169KB, `chiron-data.ts` 161KB, `moon-coefficients.ts` 23KB → 번들 ~1MB 의 원인)
- `pillars.ts` (31KB): 사주 엔진 완전 자체 구현 — 60갑자·십신·대운·신살. 절기는 하드코딩 분(minute) 오프셋 배열:
  ```ts
  const MONTH = [0, 21355, 42843, 64498, 86335, ...]
  ```
- `ziwei.ts`: 유일한 외부 계산 의존성 `lunar-javascript`(^1.7.7)로 음력 변환
- `timezone.ts`: 역사적 DST 를 `Intl.DateTimeFormat` + `shortOffset` 에 100% 위임 — 한국 1948–51 KDT, 1954–61 UTC+8:30/+9:30, 1987–88 KDT 커버. spring-forward 갭은 `RangeError('DST gap: ...')` throw, fall-back 중복은 이른 UTC 시각으로 결정론적 처리
- `cities.ts` (383줄): 도시 데이터셋 번들 + 한국어 초성 검색. 좌표→시간대는 `@photostructure/tz-lookup` 오프라인 조회 (지오코딩 API 없음)

## 핵심 주장

- 서버·API·분석도구 전무: "생년월일이 어디로도 전송되지 않는다"가 아키텍처로 보장됨
- 천문 계산은 정밀 데이터 파일 없이도 Moshier 모드 포팅으로 브라우저에서 충분히 가능 (대가는 ~1MB 번들)
- 사주 계산(절기·60갑자·대운)은 외부 라이브러리 없이 자체 구현 가능한 규모
- 라이선스는 **AGPL-3.0-only** — 네트워크로 서비스만 해도 소스 공개 의무 발생

## 인용한 곳 (Cited by)

- [[pages/analysis/anl-0001-sky-told-me-architecture]]
- [[pages/analysis/anl-0002-fortune-interpretation-site-feasibility]]
- [[pages/decisions/dec-0001-saju-engine-lunar-javascript]]
