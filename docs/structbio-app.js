/* structbio-app.js — 「🧬 구조화학」 창(2026-12-11)

   네 칸: 📚 학습(6단계 모듈) · 🧪 임상 케이스 · 🛠 실전(워크벤치) · 🗂 내 실행 로그.
   글은 docs/structbio.js(window.MEDKOS_STRUCTBIO)에서, 3D 좌표는 docs/assets/structbio/<열쇠>.json 에서 그때그때 받는다.
   진도 · 책갈피 · 메모는 localStorage.medkos_structbio 에 두고 tracks-sync.js 의 structbio 영역이 암호화해 기기 사이를 맞춘다.
   겹쳐 보기(2026-12-12): 글의 `::compare <기준> <비교>` 단추나 옆 칸의 「⧉」 단추로 같은 표적의 두 구조를 Cα 강체 정렬해 겹친다.
   위젯: rama · se3 · tri(간접 상관 · 삼각 부등식) · diff(확산 잡음 걷어 내기) · pae · bench.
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
  var refreshBasket = MEDKOS_BASKET.bind(root, DATA.modules.concat(DATA.cases));

  var TOOL_NAME = { colabfold: "ColabFold", af3: "AlphaFold Server", rosettafold: "RoseTTAFold", rfdiffusion: "RFdiffusion", esmfold: "ESMFold" };
  var LENS_KO = { geometry: "기하학", algebra: "대수학", topology: "위상수학", graph: "그래프·네트워크", prob_info: "확률·정보이론", dynamics: "동역학·제어" };
  var KIND_KO = { mutation: "변이", active: "활성 부위", pocket: "결합 주머니", motif: "모티프" };
  var MODE_KO = { plddt: "pLDDT 신뢰도", ss: "2차 구조", hydro: "소수성", sites: "부위 · 변이", diff: "편차(겹쳐 보기)" };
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
  function asset(key) { return key === LIVE_KEY ? live && live.meta : (DATA.assets || {})[key] || null; }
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
  var ST = { tab: "learn", id: "", mode: "plddt", modePrev: "plddt", view: "", q: "", tool: "", seq: "", pae: null, marks: [], low: false,
             cmp: null };     // cmp = 겹쳐 보는 중이면 { ref, mov, fit }

  /* ───────── 작은 마크다운(글은 이미 저장소에서 검증된 꼴) ───────── */
  function inline(s) {
    return String(s).split("`").map(function (seg, i) {
      if (i % 2) {
        if (/^paper-\d{4}-\d{4}$/.test(seg)) {
          return '<a href="papers.html?id=' + encodeURIComponent(seg) + '"><code>' + esc(seg) + "</code></a>";
        }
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
      if ((m = /^::compare\s+(\S+)\s+(\S+)\s*$/.exec(ln.trim()))) {
        out += compareBox(m[1], m[2]);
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
    if (kind === "tri") return triHtml();
    if (kind === "diff") return diffHtml();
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
      '<div class="sb-angles"><canvas class="sb-rama" id="raCv" width="300" height="300" aria-label="Ramachandran 지도"></canvas>' +
      '<canvas id="raModel" class="sb-rama" aria-label="φ · ψ에 따른 다이펩타이드 뼈대 모형"></canvas></div>' +
      '<p class="sb-note">3D는 결합 길이와 각도를 고정한 교육용 뼈대입니다. 결합 세 개 이상 떨어진 원자가 3 Å보다 가까우면 점선으로 표시합니다.</p>' +
      '<p class="sb-note" id="raOut"></p>' +
      '<p class="sb-note">가로 φ · 세로 ψ. 왼쪽 끝과 오른쪽 끝은 같은 자리다(토러스) — 점을 끝으로 끌면 반대편에서 이어진다. ' +
      '짙은 곳은 흔한 각도 주변입니다. 왼쪽 지도는 분포의 근사이며 오른쪽은 곁사슬을 뺀 모형입니다.</p></div>';
  }
  // 각도 분포 어림: 두 중심(α · β)에서 멀어질수록 금지. 글리신은 왼손 영역까지 넓다.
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
    animatePeptide(V3D._core.dipeptide(phi, psi));
    var v2 = ramaOk(phi, psi, gly);
    var out = document.getElementById("raOut");
    if (out) {
      out.innerHTML = "φ " + phi + "° · ψ " + psi + "° — " + esc(ramaKind(phi, psi)) + " · " +
        (v2 > 0.5 ? '<span class="sb-chip ok">넉넉히 허용</span>' : v2 > 0.12 ? '<span class="sb-chip warn">빠듯한 자리</span>' : '<span class="sb-chip bad">드문 각도</span>') +
        (gly ? " · 글리신" : "");
    }
  }

  // 같은 직교 투영으로 평면 · 결합 · 원자와 기저 벡터를 그린다.
  function miniScene(cv, w, h, points, names, axes, contact) {
    var ctx = labCtx(cv, w, h), ink = cssVar("--ink"), accent = cssVar("--accent"), danger = cssVar("--bad");
    var pts = points.map(function (p) { return { x: w / 2 + p[0], y: h / 2 - p[1], z: p[2] }; });
    function segment(a, b, color, thick) {
      ctx.strokeStyle = color; ctx.lineWidth = thick; ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.font = "600 13px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (!axes) {
      [0, 2].forEach(function (i) {
        ctx.fillStyle = cssVar(i ? "--fig2" : "--accent"); ctx.globalAlpha = 0.22;
        ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i+1].x, pts[i+1].y); ctx.lineTo(pts[i+2].x, pts[i+2].y); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    for (var i = 1; i < pts.length; i++) segment(pts[i-1], pts[i], cssVar("--muted"), 4);
    if (axes) axes.forEach(function (vec, k) {
      var a = pts[0], b = { x: a.x + vec[0], y: a.y - vec[1] };
      var col = [accent, cssVar("--ok"), danger][k], theta = Math.atan2(-vec[1], vec[0]);
      segment(a, b, col, 2.5);
      [-0.45, 0.45].forEach(function (delta) {
        segment(b, { x: b.x - 9 * Math.cos(theta + delta), y: b.y - 9 * Math.sin(theta + delta) }, col, 2.5);
      });
      ctx.fillStyle = col; ctx.fillText(["e₁", "e₂", "e₃"][k], b.x, b.y - 12);
    });
    pts.map(function (p, i) { return i; }).sort(function (i, j) { return pts[j].z - pts[i].z; }).forEach(function (i) {
      var p = pts[i], r = (axes ? 8 : 14) * (1 - p.z / 600);
      var fill = ctx.createRadialGradient(p.x-r/3, p.y-r/3, 0, p.x, p.y, r);
      fill.addColorStop(0, cssVar("--sb-light")); fill.addColorStop(0.55, names[i] === "N" ? accent : cssVar("--fig2"));
      fill.addColorStop(1, cssVar("--sb-shade"));
      ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ink; ctx.fillText(names[i], p.x, p.y + r + 11);
    });
    if (contact && contact.distance < 3) {
      ctx.setLineDash([4, 3]); segment(pts[contact.a], pts[contact.b], danger, 3);
      ctx.fillStyle = danger; ctx.fillText("근접 주의 · " + contact.distance.toFixed(2) + " Å", w/2, 16);
    }
  }
  var peptideFrame = 0;
  function animatePeptide(model) {
    cancelAnimationFrame(peptideFrame);
    var cv = document.getElementById("raModel"), C = V3D._core, box = C.bbox(model.points);
    var motion = window.matchMedia("(prefers-reduced-motion: reduce)"), last = -Infinity;
    function paint(now) {
      if (!cv.isConnected) return;
      if (now - last >= 40 && !document.body.classList.contains("sb-open")) {
        var bounds = cv.getBoundingClientRect();
        if (!motion.matches && (bounds.bottom < 0 || bounds.top > innerHeight)) {
          peptideFrame = requestAnimationFrame(paint); return;
        }
        var q = C.qMul(C.qAxis([1, 0, 0], 0.45), C.qAxis([0, 1, 0], motion.matches ? 0.5 : now / 4200));
        var pts = model.points.map(function (p) {
          return C.qRot(q, p.map(function (v, k) { return (v - box.c[k]) * 100 / box.r; }));
        });
        miniScene(cv, 300, 300, pts, ["C", "N", "Cα", "C", "N"], null, model.closest);
        last = now;
      }
      if (!motion.matches) peptideFrame = requestAnimationFrame(paint);
    }
    paint(performance.now());
  }

  /* ───────── SE(3) 위젯 ───────── */
  function se3Html() {
    return '<div class="sb-lab" data-lab="se3"><h4>SE(3) — 돌리고 옮겨도 바뀌지 않는 것</h4>' +
      '<div class="sb-labrow"><label>회전 <input type="range" id="s3a" min="0" max="180" value="37" step="1"></label>' +
      '<label>이동 Å <input type="range" id="s3t" min="0" max="30" value="12" step="1"></label>' +
      '<label><input type="checkbox" id="s3m"> 거울(det = −1)</label></div>' +
      '<canvas id="s3model" class="sb-frame" aria-label="네 잔기와 1번의 로컬 기저"></canvas>' +
      '<p id="s3hand" class="sb-note"></p><div class="sb-mono" id="s3out"></div>' +
      '<p class="sb-note">네 잔기의 Cα 를 임의로 돌리고 옮긴다. <b>좌표</b>는 바뀌고, <b>거리 행렬</b>과 <b>틀에서 본 좌표</b>는 그대로다. ' +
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
    function frameOf(pts) {              // 잔기 1의 틀 — 세 점으로 직교축
      var o = pts[0], e1 = norm(sub(pts[1], o)), u = sub(pts[2], o);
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
    // 변환한 원래 틀(왼손 가능)과 매번 외적으로 다시 만든 오른손 틀을 구별한다.
    var camera = C.qAxis([5, 8, 3], 0.99);
    function toScreen(v) { return C.qRot(camera, v); }
    var axes = frameOf(P).R.map(function (v) {
      return scale(toScreen(C.qRot(q, [v[0], v[1], mir ? -v[2] : v[2]])), 78);
    });
    var projected = Q.map(function (p) {
      // 고정된 시야 안에서 상대적인 이동과 4개 점의 간격을 함께 읽도록 카메라가 일부 따라간다.
      return toScreen([(p[0] - t) * 11 + (t - 15) * 5, (p[1] - t * 0.4) * 11 + (t - 15) * 1.6,
                       (p[2] + t * 0.2) * 11 - (t - 15)]);
    });
    miniScene(document.getElementById("s3model"), 420, 300, projected, ["1", "2", "3", "4"], axes);
    document.getElementById("s3hand").textContent = (mir ? "왼손 틀 · det = −1" : "오른손 틀 · det = +1") +
      " · 화살표는 처음 틀을 통째로 변환한 결과입니다. 아래 좌표는 세 점에서 오른손 틀을 다시 만들어 계산합니다.";
    box.textContent =
      "원래 4번 Cα 좌표   : " + fmt(P[3]) + "\n" +
      "움직인 뒤 좌표     : " + fmt(Q[3]) + "   ← 바뀐다\n\n" +
      "원래 거리 행렬\n" + dm(P) + "\n\n움직인 뒤 거리 행렬\n" + dm(Q) + "   ← 같다" + (mir ? "(거울이어도 같다)" : "") + "\n\n" +
      "1번 틀에서 본 4번 : 원래 " + fmt(inFrame(P, 3)) + "\n                    뒤   " + fmt(inFrame(Q, 3)) +
      (mir ? "   ← 부호가 뒤집혔다(거울)" : "   ← 같다");
  }

  /* ───────── 위젯 공통 — 캔버스를 화면 배율에 맞춘다 ───────── */
  function labCtx(cv, w, h) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return ctx;
  }

  /* ───────── 간접 상관 · 삼각 부등식 위젯(2단계) ─────────
     ① 세 잔기 A · B · C 를 두 상태(±1) 변수로 놓고 직접 결합 J 를 준 뒤, 여덟 경우를 다 더해 「관측되는 상관」 ⟨s_X s_Y⟩ 를 정확히 셈한다.
        A–C 직접 결합이 0 이어도 상관은 tanh(J_AB)·tanh(J_BC) 만큼 남는다 — 공변이 통계가 접촉을 과하게 부르는 이유다.
     ② 세 점의 거리는 |d(i,k) − d(k,j)| ≤ d(i,j) ≤ d(i,k) + d(k,j) 를 벗어날 수 없다 — distogram 막대에서 그 밖의 칸을 지우고 다시 1 로 맞춘다. */
  function triHtml() {
    return '<div class="sb-lab" data-lab="tri"><h4>간접 상관과 삼각 부등식 — 세 잔기로 본다</h4>' +
      '<p class="sb-note"><b>① 간접 상관</b> — A · B · C 세 잔기의 「직접 결합」을 정하면, 서열 정렬에서 「관측되는 상관」이 얼마가 되는지 그 자리에서 셈한다.</p>' +
      '<div class="sb-labrow"><label>A–B 직접 결합 <input type="range" id="triAB" min="0" max="20" value="12" step="1"></label>' +
      '<label>B–C 직접 결합 <input type="range" id="triBC" min="0" max="20" value="12" step="1"></label>' +
      '<label>A–C 직접 결합 <input type="range" id="triAC" min="0" max="20" value="0" step="1"></label></div>' +
      '<canvas class="sb-labcv" id="triCv1" aria-label="세 잔기의 직접 결합과 관측 상관"></canvas>' +
      '<p class="sb-note" id="triOut1"></p>' +
      '<p class="sb-note"><b>② 삼각 부등식</b> — 두 거리 d(i, k) · d(k, j) 가 정해지면 d(i, j) 가 있을 수 있는 구간이 정해진다. 그 밖의 distogram 칸은 지운다.</p>' +
      '<div class="sb-labrow"><label>d(i, k) Å <input type="range" id="triIK" min="2" max="20" value="6" step="1"></label>' +
      '<label>d(k, j) Å <input type="range" id="triKJ" min="2" max="20" value="5" step="1"></label>' +
      '<label>d(i, j) 봉우리 Å <input type="range" id="triMu" min="3" max="21" value="15" step="1"></label></div>' +
      '<canvas class="sb-labcv" id="triCv2" aria-label="distogram 막대와 삼각 부등식이 허락하는 구간"></canvas>' +
      '<p class="sb-note" id="triOut2"></p>' +
      '<p class="sb-note">장난감 모형이다. ①은 두 상태 변수 셋의 정확한 합이고(실제 DCA 는 20 글자 · 수백 자리에서 같은 일을 근사로 한다), ' +
      "②는 제약이 무엇을 지우는지만 보여 준다 — AlphaFold 는 칸을 지우는 규칙을 쓰지 않고, 삼각 갱신 · 삼각 주의가 이 일관성을 배우도록 구조를 짰다.</p></div>";
  }
  function triCorr(jab, jbc, jac) {           // 여덟 상태를 다 더한 ⟨s_A s_B⟩ · ⟨s_B s_C⟩ · ⟨s_A s_C⟩
    var Z = 0, ab = 0, bc = 0, ac = 0;
    for (var m = 0; m < 8; m++) {
      var a = m & 1 ? 1 : -1, b = m & 2 ? 1 : -1, c = m & 4 ? 1 : -1;
      var wgt = Math.exp(jab * a * b + jbc * b * c + jac * a * c);
      Z += wgt; ab += wgt * a * b; bc += wgt * b * c; ac += wgt * a * c;
    }
    return { ab: ab / Z, bc: bc / Z, ac: ac / Z };
  }
  var TRI_BINS = 10, TRI_W = 2, TRI_MIN = 2;  // distogram 칸: 2–4 · 4–6 · … · 20–22 Å
  function triGram(mu, lo, hi) {              // { raw[], ok[], kept, post[] } — 봉우리 mu · 표준편차 3 Å 의 막대, 허락 구간 [lo, hi]
    var raw = [], ok = [], sum = 0, kept = 0, k;
    for (k = 0; k < TRI_BINS; k++) {
      var mid = TRI_MIN + (k + 0.5) * TRI_W, v = Math.exp(-(mid - mu) * (mid - mu) / 18);
      raw.push(v); sum += v;
    }
    for (k = 0; k < TRI_BINS; k++) {
      raw[k] /= sum;
      var a = TRI_MIN + k * TRI_W, b = a + TRI_W;
      ok.push(b > lo && a < hi ? 1 : 0);      // 칸이 허락 구간과 조금이라도 겹치면 남긴다
      if (ok[k]) kept += raw[k];
    }
    return { raw: raw, ok: ok, kept: kept, post: raw.map(function (v2, q) { return ok[q] && kept > 0 ? v2 / kept : 0; }) };
  }
  function drawTri() {
    var c1 = document.getElementById("triCv1"), c2 = document.getElementById("triCv2");
    if (!c1 || !c2) return;
    function val(id) { return +document.getElementById(id).value; }
    var ink = cssVar("--ink"), mut = cssVar("--muted"), acc = cssVar("--accent"), line = cssVar("--border"), bad = cssVar("--bad"), soft = cssVar("--accent-soft-2");
    // ① 간접 상관
    var jab = val("triAB") / 10, jbc = val("triBC") / 10, jac = val("triAC") / 10, co = triCorr(jab, jbc, jac);
    var W1 = c1.clientWidth || 320, H1 = 150, ctx = labCtx(c1, W1, H1);
    var P = { A: [46, 118], B: [100, 30], C: [154, 118] };
    function edge(p, q, j, corr, dash) {
      ctx.strokeStyle = j > 0 ? acc : mut;
      ctx.lineWidth = j > 0 ? 1 + 3.2 * j : 1;
      ctx.setLineDash(j > 0 ? [] : dash);
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = ink;
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(corr.toFixed(2), (p[0] + q[0]) / 2 + (p[1] === q[1] ? 0 : p[0] < q[0] ? -17 : 17), (p[1] + q[1]) / 2 + (p[1] === q[1] ? 15 : 0));
    }
    edge(P.A, P.B, jab, co.ab, [4, 4]); edge(P.C, P.B, jbc, co.bc, [4, 4]); edge(P.A, P.C, jac, co.ac, [4, 4]);
    ["A", "B", "C"].forEach(function (k) {
      ctx.fillStyle = cssVar("--card"); ctx.strokeStyle = ink; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(P[k][0], P[k][1], 12, 0, 6.2832); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink; ctx.font = "700 12px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(k, P[k][0], P[k][1] + 4);
    });
    var bx = 196, bwid = Math.max(60, W1 - bx - 12), rowsT = [["A–B", co.ab, jab], ["B–C", co.bc, jbc], ["A–C", co.ac, jac]];
    ctx.textAlign = "left";
    rowsT.forEach(function (r, i) {
      var y = 24 + i * 42;
      ctx.fillStyle = ink; ctx.font = "600 11px system-ui, sans-serif";
      ctx.fillText(r[0], bx, y - 5);
      ctx.fillStyle = line; ctx.fillRect(bx, y, bwid, 9); ctx.fillRect(bx, y + 12, bwid, 9);
      ctx.fillStyle = mut; ctx.fillRect(bx, y, bwid * Math.min(1, Math.abs(r[1])), 9);            // 관측 상관
      ctx.fillStyle = acc; ctx.fillRect(bx, y + 12, bwid * Math.min(1, Math.tanh(r[2])), 9);      // 직접 결합(tanh J — 그 결합만 있을 때의 상관)
    });
    var o1 = document.getElementById("triOut1");
    if (o1) {
      o1.innerHTML = "선 굵기 = 직접 결합(점선은 0) · 숫자 = 관측 상관 · 막대 위 회색 = 관측 상관, 아래 색 = 직접 결합만의 몫(tanh J).<br />" +
        "A–C: 관측 상관 <b>" + co.ac.toFixed(2) + "</b> · 직접 결합 " + jac.toFixed(1) + " — " +
        (jac === 0 ? (co.ac > 0.05 ? "직접 닿지 않는데 B 를 거쳐 상관이 생겼다(tanh " + jab.toFixed(1) + " × tanh " + jbc.toFixed(1) + " = " + (Math.tanh(jab) * Math.tanh(jbc)).toFixed(2) + "). " +
          '<span class="sb-chip warn">간접 상관</span> 상관만 보고 접촉이라 부르면 틀린다.' : "A–B 나 B–C 결합이 약해 간접 상관도 거의 없다.")
          : "직접 결합만의 몫은 " + Math.tanh(jac).toFixed(2) + " 인데 B 를 거친 길이 더해져 " + co.ac.toFixed(2) + " 로 보인다. 직접 결합을 되찾으려면 셋을 한꺼번에 풀어야 한다.");
    }
    // ② 삼각 부등식
    var dik = val("triIK"), dkj = val("triKJ"), mu = val("triMu"), lo = Math.abs(dik - dkj), hi = dik + dkj, g = triGram(mu, lo, hi);
    var W2 = c2.clientWidth || 320, H2 = 140, c = labCtx(c2, W2, H2), padL = 8, base = H2 - 18, bw2 = (W2 - padL * 2) / TRI_BINS;
    var peak = Math.max.apply(null, g.raw.concat(g.post)), k;
    function xAt(d) { return padL + (d - TRI_MIN) / (TRI_BINS * TRI_W) * (W2 - padL * 2); }
    var x0 = Math.max(padL, xAt(lo)), x1 = Math.min(W2 - padL, xAt(hi));
    if (x1 > x0) { c.globalAlpha = 0.55; c.fillStyle = soft; c.fillRect(x0, 6, x1 - x0, base - 6); c.globalAlpha = 1; }
    for (k = 0; k < TRI_BINS; k++) {
      var x = padL + k * bw2, hRaw = g.raw[k] / peak * (base - 12), hPost = g.post[k] / peak * (base - 12);
      c.fillStyle = g.ok[k] ? acc : line;
      c.fillRect(x + 2, base - hRaw, bw2 - 4, hRaw);
      if (!g.ok[k] && hRaw > 3) {             // 지워진 칸 — 빗금 하나
        c.strokeStyle = bad; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(x + 3, base - hRaw); c.lineTo(x + bw2 - 3, base); c.stroke();
      }
      if (g.ok[k]) { c.strokeStyle = ink; c.lineWidth = 1.2; c.strokeRect(x + 2, base - hPost, bw2 - 4, hPost); }
      c.fillStyle = mut; c.font = "10px system-ui, sans-serif"; c.textAlign = "center";
      c.fillText(String(TRI_MIN + k * TRI_W), x, H2 - 5);
    }
    c.fillText(String(TRI_MIN + TRI_BINS * TRI_W), W2 - padL, H2 - 5);
    var o2 = document.getElementById("triOut2");
    if (o2) {
      var top0 = g.raw.indexOf(Math.max.apply(null, g.raw)), top1 = g.post.indexOf(Math.max.apply(null, g.post));
      function binKo(q) { return (TRI_MIN + q * TRI_W) + "–" + (TRI_MIN + (q + 1) * TRI_W) + " Å"; }
      o2.innerHTML = "허락되는 d(i, j): <b>" + lo.toFixed(0) + "–" + hi.toFixed(0) + " Å</b>(옅은 띠) · 지워진 확률 " + Math.round((1 - g.kept) * 100) + " % · " +
        "채운 막대 = 원래 distogram, 테두리 = 남은 칸을 다시 1 로 맞춘 것. 봉우리 " + binKo(top0) + (top1 !== top0 ? " → " + binKo(top1) : " 그대로") + ". " +
        (1 - g.kept > 0.5 ? '<span class="sb-chip bad">봉우리가 불가능한 자리</span> 세 거리 가운데 적어도 하나가 틀렸다는 신호다.' :
          1 - g.kept > 0.05 ? '<span class="sb-chip warn">꼬리가 잘렸다</span>' : '<span class="sb-chip ok">세 거리가 서로 맞는다</span>');
    }
  }

  /* ───────── 확산 위젯(4단계) ─────────
     「배운 분포」 = 가닥 두 줄은 같고 꼬리 고리의 각도만 다른 2D 뼈대 7개. 분포가 점 7개라 잡음 제거기(사후 평균 E[x0 | x_t])를
     식으로 정확히 쓸 수 있다: w_k ∝ exp(−‖x_t − cos(πt/2)·m_k‖² / 2 sin²(πt/2)). 순수 잡음(t = 1)에서 결정론적 DDIM 걸음 50번으로
     t = 0 까지 걷어 낸다. 시드(처음 잡음)가 다르면 다른 고리 각도로 굳는다 — 생성 모델이 「하나의 답」이 아니라 앙상블을 내는 이유. */
  var DF = { seed: 1, done: [], timer: 0, modes: null, STEPS: 50, ANG: [-48, -32, -16, 0, 16, 32, 48] };
  function diffHtml() {
    return '<div class="sb-lab" data-lab="diff"><h4>확산 — 잡음에서 뼈대를 걷어 낸다</h4>' +
      '<div class="sb-labrow"><label>걷어 낸 만큼 <input type="range" id="dfT" min="0" max="100" value="0" step="2"></label>' +
      '<button type="button" class="sb-b" id="dfPlay">▶ 걷어 내기</button>' +
      '<button type="button" class="sb-b" id="dfSeed">🎲 다른 시드</button>' +
      '<button type="button" class="sb-b" id="dfClear">겹친 결과 지우기</button></div>' +
      '<canvas class="sb-labcv" id="dfCv" aria-label="잡음이 걷히며 2D 뼈대가 드러나는 과정"></canvas>' +
      '<p class="sb-note" id="dfOut"></p>' +
      '<p class="sb-note">왼쪽 끝 t = 1(순수 가우시안 잡음) → 오른쪽 끝 t = 0(뼈대). 굵은 선이 지금 표본, 옅은 선이 앞서 끝까지 걷어 낸 다른 시드의 결과다. ' +
      "아래 막대 7개는 「지금 표본이 일곱 고리 각도 가운데 어느 쪽으로 기울었나」(사후 확률)다 — 처음에는 고르다가 t 가 줄면서 하나로 쏠린다.</p>" +
      '<p class="sb-note">장난감 모형이다. 배운 분포가 2D 뼈대 7개뿐이라 잡음 제거기를 식으로 정확히 쓴다. RFdiffusion · AlphaFold 3 에서는 그 자리를 ' +
      "신경망이 채우고, 3D 틀(회전 + 위치)이나 원자 좌표 위에서 같은 일을 한다.</p></div>";
  }
  function dfRand(seed) {                      // mulberry32 — 시드가 같으면 늘 같은 잡음
    var a = (seed * 2654435761) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function dfModes() {
    if (DF.modes) return DF.modes;
    var core = [], k;
    for (k = 0; k < 8; k++) core.push([-3.5 + k, -1.1 + (k % 2 ? 0.32 : -0.32)]);       // 아래 가닥
    core.push([4.5, 0]);                                                                 // 꺾이는 자리
    for (k = 0; k < 8; k++) core.push([3.5 - k, 1.1 + (k % 2 ? -0.32 : 0.32)]);         // 위 가닥
    var hinge = core[core.length - 1], raw = DF.ANG.map(function (deg) {
      var pts = core.map(function (p) { return p.slice(); });
      for (k = 1; k <= 6; k++) {                                                         // 꼬리 고리 — 경첩에서 각도만큼 돈다(끝으로 갈수록 조금 더 휜다)
        var th = (90 + deg * (0.75 + 0.05 * k)) * Math.PI / 180;
        pts.push([hinge[0] + Math.cos(th) * k * 0.9, hinge[1] + Math.sin(th) * k * 0.9]);
      }
      return pts;
    });
    var n = raw[0].length, cx = 0, cy = 0, ss = 0;
    raw.forEach(function (pts) { pts.forEach(function (p) { cx += p[0]; cy += p[1]; }); });
    cx /= n * raw.length; cy /= n * raw.length;
    raw.forEach(function (pts) { pts.forEach(function (p) { ss += (p[0] - cx) * (p[0] - cx) + (p[1] - cy) * (p[1] - cy); }); });
    var sc = 1 / Math.sqrt(ss / (2 * n * raw.length));                                   // 좌표 하나의 제곱평균이 1 이 되게
    DF.modes = raw.map(function (pts) {
      var flat = [];
      pts.forEach(function (p) { flat.push((p[0] - cx) * sc, (p[1] - cy) * sc); });
      return flat;
    });
    return DF.modes;
  }
  function dfPost(x, t) {                      // 사후 확률 w 와 사후 평균 x0 = Σ w_k m_k
    var M = dfModes(), c = Math.cos(Math.PI * t / 2), s2 = Math.max(1e-6, Math.pow(Math.sin(Math.PI * t / 2), 2));
    var lw = M.map(function (m) {
      var d2 = 0;
      for (var i = 0; i < m.length; i++) { var d = x[i] - c * m[i]; d2 += d * d; }
      return -d2 / (2 * s2);
    });
    var mx = Math.max.apply(null, lw), w = lw.map(function (v) { return Math.exp(v - mx); }), sum = w.reduce(function (a, b) { return a + b; }, 0);
    w = w.map(function (v) { return v / sum; });
    var x0 = x.map(function () { return 0; });
    M.forEach(function (m, k) { for (var i = 0; i < m.length; i++) x0[i] += w[k] * m[i]; });
    return { w: w, x0: x0 };
  }
  function dfSample(seed, upto) {              // 걸음 upto(0 … STEPS)까지 걷어 낸 표본 { x, w, t }
    var dim = dfModes()[0].length, rnd = dfRand(seed), x = [], i;
    for (i = 0; i < dim; i++) {                // Box-Muller
      var u = Math.max(1e-12, rnd()), v = rnd();
      x.push(Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307179586 * v));
    }
    var t = 1;
    for (var s = 0; s < upto; s++) {
      var tn = 1 - (s + 1) / DF.STEPS, r = dfPost(x, t);
      var c = Math.cos(Math.PI * t / 2), sn = Math.sin(Math.PI * t / 2), cn = Math.cos(Math.PI * tn / 2), snn = Math.sin(Math.PI * tn / 2);
      for (i = 0; i < dim; i++) { var e = (x[i] - c * r.x0[i]) / sn; x[i] = cn * r.x0[i] + snn * e; }
      t = tn;
    }
    return { x: x, w: dfPost(x, Math.max(t, 0.02)).w, t: t };
  }
  function drawDiff() {
    var cv = document.getElementById("dfCv"), sl = document.getElementById("dfT");
    if (!cv || !sl) return;
    var upto = Math.round(+sl.value / 100 * DF.STEPS), smp = dfSample(DF.seed, upto);
    var W = cv.clientWidth || 320, H = 230, ctx = labCtx(cv, W, H), sc = Math.min(W / 7.4, 36), ox = W / 2, oy = (H - 34) / 2 + 4;
    var ink = cssVar("--ink"), mut = cssVar("--muted"), acc = cssVar("--accent"), line = cssVar("--border");
    function path(x, color, width, alpha, dots) {
      ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = "round";
      ctx.beginPath();
      for (var i = 0; i < x.length; i += 2) {
        var px = ox + x[i] * sc, py = oy - x[i + 1] * sc;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
      if (dots) {
        ctx.fillStyle = color;
        for (var j = 0; j < x.length; j += 2) { ctx.beginPath(); ctx.arc(ox + x[j] * sc, oy - x[j + 1] * sc, 2.4, 0, 6.2832); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    }
    DF.done.forEach(function (d) { if (d.seed !== DF.seed || upto < DF.STEPS) path(d.x, mut, 1.2, 0.55, false); });
    path(smp.x, acc, 2, 1, true);
    var bw = 16, bx = W - 8 - DF.ANG.length * bw, by = H - 6, best = smp.w.indexOf(Math.max.apply(null, smp.w));
    smp.w.forEach(function (w, k) {
      ctx.fillStyle = line; ctx.fillRect(bx + k * bw + 2, by - 26, bw - 4, 26);
      ctx.fillStyle = k === best ? acc : mut; ctx.fillRect(bx + k * bw + 2, by - 26 * w, bw - 4, 26 * w);
    });
    ctx.fillStyle = mut; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "left";
    ctx.fillText("고리 각도 " + DF.ANG[0] + "° … +" + DF.ANG[DF.ANG.length - 1] + "°", bx - 96, by - 2);
    if (upto >= DF.STEPS && !DF.done.some(function (d) { return d.seed === DF.seed; })) {
      DF.done.push({ seed: DF.seed, x: smp.x.slice(), mode: best });
      if (DF.done.length > 8) DF.done.shift();
    }
    var out = document.getElementById("dfOut");
    if (out) {
      var kinds = {};
      DF.done.forEach(function (d) { kinds[d.mode] = 1; });
      out.innerHTML = "시드 " + DF.seed + " · t = <b>" + smp.t.toFixed(2) + "</b> · 잡음 크기 sin(πt/2) = " + Math.sin(Math.PI * smp.t / 2).toFixed(2) +
        " · 가장 유력한 고리 각도 " + (DF.ANG[best] > 0 ? "+" : "") + DF.ANG[best] + "°(확률 " + smp.w[best].toFixed(2) + ")" +
        (upto >= DF.STEPS ? " — 굳었다." : "") +
        (DF.done.length > 1 ? "<br />끝까지 걷어 낸 시드 " + DF.done.length + "개 → 서로 다른 고리 각도 " + Object.keys(kinds).length + "가지. 가닥 두 줄은 늘 같고 고리만 갈린다." : "");
    }
  }
  function dfStop() { if (DF.timer) { clearInterval(DF.timer); DF.timer = 0; } var b = document.getElementById("dfPlay"); if (b) b.textContent = "▶ 걷어 내기"; }
  function dfPlay() {
    var sl = document.getElementById("dfT");
    if (!sl) return;
    if (DF.timer) { dfStop(); return; }
    if (+sl.value >= 100) sl.value = 0;
    var b = document.getElementById("dfPlay");
    if (b) b.textContent = "■ 멈춤";
    DF.timer = setInterval(function () {
      var s2 = document.getElementById("dfT");
      if (!s2) { dfStop(); return; }          // 다른 글로 넘어갔다
      s2.value = Math.min(100, +s2.value + 2);
      drawDiff();
      if (+s2.value >= 100) dfStop();
    }, 70);
  }

  /* ───────── 3D 칸 ───────── */
  var view = null, cache = {}, activeData = null, night = false;
  var measuring = false, firstPoint = null;
  var contact = null, mapRow = -1, mapCol = -1;
  function studio(on) {
    var side = document.getElementById("sbSide"), btn = document.getElementById("sbStudio");
    side.classList.toggle("sb-large", on);
    root.querySelector(on ? ".sb-tools" : ".sb-bar").appendChild(document.getElementById("sbColors"));
    root.querySelector(".sb-bar").inert = on;
    side.previousElementSibling.inert = on;
    side.setAttribute("role", on ? "dialog" : "complementary");
    if (on) side.setAttribute("aria-modal", "true"); else side.removeAttribute("aria-modal");
    document.body.classList.toggle("sb-open", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? "✕ 닫기" : "⛶ 스튜디오";
    side.scrollTop = 0;
    btn.focus({ preventScroll: true });
    if (view) {
      view.resize();
      redrawTrack();
    }
  }
  document.addEventListener("keydown", function (e) {
    if (!document.body.classList.contains("sb-open")) return;
    if (e.key === "Escape") { e.stopPropagation(); studio(false); }
    if (e.key === "Tab") {
      var items = Array.from(document.getElementById("sbSide").querySelectorAll("button, select, input, [tabindex]"))
        .filter(function (el) { return !el.disabled && el.getClientRects().length; });
      var start = items[0], end = items[items.length - 1];
      if (e.target === (e.shiftKey ? start : end)) {
        e.preventDefault(); (e.shiftKey ? end : start).focus();
      }
    }
  }, true);
  var channels = DATA.targets.filter(function (t) { return t.domains && t.domains.length; });
  var twinData = window.MEDKOS_TWIN_CASES || { cases:[] };
  function phase0Html(t) {
    var benchmark = twinData.cases.find(function (c) {
      return c.case_id === "bench-" + t.key && c.maturity_stage === "l1_variant_only";
    });
    if (!benchmark) return "";
    var report = twinData.phase0;
    var rows = (report ? report.rows : []).filter(function (r) { return r.gene === t.gene; });
    function value(n) { return Number.isFinite(n) ? String(n) : "측정 대기"; }
    var mechanisms = t.gene === "SCN5A" ? {gof:"GoF · LQT3", lof:"LoF · Brugada"} :
      {gof:"GoF", lof:"LoF", unknown:"기전 미확정"};
    return '<h3>Phase 0 · 공개 벤치마크</h3><small>실측 집계 ' +
      (rows.length ? esc(report.run_date) : "측정 대기") + '</small><div class="twin-grid">' +
      Object.keys(mechanisms).map(function (key) {
        var r = rows.find(function (row) { return row.mechanism === key; }) || {};
        return '<div><b>' + mechanisms[key] + '</b><span>AUROC ' + value(r.auroc) +
          ' · PR-AUC ' + value(r.pr_auc) + '</span><span>ClinGen 보정 기준</span><small>PP3 하한 ' +
          value(r.pp3_min) + ' · BP4 상한 ' + value(r.bp4_max) + '</small><span>대립유전자 빈도</span>' +
          '<small>gnomAD v4.1 ' + value(r.gnomad_af) + ' · KOVA 2 ' + value(r.kova2_af) +
          '</small><span>VUS 재분류 후보 ' + value(r.vus_candidates) + '</span><small>Brier ' +
          value(r.brier_score) + ' · ECE ' + value(r.ece) + '</small></div>';
      }).join("") + '</div><small>훈련 라벨 중복과 위치 누수를 점검하고 시간·잔기·도메인별로 분리합니다. ' +
      'ClinVar 심사 등급별 민감도와 유럽계 라벨 편향을 확인하세요. PP3/BP4는 보조 근거이며 후보는 전문가 검토가 필요합니다.</small>';
  }

  function showChannel(t) {
    var summary = document.getElementById("variantSummary");
    var cached = asset(t.key);
    summary.innerHTML = '<p><b>' + esc(t.gene + " · " + t.uniprot) + '</b>　' +
      esc(t.domains.join(" / ")) + '</p><p>' +
      (cached ? '서열 대조 후 일치하는 변이만 핀으로 표시합니다.' :
        '구조 캐시 없음 · 서열과 도메인 대조 대기. 온라인에서 공개 모델을 불러올 수 있습니다.') +
      '</p><button type="button" class="sb-b" id="channelView">' +
      (cached ? '3D 구조 열기' : '라이브 Fetch · AlphaFold DB') + '</button>' + phase0Html(t);
    if (t.gene==="SCN5A" && window.MEDKOS_FEATURES?.ENABLE_IMAGING_TWIN_BRIDGE && window.MEDKOS_TIMELINE) {
      const c = twinData.cases.find(c=>c.case_id==="twin-vt");
      if (c) {
        const time = new URLSearchParams(location.search).get("time");
        const events = window.MEDKOS_TIMELINE.timeline(c).events;
        const target = events.find(e=>e.label===time) || events[0];
        const box = document.createElement("div");
        box.className = "twin-actions";
        box.textContent = "TWIN-VT 합성 예제 · "+target.label+" "+target.ecg.rhythm+" · 잔기 미지정";
        window.MEDKOS_TIMELINE.twinLinks(c,target.label,"structbio").forEach(l=>{
          const a = document.createElement("a"); a.textContent=l.label; a.href=l.href; box.appendChild(a);
        });
        summary.appendChild(box);
      }
    }
    summary.querySelector("#channelView").onclick = function () {
      ST.id = ""; ST.tab = "bench"; ST.view = ""; endCompare(); render();
      if (cached) openView(t.key);
      else {
        document.getElementById("sbAcc").value = t.uniprot;
        document.getElementById("sbLookup").requestSubmit();
      }
      document.getElementById(cached ? "sbSide" : "sbLookup").scrollIntoView({block:"center"});
    };
    document.querySelectorAll("#variantChannels button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.value === t.gene));
    });
  }
  function mountChannels() {
    var box = document.getElementById("variantChannels");
    if (!box || !channels.length) return;
    var gene = new URLSearchParams(location.search).get("gene");
    channels.forEach(function (t) {
      var b = document.createElement("button");
      b.className = "sb-b"; b.type = "button"; b.value = b.textContent = t.gene;
      b.onclick = function () { showChannel(t); };
      box.appendChild(b);
    });
    if (gene) document.getElementById("variantLab").open = true;
    showChannel(channels.find(function (t) { return t.gene === gene; }) || channels[0]);
  }

  function setStructure(v, data) {
    var t = channels.find(function (c) { return c.uniprot === data.uniprot; });
    if (t) {
      var variants = twinData.cases.filter(function (c) { return c.privacy_tier === "public_benchmark"; })
        .flatMap(function (c) { return c.genomic_prior.variants; });
      var pins = V3D._core.variantPins(data, t.gene, variants);
      data = Object.assign({}, data, { sites:pins.concat(data.sites || []) });
    }
    activeData = data;
    v.setData(data);
    setLoadStatus("");
    measuring = false; firstPoint = null;
    var hasLigand = (data.ligands || []).some(function (l) { return l.atoms.length; });
    document.getElementById("sbMeasure").setAttribute("aria-pressed", "false");
    var button = document.getElementById("sbPocket");
    button.hidden = !hasLigand; button.setAttribute("aria-pressed", "false");
    document.getElementById("sbPocketList").hidden = true;
    document.getElementById("sbReadout").hidden = true;
    document.getElementById("sbHud").textContent = "";
    showRes(null);
    initContact(data, ST.cmp && ST.cmp.fit);
  }
  function measureStart(on) {
    firstPoint = null; measuring = on;
    clearContact();
    view.setMeasure(null, null);
    document.getElementById("sbMeasure").setAttribute("aria-pressed", String(on));
    var box = document.getElementById("sbReadout");
    box.hidden = !on;
    box.textContent = "첫 번째 잔기를 선택하세요 (Cα 기준).";
  }
  function finishMeasure(other) {
    var r = view.setMeasure(firstPoint.i, other ? other.i : "ligand");
    if (!r) return;
    var box = document.getElementById("sbReadout");
    box.textContent = firstPoint.aa + firstPoint.res + " ↔ " + (other ? other.aa + other.res : r.comp + " 최근접 원자") +
      " · " + r.distance.toFixed(2) + " Å (Cα 기준)";
    if (other) highlightContact(firstPoint, other);
    firstPoint = null;
  }
  function pickResidue(r) {
    showRes(r);
    if (!r) return;
    if (!measuring) measureStart(false);
    highlightContact(r, r);
    hud(r);
    if (!measuring) { view.focusIndex(r.i); return; }
    if (firstPoint) { finishMeasure(r); return; }
    firstPoint = r;
    view.setMeasure(null, null);
    var box = document.getElementById("sbReadout");
    box.textContent = r.aa + r.res + " → 다른 잔기를 선택하세요. ";
    if (r.ligands.length) box.insertAdjacentHTML("beforeend", '<button class="sb-b" id="sbNearest">가장 가까운 리간드 원자</button>');
  }
  function togglePocket(btn) {
    var on = btn.getAttribute("aria-pressed") !== "true";
    var rows = view.setPocket(on), box = document.getElementById("sbPocketList");
    btn.setAttribute("aria-pressed", String(on));
    box.hidden = !on;
    box.innerHTML = '<p class="sb-note">리간드 원자에서 Cα까지 6.5 Å 이내 · ' + rows.length + '개</p>' +
      rows.map(function (r) { return '<button class="sb-b" data-res-index="' + r.i + '">' + esc(r.aa + r.res) + '</button>'; }).join(" ");
  }
  function ensureView() {
    if (view || !V3D) return view;
    var cv = document.getElementById("sbCanvas");
    if (!cv) return null;
    view = V3D.create(cv, { onSelect: pickResidue, onHover: function (r) { if (!r) return; hud(r); },
                             onLow: function (l) { ST.low = l.hide; paintSide(""); } });
    return view;
  }
  function fetchAsset(key) {
    if (key === LIVE_KEY && live) return Promise.resolve(live.data);
    if (cache[key]) return Promise.resolve(cache[key]);
    return fetch("assets/structbio/" + encodeURIComponent(key) + ".json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { cache[key] = j; return j; });
  }
  function openView(key) {
    var meta = asset(key);
    if (!meta) return;
    cancelLive();
    endCompare();
    ST.view = key;
    ST.marks = [];
    var side = document.getElementById("sbSide");
    if (side) side.setAttribute("data-key", key);
    paintSide("받는 중…");
    fetchAsset(key).then(function (b) {
      if (ST.view !== key || ST.cmp || !side.isConnected) return;
      var v = ensureView();
      if (!v) { setLoadStatus("이 환경에서 구조를 표시할 수 없습니다."); return; }
      setStructure(v, b);
      if (ST.mode === "plddt" && !b.plddt) ST.mode = "ss";
      v.setMode(ST.mode);
      if (ST.low) v.setLow(true);
      ST.pae = b.paeGrid || null;
      paintSide("");
      drawPae();
      drawTrack(b);
    }, function () { if (ST.view === key && !ST.cmp && side.isConnected) paintSide("이 구조를 불러올 수 없습니다. 연결 상태를 확인하거나 이전에 열어 둔 구조를 선택하세요."); });
  }
  function hud(r) {
    var el = document.getElementById("sbHud");
    if (!el || !r) return;
    el.innerHTML = "<span><b>" + esc(r.aa + r.res) + "</b></span>" +
      (r.plddt != null ? "<span>pLDDT " + r.plddt + "</span>" : "") +
      "<span>" + (r.ss === "H" ? "α-나선" : r.ss === "E" ? "β-가닥" : "고리") + "</span>" +
      (r.hydro != null ? "<span>KD " + r.hydro.toFixed(1) + "</span>" : "") +
      (r.dev != null ? "<span>Δd " + r.dev.toFixed(1) + " Å</span>" : "") +
      (r.site ? "<span>" + esc(r.site.label) + "</span>" : "") +
      r.ligands.slice(0, 2).map(function (l) { return "<span>" + esc(l.name) + " " + l.dist + " Å</span>"; }).join("");
  }
  function showRes(r) {
    var box = document.getElementById("sbRes");
    if (!box) return;
    var inspect = document.getElementById("sbInspect");
    inspect.hidden = !r;
    if (r) inspect.textContent = r.aa + r.res + " · 잔기 정보 ↓";
    if (!r) { box.innerHTML = '<p class="sb-note">잔기를 누르면 여기에 나온다.</p>'; return; }
    var rows = [["잔기", esc(r.aa + r.res)], ["2차 구조", r.ss === "H" ? "α-나선" : r.ss === "E" ? "β-가닥" : "고리 · 그 밖"]];
    if (activeData && activeData.bfac && activeData.bfac[r.i] != null) rows.push(["B-factor", num(activeData.bfac[r.i]) + " Å²"]);
    if (r.plddt != null) {
      var band = V3D._core.plddtBand(r.plddt), ko = ["매우 높음(>90)", "높음(70~90)", "낮음(50~70)", "매우 낮음(<50)"][band];
      rows.push(["pLDDT", r.plddt + " — " + ko + (band >= 2 ? " · 모양으로 읽지 않는다" : "")]);
    }
    if (r.hydro != null) rows.push(["소수성(KD)", r.hydro.toFixed(1) + (r.hydro > 0 ? " · 소수성" : " · 친수성")]);
    if (r.site) rows.push(["부위", esc(r.site.label) + " (" + (KIND_KO[r.site.kind] || r.site.kind) + ")"]);
    if (ST.cmp && ST.cmp.fit) {
      rows.push(["기준과의 Cα 편차", r.dev != null ? r.dev.toFixed(2) + " Å — " + BAND_KO[V3D._core.diffBand(r.dev)] + " 구간"
                                                   : "짝이 없다(기준 구조에 이 번호의 잔기가 없다)"]);
    }
    r.ligands.forEach(function (l) { rows.push([esc(l.name) + " 까지", l.dist + " Å (Cα 기준 최소)"]); });
    box.innerHTML = '<dl class="sb-kv">' + rows.map(function (kv) { return "<dt>" + kv[0] + "</dt><dd>" + kv[1] + "</dd>"; }).join("") + "</dl>" +
      (r.ligands.length ? '<p class="sb-note">거리는 Cα 기준이다 — 곁사슬 원자와의 접촉은 이 값으로 말하지 않는다.</p>' : "") +
      mutationControl(r);
  }
  function mutationControl(r) {
    var codes = Object.keys(V3D._core.KD).sort();
    if (!codes.includes(r.aa)) return '<p class="sb-note">표준 아미노산에서만 치환을 비교합니다.</p>';
    var prefix = r.aa + r.res, variants = new Set();
    DATA.cases.forEach(function (c) {
      if (c.targetKey === targetOf(asset(ST.view))) c.mutations.forEach(function (v) { variants.add(v); });
    });
    if (r.site) ((r.site.label || "").match(/[A-Z]\d+[A-Z]\b/g) || []).forEach(function (v) { variants.add(v); });
    var chips = Array.from(variants).filter(function (v) {
      return v.slice(0, -1) === prefix && codes.includes(v.slice(-1));
    }).map(function (v) {
      return '<button class="sb-b" type="button" data-mutate="' + v.slice(-1) + '">' + esc(v) + '</button>';
    });
    return '<div class="sb-mutation"><h3>🧬 가상 치환 비교</h3><div class="sb-labrow">' +
      '<label>' + esc(prefix) + ' → <select class="sb-sel" id="sbMut" aria-label="치환할 아미노산" data-index="' + r.i + '">' +
      '<option value="" disabled selected>아미노산 선택</option>' + codes.map(function (aa) {
        return '<option value="' + aa + '">' + aa + (aa === r.aa ? " (현재)" : "") + '</option>';
      }).join("") + '</select></label>' + chips.join("") + '</div><div id="sbProfile" role="status"></div>' +
      '<p class="sb-note">순수 측쇄 물리화학 변화량(실제 ΔΔG·결합력·병원성은 실험 또는 전문 예측기 확인 필요)</p></div>';
  }
  function signed(v, digits) { return (v > 0 ? "+" : "") + num(v, digits); }
  function updateMutation(select) {
    var C = V3D._core, idx = +select.dataset.index, r = view.info(idx), ca = activeData.ca;
    var near = C.neighbors8A(ca, activeData.res, idx).filter(function (n) { return n.longRange; });
    var ligand = C.nearestLigand(ca[idx], activeData.ligands);
    var p = C.mutationProfile(r.aa, select.value, near.length, ligand && ligand.distance);
    if (!p) return;
    var metrics = [["Δ부피", signed(p.deltaVolume, 1) + " Å³"], ["Δ소수성", signed(p.deltaHydro, 1)],
      ["Δ전하", signed(p.deltaCharge, 0)], ["수소결합 변화", p.hbondChange], ["8 Å 장거리 이웃", p.neighborCount + "개"],
      ["리간드 최소 거리", ligand ? ligand.comp + " · " + num(p.ligandDist) + " Å" : "—"]];
    document.getElementById("sbProfile").innerHTML = '<dl class="sb-metrics">' + metrics.map(function (row) {
      return '<div><dt>' + esc(row[0]) + '</dt><dd>' + esc(row[1]) + '</dd></div>';
    }).join("") + '</dl>' + (p.structuralNotes.length ? '<p>' + p.structuralNotes.map(esc).join(" · ") + '</p>' : "") +
      '<p class="sb-note">Zamyatnin 부피 · Kyte–Doolittle 지수 · pH 7.4 대표 전하. 수소결합은 공여·수용 가능성입니다. ' +
      '이웃(서열 간격 ≥ 4)과 리간드 거리는 치환 전 구조의 Cα 기준입니다.</p>';
  }
  // 파일 교체 중이거나 오프라인에서 누락된 경우 직전 구조의 측정값을 새 이름으로 보여 주지 않는다.
  function setLoadStatus(msg) {
    var side = document.getElementById("sbSide"), load = document.getElementById("sbLoad");
    load.hidden = !msg;
    load.textContent = msg;
    side.classList.toggle("sb-wait", !!msg);
    side.querySelectorAll(".sb-details, #sbCanvas, .sb-zoom").forEach(function (e) { e.inert = !!msg; });
    ["sbMode","sbReset","sbMeasure","sbPocket","sbInspect"].forEach(function (id) {
      document.getElementById(id).disabled = !!msg;
    });
  }
  function paintSide(msg) {
    var a = asset(ST.view), box = document.getElementById("sbMeta");
    if (!box) return;
    var model = document.getElementById("sbModel");
    if (model && a) {
      if (ST.view === LIVE_KEY && !Array.from(model.options).some(function (o) { return o.value === LIVE_KEY; }))
        model.add(new Option("직접 조회한 구조", LIVE_KEY));
      model.value = ST.view;
    }
    if (msg) { setLoadStatus(msg); return; }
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
      (ST.view === LIVE_KEY ? snippetControl() : "") +
      (activeData && activeData.sites || []).map(function (s) {
        return '<button class="sb-b" data-focus="' + s.res + '">' + esc(s.label || s.aa + s.res) + '</button>';
      }).join(" ") + pairHtml();
    var leg = document.getElementById("sbLegend");
    if (leg) leg.innerHTML = legendHtml() + lowBtn();
    var selM = document.getElementById("sbMode");
    if (selM) selM.innerHTML = modeOptions();
    paintCmp();
  }
  function modeOptions() {                    // 「편차」 색은 겹쳐 보는 동안에만 고를 수 있다
    return Object.keys(MODE_KO).filter(function (m) { return (m !== "diff" || ST.cmp) && (m !== "plddt" || !activeData || activeData.plddt); }).map(function (m) {
      return '<option value="' + m + '"' + (ST.mode === m ? " selected" : "") + ">" + MODE_KO[m] + "</option>";
    }).join("");
  }
  // pLDDT 50 미만 구간을 숨기는 단추 — 그런 잔기가 있는 구조(예측 모델)에서만 나온다. 숨기면 남은 중심부가 화면을 채운다.
  function lowBtn() {
    var l = view && view.low ? view.low() : null;
    if (!l || !l.n) return "";
    return '<button type="button" class="sb-b sb-low' + (l.hide ? " on" : "") + '" id="sbLow" aria-pressed="' + (l.hide ? "true" : "false") +
      '" title="pLDDT 50 미만은 모양으로 읽지 않는 구간이다">' + (l.hide ? "풀린 구간 " + l.n + " 잔기 숨김" : "풀린 구간 숨기기") + "</button>";
  }
  function legendHtml() {
    var gh = ST.cmp ? '<b><i class="sb-sw gh"></i>기준 구조</b><b><i class="sb-sw ring"></i>기준의 리간드</b>' : "";
    if (ST.mode === "diff") return '<b><i class="sb-sw d0"></i>&lt; 1 Å</b><b><i class="sb-sw d1"></i>1–2.5</b><b><i class="sb-sw d2"></i>2.5–5</b><b><i class="sb-sw d3"></i>&gt; 5 Å</b><span>Cα 편차</span>' + gh + '<b><i class="sb-sw lig"></i>리간드</b>';
    if (gh) return legendCore() + gh;
    return legendCore();
  }
  function legendCore() {
    if (ST.mode === "ss") return '<b><i class="sb-sw h"></i>α-나선</b><b><i class="sb-sw e"></i>β-가닥</b><b><i class="sb-sw c"></i>고리</b><b><i class="sb-sw lig"></i>리간드</b>';
    if (ST.mode === "hydro") return '<b><i class="sb-sw lo"></i>친수성 −4.5</b><b><i class="sb-sw hi"></i>소수성 +4.5</b><span>Kyte-Doolittle</span>';
    if (ST.mode === "sites") return '<b><i class="sb-sw mut"></i>변이</b><b><i class="sb-sw site"></i>활성 · 주머니</b><b><i class="sb-sw lig"></i>리간드</b>';
    return '<b><i class="sb-sw pl0"></i>&gt;90</b><b><i class="sb-sw pl1"></i>70~90</b><b><i class="sb-sw pl2"></i>50~70</b><b><i class="sb-sw pl3"></i>&lt;50</b><span>pLDDT</span>';
  }
  function initContact(data, fit) {
    var C = V3D._core, n = fit ? fit.n : data.ca.length;
    var wrap = document.getElementById("sbContactWrap");
    wrap.hidden = n < 2;
    contact = null; mapRow = mapCol = -1;
    if (wrap.hidden) return;
    // 대각선 칸도 서로 다른 두 잔기를 잴 수 있도록 구간당 최소 두 개를 둔다.
    var size = Math.min(40, Math.floor(n / 2));
    contact = fit ? C.diffContactMatrix(data.ghost.ca, data.ca, fit, size) : C.contactMatrix(data.ca, 8, size);
    document.getElementById("sbContactTitle").textContent = fit ? "Δ거리 지도" : "접촉 지도 (8 Å)";
    document.getElementById("sbContactLegend").innerHTML = fit ?
      '공통 잔기 ' + n + '개 · 비교 − 기준. 구간별 절댓값이 가장 큰 Δ거리입니다. ' +
      '<b class="sb-closer">가까워짐 (−)</b> · <b class="sb-farther">벌어짐 (+)</b> · ±5 Å에서 색이 포화됩니다.' :
      'Cα 간 8 Å 이내 ' + contact.contactCount.toLocaleString("ko-KR") +
      '쌍 · 짙을수록 구간 내 접촉 비율이 높습니다. 대표 쌍은 두 구간에서 가장 가까운 잔기입니다.';
    var bins = contact.bins, last = bins[size - 1];
    document.getElementById("sbContactAxis").innerHTML = '<span>' + esc(view.info(bins[0][0]).res) + '</span><span>두 축 모두 잔기 순서 · ' +
      size + ' × ' + size + '</span><span>' + esc(view.info(last[last.length - 1]).res) + '</span>';
    document.getElementById("sbContactOut").textContent = "";
    drawContact();
  }
  function drawContact() {
    if (!contact) return;
    var cv = document.getElementById("sbContact"), ctx = cv.getContext("2d"), s = contact.size, step = Math.ceil(640 / s);
    cv.width = cv.height = s * step;
    ctx.fillStyle = cssVar("--surface-3");
    ctx.fillRect(0, 0, cv.width, cv.height);
    var blue = cssVar("--sb-diff-0"), red = cssVar("--sb-diff-3");
    contact.cells.forEach(function (cell, k) {
      if (!cell || !cell.value) return;
      ctx.fillStyle = contact.diff && cell.value > 0 ? red : blue;
      ctx.globalAlpha = contact.diff ? Math.min(1, Math.abs(cell.value) / 5) : Math.pow(cell.value, 0.35);
      ctx.fillRect(k % s * step, Math.floor(k / s) * step, step, step);
    });
    ctx.globalAlpha = 1;
    if (mapRow < 0 || mapCol < 0) return;
    ctx.strokeStyle = cssVar("--ink"); ctx.lineWidth = 2;
    ctx.strokeRect(1, mapRow * step + 1, cv.width - 2, step - 2);
    ctx.strokeRect(mapCol * step + 1, 1, step - 2, cv.height - 2);
    ctx.strokeStyle = cssVar("--warn"); ctx.lineWidth = 5;
    ctx.strokeRect(mapCol * step + 2, mapRow * step + 2, step - 4, step - 4);
  }
  function clearContact() {
    ST.marks = []; view.setMarks(ST.marks);
    if (mapRow < 0 && mapCol < 0) return;
    mapRow = mapCol = -1;
    document.getElementById("sbContactOut").textContent = "";
    drawContact();
  }
  function highlightContact(a, b) {
    if (!contact) return;
    mapRow = contact.binOf[a.i]; mapCol = contact.binOf[b.i];
    document.getElementById("sbContactOut").textContent = mapRow < 0 || mapCol < 0 ? "공통 잔기 구간 밖입니다." :
      a.aa + a.res + (a.i === b.i ? " · 행과 열에 선택한 잔기를 표시했습니다." : " ↔ " + b.aa + b.res);
    drawContact();
  }
  function selectContact(row, col) {
    if (!contact || !view) return;
    var cell = contact.cells[row * contact.size + col];
    if (!cell) return;
    measureStart(false);
    mapRow = row; mapCol = col;
    var i = cell.i, j = cell.j, nums = V3D._core.resNums(activeData);
    // 숨겨 둔 저신뢰 구간에 속하더라도 양 끝점을 화면에 복원한다.
    view.selectIndex(j); view.selectIndex(i);
    var a = view.info(i), b = view.info(j), ruler = view.setMeasure(i, j);
    ST.marks = [i, j].map(function (idx) { return { from:nums[idx], to:nums[idx] }; });
    view.setMarks(ST.marks);
    showRes(a); hud(a);
    var msg = a.aa + a.res + " ↔ " + b.aa + b.res + " · " + num(ruler.distance) + " Å · 서열 간격 " + Math.abs(nums[i] - nums[j]) +
      (contact.diff ? " · 기준 " + num(cell.reference) + " Å · ΔD " + signed(cell.delta, 2) + " Å" :
        " · 구간 접촉 " + cell.contacts + "/" + cell.pairs + "쌍");
    var out = document.getElementById("sbReadout");
    out.hidden = false; out.textContent = msg;
    document.getElementById("sbContactOut").textContent = msg;
    drawContact();
  }
  root.addEventListener("keydown", function (e) {
    if (e.target.id !== "sbContact" || !contact) return;
    var arrow = { ArrowUp:[-1,0], ArrowDown:[1,0], ArrowLeft:[0,-1], ArrowRight:[0,1] }[e.key];
    if (!arrow && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    function clamp(x) { return Math.max(0, Math.min(x, contact.size - 1)); }
    if (!arrow) { selectContact(clamp(mapRow), clamp(mapCol)); return; }
    mapRow = clamp(clamp(mapRow) + arrow[0]); mapCol = clamp(clamp(mapCol) + arrow[1]);
    var cell = contact.cells[mapRow * contact.size + mapCol];
    document.getElementById("sbContactOut").textContent = "대표 잔기 " + view.info(cell.i).res + " ↔ " + view.info(cell.j).res;
    drawContact();
  });
  new MutationObserver(function () { drawContact(); if (activeData) drawPae(); })
    .observe(document.documentElement, { attributes:true, attributeFilter:["data-theme"] });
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
    measureStart(false);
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
  function redrawTrack() {
    if (ST.cmp && ST.cmp.fit) drawCmpTrack(); else if (activeData) drawTrack(activeData);
  }
  function drawTrack(b, bench) {
    var cv = document.getElementById(bench ? "sbBenchTrack" : "sbTrack");
    if (!cv) return;
    cv.classList.remove("cmp");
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
    var lab = document.getElementById(bench ? "sbBenchLab" : "sbTrackLab");
    if (lab) lab.innerHTML = (series ? "굵은 선 pLDDT(0~100) · " : "") + "얇은 선 Kyte-Doolittle 소수성(창 9) — 왼쪽이 사슬의 첫 잔기";
    if (bench) return;
    cv.onclick = function (e) {
      var r = cv.getBoundingClientRect(), i = Math.round((e.clientX - r.left) / r.width * (b.n - 1));
      focusIndex(i);
    };
  }

  /* ───────── 겹쳐 보기 — 두 구조의 Cα 강체 정렬 ─────────
     기준 구조(Ref)는 옅은 고스트로 두고, 비교 구조(Mov)를 번호가 같은 Cα 끼리 한 번의 회전 + 이동으로 겹친다(structbio-3d.js 의
     matchResidues · kabschAlign). 비교 구조의 리간드도 같은 (q, t) 로 옮긴다. 수치는 전부 캐시의 좌표에서 그 자리에서 셈한다 —
     글에 적어 두지 않는다. 짝은 「같은 표적의 임의 두 캐시」: 예측 ↔ 실험, 실험 ↔ 실험, 내 실행 ↔ 예측 · 실험. */
  var CMP_MIN = 3, BAND_KO = ["< 1 Å", "1–2.5 Å", "2.5–5 Å", "> 5 Å"];
  function targetOf(a) { return a ? (a.source === "afdb" ? a.key : a.target || "") : ""; }
  function shortOf(a) { return !a ? "" : a.source === "afdb" ? "AlphaFold 예측" : a.source === "rcsb" ? (a.pdbId || a.key) : "내 실행 " + (a.run || a.key); }
  function tagOf(a) { return !a ? "" : a.source === "rcsb" ? (a.pdbId || a.key) + (a.label ? " " + a.label : "") : shortOf(a); }
  function siblings(key) {
    var t = targetOf(asset(key));
    if (!t) return [];
    return Object.keys(DATA.assets || {}).filter(function (k) { return k !== key && targetOf(DATA.assets[k]) === t; });
  }
  function compareBox(ka, kb) {
    var a = asset(ka), b = asset(kb);
    if (!a || !b) return "";
    if (PAPER) return '<p class="sb-ref">[3D 겹쳐 보기 ' + esc(ka) + " vs " + esc(kb) + " — 화면에서 비교]</p>";
    return '<p class="sb-ref">🧬 <button type="button" class="sb-b" data-cmp="' + esc(ka + "|" + kb) + '">겹쳐 보기 — ' +
      esc(shortOf(a)) + " ↔ " + esc(shortOf(b)) + "</button> · 기준(옅게) " + esc(tagOf(a)) + " · 편차 색 " + esc(tagOf(b)) + "</p>";
  }
  function endCompare() {
    if (!ST.cmp) return;
    ST.cmp = null;
    if (ST.mode === "diff") ST.mode = ST.modePrev || "plddt";
  }
  // 겹친 결과 — 화면에 그릴 자료와 인스펙터가 읽을 수치. 순수 계산이라 두 캐시만 있으면 된다.
  function fitPair(R, Mv) {
    var C = V3D._core, m = C.matchResidues(R, Mv);
    if (m.res.length < CMP_MIN) return null;
    var fit = C.kabschAlign(m.ia.map(function (i) { return R.ca[i]; }), m.ib.map(function (j) { return Mv.ca[j]; }));
    var dev = Mv.ca.map(function () { return null; }), k;
    for (k = 0; k < m.ib.length; k++) dev[m.ib[k]] = fit.perRes[k];
    var lo = Infinity, hi = -Infinity;
    m.res.forEach(function (r) { if (r < lo) lo = r; if (r > hi) hi = r; });
    var rn = C.resNums(R), hide = new Uint8Array(R.ca.length), shown = 0;     // 기준 구조는 짝이 있는 구간만 그린다(긴 풀린 꼬리가 화면을 덮지 않게)
    rn.forEach(function (num, i) { if (num < lo || num > hi) hide[i] = 1; else shown++; });
    var st = C.diffStats(fit.perRes, 5), bands = [0, 0, 0, 0];
    fit.perRes.forEach(function (d) { bands[C.diffBand(d)]++; });
    var plOf = R.plddt && R.plddt.length ? "ref" : Mv.plddt && Mv.plddt.length ? "mov" : "";
    var pl = plOf ? m.res.map(function (_, q) { return plOf === "ref" ? R.plddt[m.ia[q]] : Mv.plddt[m.ib[q]]; }) : null;
    var seqDiff = [], sure = [];
    for (k = 0; k < m.res.length; k++) {
      var ra = (R.seq || "")[m.ia[k]], ma = (Mv.seq || "")[m.ib[k]];
      if (ra && ma && ra !== ma) seqDiff.push(ra + m.res[k] + ma);
      if (pl && pl[k] != null && pl[k] >= 70 && fit.perRes[k] > C.DIFF_CUTS[1]) sure.push({ res: m.res[k], aa: ma || "", d: fit.perRes[k], pl: pl[k] });
    }
    sure.sort(function (x, y) { return y.d - x.d || x.res - y.res; });
    return {
      data: { n: Mv.n, seq: Mv.seq, ca: Mv.ca.map(function (p) { return C.applyFit(fit, p); }), ss: Mv.ss, plddt: Mv.plddt || null, res: Mv.res,
              sites: Mv.sites || [], dev: dev,
              ligands: (Mv.ligands || []).map(function (l) { return { comp: l.comp, name: l.name, atoms: (l.atoms || []).map(function (p) { return C.applyFit(fit, p); }) }; }),
              ghost: { ca: R.ca, ss: R.ss || "", hide: hide, ligands: R.ligands || [] } },
      n: m.res.length, lo: lo, hi: hi, res: m.res, ia: m.ia, ib: m.ib, per: fit.perRes, rmsd: fit.rmsd, median: st.median, max: st.max, bands: bands,
      top: st.top.map(function (q) { return { res: m.res[q], aa: (Mv.seq || "")[m.ib[q]] || "", d: fit.perRes[q] }; }),
      pl: pl, plOf: plOf, sure: sure, seqDiff: seqDiff, refShown: shown, refN: R.ca.length
    };
  }
  function openCompare(refKey, movKey, keepMode) {   // keepMode = 화면을 다시 그리는 중(고른 색 방식을 그대로 둔다)
    var ra = asset(refKey), ma = asset(movKey);
    if (!ra || !ma || !V3D || refKey === movKey) return;
    cancelLive();
    if (ST.mode !== "diff") ST.modePrev = ST.mode;
    ST.view = movKey;
    ST.marks = [];
    ST.cmp = { ref: refKey, mov: movKey, fit: null };
    var side = document.getElementById("sbSide");
    if (side) side.setAttribute("data-key", movKey);
    paintSide("두 구조를 받는 중…");
    Promise.all([fetchAsset(refKey), fetchAsset(movKey)]).then(function (two) {
      if (!side.isConnected || !ST.cmp || ST.cmp.ref !== refKey || ST.cmp.mov !== movKey) return;       // 그 사이 다른 것을 열었다
      var f = fitPair(two[0], two[1]), v = ensureView();
      if (!f || !v) {
        endCompare();
        openView(movKey);
        if (!f) paintSide("번호가 같은 잔기가 " + CMP_MIN + "개가 안 돼 겹칠 수 없다.");
        return;
      }
      ST.cmp.fit = f;
      if (!keepMode) ST.mode = "diff";
      ST.pae = null;
      setStructure(v, f.data);
      v.setMode(ST.mode);
      if (ST.low) v.setLow(true);
      paintSide("");
      drawPae();
      drawCmpTrack();
    }, function () {
      if (!side.isConnected || !ST.cmp || ST.cmp.ref !== refKey || ST.cmp.mov !== movKey) return;
      endCompare();
      paintSide("이 구조를 불러올 수 없습니다. 연결 상태를 확인하거나 이전에 열어 둔 구조를 선택하세요.");
    });
  }
  function cmpHtml() {
    var c = ST.cmp, f = c && c.fit;
    if (!f) return "";
    var ra = asset(c.ref), ma = asset(c.mov);
    var rows = [["기준 — 옅은 리본", esc(tagOf(ra)) + (f.refShown < f.refN ? " · 잔기 " + f.lo + "–" + f.hi + " 만 그렸다(" + f.refShown + "/" + f.refN + ")" : "")],
                ["겹친 구조 — 편차 색", esc(tagOf(ma))],
                ["Cα RMSD", "<b>" + num(f.rmsd, 2) + " Å</b>"],
                ["짝지은 잔기", f.n + "개 · 번호 " + f.lo + "–" + f.hi],
                ["편차 중앙값 · 최대", num(f.median, 2) + " Å · " + num(f.max, 2) + " Å"],
                ["편차 분포", f.bands.map(function (b, i) { return '<i class="sb-sw d' + i + '"></i> ' + BAND_KO[i] + " " + b; }).join(" · ")]];
    if (f.seqDiff.length) rows.push(["서열이 다른 자리", f.seqDiff.slice(0, 8).map(esc).join(" · ") + (f.seqDiff.length > 8 ? " … 외 " + (f.seqDiff.length - 8) : "")]);
    var html = "<h3>겹쳐 보기 — Cα 강체 정렬</h3>" +
      '<dl class="sb-kv">' + rows.map(function (kv) { return "<dt>" + kv[0] + "</dt><dd>" + kv[1] + "</dd>"; }).join("") + "</dl>" +
      '<p class="sb-note">가장 벌어진 잔기 — 누르면 그 자리로 간다</p><p class="sb-labrow sb-top">' + f.top.map(function (t) {
        return '<button type="button" class="sb-b" data-focus="' + t.res + '">' + esc(t.aa + t.res) + " · " + num(t.d, 1) + " Å</button>";
      }).join("") + "</p>";
    if (f.pl) {
      html += '<p class="sb-note">pLDDT 70 이상인데 ' + V3D._core.DIFF_CUTS[1] + " Å 넘게 벌어진 잔기 " + f.sure.length + "개" +
        (f.sure.length ? " — 예측은 자신했지만 이 실험 구조와 갈라지는 자리다(리간드 · 변이 · 결정 환경을 먼저 의심한다)" : "") + "</p>" +
        (f.sure.length ? '<p class="sb-labrow sb-top">' + f.sure.slice(0, 5).map(function (t) {
          return '<button type="button" class="sb-b" data-focus="' + t.res + '">' + esc(t.aa + t.res) + " · " + num(t.d, 1) + " Å · pLDDT " + num(t.pl, 0) + "</button>";
        }).join("") + "</p>" : "");
    }
    html += '<p class="sb-labrow"><button type="button" class="sb-b" id="sbCmpSwap">기준 ↔ 비교 바꾸기</button>' +
      '<button type="button" class="sb-b" id="sbCmpEnd">겹쳐 보기 끝</button></p>' +
      '<p class="sb-note">번호가 같은 Cα ' + f.n + "개를 한 번의 회전 + 이동으로 맞췄다(Horn 의 단위 사원수 해 — 거울상으로 뒤집지 않는다). " +
      "전체를 한꺼번에 맞춘 값이라, 크게 움직인 고리가 있으면 나머지의 편차도 조금 커진다. 곁사슬 · 리간드 원자는 맞추는 데 쓰지 않았다. " +
      "빈 고리 = 기준 구조의 리간드 · 찬 공 = 겹친 구조의 리간드.</p>";
    return html;
  }
  function paintCmp() {
    var box = document.getElementById("sbCmp");
    if (!box) return;
    var html = cmpHtml();
    box.hidden = !html;
    box.innerHTML = html;
  }
  function pairHtml() {                       // 같은 표적의 다른 캐시를 지금 구조(겹쳐 보는 중이면 그 기준)에 겹친다
    if (!V3D) return "";
    var base = ST.cmp ? ST.cmp.ref : ST.view;
    var list = siblings(base).filter(function (k) { return !ST.cmp || k !== ST.cmp.mov; });
    if (!list.length) return "";
    return '<p class="sb-note">' + esc(shortOf(asset(base))) + " 에 겹쳐 볼 같은 표적의 구조</p><p class=\"sb-labrow sb-top\">" + list.map(function (k) {
      var a = asset(k);
      return '<button type="button" class="sb-b" data-cmp="' + esc(base + "|" + k) + '" title="' + esc(tagOf(a)) + '">⧉ ' + esc(shortOf(a)) + "</button>";
    }).join("") + "</p>";
  }
  function focusIndex(i) {
    if (view && activeData && view.selectIndex(i)) pickResidue(view.info(i));
  }
  function focusRes(numRes) {
    if (activeData) focusIndex(V3D._core.resNums(activeData).indexOf(numRes));
  }
  // 「편차 Δd vs pLDDT」 이중 트랙 — 막대 = 잔기별 Cα 편차(색 = 편차 구간), 선 = AlphaFold 쪽의 pLDDT(둘 중 하나가 예측일 때만).
  function drawCmpTrack() {
    var cv = document.getElementById("sbTrack"), f = ST.cmp && ST.cmp.fit;
    if (!cv || !f) return;
    cv.classList.add("cmp");
    var w = cv.clientWidth || 320, h = cv.clientHeight || 96, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var ctx = cv.getContext("2d"), C = V3D._core;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var span = Math.max(1, f.hi - f.lo), top = Math.max(C.DIFF_CUTS[2] + 1, Math.ceil(f.max)), base = h - 5, full = h - 12;
    var cols = [cssVar("--sb-diff-0"), cssVar("--sb-diff-1"), cssVar("--sb-diff-2"), cssVar("--sb-diff-3")];
    var bw = Math.max(1, (w - 2) / (span + 1)), k;
    function xOf(r) { return 1 + (r - f.lo) / (span + 1) * (w - 2); }
    ctx.strokeStyle = cssVar("--border");
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    C.DIFF_CUTS.forEach(function (cut) {      // 편차 구간의 경계 1 · 2.5 · 5 Å
      var y = base - cut / top * full;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    });
    ctx.setLineDash([]);
    for (k = 0; k < f.per.length; k++) {
      var bh = Math.max(1, Math.min(1, f.per[k] / top) * full);
      ctx.fillStyle = cols[C.diffBand(f.per[k])];
      ctx.fillRect(xOf(f.res[k]), base - bh, Math.max(1, bw - 0.3), bh);
    }
    if (f.pl) {
      ctx.strokeStyle = cssVar("--ink");
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      var pen = false;
      for (k = 0; k < f.pl.length; k++) {
        if (f.pl[k] == null) { pen = false; continue; }
        var x = xOf(f.res[k]) + bw / 2, y2 = base - f.pl[k] / 100 * full;
        if (pen && f.res[k] - f.res[k - 1] === 1) ctx.lineTo(x, y2); else ctx.moveTo(x, y2);
        pen = true;
      }
      ctx.stroke();
    }
    var lab = document.getElementById("sbTrackLab");
    if (lab) {
      lab.innerHTML = "막대 Cα 편차 Δd(0~" + top + " Å · 점선 1 · 2.5 · 5 Å) · " +
        (f.pl ? "선 AlphaFold pLDDT(0~100, " + (f.plOf === "ref" ? "기준" : "겹친") + " 구조) — 선이 높은데 막대가 솟은 곳이 예측과 실험이 갈라지는 자리"
              : "두 구조 모두 pLDDT 가 없어(실험 구조 · 설계 뼈대) 선은 없다") +
        " · 가로 잔기 " + f.lo + "–" + f.hi;
    }
    cv.onclick = function (e) {
      var r = cv.getBoundingClientRect(), want = f.lo + (e.clientX - r.left) / r.width * (span + 1) - 0.5, best = -1;
      for (var q = 0; q < f.res.length; q++) if (best < 0 || Math.abs(f.res[q] - want) < Math.abs(f.res[best] - want)) best = q;
      if (best >= 0) focusRes(f.res[best]);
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
  // 라이브 구조는 탭의 메모리 한 칸만 사용한다. 저장소 캐시와 학습 기록에는 쓰지 않는다.
  var LIVE_KEY = "live:structure", live = null, pending = null;
  var UNIPROT = /^(?:[OPQ][0-9][A-Z0-9]{3}[0-9]|[A-NR-Z][0-9](?:[A-Z][A-Z0-9]{2}[0-9]){1,2})$/;
  function liveForm() {
    return '<section class="sb-card sb-live"><h2>🌐 UniProt / PDB 번호로 바로 3D 열기</h2>' +
      '<form id="sbLookup"><label>구조 번호<input id="sbAcc" class="sb-in" placeholder="P04637 또는 1TUP" required maxlength="10" autocomplete="off"></label>' +
      '<label>사슬 (선택)<input id="sbChain" class="sb-in" maxlength="4" placeholder="자동"></label>' +
      '<button class="sb-b pri">3D 열기</button></form>' +
      '<p role="status" id="sbStatus" class="sb-note">공개 DB에서 한 사슬을 읽습니다. 결과는 이 화면에서만 유지됩니다.</p>' +
      '<details><summary>저장된 구조 열기 · 오프라인</summary><div class="sb-labrow">' +
      Object.keys(DATA.assets || {}).map(function (key) {
        var a = asset(key);
        return '<button type="button" class="sb-b" data-view="' + esc(key) + '">' + esc(a.pdbId && a.source === "rcsb" ? a.pdbId : a.uniprot || key) + '</button>';
      }).join("") + "</div></details></section>";
  }
  function cancelLive() {
    if (pending) pending.abort();
    pending = null;
  }
  async function receive(url, json, signal) {
    var u = new URL(url);
    if (!["https://alphafold.ebi.ac.uk", "https://files.rcsb.org"].includes(u.origin)) throw new Error("공개 DB 주소를 확인할 수 없습니다.");
    var response = await fetch(u.href, { signal:signal, credentials:"omit", cache:"no-store" });
    if (!response.ok) throw new Error(response.status === 404 ? "해당 번호의 구조가 없습니다." : "공개 DB 응답 오류 (" + response.status + ")");
    return json ? response.json() : response.text();
  }
  async function lookup(id, chain, signal) {
    var C = V3D._core, data;
    if (UNIPROT.test(id)) {
      var list = await receive("https://alphafold.ebi.ac.uk/api/prediction/" + id, true, signal);
      var entry = Array.isArray(list) && list.find(function (v) { return v.entryId === "AF-" + id + "-F1"; });
      if (!entry || !entry.cifUrl) throw new Error("이 UniProt 번호의 대표 모델이 없습니다.");
      data = C.parseCifLite(await receive(entry.cifUrl, false, signal), chain);
      var seq = entry.sequence || entry.uniprotSequence;
      if ((!seq || data.seq !== seq) || data.res.some(function (num, i) { return num !== i+1; }))
        throw new Error("서열과 모델의 잔기 번호가 일치하지 않습니다.");
      if (data.b.some(function (v) { return v == null || v < 0 || v > 100; })) throw new Error("pLDDT 자료가 불완전합니다.");
      data.source = "afdb"; data.uniprot = id; data.plddt = data.b;
      data.meanPlddt = data.b.reduce(function (s,v) { return s+v; }, 0) / data.n;
      if (entry.paeDocUrl) {
        try { data.paeGrid = C.paeGrid(await receive(entry.paeDocUrl, true, signal), data.n); }
        catch (err) { if (signal.aborted) throw err; } // 불완전한 PAE는 표시하지 않는다.
      }
    } else {
      data = C.parseCifLite(await receive("https://files.rcsb.org/download/" + id + ".cif", false, signal), chain);
      data.source = "rcsb"; data.pdbId = id; data.bfac = data.b;
    }
    var meta = { key:LIVE_KEY, label:id + " · 라이브", n:data.n, chain:data.chain, source:data.source, pdbId:data.pdbId,
      uniprot:data.uniprot, meanPlddt:data.meanPlddt, pae:data.paeGrid,
      ligands:data.ligands.map(function (l) { return { name:l.comp, atoms:l.atoms.length }; }) };
    return { meta:meta, data:data };
  }
  root.addEventListener("submit", async function (e) {
    if (e.target.id !== "sbLookup") return;
    e.preventDefault();
    var id = document.getElementById("sbAcc").value.trim().toUpperCase(), chain = document.getElementById("sbChain").value.trim();
    var status = document.getElementById("sbStatus");
    cancelLive();
    if (!UNIPROT.test(id) && !/^[0-9][A-Z0-9]{3}$/.test(id)) {
      status.textContent = "UniProt 번호 또는 숫자로 시작하는 네 자리 PDB 번호를 확인하세요."; return;
    }
    var controller = pending = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 30000);
    status.textContent = id + " · 구조를 불러오는 중…";
    try {
      var result = await lookup(id, chain, controller.signal);
      if (pending !== controller || !status.isConnected) return;
      pending = null; live = result;
      ST.mode = result.data.plddt ? "plddt" : "ss";
      openView(LIVE_KEY);
      status.textContent = id + " · " + result.data.n + "개 잔기 로드 완료" +
        (result.data.plddt && !result.data.paeGrid ? " · PAE 자료를 확인할 수 없어 생략했습니다." : "");
      document.getElementById("sbSide").scrollIntoView({ block:"nearest" });
    } catch (err) {
      if (pending !== controller) return;
      status.textContent = (err.name === "AbortError" ? "조회 시간이 초과되었습니다." :
        err instanceof TypeError ? "네트워크 또는 CORS로 공개 DB에 연결할 수 없습니다." : err.message) +
        " 기존 구조를 유지합니다. 저장된 구조를 이용해 보세요.";
    } finally {
      clearTimeout(timer);
      if (pending === controller) pending = null;
    }
  });
  function snippetControl() {
    var d = live.data;
    return '<p class="sb-note">실제 수집은 등록 후 이루어집니다. 기존 표적과 중복되지 않는지 확인하세요.</p>' +
      (!UNIPROT.test(d.uniprot || "") ? '<label class="sb-note">이 사슬의 UniProt 번호 확인 <input class="sb-in" id="sbMapping" maxlength="10"></label>' : "") +
      '<button class="sb-b" id="sbSnippet">📋 targets.yaml 영구 등록 스니펫 복사</button><p class="sb-note" id="sbCopyStatus" role="status"></p>';
  }
  root.addEventListener("click", function (e) {
    if (e.target.id !== "sbSnippet" || !live) return;
    var d = live.data, input = document.getElementById("sbMapping"), status = document.getElementById("sbCopyStatus");
    var uni = input ? input.value.trim().toUpperCase() : d.uniprot;
    if (!UNIPROT.test(uni)) { status.textContent = "수집에 필요한 UniProt 번호를 확인하세요."; return; }
    var key = d.pdbId ? "pdb" + d.pdbId.toLowerCase() : uni.toLowerCase();
    var snippet = "  " + key + ":\n    name: " + uni + "\n    uniprot: " + uni + "\n    pdb_ids: " +
      JSON.stringify(d.pdbId ? [d.pdbId] : []) + "\n    structures: " +
      JSON.stringify(d.pdbId ? [{ pdb:d.pdbId, chain:d.chain, ligands:d.ligands.map(function (l) { return l.comp; }) }] : []) +
      "\n    sites: []\n    concepts: []\n";
    copy(snippet, function () { status.textContent = "복사했습니다. targets 아래에 붙여 넣으세요."; });
  });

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
    return liveForm() + '<div class="sb-card"><div class="sb-head"><h2>🛠 실전 워크벤치</h2><span class="sb-crumb">서열을 넣고 → 도구를 고르고 → 돌린 결과를 저장소로 들인다</span></div>' +
      '<p class="sb-note">여기서 구조를 예측하지 않는다(브라우저에서 돌릴 수 없다). 예측은 Colab 에서 하고, 결과는 스크립트로 들인다 — 숫자를 손으로 적지 않게.</p>' +
      '<p><label class="sb-note" for="sbSeq">FASTA 또는 아미노산 한 글자 서열</label>' +
      '<textarea class="sb-ta" id="sbSeq" placeholder=">내 단백질&#10;MVLSPADKTNVKAAW…">' + esc(seq) + "</textarea></p>" +
      '<p class="sb-labrow"><button type="button" class="sb-b pri" id="sbSeqGo">분석</button>' +
      DATA.targets.filter(function (t) { return asset(t.key); }).map(function (t) { return '<button type="button" class="sb-b" data-seqof="' + esc(t.key) + '">' + esc(t.gene || t.key) + " 서열 넣기</button>"; }).join("") +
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
  function targetMatrix() {
    var rows = DATA.cases.map(function (c) {
      var t = DATA.targets.find(function (target) { return target.key === c.targetKey; }) || {};
      var af = asset(t.key), pair = af && af.structures.find(function (s) { return asset(s.asset.replace(/\.json$/, "")); });
      var key = pair && pair.asset.replace(/\.json$/, ""), exp = key && asset(key);
      var pdb = af && (af.pdb || []).find(function (p) { return p.id === (pair ? pair.pdb : af.pdbId); });
      var resolution = exp && exp.resolution != null ? exp.resolution : pdb && pdb.resolution;
      var name = pair ? pair.pdb : pdb ? pdb.id : (c.pdbIds || [])[0];
      return '<tr><th scope="row"><a href="#' + esc(c.id) + '" title="' + esc(c.subtopic) + '">' + esc(c.gene || t.gene || c.id) +
        ' 읽기</a><br><small>' + esc(t.uniprot || c.uniprot || "—") + '</small></th><td>' + (c.mutations.map(esc).join(" · ") || "—") +
        '</td><td>' + (c.drugs.map(esc).join(", ") || "—") + '</td><td>' + esc(name || "—") + '<br>' +
        (resolution != null ? num(resolution, 2) + " Å" : "—") + '</td><td>' + (af && af.meanPlddt != null ? num(af.meanPlddt, 1) : "—") +
        '</td><td>' + c.concepts.length + ' / ' + (c.genomicsLinks || []).length + '</td><td>' +
        (af ? '<button type="button" class="sb-b" data-view="' + esc(t.key) + '">3D</button>' : "—") +
        (exp ? ' <button type="button" class="sb-b" data-cmp="' + esc(t.key + "|" + key) + '">겹쳐 보기</button>' : "") + '</td></tr>';
    });
    return '<div class="sb-card"><h2>📊 표적·구조약리 비교 매트릭스</h2>' +
      '<p class="sb-note">대표 PDB의 해상도와 AlphaFold 평균 신뢰도(pLDDT)입니다. 실험 좌표가 저장된 표적은 두 구조를 겹쳐 볼 수 있습니다.</p>' +
      '<div class="sb-matrix" tabindex="0" role="region" aria-label="표적별 구조 비교"><table><thead><tr>' +
      '<th>유전자<br>UniProt</th><th>등록 변이</th><th>약물</th><th>대표 PDB</th><th>pLDDT</th><th>정리본 / 유전체</th><th>구조</th>' +
      '</tr></thead><tbody>' + rows.join("") + '</tbody></table></div></div>';
  }
  function renderLearn() {
    var p = load();
    var out = '<div class="sb-card"><div class="sb-head"><h2>6단계 학습 모듈</h2></div><ul class="sb-list">';
    DATA.modules.forEach(function (m) {
      out += "<li><div class=\"sb-item\"><a href=\"#" + esc(m.id) + '">' + m.stage + ". " + esc(m.subtopic) + "</a>" + stageChip(m) +
        (p.read[m.id] ? '<span class="sb-chip ok">읽음</span>' : "") +
        m.lenses.map(function (l) { return '<span class="sb-chip">' + esc(LENS_KO[l] || l) + "</span>"; }).join("") +
        (m.minutes ? '<span class="sb-crumb">' + m.minutes + "분</span>" : "") + "</div></li>";
    });
    out += "</ul></div>";
    out += '<div class="sb-card"><h2>임상 케이스</h2><ul class="sb-list">' + DATA.cases.map(function (c) {
      return "<li><div class=\"sb-item\"><a href=\"#" + esc(c.id) + '">' + esc(c.subtopic) + "</a>" +
        (c.gene ? '<span class="sb-chip">' + esc(c.gene) + "</span>" : "") +
        c.mutations.map(function (x) { return '<span class="sb-chip bad">' + esc(x) + "</span>"; }).join("") + "</div></li>";
    }).join("") + "</ul></div>";
    out += targetMatrix();
    out += '<div class="sb-card"><h2>표적 등록부</h2><ul class="sb-list">' +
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
      (d.kind === "case" || d.kind === "module" ?
        '<a class="sb-b" href="constellation.html#node=' + encodeURIComponent(d.id) + '">🌌 성좌에서 보기</a>' +
        '<button class="sb-b" type="button" data-evidence="' + esc(d.id) + '"></button><small role="status"></small>' : "") +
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
    if (d.genomicsLinks && d.genomicsLinks.length) {
      html += '<p class="sb-labrow"><b>유전체학에서 이어 읽기</b>' + d.genomicsLinks.map(function (id) {
        var n = Number(id.slice(-2)), title = id.indexOf("genomics-ch") === 0 ? n + "장" : "열린 문제 " + n;
        return '<a class="sb-b" href="genomics.html#' + encodeURIComponent(id) + '">' + esc(title) + ' ↗</a>';
      }).join("") + '</p>';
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
    var cf = ST.cmp && ST.cmp.fit;
    if (cf) {
      L.push("겹쳐 보는 중: 기준 " + tagOf(asset(ST.cmp.ref)) + " ← " + tagOf(asset(ST.cmp.mov)) + " · Cα RMSD " + num(cf.rmsd, 2) + " Å(번호가 같은 잔기 " + cf.n +
        "개 · " + cf.lo + "–" + cf.hi + ") · 편차 중앙값 " + num(cf.median, 2) + " Å · 최대 " + num(cf.max, 2) + " Å");
      L.push("가장 벌어진 잔기: " + cf.top.map(function (t) { return t.aa + t.res + " " + num(t.d, 1) + " Å"; }).join(" · ") +
        " (화면이 캐시 좌표에서 셈한 값 — Cα 만 썼다)");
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
    var home = !d && ST.tab === "learn";
    var tabs = [["learn", "학습 · 케이스"], ["bench", "실전"], ["runs", "내 실행"]];
    var bar = '<div class="sb-bar">' + tabs.map(function (t) {
      return '<button type="button" class="sb-tab' + (!d && ST.tab === t[0] ? " on" : "") + '" data-tab="' + t[0] + '">' + t[1] + "</button>";
    }).join("") + '<span class="sb-sp"></span>' +
      '<span id="sbColors"><label class="sb-note" for="sbMode">색</label><select class="sb-sel" id="sbMode">' +
      modeOptions() +
      '</select><label class="view-speed">조작 속도<select id="sbSpeed"></select></label><button type="button" class="sb-b sb-reset" id="sbReset" title="처음 각도로" aria-label="구조를 처음 각도로">↺</button></span></div>';
    var left = d ? renderDoc(d) : ST.tab === "bench" ? renderBench() : ST.tab === "runs" ? renderRuns() : renderLearn();
    var side = '<aside class="sb-side" id="sbSide" aria-label="3D 구조 스튜디오">' +
      (home ? '<label class="sb-choose">구조<select id="sbModel"></select></label>' : '') +
      '<div class="sb-tools">' +
      '<button class="sb-b" id="sbStudio" aria-pressed="false" title="스튜디오 크게 보기 (Esc로 닫기)">⛶ 스튜디오</button>' +
      '<button class="sb-b" id="sbNight" aria-pressed="' + night + '">다크 무대</button>' +
      '<button class="sb-b" id="sbMeasure" aria-pressed="false">거리 재기</button>' +
      '<button class="sb-b" id="sbInspect" aria-controls="sbRes" hidden>잔기 정보 ↓</button>' +
      '<button class="sb-b" id="sbPocket" aria-pressed="false" hidden>포켓 강조</button></div>' +
      '<div class="sb-stage' + (night ? " is-night" : "") + '"><canvas id="sbCanvas" tabindex="0" role="img" aria-label="단백질 3D 구조 — 끌어 돌리고 휠로 확대, 잔기를 누르면 설명"></canvas>' +
      '<div class="sb-zoom"><button type="button" data-sb-zoom="-1" aria-label="구조 축소">−</button>' +
      '<button type="button" data-sb-zoom="1" aria-label="구조 확대">+</button></div>' +
      '<div class="sb-hud" id="sbHud"></div><span id="sbLoad" role="status" hidden></span></div>' +
      '<div class="sb-details"><div id="sbReadout" class="sb-readout" role="status" hidden></div>' +
      '<div id="sbPocketList" class="sb-pocket" hidden></div>' +
      '<div class="sb-legend" id="sbLegend">' + legendHtml() + "</div>" +
      '<div class="sb-card sb-cmp" id="sbCmp" hidden></div>' +
      '<button id="sbDetails" aria-expanded="false" class="sb-b">구조 정보 · 접촉 지도 · 잔기별 지표</button>' +
      '<div class="sb-card" id="sbMeta"></div>' +
      '<div class="sb-card" id="sbContactWrap" hidden><h3 id="sbContactTitle"></h3>' +
      '<p class="sb-note" id="sbContactLegend"></p>' +
      '<canvas class="sb-pae" id="sbContact" tabindex="0" aria-labelledby="sbContactTitle" aria-describedby="sbContactHelp"></canvas>' +
      '<div class="sb-paeax" id="sbContactAxis"></div>' +
      '<p class="sb-note" id="sbContactHelp">칸을 누르거나 방향키로 옮겨 Enter를 누르면 대표 쌍을 3D에서 측정합니다.</p>' +
      '<p id="sbContactOut" role="status"></p></div>' +
      '<div class="sb-card" id="sbPaeWrap" hidden><h3>PAE — 두 구간의 상대 위치</h3>' +
      '<canvas class="sb-pae" id="sbPae" aria-label="PAE 열 지도 — 칸을 누르면 3D 에서 두 구간을 강조한다"></canvas>' +
      '<div class="sb-paeax" id="sbPaeAx"></div><p class="sb-note" id="sbPaeOut">칸을 누르면 그 두 구간을 3D 에서 굵게 보여 준다.</p></div>' +
      '<div class="sb-card"><h3>잔기별 지표</h3><canvas class="sb-track" id="sbTrack"></canvas><p class="sb-note" id="sbTrackLab"></p></div>' +
      '<div class="sb-card" id="sbRes"><p class="sb-note">잔기를 누르면 여기에 나온다.</p></div>' +
      "</div></aside>";
    cancelLive();
    if (view) view.destroy();
    activeData = null;
    contact = null;
    document.body.classList.remove("sb-open");
    root.innerHTML = bar + '<div class="sb-split' + (home ? ' sb-home' : '') + '"><div class="sb-lessons">' + left + "</div>" + side + "</div>";
    MEDKOS_VIEW_CONTROLS.bind(document.getElementById("sbSpeed"));
    var model = document.getElementById("sbModel");
    if (model) {
      Object.keys(DATA.assets || {}).forEach(function (key) {
        var a = asset(key);
        if (!a) return;
        var type = a.source === "afdb" ? "예측" : a.pdbId || "구조";
        model.add(new Option(type + " · " + (a.label || a.name || key), key));
      });
      model.onchange = function () { openView(model.value); };
    }
    document.getElementById("sbDetails").onclick = function () {
      this.setAttribute("aria-expanded", String(this.getAttribute("aria-expanded") !== "true"));
      if (this.getAttribute("aria-expanded") === "true") redrawTrack();
    };
    refreshBasket();
    view = null;
    dfStop();
    paintSide("");
    if (ST.cmp) openCompare(ST.cmp.ref, ST.cmp.mov, true);
    else if (ST.view) openView(ST.view);
    else {
      var first = d && d.views && d.views.length ? d.views[0] : (d && d.kind === "run" ? d.asset : (DATA.targets[0] || {}).key);
      if (first && asset(first)) openView(first);
    }
    if (document.getElementById("raCv")) drawRama();
    if (document.getElementById("s3out")) drawSe3();
    if (document.getElementById("triCv1")) drawTri();
    if (document.getElementById("dfCv")) drawDiff();
    if (document.getElementById("sbBenchTrack")) benchTrack();
    document.dispatchEvent(new CustomEvent("sb:render"));
  }
  function benchTrack() {
    var cv = document.getElementById("sbBenchTrack");
    if (!cv || !V3D) return;
    var a = analyze(cleanSeq(ST.seq), 7.4);
    if (!a.n) return;
    drawTrack({ n: a.n, seq: a.seq, plddt: null, res: null }, true);
  }
  function route() {
    var p0 = load();                       // 처음 열었을 때도 홈 화면이 쓸 요약을 적어 둔다
    if (!p0.meta || p0.meta.total !== DATA.modules.length + DATA.cases.length + DATA.runs.length) save(p0, {});
    var h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (h && doc(h)) {
      ST.id = h;
      ST.view = "";
      endCompare();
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
    var step = e.target.closest("[data-sb-zoom]");
    if (step && view) { view.zoomStep(+step.dataset.sbZoom); return; }
    var t = e.target.closest ? e.target.closest("[data-tab],[data-view],[data-cmp],[data-focus],[data-res-index],[data-read],[data-mark],[data-prompt],[data-goal],[data-seqof],#sbStudio,#sbNight,#sbMeasure,#sbNearest,#sbPocket,#sbSeqGo,#sbNoteSave,#sbCmdCopy,#sbReset,#sbLow,#sbCmpSwap,#sbCmpEnd,#dfPlay,#dfSeed,#dfClear") : null;
    if (!t) return;
    if (t.id === "sbStudio") { studio(t.getAttribute("aria-pressed") !== "true"); return; }
    if (t.id === "sbNight") {
      night = !night;
      t.setAttribute("aria-pressed", String(night));
      root.querySelector(".sb-stage").classList.toggle("is-night", night);
      if (view) view.recolor();
      return;
    }
    if (t.id === "sbMeasure" && view) { measureStart(!measuring); return; }
    if (t.id === "sbNearest" && firstPoint) { finishMeasure(null); return; }
    if (t.id === "sbPocket" && view) { togglePocket(t); return; }
    if (t.dataset.cmp) {
      var pair = t.dataset.cmp.split("|"); openCompare(pair[0], pair[1]);
      if (matchMedia("(max-width:900px)").matches) document.getElementById("sbSide").scrollIntoView({block:"start"});
      return;
    }
    if (t.dataset.resIndex) { focusIndex(+t.dataset.resIndex); return; }
    if (t.dataset.focus) { focusRes(+t.dataset.focus); return; }
    if (t.id === "sbCmpSwap") { if (ST.cmp) openCompare(ST.cmp.mov, ST.cmp.ref); return; }
    if (t.id === "sbCmpEnd") { if (ST.cmp) openView(ST.cmp.mov); return; }
    if (t.id === "dfPlay") { dfPlay(); return; }
    if (t.id === "dfSeed") { dfStop(); DF.seed++; var dsl = document.getElementById("dfT"); if (dsl && +dsl.value < 100) dsl.value = 0; drawDiff(); return; }
    if (t.id === "dfClear") { DF.done = []; drawDiff(); return; }
    if (t.id === "sbReset") { if (view) view.reset(); return; }
    if (t.id === "sbLow") { if (view && view.setLow) { ST.low = view.setLow(!view.low().hide); paintSide(""); } return; }   // 자판이 없는 기기에는 0 키 대신 이 단추뿐이다
    if (t.dataset.tab) { ST.tab = t.dataset.tab; ST.id = ""; if (location.hash) location.hash = t.dataset.tab; else render(); return; }
    if (t.dataset.view) {
      openView(t.dataset.view);
      if (matchMedia("(max-width:900px)").matches) document.getElementById("sbSide").scrollIntoView({block:"start"});
      return;
    }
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
    if (e.target.id === "sbMut") { updateMutation(e.target); return; }
    if (e.target.id === "sbMode") { ST.mode = e.target.value; if (ST.mode !== "diff") ST.modePrev = ST.mode; if (view) view.setMode(ST.mode); paintSide(""); }
    else if (e.target.id === "raGly") drawRama();
    else if (e.target.id === "s3m") drawSe3();
  });
  root.addEventListener("input", function (e) {
    if (/^ra(Phi|Psi)$/.test(e.target.id)) drawRama();
    else if (/^s3[at]$/.test(e.target.id)) drawSe3();
    else if (/^tri(AB|BC|AC|IK|KJ|Mu)$/.test(e.target.id)) drawTri();
    else if (e.target.id === "dfT") { dfStop(); drawDiff(); }
  });
  root.addEventListener("click", function (e) {
    if (e.target.id === "sbInspect") {
      document.getElementById("sbDetails").setAttribute("aria-expanded", "true");
      redrawTrack();
      document.getElementById("sbRes").scrollIntoView({block:"nearest"});
      var control = document.getElementById("sbMut");
      if (control) control.focus({preventScroll:true});
    }
    if (e.target.id === "sbPae") paeClick(e);
    if (e.target.id === "sbContact" && contact) {
      var r = e.target.getBoundingClientRect();
      function bin(f) { return Math.min(contact.size - 1, Math.max(0, Math.floor(f * contact.size))); }
      selectContact(bin((e.clientY - r.top) / r.height), bin((e.clientX - r.left) / r.width));
    }
    if (e.target.dataset.mutate) {
      var select = document.getElementById("sbMut");
      select.value = e.target.dataset.mutate;
      updateMutation(select);
    }
  });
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
  mountChannels();
})();
