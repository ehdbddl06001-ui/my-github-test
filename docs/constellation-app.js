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
  var KIND_ORDER = ["lens", "math", "basic", "genomics", "structbio", "atlas", "concept", "paper", "prep", "lab", "reasoning", "hyp", "mine", "free"];
  var KIND_NAME = Object.assign({ hyp: "카드의 가설 가지", mine: "내 추론 가지", free: "자유 주제" }, D.kinds || {});
  var KIND_COLOR = { lens: "warn", math: "fig2", basic: "ok", genomics: "teal", structbio: "rose", atlas: "teal", lab: "fig2", concept: "acc", paper: "paper", prep: "bad", reasoning: "bad", hyp: "warn", mine: "fig2", free: "ink" };
  var KIND_SHAPE = { lens: "diamond", atlas: "square", lab: "ring", reasoning: "ring", hyp: "square", mine: "square", free: "ring", prep: "ring" };
  var KIND_R = { lens: 4.6, math: 2.3, basic: 2.3, genomics: 2.5, structbio: 2.5, atlas: 1.9, lab: 2.3, concept: 2.0, paper: 1.35, prep: 3.4, reasoning: 3.8, hyp: 2.0, mine: 2.2, free: 4.2 };
  var LENS = {}, LENS_KEYS = [];
  (D.lenses || []).forEach(function (l) { LENS[l.key] = l; LENS_KEYS.push(l.key); });
  var MAPS = {};
  (D.maps || []).forEach(function (m) { MAPS[m.id] = m; });
  var MODES = [["sky", "🌌 지식 성좌"], ["struct", "🧲 원리·구조 거리"], ["ladder", "🪜 추상화 사다리"], ["mind", "🧭 추론 마인드맵"]];
  var layoutFor = MEDKOS_CZ_LAYOUT.layoutCache(), structure = null;
  var Q = E._core, R = MEDKOS_CZ_RESEARCH, HALF = Math.PI / 2;
  var catalog = new Map(D.nodes.map(function (n) { return [n.id, n]; }));
  var allFacts = R.factIndex(D, null), facts = allFacts;
  var VIEW_Q = { sky: Q.qMul(Q.qAxis([1, 0, 0], 0.32), Q.qAxis([0, 1, 0], -0.5)), ladder: Q.qAxis([1, 0, 0], 0.28 - HALF), mind: Q.qMul(Q.qAxis([1, 0, 0], 0.42), Q.qAxis([0, 1, 0], -0.62)) };

  VIEW_Q.struct = Q.qMul(Q.qAxis([1, 0, 0], 0.48), Q.qAxis([0, 1, 0], -0.72));
  var ST = { scope: "research", expand: false, principle:false, isolated: false, year: null, design: "all", mode: "sky", core: false, night: false, drawer: false, expanded: new Set(), sel: "", center: "", topic: "", star: false, mine: false, wrong: false, q: "", kinds: {}, draft: {},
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
     기록 배열은 읽기만 한다. 기록의 목표를 우선하고 없으면 홈과 같이 문항의 현재 목표를 찾는다. */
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
      return !!e && e.kind === "answer";
    }).sort(function (a, b) {                                // filter 가 새 배열을 냈다 — 원본은 그대로다
      var ta = String(a.t || ""), tb = String(b.t || "");
      if (ta !== tb) return ta < tb ? -1 : 1;
      var ea = String(a.eid || ""), eb = String(b.eid || "");
      return ea < eb ? -1 : ea > eb ? 1 : 0;
    });
    list.forEach(function (e) {
      var id = e.objective || (e.qid && opts.qidMap && (opts.qidMap[e.qid] || "q:" + e.qid));
      if (typeof id !== "string" || !(id.startsWith("cn.") || (opts.knownNotes && id.startsWith("q:")))) return;
      var s = S[id] || (S[id] = { wrong: 0, confWrong: 0, answers: 0, lastWrongDay: "", applied: false, wrongQ: {}, stage: 0, dueDay: "" });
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
    if (opts.knownNotes) {
      var known = Array.isArray(opts.knownNotes) ? new Set(opts.knownNotes) : opts.knownNotes;
      out.orphanObjectives = Object.keys(out).filter(function (id) {
        return wzWeak(out[id]) && !(known.has ? known.has(id) : Object.hasOwn(known,id));
      }).sort();
    }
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
    onHover(-1);
    // 복습 화면에는 선택한 사실 경로에 실제로 쓰이는 논문만 임시로 더한다.
    var review = WZ.show;
    if (ST.scope === "study" && ST.path && ST.path.transfer) {
      review = new Set(WZ.show);
      ST.path.transfer.ids.forEach(function (id) { review.add(id); });
    }
    var slice = R.projectGraph(D, ST, review);
    crossGraph = ST.scope === "research" ? R.factIndex(slice) : null;
    facts = ST.year == null && ST.design === "all" ? allFacts : R.factIndex(D, ST.year, ST.design);
    var nodes = [], idx = Object.create(null), edges = [];
    function addNode(n) { idx[n.id] = nodes.length; nodes.push(n); }
    // 번들에서 고립된 논문도 사용자가 실제로 단 가지나 문맥 연결의 끝점이면 확장 층에만 포함한다.
    function addAnchor(id) {
      var n = facts.by.get(id);
      if (idx[id] === undefined && n && n.kind === "paper") addNode(n);
    }
    function addEdge(a, b, kind, rel, why) { if (idx[a] !== undefined && idx[b] !== undefined) edges.push({ a: idx[a], b: idx[b], kind: kind, rel: rel, why: why }); }
    slice.nodes.forEach(addNode);
    (ST.expand ? D.maps || [] : []).forEach(function (m) {
      (m.branches || []).forEach(function (b, i) {
        addNode({ id: m.id + "#b" + (i + 1), kind: "hyp", title: b.text, topic: "추론 마인드맵", sub: (LENS[b.lens] || {}).ko || "", tags: [], layer: 4, cluster: "k:reasoning", url: "", _map: m.id, _lens: b.lens });
      });
    });
    var mine = ST.expand ? myBranches() : [], free = {};
    if (ST.expand && ST.center.indexOf("free:") === 0) free[ST.center] = 1;
    mine.forEach(function (b) { if (b.n.indexOf("free:") === 0) free[b.n] = 1; });
    Object.keys(free).sort().forEach(function (fid) {
      addNode({ id: fid, kind: "free", title: fid.slice(5), topic: "자유 주제", sub: "내가 적은 주제", tags: [], layer: 4, cluster: "k:reasoning", url: "" });
    });
    mine.forEach(function (b) {
      addAnchor(b.n);
      if (idx[b.n] === undefined) return;                    // 번들에서 사라진 노드에 달린 가지는 그리지 않는다(자료는 남는다)
      addNode({ id: "mine:" + b.id, kind: "mine", title: b.t, topic: "내 추론 가지", sub: (LENS[b.l] || {}).ko || "", tags: [], layer: 4, cluster: "k:reasoning", url: "", _base: b.n, _lens: b.l, _bid: b.id, _at: b.at });
    });
    slice.edges.forEach(function (e) { addEdge(e.a, e.b, e.kind, e.rel, e.why); });
    nodes.forEach(function (n) {
      if (n.kind === "free") {                               // 자유 주제의 문맥 이웃 — 글자가 겹칠 뿐이다(가설 선으로만 잇는다)
        var context = facts === allFacts ? freeContext(n.title, D.nodes) : freeContext(n.title, Array.from(facts.by.values()));
        context.forEach(function (h) {
          addAnchor(h.id);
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
    // 번들의 tier는 모든 가설을 포함한다. 화면에서는 선택한 범위의 차수만 반영한다.
    var core = nodes.map(function (n, i) { return n.kind !== "paper" || !!n.landmark || adj[i].length >= 2; });
    M = { nodes: nodes, idx: idx, edges: edges, adj: adj, padj: padj, core:core };
    if (crossGraph && !cross.hidden) renderCross();
    if (ST.sel && idx[ST.sel] === undefined) { ST.sel = ""; lastMode = ""; }
    if (ST.center && idx[ST.center] === undefined) ST.center = "";
    view.setData(nodes.map(function (n, i) {
      var r = KIND_R[n.kind] || 2;
      if (n.kind === "paper" && n.citations) r += Math.min(1.6, Math.log(1 + n.citations) / 5);
      return { r: r, debut: ST.year != null && n.kind === "paper" && n.year === ST.year, core: core[i], c: KIND_COLOR[n.kind] || "mute", shape: n.kind === "paper" && n.landmark ? "star" : (KIND_SHAPE[n.kind] || "dot"),
               label: short(n.title, 30), big: ST.expand && (n.kind === "lens" || n.kind === "free") };
    }), edges.map(function (e) { return { a:e.a, b:e.b, hyp:e.kind === "hypothesis", principle:e.rel === "principle" }; }));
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
  /* 현재 범위에서 렌즈 꼭짓점에 직접 닿는 선만 본다. */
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
    if (n.kind === "lens" && (ST.expand || ST.mode === "struct")) return true;
    if (!ST.kinds[n.kind]) return false;
    if (n.kind === "hyp") return ST.sel === n._map;          // 카드의 가설 가지는 그 카드를 골랐을 때만
    if (ST.topic && n.topic !== ST.topic && n.kind !== "mine" && n.kind !== "free") return false;
    if (ST.star && n.kind === "paper" && !n.landmark) return false;
    if (ST.mine && !mineIds[n.id]) return false;
    if (ST.core && !M.core[M.idx[n.id]] && !nearby.has(n.id) && !mineIds[n.id]) return false;
    if (ST.wrong && !WZ.show.has(n.id)) return false;            // 「오답 · 복습 지도」 — 약점 단원과 그 뿌리 · 논문 · 구조화학만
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
  var WZ = { loaded: false, stats: {}, heat: {}, weak: [], show: new Set(), answers: 0, offMap: 0, notes: 0 };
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
    if (ST.scope !== "study") return;
    var evs = [], steps = null;
    try { evs = STORE ? STORE.events() || [] : []; } catch (e) { evs = []; }
    try { steps = localStorage.getItem("medkos_review_steps"); } catch (e) { steps = null; }
    var { orphanObjectives, ...stats } = wzStats(evs, { today:kstToday(), steps:steps,
      qidMap:D.qidObjectives, knownNotes:catalog });
    WZ.stats = stats;
    WZ.orphans = orphanObjectives;
    var roots = [];
    D.edges.forEach(function (e) { if (e.kind === "fact" && e.rel === "root") roots.push([e.a, e.b]); });
    WZ.heat = wzRootHeat(WZ.stats, roots);
    WZ.answers = 0; WZ.offMap = WZ.orphans.length;
    var weak = [];
    Object.keys(WZ.stats).forEach(function (id) {
      var s = WZ.stats[id];
      WZ.answers += s.answers;
      if (!wzWeak(s)) return;
      var n = catalog.get(id);
      if (n && (n.kind === "concept" || n.kind === "basic")) weak.push(id);
    });
    weak.sort(function (a, b) {
      var x = WZ.stats[a], y = WZ.stats[b];
      return y.confWrong - x.confWrong || y.wrong - x.wrong || (a < b ? -1 : 1);
    });
    WZ.weak = weak;
    WZ.show = R.studyNeighbors(D, weak);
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
    if (WZ.offMap) html += '<details><summary>정리본이 없는 목표 ' + WZ.offMap + '개</summary><p class="cz-why">' +
      WZ.orphans.map(esc).join(" · ") + '</p><a href="index.html?mode=due">복습 문항 열기</a></details>';
    if (!WZ.weak.length) return html + '<p class="cz-why">현재 표시할 복습 단원이 없습니다.</p>';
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
    const cluster = new Set(h ? h.from : []);
    if (wzWeak(s)) {
      cluster.add(n.id);
      roots.forEach(root => (WZ.heat[root]?.from || []).forEach(id => cluster.add(id)));
      WZ.weak.filter(id => nodeOf(id)?.topic === n.topic).forEach(id => cluster.add(id));
    }
    if (cluster.size) html += '<div class="cz-actions"><a class="cz-btn" href="index.html?cluster_review=' +
      encodeURIComponent([...cluster].slice(0,15).join(",")) + '">🧠 이 약점 군집 복습 시작</a></div>' +
      '<p class="cz-why">같은 기전이나 과목으로 묶인 약점 단원에서 최대 15문항을 풉니다.</p>';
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
  function guideHtml(n) {
    if (n.kind !== "paper" || (ST.path && ST.path.guide)) return "";
    var routes = R.medicalPaths(facts, n.id);
    var html = '<section class="cz-guide"><h3>의학 자료로 가는 길</h3>';
    if (!routes.length) return html + '<p class="cz-meta">현재 연도·설계 범위에서 유사 논문을 거쳐 도달할 수 있는 의학 자료가 없습니다.</p></section>';
    html += '<p class="cz-meta">가까운 의학 카드부터 최대 3개를 표시합니다. 유사도는 문헌 탐색 단서입니다.</p>';
    return html + routes.map(function (r) {
      var last = r.ids[r.ids.length-1], card = nodeOf(last);
      var via = r.steps.length === 1 ? "직접 연결" : "유사 논문 " + (r.steps.length-1) + "편 경유";
      return '<button type="button" data-guide="' + esc(last) + '"><span>' + via + " · " +
        esc(KIND_NAME[card.kind]) + '</span><strong>' + esc(card.title) + ' →</strong><small>' +
        esc(r.steps[r.steps.length-1].why) + "</small></button>";
    }).join("") + "</section>";
  }
  function routeExample() {
    // 유사 논문 한 편을 거치면 의학 자료로 갈 수 있는 실제 예 한 건.
    var candidates = M.nodes.filter(function (n,i) {
      return n.kind === "paper" && view.isOn(i) && facts.adj.get(n.id).length &&
        facts.adj.get(n.id).every(function (link) { return link.edge.rel === "sim"; });
    }).sort(function (a,b) { return (b.citations || 0) - (a.citations || 0) || R.byYear(a,b); });
    var card = candidates.find(function (paper) {
      return facts.adj.get(paper.id).some(function (link) {
        return facts.adj.get(link.node.id).some(function (end) {
          return R.medicalKinds.includes(end.node.kind);
        });
      });
    });
    if (!card) return "";
    var r = R.medicalPaths(facts, card.id)[0], target = nodeOf(r.ids[r.ids.length - 1]);
    return '<section class="cz-guide"><h3>유사 논문에서 의학 자료로</h3>' +
      '<button type="button" data-guide="' + esc(target.id) + '" data-start="' + esc(card.id) + '">' +
      '<span>' + R.paperInfo(card) + '</span><strong>' + esc(short(card.title, 86)) +
      '</strong><small>논문 1편 경유 → ' + esc(short(target.title, 48)) + '</small></button></section>';
  }
  function guidePath(from, to) {
    var route = R.medicalPaths(facts, from).find(function (r) { return r.ids[r.ids.length-1] === to; });
    return indexedPath(route);
  }
  function indexedPath(route) {
    if (!route || route.ids.some(function (id) { return !nodeOf(id); })) return null;
    var nodes = route.ids.map(function (id) { return M.idx[id]; });
    // 엔진은 카드 id가 아닌 현재 화면의 엣지 순번을 쓴다.
    var edges = route.steps.map(function (step, i) {
      return M.adj[nodes[i]].find(function (k) {
        var e = M.edges[k];
        return e.kind === "fact" && e.rel === step.rel && e.why === step.why && (e.a === nodes[i] ? e.b : e.a) === nodes[i+1];
      });
    });
    return edges.includes(undefined) ? null : { nodes:nodes, edges:edges };
  }
  function computePath() {
    PATH = null;
    if (!ST.path) return;
    var a = M.idx[ST.path.from], b = M.idx[ST.path.to];
    if (a === undefined || b === undefined) { ST.path = null; return; }
    if (ST.path.bridge) {
      var pair = ST.path.bridge;
      if (pair.kind === "verified_bridge") PATH = indexedPath(pair.factPath);
      else {
        var via = pair.hypothesisPath && M.idx[pair.hypothesisPath.ids[1]];
        PATH = {nodes:via == null ? [a,b] : [a,via,b],edges:[],overlay:pair.kind};
      }
      if (!PATH) ST.path = null;
      return;
    }
    if (ST.path.guide || ST.path.cross || ST.path.transfer) {
      PATH = ST.path.guide ? guidePath(ST.path.from, ST.path.to) : indexedPath(ST.path.transfer || ST.path.cross);
      if (!PATH) ST.path = null;
      return;
    }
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
      if (ST.path.guide) html += '<p class="cz-meta">의학 자료까지 유사 논문만 경유한 경로입니다. 각 단계의 실제 연결 근거를 확인하세요.</p>';
      html += '<p class="cz-meta">' + esc(short(A.title, 30)) + " → " + esc(short(B.title, 30)) + " · " +
        (PATH.none ? "길 없음" : PATH.edges.length + "걸음") + " · " + (ST.pathFact ? "사실 연결만" : "가설 포함") + "</p>";
      if (PATH.none) {
        html += '<p class="cz-why">' + (!ST.expand ? "현재 범위 안에 두 노드를 잇는 사실 경로가 없습니다." : ST.pathFact ? "저장소 근거(사실 연결)만으로는 이어지지 않는다 — 「사실 연결만」을 끄면 가설 가지까지 타고 찾는다." : "가설 가지를 타도 이어지지 않는다.") +
          (!ST.expand || ST.pathLens ? "" : " 렌즈 꼭짓점을 거치게 하면 더 넓게 찾는다.") + "</p>";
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
        if (ST.mode === "mind") html += '<p class="cz-why">길은 지식 성좌, 원리·구조 거리, 추상화 사다리에서 강조됩니다.</p>';
      }
      html += '<div class="cz-actions">' + (PATH.none || ST.scope === "study" ? "" : '<button type="button" id="czAddPath">' + (ST.path.cross ? "+ 교차 근거 바구니 담기" : "+ 경로 전체 담기") + '</button>') +
        '<button type="button" data-act="pathclear">길 지우기</button></div>';
    }
    if (ST.path && (ST.path.guide || ST.path.cross || ST.path.transfer)) return html;
    html += '<label class="cz-pathq">도착 노드 찾기 <input type="search" id="czPathQ" placeholder="제목 · id · 태그" aria-label="길의 도착 노드 찾기" /></label>' +
      (ST.expand ? '<div class="cz-pathopt"><label><input type="checkbox" id="czPathFact"' + (ST.pathFact ? " checked" : "") + " /> 사실 연결만</label>" +
      '<label><input type="checkbox" id="czPathLens"' + (ST.pathLens ? " checked" : "") + " /> 렌즈 꼭짓점을 거쳐도 된다</label></div>" : "") +
      '<ul class="cz-edges" id="czPathHits"></ul>' +
      '<p class="cz-why">「' + esc(short(n.title, 24)) + "」 에서 고른 노드까지 가장 적은 걸음의 길을 찾아, 걸음마다 왜 이어지는지를 적는다.</p>";
    return html;
  }

  /* ── 그리기 ── */
  var view = E.create(document.getElementById("czCanvas"), { onSelect: function (i) { select(i >= 0 ? M.nodes[i].id : "", false); }, onHover: onHover });
  var spacing = document.getElementById("czSpacing"), scaleCore = 1;
  document.querySelector(".cz-camera").addEventListener("click", function (e) {
    var action = e.target.dataset.camera;
    if (action === "home") view.reset();
    if (action === "in" || action === "out") view.zoom(action === "in" ? 1.3 : 1/1.3);
    if (action === "spread" && ST.mode === "struct") {
      scaleCore = scaleCore === 1 ? 1.5 : 1;
      apply(true);
      if (PATH && !PATH.none) view.framePath(PATH.nodes);
      else if (ST.sel) view.focus(M.idx[ST.sel]);
    }
  });
  var lastMode = "";
  function circle(z, r) {
    var pts = [], i;
    for (i = 0; i < 48; i++) pts.push([Math.cos(Math.PI * 2 * i / 48) * r, Math.sin(Math.PI * 2 * i / 48) * r, z]);
    return pts;
  }
  var visibleGraph;
  function displayedGraph(on) {
    // 연대기·설계는 rebuild에서, 주제·종류·노트·경로는 apply에서 걸러진다.
    var nodes = M.nodes.filter(function (_, i) { return on[i]; }), edges = [];
    M.edges.forEach(function (e) {
      if (on[e.a] && on[e.b]) edges.push({ a:M.nodes[e.a].id, b:M.nodes[e.b].id, rel:e.rel, kind:e.kind, why:e.why });
    });
    return { nodes:nodes, edges:edges };
  }
  function structuralPositions(graph, pos, guides) {
    var nodes = graph.nodes, layout = layoutFor(nodes, graph.edges, D.lenses);
    // 화면 투영용 복사본만 펼친다. 거리·전달 점수와 고립층 반경은 그대로 둔다.
    nodes.forEach(function (n) {
      var point = layout.positions.get(n.id);
      pos[M.idx[n.id]] = scaleCore !== 1 && (n.kind === "lens" || layout.adj.get(n.id).size)
        ? point.map(function (x) { return x * scaleCore; }) : point;
    });
    D.lenses.forEach(function (lens) {
      var pole = pos[M.idx["lens:" + lens.key]];
      if (pole) guides.push({ pts:[[0,0,0],pole], label:lens.ko, at:pole.map(function (x) { return x * 1.10; }), pole:true });
    });
    return layout;
  }
  function apply(animate, keepBar) {
    var pos = [], on = [], guides = [], mineIds = ST.scope === "research" ? myNoteIds() : {}, fit = ST.mode !== lastMode;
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
        if (n.id === ST.sel || mineIds[n.id])
          neighborsOf(i).forEach(function (j) { nearby.add(M.nodes[j].id); });
      });
      M.nodes.forEach(function (n, i) { on[i] = passes(n, mineIds, nearby); pos[i] = ST.mode === "ladder" ? ladderPos(n) : skyPos(n); });
      if (PATH && !PATH.none) PATH.nodes.forEach(function (i) { on[i] = true; });   // 길 위의 점은 거르기와 상관없이 보인다
      if (ST.mode === "struct") {
        visibleGraph = displayedGraph(on);
        var active = structuralPositions(visibleGraph, pos, guides);
        if (active !== structure) fit = true;
        structure = active;
      } else if (ST.mode === "ladder") {
        (D.layers || []).forEach(function (name, l) {
          if (!M.nodes.some(function (n, i) { return on[i] && n.layer === l; })) return;
          var z = (l - 2) * LADDER_GAP;
          guides.push({ pts: circle(z, LADDER_R + 6), closed: true, label: l + " · " + name, at: [0, -(LADDER_R + 20), z] });
        });
      } else {
        var visible = new Set(M.nodes.filter(function (_, i) { return on[i]; }).map(function (n) { return n.cluster; }));
        (D.clusters || []).forEach(function (c) { if (visible.has(c.id) && c.label && c.id !== "lens") guides.push({ label: c.label, at: [c.x, c.y, c.z] }); });
      }
    }
    if (ST.mode !== "struct") visibleGraph = ST.sel && ST.scope === "research" ? displayedGraph(on) : null;
    view.setNight(ST.night);
    view.setGuides(guides);
    spacing.hidden = ST.mode !== "struct";
    spacing.setAttribute("aria-pressed", String(scaleCore > 1));
    spacing.textContent = "⤢ 간격 " + scaleCore + "×";
    view.setLayout(pos, on, { animate: animate, fit: fit, q: VIEW_Q[ST.mode], struct:ST.mode === "struct", fitR:MEDKOS_CZ_LAYOUT.pole * 1.05 });
    lastMode = ST.mode;
    view.setMatches(map);
    if (ST.scope === "study" && WZ.loaded) view.setMarks(wrongMarks());
    else view.setMarks(null);
    view.setPath(PATH && !PATH.none ? PATH : null);
    view.select(ST.sel && M.idx[ST.sel] !== undefined ? M.idx[ST.sel] : -1);
    syncTime();
    if (!keepBar) renderBar();
    renderSide(hits);
  }

  function select(id, focus) {
    stopTime();
    pendingReview = "";
    ST.sel = id && nodeOf(id) ? id : "";
    if (ST.path && (!ST.sel || !PATH || (PATH.none ? ST.sel !== ST.path.from : PATH.nodes.indexOf(M.idx[ST.sel]) < 0))) {
      var transient = ST.scope === "study" && ST.path.transfer;
      ST.path = null;
      if (transient) rebuild();
    }
    if (ST.mode === "mind" && ST.sel && ST.sel !== ST.center && !view.isOn(M.idx[ST.sel])) ST.center = ST.sel;   // 안 보이는 노드를 고르면 그 노드를 가운데로
    apply(true);
    if (ST.sel && focus) view.focus(M.idx[ST.sel]);
    persistRoute();
  }
  function persistRoute() {
    var h = "#scope=" + ST.scope + (ST.expand ? "&layer=expand" : ST.principle ? "&layer=principle" : "") +
      (ST.mode === "sky" ? "" : "&mode=" + ST.mode) + (ST.isolated ? "&isolated=1" : "") +
      (ST.design === "all" ? "" : "&design=" + ST.design) + (ST.year != null ? "&year=" + ST.year : "") +
      (ST.sel ? "&node=" + encodeURIComponent(ST.sel) : "") +
      (ST.path && ST.path.transfer && ST.sel === ST.path.from ? "&transfer=" + encodeURIComponent(ST.path.to) : "");
    try { history.replaceState(null, "", location.pathname + location.search + h); } catch (e) { /* file:// */ }
  }
  var hud = document.getElementById("czHud"), HUD_HELP = "점을 눌러 연결 보기";
  var tip = document.getElementById("czTip");
  function onHover(i, p) {
    if (!hud) return;
    if (i < 0) { hud.textContent = HUD_HELP; if (tip) tip.hidden = true; return; }
    var n = M.nodes[i], kind = KIND_NAME[n.kind] || n.kind;
    hud.textContent = kind + " · " + short(n.title, 70);
    if (!p || !tip) return;
    if (tip.hidden || tip.dataset.id !== n.id) {
      tip.dataset.id = n.id;
      var wrong = ST.scope === "study" && WZ.stats[n.id];
      tip.innerHTML = '<span class="cz-badge">' + esc(kind) + '</span><strong>' + esc(n.title) +
        '</strong>연결 ' + M.adj[i].length +
        (ST.scope !== "study" ? "" : wrong && wrong.wrong ? " · 오답 " + wrong.wrong + "회" : " · 오답 기록 없음");
      tip.hidden = false;
    }
    tip.style.left = Math.max(6, Math.min(p[0] + 16, tip.parentNode.clientWidth - tip.offsetWidth - 6)) + "px";
    tip.style.top = Math.max(6, p[1] + tip.offsetHeight + 16 < tip.parentNode.clientHeight ? p[1] + 16 : p[1] - tip.offsetHeight - 16) + "px";
  }

  /* ── 위쪽 막대 ── */
  var bar = document.getElementById("czBar"), spaces = document.getElementById("czSpaces");
  function switchSpace(scope, expand) {
    stopTime();
    pendingReview = "";
    if (scope !== ST.scope) ST.year = null;
    ST.design = "all";
    ST.scope = scope;
    setCross(false);
    var lab = document.getElementById("czLab");
    if (lab.open) lab.close();
    bridgeLab.hidden = scope !== "research";
    toolsToggle.hidden = scope !== "research";
    if (toolsToggle.hidden) showTools(false);
    ST.expand = scope === "research" && expand;
    ST.principle = false;
    ST.mode = "sky"; ST.center = ST.sel = ST.topic = ST.ask = ST.q = "";
    ST.isolated = ST.star = ST.mine = ST.core = ST.wrong = ST.drawer = false;
    ST.path = null; ST.pathFact = true; ST.pathLens = false;
    ST.expanded.clear();
    KIND_ORDER.forEach(function (k) { ST.kinds[k] = true; });
    lastMode = "";
    if (scope === "study") loadStore();
  }
  spaces.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.scope) {
      switchSpace(t.dataset.scope, false);
      rebuild(); select("", false);
    } else if (t.dataset.layer) {
      stopTime();
      ST.principle = t.dataset.layer === "principle" && !ST.principle;
      ST.expand = t.dataset.layer === "expand";
      ST.path = null; ST.pathFact = true; ST.pathLens = false;
      if (ST.mode === "mind" && !ST.expand) ST.mode = "sky";
      rebuild(); select(ST.sel, false);
    }
  });
  function topics() {
    var c = {};
    M.nodes.forEach(function (n) { if (n.topic && n.kind !== "lens") c[n.topic] = (c[n.topic] || 0) + 1; });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a] || (a < b ? -1 : 1); }).map(function (t) { return [t, c[t]]; });
  }
  var toolsToggle = document.getElementById("czToolsToggle"), researchPanel = document.getElementById("czResearchPanel");
  function showTools(open) {
    toolsToggle.setAttribute("aria-expanded", String(open));
    researchPanel.hidden = !open;
    if (open) requestAnimationFrame(paintYears);
    else { stopTime(); setCross(false); }
  }
  toolsToggle.onclick = function () { showTools(researchPanel.hidden); };
  document.getElementById("czToExtras").onclick = function () {
    var target = document.querySelector(".cz-extras summary");
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"center"});
  };
  function commandLabel(label) {
    return esc(label.slice(label.indexOf(" ") + 1));
  }
  var designs = { all:"전체", guideline:"가이드라인", meta:"메타/체계적고찰", rct:"RCT", cohort:"코호트", preclinical:"기초/전임상", review:"종설", other:"미분류" };
  function renderBar() {
    if (!bar) return;
    var study = ST.scope === "study", counts = {};
    spaces.querySelectorAll("[data-scope]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.scope === ST.scope)); });
    document.getElementById("czLayers").hidden = study;
    var layer = ST.expand ? "expand" : ST.principle ? "principle" : "verified";
    spaces.querySelectorAll("[data-layer]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.layer === layer)); });
    M.nodes.forEach(function (n) { counts[n.kind] = (counts[n.kind] || 0) + 1; });
    var html = '<div class="cz-row cz-commands"><div class="cz-modes" role="tablist" aria-label="보기">';
    MODES.forEach(function (m) {
      if ((!ST.expand && m[0] === "mind") || (study && m[0] === "struct")) return;
      html += '<button type="button" role="tab" data-mode="' + m[0] + '" title="' + m[1] + '" aria-selected="' + (ST.mode === m[0]) + '">' + commandLabel(m[1]) + "</button>";
    });
    html += '</div><input type="search" id="czQ" class="cz-q" placeholder="/  제목 · id · 태그" value="' + esc(ST.q) + '" aria-label="노드 찾기" />';
    if (study) {
      html += '<button type="button" class="cz-tog" data-tog="wrong" aria-pressed="' + ST.wrong + '">' +
        commandLabel("🔥 오답·복습 지도") + ' <span class="cz-n">' + WZ.weak.length + "</span></button>";
    }
    html += '<button type="button" class="cz-tog" data-tog="drawer" aria-expanded="' + ST.drawer + '" aria-controls="czDrawer">' + commandLabel("🎛 필터") +
      (ST.topic || ST.star || ST.mine || ST.core || ST.isolated || ST.design !== "all" || KIND_ORDER.some(function (k) { return !ST.kinds[k]; }) ? " •" : "") + '</button></div>';
    html += '<div id="czDrawer" class="cz-drawer"' + (ST.drawer ? "" : " hidden") + '><div class="cz-row">';
    html += '<button type="button" class="cz-tog" data-tog="night" aria-pressed="' + ST.night + '">다크 스튜디오</button>';
    if (!study) html += '<button type="button" class="cz-tog" data-tog="isolated" aria-pressed="' + ST.isolated + '">고립 논문 포함</button>';
    html += '<select id="czTopic" aria-label="주제"><option value="">주제 전체</option>';
    topics().forEach(function (t) { html += '<option value="' + esc(t[0]) + '"' + (ST.topic === t[0] ? " selected" : "") + ">" + esc(t[0]) + " (" + t[1] + ")</option>"; });
    html += '</select><button type="button" class="cz-tog" data-tog="star" aria-pressed="' + ST.star + '">⭐ 랜드마크만</button>';
    if (!study) html += '<button type="button" class="cz-tog" data-tog="mine" aria-pressed="' + ST.mine + '">📝 내 노트</button>' +
      '<button type="button" class="cz-tog" data-tog="core" aria-pressed="' + ST.core + '">✨ 핵심만</button>';
    html += '<button type="button" class="cz-tog" data-act="reset">시점 처음으로</button></div>';
    if (!study) html += '<div class="cz-row cz-designs" role="group" aria-label="근거 수준"><strong>근거 수준</strong>' +
      Object.keys(designs).map(function (k) {
        return '<button type="button" class="cz-tog" data-design="' + k + '" aria-pressed="' + (ST.design === k) + '">' + designs[k] + '</button>';
      }).join("") + '</div>';
    html += '<div class="cz-row cz-kinds" aria-label="종류">';
    KIND_ORDER.forEach(function (k) {
      if (!counts[k] || (k === "lens" && (ST.expand || ST.mode === "struct"))) return;
      html += '<button type="button" class="cz-chip" data-kind="' + k + '" aria-pressed="' + !!ST.kinds[k] + '"><span class="cz-dot" data-c="' + KIND_COLOR[k] + '"></span>' + esc(KIND_NAME[k] || k) + ' <span class="cz-n">' + counts[k] + "</span></button>";
    });
    html += '<span class="cz-key"><span class="cz-line"></span>사실' +
      (ST.expand ? ' <span class="cz-line hyp"></span>가설' : "") +
      (ST.expand || ST.principle ? ' <span class="cz-line hyp cz-principle"></span>정량 원리 가설' : "") +
      (study ? ' <span class="cz-ring one"></span>오답 · 복습 <span class="cz-ring two"></span>확신한 오답' : "") + '</span></div></div>';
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
    rebuild(); apply(true); persistRoute();
  }
  bar.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.mode) {
      ST.mode = t.dataset.mode;
      if (ST.mode === "mind" && ST.sel) ST.center = ST.sel;
      apply(true); persistRoute();
    }
    else if (t.dataset.tog === "drawer") {
      ST.drawer = !ST.drawer; renderBar(); bar.querySelector("[data-tog=drawer]").focus();
    } else if (t.dataset.design) {
      stopTime();
      ST.design = t.dataset.design;
      rebuild(); apply(false); persistRoute();
      bar.querySelector('[data-design="' + ST.design + '"]').focus();
    } else if (t.dataset.tog) {
      ST[t.dataset.tog] = !ST[t.dataset.tog];
      if (t.dataset.tog === "isolated") {
        stopTime();
        ST.core = false;
        rebuild(); persistRoute();
      }
      if (t.dataset.tog === "wrong") { ST.sel = ""; persistRoute(); }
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
  /* ── 논문 연대기. 전체 연도에서만 연도 미상의 논문을 포함한다. ── */
  var time = document.getElementById("czTime"), slider = document.getElementById("czYear");
  var play = document.getElementById("czPlay"), bars = document.getElementById("czBars");
  var range = R.yearRange(D.nodes), years = new Map(), timer = 0;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  D.nodes.forEach(function (n) {
    if (n.kind === "paper" && n.year) years.set(n.year, (years.get(n.year) || 0) + 1);
  });
  if (range) {
    slider.min = range.min; slider.max = range.max;
    document.getElementById("czMin").textContent = range.min;
    document.getElementById("czMax").textContent = range.max;
    play.disabled = range.min === range.max;
  }
  function paintYears() {
    if (!range || time.hidden || !bars.clientWidth) return;
    var w = bars.clientWidth, h = bars.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    bars.width = Math.round(w * dpr); bars.height = Math.round(h * dpr);
    var ctx = bars.getContext("2d"), css = getComputedStyle(bars);
    ctx.scale(dpr, dpr);
    var step = w / (range.max - range.min + 1), peak = Math.max.apply(null, Array.from(years.values()));
    years.forEach(function (count, year) {
      var height = Math.max(2, Math.sqrt(count / peak) * h);
      var key = year === ST.year ? "--warn" : ST.year == null || year <= ST.year ? "--accent" : "--border-strong";
      ctx.fillStyle = css.getPropertyValue(key).trim();
      ctx.fillRect((year - range.min) * step, h - height, Math.max(1, step - 2), height);
    });
  }
  if (window.ResizeObserver) new ResizeObserver(paintYears).observe(bars);
  new MutationObserver(paintYears).observe(document.documentElement, { attributes:true, attributeFilter:["data-theme"] });
  function syncTime() {
    time.hidden = ST.scope !== "research" || !range;
    if (time.hidden) return;
    var all = ST.year == null;
    slider.value = all ? range.max : ST.year;
    var when = all ? "전체" : ST.year + "년까지";
    slider.setAttribute("aria-valuetext", when);
    document.getElementById("czWhen").textContent = when;
    toolsToggle.textContent = all ? "연구 도구" : "연구 도구 · " + when;
    var shown = M.nodes.filter(function (n,i) { return n.kind === "paper" && view.isOn(i); });
    var cohort = all ? shown : shown.filter(function (n) { return n.year === ST.year; });
    document.getElementById("czNew").textContent = "표시 " + shown.length + "편 · " +
      (all ? "" : "당해 " + cohort.length + "편 · ") + "⭐ " + cohort.filter(function (n) { return n.landmark; }).length;
    paintYears();
  }
  function stopTime() {
    clearInterval(timer); timer = 0;
    play.textContent = "▶ 시간 흐름 재생"; play.setAttribute("aria-pressed", "false");
  }
  function setYear(year) {
    ST.year = year;
    rebuild();
    apply(false); persistRoute();
  }
  slider.addEventListener("input", function () { stopTime(); setYear(Number(slider.value)); });
  document.getElementById("czAllYears").addEventListener("click", function () { stopTime(); setYear(null); });
  play.addEventListener("click", function () {
    if (timer) { stopTime(); return; }
    var steps = R.playbackYears(D, ST);
    if (!steps.length) return;
    var pos = ST.year == null ? 0 : steps.findIndex(function (y) { return y > ST.year; });
    if (pos < 0) pos = 0;
    function next() {
      setYear(steps[pos++]);
      if (pos === steps.length) stopTime();
    }
    play.textContent = "Ⅱ 정지"; play.setAttribute("aria-pressed", "true");
    timer = setInterval(next, reduced.matches ? 1600 : 850);
    next();
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) stopTime(); });
  window.addEventListener("pagehide", stopTime);

  function designBadge(n) {
    var key = R.designOf(n);
    return '<span class="cz-design" data-study="' + key + '" title="' + esc(n.studyCue || "명시적인 설계 표지 없음") + '">' +
      R.studyLabels[key] + '</span>';
  }
  function pyramid(papers) {
    var counts = R.studyCounts(papers), total = papers.length;
    var bands = [
      ["가이드라인", counts.guideline], ["메타·체계적고찰", counts.meta], ["RCT", counts.rct],
      ["코호트·관찰", counts.cohort], ["기초·전임상", counts.preclinical]
    ];
    var peak = Math.max.apply(null, bands.map(function (b) { return b[1]; }).concat(1));
    return '<section class="cz-pyramid"><h3>근거 피라미드 <span class="cz-n">논문 ' + total + '편</span></h3>' +
      (total ? bands.map(function (b) {
        return '<div><span>' + b[0] + '</span><meter aria-hidden="true" min="0" max="' + peak + '" value="' + b[1] + '"></meter><b>' + b[1] + '</b></div>';
      }).join("") + '<p>종설 ' + counts.review + ' · 미분류 ' + counts.other + '편</p>' +
        '<small>제목·초록에 나온 설계 표지 기준입니다. 실제 설계와 근거의 질은 원문에서 확인하세요.</small>' :
        '<p>이 범위에 연결된 논문이 없습니다.</p>') + '</section>';
  }
  function profileHtml(counts) {
    var filled = counts.filter(Boolean).length;
    return '<div class="cz-profile" role="list" aria-label="중개의학 ' + filled + '층 연결">' +
      ["구조·유전체", "기초", "임상", "논문", "수학·연구", "3D 병변"].slice(0, counts.length).map(function (label, i) {
        return '<div role="listitem" class="' + (counts[i] ? "has" : "gap") + '" title="' + R.layerNames[i] +
          '"><b>' + (counts[i] || "비어 있음") + '</b><span>' + label + '</span></div>';
      }).join("") + '</div>';
  }
  function evidenceHtml(n) {
    var counts = R.coverage(facts, [n.id]);
    var html = '<h3>중개의학 ' + counts.length + '층 프로파일</h3>' + profileHtml(counts) +
      '<p class="cz-meta">현재 연도·설계 범위의 사실 연결로 한두 걸음에 닿는 카드 수입니다. 선택한 카드는 제외합니다.</p>';
    var rows = R.chronology(facts, n.id);
    if (rows.length) html += '<details class="cz-group cz-years" open><summary>연도순 근거 연표 · ' + rows.length +
      '편</summary>' + pyramid(rows.map(function (r) { return r.node; })) + '<ol class="cz-edges">' + rows.map(function (r) {
        return '<li><b>' + R.paperInfo(r.node) + '</b> ' + designBadge(r.node) + '<button class="cz-go" data-go="' + esc(r.node.id) + '">' +
          esc(r.node.title) + '</button><span class="cz-meta">' + esc(r.reasons.join(" · ")) + '</span></li>';
      }).join("") + '</ol></details>';
    return html;
  }

  /* ── 바구니만 별도 로컬 저장. 논문을 보낸 뒤에는 기존 연구 트랙 동기화를 쓴다. ── */
  var RESEARCH_KEY = "medkos_research";
  var basket = document.getElementById("czBasket"), basketButton = document.getElementById("czBasketBtn");
  var trackSelect = document.getElementById("czTrack"), result = document.getElementById("czResult");
  var manual = document.getElementById("czManual"), tracks = D.nodes.filter(function (n) { return n.kind === "prep"; });
  function basketIds() { return MEDKOS_BASKET.ids(catalog); }
  function basketCards() { return basketIds().map(function (id) { return catalog.get(id); }); }
  function syncBasket() {
    basketButton.hidden = ST.scope !== "research";
    if (basketButton.hidden && basket.open) basket.close();
    var ids = basketIds();
    document.getElementById("czCount").textContent = ids.length + "/10";
    var add = document.getElementById("czAddNode");
    if (add) {
      add.disabled = ids.includes(ST.sel);
      add.textContent = add.disabled ? "✓ 바구니에 담김" : "+ 근거 바구니 담기";
    }
  }
  function saveBasket(ids) {
    if (!MEDKOS_BASKET.save(ids)) return false;
    syncBasket();
    return true;
  }
  function collect(ids, statusId) {
    var out = R.addBasket(basketIds(), ids, catalog), msg = out.error;
    if (!msg) {
      if (!saveBasket(out.ids)) msg = "이 기기에 바구니를 저장하지 못했습니다.";
      else msg = out.added ? out.added + "개를 담았습니다. 바구니에 총 " + out.ids.length + "개가 있습니다." : "이미 모두 담겨 있습니다.";
    }
    var status = document.getElementById(statusId || "czBasketStatus");
    if (status) status.textContent = msg;
  }
  function renderBasket() {
    var cards = basketCards(), n = cards.filter(function (card) { return card.kind === "paper"; }).length;
    result.textContent = ""; manual.hidden = true; manual.value = "";
    document.getElementById("czComparison").hidden = !n;
    var rows = R.comparisonRows(cards);
    document.getElementById("czPreview").innerHTML = n ?
      '<thead><tr><th scope="col">' + rows[0].map(esc).join('</th><th scope="col">') + '</th></tr></thead><tbody>' +
      rows.slice(1).map(function (row) { return "<tr><td>" + row.map(esc).join("</td><td>") + "</td></tr>"; }).join("") +
      "</tbody>" : "";
    document.getElementById("czItems").innerHTML = cards.length ?
      '<ol class="cz-basket-list">' + cards.map(function (card) {
        return '<li><div><span class="cz-meta">' + (card.kind === "paper" ? R.paperInfo(card) : esc(KIND_NAME[card.kind])) +
          '</span> ' + (card.kind === "paper" ? designBadge(card) : "") + '<button class="cz-go" data-visit="' + esc(card.id) + '">' + esc(card.title) + '</button></div>' +
          '<button class="cz-x" data-drop="' + esc(card.id) + '" aria-label="' + esc(card.title) + ' 빼기">✕</button></li>';
      }).join("") + '</ol><h3>담은 카드의 층별 구성</h3>' + profileHtml(R.layerCounts(cards, allFacts.hasAtlas)) :
      '<p class="cz-meta">카드를 고르고 “+ 근거 바구니 담기”를 누르거나 최단 경로 전체를 담아 보세요.</p>';
    var send = document.getElementById("czSend");
    send.disabled = !n || !tracks.length;
    send.textContent = n ? "논문 " + n + "편 전송" : "담은 논문 없음";
    document.getElementById("czBrief").disabled = cards.length < 2;
    if (cards.length < 2) result.textContent = "브리핑에는 카드가 두 개 이상 필요합니다.";
  }
  function trackLink() {
    var tr = catalog.get(trackSelect.value);
    document.getElementById("czTrackLink").href = tr ? tr.url : "research.html";
  }
  function openBasket() {
    stopTime();
    var state = rJson(RESEARCH_KEY, {}), last = trackSelect.value || state.active;
    trackSelect.innerHTML = tracks.map(function (tr) {
      return '<option value="' + esc(tr.id) + '"' + (tr.id === last ? " selected" : "") + '>' + esc(tr.title) + '</option>';
    }).join("");
    trackLink(); renderBasket(); basket.showModal(); basket.scrollTop = 0;
  }
  basketButton.addEventListener("click", openBasket);
  trackSelect.addEventListener("change", function () { result.textContent = ""; trackLink(); });
  basket.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.drop) {
      if (saveBasket(basketIds().filter(function (id) { return id !== t.dataset.drop; }))) renderBasket();
      else result.textContent = "바구니를 저장하지 못했습니다.";
    } else if (t.dataset.visit) {
      var id = t.dataset.visit, card = catalog.get(id);
      basket.close();
      if (!nodeOf(id)) {
        ST.year = null; ST.design = "all";
        if (card.kind === "prep" || card.kind === "lab" || card.kind === "reasoning") { ST.expand = true; ST.principle = false; }
        if (card.kind === "paper") ST.isolated = true;
        rebuild();
      }
      ST.q = ""; select(id, true);
    } else if (t.id === "czSend") {
      var tr = catalog.get(trackSelect.value), change;
      try {
        var state = JSON.parse(localStorage.getItem(RESEARCH_KEY) || "{}");
        change = R.transfer(state, tr, basketCards(), new Date().toISOString());
        if (!change) throw new Error();
        if (change.added.length) localStorage.setItem(RESEARCH_KEY, JSON.stringify(change.state));
      } catch (err) {
        result.textContent = "트랙을 읽거나 저장하지 못했습니다. 기존 자료를 유지합니다."; return;
      }
      result.textContent = change.added.length ? tr.sub + "에 논문 " + change.added.length + "편을 추가했습니다." :
        "모든 논문이 이미 이 트랙에 있습니다. 기존 메모를 유지합니다.";
      if (SYNC && SYNC.touch) change.added.forEach(function (pid) {
        SYNC.touch("research", { trackId:tr.id, paperId:pid, deleted:false });
      });
    } else if (t.id === "czBrief" || t.dataset.export) {
      var ids = basketIds(), formats = { md:R.comparisonTableMd, vancouver:R.citationsVancouver, bibtex:R.citationsBibtex };
      var text = t.dataset.export ? formats[t.dataset.export](basketCards()) : ids.length >= 2 && R.briefing(allFacts, ids);
      if (!text) { renderBasket(); return; }
      copy(text, function (ok) {
        result.textContent = ok ? (t.dataset.export ? "복사했습니다." : "브리핑을 복사했습니다. GPT 또는 Claude에 붙여 넣으세요.") : "아래 글을 선택해 복사하세요.";
        manual.hidden = ok;
        if (!ok) { manual.value = text; manual.focus(); manual.select(); }
      });
    }
  });
  MEDKOS_BASKET.observe(function () {
    syncBasket(); if (basket.open) renderBasket();
  });

  /* ── 교차 분야 탐색: 현재 레이어·연도·설계의 사실망에서만 찾는다. ── */
  var cross = document.getElementById("czCross"), crossBtn = document.getElementById("czCrossBtn");
  var domainA = document.getElementById("czDomainA"), domainB = document.getElementById("czDomainB");
  var results = document.getElementById("czCrossResults"), pairs = document.getElementById("czPairs");
  var crossRows = [], crossGraph, viaOnly = false;
  var presets = [["Cardiology","Nephrology"], ["Hematology","구조생물학"], ["Infectious Disease","유전체학"],
                 ["Cardiology","3D 해부·병변"], ["Cardiology","AI 기초"]];
  function setCross(open) {
    cross.hidden = !open;
    crossBtn.setAttribute("aria-expanded", String(open));
    if (open) { stopTime(); renderCross(); }
  }
  function renderCross() {
    if (cross.hidden) return;
    var names = new Set(Object.keys(R.specialDomains));
    D.nodes.forEach(function (n) {
      if (n.topic && (ST.expand || !["lab","prep","reasoning","lens"].includes(n.kind))) names.add(n.topic);
    });
    var options = Array.from(names).sort().map(function (name) {
      return '<option>' + esc(name) + '</option>';
    }).join("");
    [domainA, domainB].forEach(function (sel,i) {
      var keep = sel.value;
      sel.innerHTML = options;
      sel.value = names.has(keep) ? keep : presets[0][i];
    });
    var a = domainA.value, b = domainB.value;
    pairs.innerHTML = presets.map(function (p,i) {
      return '<button class="cz-tog" type="button" data-pair="' + i + '" aria-pressed="' + (p[0] === a && p[1] === b) +
        '">' + p[0] + ' × ' + p[1] + '</button>';
    }).join("");
    var data = R.crossBridge(crossGraph, a, b);
    crossRows = [];
    function column(title, rows, hubs, extra) {
      return '<section><h3>' + title + ' <span class="cz-n">' + rows.length + '</span>' + (extra || "") + '</h3><div>' + rows.map(function (r) {
        var i = crossRows.push(r) - 1;
        var name = hubs ? nodeOf(r.id).title : r.ids.map(function (id) { return short(nodeOf(id).title, 28); }).join(" → ");
        var detail = hubs ? a + " " + r.left + "개 · " + b + " " + r.right + "개" :
          r.steps.length === 1 ? r.steps[0].why : "사실 연결 " + r.steps.length + "걸음";
        return '<button type="button" data-cross="' + i + '"><b>' + esc(short(name, 92)) + '</b><small>' + esc(detail) + '</small></button>';
      }).join("") + (rows.length ? "" : '<small>해당 없음</small>') + '</div></section>';
    }
    var found = data.paths.length > 0;
    document.getElementById("czCrossNote").textContent = a === b ? "서로 다른 두 분야를 선택하세요." :
      (ST.year == null ? "전체 연도" : ST.year + "년까지") + " · " + designs[ST.design] +
      (found ? " · 결과를 누르면 경로와 단계별 근거가 열립니다." : " · 세 걸음 이내의 사실 경로가 없습니다.");
    results.innerHTML = found ? column("직접 연결", data.direct) + column("공통 교량", data.hubs, true) +
      column("최단 경로 · 상위 5개", viaOnly ? data.via : data.paths, false,
        '<button class="cz-tog" type="button" id="czVia" aria-pressed="' + viaOnly + '">경유만</button>') : "";
  }
  crossBtn.addEventListener("click", function () { setCross(cross.hidden); });
  cross.addEventListener("change", renderCross);
  cross.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.id === "czVia") {
      viaOnly = !viaOnly; renderCross(); document.getElementById("czVia").focus();
      return;
    }
    if (t.id === "czCrossClose") { setCross(false); crossBtn.focus(); return; }
    if (t.dataset.pair != null) {
      var p = presets[Number(t.dataset.pair)];
      domainA.value = p[0]; domainB.value = p[1]; renderCross();
      return;
    }
    var route = crossRows[Number(t.dataset.cross)];
    if (!route) return;
    stopTime(); setCross(false);
    ST.q = ""; ST.drawer = false;
    ST.path = { from:route.ids[0], to:route.ids[route.ids.length-1], cross:route };
    ST.sel = route.id || ST.path.from;
    ST.pathFact = true;
    if (ST.mode === "mind") ST.mode = "sky";
    apply(true); persistRoute();
    if (PATH) view.framePath(PATH.nodes);
    side.scrollTop = 0;
    document.getElementById("czCanvas").scrollIntoView({ block:"nearest" });
  });

  var bridgeLab = document.getElementById("czBridgeLab"), bridgeKind = "all", bridgeOffset = 0;
  var bridgeNames = {all:"전체",verified_bridge:"기록된 브리지",hypothesis_bridge:"가설 브리지",research_gap:"연구 공백(Gap)"};
  var bridgeA = document.getElementById("czPaperA"), bridgeC = document.getElementById("czPaperC");
  var bridgeRows = [], bridgeList = document.getElementById("czBridgeList");
  function listBridges() {
    var cross = document.getElementById("czBridgeOnly").checked;
    var rows = bridgeRows.filter(function (r) { return (!cross || r.crossTopic) && (bridgeKind === "all" || bridgeKind === r.kind); });
    bridgeList.innerHTML = '<div class="cz-row">' + Object.keys(bridgeNames).map(function (kind) {
      return '<button type="button" class="cz-tog" data-filter="' + kind + '" aria-pressed="' + (kind === bridgeKind) + '">' + bridgeNames[kind] + '</button>';
    }).join("") + '<span class="cz-meta">' + rows.length + '쌍</span></div><div class="cz-pairs">' +
      rows.slice(bridgeOffset,bridgeOffset+4).map(function (r) {
        return '<button type="button" data-bridge="' + r.key + '"><strong>' + bridgeNames[r.kind] + ' · ' + r.gapTension +
          '</strong><br>' + [r.a,r.c].map(function (id) { return esc(short(catalog.get(id).title,55)); }).join(" ↔ ") + '</button>';
      }).join("") + '</div><div class="cz-row">' +
      (bridgeOffset ? '<button type="button" data-step="-4">이전</button>' : "") +
      (bridgeOffset+4 < rows.length ? '<button type="button" data-step="4">다음</button>' : "") + '</div>';
  }
  bridgeLab.addEventListener("toggle",function () {
    if (!bridgeLab.open || bridgeA.options.length) return;
    var d = D.discoveries || {}, seen = new Set();
    function add(r,kind) {
      var key = JSON.stringify([r.a,r.c]);
      if (!catalog.has(r.a) || !catalog.has(r.c) || seen.has(key)) return;
      seen.add(key);
      bridgeRows.push(Object.assign({},r,{kind:kind,key:bridgeRows.length}));
    }
    (d.researchGaps || []).forEach(function (r) { add(r,r.kind); });
    (d.hypothesisBridges || []).forEach(function (r) { add(r,r.kind); });
    (d.bridgeHubs || []).forEach(function (h) { h.pairs.forEach(function (r) { add(r,h.kind); }); });
    bridgeA.innerHTML = bridgeC.innerHTML = D.nodes.filter(function (n) { return n.kind === "paper"; }).map(function (n) {
      return '<option value="' + esc(n.id) + '">' + esc(n.title) + '</option>';
    }).join("");
    bridgeC.selectedIndex = 1;
    listBridges();
  });
  document.getElementById("czBridgeOnly").onchange = function () { bridgeOffset = 0; listBridges(); };
  bridgeLab.addEventListener("click",function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.filter || t.dataset.step) {
      bridgeKind = t.dataset.filter || bridgeKind;
      bridgeOffset = t.dataset.step ? bridgeOffset + Number(t.dataset.step) : 0;
      listBridges();
      return;
    }
    var row = bridgeRows[t.dataset.bridge];
    if (row) { bridgeA.value = row.a; bridgeC.value = row.c; }
    var pair = R.inspectPaperBridge(allFacts,D,bridgeA.value,bridgeC.value);
    var msg = document.getElementById("czBridgeMsg");
    msg.textContent = !pair ? "서로 다른 논문을 골라 주세요." : pair.kind === "unclassified" ?
      "분류된 매개 후보가 없습니다. 연구 공백으로 판정할 수 없습니다." : "";
    if (msg.textContent) return;
    switchSpace("research",pair.kind === "hypothesis_bridge");
    ST.year = null; ST.isolated = true;
    ST.path = {from:pair.a,to:pair.c,bridge:pair};
    ST.sel = pair.a;
    rebuild(); apply(true); persistRoute();
    if (PATH) view.framePath(PATH.nodes);
    bridgeLab.open = false;
    side.scrollTop = 0;
    document.getElementById("czCanvas").scrollIntoView({block:"nearest"});
  });
  function bridgePanel(p) {
    var route = p.kind === "verified_bridge" ? p.factPath : p.hypothesisPath;
    var middle = route ? catalog.get(route.ids[1]).title : p.gap ? "? 연결점 없음" : p.sharedTerms.join(" · ") + " ?";
    var sep = p.gap ? " ··· " : route === p.factPath ? " ──▶ " : " - - ▶ ";
    var html = '<section class="cz-near"><h3>' + bridgeNames[p.kind] + '</h3><p>' +
      [catalog.get(p.a).title,middle,catalog.get(p.c).title].map(esc).join(sep) + '</p>';
    if (p.gap) {
      html += '<p>현재 저장소 기준 · ' + esc(p.gap.disconnectReasons.join(" · ")) + '</p>' +
        '<a href="research.html?gap=' + encodeURIComponent(p.gap.gapId) + '#gapDesk">📌 연구 공백 소스로 정리/저장</a>';
    } else if (p.kind === "verified_bridge") {
      html += '<p class="cz-meta">두 논문이 같은 카드에 연결돼 있다는 기록입니다. 두 결과가 서로를 뒷받침한다는 뜻은 아닙니다.</p>' +
        '<p>저장소 연결 근거 · ' + route.steps.map(function (s) { return esc(s.why || s.rel); }).join(" → ") + '</p>';
      if (p.hubs.length > 1) html += '<p>다른 중점 · ' + p.hubs.slice(1).map(function (n) { return esc(n.title); }).join(" · ") + '</p>';
    } else {
      html += '<p>원문 대조 대기 · 공통 단서 ' + esc(p.sharedTerms.join(" · ")) + '</p>' +
        ["두 원문의 대상·방법 대조","중간 기전을 직접 검증했는지 확인","반대 근거 확인"].map(function (s) {
          return '<label><input type="checkbox"> ' + s + '</label><br>';
        }).join("");
    }
    return html + '<div class="cz-actions"><button type="button" id="czAddPath">🧺 근거 바구니 담기</button>' +
      '<button type="button" data-act="pathclear">강조 해제</button></div></section>';
  }


  function recommendations() {
    // 시간과 공간이 바뀌면 추천도 지금 열린 그래프 안에서 다시 센다.
    var topics = new Map(), bridges = [];
    M.nodes.forEach(function (n, i) {
      var cross = [], links = 0;
      M.adj[i].forEach(function (k) {
        var e = M.edges[k], other = M.nodes[e.a === i ? e.b : e.a];
        if (e.kind !== "fact") return;
        if (other.cluster !== n.cluster) cross.push(other.cluster);
        if (other.kind === "concept" || other.kind === "basic") links++;
      });
      if (new Set(cross).size >= 2) bridges.push({ id:n.id, cross:cross.length });
      if (n.kind !== "paper" || !n.topic) return;
      var entry = topics.get(n.topic) || { topic:n.topic, papers:0, links:0, uncovered:0 };
      entry.papers++; entry.links += links;
      if (!links) entry.uncovered++;
      topics.set(n.topic, entry);
    });
    var holes = Array.from(topics.values()).filter(function (v) { return v.uncovered; })
      .sort(function (a,b) { return b.uncovered-a.uncovered || a.links-b.links || a.topic.localeCompare(b.topic, "ko"); });
    bridges.sort(function (a,b) { return b.cross-a.cross || a.id.localeCompare(b.id, "en"); });
    var html = '<div class="cz-rec"><h2>오늘의 추천</h2>' +
      '<p class="cz-meta">현재 범위 · 노드 ' + M.nodes.length + '개 · 사실 연결 ' + M.edges.filter(function (e) { return e.kind === "fact"; }).length + '개</p>';
    var visible = M.nodes.filter(function (n, i) { return n.kind === "paper" && view.isOn(i); });
    html += pyramid(visible) + routeExample();
    if (holes.length) html += '<h3>🕳 지식의 빈자리 Top 3</h3><p class="cz-meta">정리본과 직접 연결된 사실 근거가 없는 논문이 많은 주제</p>' +
      holes.slice(0,3).map(function (t) {
        return '<button data-hole="' + esc(t.topic) + '"><b>' + esc(t.topic) + '</b><small>논문 ' + t.papers +
          '편 · 연결 ' + t.links + '건 · 미연결 ' + t.uncovered + '편</small></button>';
      }).join("");
    if (bridges.length) html += '<h3>🌉 교량 허브 Top 5</h3>' + bridges.slice(0,5).map(function (b) {
      return '<button data-go="' + esc(b.id) + '"><b>' + esc(short(nodeOf(b.id).title, 44)) +
        '</b><small>다른 묶음과 사실 연결 ' + b.cross + '건</small></button>';
    }).join("");
    return html + "</div>";
  }
  function groupsHtml(n, rows) {
    var groups = R.groupNames.map(function () { return []; });
    rows.forEach(function (r) { groups[R.edgeGroup(n, r.o, r.rel)].push(r); });
    if (!rows.length) return '<p class="cz-meta">현재 범위에 직접 연결된 사실 근거가 없습니다.</p>';
    return groups.map(function (items, i) {
      if (!items.length) return "";
      return '<details class="cz-group" open><summary>' + R.groupNames[i] + ' <span class="cz-n">' + items.length +
        '</span></summary>' + edgeList(items) + '</details>';
    }).join("");
  }
  function transferHtml(n) {
    var data = R.learningTransferPaths(facts,n.id,ST.mode === "struct" ? structure.positions : null);
    function button(r) {
      var reasons = [];
      if (r.seeAlso) reasons.push("관련 단원 직접 연결");
      (r.viaRoots || []).forEach(function (root) { reasons.push("공통 기초 " + root.title); });
      if (r.sharedPapers) reasons.push("공유 논문 " + r.sharedPapers + "편");
      if (r.sharedLenses && r.sharedLenses.length) reasons.push("공유 렌즈 " + r.sharedLenses.length + "개");
      if (r.score != null) reasons.push("관련도 " + r.score.toFixed(2));
      reasons.push(r.hops + "걸음");
      if (r.distance != null) reasons.push("거리 " + r.distance.toFixed(1));
      return '<button type="button" data-transfer="' + esc(r.id) + '">' +
        (n.kind === "basic" ? "" : '<b>' + esc(r.topic) + '</b>') + esc(r.title) +
        '<small>' + esc(reasons.join(" · ")) + '</small></button>';
    }
    var rows = data.hubByTopic.map(function (g) {
      return '<h4>' + esc(g.topic) + ' · ' + g.items.length + '개</h4>' + g.items.map(button).join("");
    }).join("") + data.paths.slice(0,10).map(button).join("");
    var eligible = data.hubByTopic.length >= 2 || data.paths.some(function (r) { return r.viaRoots.length; });
    var quiz = eligible && window.MEDKOS_FEATURES && window.MEDKOS_FEATURES.ENABLE_CONSTELLATION_BRIDGE_QUIZ ?
      '<a class="cz-btn" target="_blank" rel="noopener" href="index.html?bridge_quiz=' + encodeURIComponent(n.id) +
      '">공통 기전으로 타과목 통합 퀴즈 풀기 · 5~8문항 ↗</a>' : "";
    return '<section class="cz-links cz-learning-paths"><h3>🌉 과목 간 학습 전달 경로 (관련도·거리순)</h3>' + quiz +
      (rows || '<p class="cz-meta">현재 범위에서 전달할 사실 경로가 없습니다.</p>') +
      (data.paths.length ? '<details><summary>관련도 계산 기준</summary><small>관련 단원 직접 연결 2점, 공통 기초마다 1 / log₂(2 + 받치는 단원 수), 공유 논문당 0.5점, 공유 렌즈당 0.25점입니다. 구조 보기에서는 0.25 / (1 + 거리 / 40)을 더합니다. 논문 연결은 제목·초록의 용어 일치입니다.</small></details>' : "") +
      '</section>';
  }
  function showTransfer(from,to,animate) {
    var routes = R.learningTransferPaths(facts,from);
    var path = routes.paths.concat(routes.hubByTopic.flatMap(function (g) { return g.items; }))
      .find(function (r) { return r.id === to; });
    if (!path) return false;
    stopTime();
    ST.sel = from; ST.q = "";
    ST.path = { from:from, to:to, transfer:path };
    ST.pathFact = true;
    if (ST.mode === "mind") ST.mode = "sky";
    if (ST.scope === "study") rebuild();
    apply(animate); persistRoute();
    if (PATH) view.framePath(PATH.nodes);
    side.scrollTop = 0;
    if (animate) document.getElementById("czCanvas").scrollIntoView({block:"nearest"});
    return true;
  }

  var chainBasket = [];
  function chainHtml(n) {
    var layers = R.translationalChain(R.factIndex(visibleGraph),n.id,{ includeHyp:ST.principle || ST.expand });
    // 중간 카드를 빼면 경로가 끊기므로, 한 경로 전체가 들어갈 때만 추가한다.
    var ids = [n.id];
    var list = layers.map(function (layer,level) {
      var lead = layer.items[0];
      if (lead && !lead.hyp) ids = R.addBasket(ids,lead.ids,catalog).ids || ids;
      function item(path) {
        var badge = path.hyp ? '<span class="cz-badge hyp' + (path.principle ? ' cz-principle' : '') + '">' +
          (path.principle ? "정량 원리 가설" : "가설 포함") + '</span>' : '<span class="cz-fact">사실</span>';
        var card = path.node;
        if (!path.hops) return '<strong>선택한 자료 · ' + esc(short(card.title,42)) + '</strong>';
        return '<button type="button" data-go="' + esc(card.id) + '">' + esc(short(card.title,64)) +
          '<small>' + badge + ' · ' + path.hops + '걸음' + (level === 4 ? ' · ' + R.studyLabels[R.designOf(card)] : '') +
          (path.hops === 2 ? ' · ' + esc(short(nodeOf(path.ids[1]).title,26)) + ' 경유' : '') + '</small></button>';
      }
      var items = layer.items;
      return '<li><h4>' + layer.name + ' <span class="cz-n">' + items.length + '</span></h4>' +
        (items.length ? items.slice(0,2).map(item).join("") : '<small>두 걸음 안에 연결된 자료가 없습니다.</small>') +
        (items.length > 2 ? '<details><summary>' + (items.length-2) + '개 더 보기</summary>' +
          items.slice(2).map(item).join("") + '</details>' : '') + '</li>';
    }).join("");
    chainBasket = ids;
    return '<section class="cz-chain cz-links"><h3>🧬 중개 의학 수직 사슬</h3>' +
      '<p class="cz-meta">현재 저장소·필터 범위 기준 · 선택한 자료에서 두 걸음 이내의 연결을 층별로 모았습니다.</p>' +
      '<ol>' + list + '</ol><p class="cz-meta">선택한 자료와 층별 첫 사실 경로를 10개까지 담습니다. 가설은 제외합니다.</p>' +
      '<button class="cz-btn" type="button" id="czAddChain">+ 수직 사슬 바구니 담기 (' + chainBasket.length + ')</button>' +
      '<small id="czChainStatus" role="status"></small></section>';
  }
  function specialtyHtml() {
    var rows = R.lensSpecialties(visibleGraph,D.lenses);
    return '<section class="cz-specialties cz-links"><h3>🩺 원리별 다장기 의학 군집</h3>' +
      '<p class="cz-meta">렌즈에서 두 걸음 안의 의학 자료입니다. 축을 선택하면 해당 군집으로 이동합니다.</p>' +
      rows.map(function (row) {
        var summary = row.topics.map(function (t) {
          return t.topic + (row.hypothesis ? " (사실 " + t.fact + " · 가설 " + t.hypothesis + ")" : " " + t.count);
        });
        return '<button type="button" data-axis="' + esc(row.id) + '" title="' + esc(summary.join(" · ")) + '"><b>' + esc(row.name) +
          '</b><span>' + row.topics.length + '과목 · 사실 ' + row.fact +
          (row.hypothesis ? ' · <em>가설 ' + row.hypothesis + '</em>' : '') + '</span><small>' +
          (summary.length ? esc(summary.slice(0,3).join(" · ")) + (summary.length > 3 ? " 외" : "") : "현재 범위에 의학 자료 없음") +
          '</small></button>';
      }).join("") + '</section>';
  }

  function proximityHtml(n, connections) {
    var html = '<section class="cz-near"><h3>🧲 3D 구조적 최근접 이웃 (다른 과목·학문)</h3>';
    if (!structure.adj.get(n.id).size) {
      return html + '<p class="cz-meta">' + (n.kind === "lens" ? "연결이 없는 고정 렌즈 축입니다." :
        "활성 그래프에서 연결이 없어 외곽 고립층에 배치됨") + '</p></section>';
    }
    var rows = MEDKOS_CZ_LAYOUT.nearestCross(structure,n.id);
    if (!rows.length) return html + '<p class="cz-meta">현재 필터에 다른 과목의 노드가 없습니다.</p></section>';
    return html + '<p class="cz-meta">거리 값은 현재 3D 배치의 상대 단위입니다. 가까운 위치만으로 의학적 관계를 판단할 수 없습니다.</p>' +
      '<ol>' + rows.map(function (row) {
        var path = row.path, other = nodeOf(row.id), reason = "두 걸음 안의 공통 연결 없음", badge = "";
        if (path) {
          var via = nodeOf(path.via);
          if (via) {
            reason = (path.lens ? "공유 렌즈 · " : "공유 이웃 · ") + short(via.title, 44);
          } else {
            var direct = (path.hyp ? connections.hyp : connections.fact).find(function (r) {
              return r.o.id === other.id && r.rel === path.steps[0].rel;
            });
            reason = "직접 연결" + (direct && direct.why ? " · " + direct.why : "");
          }
          var principle = path.steps.some(function (e) { return e.rel === "principle"; });
          badge = path.hyp ? '<span class="cz-badge hyp' + (principle ? ' cz-principle' : '') + '">' +
            (principle ? "정량 원리 가설" : "가설 포함") + '</span>' : '<span class="cz-fact">사실</span>';
        }
        return '<li><button type="button" data-go="' + esc(other.id) + '"><span class="cz-distance">' + row.distance.toFixed(1) +
          '</span><span><small>' + esc(other.topic || KIND_NAME[other.kind]) + '</small><strong>' + esc(short(other.title,70)) +
          '</strong><small>' + badge + esc(reason) + '</small></span></button></li>';
      }).join("") + '</ol></section>';
  }
  function renderSide(hits) {
    if (!side) return;
    var html = "", n = nodeOf(ST.sel), study = ST.scope === "study";
    if (hits) {
      html += '<section class="cz-found"><h3>찾은 노드 <span class="cz-n">' + hits.length + '</span></h3><ul class="cz-edges">' +
        hits.slice(0, 30).map(function (i) {
          var o = M.nodes[i];
          return '<li><button type="button" class="cz-go" data-go="' + esc(o.id) + '"><span class="cz-dot" data-c="' + KIND_COLOR[o.kind] + '"></span>' + esc(short(o.title, 64)) + '</button><span class="cz-why">' + esc(KIND_NAME[o.kind] || "") + (o.topic ? " · " + esc(o.topic) : "") + "</span></li>";
        }).join("") + (hits.length > 30 ? '<li class="cz-why">… 더 좁혀 보세요</li>' : "") + "</ul></section>";
    }
    if (!n) {
      if (study) {
        html += '<section class="cz-intro"><h2>시험 복습</h2><p class="cz-meta">임상 정리본과 기초 기전, 약점에서 한 걸음으로 이어진 논문과 구조 케이스</p>' +
          (WZ.loaded ? wrongSummary() : '<p>풀이 기록을 읽고 있습니다.</p>');
      } else {
        if (ST.mode === "struct") html += '<section class="cz-near"><h3>🧲 원리·구조 거리</h3>' +
          '<p>여섯 수학 렌즈를 기준으로 서로 연결된 카드들이 모입니다. 점을 고르면 다른 과목에서 가까운 카드와 연결 근거를 볼 수 있습니다.</p>' +
          '<p class="cz-meta">연결이 없는 카드는 외곽에 둡니다. 필터와 연도에 따라 거리가 달라집니다.</p></section>';
        if (ST.expand || ST.principle) html += '<p class="cz-meta"><span class="cz-badge hyp cz-principle">정량 원리</span> ' +
          '점선은 용어에서 찾은 모델링 가설입니다. 인과관계를 뜻하지 않습니다.</p>';
        if (ST.year != null && !ST.isolated && !M.nodes.some(function (card) { return card.kind === "paper"; })) {
          html += '<p class="cz-meta">이 시점까지 연결된 논문이 없습니다. 「고립 논문 포함」을 켜면 연결이 없는 논문도 보입니다.</p>';
        }
        if (ST.mode === "struct") html += specialtyHtml();
        html += recommendations();
        html += '<section class="cz-intro"><h3>연결 읽는 법</h3>' +
          '<p class="cz-meta">실선은 저장소의 문서 참조나 용어·통계 일치입니다. 논문 사이의 유사도만으로 인과관계를 판단할 수 없습니다.</p>' +
          (ST.expand || ST.principle ? '<p><span class="cz-line hyp"></span> 점선은 검증 전 가설입니다.</p>' : "");
      }
      if (ST.expand && (D.maps || []).length) {
        html += '<h3>추론 마인드맵 카드</h3><ul class="cz-edges">' + D.maps.map(function (m) {
          return '<li><button type="button" class="cz-go" data-go="' + esc(m.id) + '" data-open="mind"><span class="cz-dot" data-c="bad"></span>' + esc(m.title) + '</button><span class="cz-why">' +
            (m.lenses || []).map(function (k) { return esc((LENS[k] || {}).ko || k); }).join(" · ") + " · " + esc(m.updated || "") + "</span></li>";
        }).join("") + "</ul>";
      }
      if (ST.expand) html += '<h3>여섯 렌즈</h3><ul class="cz-edges">' + LENS_KEYS.map(function (k) {
        return '<li><button type="button" class="cz-go" data-go="lens:' + k + '"><span class="cz-dot" data-c="warn"></span>' + esc(LENS[k].ko) + '</button><span class="cz-why">' + esc(LENS[k].blurb || "") + "</span></li>";
      }).join("") + "</ul>";
      html += "</section>";
    } else {
      var meta = [KIND_NAME[n.kind] || n.kind];
      if (n.topic) meta.push(n.topic);
      if (n.year) meta.push(String(n.year)); else if (n.kind === "paper") meta.push("발행연도 미상");
      html += '<section class="cz-ins"><div class="cz-kind"><span class="cz-dot" data-c="' + KIND_COLOR[n.kind] + '"></span>' + esc(meta.join(" · ")) +
        (n.landmark ? ' <span class="cz-badge">⭐ 랜드마크</span>' : "") + (n.kind === "hyp" || n.kind === "mine" ? ' <span class="cz-badge hyp">가설</span>' : "") + "</div>";
      if (!study && n.kind === "paper") html += designBadge(n) +
        (n.studyCue ? ' <span class="cz-meta">판정 구문 “' + esc(n.studyCue) + '”</span>' : "");
      html += "<h2>" + esc(n.title) + "</h2>";
      if (!study && n.summary) html += '<p class="cz-summary">' + esc(n.summary) + '</p>';
      var sub = [];
      if (n.sub) sub.push(esc(n.sub));
      if (n.citations != null) sub.push("인용 " + Number(n.citations).toLocaleString("ko-KR"));
      if (ST.expand && n.layer != null && D.layers) sub.push("층 " + n.layer + " · " + esc(D.layers[n.layer] || ""));
      if (sub.length) html += '<p class="cz-meta">' + sub.join(" · ") + "</p>";
      if ((n.tags || []).length) html += '<p class="cz-tags">' + n.tags.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</p>";
      html += '<p class="cz-id"><code>' + esc(n.id) + "</code></p>";
      html += '<div class="cz-actions">';
      if (ST.mode === "mind" && MIND.children[n.id] && MIND.children[n.id].length) {
        html += '<button data-act="expand" aria-expanded="' + ST.expanded.has(n.id) + '">' +
          (ST.expanded.has(n.id) ? "− 하위 2차 접기" : "+ 하위 2차 펼치기") + " (" + MIND.children[n.id].length + ")</button>";
      }
      if (n.kind === "concept" || n.kind === "basic") {
        if (!study && n.url) html += '<a class="cz-btn" href="' + esc(n.url) + '">📖 의학 정리본 원문 열기 →</a>';
      } else if (n.url && n.kind !== "reasoning" && n.kind !== "lens") {
        html += '<a class="cz-btn" href="' + esc(n.url) + '">' + (n.kind === "atlas" ? "3D 병변 열기" : "원문 카드 열기") + ' →</a>';
      }
      html += '<button type="button" data-act="focus">이 점으로 가기</button>';
      if (ST.expand && (ST.mode !== "mind" || ST.center !== n.id)) html += '<button type="button" data-act="mind">🧭 마인드맵으로 펼치기</button>';
      if (n.kind === "mine") html += '<button type="button" class="danger" data-del="' + esc(n._bid) + '">이 가지 지우기</button>';
      html += "</div>";
      if (!study && n.id === "lens:prob_info") html += '<button type="button" class="cz-btn" data-act="lab" aria-haspopup="dialog">⚖️ 임상 추론 랩</button>';
      if (!study && catalog.has(n.id)) html += '<div class="cz-actions"><button type="button" id="czAddNode" class="primary">+ 근거 바구니 담기</button></div>';
      if (!study) html += '<p class="cz-meta" id="czBasketStatus" role="status"></p>';
      var rows = edgeRows(n.id);
      if (ST.path && ST.path.transfer) html += pathHtml(n);
      if (n.kind === "concept" || n.kind === "basic") html += transferHtml(n);
      if (ST.mode === "struct") html += proximityHtml(n, rows);
      if (!study && catalog.has(n.id)) html += chainHtml(n);
      var principles = rows.hyp.filter(function (r) { return r.rel === "principle"; });
      if (principles.length) {
        html += '<details class="cz-group cz-principles" open><summary><span class="cz-badge hyp cz-principle">정량 원리</span> ' +
          '가설 연결 <span class="cz-n">' + principles.length + '</span></summary>' + edgeList(principles) + '</details>';
        rows.hyp = rows.hyp.filter(function (r) { return r.rel !== "principle"; });
      }
      if (study && WZ.loaded && (n.kind === "concept" || n.kind === "basic")) html += wrongHtml(n);
      if (ST.expand && MAPS[n.id]) html += mapReader(MAPS[n.id]);
      if (ST.expand) html += askHtml(n);
      if (ST.path && !ST.path.transfer && !ST.path.bridge && !study) html += pathHtml(n);
      if (!study) html += guideHtml(n) + evidenceHtml(n);
      html += '<h3>사실 연결 <span class="cz-n">' + rows.fact.length + "</span></h3>" +
        (study ? edgeList(rows.fact) : groupsHtml(n, rows.fact));
      if (ST.expand) html += '<h3>' + (principles.length ? "그 밖의 가설 연결" : "가설 연결") + ' <span class="cz-badge hyp">가설</span> <span class="cz-n">' + rows.hyp.length + "</span></h3>" + (rows.hyp.length ? edgeList(rows.hyp) : '<p class="cz-why">이 노드에 닿은 추론 가지가 없다.</p>');
      if (ST.expand && n.kind !== "mine" && n.kind !== "hyp") {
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
      if (!study && !ST.path && n.kind !== "mine" && n.kind !== "hyp") html += pathHtml(n);
      if (ST.expand) html += '<div class="cz-actions"><button type="button" class="primary" data-act="copy">🤖 Claude에게 3D 추론 확장 프롬프트 복사</button><span class="cz-copied" id="czCopied" aria-live="polite"></span></div>';
      html += "</section>";
    }
    html += '<p class="cz-sync" id="czSync">' + esc(SYNC ? SYNC.status().text : "이 기기에만 저장") + "</p>";
    var top = side.scrollTop, same = side.dataset.sel === ST.sel;
    side.innerHTML = (ST.path && ST.path.bridge ? bridgePanel(ST.path.bridge) : "") + html;
    side.dataset.sel = ST.sel;
    syncBasket();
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
      (basket.open ? basket : document.body).appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove();
      done(ok);
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
        return;
      }
    } catch (e) { /* 브라우저 정책에 따라 비동기 호출 전에 거절될 수 있다. */ }
    fallback();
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
    if (t.dataset.act === "lab") { launchLab(); return; }
    if (t.id === "czAddNode") { collect([ST.sel]); return; }
    if (t.dataset.transfer) { showTransfer(ST.sel,t.dataset.transfer,true); return; }
    if (t.id === "czAddChain") { collect(chainBasket,"czChainStatus"); return; }
    if (t.dataset.axis) {
      ST.q = ""; ST.path = null; select(t.dataset.axis,true);
      document.getElementById("czCanvas").scrollIntoView({block:"nearest"});
      return;
    }
    if (t.id === "czAddPath" && PATH) {
      collect(PATH.nodes.map(function (i) { return M.nodes[i].id; }));
      return;
    }
    if (t.dataset.guide) {
      stopTime();
      ST.sel = t.dataset.start || ST.sel;
      ST.path = { from:ST.sel, to:t.dataset.guide, guide:true };
      ST.pathFact = true;
      if (ST.mode === "mind") ST.mode = "sky";
      apply(true); persistRoute();
      if (PATH) view.framePath(PATH.nodes);
      side.scrollTop = 0;
      return;
    }
    if (t.dataset.hole) {
      ST.topic = t.dataset.hole; ST.core = ST.star = ST.mine = ST.wrong = false;
      if (ST.mode === "mind") ST.mode = "sky";
      ST.q = ""; ST.drawer = true;
      KIND_ORDER.forEach(function (k) { ST.kinds[k] = true; });
      select("", false); view.reset();
    } else if (t.dataset.act === "expand") {
      if (ST.expanded.has(ST.sel)) ST.expanded.delete(ST.sel); else ST.expanded.add(ST.sel);
      apply(true);
    } else if (t.dataset.go) {
      if (t.dataset.open === "mind") { ST.mode = "mind"; ST.center = t.dataset.go; }
      if (t.closest(".cz-found")) ST.q = "";
      select(t.dataset.go, ST.mode !== "mind");
    } else if (t.dataset.pathto && ST.sel) {
      ST.path = { from: ST.sel, to: t.dataset.pathto };
      if (ST.mode === "mind") ST.mode = "sky";               // 길은 성좌 · 사다리 보기에서 밝힌다
      apply(true); side.scrollTop = 0;
      if (PATH && !PATH.none) view.framePath(PATH.nodes);
    } else if (t.dataset.act === "pathclear") {
      if (ST.path && ST.path.transfer) ST.sel = ST.path.from;
      ST.path = null;
      if (ST.scope === "study") rebuild();
      apply(true); persistRoute();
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
      ST.mode = "mind"; ST.center = ST.sel; apply(true); persistRoute();
    } else if (t.dataset.act === "copy" && ST.sel) {
      copy(promptFor(nodeOf(ST.sel)), function (ok) {
        var el = document.getElementById("czCopied");
        if (el) el.textContent = ok ? "복사했습니다 — Claude 세션에 붙여 넣으세요" : "복사하지 못했습니다";
      });
    }
  });

  /* ── 딥링크 · 동기화 ── */
  function openRoute() {
    var params = new URLSearchParams(location.hash.slice(1)), id = params.get("node") || "";
    var lens = params.get("lens"), mode = params.get("mode");
    if (lens && LENS[lens]) id = "lens:" + lens;
    var card = catalog.get(id);
    var scope = params.get("scope") === "study" ? "study" : "research";
    var expand = params.get("layer") === "expand" || mode === "mind" || !!lens ||
      (card && (card.kind === "reasoning" || card.kind === "lab" || card.kind === "prep")) || /^(mine:|free:)/.test(id);
    switchSpace(scope, !!expand);
    if (scope === "research" && Object.keys(designs).includes(params.get("design"))) ST.design = params.get("design");
    var cutoff = Number(params.get("year"));
    ST.year = scope === "research" && range && Number.isInteger(cutoff) && cutoff >= range.min && cutoff <= range.max ? cutoff : null;
    if (scope === "research") {
      ST.principle = !ST.expand && params.get("layer") === "principle";
      ST.isolated = params.get("isolated") === "1";
    }
    if (mode === "ladder" || (scope === "research" && mode === "struct")) ST.mode = mode;
    else if (ST.expand && (mode === "mind" || MAPS[id] || id.startsWith("free:"))) { ST.mode = "mind"; ST.center = id; }
    // 예전 논문 카드 링크로 들어온 경우에만 해당 고립 논문도 바로 연다.
    rebuild();
    if (scope === "research" && card && card.kind === "paper" && facts.by.has(id) && !nodeOf(id)) {
      ST.isolated = true; rebuild();
    }
    ST.sel = nodeOf(id) ? id : "";
    if (ST.sel && params.has("transfer") && showTransfer(ST.sel,params.get("transfer"),false)) return;
    if (scope === "study" && !WZ.loaded && !ST.sel && card) pendingReview = id;
    apply(false);
    if (ST.sel && ST.mode !== "mind") view.focus(M.idx[ST.sel]);
    if (scope === "research" && params.get("basket") === "open") openBasket();
  }
  document.addEventListener("medkos:tracks-sync", function (e) {
    var el = document.getElementById("czSync");
    if (el && SYNC) el.textContent = SYNC.status().text;
    if (e.detail && e.detail.changed) { rebuild(); apply(false); }
  });
  window.addEventListener("hashchange", openRoute);
  MEDKOS_EVIDENCE_DESK.mount(D);
  const blank = document.getElementById("blankMap");
  function renderBlankMap() {
    if (!blank.open) return;
    const events = STORE?.events() || [];
    const stats = wzStats(events,{today:kstToday(),qidMap:D.qidObjectives,knownNotes:catalog});
    const roots = D.edges.filter(e => e.kind === "fact" && e.rel === "root").map(e=>[e.a,e.b]);
    const result = R.computeKnowledgeBlankMap({...D,events,rootHeat:wzRootHeat(stats,roots),
      audit:window.MEDKOS_EVIDENCE_AUDIT?.rows});
    MEDKOS_ANALYTICS.renderBlankMap(document.getElementById("blankRows"),result);
  }
  blank.ontoggle = renderBlankMap;
  Promise.resolve(STORE?.ready).then(renderBlankMap);
  STORE?.on?.(renderBlankMap);
  var listening = false, pendingReview = "";
  function loadStore() {
    function done() {
      if (ST.scope !== "study") return;
      refreshWrong(); rebuild();
      if (pendingReview && nodeOf(pendingReview)) ST.sel = pendingReview;
      pendingReview = "";
      apply(false);
    }
    if (!STORE || WZ.loaded) { refreshWrong(); return; }
    if (listening) return;
    listening = true;
    var r = STORE.ready;
    try { r = typeof r === "function" ? r.call(STORE) : r; } catch (e) { r = null; }
    Promise.resolve(r).then(done, done);
    if (typeof STORE.on === "function") STORE.on(done);
  }

  var openLab = MEDKOS_CZ_BAYES.mount(document.getElementById("czLab"), catalog.get("paper-prep-01"), catalog);
  if (window.MEDKOS_FEATURES && window.MEDKOS_FEATURES.ENABLE_CLINICAL_SIMULATOR) {
    MEDKOS_CZ_BAYES.mountClinicalSimulator(document.getElementById("czSimulator"),catalog);
  }
  function launchLab() {
    if (ST.scope === "research") { stopTime(); openLab(); }
  }
  document.getElementById("czLabBtn").addEventListener("click", launchLab);
  openRoute();
  if (new URLSearchParams(location.search).get("resume") === "clinical" && !document.getElementById("czSimulator").hidden) {
    launchLab();
    document.getElementById("czSimulator").open = true;
    document.getElementById("czSimulator").scrollIntoView();
  }
})();
