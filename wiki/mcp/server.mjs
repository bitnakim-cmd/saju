#!/usr/bin/env node
// saju 지식 위키 MCP 서버.
//
// 이 위키를 "파일 더미"가 아니라 도구로 노출한다 — 검색·조회는 tool 로,
// 스키마/카탈로그(llms.txt·decisions-index)는 resource 로 준다.
// 쓰기(new_page)·검증(lint)·재생성(build_index)은 기존 scripts/ 를 그대로 감싼다.
// 규칙은 한 곳(wiki/CLAUDE.md, scripts/)에만 있고 여기선 중복하지 않는다.
//
// 의존성 없음: MCP stdio 전송(줄 단위 JSON-RPC 2.0)을 직접 구현한다.
// stdout 은 프로토콜 전용 — 로그는 반드시 stderr 로.
//
// 실행: node wiki/mcp/server.mjs   (레포 루트 .mcp.json 에 등록됨)

import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { createInterface } from "node:readline";

import { parseFrontmatter } from "../scripts/build-index.mjs";

const WIKI_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPTS = join(WIKI_ROOT, "scripts");

const SERVER_INFO = { name: "saju-wiki", version: "1.0.0" };
const FALLBACK_PROTOCOL = "2025-06-18";

const log = (...a) => console.error("[saju-wiki]", ...a);

// ── 위키 읽기 ──────────────────────────────────────────────────────────────

// pages/ 와 sources/ 의 .md 를 전부 모은다 (템플릿·생성물은 제외).
async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const out = [];
  for (const e of entries) {
    const full = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else if (e.isFile() && e.name.endsWith(".md")) out.push(full);
  }
  return out;
}

async function loadDocs() {
  const files = [...(await walk(join(WIKI_ROOT, "pages"))), ...(await walk(join(WIKI_ROOT, "sources")))];
  const docs = [];
  for (const abs of files) {
    const content = await readFile(abs, "utf8");
    const { data, body } = parseFrontmatter(content);
    const rel = relative(WIKI_ROOT, abs).split(sep).join("/");
    docs.push({
      rel,
      abs,
      body,
      content,
      id: data.id || "",
      type: data.type || (rel.startsWith("sources/") ? "source" : ""),
      title: data.title || rel,
      status: data.status || "",
      domain: data.domain || "",
      owner: data.owner || "",
      updated: data.updated || data.created || "",
      y: data.y_statement || data.description || "",
    });
  }
  return docs;
}

function summarize(d) {
  const bits = [d.id, d.type, d.status && `status=${d.status}`, d.domain && `domain=${d.domain}`]
    .filter(Boolean)
    .join(" · ");
  return `- ${d.rel}${bits ? `  [${bits}]` : ""}\n  ${d.title}${d.y ? `\n  ↳ ${d.y}` : ""}`;
}

// 제목/ID 히트를 본문 히트보다 위로 올리고, 매치 줄을 스니펫으로 붙인다.
function score(doc, terms) {
  const hay = { title: doc.title.toLowerCase(), id: doc.id.toLowerCase(), body: doc.body.toLowerCase() };
  let s = 0;
  for (const t of terms) {
    if (hay.id.includes(t)) s += 20;
    if (hay.title.includes(t)) s += 10;
    if (doc.y.toLowerCase().includes(t)) s += 5;
    const n = hay.body.split(t).length - 1;
    if (n > 0) s += Math.min(n, 5);
  }
  return s;
}

function snippet(doc, terms, max = 3) {
  const lines = doc.body.split("\n");
  const hits = [];
  for (let i = 0; i < lines.length && hits.length < max; i++) {
    const low = lines[i].toLowerCase();
    if (terms.some((t) => low.includes(t)) && lines[i].trim()) {
      hits.push(`    ${lines[i].trim().slice(0, 160)}`);
    }
  }
  return hits.join("\n");
}

// ── scripts/ 감싸기 ────────────────────────────────────────────────────────

