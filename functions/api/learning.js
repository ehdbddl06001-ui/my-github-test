/* Cloudflare Pages Function — 학습 기록 동기화 (/api/learning)
 *
 * 왜: 오답 뒤 학습 흐름(docs/learn.js · 기기 저장 docs/learn-store.js)의 기록은 기기에 **덧붙이기만** 한다. 이 함수가 그 기록을
 * GitHub 저장소 `state/learning_sync/` 에 합쳐 두면, 핸드폰·PC 가 같은 복습 목록을 보고
 * 매일 도는 과별 PDF 학습서(.github/workflows/books.yml)가 그 기록으로 단원을 고른다.
 *
 * 병합 규칙: 사건 id(eid) 합집합. **서버는 어떤 기록도 고치거나 지우지 않는다**(기록 덮어쓰기 금지).
 * 설정은 functions/api/wrong.js 와 같다(GITHUB_TOKEN·GITHUB_REPO·GITHUB_BRANCH·SYNC_KEY — Cloudflare 대시보드에만).
 * 토큰은 이 서버 함수 안에서만 쓰이고 브라우저로 나가지 않는다.
 *
 * 저장 = 기간 조각(2026-12-11) — `state/learning_sync/events-<YYYY-MM-a|b|c>.json`(KST 날짜 1~10 · 11~20 · 21~말일, 날을 못 읽으면
 * `events-undated.json`). 열쇠 규칙(periodOf)은 docs/learn-store.js · pipelines/learning_log.py chunk_key 와 같다(test_learning_store.py).
 * 왜 10일인가: 예전 한 파일(events.json)은 요청마다 전체를 읽고 · 합치고 · base64 로 다시 써서 크기에 비례해 CPU 를 썼다
 * (무료 한도 요청당 CPU 약 10 ms · 하위 요청 50개). 하루 50문항 ≈ 사건 150건 ≈ 40 KB 면 10일 조각이 약 400 KB —
 * contents API 가 내용을 함께 주는 1 MB 안이고, 쓰기 한 번(읽기 · eid 훑기 · 끝에 덧붙이기 · base64)이 수 ms 다. 한 달 조각은
 * 1.2 MB 로 1 MB 를 넘고, 하루 조각은 2년이면 730개라 폴더 목록 · 새 기기 받기가 무거워진다. 2년 ≈ 73개.
 * 조각 파일은 「사건 하나 = 한 줄」 모양이라 새 사건을 **끝에 덧붙이기만** 한다(파일 전체를 parse · 다시 쓰지 않는다 — 줄 순서는
 * 시간순이 아닐 수 있고, 읽는 쪽이 정렬한다). 옛 `events.json`(이 PR 전의 한 파일)은 읽기만 하고 쓰지 않는다
 * — 병합 뒤 `python pipelines/learning_log.py migrate --apply` 가 조각으로 옮긴다. 그 전에는 옛 파일과 조각에 같은 eid 가 있을 수 있고
 * 읽는 쪽(앱 · learning_log.load_all)이 eid 로 합친다.
 * 커밋 글머리 `[CF-Pages-Skip]` = Cloudflare Pages 빌드 생략(state/** 만 바꾸는 커밋이라 배포물이 같다 — 학습 기록으로 다시 계산하는
 * docs/weights.js 는 weak-weights.yml 이 따로 커밋하므로 그 커밋이 배포한다. Actions 는 이 글머리와 무관하게 돈다).
 *
 * 프로토콜
 *   새(v2): POST { v:2, device, events:[아직 서버에 없는 사건], seen:{ <조각 열쇠>: <그 기기가 마지막에 합친 blob sha> } }
 *     → { v:2, stored:[받아 합친 조각 열쇠], rejected:<모양이 틀려 버린 수>, committed, more,
 *         chunks:{ <열쇠>: { sha, data:{ events:[…] } } } }   — seen 과 sha 가 다른 조각만(옛 파일은 열쇠 "legacy").
 *     방금 쓴 조각은 그 기기가 이전 판을 갖고 있었으면(seen = 쓰기 전 sha) 내용 없이 새 sha 만 준다.
 *     한 번에 조각 MAX_PERIODS 개까지 합치고 RESP_CHUNKS 개 · RESP_BYTES 까지 돌려준다 — 남으면 more: true(기기가 이어서 부른다).
 *   옛(서비스워커에 남은 앱): POST { device, events:[전체] } → { events:[합친 전체], committed } — 받아 조각에 합치고 옛 모양으로 답한다.
 * GitHub Pages 처럼 함수가 없는 호스트에서는 404 → learn.js 는 로컬 기록 + 내보내기(.json)로 남는다. */

