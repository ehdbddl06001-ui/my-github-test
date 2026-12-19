/* constellation-3d.js — 「지식 성좌」의 3D 엔진 (2026-12-11)

   라이브러리 없이 캔버스 2D 에 직접 그린다(genomics-3d.js 와 같은 생각 — 점을 돌려 투영하고 먼 것부터 그린다).
   끌기 = 회전, 휠 · 두 손가락 벌리기 = 확대, Shift+끌기 · 오른쪽 끌기 · 두 손가락 끌기 = 이동, 누르기 = 고르기, 두 번 누르기 = 그 점으로.
   깊이에 따라 흐려지고(안개), 고른 점의 한 걸음 · 두 걸음 이웃만 밝게 남긴다. 가설 선은 점선이다.
   색은 CSS 변수에서 읽는다 — 이 파일에 색 값을 적지 않는다.

   MEDKOS_CZ3D.create(canvas, { onSelect(i), onHover(i) }) → view
     view.setData(nodes, edges)      nodes [{ r, c, shape, label, big }]   edges [{ a, b, hyp }]   (a · b 는 nodes 의 순번)
     view.setLayout(pos, on, how)    pos [[x,y,z]…]  on [bool…]  how { animate, fit, q }
     view.setGuides([{ pts, closed, label, at }])   view.select(i)   view.setMatches({i:1}|null)   view.focus(i)   view.reset()
     view.setMarks({ i: { c, ring, badge } }|null)   오답 · 복습 후광(ring 1 = 한 겹 · 2 = 두 겹, badge = 옆에 적을 수)
     view.setPath({ nodes: [i…], edges: [k…] }|null)  두 점을 잇는 길 — 그 점 · 선만 밝게(2026-12-12) */
