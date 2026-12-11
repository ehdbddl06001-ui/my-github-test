/* learn-store.js — 학습 기록(오답 뒤 학습 흐름의 사건)을 기기에 오래 두는 저장소 (2026-12-11)

   왜: 기록이 localStorage 의 JSON 배열 하나였다(`medkos_learning_events`). 사건 하나마다 전체를 parse → push → stringify 했고,
   용량(약 5 MB, 다른 키와 공유)이 차면 저장 실패를 삼켜 **기록이 조용히 사라질** 길이었다. 하루 50문항(사건 약 150건 ≈ 40 KB)이면
   석 달쯤에 닿는다. 그래서
     - 원본은 IndexedDB `medkos-learning`(필기 ink.js 의 DB 와 따로) — **날짜 덩이**(KST 하루 = 행 하나, 값은 그날 사건 배열의 JSON 글).
       사건 하나 = 행 하나로 두면 12만 건을 여는 데 8~12초가 걸렸다(헤드리스 크롬 실측 — 행마다 드는 비용). 날짜 덩이(2년 ≈ 730행)는
       0.4초 안팎. 쓰기는 한 틱에 모아 한 트랜잭션에서 그날 덩이를 읽고-합치고-쓴다(읽기 · 쓰기가 한 트랜잭션이라 탭 둘이 같은 날을 써도
       서로 덮지 않는다).
     - 화면은 메모리 캐시 배열을 읽는다(`events()` — 동기 · 호출마다 parse 하지 않는다 · **읽기 전용으로 쓴다**).
     - IndexedDB 쓰기가 끝나기 전에 탭이 닫혀도 잃지 않게, 아직 확정 안 된 사건은 localStorage 꼬리(`medkos_learning_wal`)에도 둔다
       → 다음 부팅 때 합친다.
     - 옛 localStorage 기록은 IndexedDB 에 **다 들어간 것을 열쇠로 확인한 뒤에만** 비운다(무손실 이전).
     - IndexedDB 가 없거나 막힌 환경은 예전처럼 localStorage 배열로 동작한다(그때만 사건마다 전체를 쓴다).
     - 어디에도 못 쓰면 `status().error` 를 세우고 `medkos:learn-store` 사건을 보낸다 — 앱이 첫 화면 · 동기화 줄에 경고를 띄운다.
   동기화(서버에 아직 없는 사건만 보내기)는 learn.js 가 하고, 여기는 「안 보낸 것」 표시(`unsent`)와 서버 조각의 sha(`seen`)만 기억한다.
   조각 열쇠(`periodOf`)는 functions/api/learning.js · pipelines/learning_log.py 의 chunk_key 와 **같아야 한다**
   (test_learning_store.py 가 같은 픽스처로 본다). 사건의 모양(필드)은 건드리지 않는다. */
