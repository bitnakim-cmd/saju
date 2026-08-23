# saju

사주(명리) 기반 풀스택 웹 서비스를 팀으로 만들면서 내린 결정과 그 근거를 기록한다. 사주 계산 규칙을 어디까지 어떻게 구현할지, FE·BE·데이터 모델을 어떤 기준으로 잘랐는지 같은 '왜'가 여기 남고, 구현(WHAT)은 레포 코드/PR에 있다.

## 위키

이 프로젝트의 결정·근거·분석('왜/어떻게')은 `wiki/`에 기록한다. `wiki/` 하위에서 작업할 땐 `wiki/CLAUDE.md` 스키마를 먼저 읽고 따른다.

## 위키 MCP 서버 (`saju-wiki`)

이 레포는 위키를 MCP 서버로 노출한다 (`.mcp.json` → `wiki/mcp/server.mjs`, 의존성 없음).
**이 레포에서 일할 땐 파일을 직접 뒤지지 말고 이 도구를 쓴다.**

| 도구 | 언제 |
|------|------|
| `wiki_search` | **무언가 정하거나 구현하기 전에 항상 먼저.** 이미 정해진 결정이 있는지 확인 |
| `wiki_list` | 타입·status·domain 으로 전체 지형 훑기 |
| `wiki_get_page` | 경로·ID(`DEC-0001`)·슬러그로 전문 읽기 |
| `wiki_new_page` | 새 페이지 생성 — **손으로 파일 만들지 말 것** (ID·created·owner 자동 stamp) |
| `wiki_build_index` | 페이지 추가·수정 후 `index.md`·`decisions-index.md`·`llms.txt` 재생성 |
| `wiki_lint` | 커밋 전 게이트 |

리소스: `wiki://schema`(=wiki/CLAUDE.md) · `wiki://llms.txt` · `wiki://decisions-index` ·
`wiki://index` · `wiki://glossary` · `wiki://agents` · `wiki://how-we-decide` · `wiki://open-decisions`.

### 작업 루프

1. **읽기** — `wiki_search` 로 기존 결정·분석 확인. 답할 땐 결정을 `DEC-####` 로 인용한다.
2. **정하기** — 갈림길이었으면 `wiki_new_page decision`. 조사였으면 `analysis`, 작은 배움이면 `note`.
3. **마감** — `wiki_build_index` → `wiki_lint` (에러 0). 그 다음 커밋.

`accepted` 결정 본문은 불변이다 — 내용이 바뀌면 수정이 아니라 **대체(supersede)**. 자세한 규칙은 `wiki://schema`.
