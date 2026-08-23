---
id: ANL-0002
type: analysis
subtype: tradeoff
title: "종합 성향·운세 해석 사이트 타당성 — 계산은 끝난 문제, 관건은 해석 품질과 두 제약"
status: active
domain: saju-engine
owner: umingming
created: 2026-08-23
updated: 2026-08-23
last_verified: 2026-08-23
review_interval: 90d
subjects: [사주, 자미두수, natal chart 교차 해석]
sources: ["[[sources/frameworks/sky-told-me-orrery]]"]
informed_decisions: ["[[pages/decisions/dec-0001-saju-engine-lunar-javascript]]", "[[pages/decisions/dec-0002-interpretation-rule-table]]", "[[pages/decisions/dec-0003-friend-graph-backend-supabase]]"]
---

## 요약

sky.told.me 류의 계산 결과 위에 성향·운세를 종합 해석해 주는 사이트가 가능한지 검토했다. 결론: **가능하다.** 계산 레이어는 이미 오픈소스로 끝난 문제라 새로 만들 것은 해석 레이어뿐이다. 진짜 난이도는 계산이 아니라 해석 품질이며, 세 체계 교차 해석은 규칙 테이블로는 조합 폭발로 불가능하고 LLM 에 적합한 형태다. 설계를 실제로 좌우하는 건 AGPL 과 프라이버시라는 두 제약이다.

## 질문 / 가설

사주·자미두수·natal chart 계산 결과를 입력으로, 한 사람의 성향과 운세를 **교차 검증하며 종합 해석**하는 사이트를 만들 수 있는가?

## 검토한 선택지

1. **하이브리드 (권장):** 클라이언트 계산 + 규칙 기반 기본 해석은 무료·오프라인, LLM 심층 해석은 opt-in 으로 서버 프록시 경유
2. **풀 LLM:** 모든 해석을 LLM 호출 — 비용·지연이 기본 화면까지 침투, 프라이버시 이점 전부 상실
3. **규칙 테이블만:** 서버 불필요하나 세 체계 교차 해석이 조합 폭발(체계당 수십 요소 × 3체계 상호작용)로 사실상 불가능

## 결과

- **계산 레이어:** `@orrery/core`(AGPL)가 사주·자미두수·천문 계산을 이미 브라우저에서 해결함을 확인 — [[pages/analysis/anl-0001-sky-told-me-architecture]]. 새로 만들 것은 해석 레이어뿐.
- **해석 레이어:** 단일 체계 해석은 규칙 테이블로 가능. 차별점인 **교차 해석**(세 체계가 상충할 때 어떻게 종합하나)은 LLM-shaped 문제. Claude API 기준 스트리밍 필수, 요약 카드는 structured outputs, 시스템 프롬프트는 prompt caching.
- **비용 감:** 1회 심층 해석당 대략 Opus 5 ≈ 250원 / Sonnet 5 ≈ 150원 수준 (프롬프트 캐싱 가정).

## 트레이드오프 (설계를 좌우하는 두 제약)

1. **AGPL-3.0-only:** `@orrery/core`를 쓰면 네트워크 조항 때문에 서비스만 해도 전체 소스 공개 의무. 회피하려면 계산 엔진 자체 구현(사주 부분은 현실적 규모, 천문 부분은 큰 작업).
2. **프라이버시 역전:** LLM 을 붙이는 순간 "서버 없음 = 생년월일 미전송" 속성이 깨진다. 하이브리드로 가면 기본 기능은 그 속성을 유지하고 LLM 은 opt-in 으로 격리 가능.

## 추천

하이브리드(선택지 1)가 타당하다. → 착수 확정: 규칙 테이블부터 시작하기로 [[pages/decisions/dec-0002-interpretation-rule-table]], 엔진은 [[pages/decisions/dec-0001-saju-engine-lunar-javascript]], 저장소는 [[pages/decisions/dec-0003-friend-graph-backend-supabase]] 참고.

미해결 분석 각도: (a) 세 체계가 상충할 때 얼버무리지 않게 하는 프롬프트 구조, (b) 기존 국내 사주 서비스 대비 경쟁 지형, (c) AGPL 회피 실무 검토.
