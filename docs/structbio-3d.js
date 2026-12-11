/* structbio-3d.js — 단백질 Cα 백본 3D 뷰어 (2026-12-11)

   왜 직접 그리나: 이 앱은 CDN 을 쓰지 않는다(오프라인에서도 열려야 하고, 외부 스크립트를 들이지 않는다).
   그래서 캔버스 2D 에 직접 투영해 그린다 — 라이브러리 없이, 수식은 + − × ÷ √ 와 삼각함수뿐이다.

   그리는 것
     · Cα 자취를 Catmull-Rom 으로 부드럽게 이어 굵은 관(리본)으로. 깊이 순으로 토막을 나눠 뒤에서 앞으로 그린다.
     · 색 네 가지: ① pLDDT 4단계 ② 2차 구조(나선 · 가닥 · 고리) ③ 소수성(Kyte-Doolittle [1]) ④ 부위 · 변이 핀.
     · 리간드 원자는 작은 공으로. 고른 잔기 · PAE 로 고른 두 구간은 굵게 · 핀으로.
   입력(화면이 주는 것) — { n, seq, ca:[[x,y,z]…], ss:"HEC…", plddt:[…]|null, res:[…], sites:[{res,aa,kind,label}], ligands:[{comp,name,atoms:[[x,y,z]…]}] }
   색은 docs/style.css 의 변수에서 읽는다(이 파일에 색 값을 적지 않는다 — test_structbio.py 가 막는다).

   순수 계산(<sb3d-core>)은 node 에서 그대로 시험한다: 투영 · 회전 · 스플라인 · 소수성 · pLDDT 구간 · 거리 · 잔기 찾기.
   [1] Kyte J, Doolittle RF. J Mol Biol 1982. PMID 7108955 */
