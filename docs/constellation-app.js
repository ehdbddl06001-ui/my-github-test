/* constellation-app.js — 「🌌 지식 성좌 · 추론 마인드맵」 화면 (2026-12-11)

   자료: docs/constellation.js (window.MEDKOS_CONSTELLATION — export_constellation_web.py 가 만든다).
   세 가지 보기: 지식 성좌(방향 = 주제 · 반지름 = 추상화 층) · 추상화 사다리(높이 = 층) · 추론 마인드맵(고른 노드를 가운데, 여섯 렌즈를 축으로).
   사실 엣지(실선)와 가설 엣지(점선 · 「가설」)를 섞지 않는다. 내 추론 가지는 localStorage.medkos_constellation 에 두고
   tracks-sync.js 가 암호화해 기기 사이에 맞춘다. 색 값은 style.css 변수만 쓴다.

   2026-12-12 — ① 오답 · 복습 점등: learn-store.js 의 학습 기록을 **읽기만** 해서 임상 단원에 후광을 두르고, 그 단원이 roots 로
   가리키는 기초 기전에 「받치는 오답 단원 수」를 번지게 한다(<cz-wrong-core>). ② 마인드맵: 어떤 노드를 가운데 놓아도 한두 걸음 안의
   렌즈 연결 노드가 렌즈 축에 놓이고, 자유 주제는 글자가 겹치는 노드를 문맥 이웃으로 띄운다. 빈 축에는 렌즈별 물음 둘(모두 열둘).
   ③ 길 잇기: 두 노드 사이의 가장 짧은 길과 걸음마다의 근거(why). */