const MAX_BODY_OLD = 4 * 1024 * 1024;     // 옛 앱은 전체를 보낸다
const MAX_BODY = 1536 * 1024;             // 새 앱은 안 보낸 것만(learn.js 묶음 상한 약 0.9 MB)
const DIR = "state/learning_sync";
const LEGACY = "events.json";
const FORMAT = "medkos-learning-events/1";
const KINDS = new Set(["answer", "view", "check", "understood", "later", "flag", "reason", "memo"]);
const MAX_PERIODS = 4;                    // 새 앱 — 한 요청에 합치는 조각 수(하위 요청: 조각마다 읽기 + 쓰기, 충돌 시 한 번 더)
const MAX_PERIODS_OLD = 6;                // 옛 앱 — 남은 조각은 다음 요청(옛 앱은 늘 전체를 다시 보낸다)
const RESP_CHUNKS = 6;                    // 한 응답에 싣는 조각 수
const RESP_BYTES = 2.5 * 1024 * 1024;     // 한 응답에 싣는 조각 글자 수
const OLD_READ_MAX = 24;                  // 옛 앱 응답에 읽는 파일 수 상한(하위 요청 50개 안)
const SKIP = "[CF-Pages-Skip] ";
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const NAME_RE = /^events-(\d{4}-\d{2}-[abc]|undated)\.json$/;