function runScript(script, args = []) {
  return new Promise((res) => {
    execFile(
      process.execPath,
      [join(SCRIPTS, script), ...args],
      { cwd: WIKI_ROOT, maxBuffer: 8 * 1024 * 1024 },
      (err, stdout, stderr) => {
        res({ code: err?.code ?? 0, stdout: stdout || "", stderr: stderr || "" });
      },
    );
  });
}

function scriptResult({ code, stdout, stderr }) {
  const text = [stdout.trim(), stderr.trim()].filter(Boolean).join("\n\n") || `(출력 없음, exit=${code})`;
  return { text, isError: code !== 0 };
}

// ── 도구 ───────────────────────────────────────────────────────────────────

const TOOLS = [
  {
    name: "wiki_search",
    description:
      "saju 지식 위키(결정·분석·원칙·개념·노트·sources)를 전문 검색한다. 이 레포에서 뭔가 정하거나 구현하기 전에 '이미 정해진 게 있는지' 먼저 여기서 확인하라. 결정은 DEC-#### ID 로 인용한다.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "검색어 (공백으로 나눈 여러 단어는 AND 아닌 가중치 합산)" },
        type: {
          type: "string",
          enum: ["decision", "analysis", "principle", "concept", "guide", "note", "source"],
          description: "특정 타입으로 좁힐 때",
        },
        limit: { type: "number", description: "최대 결과 수 (기본 8)" },
      },
      required: ["query"],
    },
  },
  {
    name: "wiki_list",
    description:
      "위키 페이지 목록을 타입/상태/도메인으로 필터해 나열한다. 검색어가 없을 때 전체 지형을 파악하는 용도.",
    inputSchema: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: ["decision", "analysis", "principle", "concept", "guide", "note", "source"],
        },
        status: { type: "string", description: "결정: proposed|accepted|superseded|deprecated|rejected / 지식: draft|active|stale|archived" },
        domain: { type: "string", description: "saju-engine|frontend-arch|backend-api|data-model|tooling-dx|meta" },
      },
    },
  },
  {
    name: "wiki_get_page",
    description:
      "위키 페이지 전문을 읽는다. 상대 경로(pages/analysis/anl-0001-....md) 또는 ID(DEC-0001, ANL-0002) 또는 슬러그 일부로 지정.",
    inputSchema: {
      type: "object",
      properties: { ref: { type: "string", description: "경로 · ID · 슬러그" } },
      required: ["ref"],
    },
  },
  {
    name: "wiki_new_page",
    description:
      "scripts/new.mjs 로 새 페이지를 만든다 — ID(DEC/ANL)·created·owner 가 자동 stamp 된다. 절대 손으로 파일을 만들지 말고 이 도구를 쓸 것. 생성 후 본문을 채우고 wiki_build_index → wiki_lint 순으로 마감한다.",
    inputSchema: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: ["decision", "analysis", "principle", "concept", "guide", "note", "source"],
        },
        slug: { type: "string", description: "kebab-case 영문. source 는 <category>/<slug> (예: frameworks/foo)" },
        title: { type: "string", description: "한국어 제목 (결정은 문제→해결 어투)" },
      },
      required: ["type", "slug"],
    },
  },
  {
    name: "wiki_lint",
    description:
      "scripts/wiki-lint.mjs --report 실행. 깨진 wikilink·ID·enum·고아 결정·accepted 결정 동결 위반·index drift 를 검사한다. 커밋 전 통과가 게이트.",
    inputSchema: {
      type: "object",
      properties: {
        allow_edit: {
          type: "array",
          items: { type: "string" },
          description: "동결 검사를 건너뛸 결정 슬러그들 (오타·회고 수정 승인 시에만)",
        },
      },
    },
  },
  {
    name: "wiki_build_index",
    description:
      "scripts/build-index.mjs 실행 — index.md·decisions-index.md·llms.txt 재생성. 페이지를 추가/수정한 뒤 반드시 돌린다 (이 파일들 수기 편집 금지).",
    inputSchema: { type: "object", properties: {} },
  },
];

