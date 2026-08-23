---
id: DEC-0003
type: decision
title: "친구 관계도 저장소로 Supabase 채택 — server action + service role 전용 접근"
status: accepted
domain: backend-api
owner: umingming
created: 2026-08-23
updated: 2026-08-23
y_statement: "공유 링크로 친구 궁합이 서버에 쌓여야 하는 상황에서, 서버 운영 없이 저장소를 확보하기 위해, 자체 API 서버 대신 Supabase(Postgres)+Next.js server action 조합을 택했다. 생년월일이 서버에 저장되는 프라이버시 트레이드오프는 수용한다."
sources: ["[[sources/frameworks/supabase-baas]]"]
supersedes: []
superseded_by: []
impl_pr: "apps/web 초기 구현 (supabase/schema.sql · src/lib/store.ts)"
---

## 맥락

핵심 기능이 "내 결과를 공유 → 친구가 입력 → 관계도가 쌓임"이라 서버 저장소가 필수다. sky.told.me 식 서버리스(로컬 저장)로는 불가능한 기능. 별도 API 서버를 운영할 인력·비용은 없다.

## 결정

우리는 Supabase(Postgres)를 쓴다. `profiles`·`relations` 두 테이블, RLS 를 켜되 정책을 만들지 않아 anon 접근을 전면 차단하고, 접근은 Next.js server action 에서 service role 키로만 한다. 인증은 두지 않는다 — 결과 페이지는 UUID 를 아는 사람만 열람(공유가 목적이므로 의도된 공개 수준). 외부 입력 id 는 PostgREST 필터 주입 방지를 위해 UUID 형식 검증을 통과해야 한다. 로컬 개발은 환경변수 없으면 인메모리 스토어로 대체된다(`store.ts`).

## 결과

- (+) 서버 운영 0, 무료 티어로 시작, Vercel 배포와 궁합
- (+) 스토어 인터페이스 분리로 추후 이전(자체 DB 등) 여지 유지
- (−) 생년월일·시각이 서버에 저장된다 — "서버 없음" 프라이버시 속성 포기(관계도 기능의 대가)
- (−) UUID 만 알면 결과 열람 가능 — 민감도 낮은 엔터테인먼트 데이터라 수용, 문제 되면 소유 토큰 도입

## 링크

- 근거: [[sources/frameworks/supabase-baas]]
- 구현: `apps/web/supabase/schema.sql`, `apps/web/src/lib/store.ts`, `apps/web/src/app/actions.ts`
