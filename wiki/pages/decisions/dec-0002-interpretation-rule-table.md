---
id: DEC-0002
type: decision
title: "운세 풀이는 일간 10유형 규칙 테이블로 시작 — LLM 해석은 추후 opt-in"
status: accepted
domain: saju-engine
owner: umingming
created: 2026-08-23
updated: 2026-08-23
y_statement: "운세 풀이 콘텐츠가 필요한 상황에서, 비용·지연 없이 프로토타입 감성을 재현하기 위해, LLM 호출 대신 일간 10유형 사전 작성 콘텐츠 매핑을 택했다. 개인화 깊이의 한계는 수용한다."
sources: ["[[sources/frameworks/lunar-javascript]]"]
supersedes: []
superseded_by: []
impl_pr: "apps/web 초기 구현 (src/lib/content/)"
---

## 맥락

[[pages/analysis/anl-0002-fortune-interpretation-site-feasibility]]는 하이브리드(규칙 기반 무료 + LLM 심층 opt-in)를 권장했다. MVP 범위에서 결정이 필요했다: 컨셉 사이트(prototype-eight-ebon)의 결과 화면은 유형별 고정 콘텐츠(성격·장단점·연애·예언)로 충분히 재현된다.

## 결정

우리는 MVP 풀이를 규칙 테이블로 만든다: 일간(십간) 10유형 × {유형명·태그라인·키워드·성격·장점·단점·연애·예언} 사전 작성 한국어 콘텐츠(`day-masters.ts`), 궁합은 일간 오행 상생·비화·상극 × 음양 6유형(`compatibility-types.ts`) + 일지 육합/충 가감. LLM 심층 해석은 ANL-0002의 하이브리드 구도대로 **추후 opt-in 기능**으로 남긴다.

## 결과

- (+) 무료·즉시 응답·오프라인 계산 — API 키·서버 비용·프라이버시 부담 없음
- (+) 콘텐츠가 코드에 있어 톤앤매너를 직접 통제
- (−) 같은 일간이면 같은 풀이 — 개인화 깊이 한계(월지·오행 분포 반영은 후속 과제)
- (−) 콘텐츠 품질이 곧 서비스 품질 — 작가적 유지보수 필요

## 링크

- 근거 분석: [[pages/analysis/anl-0002-fortune-interpretation-site-feasibility]]
- 구현: `apps/web/src/lib/content/` (day-masters.ts · compatibility-types.ts)
