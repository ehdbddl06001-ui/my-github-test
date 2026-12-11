/* structbio-app.js — 「🧬 구조화학」 창(2026-12-11)

   네 칸: 📚 학습(6단계 모듈) · 🧪 임상 케이스 · 🛠 실전(워크벤치) · 🗂 내 실행 로그.
   글은 docs/structbio.js(window.MEDKOS_STRUCTBIO)에서, 3D 좌표는 docs/assets/structbio/<열쇠>.json 에서 그때그때 받는다.
   진도 · 책갈피 · 메모는 localStorage.medkos_structbio 에 두고 tracks-sync.js 의 structbio 영역이 암호화해 기기 사이를 맞춘다.
   필기는 structbio-ink.js 가 잇는다(이 파일은 단추를 숨겨서 그려 두고 data-bk 로 덩이 이름표를 붙인다).
   색은 style.css 변수만 쓴다. 읽는 순서: structbio.js → synckey.js → tracks-sync.js → structbio-3d.js → 이 파일 → ink.js → structbio-ink.js → pwa.js */
(function () {
  "use strict";
  var DATA = window.MEDKOS_STRUCTBIO || { modules: [], cases: [], runs: [], targets: [], assets: {}, stats: {} };
  var V3D = window.MEDKOS_SB3D || null;
  var SYNC = typeof MEDKOS_TRACKS_SYNC === "object" ? MEDKOS_TRACKS_SYNC : null;
  var KEY = "medkos_structbio";
  var root = document.getElementById("sbRoot");
  if (!root) return;

  var TOOL_NAME = { colabfold: "ColabFold", af3: "AlphaFold Server", rosettafold: "RoseTTAFold", rfdiffusion: "RFdiffusion", esmfold: "ESMFold" };
  var LENS_KO = { geometry: "기하학", algebra: "대수학", topology: "위상수학", graph: "그래프·네트워크", prob_info: "확률·정보이론", dynamics: "동역학·제어" };
  var KIND_KO = { mutation: "변이", active: "활성 부위", pocket: "결합 주머니", motif: "모티프" };
  var MODE_KO = { plddt: "pLDDT 신뢰도", ss: "2차 구조", hydro: "소수성", sites: "부위 · 변이" };
  var NB = { colabfold: "notebooks/structbio_colabfold.ipynb", rfdiffusion: "notebooks/structbio_rfdiffusion_intro.ipynb" };
  var COLAB = "https://colab.research.google.com/github/ehdbddl06001-ui/my-github-test/blob/main/";
  var RULES = "규칙: .claude/skills/structbio/SKILL.md";

  // 색은 style.css 변수에서만 온다(이 파일에 색 값을 적지 않는다 — test_structbio.py 가 막는다).
  // 변수를 못 읽으면 글자색으로 떨어지고, 그마저 못 읽으면 그 그림을 그리지 않는다.
  function cssVar(name) {
    var cs = getComputedStyle(document.documentElement);
    var v = (cs.getPropertyValue(name) || "").trim();
    return v || (cs.color || "").trim();
  }
  function rgbOf(name) {                    // 계산된 색 → [r, g, b] 세 수. 못 읽으면 null
    var probe = document.createElement("span");
    probe.style.cssText = "position:absolute;left:-9999px;width:0;height:0";
    probe.style.color = cssVar(name);
    document.body.appendChild(probe);
    var v = getComputedStyle(probe).color;
    document.body.removeChild(probe);
    var p = (String(v).match(/[\d.]+/g) || []).map(Number);
    return p.length >= 3 ? [p[0], p[1], p[2]] : null;
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function doc(id) { return byId(DATA.modules, id) || byId(DATA.cases, id) || byId(DATA.runs, id); }
  function asset(key) { return (DATA.assets || {})[key] || null; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function num(v, nd) { return v == null ? "—" : (typeof v === "number" ? v.toFixed(nd == null ? 2 : nd) : String(v)); }

  /* ───────── 기기에 두는 것(동기화 영역 structbio) ───────── */
  function load() {
    try {
      var p = JSON.parse(localStorage.getItem(KEY) || "{}");
      return { v: 1, read: p.read && typeof p.read === "object" ? p.read : {}, marks: p.marks && typeof p.marks === "object" ? p.marks : {},
               notes: p.notes && typeof p.notes === "object" ? p.notes : {}, notesT: p.notesT && typeof p.notesT === "object" ? p.notesT : {},
               last: typeof p.last === "string" ? p.last : "", meta: p.meta && typeof p.meta === "object" ? p.meta : null };
    } catch (e) { return { v: 1, read: {}, marks: {}, notes: {}, notesT: {}, last: "", meta: null }; }
  }
  // 홈 화면의 바로가기 칸은 90 KB 번들을 받지 않는다 — 여기서 적어 두는 요약만 읽는다(유전체학 창과 같은 방식).
  function syncMeta(p) {
    var all = DATA.modules.concat(DATA.cases, DATA.runs);
    if (!all.length) return p;
    var next = DATA.modules.filter(function (m) { return !p.read[m.id]; })[0] || DATA.cases.filter(function (c) { return !p.read[c.id]; })[0];
    p.meta = { read: all.filter(function (d) { return p.read[d.id]; }).length, total: all.length,
               modules: DATA.modules.length, full: DATA.stats.full || 0, cases: DATA.cases.length, runs: DATA.runs.length,
               nextId: next ? next.id : "", nextTitle: next ? next.subtopic : "",
               marks: Object.keys(p.marks).length, notes: Object.keys(p.notes).length, updated: today() };
    return p;
  }
  function save(p, detail) {
    syncMeta(p);
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* 저장 공간이 없으면 이 기기에서만 못 적는다 */ }
    if (SYNC) SYNC.touch("structbio", detail || {});
  }
  var ST = { tab: "learn", id: "", mode: "plddt", view: "", q: "", tool: "", seq: "", pae: null, marks: [], low: false };

  /* ───────── 작은 마크다운(글은 이미 저장소에서 검증된 꼴) ───────── */
  function inline(s) {
    return String(s).split("`").map(function (seg, i) {
      if (i % 2) {
        var d = doc(seg);
        return d ? '<a href="#' + esc(seg) + '"><code>' + esc(seg) + "</code></a>" : "<code>" + esc(seg) + "</code>";
      }
      return esc(seg)
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
        .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    }).join("");
  }
  function md(text) {
    var lines = String(text || "").split("\n"), out = "", i = 0, m;
    function isList(l) { return /^\s*([-*]|\d+\.)\s+/.test(l); }
    function isBlock(l) { return /^\s*\|/.test(l) || /^#{3,4}\s/.test(l) || /^\s*```/.test(l) || /^::/.test(l) || /^>\s?/.test(l) || isList(l); }
    while (i < lines.length) {
      var ln = lines[i];
      if (!ln.trim() || /^<!--/.test(ln.trim())) { i++; continue; }
      if ((m = /^::(view|lab)\s+(\S+)\s*$/.exec(ln.trim()))) {
        out += m[1] === "view" ? viewBox(m[2]) : labBox(m[2]);
        i++;
        continue;
      }
      if (/^\s*```/.test(ln)) {
        var code = []; i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) { code.push(lines[i]); i++; }
        i++;
        out += '<div class="sb-mono">' + esc(code.join("\n")) + "</div>";
        continue;
      }
      if (/^>\s?/.test(ln)) {
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(inline(lines[i].replace(/^>\s?/, ""))); i++; }
        out += "<blockquote>" + q.join("<br />") + "</blockquote>";
        continue;
      }
      if ((m = /^(#{3,4})\s+(.*)$/.exec(ln))) {
        out += (m[1].length === 3 ? "<h3>" : "<h4>") + inline(m[2]) + (m[1].length === 3 ? "</h3>" : "</h4>");
        i++;
        continue;
      }
      if (/^\s*\|/.test(ln)) {
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) {
          rows.push(lines[i].trim().replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); }));
          i++;
        }
        var sep = function (r) { return r.every(function (c) { return /^:?-{2,}:?$/.test(c); }); };
        var hasHead = rows.length > 1 && sep(rows[1]);
        out += "<table>" + rows.filter(function (r) { return !sep(r); }).map(function (r, k) {
          var tag = hasHead && k === 0 ? "th" : "td";
          return "<tr>" + r.map(function (c) { return "<" + tag + ">" + inline(c) + "</" + tag + ">"; }).join("") + "</tr>";
        }).join("") + "</table>";
        continue;
      }
      if (isList(ln)) {
        var ol = /^\s*\d+\.\s+/.test(ln), re = ol ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*]\s+(.*)$/;
        out += ol ? "<ol>" : "<ul>";
        while (i < lines.length && (m = re.exec(lines[i]))) {
          var item = inline(m[1]);
          i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !isBlock(lines[i])) { item += "<br />" + inline(lines[i].trim()); i++; }
          out += "<li>" + item + "</li>";
          var j = i;
          while (j < lines.length && !lines[j].trim()) j++;
          if (j > i && j < lines.length && re.test(lines[j])) i = j;
        }
        out += ol ? "</ol>" : "</ul>";
        continue;
      }
      var para = [];
      while (i < lines.length && lines[i].trim() && !isBlock(lines[i])) { para.push(inline(lines[i].trim())); i++; }
      out += "<p>" + para.join("<br />") + "</p>";
    }
    return out;
  }
  var PAPER = false;      // 필기 종이에 올릴 때 — 단추 · 캔버스는 빼고 글만
  function viewBox(key) {
    var a = asset(key);
    if (!a) return "";
    if (PAPER) return '<p class="sb-ref">[3D 구조 ' + esc(key) + " — 화면에서 돌려 본다]</p>";
    return '<p class="sb-ref">🧬 <button type="button" class="sb-b" data-view="' + esc(key) + '">3D 로 보기 — ' +
      esc(a.label || a.name || key) + "</button> · 잔기 " + a.n + (a.meanPlddt != null ? " · 평균 pLDDT " + num(a.meanPlddt, 1) : "") +
      (a.resolution != null ? " · " + num(a.resolution, 2) + " Å" : "") + "</p>";
  }
  function labBox(kind) {
    if (PAPER) return '<p class="sb-ref">[실험 위젯 ' + esc(kind) + " — 화면에서 만져 본다]</p>";
    if (kind === "rama") return ramaHtml();
    if (kind === "se3") return se3Html();
    if (kind === "pae") return '<p class="sb-ref">📊 PAE 열 지도는 오른쪽 3D 칸 아래에 있다(구조를 하나 띄우면 나온다).</p>';
    if (kind === "bench") return '<p class="sb-ref">🛠 <button type="button" class="sb-b" data-tab="bench">실전 워크벤치 열기</button></p>';
    return "";
  }

  /* ───────── Ramachandran 위젯 ───────── */
  function ramaHtml() {
    return '<div class="sb-lab" data-lab="rama"><h4>Ramachandran — φ · ψ 를 움직여 본다</h4>' +
      '<div class="sb-labrow"><label>φ <input type="range" id="raPhi" min="-180" max="180" value="-60" step="5"></label>' +
      '<label>ψ <input type="range" id="raPsi" min="-180" max="180" value="-45" step="5"></label>' +
      '<label><input type="checkbox" id="raGly"> 글리신(곁사슬 없음)</label></div>' +
      '<canvas class="sb-rama" id="raCv" width="300" height="300" aria-label="Ramachandran 지도"></canvas>' +
      '<p class="sb-note" id="raOut"></p>' +
      '<p class="sb-note">가로 φ · 세로 ψ. 왼쪽 끝과 오른쪽 끝은 같은 자리다(토러스) — 점을 끝으로 끌면 반대편에서 이어진다. ' +
      '색이 짙은 곳이 원자가 부딪히지 않는 자리(단단한 공 모형으로 그 자리에서 셈한 어림이다).</p></div>';
  }
  // 단단한 공 어림: 두 중심(α · β)에서 멀어질수록 금지. 글리신은 왼손 영역까지 넓다.
  function ramaOk(phi, psi, gly) {
    function near(p0, s0, q0, s1) {
      var dp = wrap(phi - p0) / s0, dq = wrap(psi - q0) / s1;
      return Math.exp(-(dp * dp + dq * dq) / 2);
    }
    var v = Math.max(near(-63, 25, -43, 25), near(-120, 35, 135, 40), near(-75, 25, 150, 30));
    if (gly) v = Math.max(v, near(63, 25, 43, 30), near(75, 30, -170, 35), near(-90, 40, 0, 60));
    else v = Math.max(v, near(57, 15, 40, 18) * 0.35);
    return v;
  }
  function wrap(d) { d = ((d + 180) % 360 + 360) % 360 - 180; return d; }
  function ramaKind(phi, psi) {
    if (phi < 0 && psi > -120 && psi < 50) return "α-나선(오른손)";
    if (phi < 0 && (psi > 90 || psi < -150)) return "β-가닥(펴진 사슬)";
    if (phi > 0 && psi > 0 && psi < 110) return "왼손 나선 — 거의 글리신만";
    return "흔하지 않은 자리";
  }
  function drawRama() {
    var cv = document.getElementById("raCv");
    if (!cv) return;
    var phi = +document.getElementById("raPhi").value, psi = +document.getElementById("raPsi").value, gly = document.getElementById("raGly").checked;
    var ctx = cv.getContext("2d"), N = 60, cell = 300 / N;
    var ink = cssVar("--ink"), acc = cssVar("--accent"), soft = cssVar("--accent-soft-2"), line = cssVar("--border");
    ctx.clearRect(0, 0, 300, 300);
    for (var a = 0; a < N; a++) {
      for (var b = 0; b < N; b++) {
        var p = -180 + (a + 0.5) * 360 / N, q = 180 - (b + 0.5) * 360 / N;
        var v = ramaOk(p, q, gly);
        if (v < 0.04) continue;
        ctx.globalAlpha = Math.min(0.92, v);
        ctx.fillStyle = soft;
        ctx.fillRect(a * cell, b * cell, cell + 0.6, cell + 0.6);
      }
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(150, 0); ctx.lineTo(150, 300); ctx.moveTo(0, 150); ctx.lineTo(300, 150);
    ctx.stroke();
    var x = (phi + 180) / 360 * 300, y = (180 - psi) / 360 * 300;
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    var v2 = ramaOk(phi, psi, gly);
    var out = document.getElementById("raOut");
    if (out) {
      out.innerHTML = "φ " + phi + "° · ψ " + psi + "° — " + esc(ramaKind(phi, psi)) + " · " +
        (v2 > 0.5 ? '<span class="sb-chip ok">넉넉히 허용</span>' : v2 > 0.12 ? '<span class="sb-chip warn">빠듯한 자리</span>' : '<span class="sb-chip bad">입체 충돌</span>') +
        (gly ? " · 글리신" : "");
    }
  }

  /* ───────── SE(3) 위젯 ───────── */
  function se3Html() {
    return '<div class="sb-lab" data-lab="se3"><h4>SE(3) — 돌리고 옮겨도 바뀌지 않는 것</h4>' +
      '<div class="sb-labrow"><label>회전 <input type="range" id="s3a" min="0" max="180" value="37" step="1"></label>' +
      '<label>이동 Å <input type="range" id="s3t" min="0" max="30" value="12" step="1"></label>' +
      '<label><input type="checkbox" id="s3m"> 거울(det = −1)</label></div>' +
      '<div class="sb-mono" id="s3out"></div>' +
      '<p class="sb-note">세 잔기의 Cα 를 임의로 돌리고 옮긴다. <b>좌표</b>는 바뀌고, <b>거리 행렬</b>과 <b>틀에서 본 좌표</b>는 그대로다. ' +
      '거울을 켜면 거리는 그대로인데 틀에서 본 좌표의 부호가 뒤집힌다 — 거리만으로는 손 방향을 구별할 수 없다.</p></div>';
  }
  function drawSe3() {
    var box = document.getElementById("s3out");
    if (!box || !V3D) return;
    var C = V3D._core;
    var ang = +document.getElementById("s3a").value * Math.PI / 180, t = +document.getElementById("s3t").value, mir = document.getElementById("s3m").checked;
    var P = [[0, 0, 0], [3.8, 0.6, 0.2], [6.4, 3.2, -1.1], [8.1, 2.4, 2.6]];
    var q = C.qNorm(C.qAxis([0.3, 0.9, 0.2], ang));
    var Q = P.map(function (p) {
      var v = C.qRot(q, mir ? [p[0], p[1], -p[2]] : p);
      return [v[0] + t, v[1] + t * 0.4, v[2] - t * 0.2];
    });
    function frameOf(pts) {              // 잔기 1(가운데)의 틀 — 세 점으로 직교축
      var o = pts[1], e1 = norm(sub(pts[2], o)), u = sub(pts[0], o);
      var e2 = norm(sub(u, scale(e1, dot(u, e1)))), e3 = cross(e1, e2);
      return { o: o, R: [e1, e2, e3] };
    }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function scale(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; return scale(a, 1 / l); }
    function inFrame(pts, k) {
      var f = frameOf(pts), v = sub(pts[k], f.o);
      return f.R.map(function (e) { return dot(e, v); });
    }
    function fmt(v) { return v.map(function (x) { return (x >= 0 ? " " : "") + x.toFixed(2); }).join("  "); }
    function dm(pts) {
      var s = [];
      for (var i = 0; i < pts.length; i++) {
        var row = [];
        for (var j = 0; j < pts.length; j++) row.push(C.dist(pts[i], pts[j]).toFixed(2));
        s.push(row.join("  "));
      }
      return s.join("\n");
    }
    box.textContent =
      "원래 3번 Cα 좌표   : " + fmt(P[3]) + "\n" +
      "움직인 뒤 좌표     : " + fmt(Q[3]) + "   ← 바뀐다\n\n" +
      "원래 거리 행렬\n" + dm(P) + "\n\n움직인 뒤 거리 행렬\n" + dm(Q) + "   ← 같다" + (mir ? "(거울이어도 같다)" : "") + "\n\n" +
      "1번 틀에서 본 3번 : 원래 " + fmt(inFrame(P, 3)) + "\n                    뒤   " + fmt(inFrame(Q, 3)) +
      (mir ? "   ← 부호가 뒤집혔다(거울)" : "   ← 같다");
  }

  /* ───────── 3D 칸 ───────── */
  var view = null, cache = {};
  function ensureView() {
    if (view || !V3D) return view;
    var cv = document.getElementById("sbCanvas");
    if (!cv) return null;
    view = V3D.create(cv, { onSelect: showRes, onHover: function (r) { if (!r) return; hud(r); },
                             onLow: function (l) { ST.low = l.hide; paintSide(""); } });
    return view;
  }
  function fetchAsset(key) {
    if (cache[key]) return Promise.resolve(cache[key]);
    return fetch("assets/structbio/" + encodeURIComponent(key) + ".json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { cache[key] = j; return j; });
  }
  function openView(key) {
    var meta = asset(key);
    if (!meta) return;
    ST.view = key;
    ST.marks = [];
    var side = document.getElementById("sbSide");
    if (side) side.setAttribute("data-key", key);
    paintSide("받는 중…");
    fetchAsset(key).then(function (b) {
      var v = ensureView();
      if (!v) return;
      v.setData(b);
      v.setMode(ST.mode);
      if (ST.low) v.setLow(true);
      ST.pae = b.paeGrid || null;
      paintSide("");
      drawPae();
      drawTrack(b);
    }, function () { paintSide("구조 파일을 받지 못했다(오프라인이면 한 번 연 구조만 열린다)."); });
  }
  function hud(r) {
    var el = document.getElementById("sbHud");
    if (!el || !r) return;
    el.innerHTML = "<span><b>" + esc(r.aa + r.res) + "</b></span>" +
      (r.plddt != null ? "<span>pLDDT " + r.plddt + "</span>" : "") +
      "<span>" + (r.ss === "H" ? "α-나선" : r.ss === "E" ? "β-가닥" : "고리") + "</span>" +
      (r.hydro != null ? "<span>KD " + r.hydro.toFixed(1) + "</span>" : "") +
      (r.site ? "<span>" + esc(r.site.label) + "</span>" : "") +
      r.ligands.slice(0, 2).map(function (l) { return "<span>" + esc(l.name) + " " + l.dist + " Å</span>"; }).join("");
  }
  function showRes(r) {
    var box = document.getElementById("sbRes");
    if (!box) return;
    if (!r) { box.innerHTML = '<p class="sb-note">잔기를 누르면 여기에 나온다.</p>'; return; }
    var rows = [["잔기", esc(r.aa + r.res)], ["2차 구조", r.ss === "H" ? "α-나선" : r.ss === "E" ? "β-가닥" : "고리 · 그 밖"]];
    if (r.plddt != null) {
      var band = V3D._core.plddtBand(r.plddt), ko = ["매우 높음(>90)", "높음(70~90)", "낮음(50~70)", "매우 낮음(<50)"][band];
      rows.push(["pLDDT", r.plddt + " — " + ko + (band >= 2 ? " · 모양으로 읽지 않는다" : "")]);
    }
    if (r.hydro != null) rows.push(["소수성(KD)", r.hydro.toFixed(1) + (r.hydro > 0 ? " · 소수성" : " · 친수성")]);
    if (r.site) rows.push(["부위", esc(r.site.label) + " (" + (KIND_KO[r.site.kind] || r.site.kind) + ")"]);
    r.ligands.forEach(function (l) { rows.push([esc(l.name) + " 까지", l.dist + " Å (Cα 기준 최소)"]); });
    box.innerHTML = '<dl class="sb-kv">' + rows.map(function (kv) { return "<dt>" + kv[0] + "</dt><dd>" + kv[1] + "</dd>"; }).join("") + "</dl>" +
      (r.ligands.length ? '<p class="sb-note">거리는 Cα 기준이다 — 곁사슬 원자와의 접촉은 이 값으로 말하지 않는다.</p>' : "");
  }
  function paintSide(msg) {
    var a = asset(ST.view), box = document.getElementById("sbMeta");
    if (!box) return;
    if (!a) { box.innerHTML = '<p class="sb-note">왼쪽 글의 「3D 로 보기」를 누르면 구조가 뜬다.</p>'; return; }
    var bits = [];
    if (a.source === "afdb") bits.push("AlphaFold DB" + (a.version ? " v" + a.version : "") + " 예측");
    else if (a.source === "rcsb") bits.push("실험 구조 " + esc(a.pdbId || "") + (a.method ? " · " + esc(a.method) : "") + (a.resolution != null ? " · " + num(a.resolution, 2) + " Å" : ""));
    else if (a.source === "run") bits.push("내 실행 " + esc(a.run || "") + (a.tool ? " · " + esc(TOOL_NAME[a.tool] || a.tool) : ""));
    bits.push("잔기 " + a.n + (a.chain ? " · 사슬 " + esc(a.chain) : ""));
    if (a.meanPlddt != null) bits.push("평균 pLDDT " + num(a.meanPlddt, 1));
    if (a.ptm != null) bits.push("pTM " + num(a.ptm));
    if (a.pae) bits.push("PAE 평균 " + num(a.pae.mean, 1) + " Å");
    if (a.uniprot) bits.push("UniProt " + esc(a.uniprot));
    if (a.fetchedAt) bits.push("수집 " + esc(a.fetchedAt));
    box.innerHTML = "<p><b>" + esc(a.label || a.name || a.key) + "</b></p><p class=\"sb-note\">" + bits.join(" · ") + "</p>" +
      (a.ligands.length ? '<p class="sb-note">리간드: ' + a.ligands.map(function (l) { return esc(l.name) + " (" + l.atoms + " 원자)"; }).join(" · ") + "</p>" : "") +
      (a.diffs && a.diffs.length ? '<p class="sb-note">UniProt 서열과 다른 잔기: ' + a.diffs.map(esc).join(" · ") + "</p>" : "") +
      (a.source === "afdb" ? '<p class="sb-note">예측 모델이다 — 리간드 · 이온 · 복합체가 없다.</p>' : "") +
      (msg ? '<p class="sb-note">' + esc(msg) + "</p>" : "");
    var leg = document.getElementById("sbLegend");
    if (leg) leg.innerHTML = legendHtml() + lowBtn();
  }
  // pLDDT 50 미만 구간을 숨기는 단추 — 그런 잔기가 있는 구조(예측 모델)에서만 나온다. 숨기면 남은 중심부가 화면을 채운다.
  function lowBtn() {
    var l = view && view.low ? view.low() : null;
    if (!l || !l.n) return "";
    return '<button type="button" class="sb-b sb-low' + (l.hide ? " on" : "") + '" id="sbLow" aria-pressed="' + (l.hide ? "true" : "false") +
      '" title="pLDDT 50 미만은 모양으로 읽지 않는 구간이다">' + (l.hide ? "풀린 구간 " + l.n + " 잔기 숨김" : "풀린 구간 숨기기") + "</button>";
  }
  function legendHtml() {
    if (ST.mode === "ss") return '<b><i class="sb-sw h"></i>α-나선</b><b><i class="sb-sw e"></i>β-가닥</b><b><i class="sb-sw c"></i>고리</b><b><i class="sb-sw lig"></i>리간드</b>';
    if (ST.mode === "hydro") return '<b><i class="sb-sw lo"></i>친수성 −4.5</b><b><i class="sb-sw hi"></i>소수성 +4.5</b><span>Kyte-Doolittle</span>';
    if (ST.mode === "sites") return '<b><i class="sb-sw mut"></i>변이</b><b><i class="sb-sw site"></i>활성 · 주머니</b><b><i class="sb-sw lig"></i>리간드</b>';
    return '<b><i class="sb-sw pl0"></i>&gt;90</b><b><i class="sb-sw pl1"></i>70~90</b><b><i class="sb-sw pl2"></i>50~70</b><b><i class="sb-sw pl3"></i>&lt;50</b><span>pLDDT</span>';
  }
  function drawPae() {
    var cv = document.getElementById("sbPae"), wrap = document.getElementById("sbPaeWrap");
    if (!cv || !wrap) return;
    var g = ST.pae;
    wrap.hidden = !g;
    if (!g) return;
    var pl = rgbOf("--sb-pl-vh"), ph = rgbOf("--surface-3");
    if (!pl || !ph) { wrap.hidden = true; return; }      // 색을 못 읽으면 지도를 그리지 않는다(아무 색이나 쓰지 않는다)
    var s = g.size, ctx = cv.getContext("2d");
    cv.width = s; cv.height = s;
    var im = ctx.createImageData(s, s);
    var mx = g.max || 31;
    for (var k = 0; k < s * s; k++) {
      var t = Math.max(0, Math.min(1, g.values[k] / mx));
      for (var c = 0; c < 3; c++) im.data[k * 4 + c] = Math.round(pl[c] + (ph[c] - pl[c]) * t);
      im.data[k * 4 + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
    var ax = document.getElementById("sbPaeAx");
    if (ax) ax.innerHTML = "<span>1</span><span>잔기 쌍 — 짙을수록 상대 위치가 확실(최대 " + num(g.max, 1) + " Å)</span><span>" + g.n + "</span>";
  }
  function paeClick(e) {
    var g = ST.pae, cv = document.getElementById("sbPae");
    if (!g || !cv) return;
    var r = cv.getBoundingClientRect();
    var a = Math.floor((e.clientX - r.left) / r.width * g.size), b = Math.floor((e.clientY - r.top) / r.height * g.size);
    if (a < 0 || b < 0 || a >= g.size || b >= g.size) return;
    var per = g.n / g.size;
    var one = { from: Math.round(a * per) + 1, to: Math.round((a + 1) * per) }, two = { from: Math.round(b * per) + 1, to: Math.round((b + 1) * per) };
    ST.marks = [one, two];
    if (view) view.setMarks(ST.marks);
    var out = document.getElementById("sbPaeOut");
    if (out) {
      out.innerHTML = "잔기 " + one.from + "–" + one.to + " 를 기준으로 겹치면, 잔기 " + two.from + "–" + two.to +
        " 의 예상 위치 오차는 <b>" + num(g.values[b * g.size + a], 1) + " Å</b> 다" +
        (g.values[b * g.size + a] >= g.max - 0.5 ? " — 천장에 닿았다(「모른다」로 읽는다)." : ".") +
        " 3D 에서 두 구간이 굵게 표시됐다.";
    }
  }
  function drawTrack(b) {
    var cv = document.getElementById("sbTrack");
    if (!cv) return;
    var w = cv.clientWidth || 320, h = 62, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var acc = cssVar("--accent"), mut = cssVar("--muted");
    var series = b.plddt && b.plddt.length ? b.plddt.map(function (v) { return v / 100; }) : null;
    var kd = V3D ? V3D._core.hydroWindow(b.seq, 9).map(function (v) { return (v + 4.5) / 9; }) : null;
    function line(arr, color, width) {
      if (!arr) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      arr.forEach(function (v, i) {
        var x = i / (arr.length - 1 || 1) * w, y = h - 6 - v * (h - 14);
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      });
      ctx.stroke();
    }
    line(kd, mut, 1);
    line(series, acc, 1.6);
    var lab = document.getElementById("sbTrackLab");
    if (lab) lab.innerHTML = (series ? "굵은 선 pLDDT(0~100) · " : "") + "얇은 선 Kyte-Doolittle 소수성(창 9) — 왼쪽이 1번 잔기";
    cv.onclick = function (e) {
      var r = cv.getBoundingClientRect(), i = Math.round((e.clientX - r.left) / r.width * (b.n - 1));
      var num2 = (b.res || [])[i] != null ? b.res[i] : i + 1;
      if (view && view.select(num2)) showRes(view.info(i));
    };
  }

  /* ───────── 워크벤치 ───────── */
  var MW = { A: 71.08, R: 156.19, N: 114.10, D: 115.09, C: 103.14, Q: 128.13, E: 129.12, G: 57.05, H: 137.14, I: 113.16,
             L: 113.16, K: 128.17, M: 131.19, F: 147.18, P: 97.12, S: 87.08, T: 101.10, W: 186.21, Y: 163.18, V: 99.13 };
  var PKA = { D: 3.65, E: 4.25, C: 8.18, Y: 10.07, H: 6.00, K: 10.53, R: 12.48 };
  function cleanSeq(s) { return String(s || "").replace(/^>.*$/gm, "").replace(/[^A-Za-z]/g, "").toUpperCase(); }
  function analyze(seq, ph) {
    var ok = seq.replace(/[^ACDEFGHIKLMNPQRSTVWY]/g, ""), bad = seq.length - ok.length;
    var mw = 18.02, charge = 0;
    for (var i = 0; i < ok.length; i++) {
      mw += MW[ok[i]];
      var p = PKA[ok[i]];
      if (p == null) continue;
      charge += "KRH".indexOf(ok[i]) >= 0 ? 1 / (1 + Math.pow(10, ph - p)) : -1 / (1 + Math.pow(10, p - ph));
    }
    charge += 1 / (1 + Math.pow(10, ph - 9.6)) - 1 / (1 + Math.pow(10, 2.35 - ph));   // 말단 아미노 · 카복시
    return { n: ok.length, bad: bad, mw: mw, charge: charge, seq: ok };
  }
  function toolAdvice(goal, n) {
    if (goal === "mono") return n > 1200
      ? ["ESMFold 로 먼저 훑고(빠르다), 중요한 도메인만 잘라 ColabFold", "긴 사슬은 Colab 무료 GPU 의 메모리를 넘길 수 있다 — 도메인 단위로 자른다"]
      : ["ColabFold(AlphaFold2) — MSA 를 MMseqs2 서버에서 받아 온다", "짧으면 ESMFold 가 몇 초로 끝난다(MSA 없음)"];
    if (goal === "complex") return ["AlphaFold Server(AlphaFold 3) 또는 Boltz-1 — 리간드 · 이온 · 핵산을 같이 넣는다",
                                    "RoseTTAFold All-Atom 도 같은 자리다. 복합체는 ipTM 을 먼저 읽는다"];
    if (goal === "mutant") return ["야생형과 변이형을 **같은 설정**으로 각각 돌려 ColabFold 로 비교",
                                   "구조가 거의 같아도 「영향 없음」이 아니다 — 변이 영향은 다른 과제다(sb-mod-06)"];
    return ["RFdiffusion 으로 뼈대 → ProteinMPNN 으로 서열 → 다른 모델로 다시 접어 확인",
            "뼈대 PDB 의 B-factor 칸은 pLDDT 가 아니다 — 들일 때 읽지 않는다"];
  }
  function renderBench() {
    var p = load();
    var seq = ST.seq || "";
    var a = analyze(cleanSeq(seq), 7.4);
    var goal = ST.tool || "mono";
    var adv = toolAdvice(goal, a.n);
    var nb = goal === "design" ? NB.rfdiffusion : NB.colabfold;
    var tool = goal === "design" ? "rfdiffusion" : goal === "complex" ? "af3" : "colabfold";
    var cmd = "python pipelines/ingest_structbio_run.py --tool " + tool + ' --target "<무엇을 예측했는가>" \\\n' +
      "  --structure <받은 파일>." + (tool === "af3" ? "cif" : "pdb") + " --scores <점수>.json" + (tool === "rfdiffusion" ? "" : " \\\n  --pae <pae>.json") +
      "\npython pipelines/export_structbio_web.py --check";
    return '<div class="sb-card"><div class="sb-head"><h2>🛠 실전 워크벤치</h2><span class="sb-crumb">서열을 넣고 → 도구를 고르고 → 돌린 결과를 저장소로 들인다</span></div>' +
      '<p class="sb-note">여기서 구조를 예측하지 않는다(브라우저에서 돌릴 수 없다). 예측은 Colab 에서 하고, 결과는 스크립트로 들인다 — 숫자를 손으로 적지 않게.</p>' +
      '<p><label class="sb-note" for="sbSeq">FASTA 또는 아미노산 한 글자 서열</label>' +
      '<textarea class="sb-ta" id="sbSeq" placeholder=">내 단백질&#10;MVLSPADKTNVKAAW…">' + esc(seq) + "</textarea></p>" +
      '<p class="sb-labrow"><button type="button" class="sb-b pri" id="sbSeqGo">분석</button>' +
      (DATA.targets || []).map(function (t) { return '<button type="button" class="sb-b" data-seqof="' + esc(t.key) + '">' + esc(t.gene || t.key) + " 서열 넣기</button>"; }).join("") +
      "</p>" +
      (a.n ? '<dl class="sb-kv"><dt>길이</dt><dd>' + a.n + " 잔기" + (a.bad ? " (아미노산이 아닌 글자 " + a.bad + "개는 뺐다)" : "") + "</dd>" +
        "<dt>근사 분자량</dt><dd>" + (a.mw / 1000).toFixed(1) + " kDa</dd>" +
        "<dt>pH 7.4 순전하</dt><dd>" + (a.charge >= 0 ? "+" : "") + a.charge.toFixed(1) + " (Henderson-Hasselbalch 어림)</dd>" +
        "<dt>소수성 평균</dt><dd>" + (V3D ? (V3D._core.hydroWindow(a.seq, 9).reduce(function (x, y) { return x + y; }, 0) / a.n).toFixed(2) : "—") + " (Kyte-Doolittle)</dd></dl>" +
        '<canvas class="sb-track" id="sbBenchTrack"></canvas><p class="sb-note" id="sbBenchLab"></p>' : '<p class="sb-note">서열을 넣으면 길이 · 분자량 · 순전하 · 소수성 그래프가 나온다.</p>') +
      '<h3>무엇을 예측하려는가</h3><p class="sb-labrow">' +
      [["mono", "단일체"], ["complex", "복합체 · 리간드"], ["mutant", "변이 비교"], ["design", "새 단백질 설계"]].map(function (g) {
        return '<button type="button" class="sb-b' + (goal === g[0] ? " on" : "") + '" data-goal="' + g[0] + '">' + g[1] + "</button>";
      }).join("") + "</p>" +
      "<ul>" + adv.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul>" +
      '<p class="sb-labrow"><a class="sb-b pri" href="' + COLAB + nb + '" target="_blank" rel="noopener">Colab 에서 노트북 열기</a>' +
      '<span class="sb-note">' + esc(nb) + "</span></p>" +
      "<h3>돌린 결과를 들이는 명령</h3><div class=\"sb-mono\">" + esc(cmd) + "</div>" +
      '<p class="sb-labrow"><button type="button" class="sb-b" id="sbCmdCopy">명령 복사</button>' +
      '<span class="sb-note">받은 파일을 PC 의 저장소 폴더에 두고 돌린다. 카드 · 캐시를 만들고 지표를 셈해 적는다.</span></p>' +
      "</div>" + ramaHtml() + se3Html();
  }

  /* ───────── 글 칸 ───────── */
  function stageChip(m) { return '<span class="sb-chip' + (m.status === "full" ? " ok" : "") + '">' + (m.status === "full" ? "완성" : "뼈대") + "</span>"; }
  function renderLearn() {
    var p = load();
    var out = '<div class="sb-card"><div class="sb-head"><h2>📚 6단계 학습 모듈</h2><span class="sb-crumb">기하 → 공진화 → 대칭 → 모델 → 판독 → 임상</span></div><ul class="sb-list">';
    DATA.modules.forEach(function (m) {
      out += "<li><div class=\"sb-item\"><a href=\"#" + esc(m.id) + '">' + m.stage + ". " + esc(m.subtopic) + "</a>" + stageChip(m) +
        (p.read[m.id] ? '<span class="sb-chip ok">읽음</span>' : "") +
        m.lenses.map(function (l) { return '<span class="sb-chip">' + esc(LENS_KO[l] || l) + "</span>"; }).join("") +
        (m.minutes ? '<span class="sb-crumb">' + m.minutes + "분</span>" : "") + "</div></li>";
    });
    out += "</ul></div>";
    out += '<div class="sb-card"><h2>🧪 임상 케이스</h2><ul class="sb-list">' + DATA.cases.map(function (c) {
      return "<li><div class=\"sb-item\"><a href=\"#" + esc(c.id) + '">' + esc(c.subtopic) + "</a>" +
        (c.gene ? '<span class="sb-chip">' + esc(c.gene) + "</span>" : "") +
        c.mutations.map(function (x) { return '<span class="sb-chip bad">' + esc(x) + "</span>"; }).join("") + "</div></li>";
    }).join("") + "</ul></div>";
    out += '<div class="sb-card"><h2>🧬 표적 등록부</h2><p class="sb-note">매주 목요일 06:00 KST 에 Actions 가 AlphaFold DB · RCSB 에서 구조를 다시 받는다.</p><ul class="sb-list">' +
      (DATA.targets || []).map(function (t) {
        var a = asset(t.key);
        return "<li><div class=\"sb-item\"><b>" + esc(t.name) + '</b><span class="sb-chip">' + esc(t.uniprot) + "</span>" +
          (a ? '<button type="button" class="sb-b" data-view="' + esc(t.key) + '">3D</button><span class="sb-crumb">잔기 ' + a.n +
            (a.meanPlddt != null ? " · 평균 pLDDT " + num(a.meanPlddt, 1) : "") + "</span>" : '<span class="sb-chip warn">캐시 없음</span>') +
          "</div>" + (a && a.structures.length ? '<div class="sb-item">' + a.structures.map(function (s) {
            return '<button type="button" class="sb-b" data-view="' + esc(s.asset.replace(/\.json$/, "")) + '">' + esc(s.pdb) + " " + esc(s.label) + "</button>";
          }).join("") + "</div>" : "") + "</li>";
      }).join("") + "</ul></div>";
    return out;
  }
  function renderRuns() {
    if (!DATA.runs.length) {
      return '<div class="sb-card"><h2>🗂 내 실행 로그</h2><p class="sb-note">아직 없다. 「실전」 칸에서 Colab 노트북을 열어 돌린 뒤, ' +
        '<code>pipelines/ingest_structbio_run.py</code> 로 들이면 여기에 쌓인다 — 지표는 스크립트가 파일에서 셈해 적는다.</p></div>';
    }
    return '<div class="sb-card"><h2>🗂 내 실행 로그</h2><ul class="sb-list">' + DATA.runs.map(function (r) {
      return "<li><div class=\"sb-item\"><a href=\"#" + esc(r.id) + '">' + esc(r.subtopic) + '</a><span class="sb-chip">' + esc(TOOL_NAME[r.tool] || r.tool) + "</span>" +
        '<span class="sb-crumb">잔기 ' + (r.seqLen || "—") + " · 평균 pLDDT " + num(r.meanPlddt, 1) + " · pTM " + num(r.ptm) + "</span></div></li>";
    }).join("") + "</ul></div>";
  }
  function sectionsOf(d) {
    return d.kind === "module" ? ["한눈에", "수학·기하 직관", "아키텍처·원리", "판독·검증 체크", "의학·약리학 연결", "스스로 묻기", "문헌"]
      : d.kind === "case" ? ["임상·약리 맥락", "구조적 기전", "변이·결합 포켓 해석", "AlphaFold·실험 구조 한계", "문헌"]
      : ["실행 설정", "실측 지표", "구조 관찰", "스레드"];
  }
  function bk(name) { return name.replace(/[^\w가-힣]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "s"; }
  function renderDoc(d) {
    var p = load(), secs = sectionsOf(d);
    var html = '<div class="sb-card" data-bk="head"><div class="sb-head"><h2>' + esc(d.subtopic) + "</h2>" +
      '<span class="sb-crumb">' + esc(d.id) + (d.kind === "module" ? " · " + d.stage + "단계 " + esc(d.stageName) : "") +
      (d.updated ? " · " + esc(d.updated) : "") + "</span></div>" +
      '<p class="sb-labrow"><button type="button" class="sb-b' + (p.read[d.id] ? " on" : "") + '" data-read="' + esc(d.id) + '">' +
      (p.read[d.id] ? "✔ 읽음" : "읽음으로 표시") + "</button>" +
      '<button type="button" class="sb-b' + (p.marks[d.id] ? " on" : "") + '" data-mark="' + esc(d.id) + '">' + (p.marks[d.id] ? "★ 책갈피" : "☆ 책갈피") + "</button>" +
      '<button type="button" class="sb-b sb-ink-b" data-ink="' + esc(d.id) + '" hidden>✍ 이 글에 필기</button>' +
      '<button type="button" class="sb-b" data-prompt="' + esc(d.id) + '">🤖 Claude에게 구조 해석 질문 복사</button>' +
      '<button type="button" class="sb-b" data-tab="learn">← 목록</button></p>';
    if (d.kind === "module" && d.lenses.length) {
      html += '<p class="sb-note">수학 렌즈: ' + d.lenses.map(function (l) {
        return '<a href="constellation.html#lens=' + esc(l) + '">' + esc(LENS_KO[l] || l) + "</a>";
      }).join(" · ") + ' — 지식 성좌에서 이 렌즈의 이웃을 본다.</p>';
    }
    if (d.kind === "case") {
      html += '<dl class="sb-kv">' +
        (d.gene ? "<dt>유전자</dt><dd>" + esc(d.gene) + (d.uniprot ? " · UniProt " + esc(d.uniprot) : "") + "</dd>" : "") +
        (d.mutations.length ? "<dt>변이</dt><dd>" + d.mutations.map(esc).join(" · ") + "</dd>" : "") +
        (d.drugs.length ? "<dt>약</dt><dd>" + d.drugs.map(esc).join(" · ") + "</dd>" : "") +
        (d.pdbIds.length ? "<dt>실험 구조</dt><dd>" + d.pdbIds.map(function (x) {
          return '<a href="https://www.rcsb.org/structure/' + esc(x) + '" target="_blank" rel="noopener">' + esc(x) + "</a>";
        }).join(" · ") + "</dd>" : "") +
        (d.concepts.length ? "<dt>정리본</dt><dd>" + d.concepts.map(function (c) {
          return '<a href="index.html?concept=' + encodeURIComponent(c) + '"><code>' + esc(c) + "</code></a>";
        }).join(" · ") + "</dd>" : "") + "</dl>";
    }
    html += "</div>";
    secs.forEach(function (s) {
      var body = (d.sections || {})[s] || "";
      if (!body) return;
      html += '<div class="sb-card" data-bk="' + esc(bk(s)) + '"><h2>' + esc(s) + "</h2>" +
        '<div class="sb-doc">' + (s === "스스로 묻기" ? asksHtml(body) : md(body)) + "</div></div>";
    });
    html += '<div class="sb-card" data-bk="mine"><h2>내 메모</h2>' +
      '<p class="sb-note">이 기기에 적고 동기화 키가 있으면 다른 기기와 맞춘다. 저장소의 글은 바뀌지 않는다.</p>' +
      '<textarea class="sb-ta" id="sbNote" data-note="' + esc(d.id) + '" placeholder="여기서 막힌 것 · 내 해석 · 다음에 확인할 것">' +
      esc(p.notes[d.id] || "") + "</textarea>" +
      '<p class="sb-labrow"><button type="button" class="sb-b pri" id="sbNoteSave">메모 저장</button>' +
      '<span class="sb-note" id="sbNoteAt">' + (p.notesT[d.id] ? esc(p.notesT[d.id]) + " 저장" : "") + "</span></p></div>";
    return html;
  }
  function asksHtml(body) {
    var parts = body.split(/^###\s+질문\s*(\d*)\s*$/m), out = parts[0] ? md(parts[0]) : "";
    for (var i = 1; i < parts.length; i += 2) {
      var txt = parts[i + 1] || "", sp = txt.split(/\*\*답\*\*\s*:?/);
      out += '<div class="sb-ask"><p><b>질문 ' + (parts[i] || Math.ceil(i / 2)) + "</b></p>" + md(sp[0]) +
        (sp[1] ? "<details><summary>답을 먼저 써 본 뒤 펼친다</summary>" + md(sp[1]) + "</details>" : "") + "</div>";
    }
    return out;
  }
  function promptFor(d) {
    var a = asset(ST.view) || (d.kind === "run" ? asset(d.asset) : null);
    var L = ["[MedKOS 구조생물학 · " + d.id + " · " + d.subtopic + "]", "", RULES, "저장소: my-github-test(MedKOS) · 원본: content/structbio/", ""];
    if (d.kind === "module") L.push("이 모듈은 " + d.stage + "단계(" + d.stageName + ") · " + (d.status === "full" ? "완성본" : "뼈대") + "이고 수학 렌즈는 " + d.lenses.map(function (l) { return LENS_KO[l] || l; }).join(" · ") + " 다.");
    if (d.kind === "case") L.push("케이스: " + (d.gene || "") + (d.mutations.length ? " · 변이 " + d.mutations.join(" · ") : "") + (d.pdbIds.length ? " · 구조 " + d.pdbIds.join(" ") : ""));
    if (d.kind === "run") L.push("내 실행: " + (TOOL_NAME[d.tool] || d.tool) + " · 잔기 " + d.seqLen + " · 평균 pLDDT " + num(d.meanPlddt, 1) + " · pTM " + num(d.ptm) + (d.iptm != null ? " · ipTM " + num(d.iptm) : ""));
    if (a) {
      L.push("지금 보고 있는 구조: " + (a.label || a.name || a.key) + " (" + (a.source === "afdb" ? "AlphaFold DB 예측" : a.source === "rcsb" ? "실험 구조 " + a.pdbId : "내 실행") + " · 잔기 " + a.n +
        (a.meanPlddt != null ? " · 평균 pLDDT " + num(a.meanPlddt, 1) : "") + (a.pae ? " · PAE 평균 " + num(a.pae.mean, 1) + " Å" : "") + ")");
      if (a.sites && a.sites.length) L.push("표시된 부위: " + a.sites.map(function (s) { return s.aa + s.res + "(" + (KIND_KO[s.kind] || s.kind) + ")"; }).join(" · "));
      if (ST.marks.length === 2) L.push("PAE 에서 고른 두 구간: " + ST.marks[0].from + "–" + ST.marks[0].to + " vs " + ST.marks[1].from + "–" + ST.marks[1].to);
    }
    var p = load();
    if (p.notes[d.id]) L.push("", "### 나 · " + (p.notesT[d.id] || today()), p.notes[d.id]);
    L.push("", "묻고 싶은 것:", "- ", "", "지켜 줄 것: pLDDT · PAE · pTM · PDB · UniProt · PMID 를 지어내지 않는다. 저장소의 캐시 · 카드에 있는 값만 쓰고, 없으면 「없다」고 적는다.");
    return L.join("\n");
  }
  function copy(text, done) {
    function fall() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;top:-500px";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) { /* 손으로 고르게 둔다 */ }
      document.body.removeChild(ta);
      if (done) done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done || function () {}, fall);
    else fall();
  }

  /* ───────── 그리기 · 길 ───────── */
  function render() {
    var d = ST.id ? doc(ST.id) : null;
    var tabs = [["learn", "📚 학습 · 케이스"], ["bench", "🛠 실전"], ["runs", "🗂 내 실행"]];
    var bar = '<div class="sb-bar">' + tabs.map(function (t) {
      return '<button type="button" class="sb-tab' + (!d && ST.tab === t[0] ? " on" : "") + '" data-tab="' + t[0] + '">' + t[1] + "</button>";
    }).join("") + '<span class="sb-sp"></span>' +
      '<label class="sb-note" for="sbMode">색</label><select class="sb-sel" id="sbMode">' +
      Object.keys(MODE_KO).map(function (m) { return '<option value="' + m + '"' + (ST.mode === m ? " selected" : "") + ">" + MODE_KO[m] + "</option>"; }).join("") +
      '</select><button type="button" class="sb-b sb-reset" id="sbReset" title="처음 각도로" aria-label="구조를 처음 각도로">↺</button></div>';
    var left = d ? renderDoc(d) : ST.tab === "bench" ? renderBench() : ST.tab === "runs" ? renderRuns() : renderLearn();
    var side = '<aside class="sb-side" id="sbSide">' +
      '<div class="sb-stage"><canvas id="sbCanvas" tabindex="0" role="img" aria-label="단백질 3D 구조 — 끌어 돌리고 휠로 확대, 잔기를 누르면 설명"></canvas>' +
      '<div class="sb-hud" id="sbHud"></div></div>' +
      '<div class="sb-legend" id="sbLegend">' + legendHtml() + "</div>" +
      '<div class="sb-card" id="sbMeta"></div>' +
      '<div class="sb-card" id="sbRes"><p class="sb-note">잔기를 누르면 여기에 나온다.</p></div>' +
      '<div class="sb-card" id="sbPaeWrap" hidden><h3>PAE — 두 구간의 상대 위치</h3>' +
      '<canvas class="sb-pae" id="sbPae" aria-label="PAE 열 지도 — 칸을 누르면 3D 에서 두 구간을 강조한다"></canvas>' +
      '<div class="sb-paeax" id="sbPaeAx"></div><p class="sb-note" id="sbPaeOut">칸을 누르면 그 두 구간을 3D 에서 굵게 보여 준다.</p></div>' +
      '<div class="sb-card"><h3>잔기별 지표</h3><canvas class="sb-track" id="sbTrack"></canvas><p class="sb-note" id="sbTrackLab"></p></div>' +
      "</aside>";
    root.innerHTML = bar + '<div class="sb-split"><div>' + left + "</div>" + side + "</div>";
    view = null;
    paintSide("");
    if (ST.view) openView(ST.view);
    else {
      var first = d && d.views && d.views.length ? d.views[0] : (d && d.kind === "run" ? d.asset : (DATA.targets[0] || {}).key);
      if (first && asset(first)) openView(first);
    }
    if (document.getElementById("raCv")) drawRama();
    if (document.getElementById("s3out")) drawSe3();
    if (document.getElementById("sbBenchTrack")) benchTrack();
    document.dispatchEvent(new CustomEvent("sb:render"));
  }
  function benchTrack() {
    var cv = document.getElementById("sbBenchTrack");
    if (!cv || !V3D) return;
    var a = analyze(cleanSeq(ST.seq), 7.4);
    if (!a.n) return;
    drawTrack({ n: a.n, seq: a.seq, plddt: null, res: null });
  }
  function route() {
    var p0 = load();                       // 처음 열었을 때도 홈 화면이 쓸 요약을 적어 둔다
    if (!p0.meta || p0.meta.total !== DATA.modules.length + DATA.cases.length + DATA.runs.length) save(p0, {});
    var h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (h && doc(h)) {
      ST.id = h;
      ST.view = "";
      var d = doc(h);
      var p = load();
      p.last = h;
      save(p, { open: h });
    } else {
      ST.id = "";
      if (h === "bench" || h === "runs" || h === "learn") ST.tab = h;
    }
    render();
    window.scrollTo(0, 0);
  }
  function go(id) { if ((location.hash || "").replace(/^#/, "") === id) route(); else location.hash = id; }

  root.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-tab],[data-view],[data-read],[data-mark],[data-prompt],[data-goal],[data-seqof],#sbSeqGo,#sbNoteSave,#sbCmdCopy,#sbReset,#sbLow") : null;
    if (!t) return;
    if (t.id === "sbReset") { if (view) view.reset(); return; }
    if (t.id === "sbLow") { if (view && view.setLow) { ST.low = view.setLow(!view.low().hide); paintSide(""); } return; }   // 자판이 없는 기기에는 0 키 대신 이 단추뿐이다
    if (t.dataset.tab) { ST.tab = t.dataset.tab; ST.id = ""; if (location.hash) location.hash = t.dataset.tab; else render(); return; }
    if (t.dataset.view) { openView(t.dataset.view); return; }
    if (t.dataset.read) {
      var p = load();
      if (p.read[t.dataset.read]) delete p.read[t.dataset.read]; else p.read[t.dataset.read] = today();
      save(p, { read: t.dataset.read });
      render();
      return;
    }
    if (t.dataset.mark) {
      var q = load();
      if (q.marks[t.dataset.mark]) delete q.marks[t.dataset.mark]; else q.marks[t.dataset.mark] = today();
      save(q, { mark: t.dataset.mark });
      render();
      return;
    }
    if (t.dataset.prompt) {
      var d = doc(t.dataset.prompt);
      if (d) copy(promptFor(d), function () { t.textContent = "✔ 복사됐다 — Claude 에게 붙여 넣는다"; });
      return;
    }
    if (t.dataset.goal) { ST.tool = t.dataset.goal; render(); return; }
    if (t.dataset.seqof) {
      var a2 = asset(t.dataset.seqof);
      if (a2) {
        fetchAsset(t.dataset.seqof).then(function (b) { ST.seq = b.seq; render(); });
      }
      return;
    }
    if (t.id === "sbSeqGo") { ST.seq = document.getElementById("sbSeq").value; render(); return; }
    if (t.id === "sbNoteSave") {
      var ta = document.getElementById("sbNote");
      if (!ta) return;
      var p2 = load(), id = ta.dataset.note, v = ta.value.trim();
      if (v) { p2.notes[id] = v; p2.notesT[id] = new Date().toISOString(); } else { delete p2.notes[id]; delete p2.notesT[id]; }
      save(p2, { note: id });
      var at = document.getElementById("sbNoteAt");
      if (at) at.textContent = v ? "저장했다" : "비웠다";
      return;
    }
    if (t.id === "sbCmdCopy") {
      var pre = t.closest(".sb-card").querySelector(".sb-mono");
      if (pre) copy(pre.textContent, function () { t.textContent = "✔ 복사"; });
    }
  });
  root.addEventListener("change", function (e) {
    if (e.target.id === "sbMode") { ST.mode = e.target.value; if (view) view.setMode(ST.mode); paintSide(""); }
    else if (e.target.id === "raGly") drawRama();
    else if (e.target.id === "s3m") drawSe3();
  });
  root.addEventListener("input", function (e) {
    if (/^ra(Phi|Psi)$/.test(e.target.id)) drawRama();
    else if (/^s3[at]$/.test(e.target.id)) drawSe3();
  });
  root.addEventListener("click", function (e) { if (e.target.id === "sbPae") paeClick(e); });
  window.addEventListener("hashchange", route);
  document.addEventListener("medkos:tracks-sync", function () { render(); });

  /* 필기장 종이 — structbio-ink.js 가 부른다. 글만 올리고 덩이마다 data-bk 를 단다. */
  function paper(box, id) {
    var d = doc(id);
    if (!d) return false;
    PAPER = true;
    var h = '<header class="sb-phead" data-bk="head"><h2>' + esc(d.subtopic) + '</h2><p class="sb-ref">' + esc(d.id) + "</p></header>";
    try {
      sectionsOf(d).forEach(function (s) {
        var body = (d.sections || {})[s] || "";
        if (!body) return;
        h += '<section class="sb-pblk" data-bk="' + esc(bk(s)) + '"><h3>' + esc(s) + "</h3>" + md(body) + "</section>";
      });
      h += '<section class="sb-pblk" data-bk="mine"><h3>내 차례 — 여기에 쓴다</h3><div class="sb-pspace"></div></section>';
    } finally { PAPER = false; }
    box.innerHTML = '<article class="sb-paper sb-doc">' + h + "</article>";
    return true;
  }
  window.STRUCTBIO_APP = {
    paper: paper,
    title: function (id) { var d = doc(id); return d ? d.subtopic : ""; },
    has: function (id) { return !!doc(id); },
    ids: function () { return DATA.modules.concat(DATA.cases, DATA.runs).map(function (d) { return d.id; }); }
  };

  route();
})();
