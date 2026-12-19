/* MedKOS 문항 · 정리본 지연 로딩(2026-12-11 「UI-C」) — 순수 JS, 의존성 없음.
   왜: 앱을 켤 때마다 문항 · 정리본 JS 44 MB 를 다 읽고 파싱한 뒤에야 첫 화면이 떴다(한 달에 10 MB 씩 는다).
   첫 화면은 머리(id · 종목 · 과목 · 날짜 · 목표 · 사진 유무 · design.target …)만 쓰므로 머리 조각만 싣고
   (index.html 이 q/manifest.js 의 MEDKOS_LAZY_BUNDLES[kind].head 를 document.write 로), 발문 · 보기 · 해설 · 그림이 든
   몸 조각은 그 문항 · 정리본을 그릴 때 받아 머리 객체에 덧입힌다(pipelines/web_chunks.py).
   - 덧입히기 = Object.assign 같은 것: 앱이 들고 있는 문항 객체가 그대로 완전해진다(덱 · 오답 · 기록이 같은 객체를 본다).
   - 그리기 전에 기다리는 곳: app.js renderQuestion(readyQ — 「불러오는 중」 → 그린다 · 실패하면 안내 + 다시 시도),
     learn.js renderConcept · renderVariant(waitConcept), ink.js open · openDrawer(ensureDoc · ensureConcept).
     조용히 빈 화면이 되는 길을 만들지 않는다.
   - 오프라인: 첫 화면이 뜨고 한가할 때 아직 안 받은 조각을 **파싱 없이** 받아 서비스워커 캐시(CHUNKS)에 채운다(fill).
     데이터 절약(saveData · 2g) 기기와 「나중에」를 고른 기기는 묻고 받는다.
   - 목록이 옛 꼴(MEDKOS_BUNDLES 만 — 2026-12-09)이면 index.html 이 예전처럼 통짜로 다 싣고, 레코드에 몸 열쇠(_b)가 없어
     여기 함수들은 모두 「이미 있음」으로 지나간다. */
