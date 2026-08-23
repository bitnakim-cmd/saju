---
title: "Supabase — Postgres BaaS (free tier·RLS·service role)"
type: source
category: frameworks
url: "https://supabase.com/docs"
author: "Supabase"
created: 2026-08-23
tags: [postgres, baas, rls, service-role]
domains: [backend-api, data-model]
status: active
---

## 왜 중요한가

친구 관계도(공유 링크로 쌓이는 서버 데이터)를 붙일 백엔드 선택의 근거. [[pages/decisions/dec-0003-friend-graph-backend-supabase]]가 인용.

## 발췌 / 스냅샷

- 관리형 Postgres + 자동 생성 REST API(PostgREST) + JS SDK(`@supabase/supabase-js`)
- free tier 로 소규모 프로토타입 운영 가능(프로젝트 단위 Postgres 제공, 유휴 시 일시정지)
- 키 2종: `anon`(클라이언트용, RLS 적용) / `service_role`(서버 전용, **RLS 우회**) — service role 키는 절대 클라이언트에 노출 금지
- RLS(Row Level Security)를 켜고 정책을 만들지 않으면 anon 접근이 전면 차단된다 — 서버 전용 접근 패턴의 기반

## 핵심 주장

- 스키마 SQL 한 장 + 환경변수 2개로 서버 저장소가 즉시 생긴다 (별도 서버 운영 불필요)
- Vercel 배포(Next.js server actions)와 궁합이 좋다
- PostgREST 필터 문자열에 외부 입력을 넣을 땐 주입 방지 검증이 필요하다 (`.or()` 등)

## 인용한 곳 (Cited by)

- [[pages/decisions/dec-0003-friend-graph-backend-supabase]]
