/* genomics-3d.js — 「유전체학」 창의 돌려 보는 모형 (2026-12-09)

   글 안의 `::3d <열쇠>` 한 줄이 이 모형으로 바뀐다(genomics-app.js). 끌면 돌아가고, 모형에 따라 미끄럼 막대 · 고르기 단추가 붙는다.
   라이브러리 없이 캔버스 2D 에 직접 그린다 — 점을 돌려 투영하고, 선분을 먼 것부터 그리며 선마다 바탕색 테두리를 먼저 깔아
   「위로 지나는 가닥 · 아래로 지나는 가닥」이 보이게 한다. 색은 CSS 변수에서 읽는다(색 값을 적지 않는다).
   모형 하나 = MODEL("<열쇠>", { title, caption, legend: [[색, 이름]…], controls: [...], build(state) → { segs, dots, labels, read } }).
     segs   [{ a:[x,y,z], b:[x,y,z], c:"acc", w:4 }]   dots [{ p:[x,y,z], r:0.2, c:"ok" }]   labels [{ p:[x,y,z], t:"5′" }]
     색 이름: acc · tag · ok · bad · warn · ink · mute
   초나선 모형은 그림이 아니라 계산이다 — 가운데 곡선의 뒤틀림(Wr)을 가우스 적분으로 재고, 띠의 꼬임(Tw)을 연결수 − 뒤틀림으로 정해 그린다. */
