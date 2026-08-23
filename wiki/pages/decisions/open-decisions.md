---
type: guide
title: "결정 백로그 (open decisions)"
status: active
owner: umingming
created: 2026-08-23
updated: 2026-08-23
---

# 결정 백로그

아직 안 정한(또는 곧 정할) **결정** 목록. 정해지면 `templates/decision.md`로 `DEC-000X` 승격 후 이 표에서 제거한다.
(항목은 아직 결정이 아니므로 DEC 번호를 부여하지 않는다.)

분석(`analysis`)의 `informed_decisions`는 아직 결정 전이면 이 백로그 `[[pages/decisions/open-decisions]]`를 가리켜도 된다.

| 주제 | 질문 | domain | 근거 분석 |
|---|---|---|---|
| 계산 엔진 | 사주 계산을 자체 구현할 것인가, AGPL(`@orrery/core`) 를 수용할 것인가? | saju-engine | [[pages/analysis/anl-0001-sky-told-me-architecture]] |
| 해석 레이어 | 종합 해석(교차 해석) 기능을 착수할 것인가? 한다면 하이브리드 구도인가? | saju-engine | [[pages/analysis/anl-0002-fortune-interpretation-site-feasibility]] |

<!--
형식 예시 (연구가 시작되면 채운다):
| 주제A | 질문? | saju-engine | |
-->