(function () {
  "use strict";
  var D = window.MEDKOS_CONSTELLATION, E = typeof MEDKOS_CZ3D === "object" ? MEDKOS_CZ3D : null;
  var SYNC = typeof MEDKOS_TRACKS_SYNC === "object" ? MEDKOS_TRACKS_SYNC : null;
  var root = document.getElementById("czRoot");
  if (!root) return;
  if (!D || !E || !D.nodes) {
    root.innerHTML = '<p class="cz-empty">성좌 자료(constellation.js)를 불러오지 못했습니다. 네트워크를 확인한 뒤 새로 고쳐 주세요.</p>';
    return;
  }

  var KEY = "medkos_constellation", NOTE_KEY = "medkos_paper_notes", DRAFT_KEY = "medkos_constellation_draft";
  var KIND_ORDER = ["lens", "math", "basic", "genomics", "structbio", "concept", "paper", "prep", "reasoning", "hyp", "mine", "free"];
  var KIND_NAME = Object.assign({ hyp: "카드의 가설 가지", mine: "내 추론 가지", free: "자유 주제" }, D.kinds || {});
  var KIND_COLOR = { lens: "warn", math: "fig2", basic: "ok", genomics: "teal", structbio: "rose", concept: "acc", paper: "paper", prep: "bad", reasoning: "bad", hyp: "warn", mine: "fig2", free: "ink" };
  var KIND_SHAPE = { lens: "diamond", reasoning: "ring", hyp: "square", mine: "square", free: "ring", prep: "ring" };
  var KIND_R = { lens: 4.6, math: 2.3, basic: 2.3, genomics: 2.5, structbio: 2.5, concept: 2.0, paper: 1.35, prep: 3.4, reasoning: 3.8, hyp: 2.0, mine: 2.2, free: 4.2 };
  var LENS = {}, LENS_KEYS = [];
  (D.lenses || []).forEach(function (l) { LENS[l.key] = l; LENS_KEYS.push(l.key); });
  var MAPS = {};
  (D.maps || []).forEach(function (m) { MAPS[m.id] = m; });
  var MODES = [["sky", "🌌 지식 성좌"], ["ladder", "🪜 추상화 사다리"], ["mind", "🧭 추론 마인드맵"]];
  var Q = E._core, HALF = Math.PI / 2;
  var VIEW_Q = { sky: Q.qMul(Q.qAxis([1, 0, 0], 0.32), Q.qAxis([0, 1, 0], -0.5)), ladder: Q.qAxis([1, 0, 0], 0.28 - HALF), mind: Q.qMul(Q.qAxis([1, 0, 0], 0.42), Q.qAxis([0, 1, 0], -0.62)) };

  var ST = { mode: "sky", core: true, night: false, drawer: false, expanded: new Set(), sel: "", center: "", topic: "", star: false, mine: false, wrong: false, q: "", kinds: {}, draft: {},
             ask: "", path: null, pathFact: true, pathLens: false };
  KIND_ORDER.forEach(function (k) { ST.kinds[k] = true; });

  /* ── 작은 도구 ── */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function rJson(k, fb) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? fb : v; } catch (e) { return fb; } }
  function wJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 못 해도 화면은 돈다 */ } }
  function isObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function h01(s, salt) {                                   // 글자열 → [0, 1) (FNV-1a)
    var h = 2166136261, t = String(salt || "") + "|" + s, i;
    for (i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 100000) / 100000;
  }
  function short(s, n) { s = String(s || ""); return s.length <= n ? s : s.slice(0, n - 1) + "…"; }
  ST.draft = rJson(DRAFT_KEY, {});
  if (!isObj(ST.draft)) ST.draft = {};
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  /* <cz-wrong-core> — 학습 기록 → 목표(cn.*)별 오답 · 복습 지표. DOM 없이 도는 순수 계산(test_constellation.py 가 떼어 시험한다).
     규칙은 docs/learn.js(computeStates · computeSchedule) · pipelines/learning_log.py 와 같다.
       · 오답 = 채점 사건(kind "answer")의 ok 가 거짓. 확신한 오답 = 그때 conf === 3(CLAUDE.md 의 풀이 신호).
       · 미해소(needsReview) = 마지막 오답 **다음 날 이후**에 다른 문항(또는 변형)으로 맞힌 기록이 아직 없다.
       · 다시 풀 날 = 틀린 날 + 간격[0]. 그날 이후 맞히면 한 단계 올라가 그날 + 간격[단계], 마지막 단계를 넘기면 끝. 다시 틀리면 0 단계.
         간격은 medkos_review_steps(없으면 1 · 7 일).
     기록 배열은 읽기만 한다 — 거른 **복사본**을 정렬한다(제자리 정렬 · 수정 금지). 목표는 사건에 적힌 objective(cn.*)만 쓴다. */
  function wzSteps(v) {
    var parts = Array.isArray(v) ? v : String(v == null ? "" : v).replace(/\s/g, "").split(","), out = [], i, n;
    for (i = 0; i < parts.length; i++) {
      if (!/^\d+$/.test(String(parts[i]))) return [1, 7];
      n = parseInt(String(parts[i]), 10);
      if (n < 1 || n > 365) return [1, 7];
      out.push(n);
    }
    return out.length ? out.slice(0, 6) : [1, 7];
  }
  function wzAddDays(day, n) {
    var d = new Date(String(day) + "T00:00:00Z");
    if (isNaN(d.getTime())) return "";
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function wzDay(e) {                                        // 사건의 날(KST) — 앱이 적은 day, 없으면 t 를 KST 로
    if (e && typeof e.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.day)) return e.day;
    var ms = Date.parse(e && e.t);
    return isNaN(ms) ? "" : new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10);
  }
  function wzStats(events, opts) {                           // → { 목표: { wrong, confWrong, answers, lastWrongDay, stage, dueDay, due, needsReview } }
    opts = opts || {};
    var steps = wzSteps(opts.steps), today = opts.today || "", S = {};
    var list = (events || []).filter(function (e) {
      return !!e && e.kind === "answer" && typeof e.objective === "string" && e.objective.indexOf("cn.") === 0;
    }).sort(function (a, b) {                                // filter 가 새 배열을 냈다 — 원본은 그대로다
      var ta = String(a.t || ""), tb = String(b.t || "");
      if (ta !== tb) return ta < tb ? -1 : 1;
      var ea = String(a.eid || ""), eb = String(b.eid || "");
      return ea < eb ? -1 : ea > eb ? 1 : 0;
    });
    list.forEach(function (e) {
      var s = S[e.objective] || (S[e.objective] = { wrong: 0, confWrong: 0, answers: 0, lastWrongDay: "", applied: false, wrongQ: {}, stage: 0, dueDay: "" });
      var day = wzDay(e);
      s.answers++;
      if (!e.ok) {
        s.wrong++;
        if (e.conf === 3) s.confWrong++;
        s.lastWrongDay = day; s.applied = false;
        if (e.qid) s.wrongQ[e.qid] = 1;
        s.stage = 0; s.dueDay = wzAddDays(day, steps[0]);
      } else {
        if (s.wrong && day > s.lastWrongDay && (e.mode === "variant" || !s.wrongQ[e.qid])) s.applied = true;
        if (s.dueDay && day >= s.dueDay) {
          s.stage++;
          s.dueDay = s.stage < steps.length ? wzAddDays(day, steps[s.stage]) : "";
        }
      }
    });
    var out = {};
    Object.keys(S).forEach(function (k) {
      var s = S[k];
      out[k] = { wrong: s.wrong, confWrong: s.confWrong, answers: s.answers, lastWrongDay: s.lastWrongDay, stage: s.stage, dueDay: s.dueDay,
                 due: !!(s.dueDay && today && s.dueDay <= today), needsReview: s.wrong > 0 && !s.applied };
    });
    return out;
  }
  function wzWeak(s) { return !!s && (s.needsReview || s.due); }
  /* 기초 뿌리로 번지기 — roots [[임상 id, 기초 id]…](성좌의 root 엣지). 약점(미해소 · 복습 도래)인 임상 단원을 기초 기전마다 센다. */
  function wzRootHeat(stats, roots) {
    var heat = {};
    (roots || []).forEach(function (r) {
      if (!wzWeak(stats[r[0]])) return;
      var h = heat[r[1]] || (heat[r[1]] = { n: 0, from: [] });
      if (h.from.indexOf(r[0]) < 0) { h.from.push(r[0]); h.n++; }
    });
    Object.keys(heat).forEach(function (k) { heat[k].from.sort(); });
    return heat;
  }
  /* </cz-wrong-core> */

  /* ── 내 추론 가지(이 기기 + 암호화 동기화) ── */
  function loadMine() {
    var m = rJson(KEY, {});
    if (!isObj(m)) m = {};
    if (!isObj(m.br)) m.br = {};
    if (!isObj(m.del)) m.del = {};
    m.v = 1;
    return m;
  }
  function saveMine(m) { wJson(KEY, m); if (SYNC) SYNC.touch("constellation", {}); }
  function myBranches() {
    var m = loadMine();
    return Object.keys(m.br).map(function (id) { return Object.assign({ id: id }, m.br[id]); })
      .filter(function (b) { return b.n && b.t && !(m.del[b.id] && m.del[b.id] > (b.at || "")); })
      .sort(function (a, b) { return a.at < b.at ? -1 : a.at > b.at ? 1 : a.id < b.id ? -1 : 1; });
  }
  function addBranch(nodeId, lens, text) {
    var m = loadMine(), now = new Date().toISOString();
    var id = "b" + now.replace(/\D/g, "").slice(2, 17) + Math.floor(h01(text + now, nodeId) * 1000);
    m.br[id] = { n: nodeId, l: lens, t: text, at: now };
    saveMine(m);
  }
  function removeBranch(id) {
    var m = loadMine();
    delete m.br[id];
    m.del[id] = new Date().toISOString();
    saveMine(m);
  }

  /* ── 모형: 번들의 노드 + 카드의 가설 가지 + 내 가지 + 자유 주제 ── */
  var M = { nodes: [], idx: {}, edges: [], adj: [], padj: [] };
  function rebuild() {
    var nodes = [], idx = {}, edges = [];
    function addNode(n) { idx[n.id] = nodes.length; nodes.push(n); }
    function addEdge(a, b, kind, rel, why) { if (idx[a] !== undefined && idx[b] !== undefined) edges.push({ a: idx[a], b: idx[b], kind: kind, rel: rel, why: why }); }
    D.nodes.forEach(function (n) { addNode(n); });
    (D.maps || []).forEach(function (m) {
      (m.branches || []).forEach(function (b, i) {
        addNode({ id: m.id + "#b" + (i + 1), kind: "hyp", title: b.text, topic: "추론 마인드맵", sub: (LENS[b.lens] || {}).ko || "", tags: [], layer: 4, cluster: "k:reasoning", url: "", _map: m.id, _lens: b.lens });
      });
    });
    var mine = myBranches(), free = {};
    if (ST.center.indexOf("free:") === 0) free[ST.center] = 1;
    mine.forEach(function (b) { if (b.n.indexOf("free:") === 0) free[b.n] = 1; });
    Object.keys(free).sort().forEach(function (fid) {
      addNode({ id: fid, kind: "free", title: fid.slice(5), topic: "자유 주제", sub: "내가 적은 주제", tags: [], layer: 4, cluster: "k:reasoning", url: "" });
    });
    mine.forEach(function (b) {
      if (idx[b.n] === undefined) return;                    // 번들에서 사라진 노드에 달린 가지는 그리지 않는다(자료는 남는다)
      addNode({ id: "mine:" + b.id, kind: "mine", title: b.t, topic: "내 추론 가지", sub: (LENS[b.l] || {}).ko || "", tags: [], layer: 4, cluster: "k:reasoning", url: "", _base: b.n, _lens: b.l, _bid: b.id, _at: b.at });
    });
    D.edges.forEach(function (e) { addEdge(e.a, e.b, e.kind, e.rel, e.why); });
    nodes.forEach(function (n) {
      if (n.kind === "free") {                               // 자유 주제의 문맥 이웃 — 글자가 겹칠 뿐이다(가설 선으로만 잇는다)
        freeContext(n.title, D.nodes).forEach(function (h) {
          addEdge(n.id, h.id, "hypothesis", "context", "겹치는 낱말 「" + h.tok + "」 — 글자 일치일 뿐, 연결 근거가 아니다");
        });
      } else if (n.kind === "hyp") {
        addEdge(n.id, n._map, "hypothesis", "branch", "이 카드의 「검증 안 된 추측」 한 줄");
        addEdge(n.id, "lens:" + n._lens, "hypothesis", "lens", "가설 가지의 렌즈");
      } else if (n.kind === "mine") {
        addEdge(n.id, n._base, "hypothesis", "mine", "내가 적은 추론 가지(검증 전)");
        if (LENS[n._lens]) addEdge(n.id, "lens:" + n._lens, "hypothesis", "lens", "내 가지의 렌즈");
      }
    });
    var adj = nodes.map(function () { return []; });
    edges.forEach(function (e, k) { adj[e.a].push(k); adj[e.b].push(k); });
    var padj = nodes.map(function () { return []; });       // 길 찾기용 이웃표(엣지 순서 = 결정론)
    edges.forEach(function (e, k) {
      var hyp = e.kind === "hypothesis";
      padj[e.a].push({ to: e.b, e: k, hyp: hyp }); padj[e.b].push({ to: e.a, e: k, hyp: hyp });
    });
    M = { nodes: nodes, idx: idx, edges: edges, adj: adj, padj: padj };
    if (WZ.loaded) refreshWrong();
    view.setData(nodes.map(function (n) {
      var r = KIND_R[n.kind] || 2;
      if (n.kind === "paper" && n.citations) r += Math.min(1.6, Math.log(1 + n.citations) / 5);
      return { r: r, core: n.tier === "core", c: KIND_COLOR[n.kind] || "mute", shape: n.kind === "paper" && n.landmark ? "star" : (KIND_SHAPE[n.kind] || "dot"),
               label: short(n.title, 30), big: n.kind === "lens" || n.kind === "free" };
    }), edges.map(function (e) { return { a: e.a, b: e.b, hyp: e.kind === "hypothesis" }; }));
  }
  function nodeOf(id) { var i = M.idx[id]; return i === undefined ? null : M.nodes[i]; }

  /* ── 자리 ── */
  function axisOf(k) { return (LENS[k] && LENS[k].axis) || [0, 0, 0]; }
  function perp(ax) {                                        // 축에 수직인 두 방향
    var a = Math.abs(ax[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    var e1 = [a[1] * ax[2] - a[2] * ax[1], a[2] * ax[0] - a[0] * ax[2], a[0] * ax[1] - a[1] * ax[0]];
    var l = Math.sqrt(e1[0] * e1[0] + e1[1] * e1[1] + e1[2] * e1[2]) || 1;
    e1 = [e1[0] / l, e1[1] / l, e1[2] / l];
    return [e1, [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]]];
  }
  function around(ax, along, rad, i, n, salt) {              // 축 위 along 지점 둘레의 작은 원 위 i 번째
    var p = perp(ax), ang = Math.PI * 2 * (i + h01(salt, "ang") * 0.3) / Math.max(1, n), c = Math.cos(ang) * rad, s = Math.sin(ang) * rad;
    return [ax[0] * along + p[0][0] * c + p[1][0] * s, ax[1] * along + p[0][1] * c + p[1][1] * s, ax[2] * along + p[0][2] * c + p[1][2] * s];
  }
  function skyPos(n) {
    if (n.kind === "free") { return [(h01(n.id, "x") - 0.5) * 12, (h01(n.id, "y") - 0.5) * 12, (h01(n.id, "z") - 0.5) * 12]; }
    if (n.kind === "hyp" || n.kind === "mine") {
      var base = nodeOf(n.kind === "hyp" ? n._map : n._base), b = base ? skyPos(base) : [0, 0, 0], ax = axisOf(n._lens);
      return [b[0] + ax[0] * 9 + (h01(n.id, "x") - 0.5) * 7, b[1] + ax[1] * 9 + (h01(n.id, "y") - 0.5) * 7, b[2] + ax[2] * 9 + (h01(n.id, "z") - 0.5) * 7];
    }
    return [n.x, n.y, n.z];
  }
  var LADDER_R = 128, LADDER_GAP = 46;
  function ladderPos(n) {
    var p = skyPos(n), l = Math.sqrt(p[0] * p[0] + p[1] * p[1] + p[2] * p[2]) || 1, dz = p[2] / l;
    var r = Math.sqrt(Math.max(0, (1 - dz) / 2)), h = Math.sqrt(p[0] * p[0] + p[1] * p[1]) || 1;   // 구면의 방향 → 원판(같은 넓이 사상)
    var z = ((n.layer == null ? 4 : n.layer) - 2) * LADDER_GAP + (h01(n.id, "lz") - 0.5) * 10;
    if (n.kind === "hyp" || n.kind === "mine") z += 9;
    return [p[0] / h * r * LADDER_R, p[1] / h * r * LADDER_R, z];
  }
  var REF_ID = /paper-\d{4}-\d{4}|cn\.[a-z0-9-]+\.[a-z0-9-]+\.[a-z0-9-]+|genomics-(?:ch|p)\d{2}|ailab-basics-\d{2}|paper-prep-\d{2}|rs-\d{4}-\d{4}|sb-(?:mod|case)-\d{2}|sb-run-\d{4}-\d{4}/g;
  /* 어떤 노드가 어느 렌즈에 닿아 있는가 — 렌즈 꼭짓점과 이어진 엣지(math_lenses · 7단계 수학 카드 · 렌즈 낱말 · 본문의 렌즈 언급). */
  function lensesOf(i) {
    var out = [];
    (M.adj[i] || []).forEach(function (k) {
      var e = M.edges[k], o = M.nodes[e.a === i ? e.b : e.a];
      if (o.kind === "lens" && out.indexOf(o.id.slice(5)) < 0) out.push(o.id.slice(5));
    });
    return out;
  }
  function neighborsOf(i) {                                  // 렌즈 꼭짓점 · 가지 노드를 뺀 이웃(엣지 순서 그대로)
    var out = [];
    (M.adj[i] || []).forEach(function (k) {
      var e = M.edges[k], j = e.a === i ? e.b : e.a, o = M.nodes[j];
      if (o.kind !== "lens" && o.kind !== "hyp" && o.kind !== "mine" && out.indexOf(j) < 0) out.push(j);
    });
    return out;
  }
  var MIND = { axis: {}, far: {} }, AXIS_NEAR = 8, AXIS_FAR = 6;
  function mindLayout(centerId) {
    var pos = {}, used = {};
    if (MIND.center !== centerId) ST.expanded.clear();
    MIND = { center: centerId, axis: {}, far: {}, children: {} };
    function put(id, p) { if (M.idx[id] !== undefined && !used[id]) { used[id] = 1; pos[id] = p; } }
    LENS_KEYS.forEach(function (k) { var a = axisOf(k); put("lens:" + k, [a[0] * 92, a[1] * 92, a[2] * 92]); MIND.axis[k] = []; });
    var c = nodeOf(centerId);
    if (!c) return pos;
    put(centerId, [0, 0, 0]);
    var m = MAPS[centerId], ci = M.idx[centerId];
    var hop1 = neighborsOf(ci), hop2 = [], seen = {};
    seen[ci] = 1;
    hop1.forEach(function (j) { seen[j] = 1; });
    hop1.forEach(function (j) { neighborsOf(j).forEach(function (j2) { if (!seen[j2]) { seen[j2] = 1; hop2.push(j2); } }); });
    var taken = {};                                          // 렌즈가 여럿인 노드는 먼저 오는 렌즈 축 하나에만
    LENS_KEYS.forEach(function (k) {
      var ax = axisOf(k), inner = [], far = [], outer = [];
      if (m && m.lensText && m.lensText[k]) {
        (m.lensText[k].match(REF_ID) || []).forEach(function (id) { if (inner.indexOf(id) < 0 && id !== centerId && M.idx[id] !== undefined) inner.push(id); });
      }
      inner.forEach(function (id) { taken[id] = 1; });
      hop1.forEach(function (j) {                            // 한 걸음 — 가운데와 바로 이어지고 이 렌즈에 닿은 노드
        var id = M.nodes[j].id;
        if (!taken[id] && inner.length < AXIS_NEAR && lensesOf(j).indexOf(k) >= 0) { taken[id] = 1; inner.push(id); }
      });
      hop2.forEach(function (j) {                            // 두 걸음 — 이웃의 이웃 가운데 이 렌즈에 닿은 노드(조금 더 바깥)
        var id = M.nodes[j].id;
        if (!taken[id] && far.length < AXIS_FAR && lensesOf(j).indexOf(k) >= 0) { taken[id] = 1; far.push(id); }
      });
      M.nodes.forEach(function (n) {
        if (n.kind === "hyp" && n._map === centerId && n._lens === k) outer.push(n.id);
        if (n.kind === "mine" && n._base === centerId && n._lens === k) outer.push(n.id);
      });
      inner.forEach(function (id, i) { put(id, around(ax, 52, 17, i, inner.length, id)); });
      far.forEach(function (id, i) { put(id, around(ax, 71, 12, i, far.length, id)); });
      outer.forEach(function (id, i) { put(id, around(ax, 122, 15 + outer.length, i, outer.length, id)); });
      MIND.axis[k] = inner.concat(far);
      far.forEach(function (id) { MIND.far[id] = 1; });
    });
    var rest = [];
    (M.adj[M.idx[centerId]] || []).forEach(function (k) {
      var e = M.edges[k], other = M.nodes[e.a === M.idx[centerId] ? e.b : e.a];
      if (!used[other.id] && rest.indexOf(other.id) < 0) rest.push(other.id);
    });
    var tilt = [0.577, 0.577, 0.577];
    rest.slice(0, 28).forEach(function (id, i, arr) { put(id, around(tilt, 0, 30 + arr.length * 0.6, i, arr.length, id)); });
    // 첫 배치에서 이미 보이는 노드는 옮기지 않는다. 두 가지가 공유한 이웃도 한 번만 그린다.
    Object.keys(pos).forEach(function (id) {
      if (id === centerId || id.startsWith("lens:")) return;
      MIND.children[id] = neighborsOf(M.idx[id]).map(function (j) { return M.nodes[j].id; }).filter(function (v) { return !used[v]; });
    });
    Object.keys(MIND.children).forEach(function (id) {
      if (!ST.expanded.has(id)) return;
      var p = pos[id], len = Math.hypot.apply(null, p) || 1, axis = p.map(function (x) { return x / len; });
      MIND.children[id].forEach(function (v, i, list) {
        put(v, around(axis, len + 24, 9 + 3 * Math.sqrt(list.length), i, list.length, v));
      });
    });
    return pos;
  }

  /* ── 거르기 · 찾기 ── */
  function myNoteIds() {
    var out = {}, notes = rJson(NOTE_KEY, {});
    if (isObj(notes)) Object.keys(notes).forEach(function (k) { if (notes[k] && String(notes[k].text || "").trim()) out[k] = 1; });
    myBranches().forEach(function (b) { out[b.n] = 1; out["mine:" + b.id] = 1; });
    return out;
  }
  function passes(n, mineIds, nearby) {
    if (n.id === ST.sel) return true;
    if (n.kind === "lens") return true;
    if (!ST.kinds[n.kind]) return false;
    if (n.kind === "hyp") return ST.sel === n._map;          // 카드의 가설 가지는 그 카드를 골랐을 때만
    if (ST.topic && n.topic !== ST.topic && n.kind !== "mine" && n.kind !== "free") return false;
    if (ST.star && n.kind === "paper" && !n.landmark) return false;
    if (ST.mine && !mineIds[n.id]) return false;
    if (ST.core && n.tier === "ambient" && !nearby.has(n.id) && !mineIds[n.id] && !WZ.show[n.id]) return false;
    if (ST.wrong && !WZ.show[n.id]) return false;            // 「오답 · 복습 지도」 — 약점 단원과 그 뿌리 · 논문 · 구조화학만
    return true;
  }
  function searchHits() {
    var terms = ST.q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return null;
    var out = [];
    M.nodes.forEach(function (n, i) {
      var hay = (n.id + " " + n.title + " " + (n.topic || "") + " " + (n.sub || "") + " " + (n.tags || []).join(" ")).toLowerCase();
      if (terms.every(function (t) { return hay.indexOf(t) >= 0; })) out.push(i);
    });
    return out;
  }

  /* ── 오답 · 복습 기록(읽기 전용) → 성좌의 후광 ──
     learn-store.js 의 메모리 캐시(events())를 읽기만 한다. 임상 단원(concept)에는 후광, 그 단원이 roots 로 가리키는 기초 기전에는
     「받치는 오답 단원 수」가 번진다. 기록이 없으면 아무것도 켜지 않고 안내만 띄운다. */
  var STORE = typeof MEDKOS_LEARN_STORE === "object" && MEDKOS_LEARN_STORE ? MEDKOS_LEARN_STORE : null;
  var WZ = { loaded: false, stats: {}, heat: {}, weak: [], show: {}, answers: 0, offMap: 0, notes: 0 };
  var NO_LOG = "퀴즈 탭에서 기록을 동기화하면 오답 성좌가 켜집니다";
  function kstToday() { return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10); }
  function wrongNoteCount() {                                // 오답노트(wrong_<시험>)의 문항 수 — 학습 기록이 비었을 때 안내에만 쓴다
    var n = 0, i, k;
    try {
      for (i = 0; i < localStorage.length; i++) {
        k = localStorage.key(i);
        if (!/^(?:medkos_)?wrong_(?!removed_)[a-z0-9_]+$/.test(k || "")) continue;
        var m = rJson(k, null);
        if (isObj(m)) n += Object.keys(m).length;
      }
    } catch (e) { /* 저장소를 못 읽으면 0 */ }
    return n;
  }
  function refreshWrong() {
    var evs = [], steps = null;
    try { evs = STORE ? STORE.events() || [] : []; } catch (e) { evs = []; }
    try { steps = localStorage.getItem("medkos_review_steps"); } catch (e) { steps = null; }
    WZ.stats = wzStats(evs, { today: kstToday(), steps: steps });
    var roots = [];
    D.edges.forEach(function (e) { if (e.rel === "root") roots.push([e.a, e.b]); });
    WZ.heat = wzRootHeat(WZ.stats, roots);
    WZ.answers = 0; WZ.offMap = 0;
    var weak = [];
    Object.keys(WZ.stats).forEach(function (id) {
      var s = WZ.stats[id];
      WZ.answers += s.answers;
      if (!wzWeak(s)) return;
      if (M.idx[id] === undefined) WZ.offMap++; else weak.push(id);
    });
    weak.sort(function (a, b) {
      var x = WZ.stats[a], y = WZ.stats[b];
      return y.confWrong - x.confWrong || y.wrong - x.wrong || (a < b ? -1 : 1);
    });
    WZ.weak = weak;
    var show = {};
    weak.forEach(function (id) {                             // 「오답 · 복습 지도」 — 약점 단원 + 그 기초 뿌리 · 관련 논문 · 구조화학 케이스(한 걸음)
      var i = M.idx[id];
      show[id] = 1;
      (M.adj[i] || []).forEach(function (k) {
        var e = M.edges[k], o = M.nodes[e.a === i ? e.b : e.a];
        if ((e.rel === "root" && e.b !== i) || (o.kind === "paper" && e.rel === "related") || o.kind === "structbio") show[o.id] = 1;
      });
    });
    WZ.show = show;
    WZ.notes = WZ.answers ? 0 : wrongNoteCount();
    WZ.loaded = true;
  }
  function wrongMarks() {
    var m = {};
    WZ.weak.forEach(function (id) {
      var s = WZ.stats[id];
      m[M.idx[id]] = { c: s.needsReview ? "bad" : "warn", ring: s.confWrong > 0 ? 2 : 1 };
    });
    Object.keys(WZ.heat).forEach(function (id) {
      var i = M.idx[id];
      if (i === undefined) return;
      m[i] = { c: m[i] ? m[i].c : "warn", ring: m[i] ? m[i].ring : 1, badge: WZ.heat[id].n };
    });
    return m;
  }
  function stateKo(s) {
    if (!s || !s.wrong) return "오답 기록 없음";
    var bits = [s.needsReview ? "미해소 — 다음 날 이후 다른 문항으로 맞힌 기록이 아직 없다" : "해소 — 다음 날 이후 다른 문항으로 맞혔다"];
    if (s.dueDay) bits.push("다시 풀 날 " + s.dueDay + (s.due ? "(됐다)" : ""));
    else bits.push("간격 복습 끝");
    return bits.join(" · ");
  }
  function goList(ids) {
    return '<ul class="cz-edges">' + ids.map(function (id) {
      var o = nodeOf(id), s = WZ.stats[id];
      if (!o) return "";
      return '<li><button type="button" class="cz-go" data-go="' + esc(id) + '"><span class="cz-dot" data-c="' + KIND_COLOR[o.kind] + '"></span>' + esc(short(o.title, 60)) + "</button>" +
        (s ? '<span class="cz-why">오답 ' + s.wrong + (s.confWrong ? " · 확신한 오답 " + s.confWrong : "") + (s.due ? " · 복습할 날이 됐다" : "") + "</span>" : "") + "</li>";
    }).join("") + "</ul>";
  }
  function wrongSummary() {                                  // 아무 것도 고르지 않았을 때 오른쪽 칸에
    if (!WZ.loaded) return "";
    if (!WZ.answers) {
      return '<h3>오답 · 복습</h3><p><span class="cz-badge">' + NO_LOG + "</span></p>" +
        '<p class="cz-why">이 기기에 「목표가 적힌 풀이 기록」이 아직 없다' + (WZ.notes ? "(오답노트에는 " + WZ.notes + "문항이 있지만, 성좌는 학습 기록만 읽는다)" : "") + ".</p>";
    }
    var heatIds = Object.keys(WZ.heat).filter(function (id) { return nodeOf(id); }).sort(function (a, b) { return WZ.heat[b].n - WZ.heat[a].n || (a < b ? -1 : 1); });
    var conf = WZ.weak.filter(function (id) { return WZ.stats[id].confWrong > 0; }).length, due = WZ.weak.filter(function (id) { return WZ.stats[id].due; }).length;
    var html = '<h3>오답 · 복습 <span class="cz-n">' + WZ.weak.length + '</span></h3><p class="cz-meta">미해소 · 복습할 단원 ' + WZ.weak.length + " · 복습할 날이 된 것 " + due +
      " · 확신한 오답이 있는 것 " + conf + " · 받치는 기초 기전 " + heatIds.length + (WZ.offMap ? " · 성좌에 없는 목표 " + WZ.offMap : "") + "</p>";
    if (!WZ.weak.length) return html + '<p class="cz-why">지금 켤 단원이 없다 — 틀린 것을 다음 날 이후 다른 문항으로 다 맞혔다.</p>';
    html += '<p class="cz-why"><span class="cz-ring one"></span> 미해소 · 복습 도래 <span class="cz-ring two"></span> 확신한 오답 · 기초 기전 옆의 수 = 받치는 오답 단원 수</p>' + goList(WZ.weak.slice(0, 12));
    if (WZ.weak.length > 12) html += '<p class="cz-why">… 그 밖에 ' + (WZ.weak.length - 12) + "개 — 「🔥 오답·복습 지도」로 모아 본다</p>";
    if (heatIds.length) {
      html += "<h3>여러 오답을 받치는 기초 기전</h3>" + '<ul class="cz-edges">' + heatIds.slice(0, 8).map(function (id) {
        var o = nodeOf(id);
        return '<li><button type="button" class="cz-go" data-go="' + esc(id) + '"><span class="cz-dot" data-c="' + KIND_COLOR[o.kind] + '"></span>' + esc(short(o.title, 60)) +
          '</button><span class="cz-why">오답 · 복습 단원 ' + WZ.heat[id].n + "개가 이 기전을 뿌리로 둔다</span></li>";
      }).join("") + "</ul>";
    }
    return html;
  }
  function wrongHtml(n) {                                    // 고른 노드(정리본 · 기초 기전)의 오답 · 복습 칸
    if (n.id.indexOf("cn.") !== 0) return "";
    var s = WZ.stats[n.id], h = WZ.heat[n.id], i = M.idx[n.id], roots = [];
    (M.adj[i] || []).forEach(function (k) { var e = M.edges[k]; if (e.rel === "root" && e.a === i) roots.push(M.nodes[e.b].id); });
    var html = "<h3>오답 · 복습" + (wzWeak(s) ? ' <span class="cz-badge bad">' + (s.confWrong ? "확신한 오답" : s.needsReview ? "미해소" : "복습할 날") + "</span>" : "") + "</h3>";
    if (!WZ.answers) html += '<p><span class="cz-badge">' + NO_LOG + "</span></p>";
    else if (s) html += '<p class="cz-meta">오답 ' + s.wrong + "회 · 확신한 오답 " + s.confWrong + "회 · 풀이 " + s.answers + "회" + (s.lastWrongDay ? " · 마지막 오답 " + esc(s.lastWrongDay) : "") + "</p><p>" + esc(stateKo(s)) + "</p>";
    else html += '<p class="cz-why">이 단원을 푼 기록이 없다(목표가 적힌 풀이만 센다).</p>';
    if (roots.length) html += '<p class="cz-why">기초 뿌리 — 이 단원이 딛고 선 기전</p>' + goList(roots);
    if (h) html += '<p class="cz-why">이 기전이 받치는 오답 · 복습 단원 ' + h.n + "개</p>" + goList(h.from);
    html += '<div class="cz-actions"><a class="cz-btn" href="index.html?concept=' + encodeURIComponent(n.id) + '">🧠 이 개념 복습/변형 풀기</a>' +
      '<a class="cz-btn" href="index.html?view=shelf">✍ 학습서 필기</a></div>';
    return html;
  }

  /* ── 렌즈로 묻기(소크라테스식 물음 — 렌즈마다 둘, 모두 열둘). {t} 자리에 가운데 노드의 제목이 들어간다 ── */
  var LENS_ASK = {
    geometry: ["「{t}」에서 모양 · 거리 · 각도로 잴 수 있는 것은 무엇이고, 그 거리가 가까우면 무엇이 닮는가?",
               "「{t}」 — 어떤 좌표계(틀)로 보면 가장 단순해지는가? 틀을 바꿔도 변하지 않는 양은 무엇인가?"],
    algebra: ["「{t}」에서 결과를 바꾸지 않는 변환(대칭)은 무엇이고, 그 대칭이 깨지면 무엇이 달라지는가?",
              "「{t}」의 두 단계를 이어 붙일 때 순서를 바꾸면 결과가 달라지는가(교환되지 않는가)?"],
    topology: ["「{t}」에서 조금씩 변형해도 끊기지 않고 남는 것은 무엇인가 — 고리 · 구멍 · 이어진 덩어리로 세면?",
               "「{t}」에서 연속으로는 건널 수 없는 경계(상태가 뚝 바뀌는 자리)는 어디인가?"],
    graph: ["「{t}」에서 무엇을 점으로, 무엇을 선으로 놓으면 되는가 — 허브와 병목은 어디인가?",
            "「{t}」의 그물에서 선 하나를 끊으면 전체가 갈라지는 다리는 무엇인가?"],
    prob_info: ["「{t}」에서 관측 하나가 불확실성을 얼마나 줄이는가 — 사전확률이 사후확률로 어떻게 바뀌는가?",
                "「{t}」에서 함께 변하는 두 변수는 직접 이어진 것인가, 셋째 변수를 거친 간접 상관인가?"],
    dynamics: ["「{t}」에서 시간이 흐르면 상태는 어디로 가는가 — 안정한 평형과 되먹임 고리(양성 · 음성)는 무엇인가?",
               "「{t}」에서 어느 값이 문턱을 넘으면 거동이 질적으로 바뀌는가(분기 · 발진 · 폭주)?"]
  };
  function askText(k, i) {
    var c = nodeOf(ST.center), q = (LENS_ASK[k] || [])[i] || "";
    return q.replace("{t}", short(c ? c.title : "이 주제", 40));
  }
  function askHtml(n) {
    if (ST.mode !== "mind" || !nodeOf(ST.center)) return "";
    var open = n.kind === "lens" ? n.id.slice(5) : ST.ask;
    var html = '<h3>렌즈로 묻기</h3><p class="cz-why">렌즈를 누르면 물음 둘이 나온다. 축 위에 놓인 노드 수가 옆에 적힌다 — 빈 렌즈가 아직 안 본 각도다.</p><div class="cz-asks">' +
      LENS_KEYS.map(function (k) {
        var cnt = (MIND.axis[k] || []).length;
        return '<button type="button" class="cz-ask" data-lensask="' + k + '" aria-expanded="' + (open === k) + '">' + esc(LENS[k].ko) + ' <span class="cz-n">' + (cnt || "빈 축") + "</span></button>";
      }).join("") + "</div>";
    if (open && LENS_ASK[open]) {
      html += '<ul class="cz-askq">' + LENS_ASK[open].map(function (_, i) {
        return "<li>" + esc(askText(open, i)) + ' <button type="button" data-ask="' + open + "|" + i + '">이 물음으로 가지 추가</button></li>';
      }).join("") + "</ul>";
    }
    return html;
  }

  /* ── 자유 주제의 문맥 이웃 — 제목 · 태그 · 주제의 낱말이 겹치는 노드(글자 일치) ── */
  var FREE_STOP = { "그리고": 1, "에서": 1, "으로": 1, "the": 1, "and": 1, "for": 1, "with": 1, "of": 1, "in": 1 };
  function freeTokens(title) {
    var out = [];
    String(title || "").toLowerCase().split(/[^0-9a-z가-힣]+/).forEach(function (w) {
      if (/^[가-힣]{3,}$/.test(w)) w = w.replace(/(?:에서|으로|의|은|는|이|가|을|를|과|와|에|도|로)$/, "");   // 조사 하나를 뗀다
      if (w.length < 2 || (/^[a-z0-9]+$/.test(w) && w.length < 3) || FREE_STOP[w]) return;
      if (out.indexOf(w) < 0) out.push(w);
    });
    return out;
  }
  function freeStem(w) {                                     // 「패혈증」 → 「패혈」: 병 이름 끝 글자 하나를 떼어 「패혈 쇼크」 같은 이웃도 잡는다
    return /^[가-힣]{3,}$/.test(w) && /[증염병암성형]$/.test(w) ? w.slice(0, -1) : "";
  }
  function freeContext(title, nodes) {                       // → [{ id, tok, score }…] 점수 높은 순 12개까지. 글자 일치일 뿐 — 근거가 아니다
    var toks = freeTokens(title), hits = [];
    if (!toks.length) return hits;
    nodes.forEach(function (n) {
      if (n.kind === "lens") return;
      var t1 = String(n.title || "").toLowerCase(), t2 = (n.tags || []).join(" ").toLowerCase(), t3 = (String(n.topic || "") + " " + String(n.sub || "")).toLowerCase();
      var score = 0, first = "";
      toks.forEach(function (w) {
        var got = t1.indexOf(w) >= 0 ? 3 : t2.indexOf(w) >= 0 ? 2 : t3.indexOf(w) >= 0 ? 1 : 0, hit = w, st;
        if (!got && (st = freeStem(w))) { got = t1.indexOf(st) >= 0 ? 2 : t2.indexOf(st) >= 0 ? 1 : 0; hit = st; }
        if (got && !first) first = hit;
        score += got;
      });
      if (score >= 2) hits.push({ id: n.id, tok: first, score: score });
    });
    hits.sort(function (a, b) { return b.score - a.score || (a.id < b.id ? -1 : 1); });
    return hits.slice(0, 12);
  }

  /* ── 두 노드 사이의 가장 짧은 길(숨은 다리) ── */
  var PATH = null;
  function computePath() {
    PATH = null;
    if (!ST.path) return;
    var a = M.idx[ST.path.from], b = M.idx[ST.path.to];
    if (a === undefined || b === undefined) { ST.path = null; return; }
    var block = {};
    if (!ST.pathLens) M.nodes.forEach(function (n, i) { if (n.kind === "lens") block[i] = 1; });   // 렌즈 꼭짓점은 수십 개를 한꺼번에 잇는다 — 기본은 다리로 쓰지 않는다
    PATH = Q.shortestPath(M.padj, a, b, { factOnly: ST.pathFact, block: block }) || { nodes: [], edges: [], none: true };
  }
  function pathHits(q) {
    var terms = String(q || "").toLowerCase().split(/\s+/).filter(Boolean), out = [];
    if (!terms.length) return "";
    M.nodes.forEach(function (n) {
      if (out.length >= 8 || n.id === ST.sel || n.kind === "hyp" || n.kind === "mine") return;
      var hay = (n.id + " " + n.title + " " + (n.topic || "") + " " + (n.tags || []).join(" ")).toLowerCase();
      if (terms.every(function (t) { return hay.indexOf(t) >= 0; })) out.push(n);
    });
    if (!out.length) return '<li class="cz-why">맞는 노드가 없다</li>';
    return out.map(function (o) {
      return '<li><button type="button" class="cz-go" data-pathto="' + esc(o.id) + '"><span class="cz-dot" data-c="' + KIND_COLOR[o.kind] + '"></span>' + esc(short(o.title, 60)) +
        '</button><span class="cz-why">' + esc(KIND_NAME[o.kind] || "") + (o.topic ? " · " + esc(o.topic) : "") + "</span></li>";
    }).join("");
  }
  function pathHtml(n) {
    var html = "<h3>🔗 다른 노드와 길 잇기</h3>";
    if (ST.path && PATH) {
      var A = nodeOf(ST.path.from), B = nodeOf(ST.path.to);
      html += '<p class="cz-meta">' + esc(short(A.title, 30)) + " → " + esc(short(B.title, 30)) + " · " +
        (PATH.none ? "길 없음" : PATH.edges.length + "걸음") + " · " + (ST.pathFact ? "사실 연결만" : "가설 포함") + "</p>";
      if (PATH.none) {
        html += '<p class="cz-why">' + (ST.pathFact ? "저장소 근거(사실 연결)만으로는 이어지지 않는다 — 「사실 연결만」을 끄면 가설 가지까지 타고 찾는다." : "가설 가지를 타도 이어지지 않는다.") +
          (ST.pathLens ? "" : " 렌즈 꼭짓점을 거치게 하면 더 넓게 찾는다.") + "</p>";
      } else {
        html += '<ol class="cz-path">';
        PATH.nodes.forEach(function (i, k) {
          var o = M.nodes[i];
          html += '<li><button type="button" class="cz-go" data-go="' + esc(o.id) + '"><span class="cz-dot" data-c="' + KIND_COLOR[o.kind] + '"></span>' + esc(short(o.title, 60)) + "</button>";
          if (k < PATH.edges.length) {
            var e = M.edges[PATH.edges[k]];
            html += '<span class="cz-hop">↓ ' + esc(e.why || e.rel || "") + (e.kind === "hypothesis" ? ' <span class="cz-badge hyp">가설</span>' : "") + "</span>";
          }
          html += "</li>";
        });
        html += "</ol>";
        if (ST.mode === "mind") html += '<p class="cz-why">길은 「지식 성좌」 · 「추상화 사다리」 보기에서 밝게 보인다.</p>';
      }
      html += '<div class="cz-actions"><button type="button" data-act="pathclear">길 지우기</button></div>';
    }
    html += '<label class="cz-pathq">도착 노드 찾기 <input type="search" id="czPathQ" placeholder="제목 · id · 태그" aria-label="길의 도착 노드 찾기" /></label>' +
      '<div class="cz-pathopt"><label><input type="checkbox" id="czPathFact"' + (ST.pathFact ? " checked" : "") + " /> 사실 연결만</label>" +
      '<label><input type="checkbox" id="czPathLens"' + (ST.pathLens ? " checked" : "") + " /> 렌즈 꼭짓점을 거쳐도 된다</label></div>" +
      '<ul class="cz-edges" id="czPathHits"></ul>' +
      '<p class="cz-why">「' + esc(short(n.title, 24)) + "」 에서 고른 노드까지 가장 적은 걸음의 길을 찾아, 걸음마다 왜 이어지는지를 적는다.</p>";
    return html;
  }

  /* ── 그리기 ── */
  var view = E.create(document.getElementById("czCanvas"), { onSelect: function (i) { select(i >= 0 ? M.nodes[i].id : "", false); }, onHover: onHover });
  var lastMode = "";
  function circle(z, r) {
    var pts = [], i;
    for (i = 0; i < 48; i++) pts.push([Math.cos(Math.PI * 2 * i / 48) * r, Math.sin(Math.PI * 2 * i / 48) * r, z]);
    return pts;
  }
  function apply(animate, keepBar) {
    var pos = [], on = [], guides = [], mineIds = myNoteIds(), fit = ST.mode !== lastMode;
    computePath();
    var hits = searchHits(), map = null;
    if (hits) { map = {}; hits.forEach(function (i) { map[i] = 1; }); }
    if (ST.mode === "mind") {
      var center = ST.center || ST.sel || ((D.maps || [])[0] || {}).id || "";
      if (center && !nodeOf(center)) center = "";
      ST.center = center;
      var mp = mindLayout(center);
      M.nodes.forEach(function (n, i) { on[i] = mp[n.id] !== undefined; pos[i] = mp[n.id] || skyPos(n); });
      LENS_KEYS.forEach(function (k) { var a = axisOf(k); guides.push({ pts: [[0, 0, 0], [a[0] * 92, a[1] * 92, a[2] * 92]] }); });
    } else {
      var nearby = new Set((hits || []).map(function (i) { return M.nodes[i].id; }));
      M.nodes.forEach(function (n, i) {
        if (n.id === ST.sel || mineIds[n.id] || wzWeak(WZ.stats[n.id]))
          neighborsOf(i).forEach(function (j) { nearby.add(M.nodes[j].id); });
      });
      M.nodes.forEach(function (n, i) { on[i] = passes(n, mineIds, nearby); pos[i] = ST.mode === "ladder" ? ladderPos(n) : skyPos(n); });
      if (PATH && !PATH.none) PATH.nodes.forEach(function (i) { on[i] = true; });   // 길 위의 점은 거르기와 상관없이 보인다
      if (ST.mode === "ladder") {
        (D.layers || []).forEach(function (name, l) {
          var z = (l - 2) * LADDER_GAP;
          guides.push({ pts: circle(z, LADDER_R + 6), closed: true, label: l + " · " + name, at: [0, -(LADDER_R + 20), z] });
        });
      } else {
        var visible = new Set(M.nodes.filter(function (_, i) { return on[i]; }).map(function (n) { return n.cluster; }));
        (D.clusters || []).forEach(function (c) { if (visible.has(c.id) && c.label && c.id !== "lens") guides.push({ label: c.label, at: [c.x, c.y, c.z] }); });
      }
    }
    view.setNight(ST.night);
    view.setGuides(guides);
    view.setLayout(pos, on, { animate: animate, fit: fit, q: VIEW_Q[ST.mode] });
    lastMode = ST.mode;
    view.setMatches(map);
    view.setMarks(WZ.loaded ? wrongMarks() : null);
    view.setPath(PATH && !PATH.none ? PATH : null);
    view.select(ST.sel && M.idx[ST.sel] !== undefined ? M.idx[ST.sel] : -1);
    if (!keepBar) renderBar();
    renderSide(hits);
  }

  function select(id, focus) {
    ST.sel = id && nodeOf(id) ? id : "";
    if (ST.path && (!ST.sel || !PATH || (PATH.none ? ST.sel !== ST.path.from : PATH.nodes.indexOf(M.idx[ST.sel]) < 0))) ST.path = null;   // 길 밖으로 나가면 길을 지운다
    if (ST.mode === "mind" && ST.sel && ST.sel !== ST.center && !view.isOn(M.idx[ST.sel])) ST.center = ST.sel;   // 안 보이는 노드를 고르면 그 노드를 가운데로
    apply(true);
    if (ST.sel && focus) view.focus(M.idx[ST.sel]);
    var h = ST.sel ? "#node=" + encodeURIComponent(ST.sel) : "";
    try { history.replaceState(null, "", location.pathname + location.search + h); } catch (e) { /* file:// */ }
  }
  var hud = document.getElementById("czHud"), HUD_HELP = "끌기 회전 · 휠/두 손가락 확대 · Shift+끌기 이동 · 두 번 누르면 그 점으로";
  var tip = document.getElementById("czTip");
  function onHover(i, p) {
    if (!hud) return;
    if (i < 0) { hud.textContent = HUD_HELP; if (tip) tip.hidden = true; return; }
    var n = M.nodes[i], kind = KIND_NAME[n.kind] || n.kind;
    hud.textContent = kind + " · " + short(n.title, 70);
    if (!p || !tip) return;
    if (tip.hidden || tip.dataset.id !== n.id) {
      tip.dataset.id = n.id;
      var wrong = WZ.stats[n.id];
      tip.innerHTML = '<span class="cz-badge">' + esc(kind) + '</span><strong>' + esc(n.title) +
        '</strong>연결 ' + (n.deg == null ? M.adj[i].length : n.deg) +
        (wrong && wrong.wrong ? " · 오답 " + wrong.wrong + "회" : " · 오답 기록 없음");
      tip.hidden = false;
    }
    tip.style.left = Math.max(6, Math.min(p[0] + 16, tip.parentNode.clientWidth - tip.offsetWidth - 6)) + "px";
    tip.style.top = Math.max(6, p[1] + tip.offsetHeight + 16 < tip.parentNode.clientHeight ? p[1] + 16 : p[1] - tip.offsetHeight - 16) + "px";
  }

  /* ── 위쪽 막대 ── */
  var bar = document.getElementById("czBar");
  function topics() {
    var c = {};
    D.nodes.forEach(function (n) { if (n.topic && n.kind !== "lens") c[n.topic] = (c[n.topic] || 0) + 1; });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a] || (a < b ? -1 : 1); }).map(function (t) { return [t, c[t]]; });
  }
  function commandLabel(label) {
    var split = label.indexOf(" ");
    return label.slice(0, split) + '<span class="cz-caption">' + label.slice(split) + '</span>';
  }
  function renderBar() {
    if (!bar) return;
    var counts = {};
    M.nodes.forEach(function (n) { counts[n.kind] = (counts[n.kind] || 0) + 1; });
    var html = '<div class="cz-row cz-commands"><div class="cz-modes" role="tablist" aria-label="보기">';
    MODES.forEach(function (m) { html += '<button type="button" role="tab" data-mode="' + m[0] + '" aria-selected="' + (ST.mode === m[0]) + '">' + commandLabel(m[1]) + "</button>"; });
    html += '</div><input type="search" id="czQ" class="cz-q" placeholder="/  제목 · id · 태그" value="' + esc(ST.q) + '" aria-label="노드 찾기" />';
    html += '<button type="button" class="cz-tog" data-tog="core" aria-pressed="' + ST.core + '" title="핵심 성좌 · 고립 논문 접기">' + commandLabel(ST.core ? "✨ 핵심만" : "🌐 전체") + '</button>';
    html += '<button type="button" class="cz-tog" data-tog="wrong" aria-pressed="' + ST.wrong + '"' + (WZ.loaded && !WZ.weak.length ? ' title="' + (WZ.answers ? "지금 켤 단원이 없다" : NO_LOG) + '"' : "") +
      ">" + commandLabel("🔥 오답·복습 지도") + (WZ.weak.length ? ' <span class="cz-n">' + WZ.weak.length + "</span>" : "") + "</button>";
    html += '<button type="button" class="cz-tog" data-tog="night" aria-pressed="' + ST.night + '">' + commandLabel("🌃 다크 스튜디오") + '</button>' +
      '<button type="button" class="cz-tog" data-tog="drawer" aria-expanded="' + ST.drawer + '" aria-controls="czDrawer">' + commandLabel("🎛 필터") +
      (ST.topic || ST.star || ST.mine || KIND_ORDER.some(function (k) { return !ST.kinds[k]; }) ? " •" : "") + '</button></div>';
    html += '<div id="czDrawer" class="cz-drawer"' + (ST.drawer ? "" : " hidden") + '><div class="cz-row">';
    html += '<select id="czTopic" aria-label="주제"><option value="">주제 전체</option>';
    topics().forEach(function (t) { html += '<option value="' + esc(t[0]) + '"' + (ST.topic === t[0] ? " selected" : "") + ">" + esc(t[0]) + " (" + t[1] + ")</option>"; });
    html += '</select><button type="button" class="cz-tog" data-tog="star" aria-pressed="' + ST.star + '">⭐ 랜드마크만</button>';
    html += '<button type="button" class="cz-tog" data-tog="mine" aria-pressed="' + ST.mine + '">📝 내 노트</button>';
    html += '<button type="button" class="cz-tog" data-act="reset">시점 처음으로</button></div>';
    html += '<div class="cz-row cz-kinds" aria-label="종류">';
    KIND_ORDER.forEach(function (k) {
      if (!counts[k] || k === "lens") return;
      html += '<button type="button" class="cz-chip" data-kind="' + k + '" aria-pressed="' + !!ST.kinds[k] + '"><span class="cz-dot" data-c="' + KIND_COLOR[k] + '"></span>' + esc(KIND_NAME[k] || k) + ' <span class="cz-n">' + counts[k] + "</span></button>";
    });
    html += '<span class="cz-key"><span class="cz-line"></span>사실 <span class="cz-line hyp"></span>가설 <span class="cz-ring one"></span>오답 · 복습 <span class="cz-ring two"></span>확신한 오답</span></div></div>';
    if (ST.wrong && WZ.loaded && !WZ.weak.length) html += '<div class="cz-row"><span class="cz-badge">' + (WZ.answers ? "지금 켤 오답 · 복습 단원이 없다" : NO_LOG) + "</span></div>";
    if (ST.mode === "mind") {
      html += '<div class="cz-row"><label class="cz-free">자유 주제로 시작 <input type="text" id="czFree" maxlength="60" placeholder="예: 패혈증의 되먹임 고리" /></label>' +
        '<button type="button" data-act="free">가운데에 놓기</button><span class="cz-hint">가운데 = ' + esc(short((nodeOf(ST.center) || {}).title || "고른 노드 없음", 40)) + "</span></div>";
    }
    var keep = document.activeElement && document.activeElement.id, selAt = keep === "czQ" ? document.activeElement.selectionStart : null;
    var scroll = bar.firstElementChild ? bar.firstElementChild.scrollLeft : 0;
    var previous = document.getElementById("czDrawer");
    var top = previous && ST.drawer ? previous.scrollTop : 0;
    var free = document.getElementById("czFree");
    bar.innerHTML = html;
    if (free && ST.mode === "mind") document.getElementById("czFree").value = free.value;
    document.getElementById("czDrawer").scrollTop = top;
    bar.firstElementChild.scrollLeft = scroll;
    if (keep === "czQ") { var q = document.getElementById("czQ"); q.focus(); try { q.setSelectionRange(selAt, selAt); } catch (e) { /* 검색 칸 종류에 따라 */ } }
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && ST.drawer) { ST.drawer = false; renderBar(); bar.querySelector("[data-tog=drawer]").focus(); }
    if (e.key !== "/" || e.ctrlKey || e.altKey || e.metaKey || e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    e.preventDefault(); document.getElementById("czQ").focus();
  });
  var qTimer = 0;
  bar.addEventListener("input", function (e) {
    if (e.target.id !== "czQ") return;
    ST.q = e.target.value;
    clearTimeout(qTimer);
    qTimer = setTimeout(function () { apply(false, true); }, 140);
  });
  bar.addEventListener("change", function (e) { if (e.target.id === "czTopic") { ST.topic = e.target.value; apply(true); } });
  bar.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "czFree") startFree(); });
  function startFree() {
    var el = document.getElementById("czFree"), t = el ? el.value.trim() : "";
    if (!t) return;
    ST.center = "free:" + t; ST.sel = ST.center;
    rebuild(); apply(true);
  }
  bar.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.mode) { ST.mode = t.dataset.mode; if (ST.mode === "mind" && ST.sel) ST.center = ST.sel; apply(true); }
    else if (t.dataset.tog === "drawer") {
      ST.drawer = !ST.drawer; renderBar(); bar.querySelector("[data-tog=drawer]").focus();
    } else if (t.dataset.tog) {
      ST[t.dataset.tog] = !ST[t.dataset.tog];
      if (t.dataset.tog !== "night" && ST.mode === "mind") ST.mode = "sky";
      apply(false);
    }
    else if (t.dataset.kind) { ST.kinds[t.dataset.kind] = !ST.kinds[t.dataset.kind]; apply(true); }
    else if (t.dataset.act === "reset") view.reset();
    else if (t.dataset.act === "free") startFree();
  });

  /* ── 오른쪽 칸(찾은 것 · 고른 노드) ── */
  var side = document.getElementById("czSide");
  function inline(s) {
    return esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, function (_, code) {
      return nodeOf(code) ? '<button type="button" class="cz-ref" data-go="' + esc(code) + '">' + esc(short(nodeOf(code).title, 34)) + "</button>" : "<code>" + code + "</code>";
    });
  }
  function md(text) {                                         // 카드 본문용 작은 마크다운(문단 · 목록 · 굵게 · `id`)
    var out = "", list = "";
    function flush() { if (list) { out += "<" + list + ">" + buf.join("") + "</" + list + ">"; list = ""; buf = []; } }
    var buf = [];
    String(text || "").split(/\n/).forEach(function (line) {
      var m = /^\s*(?:[-*]|\d+\.)\s+(.*)$/.exec(line);
      if (m) { var tag = /^\s*\d+\./.test(line) ? "ol" : "ul"; if (list && list !== tag) flush(); list = tag; buf.push("<li>" + inline(m[1]) + "</li>"); return; }
      if (list && /^\s+\S/.test(line) && buf.length) { buf[buf.length - 1] = buf[buf.length - 1].replace(/<\/li>$/, " " + inline(line.trim()) + "</li>"); return; }
      flush();
      if (line.trim()) out += "<p>" + inline(line.trim()) + "</p>";
    });
    flush();
    return out;
  }
  function edgeRows(id) {
    var i = M.idx[id], fact = [], hyp = [];
    (M.adj[i] || []).forEach(function (k) {
      var e = M.edges[k], o = M.nodes[e.a === i ? e.b : e.a];
      (e.kind === "hypothesis" ? hyp : fact).push({ o: o, why: e.why, rel: e.rel });
    });
    return { fact: fact, hyp: hyp };
  }
  function edgeList(rows) {
    return '<ul class="cz-edges">' + rows.slice(0, 60).map(function (r) {
      return '<li><button type="button" class="cz-go" data-go="' + esc(r.o.id) + '"><span class="cz-dot" data-c="' + KIND_COLOR[r.o.kind] + '"></span>' + esc(short(r.o.title, 64)) + "</button>" +
        '<span class="cz-why">' + esc(r.why || "") + "</span></li>";
    }).join("") + (rows.length > 60 ? '<li class="cz-why">… 그 밖에 ' + (rows.length - 60) + "개</li>" : "") + "</ul>";
  }
  function lensOptions(sel) {
    return LENS_KEYS.map(function (k) { return '<option value="' + k + '"' + (k === sel ? " selected" : "") + ">" + esc(LENS[k].ko) + "</option>"; }).join("");
  }
  function branchesOf(id) { return myBranches().filter(function (b) { return b.n === id; }); }
  function mapReader(m) {
    var html = '<section class="cz-card"><h3>중심 물음</h3>' + md(m.question);
    html += "<h3>6대 렌즈 확장</h3>";
    (m.lenses || []).forEach(function (k) { html += '<details class="cz-lens" open><summary>' + esc((LENS[k] || {}).ko || k) + "</summary>" + md(m.lensText[k]) + "</details>"; });
    html += "<h3>논문·개념 연결 근거</h3>" + md(m.evidence);
    html += '<h3>검증 안 된 추측 <span class="cz-badge hyp">가설</span></h3><ul class="cz-hyps">' +
      (m.branches || []).map(function (b) { return "<li><b>[" + esc((LENS[b.lens] || {}).ko || b.lens) + "]</b> " + inline(b.text) + "</li>"; }).join("") + "</ul>";
    html += "<h3>스레드</h3>";
    (m.thread || []).forEach(function (t) {
      html += '<div class="cz-turn ' + (t.who === "me" ? "me" : "claude") + '"><div class="cz-who">' + (t.who === "me" ? "나" : "Claude") + " · " + esc(t.date) + "</div>" + md(t.md) + "</div>";
    });
    html += '<label class="cz-my">내 차례 <textarea id="czDraft" rows="4" placeholder="위 질문에 대한 생각을 적는다(이 기기에만 남는다). 아래 단추로 Claude 에게 보낼 글을 복사한다.">' + esc(ST.draft[m.id] || "") + "</textarea></label></section>";
    return html;
  }
  function recommendations() {
    var d = D.discoveries;
    if (!d) return "";
    var stats = d.isolatedStats;
    var html = '<div class="cz-rec"><h2>오늘의 추천</h2><p class="cz-meta">핵심 ' + stats.core +
      ' · 연결됨 ' + stats.connected + ' · 고립 ' + stats.isolated + '</p><h3>🕳 지식의 빈자리 Top 3</h3>' +
      '<p class="cz-why">정리본이나 추론과 직접 연결되지 않은 논문이 많은 주제</p>';
    html += d.holes.map(function (t) {
      return '<button data-hole="' + esc(t.topic) + '"><b>' + esc(t.topic) + '</b><small>논문 ' + t.papers +
        '편 · 연결 ' + t.links + '건 · 미연결 ' + t.uncovered + '편</small></button>';
    }).join("");
    html += '<h3>🌉 교량 허브 Top 5</h3>' + d.bridges.map(function (b) {
      return '<button data-go="' + esc(b.id) + '"><b>' + esc(short(nodeOf(b.id).title, 44)) +
        '</b><small>다른 묶음과 연결 ' + b.cross + '건</small></button>';
    }).join("");
    var roots = Object.keys(WZ.heat).filter(nodeOf).sort(function (a, b) { return WZ.heat[b].n - WZ.heat[a].n; });
    return html + '<h3>🔥 복습 필요한 기초 뿌리</h3>' + (roots.length ? goList(roots.slice(0, 5)) :
      '<p class="cz-why">현재 풀이 기록에 복습할 기초 뿌리가 없습니다.</p>') + '</div>';
  }
  function renderSide(hits) {
    if (!side) return;
    var html = "", n = nodeOf(ST.sel);
    if (hits) {
      html += '<section class="cz-found"><h3>찾은 노드 <span class="cz-n">' + hits.length + '</span></h3><ul class="cz-edges">' +
        hits.slice(0, 30).map(function (i) {
          var o = M.nodes[i];
          return '<li><button type="button" class="cz-go" data-go="' + esc(o.id) + '"><span class="cz-dot" data-c="' + KIND_COLOR[o.kind] + '"></span>' + esc(short(o.title, 64)) + '</button><span class="cz-why">' + esc(KIND_NAME[o.kind] || "") + (o.topic ? " · " + esc(o.topic) : "") + "</span></li>";
        }).join("") + (hits.length > 30 ? '<li class="cz-why">… 더 좁혀 보세요</li>' : "") + "</ul></section>";
    }
    if (!n) {
      var s = D.stats || {};
      html += recommendations();
      html += '<section class="cz-intro"><h2>지식 성좌</h2><p class="cz-meta">노드 ' + (s.nodes || 0) + " · 사실 엣지 " + (s.fact || 0) + " · 가설 엣지 " + (s.hypothesis || 0) + " · " + esc(D.generated || "") + " 기준</p>" +
        "<p>점 하나가 논문 · 정리본 · 유전체학 장 · 수학 카드 하나다. 방향은 주제, 가운데에서 먼 정도는 추상화 층이다. 점을 누르면 무엇과 왜 이어지는지가 여기에 나온다.</p>" +
        '<p><span class="cz-line"></span> 실선은 저장소에 적힌 관계와 글자 · 통계 근거(사실), <span class="cz-line hyp"></span> 점선은 추론 마인드맵이 세운 연결(가설)이다.</p>';
      if ((D.maps || []).length) {
        html += '<h3>추론 마인드맵 카드</h3><ul class="cz-edges">' + D.maps.map(function (m) {
          return '<li><button type="button" class="cz-go" data-go="' + esc(m.id) + '" data-open="mind"><span class="cz-dot" data-c="bad"></span>' + esc(m.title) + '</button><span class="cz-why">' +
            (m.lenses || []).map(function (k) { return esc((LENS[k] || {}).ko || k); }).join(" · ") + " · " + esc(m.updated || "") + "</span></li>";
        }).join("") + "</ul>";
      }
      html += wrongSummary();
      html += '<h3>여섯 렌즈</h3><ul class="cz-edges">' + LENS_KEYS.map(function (k) {
        return '<li><button type="button" class="cz-go" data-go="lens:' + k + '"><span class="cz-dot" data-c="warn"></span>' + esc(LENS[k].ko) + '</button><span class="cz-why">' + esc(LENS[k].blurb || "") + "</span></li>";
      }).join("") + "</ul></section>";
    } else {
      var meta = [KIND_NAME[n.kind] || n.kind];
      if (n.topic) meta.push(n.topic);
      if (n.year) meta.push(String(n.year));
      html += '<section class="cz-ins"><div class="cz-kind"><span class="cz-dot" data-c="' + KIND_COLOR[n.kind] + '"></span>' + esc(meta.join(" · ")) +
        (n.landmark ? ' <span class="cz-badge">⭐ 랜드마크</span>' : "") + (n.kind === "hyp" || n.kind === "mine" ? ' <span class="cz-badge hyp">가설</span>' : "") + "</div>";
      html += "<h2>" + esc(n.title) + "</h2>";
      var sub = [];
      if (n.sub) sub.push(esc(n.sub));
      if (n.citations) sub.push("인용 " + Number(n.citations).toLocaleString("ko-KR"));
      if (n.layer != null && D.layers) sub.push("층 " + n.layer + " · " + esc(D.layers[n.layer] || ""));
      if (sub.length) html += '<p class="cz-meta">' + sub.join(" · ") + "</p>";
      if ((n.tags || []).length) html += '<p class="cz-tags">' + n.tags.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</p>";
      html += '<p class="cz-id"><code>' + esc(n.id) + "</code></p>";
      html += '<div class="cz-actions">';
      if (ST.mode === "mind" && MIND.children[n.id] && MIND.children[n.id].length) {
        html += '<button data-act="expand" aria-expanded="' + ST.expanded.has(n.id) + '">' +
          (ST.expanded.has(n.id) ? "− 하위 2차 접기" : "+ 하위 2차 펼치기") + " (" + MIND.children[n.id].length + ")</button>";
      }
      if (n.url && n.kind !== "reasoning" && n.kind !== "lens") html += '<a class="cz-btn" href="' + esc(n.url) + '">원문 카드 열기 →</a>';
      html += '<button type="button" data-act="focus">이 점으로 가기</button>';
      if (ST.mode !== "mind" || ST.center !== n.id) html += '<button type="button" data-act="mind">🧭 마인드맵으로 펼치기</button>';
      if (n.kind === "mine") html += '<button type="button" class="danger" data-del="' + esc(n._bid) + '">이 가지 지우기</button>';
      html += "</div>";
      if (WZ.loaded && (n.kind === "concept" || n.kind === "basic")) html += wrongHtml(n);
      if (MAPS[n.id]) html += mapReader(MAPS[n.id]);
      html += askHtml(n);
      var rows = edgeRows(n.id);
      html += '<h3>사실 연결 <span class="cz-n">' + rows.fact.length + "</span></h3>" + (rows.fact.length ? edgeList(rows.fact) : '<p class="cz-why">저장소에 적힌 연결이 아직 없다.</p>');
      html += '<h3>가설 연결 <span class="cz-badge hyp">가설</span> <span class="cz-n">' + rows.hyp.length + "</span></h3>" + (rows.hyp.length ? edgeList(rows.hyp) : '<p class="cz-why">이 노드에 닿은 추론 가지가 없다.</p>');
      if (n.kind !== "mine" && n.kind !== "hyp") {
        var mine = branchesOf(n.id);
        html += '<h3>내 추론 가지 <span class="cz-n">' + mine.length + "</span></h3>";
        if (mine.length) {
          html += '<ul class="cz-mine">' + mine.map(function (b) {
            return "<li><b>[" + esc((LENS[b.l] || {}).ko || b.l) + "]</b> " + esc(b.t) + ' <button type="button" class="cz-x" data-del="' + esc(b.id) + '" aria-label="가지 지우기">✕</button></li>';
          }).join("") + "</ul>";
        }
        html += '<form class="cz-add" id="czAdd"><select id="czAddLens" aria-label="렌즈">' + lensOptions(LENS_KEYS[0]) + "</select>" +
          '<input type="text" id="czAddText" maxlength="200" placeholder="한 줄 가설 — 검증 전 추측" aria-label="한 줄 가설" />' +
          '<button type="submit" class="primary">+ 내 추론 가지 추가</button></form>';
      }
      if (n.kind !== "mine" && n.kind !== "hyp") html += pathHtml(n);
      html += '<div class="cz-actions"><button type="button" class="primary" data-act="copy">🤖 Claude에게 3D 추론 확장 프롬프트 복사</button><span class="cz-copied" id="czCopied" aria-live="polite"></span></div></section>';
    }
    html += '<p class="cz-sync" id="czSync">' + esc(SYNC ? SYNC.status().text : "이 기기에만 저장") + "</p>";
    var top = side.scrollTop, same = side.dataset.sel === ST.sel;
    side.innerHTML = html;
    side.dataset.sel = ST.sel;
    side.scrollTop = same ? top : 0;
  }
  function promptFor(n) {
    var rows = edgeRows(n.id), lines = [];
    lines.push("[MedKOS 추론 마인드맵 · " + n.id + " · " + n.title + "]");
    lines.push("종류: " + (KIND_NAME[n.kind] || n.kind) + (n.topic ? " · 주제: " + n.topic : "") + (n.year ? " · " + n.year : ""));
    if (rows.fact.length) {
      lines.push("", "사실 연결(저장소 근거):");
      rows.fact.slice(0, 14).forEach(function (r) { lines.push("- " + r.o.id + " " + short(r.o.title, 70) + " — " + r.why); });
    }
    if (rows.hyp.length) {
      lines.push("", "가설 연결(검증 전):");
      rows.hyp.filter(function (r) { return r.o.kind !== "mine"; }).slice(0, 14).forEach(function (r) { lines.push("- " + r.o.id + " " + short(r.o.title, 70) + " — " + r.why); });
    }
    var mine = n.kind === "mine" ? [] : branchesOf(n.id);
    if (mine.length) {
      lines.push("", "내 추론 가지:");
      mine.forEach(function (b) { lines.push("- [" + ((LENS[b.l] || {}).ko || b.l) + "] " + b.t); });
    }
    var m = MAPS[n.id], draft = (ST.draft[n.id] || "").trim();
    lines.push("");
    if (m) {
      if (draft) lines.push("### 나 · " + today(), draft, "");
      lines.push("요청: content/reasoning/" + m.id + ".md 의 「스레드」에 내 글을 `### 나 · " + today() + "` 로 그대로 붙이고(고치지 않는다) `### Claude · 날짜` 차례를 이어 써 줘.");
    } else {
      lines.push("요청: 이 노드를 가운데에 놓고 여섯 렌즈(기하학 · 대수학 · 위상수학 · 그래프·네트워크 · 확률·정보이론 · 동역학·제어) 가운데 맞는 것 2~4개로 넓혀 줘.");
    }
    lines.push("- 저장소에 실제로 있는 id 만 근거로 쓰고, 새 PMID · DOI · arXiv 는 지어내지 않는다.");
    lines.push("- 확인된 사실과 검증 안 된 추측(가설 가지)을 나눠 적는다.");
    lines.push("- 끝에 내가 답할 질문 1~2개를 둔다.");
    lines.push("- 카드로 남길 때는 MedKOS 저장소의 .claude/skills/reasoning-map/SKILL.md 를 따른다.");
    return lines.join("\n");
  }
  function copy(text, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.className = "cz-clip";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback); else fallback();
  }
  side.addEventListener("input", function (e) {
    if (e.target.id === "czPathQ") { var box = document.getElementById("czPathHits"); if (box) box.innerHTML = pathHits(e.target.value); return; }
    if (e.target.id !== "czDraft" || !ST.sel) return;
    if (e.target.value.trim()) ST.draft[ST.sel] = e.target.value; else delete ST.draft[ST.sel];
    wJson(DRAFT_KEY, ST.draft);                              // 쓰던 글은 이 기기에만(동기화하지 않는다)
  });
  side.addEventListener("change", function (e) {
    if (e.target.id === "czPathFact") { ST.pathFact = e.target.checked; apply(false); }
    else if (e.target.id === "czPathLens") { ST.pathLens = e.target.checked; apply(false); }
  });
  side.addEventListener("submit", function (e) {
    if (e.target.id !== "czAdd") return;
    e.preventDefault();
    var text = document.getElementById("czAddText").value.trim(), lens = document.getElementById("czAddLens").value;
    if (!text || !ST.sel) return;
    addBranch(ST.sel, lens, text);
    rebuild(); apply(true);
  });
  side.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.hole) {
      ST.topic = t.dataset.hole; ST.core = ST.star = ST.mine = ST.wrong = false;
      ST.mode = "sky"; ST.q = ""; ST.drawer = true;
      KIND_ORDER.forEach(function (k) { ST.kinds[k] = true; });
      select("", false); view.reset();
    } else if (t.dataset.act === "expand") {
      if (ST.expanded.has(ST.sel)) ST.expanded.delete(ST.sel); else ST.expanded.add(ST.sel);
      apply(true);
    } else if (t.dataset.go) {
      if (t.dataset.open === "mind") { ST.mode = "mind"; ST.center = t.dataset.go; }
      select(t.dataset.go, ST.mode !== "mind");
    } else if (t.dataset.pathto && ST.sel) {
      ST.path = { from: ST.sel, to: t.dataset.pathto };
      if (ST.mode === "mind") ST.mode = "sky";               // 길은 성좌 · 사다리 보기에서 밝힌다
      apply(true);
    } else if (t.dataset.act === "pathclear") {
      ST.path = null; apply(true);
    } else if (t.dataset.lensask) {
      ST.ask = ST.ask === t.dataset.lensask ? "" : t.dataset.lensask;
      renderSide(searchHits());
    } else if (t.dataset.ask) {
      var bits = t.dataset.ask.split("|"), cur = nodeOf(ST.sel);
      if (cur && (cur.kind === "lens" || cur.kind === "hyp" || cur.kind === "mine") && nodeOf(ST.center)) { ST.ask = bits[0]; select(ST.center, false); }   // 가지는 가운데 노드에 단다
      var box = document.getElementById("czAddText"), pick = document.getElementById("czAddLens");
      if (box) { box.value = askText(bits[0], +bits[1]).slice(0, 200); if (pick) pick.value = bits[0]; box.focus(); try { box.scrollIntoView({ block: "center" }); } catch (err) { /* 옛 브라우저 */ } }
    } else if (t.dataset.del) {
      if (!window.confirm("이 추론 가지를 지울까요?")) return;
      removeBranch(t.dataset.del);
      if (ST.sel.indexOf("mine:") === 0) ST.sel = "";
      rebuild(); apply(true);
    } else if (t.dataset.act === "focus" && ST.sel) {
      view.focus(M.idx[ST.sel]);
    } else if (t.dataset.act === "mind" && ST.sel) {
      ST.mode = "mind"; ST.center = ST.sel; apply(true);
    } else if (t.dataset.act === "copy" && ST.sel) {
      copy(promptFor(nodeOf(ST.sel)), function (ok) {
        var el = document.getElementById("czCopied");
        if (el) el.textContent = ok ? "복사했습니다 — Claude 세션에 붙여 넣으세요" : "복사하지 못했습니다";
      });
    }
  });

  /* ── 딥링크 · 동기화 ── */
  function fromHash() {
    var h = decodeURIComponent((location.hash || "").replace(/^#/, "")), m;
    if ((m = /(?:^|&)mode=(sky|ladder|mind)/.exec(h))) ST.mode = m[1];
    if ((m = /(?:^|&)lens=([a-z_]+)/.exec(h)) && LENS[m[1]]) return "lens:" + m[1];
    if ((m = /(?:^|&)node=([^&]+)/.exec(h))) return m[1];
    return "";
  }
  document.addEventListener("medkos:tracks-sync", function (e) {
    var el = document.getElementById("czSync");
    if (el && SYNC) el.textContent = SYNC.status().text;
    if (e.detail && e.detail.changed) { rebuild(); apply(false); }
  });
  window.addEventListener("hashchange", function () {
    var id = fromHash();
    if (id && id !== ST.sel && nodeOf(id)) select(id, true); else apply(true);
  });

  function loadStore() {                                     // 학습 기록은 준비된 뒤에 읽는다(읽기만 한다)
    function done() { refreshWrong(); apply(false); }
    if (!STORE) { refreshWrong(); return; }
    var r = STORE.ready;
    try { r = typeof r === "function" ? r.call(STORE) : r; } catch (e) { r = null; }
    Promise.resolve(r).then(done, done);
    if (typeof STORE.on === "function") STORE.on(function () { if (WZ.loaded) done(); });
  }

  rebuild();
  loadStore();
  var first = fromHash();
  if (first && nodeOf(first)) { ST.sel = first; if (MAPS[first]) { ST.mode = "mind"; ST.center = first; } }
  onHover(-1);
  apply(false);
  if (ST.sel && ST.mode !== "mind") setTimeout(function () { view.focus(M.idx[ST.sel]); }, 60);
})();