async function callTool(name, args = {}) {
  switch (name) {
    case "wiki_search": {
      const terms = String(args.query || "")
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
      if (!terms.length) return { text: "query 가 비었습니다.", isError: true };
      const limit = Number(args.limit) > 0 ? Number(args.limit) : 8;
      let docs = await loadDocs();
      if (args.type) docs = docs.filter((d) => d.type === args.type);
      const ranked = docs
        .map((d) => ({ d, s: score(d, terms) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, limit);
      if (!ranked.length) {
        return { text: `"${args.query}" 에 해당하는 위키 페이지 없음. wiki_list 로 전체를 훑거나 새 페이지 후보인지 판단하라.` };
      }
      const body = ranked
        .map(({ d }) => {
          const sn = snippet(d, terms);
          return summarize(d) + (sn ? `\n${sn}` : "");
        })
        .join("\n\n");
      return { text: `${ranked.length}건 (전체 ${docs.length}문서 중)\n\n${body}` };
    }

    case "wiki_list": {
      let docs = await loadDocs();
      for (const k of ["type", "status", "domain"]) {
        if (args[k]) docs = docs.filter((d) => d[k] === args[k]);
      }
      if (!docs.length) return { text: "조건에 맞는 페이지 없음." };
      docs.sort((a, b) => (a.type + a.rel).localeCompare(b.type + b.rel));
      return { text: `${docs.length}건\n\n${docs.map(summarize).join("\n\n")}` };
    }

    case "wiki_get_page": {
      const ref = String(args.ref || "").trim();
      if (!ref) return { text: "ref 가 비었습니다.", isError: true };

      // 1) 경로로 직접
      const direct = resolve(WIKI_ROOT, ref);
      if (direct === WIKI_ROOT || direct.startsWith(WIKI_ROOT + sep)) {
        try {
          if ((await stat(direct)).isFile()) {
            return { text: await readFile(direct, "utf8") };
          }
        } catch {}
      }
      // 2) ID · 슬러그로
      const docs = await loadDocs();
      const low = ref.toLowerCase();
      const hit =
        docs.find((d) => d.id.toLowerCase() === low) ||
        docs.find((d) => d.rel.toLowerCase().endsWith(`/${low}.md`)) ||
        docs.find((d) => d.rel.toLowerCase().includes(low));
      if (!hit) return { text: `찾을 수 없음: ${ref} — wiki_search 로 먼저 찾으세요.`, isError: true };
      return { text: `<!-- ${hit.rel} -->\n${hit.content}` };
    }

    case "wiki_new_page": {
      const { type, slug, title } = args;
      if (!type || !slug) return { text: "type 과 slug 는 필수입니다.", isError: true };
      const a = [type, slug];
      if (title) a.push(title);
      return scriptResult(await runScript("new.mjs", a));
    }

    case "wiki_lint": {
      const a = ["--report"];
      for (const s of args.allow_edit || []) a.push(`--allow-edit=${s}`);
      return scriptResult(await runScript("wiki-lint.mjs", a));
    }

    case "wiki_build_index":
      return scriptResult(await runScript("build-index.mjs"));

    default:
      return { text: `알 수 없는 도구: ${name}`, isError: true };
  }
}

// ── 리소스 ─────────────────────────────────────────────────────────────────
// 위키의 "읽고 시작하는 것들". 스키마와 카탈로그를 tool 호출 없이 붙일 수 있게.

const RESOURCES = [
  { uri: "wiki://schema", file: "CLAUDE.md", name: "위키 스키마 (wiki/CLAUDE.md)", description: "페이지 타입·frontmatter 규격·결정 불변 규칙. 위키에 쓰기 전 반드시 읽는다." },
  { uri: "wiki://llms.txt", file: "llms.txt", name: "에이전트 진입점 (llms.txt)", description: "위키 전체 카탈로그 요약 — 여기서 시작." },
  { uri: "wiki://decisions-index", file: "decisions-index.md", name: "결정 인덱스 (status별)", description: "현행(accepted) vs 역사(superseded/deprecated/rejected)." },
  { uri: "wiki://index", file: "index.md", name: "전체 카탈로그 (type별)", description: "모든 페이지를 타입별로." },
  { uri: "wiki://glossary", file: "pages/glossary.md", name: "용어집 (통제 어휘)", description: "용어를 하나의 정답으로 고정. 새 용어를 쓰기 전 확인." },
  { uri: "wiki://agents", file: "pages/guides/agents.md", name: "에이전트 가이드", description: "이 위키를 AI 가 읽는 법 — 권위 순서·인용법·경계." },
  { uri: "wiki://how-we-decide", file: "pages/guides/how-we-decide.md", name: "결정하는 법", description: "무엇이 결정 문서가 될 가치가 있는가." },
  { uri: "wiki://open-decisions", file: "pages/decisions/open-decisions.md", name: "결정 백로그", description: "아직 안 정한 결정들 — 새 작업이 여기 걸려 있는지 확인." },
];

async function readResource(uri) {
  const r = RESOURCES.find((x) => x.uri === uri);
  if (!r) throw new Error(`알 수 없는 리소스: ${uri}`);
  const text = await readFile(join(WIKI_ROOT, r.file), "utf8");
  return { contents: [{ uri, mimeType: "text/markdown", text }] };
}

// ── JSON-RPC over stdio ────────────────────────────────────────────────────

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

async function handle(req) {
  const { id, method, params } = req;

  switch (method) {
    case "initialize":
      return {
        protocolVersion: params?.protocolVersion || FALLBACK_PROTOCOL,
        capabilities: { tools: {}, resources: {} },
        serverInfo: SERVER_INFO,
        instructions:
          "saju 레포의 결정·근거 위키. 구현을 정하거나 바꾸기 전에 wiki_search 로 기존 결정을 먼저 확인하고, 결정은 DEC-#### 로 인용하라. 새 페이지는 wiki_new_page 로만 만들고(ID 자동 부여), 쓴 뒤엔 wiki_build_index → wiki_lint 로 마감한다. accepted 결정 본문은 불변 — 바뀌면 수정이 아니라 대체(supersede)다.",
      };

    case "ping":
      return {};

    case "tools/list":
      return { tools: TOOLS };

    case "tools/call": {
      const { text, isError } = await callTool(params?.name, params?.arguments || {});
      return { content: [{ type: "text", text }], isError: !!isError };
    }

    case "resources/list":
      return {
        resources: RESOURCES.map(({ uri, name, description }) => ({
          uri,
          name,
          description,
          mimeType: "text/markdown",
        })),
      };

    case "resources/read":
      return await readResource(params?.uri);

    case "resources/templates/list":
      return { resourceTemplates: [] };

    case "prompts/list":
      return { prompts: [] };

    default:
      if (id === undefined) return null; // 모르는 notification 은 무시
      throw Object.assign(new Error(`Method not found: ${method}`), { code: -32601 });
  }
}

const rl = createInterface({ input: process.stdin });

// stdin 이 닫혀도 처리 중인 요청은 끝내고 나간다 (안 그러면 응답이 잘린다).
const inflight = new Set();
let closed = false;

function track(p) {
  inflight.add(p);
  p.finally(() => {
    inflight.delete(p);
    if (closed && inflight.size === 0) process.exit(0);
  });
}

rl.on("line", (line) => {
  track(onLine(line));
});

async function onLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return;

  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }

  try {
    const result = await handle(req);
    if (req.id !== undefined && result !== null) send({ jsonrpc: "2.0", id: req.id, result });
  } catch (err) {
    log("error:", err?.stack || err);
    if (req.id !== undefined) {
      send({
        jsonrpc: "2.0",
        id: req.id,
        error: { code: err?.code ?? -32603, message: String(err?.message || err) },
      });
    }
  }
}

rl.on("close", () => {
  closed = true;
  if (inflight.size === 0) process.exit(0);
});

log(`ready — ${WIKI_ROOT}`);
