# saju 지식 위키 — 카탈로그

<!-- 이 파일은 scripts/build-index.mjs 가 자동 생성합니다. 직접 편집하지 마세요. -->

## Decisions

- [[pages/decisions/dec-0001-saju-engine-lunar-javascript]] — 사주 계산이 필요한 상황에서, AGPL 전염과 자체 구현 비용을 피하기 위해, @orrery/core·자체 구현 대신 lunar-javascript(MIT)+한국 시간대 보정 레이어를 택했다. 절기 경계 ±30분 오차 가능성은 수용한다.
- [[pages/decisions/dec-0002-interpretation-rule-table]] — 운세 풀이 콘텐츠가 필요한 상황에서, 비용·지연 없이 프로토타입 감성을 재현하기 위해, LLM 호출 대신 일간 10유형 사전 작성 콘텐츠 매핑을 택했다. 개인화 깊이의 한계는 수용한다.
- [[pages/decisions/dec-0003-friend-graph-backend-supabase]] — 공유 링크로 친구 궁합이 서버에 쌓여야 하는 상황에서, 서버 운영 없이 저장소를 확보하기 위해, 자체 API 서버 대신 Supabase(Postgres)+Next.js server action 조합을 택했다. 생년월일이 서버에 저장되는 프라이버시 트레이드오프는 수용한다.

## Analysis

- [[pages/analysis/anl-0001-sky-told-me-architecture]] — sky.told.me 가 어떻게 만들어졌고 API 를 어디서 끌어오는지 조사했다. 결론: **API 가 없다.** GitHub Pages 정적…
- [[pages/analysis/anl-0002-fortune-interpretation-site-feasibility]] — sky.told.me 류의 계산 결과 위에 성향·운세를 종합 해석해 주는 사이트가 가능한지 검토했다. 결론: **가능하다.** 계산 레이어는…

## Concepts

- [[pages/glossary]] — 동의어·비슷한 말을 **하나의 정답**으로 고정하는 페이지. 결정·분석 페이지는 용어 첫 등장 시 여기로 링크한다. 용어가 흔들리면 문서·코드…

## Guides

- [[pages/decisions/open-decisions]] — 아직 안 정한(또는 곧 정할) **결정** 목록. 정해지면 `templates/decision.md`로 `DEC-000X` 승격 후 이 표에서…
- [[pages/guides/agents]] — 이 위키는 `saju`의 **WHY·HOW 레이어**다 — 결정·근거·분석. 구현 코드(API·사용법)는 여기 없다 — **레포 코드/PR**…
- [[pages/guides/how-we-decide]] — **미래의 나(또는 에이전트)가 "왜 이렇게 했지?"를 물을 만한 갈림길**이면 남긴다. 갈림길이 아니었으면 결정이 아니다 — 결정까지는 아닌…

> 마지막 갱신: 2026-08-23 | 총 페이지: 9