function json(data, status = 200) {
  return new Response(typeof data === "string" ? data : JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
function b64encodeUtf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function b64decodeUtf8(b64) {
  const bin = atob(String(b64 || "").replace(/\n/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
function ghHeaders(env, raw) {
  return { authorization: `Bearer ${env.GITHUB_TOKEN}`, accept: raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
    "user-agent": "medkos-learning-sync", "x-github-api-version": "2022-11-28" };
}
function repo(env) { return env.GITHUB_REPO || "ehdbddl06001-ui/my-github-test"; }
function branch(env) { return env.GITHUB_BRANCH || "main"; }
function api(env, path) { return `https://api.github.com/repos/${repo(env)}/contents/${path}`; }

/* ---------- 순수 함수(시험 · 파이썬과 같은 규칙) ---------- */
export function dayOf(e) {
  if (!e || typeof e !== "object") return "";
  if (typeof e.day === "string" && DAY_RE.test(e.day)) return e.day;
  const t = typeof e.t === "string" ? e.t.slice(0, 10) : "";
  return DAY_RE.test(t) ? t : "";
}
export function periodOf(e) {
  const d = dayOf(e);
  if (!d) return "undated";
  const dd = parseInt(d.slice(8, 10), 10);
  return d.slice(0, 7) + "-" + (dd <= 10 ? "a" : dd <= 20 ? "b" : "c");
}
export function chunkPath(key) { return `${DIR}/events-${key}.json`; }
// 폴더의 파일 이름 → 조각 열쇠(옛 파일은 "legacy", 상관없는 파일은 null)
export function keyOfName(name) {
  if (name === LEGACY) return "legacy";
  const m = NAME_RE.exec(String(name || ""));
  return m ? m[1] : null;
}
export function valid(e) {
  return !!e && typeof e === "object" && !Array.isArray(e) && typeof e.eid === "string" && e.eid.length > 0 && e.eid.length <= 80
    && KINDS.has(e.kind) && typeof e.t === "string" && JSON.stringify(e).length <= 4000;
}
// 조각 파일 글 — 사건 하나 = 한 줄(덧붙이기 쉬운 모양 · pipelines/learning_log.py render_chunk 와 같은 모양)
export function renderChunk(key, events) {
  return `{"format":"${FORMAT}","period":${JSON.stringify(key)},"events":[\n` + events.map((e) => JSON.stringify(e)).join(",\n") + "\n]}\n";
}
// 파일 글에 있는 eid(파싱하지 않고 훑는다 — 사건 안 글자의 따옴표는 \" 로 이스케이프돼 있어 걸리지 않는다)
export function eidsIn(text) {
  const out = new Set();
  const re = /"eid":"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(text))) { try { out.add(JSON.parse(`"${m[1]}"`)); } catch (e) { out.add(m[1]); } }
  return out;
}
/* 조각에 새 사건 덧붙이기 → { text, added:[…] }. 모양을 모르는 파일이면 parse 해서 다시 쓴다(지우지 않는다). */
export function appendToChunk(key, text, incoming) {
  const have = text ? eidsIn(text) : new Set();
  const add = [];
  for (const e of incoming) if (!have.has(e.eid)) { have.add(e.eid); add.push(e); }
  if (!add.length) return { text, added: [] };
  if (!text) return { text: renderChunk(key, add), added: add };
  const at = text.lastIndexOf("\n]}");
  const head = at >= 0 ? text.slice(0, at) : "";
  if (at >= 0 && /"events":\[\n?$|\}$/.test(head)) {
    const empty = /\[\n?$/.test(head);
    const body = add.map((e) => JSON.stringify(e)).join(",\n");
    return { text: head + (empty ? (head.endsWith("\n") ? "" : "\n") : ",\n") + body + text.slice(at), added: add };
  }
  let old = null;
  try { const d = JSON.parse(text); old = Array.isArray(d) ? d : (d && Array.isArray(d.events) ? d.events : null); } catch (e) { old = null; }
  if (!old) throw new Error(`조각 ${key} 의 모양을 읽지 못했습니다 — 덮어쓰지 않습니다`);
  return { text: renderChunk(key, old.concat(add)), added: add };
}
// 파일 글에서 사건 배열의 안쪽 글자만(옛 앱 응답을 parse 없이 잇는다)
export function innerEvents(text) {
  const s = String(text || "").trim();
  if (!s) return "";
  if (s[0] === "[") return s.slice(1, s.lastIndexOf("]")).trim();
  const k = s.indexOf('"events"');
  if (k < 0) return "";
  const a = s.indexOf("[", k), b = s.lastIndexOf("]");
  return a >= 0 && b > a ? s.slice(a + 1, b).trim() : "";
}
// 응답에 싣는 조각 글 — 객체 모양({events}) 그대로(배열 파일이면 감싼다)
function dataOf(text) {
  const s = String(text || "").trim();
  if (!s) return '{"events":[]}';
  if (s[0] === "[") return `{"events":${s}}`;
  return s[0] === "{" && s[s.length - 1] === "}" ? s : '{"events":[]}';
}
export function groupByPeriod(events) {
  const g = new Map();
  for (const e of events) {
    const k = periodOf(e);
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(e);
  }
  return g;
}
// 응답에 실을 조각 순서 — 최근 것부터(새 기기가 오늘 쓸 기록을 먼저), 옛 파일은 맨 뒤
export function responseOrder(keys) {
  return keys.slice().sort((a, b) => (a === "legacy") - (b === "legacy") || (a < b ? 1 : a > b ? -1 : 0));
}

/* ---------- GitHub ---------- */
async function listDir(env) {
  const r = await fetch(`${api(env, DIR)}?ref=${encodeURIComponent(branch(env))}`, { headers: ghHeaders(env) });
  if (r.status === 404) return new Map();
  if (!r.ok) throw new Error(`GitHub 목록 실패 ${r.status}`);
  const arr = await r.json();
  const out = new Map();
  (Array.isArray(arr) ? arr : []).forEach((f) => {
    const k = f && f.type !== "dir" ? keyOfName(f.name) : null;
    if (k) out.set(k, { name: f.name, path: f.path || `${DIR}/${f.name}`, sha: f.sha, size: f.size || 0 });
  });
  return out;
}
async function readRaw(env, path) {
  const r = await fetch(`${api(env, path)}?ref=${encodeURIComponent(branch(env))}`, { headers: ghHeaders(env, true) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`GitHub 읽기 실패 ${r.status}`);
  return await r.text();
}
// 쓰기 전 읽기 — sha 와 글을 함께(1 MB 넘으면 contents API 가 글을 비워 준다 → raw 로 한 번 더)
async function readForWrite(env, path) {
  const r = await fetch(`${api(env, path)}?ref=${encodeURIComponent(branch(env))}`, { headers: ghHeaders(env) });
  if (r.status === 404) return { sha: null, text: "" };
  if (!r.ok) throw new Error(`GitHub 읽기 실패 ${r.status}`);
  const body = await r.json();
  let text = body.content ? b64decodeUtf8(body.content) : "";
  if (!text && body.size) text = (await readRaw(env, path)) || "";
  return { sha: body.sha, text };
}
async function putFile(env, path, text, sha, message) {
  const payload = { message, content: b64encodeUtf8(text), branch: branch(env) };
  if (sha) payload.sha = sha;
  const r = await fetch(api(env, path), { method: "PUT", headers: { ...ghHeaders(env), "content-type": "application/json" }, body: JSON.stringify(payload) });
  if (r.status === 409 || r.status === 422) { const e = new Error(`GitHub 충돌 ${r.status}`); e.conflict = true; throw e; }
  if (!r.ok) throw new Error(`GitHub 쓰기 실패 ${r.status}`);
  const d = await r.json();
  return d && d.content && d.content.sha;
}
// 한 조각에 합치기 — sha 가 낡으면(다른 기기가 먼저 씀) 다시 읽어 합쳐 재시도(세 번까지)
async function mergePeriod(env, key, incoming, device) {
  const path = chunkPath(key);
  for (let attempt = 0; attempt < 3; attempt++) {
    const { sha, text } = await readForWrite(env, path);
    const r = appendToChunk(key, text, incoming);
    if (!r.added.length) return { oldSha: sha, sha, text, added: 0 };
    try {
      const msg = `${SKIP}학습 기록 동기화: +${r.added.length}건 · ${key} (${String(device || "web").slice(0, 40)})`;
      const newSha = await putFile(env, path, r.text, sha, msg);
      return { oldSha: sha, sha: newSha, text: r.text, added: r.added.length };
    } catch (e) {
      if (!e.conflict || attempt === 2) throw e;
    }
  }
  throw new Error("동기화 실패");
}

/* ---------- 요청 ---------- */
export async function onRequestPost({ request, env }) {
  if (!env.GITHUB_TOKEN) return json({ error: "GITHUB_TOKEN 이 설정되지 않았습니다." }, 503);
  if (env.SYNC_KEY && request.headers.get("x-sync-key") !== env.SYNC_KEY) return json({ error: "X-Sync-Key 불일치" }, 401);
  const len = Number(request.headers.get("content-length") || 0);
  if (len > MAX_BODY_OLD) return json({ error: "본문이 너무 큽니다" }, 413);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: "JSON 본문 필요" }, 400); }
  const v2 = !!body && body.v === 2;
  if (v2 && len > MAX_BODY) return json({ error: "본문이 너무 큽니다 — 나눠 보내세요" }, 413);
  const raw = Array.isArray(body && body.events) ? body.events : [];
  const incoming = raw.filter(valid);
  const device = body && body.device;
  try {
    const groups = groupByPeriod(incoming);
    // 버린 사건(모양이 틀림)의 조각도 「처리함」으로 친다 — 그래야 기기가 그것을 끝없이 다시 보내지 않는다
    const keys = Array.from(new Set(raw.filter((e) => e && typeof e === "object").map(periodOf))).sort();
    const doKeys = keys.slice(0, v2 ? MAX_PERIODS : MAX_PERIODS_OLD);
    const files = await listDir(env);
    const written = new Map();          // 열쇠 → { oldSha, sha, text, added }
    let committed = 0;
    for (const k of doKeys) {
      if (!groups.has(k)) continue;
      const w = await mergePeriod(env, k, groups.get(k), device);
      written.set(k, w);
      committed += w.added;
      if (w.sha) files.set(k, Object.assign({}, files.get(k) || {}, { name: `events-${k}.json`, path: chunkPath(k), sha: w.sha, size: w.text.length }));
    }
    return v2 ? respondV2(env, body, files, written, doKeys, raw.length - incoming.length, committed, keys.length > doKeys.length)
      : respondOld(env, files, written, committed);
  } catch (e) {
    return json({ error: String((e && e.message) || e) }, 502);
  }
}

async function respondV2(env, body, files, written, stored, rejected, committed, deferred) {
  const seen = body && body.seen && typeof body.seen === "object" ? body.seen : {};
  const parts = [];
  let bytes = 0, n = 0, more = deferred;
  for (const k of responseOrder(Array.from(files.keys()))) {
    const f = files.get(k);
    if (!f.sha || seen[k] === f.sha) continue;
    const w = written.get(k);
    // 방금 쓴 조각을 그 기기가 쓰기 전 판으로 갖고 있었다 → 그 기기에는 전부 있다(제가 보낸 것 + 이전 판). 새 sha 만.
    if (w && w.added && (seen[k] === w.oldSha || (!w.oldSha && !seen[k]))) {
      parts.push(`${JSON.stringify(k)}:{"sha":${JSON.stringify(f.sha)},"data":{"events":[]}}`);
      continue;
    }
    if (n >= RESP_CHUNKS || (n && bytes + (f.size || 0) > RESP_BYTES)) { more = true; continue; }
    const text = w ? w.text : await readRaw(env, f.path);
    if (text == null) continue;
    n += 1; bytes += text.length;
    parts.push(`${JSON.stringify(k)}:{"sha":${JSON.stringify(f.sha)},"data":${dataOf(text)}}`);
  }
  return json(`{"v":2,"stored":${JSON.stringify(stored)},"rejected":${rejected},"committed":${committed > 0},"more":${more},`
    + `"chunks":{${parts.join(",")}}}`);
}

// 옛 앱 — { events:[합친 전체] }. 파일 글의 사건 배열을 parse 없이 잇는다(옛 파일과 조각에 겹친 eid 는 옛 앱의 mergeEvents 가 거른다).
async function respondOld(env, files, written, committed) {
  const inner = [];
  let reads = 0;
  for (const k of responseOrder(Array.from(files.keys()))) {
    const w = written.get(k);
    let text = w ? w.text : null;
    if (text == null) {
      if (reads >= OLD_READ_MAX) break;
      reads += 1;
      text = await readRaw(env, files.get(k).path);
    }
    const s = innerEvents(text);
    if (s) inner.push(s);
  }
  return json(`{"events":[${inner.join(",")}],"committed":${committed > 0}}`);
}
