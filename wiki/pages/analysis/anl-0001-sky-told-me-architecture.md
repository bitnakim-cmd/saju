---
id: ANL-0001
type: analysis
subtype: teardown
title: "sky.told.me 아키텍처 teardown — API 없는 순수 클라이언트 사주·점성술 SPA"
status: active
domain: saju-engine
owner: umingming
created: 2026-08-23
updated: 2026-08-23
last_verified: 2026-08-23
review_interval: 180d
subjects: [sky.told.me (rath/orrery)]
sources: ["[[sources/frameworks/sky-told-me-orrery]]"]
informed_decisions: ["[[pages/decisions/dec-0001-saju-engine-lunar-javascript]]"]
---

## 요약

sky.told.me 가 어떻게 만들어졌고 API 를 어디서 끌어오는지 조사했다. 결론: **API 가 없다.** GitHub Pages 정적 SPA 이며, 천문 계산(Swiss Ephemeris Moshier 모드 TS 포팅)·사주(자체 구현)·자미두수(lunar-javascript)·시간대(Intl API) 전부를 브라우저 안에서 해결한다. 소스는 AGPL 로 공개되어 있다(rath/orrery). 상세 증거는 [[sources/frameworks/sky-told-me-orrery]] 참고.

## 포지셔닝

사주 + 자미두수 + 서양 natal chart 를 한 화면에 보여주는 무료 개인 프로젝트. 계정·서버·분석도구가 없어 "생년월일이 어디에도 전송되지 않는다"를 기능이 아니라 **아키텍처로** 보장하는 것이 차별점.

## 아키텍처 노트

- **호스팅:** GitHub Pages(+Fastly). Vite 7 + React 19 + TS + Tailwind v4, bun 모노레포. CI 는 push→build→Pages 배포뿐.
- **계산 3계층, 전부 클라이언트:**
  1. 천문 — Swiss Ephemeris Moshier 모드를 순수 TS 로 포팅, 계수 테이블 인라인(번들 ~1MB 의 대부분)
  2. 사주 — `pillars.ts` 자체 구현(60갑자·십신·대운·신살), 절기는 하드코딩 분 오프셋 배열
  3. 자미두수 — 음력 변환만 `lunar-javascript` 사용
- **시간대/DST:** `Intl.DateTimeFormat`(`shortOffset`) 위임으로 한국 근현대 시간대 변경(1948–51·1987–88 KDT, 1954–61 +8:30) 처리. DST 갭은 조용히 보정하지 않고 throw.
- **위치 입력:** 도시 데이터셋 번들 + 초성 검색, 좌표→IANA 시간대는 오프라인 tz-lookup. 지오코딩 API 없음.
- **상태:** localStorage 3개 키. 네트워크는 폰트 CSS 2건이 전부.

## 강점 / 약점

- 강점: 프라이버시가 구조적으로 보장됨 · 운영비 0원 · 오프라인 동작 · 배포가 정적 파일 복사만큼 단순
- 약점: 번들 ~1MB(계수 테이블 인라인 비용) · Moshier 모드는 정밀 에페메리스 대비 정확도 소폭 낮음 · 해석(interpretation)이 얕음 — 계산 결과 표시에 가깝다

## 갭 (의도적 선택 vs 미충족 니즈)

- 서버 없음·해석 없음은 **의도적 선택**(프라이버시·무료 운영)
- 세 체계(사주·자미두수·natal)를 **교차 해석**해 주는 층은 미충족 니즈 → [[pages/analysis/anl-0002-fortune-interpretation-site-feasibility]]에서 별도 분석

## 우리가 빌려올 것

- 계산 레이어를 클라이언트에 두는 구도(서버 비용 0, 프라이버시)
- 절기·시간대 처리 접근: 하드코딩 절기 테이블 + `Intl` 위임 DST — 단, `@orrery/core` 코드를 직접 가져오면 **AGPL 전염**이므로 "접근 방식 참고"와 "코드 재사용"을 구분할 것
- DST 갭에서 throw 하는 실패-명시적 설계

## 이끈 결정

→ [[pages/decisions/dec-0001-saju-engine-lunar-javascript]] (lunar-javascript 채택, AGPL 기각 — 2026-08-23 확정)
