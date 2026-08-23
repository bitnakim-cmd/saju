# 작업 로그

## 2026-08-23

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