var MEDKOS_CZ3D = (function () {
  "use strict";

  /* <cz3d-core> — DOM 없이 도는 순수 계산(test_constellation.py 가 떼어 시험한다) */
  function qMul(a, b) {
    return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
            a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
            a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
            a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  }
  function qAxis(ax, ang) { var s = Math.sin(ang / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(ang / 2)]; }
  function qNorm(q) {
    var l = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1;
    return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
  }
  /* 벡터 v 를 사원수 q 로 돌린다: v + w·t + q×t, t = 2 q×v */
  function qRot(q, v) {
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
    return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
  }
  /* 두 방향 사이를 곧게 잇고 길이를 1 로 — 카메라가 옮겨 갈 때 쓴다(가까운 쪽으로 돈다) */
  function qLerp(a, b, t) {
    var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1;
    return qNorm([a[0] + (b[0] * s - a[0]) * t, a[1] + (b[1] * s - a[1]) * t, a[2] + (b[2] * s - a[2]) * t, a[3] + (b[3] * s - a[3]) * t]);
  }
  function ease(t) { return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t); }
  /* 세계 좌표 → 화면. cam { q, c, dist, f, zoom, pan }. 카메라 바로 앞 · 뒤의 점은 null */
  function project(p, cam, w, h) {
    var v = qRot(cam.q, [p[0] - cam.c[0], p[1] - cam.c[1], p[2] - cam.c[2]]);
    var d = cam.dist - v[2];
    if (d < cam.dist * 0.08) return null;
    var s = cam.f / d * cam.zoom;
    return { x: w / 2 + cam.pan[0] + v[0] * s, y: h / 2 + cam.pan[1] - v[1] * s, s: s, d: d };
  }
  /* 깊이 안개 — 가까우면 1, 멀면 0.28 */
  function fog(d, near, far) {
    var t = (d - near) / ((far - near) || 1);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return 1 - 0.72 * t;
  }
  /* 누른 곳에 중심이 가장 가까운 점, 동률이면 가장 앞의 점. 터치 여백이 이웃을 가리지 않게 한다. */
  function hitTest(items, x, y, slack) {
    var best = -1, bestD = Infinity, closest = Infinity, k, it, dx, dy, rr;
    for (k = 0; k < items.length; k++) {
      it = items[k];
      if (!it) continue;
      dx = it.x - x; dy = it.y - y; rr = it.r + slack;
      var d2 = dx * dx + dy * dy;
      if (d2 <= rr * rr && (d2 < closest || (d2 === closest && it.d < bestD))) {
        closest = d2; best = it.i; bestD = it.d;
      }
    }
    return best;
  }
  /* 너비 우선으로 max 걸음까지 — { 순번: 걸음 수 } */
  function hops(adj, start, max) {
    var dist = {}, q = [start], h = 0, u, ns, k;
    dist[start] = 0;
    while (h < q.length) {
      u = q[h++];
      if (dist[u] >= max) continue;
      ns = adj[u] || [];
      for (k = 0; k < ns.length; k++) if (dist[ns[k]] === undefined) { dist[ns[k]] = dist[u] + 1; q.push(ns[k]); }
    }
    return dist;
  }
  /* 두 점을 잇는 가장 짧은 길(너비 우선). adj[i] = [{ to, e, hyp }…] — to 이웃 순번 · e 엣지 순번 · hyp 가설 선인가.
     opts.factOnly 면 가설 선을 타지 않는다(저장소 근거만으로 이어지는 길). opts.block = { 순번: 1 } 은 지나가지 않을 점(끝점이면 닿을 수는 있다).
     → { nodes: [순번…], edges: [엣지 순번…] }, 길이 없으면 null. 길이가 같은 길이 여럿이면 adj 에 먼저 적힌 이웃을 탄다(결정론). */
  function shortestPath(adj, start, end, opts) {
    opts = opts || {};
    if (start == null || end == null || start < 0 || end < 0 || !adj[start] || !adj[end]) return null;
    if (start === end) return { nodes: [start], edges: [] };
    var prev = {}, via = {}, q = [start], h = 0, u, ns, k, nb;
    prev[start] = -1;
    while (h < q.length) {
      u = q[h++];
      ns = adj[u] || [];
      for (k = 0; k < ns.length; k++) {
        nb = ns[k];
        if (opts.factOnly && nb.hyp) continue;
        if (prev[nb.to] !== undefined) continue;
        if (opts.block && opts.block[nb.to] && nb.to !== end) continue;
        prev[nb.to] = u; via[nb.to] = nb.e;
        if (nb.to === end) {
          var nodes = [end], edges = [], at = end;
          while (prev[at] !== -1) { edges.push(via[at]); at = prev[at]; nodes.push(at); }
          return { nodes: nodes.reverse(), edges: edges.reverse() };
        }
        q.push(nb.to);
      }
    }
    return null;
  }
  /* </cz3d-core> */

  /* 색 이름 → style.css 변수(섞은 색은 color-mix 로) */
  var COLORS = {
    clear: "var(--stage-clear)", bg: "var(--card)", ink: "var(--ink)", mute: "var(--muted)", line: "var(--border-strong)",
    acc: "var(--accent)", ok: "var(--ok)", bad: "var(--bad)", warn: "var(--warn)", fig2: "var(--fig2)",
    teal: "color-mix(in srgb, var(--ok) 55%, var(--accent))",
    paper: "color-mix(in srgb, var(--muted) 62%, var(--card))",
    rose: "color-mix(in srgb, var(--bad) 60%, var(--fig2))"
  };

  function create(canvas, opt) {
    opt = opt || {};
    var ctx = canvas.getContext("2d"), host = canvas.parentNode;
    var probe = document.createElement("span");
    probe.style.display = "none";
    host.appendChild(probe);
    var pal = {}, font = "sans-serif";
    var N = [], Ed = [], adj = [], guides = [], structural = false;
    var cur = [], from = [], to = [], on = [], tw = null;
    var cam = { q: [0, 0, 0, 1], c: [0, 0, 0], dist: 560, f: 560, zoom: 1, pan: [0, 0] }, camTw = null, homeQ = [0, 0, 0, 1];
    var W = 300, H = 300, dpr = 1, R = 160, fitR = R;
    var sel = -1, hover = -1, dist = null, matches = null, marks = null, path = null;
    var raf = 0, scr = [];
    var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var spin = studioMotion(rotate, request);
    function readPalette() {
      Object.keys(COLORS).forEach(function (k) { probe.style.color = COLORS[k]; pal[k] = getComputedStyle(probe).color; });
      font = getComputedStyle(document.body).fontFamily || "sans-serif";
    }
    function request() { if (!raf) raf = requestAnimationFrame(draw); }
    function fitZoom() { return Math.min(W, H) / 2 / (fitR * 1.12); }
    function resize() {
      var r = canvas.getBoundingClientRect(), previous = fitZoom();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      // 회전·확대 중 가로세로가 바뀌어도 같은 시점과 화면 대비 확대 비율을 유지한다.
      var factor = fitZoom() / previous;
      function scale(c) {
        c.zoom *= factor;
        c.pan = [c.pan[0] * factor, c.pan[1] * factor];
      }
      if (!canvas.dataset.sized) cam.zoom = fitZoom();
      else {
        scale(cam);
        if (camTw) { scale(camTw.a); scale(camTw.b); }
      }
      canvas.dataset.sized = "1";
      request();
    }

    function shape(kind, x, y, r) {
      ctx.beginPath();
      if (kind === "diamond") {
        ctx.moveTo(x, y - r * 1.25); ctx.lineTo(x + r * 1.25, y); ctx.lineTo(x, y + r * 1.25); ctx.lineTo(x - r * 1.25, y); ctx.closePath(); ctx.fill();
      } else if (kind === "square") {
        ctx.rect(x - r, y - r, r * 2, r * 2); ctx.fill();
      } else if (kind === "ring") {
        ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = Math.max(1.4, r * 0.34); ctx.strokeStyle = ctx.fillStyle; ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, Math.max(1, r * 0.36), 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        if (kind === "star") {                         // 랜드마크 — 바깥 테
          ctx.beginPath(); ctx.arc(x, y, r + 2.2, 0, Math.PI * 2); ctx.lineWidth = 1; ctx.strokeStyle = pal.warn; ctx.stroke();
        }
      }
    }
    var boxes = [];                                       // 이번 장면에 이미 놓은 이름표 자리 — 겹치면 건너뛴다
    function label(text, x, y, size, bold, alpha, color, center, force) {
      ctx.font = (bold ? "600 " : "") + size + "px " + font;
      var w = ctx.measureText(text).width, x0 = center ? x - w / 2 : x, y0 = y - size * 0.62, k, b;
      if (center) {
        // 좁은 화면의 양 끝에서 과목명이 잘리지 않게 위치를 맞춘 뒤 겹침을 검사한다.
        if (x < 0 || x > W || y < 0 || y > H || w > W - 12) return;
        x0 = Math.max(6, Math.min(W - w - 6, x0));
        x = x0 + w / 2;
      }
      if (!center && x >= 0 && x <= W && x0 + w > W - 5) {
        if (x - w > 22) x0 = x = x - w - 22;
        else if (force) { x0 = x = Math.max(5, W - w - 5); y += size + 7; y0 += size + 7; }
        else return;
      }
      if (center || force && y >= 0 && y <= H) {
        y = Math.max(size, Math.min(H - size, y));
        y0 = y - size * 0.62;
      }
      if (!force) {
        for (k = 0; k < boxes.length; k++) {
          b = boxes[k];
          if (x0 < b[0] + b[2] + 3 && x0 + w + 3 > b[0] && y0 < b[1] + b[3] + 1 && y0 + size * 1.24 + 1 > b[1]) return;
        }
      }
      boxes.push([x0, y0, w, size * 1.24]);
      ctx.globalAlpha = alpha; ctx.textAlign = center ? "center" : "left";
      ctx.lineJoin = "round"; ctx.lineWidth = 3.2; ctx.strokeStyle = pal.bg;
      ctx.strokeText(text, x, y); ctx.fillStyle = color || pal.ink; ctx.fillText(text, x, y);
    }

    function draw() {
      raf = 0;
      var now = performance.now(), moving = false, i, k, t;
      if (tw) {
        t = ease((now - tw.t0) / tw.ms);
        for (i = 0; i < cur.length; i++) {
          cur[i] = [from[i][0] + (to[i][0] - from[i][0]) * t, from[i][1] + (to[i][1] - from[i][1]) * t, from[i][2] + (to[i][2] - from[i][2]) * t];
        }
        if (t >= 1) tw = null; else moving = true;
      }
      if (camTw) {
        t = ease((now - camTw.t0) / camTw.ms);
        var A = camTw.a, B = camTw.b;
        cam.c = [A.c[0] + (B.c[0] - A.c[0]) * t, A.c[1] + (B.c[1] - A.c[1]) * t, A.c[2] + (B.c[2] - A.c[2]) * t];
        cam.zoom = A.zoom + (B.zoom - A.zoom) * t;
        cam.pan = [A.pan[0] + (B.pan[0] - A.pan[0]) * t, A.pan[1] + (B.pan[1] - A.pan[1]) * t];
        cam.q = qLerp(A.q, B.q, t);
        if (t >= 1) camTw = null; else moving = true;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var near = cam.dist - R, far = cam.dist + R;
      scr.length = N.length;
      for (i = 0; i < N.length; i++) scr[i] = on[i] ? project(cur[i], cam, W, H) : null;
      var hasSel = sel >= 0 && !!dist && on[sel];

      // 길잡이 선(층의 테 · 렌즈 축)
      ctx.setLineDash([]);
      for (k = 0; k < guides.length; k++) {
        var g = guides[k], pts = g.pts || [], prev = null, first = null, p;
        ctx.globalAlpha = g.pole ? 0.38 : 0.5; ctx.strokeStyle = g.pole ? pal.fig2 : pal.line; ctx.lineWidth = 1;
        ctx.beginPath();
        for (i = 0; i < pts.length; i++) {
          p = project(pts[i], cam, W, H);
          if (!p) { prev = null; continue; }
          if (prev) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
          if (!first) first = p;
          prev = p;
        }
        if (g.closed && first && prev) ctx.lineTo(first.x, first.y);
        ctx.stroke();
      }

      // 엣지
      var pulses = [];
      for (k = 0; k < Ed.length; k++) {
        var e = Ed[k], a = scr[e.a], b = scr[e.b];
        if (!a || !b) continue;
        var al = e.hyp ? 0.5 : 0.2, lw = e.hyp ? 1.1 : 0.8;
        if (hasSel) {
          var da = dist[e.a], db = dist[e.b];
          if (e.a === sel || e.b === sel) { al = 0.95; lw = 1.8; }
          else if (da !== undefined && db !== undefined) al = 0.3;
          else al = 0.035;
        } else if (matches) {
          al = matches[e.a] && matches[e.b] ? 0.5 : 0.04;
        }
        var onPath = path && path.e[k];
        if (path && !onPath) al = Math.min(al, 0.06);
        ctx.globalAlpha = onPath ? 1 : al * fog((a.d + b.d) / 2, near, far);
        ctx.strokeStyle = onPath ? pal.acc : e.principle ? pal.fig2 : e.hyp ? pal.warn : pal.mute;
        ctx.lineWidth = onPath ? 2.8 : lw;
        ctx.setLineDash(e.principle ? [2, 4] : e.hyp ? [5, 4] : []);
        ctx.beginPath(); ctx.moveTo(a.x, a.y);
        if (onPath || e.hyp || e.a === sel || e.b === sel) {
          var bend = (k % 2 ? -1 : 1) * (e.hyp ? 0.16 : 0.09);
          if (onPath) {
            var len = Math.hypot(b.x - a.x, b.y - a.y);
            if (len) bend = Math.sign(bend) * Math.max(Math.abs(bend), 24 / len);
          }
          var cx = (a.x + b.x) / 2 - (b.y - a.y) * bend, cy = (a.y + b.y) / 2 + (b.x - a.x) * bend;
          ctx.quadraticCurveTo(cx, cy, b.x, b.y); ctx.stroke();
          if (onPath && !reduce) {
            // 양 끝을 잇는 순서는 저장된 엣지 방향과 다를 수 있다.
            var pulse = (now / 1600) % 1;
            if (path.e[k] < 0) pulse = 1 - pulse;
            var u = 1 - pulse;
            pulses.push([u*u*a.x + 2*u*pulse*cx + pulse*pulse*b.x, u*u*a.y + 2*u*pulse*cy + pulse*pulse*b.y]);
            moving = true;
          }
        } else { ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      ctx.setLineDash([]);

      // 분석 강조선은 실제 엣지 목록이나 최단 경로에 넣지 않는다.
      if (path && path.overlay && path.list.every(function (j) { return scr[j]; })) {
        ctx.save();
        ctx.globalAlpha = 1; ctx.strokeStyle = ctx.fillStyle = pal.warn; ctx.lineWidth = 2.8;
        ctx.setLineDash(path.overlay === "research_gap" ? [2,6] : [7,5]);
        ctx.beginPath();
        path.list.forEach(function (j,k) {
          if (k) ctx.lineTo(scr[j].x,scr[j].y);
          else ctx.moveTo(scr[j].x,scr[j].y);
        });
        ctx.stroke();
        if (path.list.length === 2) {
          var pa = scr[path.list[0]], pc = scr[path.list[1]];
          ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(path.overlay === "research_gap" ? "? 연결점 없음" : "가설 ?",(pa.x+pc.x)/2,(pa.y+pc.y)/2-6);
        }
        ctx.restore();
      }
      // 노드(먼 것부터)
      var order = [];
      for (i = 0; i < N.length; i++) if (scr[i]) order.push(i);
      order.sort(function (x, y) { return scr[y].d - scr[x].d; });
      for (k = 0; k < order.length; k++) {
        i = order[k];
        var n = N[i], s = scr[i], size = s.s;
        if (structural && size > 2) size = 2 + 2 * (1 - Math.exp(-(size-2)/5));
        var rr = Math.max(n.big ? 3.2 : 1.5, n.r * size), na = fog(s.d, near, far), strong = true;
        if (hasSel) strong = dist[i] !== undefined; else if (matches) strong = !!matches[i];
        var inPath = path && path.n[i];
        if (path) strong = !!inPath || i === sel;
        if (inPath) na = 1; else if (!strong) na *= 0.14; else if (hasSel && dist[i] === 2) na *= 0.62;
        s.r = rr; s.i = i;
        var mk = marks && marks[i];
        if (strong && (n.core || i === sel || mk)) {
          var radius = rr + (mk || i === sel ? 16 : 6);
          var glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, radius);
          glow.addColorStop(0, pal[mk ? mk.c : n.c] || pal.acc);
          glow.addColorStop(1, pal.clear);
          ctx.globalAlpha = na * (mk || i === sel ? 0.64 : 0.28);
          ctx.fillStyle = glow; ctx.fillRect(s.x-radius, s.y-radius, radius*2, radius*2);
        }
        ctx.globalAlpha = na;
        ctx.fillStyle = pal[n.c] || pal.mute;
        shape(n.shape, s.x, s.y, rr);
        if (n.debut) {
          // 연도 상한에서 추가된 논문. 재생을 멈춰도 읽히는 고정 테를 쓴다.
          ctx.globalAlpha = strong ? 0.8 : 0.25;
          ctx.strokeStyle = n.shape === "star" ? pal.warn : pal.acc;
          ctx.lineWidth = n.shape === "star" ? 2.3 : 1.3;
          ctx.beginPath(); ctx.arc(s.x, s.y, rr + 4, 0, Math.PI * 2); ctx.stroke();
        }
        if (mk) {                                         // 오답 · 복습 후광 — 한 겹(오답 · 복습 도래) · 두 겹(확신한 오답), 옆의 수 = 받치는 오답 단원
          ctx.globalAlpha = strong ? 1 : 0.32;
          ctx.strokeStyle = pal[mk.c] || pal.bad; ctx.lineWidth = 1.7;
          ctx.beginPath(); ctx.arc(s.x, s.y, rr + 3.4, 0, Math.PI * 2); ctx.stroke();
          if (mk.ring === 2) { ctx.beginPath(); ctx.arc(s.x, s.y, rr + 6.8, 0, Math.PI * 2); ctx.stroke(); }
          if (mk.badge) {
            var bx = s.x + rr + 6, by = s.y - rr - 6;
            ctx.fillStyle = pal[mk.c] || pal.bad;
            ctx.beginPath(); ctx.arc(bx, by, 6.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = pal.bg; ctx.font = "600 9px " + font; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText(String(mk.badge), bx, by + 0.5);
            ctx.textAlign = "left";
          }
        }
        if (inPath && i !== sel) {
          ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(s.x, s.y, rr + 3.6, 0, Math.PI * 2);
          ctx.lineWidth = 1.8; ctx.strokeStyle = pal.acc; ctx.stroke();
        }
        if (i === sel || i === hover) {
          ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(s.x, s.y, rr + (i === sel ? 4.5 : 3), 0, Math.PI * 2);
          ctx.lineWidth = i === sel ? 2 : 1.2; ctx.strokeStyle = pal.acc; ctx.stroke();
        }
      }

      // 짧은 경로에서도 방향 점이 두 노드의 테에 가리지 않도록 마지막에 올린다.
      ctx.globalAlpha = 1; ctx.fillStyle = pal.ink; ctx.strokeStyle = pal.bg; ctx.lineWidth = 1;
      for (k = 0; k < pulses.length; k++) {
        ctx.beginPath(); ctx.arc(pulses[k][0], pulses[k][1], 3, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }

      // 이름표 — 길잡이 · 큰 점 · 고른 점과 한 걸음 이웃 · 찾은 점
      ctx.textBaseline = "middle";
      boxes.length = 0;
      var want = [], seen = {}, cap = 0;
      function push(j, size, bold) { if (j >= 0 && scr[j] && !seen[j]) { seen[j] = 1; want.push([j, size, bold]); } }
      push(sel, 13, true); push(hover, 12, true);
      if (path) for (i = 0; i < path.list.length; i++) push(path.list[i], 12, true);
      for (i = 0; i < N.length; i++) if (N[i].big && !structural) push(i, 12, true);
      if (hasSel) {
        for (k = order.length - 1; k >= 0 && cap < 16; k--) if (dist[order[k]] === 1 && !seen[order[k]]) { push(order[k], 11, false); cap++; }
      } else if (matches) {
        for (k = order.length - 1; k >= 0 && cap < 10; k--) if (matches[order[k]] && !seen[order[k]]) { push(order[k], 11, false); cap++; }
      }
      for (k = 0; k < want.length; k++) {                  // 고른 점 → 가리킨 점 → 큰 점 → 이웃 순으로 자리를 잡는다
        i = want[k][0];
        if (!N[i].label) continue;
        label(N[i].label, scr[i].x + scr[i].r + 5, scr[i].y, want[k][1], want[k][2], 1, null, false, i === sel || i === hover || !!(path && path.n[i]));
      }
      for (k = 0; k < guides.length; k++) {
        if (!guides[k].label || !guides[k].at) continue;
        var gp = project(guides[k].at, cam, W, H);
        var pole = guides[k].pole;
        if (gp) label(guides[k].label, gp.x, gp.y, pole ? 12 : 11, !!pole, hasSel ? 0.55 : 0.9, pole ? pal.ink : pal.mute, true, false);
      }
      ctx.textAlign = "left";
      ctx.globalAlpha = 1;
      if (moving) request();
    }

    /* ── 조작 ── */
    function at(e) { var r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function pick(x, y, slack) { return hitTest(scr, x, y, slack); }
    function zoomAt(k, x, y) {
      camTw = null;
      var z = Math.min(fitZoom() * 40, Math.max(fitZoom() * 0.35, cam.zoom * k)), f = z / cam.zoom;
      cam.pan = [(x - W / 2) - ((x - W / 2) - cam.pan[0]) * f, (y - H / 2) - ((y - H / 2) - cam.pan[1]) * f];
      cam.zoom = z;
    }
    function rotate(dx, dy) { cam.q = qNorm(qMul(qMul(qAxis([0, 1, 0], dx), qAxis([1, 0, 0], dy)), cam.q)); }
    var ptr = {}, drag = null, pinch = null, cooldown = 0;
    function ptrIds() { return Object.keys(ptr); }
    canvas.addEventListener("pointerdown", function (e) {
      var p = at(e);
      spin.stop();
      if (opt.onHover) opt.onHover(-1);
      hover = -1;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 일부 브라우저 */ }
      ptr[e.pointerId] = p;
      camTw = null;
      var ids = ptrIds();
      if (ids.length === 2) {
        var a = ptr[ids[0]], b = ptr[ids[1]];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2 };
        drag = null;
      } else if (ids.length === 1) {
        drag = { x: p[0], y: p[1], moved: 0, pan: e.button === 2 || e.shiftKey, t: performance.now(), touch: e.pointerType === "touch" };
      }
    });
    canvas.addEventListener("pointermove", function (e) {
      var p = at(e);
      if (ptr[e.pointerId] === undefined) {                    // 누르지 않은 마우스 — 가리킨 점
        var h = pick(p[0], p[1], 7);
        if (h !== hover) { hover = h; canvas.style.cursor = h >= 0 ? "pointer" : "grab"; request(); }
        if (opt.onHover) opt.onHover(h, p);
        return;
      }
      ptr[e.pointerId] = p;
      var ids = ptrIds();
      if (pinch && ids.length === 2) {
        var a = ptr[ids[0]], b = ptr[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        zoomAt(d / pinch.d, mx, my);
        cam.pan = [cam.pan[0] + mx - pinch.mx, cam.pan[1] + my - pinch.my];
        pinch = { d: d, mx: mx, my: my };
        request();
      } else if (drag) {
        var dx = p[0] - drag.x, dy = p[1] - drag.y;
        drag.x = p[0]; drag.y = p[1]; drag.moved += Math.abs(dx) + Math.abs(dy);
        if (drag.pan) cam.pan = [cam.pan[0] + dx, cam.pan[1] + dy]; else spin.drag(dx * 0.006, dy * 0.006);
        request();
      }
    });
    function release(e) {
      var was = drag, had = ptr[e.pointerId] !== undefined;
      delete ptr[e.pointerId];
      if (pinch) cooldown = performance.now() + 300;
      if (ptrIds().length < 2) pinch = null;
      if (!ptrIds().length) drag = null;
      if (had && was && !was.pan && was.moved >= 7 && e.type === "pointerup") spin.release();
      if (had && was && e.type === "pointerup" && was.moved < 7 && (!was.touch || performance.now() >= cooldown) && performance.now() - was.t < 600) {
        var p = at(e), h = pick(p[0], p[1], was.touch ? 14 : 7);
        if (opt.onSelect) opt.onSelect(h);
      }
    }
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);
    canvas.addEventListener("lostpointercapture", release);
    canvas.addEventListener("pointerleave", function () { if (hover !== -1 && !drag) { hover = -1; request(); if (opt.onHover) opt.onHover(-1); } });
    canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      var p = at(e);
      camTw = null;
      zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016)), p[0], p[1]);
      request();
    }, { passive: false });
    canvas.addEventListener("dblclick", function (e) { var p = at(e), h = pick(p[0], p[1], 7); if (h >= 0) focus(h); });
    canvas.addEventListener("keydown", function (e) {
      var k = e.key, used = true;
      if (k === "ArrowLeft") rotate(-0.12, 0); else if (k === "ArrowRight") rotate(0.12, 0);
      else if (k === "ArrowUp") rotate(0, -0.12); else if (k === "ArrowDown") rotate(0, 0.12);
      else if (k === "+" || k === "=") zoomAt(1.2, W / 2, H / 2); else if (k === "-") zoomAt(1 / 1.2, W / 2, H / 2);
      else if (k === "0") reset(); else if (k === "Escape") { if (opt.onSelect) opt.onSelect(-1); }
      else used = false;
      if (used) { e.preventDefault(); if (k.indexOf("Arrow") === 0) camTw = null; request(); }
    });

    /* ── 바깥에서 쓰는 것 ── */
    function camTo(target, ms) {
      spin.stop();
      var b = { c: target.c || cam.c, zoom: target.zoom || cam.zoom, pan: target.pan || cam.pan, q: target.q || cam.q };
      if (reduce || !ms) { cam.c = b.c; cam.zoom = b.zoom; cam.pan = b.pan; cam.q = b.q; camTw = null; }
      else camTw = { t0: performance.now(), ms: ms, a: { c: cam.c, zoom: cam.zoom, pan: cam.pan, q: cam.q }, b: b };
      request();
    }
    function focus(i) {
      if (i < 0 || !to[i]) return;
      camTo({ c: to[i].slice(), pan: [0, 0], zoom: Math.max(cam.zoom, fitZoom() * 2.4) }, 520);
    }
    function framePath(indices) {
      // 연도·설계 전환 중 사라진 경로는 프레이밍하지 않는다. 새 레이아웃의 점만 쓴다.
      if (!indices.length || indices.some(function (i) { return !to[i] || !on[i]; })) return;
      var center = [0, 0, 0], radius = 0;
      indices.forEach(function (i) {
        for (var k = 0; k < 3; k++) center[k] += to[i][k] / indices.length;
      });
      indices.forEach(function (i) {
        radius = Math.max(radius, Math.hypot(to[i][0]-center[0], to[i][1]-center[1], to[i][2]-center[2]));
      });
      var span = Math.min(W,H) * (indices.length > 2 ? 0.32 : 0.36);
      camTo({ c:center, pan:[0,0], zoom:Math.min(fitZoom() * 6, span / Math.max(1,radius)) }, 460);
    }
    function reset() { camTo({ c: [0, 0, 0], pan: [0, 0], zoom: fitZoom(), q: homeQ }, 420); }
    function setData(nodes, edges) {
      N = nodes; Ed = edges; adj = [];
      var i;
      for (i = 0; i < N.length; i++) adj.push([]);
      for (i = 0; i < Ed.length; i++) { adj[Ed[i].a].push(Ed[i].b); adj[Ed[i].b].push(Ed[i].a); }
      cur = []; to = []; on = []; from = [];
      for (i = 0; i < N.length; i++) { cur.push([0, 0, 0]); to.push([0, 0, 0]); on.push(false); }
      sel = -1; hover = -1; dist = null; marks = null; path = null;
    }
    function setLayout(pos, vis, how) {
      how = how || {};
      structural = !!how.struct;
      var i, r2 = 0, d;
      from = cur.map(function (p) { return p.slice(); });
      for (i = 0; i < N.length; i++) {
        to[i] = pos[i] || [0, 0, 0];
        if (vis[i] && !on[i]) from[i] = to[i].slice();          // 새로 보이는 점은 제자리에서 나타난다
        on[i] = !!vis[i];
        if (on[i]) { d = to[i][0] * to[i][0] + to[i][1] * to[i][1] + to[i][2] * to[i][2]; if (d > r2) r2 = d; }
      }
      R = Math.max(40, Math.sqrt(r2));
      // 안개는 외곽층까지, 초기 시점은 구조의 양극까지 담는다.
      fitR = structural && how.fitR > 0 ? how.fitR : R;
      cam.f = cam.dist = Math.max(560, R * 3.1);
      if (how.q) homeQ = how.q;
      if (reduce || !how.animate) { cur = to.map(function (p) { return p.slice(); }); tw = null; }
      else tw = { t0: performance.now(), ms: 700 };
      if (how.fit) camTo({ c: [0, 0, 0], pan: [0, 0], zoom: fitZoom(), q: how.q || cam.q }, how.animate ? 700 : 0);
      if (sel >= 0) dist = hops(visibleAdj(), sel, 2);
      request();
    }
    /* 보이는 점끼리의 이웃만 — 가려 둔 점을 건너 이어지지 않게 */
    function visibleAdj() {
      return adj.map(function (ns, i) { return on[i] ? ns.filter(function (j) { return on[j]; }) : []; });
    }
    function select(i) {
      sel = i >= 0 && i < N.length ? i : -1;
      dist = sel >= 0 ? hops(visibleAdj(), sel, 2) : null;
      request();
    }

    readPalette();
    if (typeof ResizeObserver === "function") new ResizeObserver(resize).observe(canvas);
    window.addEventListener("resize", resize);
    if (typeof MutationObserver === "function") {
      new MutationObserver(function () { readPalette(); request(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }
    resize();

    return {
      setData: setData, setLayout: setLayout, select: select, focus: focus, framePath: framePath, reset: reset,
      zoom: function (factor) { spin.stop(); zoomAt(factor, W/2, H/2); request(); },
      setNight: function (on) {
        if (host.classList.contains("is-night") === on) return;
        host.classList.toggle("is-night", on); readPalette(); request();
      },
      setGuides: function (g) { guides = g || []; request(); },
      setMatches: function (m) { matches = m; request(); },
      setMarks: function (m) { marks = m || null; request(); },
      setPath: function (p) {
        path = null;
        if (p && p.nodes && p.nodes.length) {
          path = { n: {}, e: {}, list: p.nodes.slice(), overlay:p.overlay };
          p.nodes.forEach(function (i) { path.n[i] = 1; });
          (p.edges || []).forEach(function (k, j) { path.e[k] = Ed[k].a === p.nodes[j] ? 1 : -1; });
        }
        request();
      },
      redraw: request,
      isOn: function (i) { return !!on[i]; },
      neighbors: function (i) { return i >= 0 ? hops(visibleAdj(), i, 2) : {}; }
    };
  }

  return { create: create, _core: { qMul: qMul, qAxis: qAxis, qNorm: qNorm, qRot: qRot, qLerp: qLerp, ease: ease, project: project, fog: fog, hitTest: hitTest, hops: hops, shortestPath: shortestPath } };
})();