var MEDKOS_SB3D = (function () {
  "use strict";

  /* <sb3d-core> — 화면 없이 도는 순수 계산. 아래 _core 로 내보낸다. */
  // Kyte-Doolittle 소수성 지수(PMID 7108955). 양수 = 소수성, 음수 = 친수성.
  var KD = { A: 1.8, R: -4.5, N: -3.5, D: -3.5, C: 2.5, Q: -3.5, E: -3.5, G: -0.4, H: -3.2, I: 4.5,
             L: 3.8, K: -3.9, M: 1.9, F: 2.8, P: -1.6, S: -0.8, T: -0.7, W: -0.9, Y: -1.3, V: 4.2 };
  var KD_MIN = -4.5, KD_MAX = 4.5;

  function hydro(aa) { var v = KD[String(aa).toUpperCase()]; return v === undefined ? null : v; }
  function hydroNorm(aa) { var v = hydro(aa); return v === null ? null : (v - KD_MIN) / (KD_MAX - KD_MIN); }
  function hydroWindow(seq, w) {            // 창 평균 — 그래프용
    var n = seq.length, half = Math.floor((w || 9) / 2), out = [];
    for (var i = 0; i < n; i++) {
      var tot = 0, cnt = 0;
      for (var j = Math.max(0, i - half); j <= Math.min(n - 1, i + half); j++) {
        var v = hydro(seq[j]);
        if (v !== null) { tot += v; cnt++; }
      }
      out.push(cnt ? tot / cnt : 0);
    }
    return out;
  }
  function plddtBand(v) { return v == null ? -1 : v > 90 ? 0 : v > 70 ? 1 : v > 50 ? 2 : 3; }   // 0 매우 높음 … 3 매우 낮음

  function qAxis(ax, ang) {
    var l = Math.sqrt(ax[0] * ax[0] + ax[1] * ax[1] + ax[2] * ax[2]) || 1, s = Math.sin(ang / 2);
    return [ax[0] / l * s, ax[1] / l * s, ax[2] / l * s, Math.cos(ang / 2)];
  }
  function qMul(a, b) {
    return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
            a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
            a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
            a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  }
  function qNorm(q) {
    var l = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1;
    return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
  }
  function qRot(q, v) {
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
    return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
  }
  function dist(a, b) { var dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2]; return Math.sqrt(dx * dx + dy * dy + dz * dz); }

  function bbox(pts) {                       // [[x,y,z]…] → { c:중심, r:반지름 }
    if (!pts.length) return { c: [0, 0, 0], r: 1 };
    var lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    pts.forEach(function (p) { for (var k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k]; } });
    var c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r = 0;
    pts.forEach(function (p) { var d = dist(p, c); if (d > r) r = d; });
    return { c: c, r: r || 1 };
  }

  function project(p, cam, w, h) {            // 원근 투영. 카메라 뒤면 null
    var v = qRot(cam.q, [p[0] - cam.c[0], p[1] - cam.c[1], p[2] - cam.c[2]]);
    var d = v[2] + cam.dist;
    if (d <= 1) return null;
    var s = cam.f * cam.zoom / d;
    return { x: w / 2 + v[0] * s + cam.pan[0], y: h / 2 - v[1] * s + cam.pan[1], s: s, d: d };
  }

  // Catmull-Rom — 네 점을 지나는 부드러운 곡선의 한 점(t ∈ [0,1], p1 → p2 구간)
  function spline(p0, p1, p2, p3, t) {
    var t2 = t * t, t3 = t2 * t, out = [];
    for (var k = 0; k < 3; k++) {
      out.push(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
                      (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
    }
    return out;
  }
  function smoothPath(ca, per) {              // Cα 자취 → 잔기마다 per 토막. [{p, i, f}] (i = 앞 잔기 번호, f = 그 사이 비율)
    var n = ca.length, k = Math.max(1, per || 4), out = [];
    if (!n) return out;
    if (n === 1) return [{ p: ca[0], i: 0, f: 0 }];
    // 사슬이 끊긴 자리(Cα 간격이 멀면)에서는 잇지 않는다 — 번호가 빠진 구간을 억지로 꿰지 않게
    for (var i = 0; i < n - 1; i++) {
      var p0 = ca[Math.max(0, i - 1)], p1 = ca[i], p2 = ca[i + 1], p3 = ca[Math.min(n - 1, i + 2)];
      var steps = dist(p1, p2) > 6 ? 1 : k;   // 보통 이웃 Cα 는 3.8 Å
      for (var j = 0; j < steps; j++) out.push({ p: spline(p0, p1, p2, p3, j / steps), i: i, f: j / steps });
    }
    out.push({ p: ca[n - 1], i: n - 1, f: 0 });
    return out;
  }

  function nearest(items, x, y, slack) {      // 화면 좌표에 가장 가까운 것(앞의 것 우선). 없으면 -1
    var best = -1, bd = Infinity;
    for (var k = 0; k < items.length; k++) {
      var it = items[k];
      if (!it) continue;
      var dx = it.x - x, dy = it.y - y, d = Math.sqrt(dx * dx + dy * dy);
      if (d > (it.r || 3) + (slack || 0)) continue;
      var score = d + it.d * 0.004;           // 겹치면 앞의 것
      if (score < bd) { bd = score; best = k; }
    }
    return best;
  }
  function idxOfRes(res, num) { var k = res.indexOf(num); return k; }
  function minDistTo(ca, idx, atoms) {        // 잔기 하나의 Cα 와 원자 묶음 사이 최소 거리(Å)
    if (idx < 0 || idx >= ca.length || !atoms || !atoms.length) return null;
    var m = Infinity;
    for (var k = 0; k < atoms.length; k++) { var d = dist(ca[idx], atoms[k]); if (d < m) m = d; }
    return Math.round(m * 10) / 10;
  }
  /* </sb3d-core> */

  var CORE = { KD: KD, hydro: hydro, hydroNorm: hydroNorm, hydroWindow: hydroWindow, plddtBand: plddtBand,
               qAxis: qAxis, qMul: qMul, qNorm: qNorm, qRot: qRot, dist: dist, bbox: bbox, project: project,
               spline: spline, smoothPath: smoothPath, nearest: nearest, idxOfRes: idxOfRes, minDistTo: minDistTo };

  if (typeof document === "undefined") return { _core: CORE };     // node 시험

  /* ───────── 색: style.css 변수에서 읽는다 ───────── */
  var VARS = {
    pl0: "var(--sb-pl-vh)", pl1: "var(--sb-pl-h)", pl2: "var(--sb-pl-l)", pl3: "var(--sb-pl-vl)", plNA: "var(--muted)",
    ssH: "var(--sb-ss-helix)", ssE: "var(--sb-ss-sheet)", ssC: "var(--sb-ss-loop)",
    hydro0: "var(--sb-hydro-lo)", hydro1: "var(--sb-hydro-hi)",
    site: "var(--sb-site)", siteMut: "var(--sb-site-mut)", lig: "var(--sb-ligand)",
    dim: "var(--surface-2)", ink: "var(--ink)", muted: "var(--muted)", card: "var(--card)", border: "var(--border)",
    accent: "var(--accent)", onAccent: "var(--on-accent)", mark: "var(--sb-mark)"
  };
  function readColors() {
    var probe = document.createElement("span");
    probe.style.cssText = "position:absolute;left:-9999px;width:0;height:0";
    document.body.appendChild(probe);
    var out = {};
    Object.keys(VARS).forEach(function (k) {
      probe.style.color = "";
      probe.style.color = VARS[k];
      var v = getComputedStyle(probe).color;
      var nums = String(v || "").match(/[\d.]+/g) || [];
      var clear = nums.length > 3 && Number(nums[3]) === 0;     // 투명하게 나오면 변수가 없는 것이다
      out[k] = v && !clear ? v : getComputedStyle(document.documentElement).color;
    });
    document.body.removeChild(probe);
    return out;
  }
  // 두 변수 사이 그러데이션: 색 셈을 이 파일에서 하지 않고 CSS 의 color-mix 로 섞어 탐침으로 읽는다(색 값을 적지 않기 위해).
  // color-mix 를 모르는 브라우저에서는 섞지 않고 가까운 쪽 끝 색을 쓴다(단계가 거칠어질 뿐, 색은 늘 변수에서 온다).
  var RAMP_N = 16;
  function readRamp(a, b) {
    var probe = document.createElement("span");
    probe.style.cssText = "position:absolute;left:-9999px;width:0;height:0";
    document.body.appendChild(probe);
    var out = [];
    for (var i = 0; i < RAMP_N; i++) {
      var pct = Math.round(i / (RAMP_N - 1) * 100);
      probe.style.color = "";
      probe.style.color = "color-mix(in srgb, " + b + " " + pct + "%, " + a + ")";
      var v = getComputedStyle(probe).color;
      if (!probe.style.color) { out = null; break; }      // color-mix 를 못 쓴다
      out.push(v);
    }
    document.body.removeChild(probe);
    return out;
  }

  function create(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext("2d");
    var COL = readColors();
    var HYDRO = readRamp(VARS.hydro0, VARS.hydro1);
    var D = { n: 0, seq: "", ca: [], ss: "", plddt: null, res: [], sites: [], ligands: [] };
    var mode = "plddt";                         // plddt | ss | hydro | sites
    var cam = { q: qNorm([0.08, 0.22, 0, 0.97]), c: [0, 0, 0], dist: 300, f: 520, zoom: 1, pan: [0, 0] };
    var fit = { c: [0, 0, 0], r: 60 };
    var sel = -1, hover = -1, marks = [], path = [], picks = [], raf = 0, W = 0, H = 0, DPR = 1;

    function setData(d) {
      D = { n: d.n || (d.ca || []).length, seq: d.seq || "", ca: d.ca || [], ss: d.ss || "", plddt: d.plddt || null,
            res: d.res && d.res.length === (d.ca || []).length ? d.res : (d.ca || []).map(function (_, i) { return i + 1; }),
            sites: d.sites || [], ligands: d.ligands || [] };
      path = smoothPath(D.ca, 4);
      var all = D.ca.slice();
      D.ligands.forEach(function (l) { all = all.concat(l.atoms || []); });
      fit = bbox(all);
      sel = -1; hover = -1; marks = [];
      reset();
    }
    function setMode(m) { mode = m; draw(); }
    function reset() {
      cam.q = qNorm([0.08, 0.22, 0, 0.97]);
      cam.c = fit.c.slice();
      cam.zoom = 1;
      cam.pan = [0, 0];
      cam.dist = Math.max(120, fit.r * 3.2);
      draw();
    }
    function select(num) {
      var k = D.res.indexOf(num);
      sel = k;
      draw();
      return k >= 0;
    }
    function setMarks(list) {                   // PAE 에서 고른 두 구간 [{from,to}…]
      marks = (list || []).filter(function (m) { return m && m.from != null && m.to != null; });
      draw();
    }
    function resize() {
      DPR = Math.min(2, window.devicePixelRatio || 1);
      var r = canvas.getBoundingClientRect();
      W = Math.max(200, Math.round(r.width));
      H = Math.max(160, Math.round(r.height));
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      draw();
    }
    function draw() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }

    function colAt(i) {
      if (mode === "ss") return D.ss[i] === "H" ? COL.ssH : D.ss[i] === "E" ? COL.ssE : COL.ssC;
      if (mode === "hydro") {
        var t = hydroNorm(D.seq[i]);
        if (t === null) return COL.plNA;
        if (HYDRO) return HYDRO[Math.max(0, Math.min(RAMP_N - 1, Math.round(t * (RAMP_N - 1))))];
        return t >= 0.5 ? COL.hydro1 : COL.hydro0;
      }
      if (mode === "sites") {
        var s = siteAt(i);
        return s ? (s.kind === "mutation" ? COL.siteMut : COL.site) : COL.dim;
      }
      var b = plddtBand(D.plddt ? D.plddt[i] : null);
      return b < 0 ? COL.plNA : [COL.pl0, COL.pl1, COL.pl2, COL.pl3][b];
    }
    function siteAt(i) {
      var num = D.res[i];
      for (var k = 0; k < D.sites.length; k++) if (D.sites[k].res === num) return D.sites[k];
      return null;
    }
    function marked(i) {
      var num = D.res[i];
      for (var k = 0; k < marks.length; k++) if (num >= marks[k].from && num <= marks[k].to) return true;
      return false;
    }

    function paint() {
      if (!W) resize();
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (!D.n) return;
      var near = cam.dist - fit.r * 1.4, far = cam.dist + fit.r * 1.8;
      var segs = [];
      for (var k = 0; k + 1 < path.length; k++) {
        var a = project(path[k].p, cam, W, H), b = project(path[k + 1].p, cam, W, H);
        if (!a || !b) continue;
        if (path[k].i !== path[k + 1].i && dist(path[k].p, path[k + 1].p) > 6) continue;    // 끊긴 자리
        segs.push({ a: a, b: b, i: path[k].i, d: (a.d + b.d) / 2 });
      }
      segs.sort(function (p, q) { return q.d - p.d; });
      var lig = [];
      D.ligands.forEach(function (l, li) {
        (l.atoms || []).forEach(function (p) {
          var pr = project(p, cam, W, H);
          if (pr) lig.push({ x: pr.x, y: pr.y, s: pr.s, d: pr.d, li: li });
        });
      });
      lig.sort(function (p, q) { return q.d - p.d; });

      var li = 0;
      for (var s = 0; s < segs.length; s++) {
        while (li < lig.length && lig[li].d > segs[s].d) { dot(lig[li]); li++; }
        tube(segs[s], near, far);
      }
      while (li < lig.length) { dot(lig[li]); li++; }

      picks = [];
      for (var i = 0; i < D.n; i++) {
        var site = siteAt(i), isSel = i === sel, isHover = i === hover;
        var pr = project(D.ca[i], cam, W, H);
        picks.push(pr ? { x: pr.x, y: pr.y, d: pr.d, r: Math.max(4, 6 * pr.s / 2), i: i } : null);
        if (!pr) continue;
        if (site || isSel || isHover) pin(pr, site, isSel, isHover, i);
      }
      if (sel >= 0 && picks[sel]) label(picks[sel], (D.seq[sel] || "?") + D.res[sel] + (siteAt(sel) ? " · " + siteAt(sel).label : ""));
      else if (hover >= 0 && picks[hover]) label(picks[hover], (D.seq[hover] || "?") + D.res[hover]);
    }
    function tube(sg, near, far) {
      var t = Math.max(0, Math.min(1, (sg.d - near) / (far - near || 1)));
      var wide = marked(sg.i) || sg.i === sel;
      ctx.save();
      ctx.globalAlpha = 1 - 0.55 * t;                 // 깊이 안개 — 색을 섞지 않고 투명도로(색 값은 변수에서만 온다)
      ctx.strokeStyle = colAt(sg.i);
      ctx.lineWidth = Math.max(1.2, (D.ss[sg.i] === "C" ? 3.2 : 5.2) * sg.a.s / 2.2 * (wide ? 1.9 : 1));
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sg.a.x, sg.a.y);
      ctx.lineTo(sg.b.x, sg.b.y);
      ctx.stroke();
      ctx.restore();
    }
    function dot(p) {
      ctx.fillStyle = COL.lig;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.6, 2.6 * p.s / 2.2), 0, 6.2832);
      ctx.fill();
    }
    function pin(pr, site, isSel, isHover, i) {
      var r = Math.max(3, 4.4 * pr.s / 2.2) * (isSel ? 1.8 : isHover ? 1.4 : 1);
      ctx.fillStyle = isSel || isHover ? COL.accent : site ? (site.kind === "mutation" ? COL.siteMut : COL.site) : COL.mark;
      ctx.strokeStyle = COL.card;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, r, 0, 6.2832);
      ctx.fill();
      ctx.stroke();
      if (site && !isSel && pr.s > 1.1) {
        ctx.fillStyle = COL.muted;
        ctx.font = "600 10px system-ui, sans-serif";
        ctx.fillText((D.seq[i] || "") + D.res[i], pr.x + r + 3, pr.y + 3);
      }
    }
    function label(pr, text) {
      ctx.font = "600 12px system-ui, sans-serif";
      var w = ctx.measureText(text).width + 12, x = Math.min(W - w - 4, Math.max(4, pr.x + 10)), y = Math.max(4, pr.y - 26);
      ctx.fillStyle = COL.card;
      ctx.strokeStyle = COL.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, 20, 5); else ctx.rect(x, y, w, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = COL.ink;
      ctx.fillText(text, x + 6, y + 14);
    }

    /* ───────── 손 · 자판 ───────── */
    var drag = null, pinch = null;
    function at(e) {
      var r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    }
    canvas.addEventListener("pointerdown", function (e) {
      // 붙잡기가 안 되는 기기 · 상황이 있다. 거기서도 끌기는 되어야 하므로 실패를 삼킨다.
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 붙잡기 없이도 돈다 */ }
      drag = { p: at(e), id: e.pointerId, moved: 0, pan: e.shiftKey || e.button === 2 };
    });
    canvas.addEventListener("pointermove", function (e) {
      var p = at(e);
      if (!drag) {
        var k = nearest(picks, p[0], p[1], 4);
        if (k !== hover) { hover = k; draw(); if (opts.onHover) opts.onHover(k >= 0 ? info(k) : null); }
        return;
      }
      var dx = p[0] - drag.p[0], dy = p[1] - drag.p[1];
      drag.moved += Math.abs(dx) + Math.abs(dy);
      if (drag.pan) { cam.pan[0] += dx; cam.pan[1] += dy; }
      else {
        cam.q = qNorm(qMul(qMul(qAxis([0, 1, 0], dx * 0.009), qAxis([1, 0, 0], dy * 0.009)), cam.q));
      }
      drag.p = p;
      draw();
    });
    function up(e) {
      if (drag && drag.moved < 6) {
        var p = at(e), k = nearest(picks, p[0], p[1], 6);
        sel = k;
        draw();
        if (opts.onSelect) opts.onSelect(k >= 0 ? info(k) : null);
      }
      drag = null;
    }
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", function () { drag = null; });
    canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      cam.zoom = Math.max(0.4, Math.min(8, cam.zoom * (e.deltaY < 0 ? 1.12 : 0.89)));
      draw();
    }, { passive: false });
    // 손가락 두 개가 닿는 순간 한 손가락 회전을 접는다 — iOS 는 핀치 중에도 첫 손가락의 pointermove 를 계속 보내서,
    // 막지 않으면 확대하는 동안 분자가 같이 돌고 손을 뗄 때 잔기가 집히기까지 한다.
    canvas.addEventListener("touchstart", function (e) {
      if (e.touches.length >= 2) { drag = null; pinch = null; }
    }, { passive: true });
    canvas.addEventListener("touchmove", function (e) {
      if (e.touches.length !== 2) { if (e.touches.length > 2) drag = null; return; }
      e.preventDefault();
      var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (pinch) { cam.zoom = Math.max(0.4, Math.min(8, cam.zoom * d / pinch)); draw(); }
      pinch = d;
    }, { passive: false });
    canvas.addEventListener("touchend", function (e) {
      pinch = null;
      if (e.touches.length) drag = null;     // 아직 손가락이 남았으면 이어지는 이동은 회전도 선택도 아니다
    });
    canvas.addEventListener("keydown", function (e) {
      var step = 0.09, k = e.key;
      if (k === "ArrowLeft") cam.q = qNorm(qMul(qAxis([0, 1, 0], -step), cam.q));
      else if (k === "ArrowRight") cam.q = qNorm(qMul(qAxis([0, 1, 0], step), cam.q));
      else if (k === "ArrowUp") cam.q = qNorm(qMul(qAxis([1, 0, 0], -step), cam.q));
      else if (k === "ArrowDown") cam.q = qNorm(qMul(qAxis([1, 0, 0], step), cam.q));
      else if (k === "+" || k === "=") cam.zoom = Math.min(8, cam.zoom * 1.15);
      else if (k === "-") cam.zoom = Math.max(0.4, cam.zoom / 1.15);
      else if (k === "0") { reset(); return; }
      else if (k === "Escape") { sel = -1; if (opts.onSelect) opts.onSelect(null); }
      else return;
      e.preventDefault();
      draw();
    });

    function info(i) {
      var out = { i: i, res: D.res[i], aa: D.seq[i] || "", ss: D.ss[i] || "C",
                  plddt: D.plddt ? D.plddt[i] : null, hydro: hydro(D.seq[i]), site: siteAt(i), ligands: [] };
      D.ligands.forEach(function (l) {
        var d = minDistTo(D.ca, i, l.atoms);
        if (d !== null) out.ligands.push({ comp: l.comp, name: l.name || l.comp, dist: d });
      });
      out.ligands.sort(function (a, b) { return a.dist - b.dist; });
      return out;
    }

    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);
    new MutationObserver(function () { COL = readColors(); HYDRO = readRamp(VARS.hydro0, VARS.hydro1); draw(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    resize();

    return { setData: setData, setMode: setMode, select: select, setMarks: setMarks, reset: reset, redraw: draw,
             info: info, mode: function () { return mode; } };
  }

  return { create: create, _core: CORE, KD: KD };
})();