"use strict";
var MEDKOS_LAZY = (function () {
  var CHUNKS = "medkos-chunks-v1";            // docs/sw.js 의 CHUNKS 와 같아야 한다
  var FILL_KEY = "medkos_offline_fill";       // "later" = 자동으로 받지 않는다(첫 화면에서 「지금 받기」)
  var TIMEOUT_MS = 30000;
  var loaded = {}, pending = {}, hooks = [], IX = {};

  function man() { return window.MEDKOS_LAZY_BUNDLES || null; }
  function entry(key) {
    var m = man(), e = m && m[String(key).split("/")[0]];
    return (e && e.body && e.body[key]) || null;
  }
  function isLoaded(key) { return !key || !!loaded[key]; }

  /* ---------- 몸 덧입히기 — 몸 조각이 MEDKOS_BODY(열쇠, 전역 이름, {id: 필드}) 를 부른다 ---------- */
  function index(g) {
    var T = window[g];
    if (!Array.isArray(T)) return null;
    var ix = IX[g];
    if (!ix || ix.n !== T.length) {
      ix = { n: T.length, x: Object.create(null) };
      for (var i = 0; i < T.length; i++) { var q = T[i]; if (q && q.id && !ix.x[q.id]) ix.x[q.id] = q; }
      IX[g] = ix;
    }
    return ix.x;
  }
  function merge(key, g, d) {
    var T = window[g], m = Array.isArray(T) ? index(g) : T, ids = Object.keys(d || {});
    if (m && typeof m === "object") {
      ids.forEach(function (id) {
        var o = m[id], b = d[id];
        if (o && b) Object.keys(b).forEach(function (f) { o[f] = b[f]; });
      });
    }
    loaded[key] = true;
    hooks.forEach(function (fn) { try { fn(key, ids, g); } catch (e) { /* 한 훅의 오류가 다른 훅을 막지 않게 */ } });
  }
  window.MEDKOS_BODY = merge;

  function load(key) {
    if (isLoaded(key)) return Promise.resolve();
    if (pending[key]) return pending[key];
    var e = entry(key);
    if (!e) return Promise.reject(new Error("조각 목록에 없는 본문입니다(" + key + ")"));
    var p = new Promise(function (resolve, reject) {
      var s = document.createElement("script"), done = false;
      var timer = setTimeout(function () { finish(new Error("응답이 없습니다")); }, TIMEOUT_MS);
      function finish(err) {
        if (done) return;
        done = true; clearTimeout(timer);
        if (s.parentNode) s.parentNode.removeChild(s);
        delete pending[key];
        if (!err && loaded[key]) resolve(); else reject(err || new Error("본문 조각이 비어 있습니다"));
      }
      s.src = e[0] + "?h=" + e[1];                 // 상대경로 — GitHub Pages 하위 경로에서도
      s.async = true;
      s.onload = function () { finish(null); };
      s.onerror = function () { finish(new Error("받지 못했습니다")); };
      (document.head || document.documentElement).appendChild(s);
    });
    pending[key] = p;
    return p;
  }
  function soft(key) { return load(key).catch(function () { /* 미리 받기 — 실패는 그릴 때 다시 */ }); }

  /* ---------- 문항 · 정리본이 그리기에 필요한 몸 ---------- */
  function conceptOf(cid) { var C = window.MEDKOS_CONCEPTS; return (cid && C && typeof C === "object" && C[cid]) || null; }
  // req = 없으면 못 그린다 · opt = 채점 뒤 화면(오답 흐름의 정리본 · 변형의 원래 문항)에 쓰므로 미리 받는다
  function keysOf(q) {
    var req = [], opt = [];
    if (!q) return { req: req, opt: opt };
    if (q._b) req.push(q._b);
    var c = conceptOf(q.objective);
    if (c && c._b) (q.isVariant ? req : opt).push(c._b);
    if (q.isVariant && q.ofQ && q.ofQ._b) opt.push(q.ofQ._b);
    return { req: req, opt: opt };
  }
  function ready(q) { return keysOf(q).req.every(isLoaded); }
  function ensureQ(q) {
    var k = keysOf(q);
    k.opt.forEach(soft);
    return Promise.all(k.req.map(load));
  }
  function conceptReady(cid) { var c = conceptOf(cid); return !c || isLoaded(c._b); }
  function ensureConcept(cid) { var c = conceptOf(cid); return c && c._b ? load(c._b) : Promise.resolve(); }
  // ink.js — {concept: id} 또는 문항 객체
  function ensureDoc(x) {
    if (x && x.concept) return ensureConcept(x.concept);
    return x ? ensureQ(x) : Promise.resolve();
  }
  function prefetch(list) { (list || []).forEach(function (q) { var k = keysOf(q); k.req.concat(k.opt).forEach(soft); }); }

  /* ---------- 기다리는 화면 ---------- */
  function offlineNow() { return typeof navigator === "object" && navigator.onLine === false; }
  function failMsg(what, err) {
    return "⚠ " + what + " 본문을 불러오지 못했습니다(" + String((err && err.message) || err || "알 수 없는 오류") + ") — "
      + (offlineNow() ? "오프라인이고, 이 기기에 아직 받아 두지 않은 " + what + "입니다. " : "")
      + "인터넷 연결을 확인한 뒤 「다시 시도」를 누르세요. 오프라인에서는 이 기기에 받아 둔 " + what + "만 열립니다.";
  }
  function waitHtml(what) { return '<p class="muted lazy-wait" role="status">' + what + " 본문을 불러오는 중…</p>"; }
  function failBox(box, what, err, retry) {
    box.innerHTML = "";
    var w = document.createElement("div"), p = document.createElement("p"), b = document.createElement("button");
    w.className = "syncwarn lazy-fail"; w.setAttribute("role", "alert");
    p.textContent = failMsg(what, err);
    b.type = "button"; b.className = "small"; b.textContent = "다시 시도";
    b.onclick = retry;
    w.appendChild(p); w.appendChild(b); box.appendChild(w);
  }
  // 상자 하나(정리본 · 변형 풀기) — 받는 동안 「불러오는 중」, 받으면 redraw, 못 받으면 안내 + 다시 시도
  function waitBox(box, job, redraw, what) {
    if (!box) return;
    box.innerHTML = waitHtml(what);
    job().then(function () { redraw(); }, function (err) { failBox(box, what, err, function () { waitBox(box, job, redraw, what); }); });
  }
  function waitConcept(box, cid, redraw) { waitBox(box, function () { return ensureConcept(cid); }, redraw, "정리본"); }

  // 문항 화면(app.js renderQuestion 맨 앞) — 몸이 있으면 true(그대로 그린다). 없으면 화면을 「불러오는 중」으로 두고 false,
  // 받은 뒤 redraw(). 그 사이 다른 문항으로 넘어가면(다음 호출) 앞의 것은 그리지 않는다.
  var drawTok = 0;
  function $(id) { return document.getElementById(id); }
  function quizLoading() {
    ["vignette", "question"].forEach(function (id) { var e = $(id); if (e) { e.textContent = ""; e.classList.add("hidden"); } });
    var cd = $("clindata"), ex = $("explanation"), nb = $("nextBtn"), cr = $("confRow"), box = $("options");
    if (cd) cd.innerHTML = "";
    if (ex) { ex.innerHTML = ""; ex.classList.add("hidden"); }
    if (nb) nb.classList.add("hidden");
    if (cr) { cr.innerHTML = ""; cr.classList.add("hidden"); }
    if (box) box.innerHTML = waitHtml("문항");
  }
  function readyQ(deck, pos, redraw) {
    var q = deck && deck[pos], tok = ++drawTok;
    if (!q || ready(q)) { prefetch([q].concat((deck || []).slice(pos + 1, pos + 4))); return true; }
    quizLoading();
    ensureQ(q).then(function () {
      if (tok !== drawTok) return;
      var quiz = $("quiz");
      if (quiz && quiz.classList.contains("hidden")) return;     // 그 사이 나갔다
      redraw();
    }, function (err) {
      if (tok !== drawTok) return;
      var box = $("options");
      if (box) failBox(box, "문항", err, function () { redraw(); });
    });
    return false;
  }

  /* ---------- 오프라인 채우기 — 아직 안 받은 조각을 파싱 없이 캐시에 ---------- */
  var FILL = { state: "idle", done: 0, total: 0, bytes: 0, totalBytes: 0, err: 0, ran: false };
  function allEntries() {
    var m = man(), out = [];
    if (!m) return out;
    Object.keys(m).forEach(function (k) {
      var e = m[k] || {};
      (e.head || []).forEach(function (x) { out.push(x); });
      Object.keys(e.body || {}).forEach(function (b) { out.push(e.body[b]); });
    });
    return out;
  }
  function absUrl(e) { return new URL(e[0] + "?h=" + e[1], location.href).href; }
  function canFill() {
    return !!man() && typeof caches === "object" && typeof fetch === "function" && "serviceWorker" in navigator
      && location.protocol !== "file:";
  }
  function prefLater() { try { return localStorage.getItem(FILL_KEY) === "later"; } catch (e) { return false; } }
  function setPref(v) { try { if (v) localStorage.setItem(FILL_KEY, v); else localStorage.removeItem(FILL_KEY); } catch (e) { /* 이번 화면만 */ } }
  function saveData() {
    var c = navigator.connection;
    return !!(c && (c.saveData || /(^|-)2g$/.test(String(c.effectiveType || ""))));
  }
  async function missing() {
    var cache = await caches.open(CHUNKS), list = allEntries(), want = {}, have = {};
    list.forEach(function (e) { want[new URL(e[0], location.href).pathname] = 1; });
    var keys = await cache.keys();
    var dead = [];
    keys.forEach(function (r) {
      have[r.url] = 1;
      var u = new URL(r.url);
      // 목록에서 빠진 조각(옛 달 통짜 조각 등)은 지운다 — 폰 저장 공간. 같은 파일의 옛 해시는 새 것을 받을 때 sw.js 가 지운다.
      if (/\/q\/[^/]+\.js$/.test(u.pathname) && !/\/q\/manifest\.js$/.test(u.pathname) && !want[u.pathname]) dead.push(r);
    });
    await Promise.all(dead.map(function (r) { return cache.delete(r); }));
    return list.filter(function (e) { return !have[absUrl(e)]; });
  }
  async function fill(force) {
    if (!canFill() || FILL.state === "running" || FILL.state === "checking") return FILL;
    FILL.state = "checking";
    var miss;
    try { miss = await missing(); } catch (e) { FILL.state = "idle"; return FILL; }
    FILL.total = miss.length; FILL.done = 0; FILL.err = 0; FILL.bytes = 0;
    FILL.totalBytes = miss.reduce(function (s, e) { return s + (Number(e[2]) || 0); }, 0);
    if (!miss.length) { FILL.state = "done"; paint(); return FILL; }
    if (!force && (prefLater() || saveData() || offlineNow())) { FILL.state = "ask"; paint(); return FILL; }
    FILL.state = "running"; FILL.ran = true; paint();
    var cache = await caches.open(CHUNKS), i = 0;
    async function worker() {
      while (i < miss.length && FILL.state === "running") {
        var e = miss[i++], url = absUrl(e);
        try {
          var r = await fetch(url);                        // 서비스워커(chunkFirst)가 CHUNKS 에 넣는다 — 파싱하지 않는다
          if (r && r.ok) {
            if (!(await cache.match(url))) await cache.put(url, r); else await r.arrayBuffer();   // 워커가 안 잡았으면 직접
            FILL.bytes += Number(e[2]) || 0;
          } else FILL.err++;
        } catch (x) { FILL.err++; }
        FILL.done++;
        paint();
      }
    }
    await Promise.all([worker(), worker(), worker()]);
    if (FILL.state === "running") FILL.state = FILL.err ? "partial" : "done";
    paint();
    return FILL;
  }
  function mb(n) { return (n / 1048576).toFixed(n < 10485760 ? 1 : 0); }
  function paint() {
    if (typeof document !== "object") return;
    var at = document.querySelector("#setup .setup-sync") || $("setup");
    if (!at) return;
    var el = $("offlineFill");
    var show = FILL.state === "ask" || FILL.state === "running" || FILL.state === "partial" || (FILL.state === "done" && FILL.ran);
    if (!show) { if (el) el.classList.add("hidden"); return; }
    if (!el) {
      el = document.createElement("div");
      el.id = "offlineFill"; el.className = "row offline-fill";
      at.appendChild(el);
    }
    el.classList.remove("hidden");
    el.innerHTML = "";
    var p = document.createElement("p");
    p.className = "muted small";
    var btn = null;
    if (FILL.state === "ask") {
      p.textContent = "오프라인용 문항 · 정리본 본문 " + FILL.total + "조각(압축 전 " + mb(FILL.totalBytes) + " MB)을 아직 이 기기에 받지 않았습니다 — 비행기 모드에서는 받아 둔 것만 열립니다.";
      btn = ["지금 받기", function () { setPref(""); fill(true); }];
    } else if (FILL.state === "running") {
      p.textContent = "오프라인 준비 중 — " + FILL.done + " / " + FILL.total + "조각 · " + mb(FILL.bytes) + " / " + mb(FILL.totalBytes) + " MB(압축 전)";
      btn = ["나중에", function () { setPref("later"); FILL.state = "ask"; paint(); }];
    } else if (FILL.state === "partial") {
      p.textContent = "오프라인 준비: " + FILL.err + "조각을 받지 못했습니다 — 그 문항은 온라인에서만 열립니다.";
      btn = ["다시 시도", function () { fill(true); }];
    } else {
      p.textContent = "✓ 오프라인 준비 끝 — 문항 · 정리본 본문을 이 기기에 모두 받아 두었습니다.";
    }
    el.appendChild(p);
    if (btn) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "small"; b.textContent = btn[0]; b.onclick = btn[1];
      el.appendChild(b);
    }
  }
  // 첫 방문에는 차례와 막 연 정리본을 서비스 워커가 설치되기 전에 읽었을 수 있다.
  // 이때 본 자료만 다시 요청해서 같은 오프라인 캐시에 넣는다. 아직 열지 않은 본문은 받지 않는다.
  var firstPage = typeof navigator === "object" && navigator.serviceWorker && !navigator.serviceWorker.controller;
  function keepShelf() {
    if (!firstPage || !canFill() || !man().concepts) return;
    firstPage = false;
    var sw = navigator.serviceWorker;
    function cacheOpened() {
      var books = man().concepts;
      var entries = (books.head || []).concat(Object.keys(books.body || {}).filter(function (k) { return isLoaded(k) || pending[k]; }).map(entry));
      var urls = ["q/manifest.js"].concat(entries.filter(Boolean).map(absUrl));
      urls.forEach(function (url) {
        if (new URL(url, location.href).origin !== location.origin) return;
        fetch(url).then(function (r) { return r.arrayBuffer(); }).catch(function () {});
      });
    }
    if (sw.controller) cacheOpened();
    else sw.addEventListener("controllerchange", cacheOpened, {once:true});
  }
  function idle(fn) { if (typeof requestIdleCallback === "function") requestIdleCallback(fn, { timeout: 10000 }); else setTimeout(fn, 500); }
  if (typeof window === "object" && window.addEventListener) {
    window.addEventListener("load", function () { setTimeout(function () { idle(function () { fill(false); }); }, 4000); });
    window.addEventListener("online", function () { if (FILL.state === "partial" || FILL.state === "ask") idle(function () { fill(false); }); });
  }

  return {
    mode: function () { return man() ? "lazy" : "full"; },
    isLoaded: isLoaded, ready: ready, readyQ: readyQ, ensureQ: ensureQ, ensureDoc: ensureDoc, prefetch: prefetch,
    conceptReady: conceptReady, ensureConcept: ensureConcept, waitConcept: waitConcept, waitBox: waitBox,
    onBody: function (fn) { if (typeof fn === "function") hooks.push(fn); },
    keepShelf: keepShelf, fill: fill, fillState: function () { return FILL; }, missing: missing,
  };
})();