(function (root) {
  "use strict";
  const LEGACY_KEY = "medkos_learning_events";   // 옛 원본(이전 뒤 비운다 · IndexedDB 가 없으면 계속 원본)
  const WAL_KEY = "medkos_learning_wal";         // 아직 IndexedDB 에 확정 안 된 사건
  const UNSENT_KEY = "medkos_learning_unsent";   // localStorage 모드의 「안 보낸 eid」
  const SEEN_KEY = "medkos_learning_seen";       // localStorage 모드의 조각 sha
  const IDB_FLAG = "medkos_learning_idb";        // 이 기기는 IndexedDB 로 옮겼다(나중에 못 열면 「기록 일부가 안 보일 수 있다」고 알린다)
  const DB_NAME = "medkos-learning";
  const DB_VER = 1;
  const READY_WAIT = 4000;                       // 첫 그림이 기다리는 최대 시간(ms) — 넘으면 있는 것으로 그리고 나중에 다시 그린다
  const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

  /* ---------- 순수 함수(서버 · 파이썬과 같은 규칙) ---------- */
  // 사건의 날(KST) — 기록의 day(앱이 KST 로 적는다), 없으면 t 의 앞 10자. 시간대 계산을 하지 않는다(세 언어가 같게).
  function dayOf(e) {
    if (!e || typeof e !== "object") return "";
    if (typeof e.day === "string" && DAY_RE.test(e.day)) return e.day;
    const t = typeof e.t === "string" ? e.t.slice(0, 10) : "";
    return DAY_RE.test(t) ? t : "";
  }
  // 조각 열쇠 = 「YYYY-MM-a|b|c」(1~10일 · 11~20일 · 21일~) — 날을 못 읽으면 "undated".
  function periodOf(e) {
    const d = dayOf(e);
    if (!d) return "undated";
    const dd = parseInt(d.slice(8, 10), 10);
    return d.slice(0, 7) + "-" + (dd <= 10 ? "a" : dd <= 20 ? "b" : "c");
  }
  function cmp(a, b) {
    const ta = String(a.t || ""), tb = String(b.t || "");
    if (ta !== tb) return ta < tb ? -1 : 1;
    const ea = String(a.eid), eb = String(b.eid);
    return ea < eb ? -1 : ea > eb ? 1 : 0;
  }
  function validEvent(e) {
    return !!e && typeof e === "object" && typeof e.eid === "string" && e.eid.length > 0 && typeof e.kind === "string";
  }
  /* 보낼 묶음 고르기 — 오래된 것부터, 조각은 maxPeriods 개까지, 건수 · 바이트 상한 안에서.
     반환 { events, periods, more } (more = 상한 때문에 남긴 것이 있다). */
  function pickBatch(pending, opts) {
    const o = Object.assign({ maxEvents: 1500, maxBytes: 900000, maxPeriods: 4 }, opts || {});
    const out = [], periods = [];
    let bytes = 0, more = false;
    for (const e of pending.slice().sort(cmp)) {
      const p = periodOf(e);
      if (periods.indexOf(p) < 0) {
        if (periods.length >= o.maxPeriods) { more = true; continue; }
      }
      const n = JSON.stringify(e).length + 1;
      if (out.length >= o.maxEvents || (out.length && bytes + n > o.maxBytes)) { more = true; break; }
      if (periods.indexOf(p) < 0) periods.push(p);
      out.push(e); bytes += n;
    }
    return { events: out, periods, more };
  }

  /* ---------- 저장소 ---------- */
  const S = {
    list: [], ids: new Set(), unsent: new Set(), seen: {}, ver: 0,   // ver = 사건이 늘 때마다 +1(읽는 쪽 계산 캐시 열쇠)
    mode: "init",           // init(IndexedDB 여는 중) · idb · local(localStorage 배열) · memory(어디에도 못 씀)
    error: "", loaded: false, db: null,
    q: { put: [], unsent: [], sent: [], seen: false, walIds: [] }, flushing: false, flushQueued: false,
    listeners: [],
  };
  const LS = (() => { try { return root.localStorage || null; } catch (e) { return null; } })();
  function lsGet(k) { try { return LS ? LS.getItem(k) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { if (!LS) return false; LS.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { if (LS) LS.removeItem(k); } catch (e) { /* 무시 */ } }
  function parseArr(s) { try { const a = JSON.parse(s || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }

  function emit(what) {
    const st = status();
    S.listeners.slice().forEach((f) => { try { f(what, st); } catch (e) { /* 듣는 쪽 오류는 무시 */ } });
    try {
      if (typeof document !== "undefined" && typeof CustomEvent === "function") {
        document.dispatchEvent(new CustomEvent("medkos:learn-store", { detail: Object.assign({ what }, st) }));
      }
    } catch (e) { /* 무시 */ }
  }
  // 경고 두 갈래 — "save"(쓰기 실패: 다음 쓰기가 되면 걷힌다) · "boot"(여는 단계의 문제: 이번 실행 내내 남는다)
  function setError(msg, kind) {
    const k = kind || "save";
    if (S.errKind === "boot" && k === "save" && S.error) { if (S.error.indexOf(msg) >= 0) return; msg = S.error + " / " + msg; }
    if (S.error === msg) return;
    S.error = msg; S.errKind = k === "boot" || S.errKind === "boot" ? "boot" : "save";
    emit("error");
  }
  function clearError() { if (S.error && S.errKind !== "boot") { S.error = ""; S.errKind = ""; emit("ok"); } }

  // 메모리 캐시에 넣기(이미 있으면 건너뜀). 반환: 넣은 사건들
  function absorb(arr) {
    const added = [];
    let unsorted = false;
    const last = () => S.list.length ? S.list[S.list.length - 1] : null;
    (Array.isArray(arr) ? arr : []).forEach((e) => {
      if (!validEvent(e) || S.ids.has(e.eid)) return;
      const l = last();
      if (l && cmp(e, l) < 0) unsorted = true;
      S.list.push(e); S.ids.add(e.eid); added.push(e);
    });
    if (unsorted) S.list.sort(cmp);
    if (added.length) S.ver += 1;
    return added;
  }

  /* ---- 꼬리(WAL) — 아직 IndexedDB 에 확정 안 된 사건 ---- */
  function walAppend(e) {
    const w = parseArr(lsGet(WAL_KEY));
    w.push(e);
    return lsSet(WAL_KEY, JSON.stringify(w));
  }
  function walRemove(ids) {
    if (!ids.length) return;
    const drop = new Set(ids);
    const w = parseArr(lsGet(WAL_KEY)).filter((e) => !(e && drop.has(e.eid)));
    if (w.length) lsSet(WAL_KEY, JSON.stringify(w)); else lsDel(WAL_KEY);
  }

  /* ---- localStorage 모드(IndexedDB 없음) — 예전 방식 ---- */
  function saveLocal() {
    const ok = lsSet(LEGACY_KEY, JSON.stringify(S.list));
    lsSet(UNSENT_KEY, JSON.stringify(Array.from(S.unsent)));
    lsSet(SEEN_KEY, JSON.stringify(S.seen));
    if (ok) { lsDel(WAL_KEY); clearError(); }
    else setError("이 기기에 학습 기록을 저장하지 못했습니다(저장 공간 부족) — 「학습 기록 내보내기」로 파일을 받아 두세요.");
    return ok;
  }

  /* ---- IndexedDB — 날짜 덩이 ---- */
  // days: 열쇠 = 날(YYYY-MM-DD · 못 읽으면 "undated"), 값 = { j: "<그날 사건 배열 JSON>" }
  // unsent: 열쇠 = eid, 값 = 그 사건의 날(다른 탭이 남긴 「안 보냄」의 사건을 찾을 때) · meta: "seen" = 조각 sha
  function dayKey(e) { return dayOf(e) || "undated"; }
  function idbOpen() {
    return new Promise((resolve, reject) => {
      let req;
      try { req = root.indexedDB.open(DB_NAME, DB_VER); } catch (e) { reject(e); return; }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("days")) db.createObjectStore("days");
        if (!db.objectStoreNames.contains("unsent")) db.createObjectStore("unsent");
        if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("IndexedDB 열기 실패"));
      req.onblocked = () => reject(new Error("IndexedDB 가 막혀 있습니다"));
    });
  }
  function reqP(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  function parseBlock(v) {
    if (!v || typeof v.j !== "string") return null;
    try { const a = JSON.parse(v.j); return Array.isArray(a) ? a : null; } catch (e) { return null; }
  }
  // 덩이 전부 → 사건 배열(깨진 덩이는 건너뛰고 세어 둔다 — 지우지 않는다)
  async function idbLoad(db) {
    const tx = db.transaction(["days", "unsent", "meta"], "readonly");
    const [blocks, uns, seen] = await Promise.all([
      reqP(tx.objectStore("days").getAll()), reqP(tx.objectStore("unsent").getAllKeys()), reqP(tx.objectStore("meta").get("seen")),
    ]);
    const evs = [];
    let bad = 0;
    (blocks || []).forEach((b) => { const a = parseBlock(b); if (a) { for (const e of a) evs.push(e); } else bad += 1; });
    return { evs, uns: uns || [], seen: seen && typeof seen === "object" ? seen : null, bad };
  }
  /* 한 트랜잭션: 사건(put)을 그날 덩이에 합치고(읽고-합치고-쓰기, eid 합집합) · 「안 보냄」 표시 넣기/빼기 · seen.
     콜백으로만 이어 쓴다(트랜잭션 안에서 다른 Promise 를 기다리면 트랜잭션이 닫힌다). */
  function writeTx(db, w) {
    return new Promise((resolve, reject) => {
      let tx;
      try { tx = db.transaction(["days", "unsent", "meta"], "readwrite"); } catch (e) { reject(e); return; }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error("IndexedDB 쓰기 실패"));
      tx.onabort = () => reject(tx.error || new Error("IndexedDB 쓰기 중단(저장 공간?)"));
      const ds = tx.objectStore("days"), un = tx.objectStore("unsent");
      const groups = {};
      (w.put || []).forEach((e) => { const k = dayKey(e); (groups[k] = groups[k] || []).push(e); });
      Object.keys(groups).forEach((k) => {
        const r = ds.get(k);
        r.onsuccess = () => {
          let cur = r.result == null ? [] : parseBlock(r.result);
          let key = k;
          if (!cur) { cur = []; key = k + "~" + Date.now().toString(36); }   // 깨진 덩이는 그대로 두고 옆 열쇠에
          const have = new Set(cur.map((e) => e && e.eid));
          let n = 0;
          groups[k].forEach((e) => { if (!have.has(e.eid)) { have.add(e.eid); cur.push(e); n++; } });
          if (n) ds.put({ j: JSON.stringify(cur) }, key);
        };
      });
      (w.unsent || []).forEach((e) => un.put(dayKey(e), e.eid));
      (w.sent || []).forEach((id) => un.delete(id));
      if (w.seen) tx.objectStore("meta").put(Object.assign({}, S.seen), "seen");
    });
  }

  function scheduleFlush() {
    if (S.mode !== "idb") return;
    if (S.flushQueued) return;
    S.flushQueued = true;
    Promise.resolve().then(() => { S.flushQueued = false; flush(); });
  }
  function emptyQ() { return { put: [], unsent: [], sent: [], seen: false, walIds: [] }; }
  // 모인 쓰기를 한 트랜잭션으로. 끝나면 꼬리에서 지운다. 실패하면 꼬리에 남겨 두고 경고.
  async function flush() {
    if (S.mode !== "idb" || S.flushing) return;
    const q = S.q;
    if (!q.put.length && !q.unsent.length && !q.sent.length && !q.seen) return;
    S.q = emptyQ();
    S.flushing = true;
    try {
      await writeTx(S.db, q);
      walRemove(q.walIds);
      clearError();
    } catch (e) {
      // 다음 쓰기 때 다시 해 본다(꼬리에는 남아 있다)
      S.q.put = q.put.concat(S.q.put); S.q.unsent = q.unsent.concat(S.q.unsent); S.q.sent = q.sent.concat(S.q.sent);
      S.q.seen = S.q.seen || q.seen; S.q.walIds = q.walIds.concat(S.q.walIds);
      setError("학습 기록을 기기 저장소(IndexedDB)에 쓰지 못했습니다 — " + String((e && e.message) || e)
        + ". 「학습 기록 내보내기」로 파일을 받아 두세요.");
    } finally {
      S.flushing = false;
      if (S.q.put.length || S.q.unsent.length || S.q.sent.length || S.q.seen) {
        if (!S.error) scheduleFlush();
      }
    }
  }
  // put · unsent 는 사건, sent · walIds 는 eid
  function queue(put, unsent, sent, seen, walIds) {
    const q = S.q;
    if (put) q.put.push.apply(q.put, put);
    if (unsent) q.unsent.push.apply(q.unsent, unsent);
    if (sent) q.sent.push.apply(q.sent, sent);
    if (seen) q.seen = true;
    if (walIds) q.walIds.push.apply(q.walIds, walIds);
  }

  /* ---------- 공개 동작 ---------- */
  function events() { return S.list; }
  function has(eid) { return S.ids.has(eid); }

  // 이 기기에서 새로 생긴 사건 — 메모리 · 꼬리에 바로, IndexedDB 에는 한 틱 모아서.
  function add(e) {
    if (!validEvent(e) || S.ids.has(e.eid)) return false;
    absorb([e]);
    S.unsent.add(e.eid);
    const walOk = S.mode === "local" ? true : walAppend(e);
    if (S.mode === "idb") {
      queue([e], [e], null, false, walOk ? [e.eid] : null);
      scheduleFlush();
      if (!walOk && S.error) { /* IndexedDB 가 이미 실패 중 — 경고는 그대로 */ }
    } else if (S.mode === "local") {
      saveLocal();
    } else if (S.mode === "memory") {
      setError("이 기기에 학습 기록을 저장할 곳이 없습니다 — 「학습 기록 내보내기」로 파일을 받아 두세요.");
    } else if (!walOk) {
      // 여는 중인데 꼬리도 못 씀 — 열리면 큐로 들어간다(아래 boot), 그 전에 닫히면 잃는다
      queue([e], [e]);
      setError("학습 기록을 임시 저장하지 못했습니다(저장 공간 부족) — 「학습 기록 내보내기」로 파일을 받아 두세요.");
    } else {
      queue([e], [e], null, false, [e.eid]);
    }
    broadcast([e]);
    return true;
  }
  /* 밖에서 온 사건 합치기 — source: "server"(서버에 이미 있음) · "import"(파일 — 서버에 없을 수 있어 보낼 것) · "tab"(다른 탭이 이미 저장).
     seen: 서버 조각 sha 를 사건과 **같은 트랜잭션**에 적는다(사건이 저장되기 전에 「받았다」고 적히지 않게). 반환: 새로 붙은 수. */
  function merge(incoming, opts) {
    const o = opts || {};
    const added = absorb(incoming);
    if (o.seen) Object.assign(S.seen, o.seen);
    const ids = added.map((e) => e.eid);
    const mark = o.source === "import";
    if (mark) ids.forEach((id) => S.unsent.add(id));
    if (o.source !== "tab") {
      if (S.mode === "idb" || S.mode === "init") {
        queue(added, mark ? added : null, null, !!o.seen);
        scheduleFlush();
      } else if (S.mode === "local" && (added.length || o.seen)) saveLocal();
      if (added.length && o.source === "import") broadcast(added);
    }
    if (added.length) emit("merge");
    return added.length;
  }
  // 서버가 받았다고 한 사건 — 「안 보냄」 표시를 지운다.
  function markSent(eids) {
    const done = (eids || []).filter((id) => S.unsent.has(id));
    done.forEach((id) => S.unsent.delete(id));
    if (!done.length) return;
    if (S.mode === "idb" || S.mode === "init") { queue(null, null, done); scheduleFlush(); }
    else if (S.mode === "local") lsSet(UNSENT_KEY, JSON.stringify(Array.from(S.unsent)));
  }
  // 아직 서버에 안 보낸 사건 — IndexedDB 의 표시도 다시 읽는다(다른 탭이 남긴 것까지).
  async function pending() {
    if (S.mode === "idb") {
      try {
        const tx = S.db.transaction(["days", "unsent"], "readonly");
        const un = tx.objectStore("unsent");
        const [keys, days] = await Promise.all([reqP(un.getAllKeys()), reqP(un.getAll())]);
        const missDays = Array.from(new Set((keys || []).map((k, i) => (S.ids.has(k) ? null : days[i])).filter(Boolean)));
        if (missDays.length) {                  // 다른 탭이 남긴 사건 — 그날 덩이에서 꺼낸다
          const tx2 = S.db.transaction("days", "readonly");
          const blocks = await Promise.all(missDays.map((d) => reqP(tx2.objectStore("days").get(d))));
          blocks.forEach((b) => absorb(parseBlock(b) || []));
        }
        (keys || []).forEach((k) => { if (S.ids.has(k)) S.unsent.add(k); });
      } catch (e) { /* 메모리 표시만으로 보낸다 */ }
    }
    return S.list.filter((e) => S.unsent.has(e.eid));
  }
  function seen() { return Object.assign({}, S.seen); }
  function status() {
    return { mode: S.mode, error: S.error, loaded: S.loaded, count: S.list.length, unsent: S.unsent.size };
  }
  function on(fn) { if (typeof fn === "function") S.listeners.push(fn); }

  /* ---- 탭 사이 알림(같은 기기의 다른 탭이 새 사건을 바로 본다) ---- */
  let BC = null;
  try {
    if (typeof BroadcastChannel === "function" && typeof document !== "undefined") BC = new BroadcastChannel("medkos-learning");
  } catch (e) { BC = null; }
  function broadcast(evs) { try { if (BC && evs.length) BC.postMessage({ events: evs }); } catch (e) { /* 무시 */ } }
  if (BC) BC.onmessage = (m) => { if (m && m.data && Array.isArray(m.data.events)) merge(m.data.events, { source: "tab" }); };

  /* ---------- 부팅 ---------- */
  let readyResolve;
  const ready = new Promise((r) => { readyResolve = r; });
  function finishBoot(mode) {
    S.mode = mode;
    S.loaded = true;
    readyResolve(status());
    emit("loaded");
  }
  function boot() {
    // ① localStorage 에 있는 것(옛 원본 + 꼬리)을 바로 메모리로 — IndexedDB 가 늦어도 첫 그림이 비지 않는다
    const legacyRaw = lsGet(LEGACY_KEY);
    const legacy = parseArr(legacyRaw).filter(validEvent);
    const wal = parseArr(lsGet(WAL_KEY)).filter(validEvent);
    const unsentRaw = lsGet(UNSENT_KEY);
    absorb(legacy); absorb(wal);
    // 옛 원본에 「안 보냄」 표시가 따로 없으면(이 코드 전의 기록) 서버에 있는지 모른다 → 모두 보낼 것으로(서버는 eid 합집합이라 안전)
    (unsentRaw == null ? legacy.map((e) => e.eid) : parseArr(unsentRaw)).forEach((id) => S.unsent.add(id));
    wal.forEach((e) => S.unsent.add(e.eid));
    try { const s = JSON.parse(lsGet(SEEN_KEY) || "{}"); if (s && typeof s === "object" && !Array.isArray(s)) S.seen = s; } catch (e) { /* 무시 */ }

    const hasIdb = (() => { try { return !!root.indexedDB; } catch (e) { return false; } })();
    if (!hasIdb) { finishBoot(LS ? "local" : "memory"); return; }
    // 첫 그림은 READY_WAIT 까지만 기다린다 — 그 뒤에 열리면 합쳐서 다시 알린다
    if (typeof setTimeout === "function") setTimeout(() => readyResolve(status()), READY_WAIT);
    idbOpen().then(async (db) => {
      S.db = db;
      const got = await idbLoad(db);
      absorb(got.evs);
      got.uns.forEach((id) => S.unsent.add(id));
      if (got.seen) S.seen = Object.assign({}, S.seen, got.seen);
      if (got.bad) setError(`기기 저장소의 학습 기록 덩이 ${got.bad}개를 읽지 못했습니다(지우지 않았습니다) — 「학습 기록 내보내기」로 파일을 받아 두세요.`, "boot");
      // ② localStorage 에만 있는 것(옛 원본 · 꼬리 · 여는 동안 생긴 사건)을 IndexedDB 로 — 한 트랜잭션
      const inDb = new Set(got.evs.map((e) => e && e.eid));
      const move = S.list.filter((e) => !inDb.has(e.eid));
      const pendingQ = S.q;
      S.q = emptyQ();
      const unsentEv = S.list.filter((e) => S.unsent.has(e.eid));
      await writeTx(db, { put: move, unsent: unsentEv, sent: pendingQ.sent.filter((id) => !S.unsent.has(id)), seen: true });
      // ③ 확인 — 옛 원본 · 꼬리의 eid 가 IndexedDB 덩이에 **모두** 있을 때만 옛 키를 비운다
      let keys = inDb;
      if (move.length) keys = new Set((await idbLoad(db)).evs.map((e) => e && e.eid));
      const legacyAll = legacy.every((e) => keys.has(e.eid));
      if (legacyAll) {
        // 여는 동안 옛 앱(다른 탭)이 옛 키에 더 썼으면 그것은 남긴다 — 다음 부팅에 옮긴다
        if (lsGet(LEGACY_KEY) === legacyRaw) lsDel(LEGACY_KEY);
        lsDel(UNSENT_KEY); lsDel(SEEN_KEY);
      }
      const walIds = new Set(wal.map((w) => w.eid).concat(pendingQ.walIds));
      walRemove(Array.from(walIds).filter((id) => keys.has(id)));
      if (!legacyAll) setError("옛 학습 기록을 기기 저장소로 옮기는 것을 확인하지 못했습니다 — 옛 기록은 그대로 두었습니다.", "boot");
      lsSet(IDB_FLAG, "1");
      // 브라우저가 저장 공간이 모자랄 때 이 사이트 기록을 먼저 지우지 않게 요청(설치한 앱이면 대개 허락된다 — 결과와 무관하게 동작)
      try { if (root.navigator && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* 무시 */ }
      finishBoot("idb");
      scheduleFlush();                    // 여는 동안(위 await 사이) 생긴 쓰기
    }).catch((e) => {
      // IndexedDB 를 못 씀(사생활 보호 모드 · 막힘) — 예전처럼 localStorage 배열로
      S.db = null;
      finishBoot(LS ? "local" : "memory");
      if (S.list.length) saveLocal();
      if (lsGet(IDB_FLAG)) setError("기기 저장소(IndexedDB)를 열지 못해 이번에는 임시 저장소에 씁니다 — 전에 쌓인 기록 일부가 안 보일 수 있습니다(지워지지 않았습니다). 앱을 다시 열어 보고, 계속되면 「학습 기록 내보내기」로 파일을 받아 두세요.", "boot");
      try { console.warn("learn-store: IndexedDB 를 쓰지 못해 localStorage 로 저장합니다", e); } catch (x) { /* 무시 */ }
    });
  }
  boot();

  const API = { events, has, add, merge, markSent, pending, seen, status, on, ready, isReady: () => S.loaded, version: () => S.ver,
    periodOf, dayOf, pickBatch, cmp, KEYS: { LEGACY_KEY, WAL_KEY, UNSENT_KEY, SEEN_KEY, IDB_FLAG, DB_NAME } };
  root.MEDKOS_LEARN_STORE = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