(function () {
  "use strict";
  var REG = {}, LIVE = [];
  var VARS = { acc: "--accent", tag: "--fig2", ok: "--ok", bad: "--bad", warn: "--warn", ink: "--ink", mute: "--border-strong", bg: "--card" };
  function MODEL(key, def) { REG[key] = def; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ── 벡터 ── */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function unit(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  /* 점들을 잇는 선분들 — closed 면 끝과 처음도 잇는다 */
  function tube(pts, c, w, closed) {
    var out = [], n = pts.length, i;
    for (i = 0; i + 1 < n; i++) out.push({ a: pts[i], b: pts[i + 1], c: c, w: w });
    if (closed && n > 2) out.push({ a: pts[n - 1], b: pts[0], c: c, w: w });
    return out;
  }
  /* 닫힌 곡선의 뒤틀림 Wr = (1/4π) ∮∮ (dr1 × dr2) · (r1 − r2) / |r1 − r2|³ — 선분 가운데점으로 어림한다 */
  function writhe(pts) {
    var n = pts.length, mid = [], d = [], i, j, s = 0, r, l;
    for (i = 0; i < n; i++) { var q = pts[(i + 1) % n]; mid.push(mul(add(pts[i], q), 0.5)); d.push(sub(q, pts[i])); }
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
      r = sub(mid[i], mid[j]); l = len(r);
      if (l > 1e-6) s += dot(cross(d[i], d[j]), r) / (l * l * l);
    }
    return s / (2 * Math.PI);   // i < j 만 더했으므로 4π 가 아니라 2π 로 나눈다
  }
  /* 닫힌 곡선을 따라 비틀림 없이 옮긴 틀(평행 이동) 위에서 각 theta 만큼 돌린 법선 — 띠의 꼬임 Tw = (theta 의 총 변화) ÷ 2π */
  function ribbonNormals(pts, turns) {
    var n = pts.length, t = [], i, b = null, out = [];
    for (i = 0; i < n; i++) t.push(unit(sub(pts[(i + 1) % n], pts[(i - 1 + n) % n])));
    for (i = 0; i < n; i++) {
      if (!b) { b = cross(t[0], [0, 0, 1]); if (len(b) < 0.1) b = cross(t[0], [0, 1, 0]); b = unit(b); }
      else { b = unit(sub(b, mul(t[i], dot(b, t[i])))); }   // 앞의 법선을 새 접선에 수직이 되게 눕힌다
      var b2 = cross(t[i], b), th = 2 * Math.PI * turns * i / n;
      out.push(add(mul(b, Math.cos(th)), mul(b2, Math.sin(th))));
    }
    return out;
  }
  /* 초나선 모형의 가운데 곡선 — w = 0 이면 평평한 원, 1 이면 제 몸을 넘어간 8자(z 의 부호 − : 음의 뒤틀림, 세포 안 DNA 쪽) */
  function loopCurve(w, N) {
    var pts = [], i, s;
    for (i = 0; i < N; i++) { s = 2 * Math.PI * i / N; pts.push([Math.sin(s), Math.cos(s) * (1 - w + w * Math.sin(s)), -0.2 * w * Math.cos(s)]); }
    return pts;
  }
  function fmt(v) { var s = (Math.round(v * 100) / 100).toFixed(2); return (v >= 0 ? "+" : "−") + s.replace("-", ""); }

  /* ── 모형 ── */
  MODEL("double-helix", {
    title: "DNA 이중나선",
    caption: "뼈대 두 가닥이 서로 반대 방향으로 달리고(5′→3′), 안쪽에서 염기가 짝을 짓는다. 오른쪽으로 감기며 한 바퀴에 약 10.5 염기쌍이다. 두 가닥이 정반대에 놓이지 않아 넓은 홈과 좁은 홈이 번갈아 생긴다.",
    legend: [["acc", "뼈대 한 가닥"], ["tag", "맞은편 가닥"], ["ok", "A–T 쌍"], ["warn", "G–C 쌍"]],
    build: function () {
      var segs = [], n = 27, per = 10.5, rise = 0.2, R = 0.8, off = 2.5, s1 = [], s2 = [], i, k, seqGC = "0110100110010110100101101";
      function at(i, ph) { var a = 2 * Math.PI * i / per + ph; return [R * Math.sin(a), (i - (n - 1) / 2) * rise, R * Math.cos(a)]; }
      for (k = 0; k <= (n - 1) * 4; k++) { s1.push(at(k / 4, 0)); s2.push(at(k / 4, off)); }
      segs = segs.concat(tube(s1, "acc", 5), tube(s2, "tag", 5));
      for (i = 0; i < n; i++) segs.push({ a: at(i, 0), b: at(i, off), c: seqGC.charAt(i % seqGC.length) === "1" ? "warn" : "ok", w: 2.5 });
      return { segs: segs, dots: [], labels: [{ p: add(at(0, 0), [0, -0.22, 0]), t: "5′" }, { p: add(at(n - 1, 0), [0, 0.22, 0]), t: "3′" },
        { p: add(at(0, off), [0, -0.22, 0]), t: "3′" }, { p: add(at(n - 1, off), [0, 0.22, 0]), t: "5′" }], scale: 0.34 };
    }
  });

  MODEL("nucleosome", {
    title: "뉴클레오솜",
    caption: "DNA 약 147 염기쌍이 히스톤 여덟 개 묶음을 왼쪽으로 약 1.65바퀴 감는다. 히스톤의 자리는 개략으로 그렸다.",
    legend: [["acc", "DNA"], ["ok", "H3"], ["warn", "H4"], ["tag", "H2A"], ["bad", "H2B"]],
    build: function () {
      var pts = [], turns = 1.65, R = 1, pitch = 0.57, N = 90, i, t, tot = 2 * Math.PI * turns;
      function at(t) { return [-R * Math.sin(t), pitch * (t - tot / 2) / (2 * Math.PI), R * Math.cos(t)]; }
      var d0 = unit(sub(at(0), at(0.01))), d1 = unit(sub(at(tot), at(tot - 0.01)));
      pts.push(add(at(0), mul(d0, 1.0)));
      for (i = 0; i <= N; i++) { t = tot * i / N; pts.push(at(t)); }
      pts.push(add(at(tot), mul(d1, 1.0)));
      var dots = [], cols = ["ok", "warn", "tag", "bad"], k, a;
      for (k = 0; k < 8; k++) { a = Math.PI / 4 + (k % 4) * Math.PI / 2 + (k < 4 ? 0 : Math.PI / 4); dots.push({ p: [0.42 * Math.sin(a), k < 4 ? 0.2 : -0.2, 0.42 * Math.cos(a)], r: 0.3, c: cols[k % 4] }); }
      return { segs: tube(pts, "acc", 7), dots: dots, labels: [], scale: 0.56 };
    }
  });

  MODEL("supercoil", {
    title: "연결수 = 꼬임 + 뒤틀림",
    caption: "닫힌 고리의 두 가닥을 띠의 두 가장자리로 그렸다. 가닥을 끊지 않는 한 연결수는 그대로다. 막대를 밀면 고리가 제 몸을 넘어가며 8자가 되는데, 넘어가는 순간 뒤틀림이 생기고 그만큼 띠의 꼬임이 풀린다. 아래 숫자는 지금 모양에서 계산한 값이다.",
    legend: [["acc", "한 가닥"], ["tag", "맞은편 가닥"], ["mute", "두 가닥 사이"]],
    controls: [{ key: "w", type: "range", label: "고리를 꼬아 올리기", min: 0, max: 1, step: 0.01, value: 0 },
      { key: "lk", type: "choice", label: "연결수(풀린 상태와의 차이)", options: [[-2, "−2"], [-1, "−1"], [0, "0"], [1, "+1"]], value: -1 }],
    build: function (st) {
      var N = 240, pts = loopCurve(st.w, N), i;
      var wr = writhe(pts), tw = st.lk - wr, nrm = ribbonNormals(pts, tw), e1 = [], e2 = [], segs = [], rho = 0.075;
      for (i = 0; i < N; i++) { e1.push(add(pts[i], mul(nrm[i], rho))); e2.push(sub(pts[i], mul(nrm[i], rho))); }
      for (i = 0; i < N; i += 4) segs.push({ a: e1[i], b: e2[i], c: "mute", w: 2 });
      segs = segs.concat(tube(e1, "acc", 3.5, true), tube(e2, "tag", 3.5, true));
      return { segs: segs, dots: [], labels: [], scale: 0.78,
        read: "연결수 " + fmt(st.lk).replace(".00", "") + "  =  꼬임 " + fmt(tw) + "  +  뒤틀림 " + fmt(wr) };
    }
  });

  MODEL("trefoil", {
    title: "매듭 — 끊지 않고는 풀리지 않는다",
    caption: "돌려 가며 어느 쪽에서 보아도 세잎 매듭의 교차를 셋보다 줄일 수 없고, 8자 매듭은 넷보다 줄일 수 없다. 풀린 고리는 교차 없이 놓인다. 가닥을 끊어 통과시켜야만 서로 바뀐다.",
    legend: [["acc", "닫힌 가닥 하나"]],
    controls: [{ key: "k", type: "choice", label: "모양", options: [[0, "풀린 고리"], [3, "세잎 매듭"], [4, "8자 매듭"]], value: 3 }],
    build: function (st) {
      var N = 220, pts = [], i, t;
      for (i = 0; i < N; i++) {
        t = 2 * Math.PI * i / N;
        if (st.k === 3) pts.push([(Math.sin(t) + 2 * Math.sin(2 * t)) / 3, (Math.cos(t) - 2 * Math.cos(2 * t)) / 3, -Math.sin(3 * t) / 3]);
        else if (st.k === 4) pts.push([(2 + Math.cos(2 * t)) * Math.cos(3 * t) / 3, (2 + Math.cos(2 * t)) * Math.sin(3 * t) / 3, Math.sin(4 * t) / 3]);
        else pts.push([Math.cos(t), Math.sin(t), 0.12 * Math.sin(2 * t)]);
      }
      return { segs: tube(pts, "acc", 6, true), dots: [], labels: [], scale: 0.8, read: st.k ? "교차수 " + st.k : "교차수 0" };
    }
  });

  /* ── 그리기 ── */
  /* 색 — CSS 변수를 읽되, 먼 쪽은 바탕색을 섞어 옅게 한다(투명도로 옅게 하면 선분이 겹치는 마디마다 구슬처럼 진해진다).
     섞기는 브라우저에 맡긴다: 숨은 조각의 color 에 color-mix 를 주고 계산된 값을 읽는다. 못 섞는 브라우저에서는 제 색 그대로. */
  var LEVELS = [52, 68, 84, 100];
  function colors(el, probe) {
    var out = {}, k, i;
    for (k in VARS) {
      if (k === "bg") { probe.style.color = "var(" + VARS.bg + ")"; out.bg = getComputedStyle(probe).color; continue; }
      out[k] = [];
      for (i = 0; i < LEVELS.length; i++) {
        probe.style.color = "var(" + VARS[k] + ")";
        if (LEVELS[i] < 100) probe.style.color = "color-mix(in srgb, var(" + VARS[k] + ") " + LEVELS[i] + "%, var(" + VARS.bg + "))";
        out[k].push(getComputedStyle(probe).color);
      }
    }
    return out;
  }
  function draw(v) {
    var cv = v.canvas, ctx = v.ctx, W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!W || !H) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    if (!v.col || v.frame % 40 === 0) v.col = colors(cv, v.probe);
    v.frame++;
    var g = v.geo, S = Math.min(W, H) * 0.5 * (g.scale || 0.8), cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch), F = 7;
    function P(p) {
      var x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1] * cp - z * sp, z2 = p[1] * sp + z * cp, k = F / (F - z2 * (g.scale || 0.8));
      return [W / 2 + x * S * k, H / 2 - y * S * k, z2, k];
    }
    var items = [], i, a, b, o;
    for (i = 0; i < g.segs.length; i++) { o = g.segs[i]; a = P(o.a); b = P(o.b); items.push({ z: (a[2] + b[2]) / 2, a: a, b: b, c: o.c, w: o.w * (a[3] + b[3]) / 2 }); }
    for (i = 0; i < g.dots.length; i++) { o = g.dots[i]; a = P(o.p); items.push({ z: a[2], a: a, r: o.r * S * a[3], c: o.c }); }
    items.sort(function (x, y) { return x.z - y.z; });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    var zmin = items.length ? items[0].z : 0, zmax = items.length ? items[items.length - 1].z : 1, zr = (zmax - zmin) || 1;
    for (i = 0; i < items.length; i++) {
      o = items[i];
      var near = (o.z - zmin) / zr;   // 0 = 먼 쪽, 1 = 가까운 쪽
      if (o.b) {
        ctx.strokeStyle = v.col.bg; ctx.lineWidth = o.w + 4; ctx.lineCap = "butt";   // 테두리는 제 길이만(둥근 끝이면 이웃 선분을 지운다)
        ctx.beginPath(); ctx.moveTo(o.a[0], o.a[1]); ctx.lineTo(o.b[0], o.b[1]); ctx.stroke();
        ctx.strokeStyle = (v.col[o.c] || v.col.ink)[Math.round(near * 3)]; ctx.lineWidth = o.w * (0.8 + 0.3 * near); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(o.a[0], o.a[1]); ctx.lineTo(o.b[0], o.b[1]); ctx.stroke();
      } else {
        ctx.fillStyle = v.col.bg; ctx.beginPath(); ctx.arc(o.a[0], o.a[1], o.r + 2, 0, 2 * Math.PI); ctx.fill();
        ctx.fillStyle = (v.col[o.c] || v.col.ink)[Math.round(near * 2)]; ctx.beginPath(); ctx.arc(o.a[0], o.a[1], o.r, 0, 2 * Math.PI); ctx.fill();
      }
    }
    ctx.fillStyle = v.col.ink[3]; ctx.font = "600 13px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (i = 0; i < (g.labels || []).length; i++) { a = P(g.labels[i].p); ctx.fillText(g.labels[i].t, a[0], a[1]); }
  }
  function loop(v) {
    v.raf = 0;
    if (!v.alive) return;
    var covered = document.body.classList.contains("ink-open");   // 필기장이 덮고 있는 동안은 그리지 않는다
    if (v.auto && !v.drag && !covered) v.yaw += 0.007;
    if (!covered) draw(v);
    if (v.seen && (v.auto || v.drag)) v.raf = requestAnimationFrame(function () { loop(v); });
  }
  function kick(v) { if (!v.raf && v.alive) v.raf = requestAnimationFrame(function () { loop(v); }); }
  function rebuild(v) {
    v.geo = v.def.build(v.state);
    v.read.textContent = v.geo.read || "";
    v.read.hidden = !v.geo.read;
    (v.def.controls || []).forEach(function (c) {
      if (c.type !== "range") return;
      var out = v.el.querySelector('[data-out="' + c.key + '"]');
      if (out) out.textContent = c.step < 0.1 ? Number(v.state[c.key]).toFixed(2) : String(v.state[c.key]);
    });
    kick(v);
  }

  function mount(el, key) {
    var def = REG[key];
    if (!def) { el.innerHTML = "<figcaption>모형 「" + esc(key) + "」 은 아직 준비되지 않았다.</figcaption>"; el.classList.add("gx-fig-miss"); return; }
    if (el.getAttribute("data-mounted")) return;
    el.setAttribute("data-mounted", "1");
    var ctl = (def.controls || []).map(function (c) {
      if (c.type === "range") return '<label class="gx-3d-c"><span>' + esc(c.label) + '</span><input type="range" data-k="' + c.key + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.value + '" /><output class="gx-3d-val" data-out="' + c.key + '"></output></label>';
      return '<span class="gx-3d-c"><span>' + esc(c.label) + "</span>" + c.options.map(function (o) { return '<button type="button" data-k="' + c.key + '" data-v="' + o[0] + '"' + (o[0] === c.value ? ' class="on"' : "") + ">" + esc(o[1]) + "</button>"; }).join("") + "</span>";
    }).join("");
    el.innerHTML = '<div class="gx-3d-box"><canvas class="gx-3d-cv" aria-label="' + esc(def.title) + ' — 끌어서 돌리는 모형"></canvas><span class="gx-3d-hint">끌어서 돌린다</span>' +
      '<span class="gx-3d-btns"><button type="button" class="gx-3d-reset" data-reset-view="1">정면</button><button type="button" class="gx-3d-auto" data-auto="1">멈춤</button></span><i class="gx-3d-probe" hidden></i></div>' +
      (ctl ? '<div class="gx-3d-ctl">' + ctl + "</div>" : "") + '<p class="gx-3d-read" hidden></p>' +
      "<figcaption><b>" + esc(def.title) + "</b> " + esc(def.caption || "") +
      '<span class="gx-3d-lg">' + (def.legend || []).map(function (l) { return '<span><i class="gx-lg gx-lg-' + l[0] + '"></i>' + esc(l[1]) + "</span>"; }).join("") + "</span></figcaption>";
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var v = { def: def, el: el, canvas: el.querySelector("canvas"), read: el.querySelector(".gx-3d-read"), state: {}, yaw: 0.6, pitch: 0.28, auto: !still, drag: null, seen: true, alive: true, raf: 0, frame: 0 };
    v.ctx = v.canvas.getContext("2d");
    v.probe = el.querySelector(".gx-3d-probe");
    (def.controls || []).forEach(function (c) { v.state[c.key] = c.value; });
    var autoB = el.querySelector("[data-auto]");
    function setAuto(on) { v.auto = on; autoB.textContent = on ? "멈춤" : "돌리기"; kick(v); }
    setAuto(v.auto);
    autoB.addEventListener("click", function () { setAuto(!v.auto); });
    el.querySelector("[data-reset-view]").addEventListener("click", function () { v.yaw = 0.6; v.pitch = 0.28; kick(v); draw(v); });
    v.canvas.addEventListener("pointerdown", function (e) { v.drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { v.canvas.setPointerCapture(e.pointerId); } catch (x) { /* 잡지 못해도 돈다 */ } if (v.auto) setAuto(false); kick(v); });
    v.canvas.addEventListener("pointermove", function (e) {
      if (!v.drag || v.drag.id !== e.pointerId) return;
      v.yaw += (e.clientX - v.drag.x) * 0.011; v.pitch = Math.max(-1.45, Math.min(1.45, v.pitch + (e.clientY - v.drag.y) * 0.011));
      v.drag.x = e.clientX; v.drag.y = e.clientY;
    });
    function up(e) { if (v.drag && v.drag.id === e.pointerId) { v.drag = null; draw(v); } }
    v.canvas.addEventListener("pointerup", up); v.canvas.addEventListener("pointercancel", up);
    el.addEventListener("input", function (e) { var k = e.target.getAttribute("data-k"); if (k && e.target.type === "range") { v.state[k] = parseFloat(e.target.value); rebuild(v); } });
    el.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-v]");
      if (!b) return;
      v.state[b.getAttribute("data-k")] = parseFloat(b.getAttribute("data-v"));
      [].forEach.call(b.parentNode.querySelectorAll("button"), function (x) { x.classList.toggle("on", x === b); });
      rebuild(v);
    });
    if (window.IntersectionObserver) { v.io = new IntersectionObserver(function (es) { v.seen = es[0].isIntersecting; if (v.seen) kick(v); }); v.io.observe(v.canvas); }
    if (window.ResizeObserver) { v.ro = new ResizeObserver(function () { kick(v); }); v.ro.observe(v.canvas); }
    LIVE.push(v);
    rebuild(v);
  }
  function stop() {
    LIVE.forEach(function (v) { v.alive = false; if (v.raf) cancelAnimationFrame(v.raf); if (v.io) v.io.disconnect(); if (v.ro) v.ro.disconnect(); });
    LIVE = [];
  }
  window.GENOMICS_3D = { MODEL: MODEL, reg: REG, mount: mount, stop: stop, _math: { writhe: writhe, ribbonNormals: ribbonNormals, loopCurve: loopCurve } };
})();
