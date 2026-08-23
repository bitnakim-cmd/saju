# 작업 로그

## 2026-08-23

- DEC: MVP 착수 결정 3건 확정 + 백로그 2건 승격
  - [[pages/decisions/dec-0001-saju-engine-lunar-javascript]] — 계산 엔진 lunar-javascript(MIT) 채택, AGPL 기각
  - [[pages/decisions/dec-0002-interpretation-rule-table]] — 풀이는 일간 10유형 규칙 테이블, LLM은 추후 opt-in
  - [[pages/decisions/dec-0003-friend-graph-backend-supabase]] — 관계도 저장소 Supabase, server action+service role 전용
  - SOURCE: [[sources/frameworks/lunar-javascript]], [[sources/frameworks/supabase-baas]] 캡처
  - 구현: `apps/web` Next.js 앱 초기 구현 (입력→결과→초대→관계도 플로우, 만세력 대조 테스트 13건)


- SETUP: saju 지식 위키 스캐폴드 생성 (project-decision-wiki 스킬)
  - 목적: saju(사주 기반 풀스택 웹 서비스)의 '왜/근거/분석' 레이어. 결정은 ID(DEC-####)로 인용하라.
  - 스키마: `CLAUDE.md` (2-레이어, 결정 불변 규칙, domain enum 프로젝트 맞춤)
  - 양식: decision·analysis·principle·concept·guide·note·reference 7종
  - 가이드: [[pages/guides/how-we-decide]], [[pages/guides/agents]]
  - 스텁: [[pages/glossary]], [[pages/decisions/open-decisions]](백로그), log.md
  - 루트 포인터: `../CLAUDE.md`
  - 스크립트: scripts/build-index.mjs · new.mjs · wiki-lint.mjs (index·decisions-index·llms.txt 생성 + lint 게이트, `npm run wiki:check`)
  - TODO(나중): 첫 why-chain(분석·결정) 착수, 용어집 채우기
- ADD: sky.told.me 조사 결과를 첫 why-chain 으로 기록
  - 소스 캡처: [[sources/frameworks/sky-told-me-orrery]] — API 없음 증거, `@orrery/core`(AGPL) 구조
  - ANL-0001 [[pages/analysis/anl-0001-sky-told-me-architecture]] — 순수 클라이언트 계산 SPA teardown
  - ANL-0002 [[pages/analysis/anl-0002-fortune-interpretation-site-feasibility]] — 해석 사이트 타당성(하이브리드 권장, AGPL·프라이버시 제약). 착수 여부는 미결 → 백로그 2건 등록
