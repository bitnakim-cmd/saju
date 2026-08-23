# 결정 인덱스 (status별)

<!-- 이 파일은 scripts/build-index.mjs 가 자동 생성합니다. 직접 편집하지 마세요. -->

## Accepted (현행)

- **DEC-0001** [[pages/decisions/dec-0001-saju-engine-lunar-javascript]] — 사주 계산이 필요한 상황에서, AGPL 전염과 자체 구현 비용을 피하기 위해, @orrery/core·자체 구현 대신 lunar-javascript(MIT)+한국 시간대 보정 레이어를 택했다. 절기 경계 ±30분 오차 가능성은 수용한다.
- **DEC-0002** [[pages/decisions/dec-0002-interpretation-rule-table]] — 운세 풀이 콘텐츠가 필요한 상황에서, 비용·지연 없이 프로토타입 감성을 재현하기 위해, LLM 호출 대신 일간 10유형 사전 작성 콘텐츠 매핑을 택했다. 개인화 깊이의 한계는 수용한다.
- **DEC-0003** [[pages/decisions/dec-0003-friend-graph-backend-supabase]] — 공유 링크로 친구 궁합이 서버에 쌓여야 하는 상황에서, 서버 운영 없이 저장소를 확보하기 위해, 자체 API 서버 대신 Supabase(Postgres)+Next.js server action 조합을 택했다. 생년월일이 서버에 저장되는 프라이버시 트레이드오프는 수용한다.

> 총 결정: 3
