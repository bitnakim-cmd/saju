---
id: DEC-0001
type: decision
title: "사주 계산 엔진으로 lunar-javascript(MIT) 채택 — AGPL(@orrery/core) 기각"
status: accepted
domain: saju-engine
owner: umingming
created: 2026-08-23
updated: 2026-08-23
y_statement: "사주 계산이 필요한 상황에서, AGPL 전염과 자체 구현 비용을 피하기 위해, @orrery/core·자체 구현 대신 lunar-javascript(MIT)+한국 시간대 보정 레이어를 택했다. 절기 경계 ±30분 오차 가능성은 수용한다."
sources: ["[[sources/frameworks/lunar-javascript]]", "[[sources/frameworks/sky-told-me-orrery]]"]
supersedes: []
superseded_by: []
impl_pr: "apps/web 초기 구현 (src/lib/saju/)"
---

## 맥락

생년월일시 → 사주팔자 계산이 서비스의 토대다. [[pages/analysis/anl-0001-sky-told-me-architecture]]에서 확인했듯 가장 완성도 높은 기성 엔진 `@orrery/core`는 AGPL-3.0-only 라 네트워크 서비스만 해도 앱 전체(운세 풀이 콘텐츠·추후 LLM 프롬프트 포함) 소스 공개 의무가 생긴다. 자체 구현은 절기 테이블 검증 등 작업량이 가장 크다.

## 결정

우리는 사주 계산에 `lunar-javascript`(MIT)를 쓴다. 단, 한국 특화 보정(1912/1954/1961 표준시 변천, 1948–51·1955–60·1987–88 서머타임, 진태양시 −30분)은 라이브러리 호출 전에 자체 레이어(`korean-time.ts`)로 처리한다. `@orrery/core`는 코드 재사용 없이 **접근 방식만** 참고한다.

## 결과

- (+) AGPL 의무가 사라져 소스 공개/비공개·상업화를 나중에 자유롭게 정할 수 있다
- (+) 팔자·절기·대운 계산이 검증된 채로 즉시 확보, 자체 구현 대비 작업량 최소
- (−) 절기 시각이 CST(UTC+8) 기준이라 절기 경계 ±30분 이내 출생은 국내 만세력과 월주가 다를 수 있다 — 엔터테인먼트 서비스 수준에서 수용
- (−) 중국권 라이브러리 의존 — 야자시 등 유파별 규칙은 라이브러리 기본값(만세력 대조 테스트로 동작 고정)

## 검토한 선택지

1. **lunar-javascript(MIT) + 자체 보정 레이어 (채택)** — 라이선스 자유 + 검증된 계산
2. @orrery/core(AGPL) 수용 — 완성도 최상이나 서비스 전체 소스 공개 의무 + 콘텐츠 자산 보호 불가
3. 완전 자체 구현 — 의존성 0이나 절기·역법 검증 작업이 MVP 범위를 초과

## 검증 방법

`apps/web/src/lib/saju/__tests__/saju.test.ts` — 만세력 대조 4건(입춘·소한 경계, 서머타임, 자시 포함)과 시간대 보정 단위 테스트가 게이트.

## 링크

- 근거 분석: [[pages/analysis/anl-0001-sky-told-me-architecture]], [[pages/analysis/anl-0002-fortune-interpretation-site-feasibility]]
- 구현: `apps/web/src/lib/saju/` (korean-time.ts · calculate.ts · compatibility.ts)
