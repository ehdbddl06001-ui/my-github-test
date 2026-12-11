/* constellation-app.js — 「🌌 지식 성좌 · 추론 마인드맵」 화면 (2026-12-11)

   자료: docs/constellation.js (window.MEDKOS_CONSTELLATION — export_constellation_web.py 가 만든다).
   세 가지 보기: 지식 성좌(방향 = 주제 · 반지름 = 추상화 층) · 추상화 사다리(높이 = 층) · 추론 마인드맵(고른 노드를 가운데, 여섯 렌즈를 축으로).
   사실 엣지(실선)와 가설 엣지(점선 · 「가설」)를 섞지 않는다. 내 추론 가지는 localStorage.medkos_constellation 에 두고
   tracks-sync.js 가 암호화해 기기 사이에 맞춘다. 색 값은 style.css 변수만 쓴다. */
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

  var ST = { mode: "sky", sel: "", center: "", topic: "", star: false, mine: false, q: "", kinds: {}, draft: {} };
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
  var M = { nodes: [], idx: {}, edges: [], adj: [] };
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
      if (n.kind === "hyp") {
        addEdge(n.id, n._map, "hypothesis", "branch", "이 카드의 「검증 안 된 추측」 한 줄");
        addEdge(n.id, "lens:" + n._lens, "hypothesis", "lens", "가설 가지의 렌즈");
      } else if (n.kind === "mine") {
        addEdge(n.id, n._base, "hypothesis", "mine", "내가 적은 추론 가지(검증 전)");
        if (LENS[n._lens]) addEdge(n.id, "lens:" + n._lens, "hypothesis", "lens", "내 가지의 렌즈");
      }
    });
    var adj = nodes.map(function () { return []; });
    edges.forEach(function (e, k) { adj[e.a].push(k); adj[e.b].push(k); });
    M = { nodes: nodes, idx: idx, edges: edges, adj: adj };
    view.setData(nodes.map(function (n) {
      var r = KIND_R[n.kind] || 2;
      if (n.kind === "paper" && n.citations) r += Math.min(1.6, Math.log(1 + n.citations) / 5);
      return { r: r, c: KIND_COLOR[n.kind] || "mute", shape: n.kind === "paper" && n.landmark ? "star" : (KIND_SHAPE[n.kind] || "dot"),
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
  function mindLayout(centerId) {
    var pos = {}, used = {};
    function put(id, p) { if (M.idx[id] !== undefined && !used[id]) { used[id] = 1; pos[id] = p; } }
    LENS_KEYS.forEach(function (k) { var a = axisOf(k); put("lens:" + k, [a[0] * 92, a[1] * 92, a[2] * 92]); });
    var c = nodeOf(centerId);
    if (!c) return pos;
    put(centerId, [0, 0, 0]);
    var m = MAPS[centerId];
    LENS_KEYS.forEach(function (k) {
      var ax = axisOf(k), inner = [], outer = [];
      if (m && m.lensText && m.lensText[k]) {
        (m.lensText[k].match(REF_ID) || []).forEach(function (id) { if (inner.indexOf(id) < 0 && id !== centerId) inner.push(id); });
      }
      M.nodes.forEach(function (n) {
        if (n.kind === "hyp" && n._map === centerId && n._lens === k) outer.push(n.id);
        if (n.kind === "mine" && n._base === centerId && n._lens === k) outer.push(n.id);
      });
      inner.forEach(function (id, i) { put(id, around(ax, 52, 17, i, inner.length, id)); });
      outer.forEach(function (id, i) { put(id, around(ax, 122, 15 + outer.length, i, outer.length, id)); });
    });
    var rest = [];
    (M.adj[M.idx[centerId]] || []).forEach(function (k) {
      var e = M.edges[k], other = M.nodes[e.a === M.idx[centerId] ? e.b : e.a];
      if (!used[other.id] && rest.indexOf(other.id) < 0) rest.push(other.id);
    });
    var tilt = [0.577, 0.577, 0.577];
    rest.slice(0, 28).forEach(function (id, i, arr) { put(id, around(tilt, 0, 30 + arr.length * 0.6, i, arr.length, id)); });
    return pos;
  }

  /* ── 거르기 · 찾기 ── */
  function myNoteIds() {
    var out = {}, notes = rJson(NOTE_KEY, {});
    if (isObj(notes)) Object.keys(notes).forEach(function (k) { if (notes[k] && String(notes[k].text || "").trim()) out[k] = 1; });
    myBranches().forEach(function (b) { out[b.n] = 1; out["mine:" + b.id] = 1; });
    return out;
  }
  function passes(n, mineIds) {
    if (n.id === ST.sel) return true;
    if (n.kind === "lens") return true;
    if (!ST.kinds[n.kind]) return false;
    if (n.kind === "hyp") return ST.sel === n._map;          // 카드의 가설 가지는 그 카드를 골랐을 때만
    if (ST.topic && n.topic !== ST.topic && n.kind !== "mine" && n.kind !== "free") return false;
    if (ST.star && n.kind === "paper" && !n.landmark) return false;
    if (ST.mine && !mineIds[n.id]) return false;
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

  /* ── 그리기 ── */
  var view = E.create(document.getElementById("czCanvas"), { onSelect: function (i) { select(i >= 0 ? M.nodes[i].id : "", false); }, onHover: onHover });
  var lastMode = "";
  function circle(z, r) {
    var pts = [], i;
    for (i = 0; i < 48; i++) pts.push([Math.cos(Math.PI * 2 * i / 48) * r, Math.sin(Math.PI * 2 * i / 48) * r, z]);
    return pts;
  }
  function apply(animate) {
    var pos = [], on = [], guides = [], mineIds = ST.mine ? myNoteIds() : {}, fit = ST.mode !== lastMode;
    if (ST.mode === "mind") {
      var center = ST.center || ST.sel || ((D.maps || [])[0] || {}).id || "";
      if (center && !nodeOf(center)) center = "";
      ST.center = center;
      var mp = mindLayout(center);
      M.nodes.forEach(function (n, i) { on[i] = mp[n.id] !== undefined; pos[i] = mp[n.id] || skyPos(n); });
      LENS_KEYS.forEach(function (k) { var a = axisOf(k); guides.push({ pts: [[0, 0, 0], [a[0] * 92, a[1] * 92, a[2] * 92]] }); });
    } else {
      M.nodes.forEach(function (n, i) { on[i] = passes(n, mineIds); pos[i] = ST.mode === "ladder" ? ladderPos(n) : skyPos(n); });
      if (ST.mode === "ladder") {
        (D.layers || []).forEach(function (name, l) {
          var z = (l - 2) * LADDER_GAP;
          guides.push({ pts: circle(z, LADDER_R + 6), closed: true, label: l + " · " + name, at: [0, -(LADDER_R + 20), z] });
        });
      } else {
        (D.clusters || []).forEach(function (c) { if (c.label && c.id !== "lens") guides.push({ label: c.label, at: [c.x, c.y, c.z] }); });
      }
    }
    view.setGuides(guides);
    view.setLayout(pos, on, { animate: animate, fit: fit, q: VIEW_Q[ST.mode] });
    lastMode = ST.mode;
    var hits = searchHits(), map = null;
    if (hits) { map = {}; hits.forEach(function (i) { map[i] = 1; }); }
    view.setMatches(map);
    view.select(ST.sel && M.idx[ST.sel] !== undefined ? M.idx[ST.sel] : -1);
    renderBar();
    renderSide(hits);
  }

  function select(id, focus) {
    ST.sel = id && nodeOf(id) ? id : "";
    if (ST.mode === "mind" && ST.sel && ST.sel !== ST.center && !view.isOn(M.idx[ST.sel])) ST.center = ST.sel;   // 안 보이는 노드를 고르면 그 노드를 가운데로
    apply(true);
    if (ST.sel && focus) view.focus(M.idx[ST.sel]);
    var h = ST.sel ? "#node=" + encodeURIComponent(ST.sel) : "";
    try { history.replaceState(null, "", location.pathname + location.search + h); } catch (e) { /* file:// */ }
  }
  var hud = document.getElementById("czHud"), HUD_HELP = "끌기 회전 · 휠/두 손가락 확대 · Shift+끌기 이동 · 두 번 누르면 그 점으로";
  function onHover(i) {
    if (!hud) return;
    if (i < 0) { hud.textContent = HUD_HELP; return; }
    var n = M.nodes[i];
    hud.textContent = (KIND_NAME[n.kind] || n.kind) + " · " + short(n.title, 70);
  }

  /* ── 위쪽 막대 ── */
  var bar = document.getElementById("czBar");
  function topics() {
    var c = {};
    D.nodes.forEach(function (n) { if (n.topic && n.kind !== "lens") c[n.topic] = (c[n.topic] || 0) + 1; });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a] || (a < b ? -1 : 1); }).map(function (t) { return [t, c[t]]; });
  }
  function renderBar() {
    if (!bar) return;
    var counts = {};
    M.nodes.forEach(function (n) { counts[n.kind] = (counts[n.kind] || 0) + 1; });
    var html = '<div class="cz-row"><div class="cz-modes" role="tablist" aria-label="보기">';
    MODES.forEach(function (m) { html += '<button type="button" role="tab" data-mode="' + m[0] + '" aria-selected="' + (ST.mode === m[0]) + '">' + m[1] + "</button>"; });
    html += '</div><input type="search" id="czQ" class="cz-q" placeholder="제목 · id · 태그로 찾기" value="' + esc(ST.q) + '" aria-label="노드 찾기" />';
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
    html += '<span class="cz-key"><span class="cz-line"></span>사실 <span class="cz-line hyp"></span>가설</span></div>';
    if (ST.mode === "mind") {
      html += '<div class="cz-row"><label class="cz-free">자유 주제로 시작 <input type="text" id="czFree" maxlength="60" placeholder="예: 패혈증의 되먹임 고리" /></label>' +
        '<button type="button" data-act="free">가운데에 놓기</button><span class="cz-hint">가운데 = ' + esc(short((nodeOf(ST.center) || {}).title || "고른 노드 없음", 40)) + "</span></div>";
    }
    var keep = document.activeElement && document.activeElement.id, selAt = keep === "czQ" ? document.activeElement.selectionStart : null;
    bar.innerHTML = html;
    if (keep === "czQ") { var q = document.getElementById("czQ"); q.focus(); try { q.setSelectionRange(selAt, selAt); } catch (e) { /* 검색 칸 종류에 따라 */ } }
  }
  var qTimer = 0;
  bar.addEventListener("input", function (e) {
    if (e.target.id !== "czQ") return;
    ST.q = e.target.value;
    clearTimeout(qTimer);
    qTimer = setTimeout(function () { apply(false); }, 140);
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
    else if (t.dataset.tog) { ST[t.dataset.tog] = !ST[t.dataset.tog]; apply(true); }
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
      html += '<section class="cz-intro"><h2>지식 성좌</h2><p class="cz-meta">노드 ' + (s.nodes || 0) + " · 사실 엣지 " + (s.fact || 0) + " · 가설 엣지 " + (s.hypothesis || 0) + " · " + esc(D.generated || "") + " 기준</p>" +
        "<p>점 하나가 논문 · 정리본 · 유전체학 장 · 수학 카드 하나다. 방향은 주제, 가운데에서 먼 정도는 추상화 층이다. 점을 누르면 무엇과 왜 이어지는지가 여기에 나온다.</p>" +
        '<p><span class="cz-line"></span> 실선은 저장소에 적힌 관계와 글자 · 통계 근거(사실), <span class="cz-line hyp"></span> 점선은 추론 마인드맵이 세운 연결(가설)이다.</p>';
      if ((D.maps || []).length) {
        html += '<h3>추론 마인드맵 카드</h3><ul class="cz-edges">' + D.maps.map(function (m) {
          return '<li><button type="button" class="cz-go" data-go="' + esc(m.id) + '" data-open="mind"><span class="cz-dot" data-c="bad"></span>' + esc(m.title) + '</button><span class="cz-why">' +
            (m.lenses || []).map(function (k) { return esc((LENS[k] || {}).ko || k); }).join(" · ") + " · " + esc(m.updated || "") + "</span></li>";
        }).join("") + "</ul>";
      }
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
      if (n.url && n.kind !== "reasoning" && n.kind !== "lens") html += '<a class="cz-btn" href="' + esc(n.url) + '">원문 카드 열기 →</a>';
      html += '<button type="button" data-act="focus">이 점으로 가기</button>';
      if (ST.mode !== "mind" || ST.center !== n.id) html += '<button type="button" data-act="mind">🧭 마인드맵으로 펼치기</button>';
      if (n.kind === "mine") html += '<button type="button" class="danger" data-del="' + esc(n._bid) + '">이 가지 지우기</button>';
      html += "</div>";
      if (MAPS[n.id]) html += mapReader(MAPS[n.id]);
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
    if (e.target.id !== "czDraft" || !ST.sel) return;
    if (e.target.value.trim()) ST.draft[ST.sel] = e.target.value; else delete ST.draft[ST.sel];
    wJson(DRAFT_KEY, ST.draft);                              // 쓰던 글은 이 기기에만(동기화하지 않는다)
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
    if (t.dataset.go) {
      if (t.dataset.open === "mind") { ST.mode = "mind"; ST.center = t.dataset.go; }
      select(t.dataset.go, ST.mode !== "mind");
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

  rebuild();
  var first = fromHash();
  if (first && nodeOf(first)) { ST.sel = first; if (MAPS[first]) { ST.mode = "mind"; ST.center = first; } }
  onHover(-1);
  apply(false);
  if (ST.sel && ST.mode !== "mind") setTimeout(function () { view.focus(M.idx[ST.sel]); }, 60);
})();
