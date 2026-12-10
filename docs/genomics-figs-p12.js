/* genomics-figs-p12.js — 열린 문제 스레드 p01(DNA · 염색질의 위상) · p02(조립 · 범유전체 그래프)의 그림. 색은 클래스로만(genomics-figs.js 머리말). */
(function () {
  "use strict";
  var FIG = window.GENOMICS_FIGS.FIG, PI = Math.PI;

  /* ── 도우미 ─────────────────────────────────────────── */
  // 점 줄을 이어 그리되 skip[i] 가 참인 점에서 끊는다(아래로 지나는 가닥의 틈)
  function runs(S, pts, skip, cls, closed) {
    var out = "", cur = [], n = pts.length, lim = closed ? n + 1 : n;
    for (var i = 0; i < lim; i++) {
      var k = i % n;
      if (skip && skip[k]) { if (cur.length > 1) out += S.path(cur, cls); cur = []; }
      else cur.push(pts[k]);
    }
    if (cur.length > 1) out += S.path(cur, cls);
    return out;
  }
  // 닫힌 공간 곡선 f(t) → [x, y, z] 를 위에서 내려다본 매듭 그림. 엇갈린 곳마다 z 가 낮은 쪽을 끊는다.
  function knot(S, f, cx, cy, sc, cls, gap) {
    var N = 360, P = [], skip = [], count = 0, i, j, g;
    for (i = 0; i < N; i++) { var p = f(2 * PI * i / N); P.push([cx + sc * p[0], cy - sc * p[1], p[2]]); }
    for (i = 0; i < N; i++) for (j = i + 2; j < N; j++) {
      if (i === 0 && j === N - 1) continue;
      var a = P[i], b = P[(i + 1) % N], c = P[j], d = P[(j + 1) % N];
      var rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1], den = rx * sy - ry * sx;
      if (Math.abs(den) < 1e-9) continue;
      var u = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den, v = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
      if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
      count++;
      var under = (a[2] + u * (b[2] - a[2])) < (c[2] + v * (d[2] - c[2])) ? i : j;
      for (g = -gap; g <= gap + 1; g++) skip[(under + g + N) % N] = true;
    }
    return { svg: runs(S, P, skip, cls, true), n: count };
  }
  // 원호의 점들(각도는 화면 기준 도, 0 = 오른쪽, 시계 방향으로 는다)
  function arc(cx, cy, r, a0, a1) {
    var pts = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 4));
    for (var i = 0; i <= n; i++) { var a = (a0 + (a1 - a0) * i / n) * PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return pts;
  }
  // 원 하나를 그리되 gaps(도) 둘레 ±w 도를 비운다
  function ring(S, cx, cy, r, gaps, w, cls) {
    var out = "", g = gaps.slice().sort(function (x, y) { return x - y; });
    if (!g.length) return S.path(arc(cx, cy, r, 0, 360), cls);
    for (var i = 0; i < g.length; i++) {
      var from = g[i] + w, to = (i + 1 < g.length ? g[i + 1] : g[0] + 360) - w;
      out += S.path(arc(cx, cy, r, from, to), cls);
    }
    return out;
  }
  // 축 곡선 ax(t) 둘레를 turns 바퀴 도는 두 가닥(리본). skips = [[t0, t1], …] 구간은 비운다.
  function ribbon(S, ax, turns, amp, skips, clsA, clsB, phase) {
    var N = 480, A = [], B = [], sk = [], i;
    for (i = 0; i < N; i++) {
      var t = 2 * PI * i / N, p = ax(t), q = ax(t + 0.001), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
      var k = amp * Math.cos(turns * t + (phase || 0)), nx = -dy / L, ny = dx / L;
      A.push([p[0] + k * nx, p[1] + k * ny]); B.push([p[0] - k * nx, p[1] - k * ny]);
      for (var s = 0; s < skips.length; s++) if (t > skips[s][0] && t < skips[s][1]) sk[i] = true;
    }
    return runs(S, A, sk, clsA, true) + runs(S, B, sk, clsB, true);
  }
  // 두 원(마디) 사이의 화살표 — 원 둘레에서 시작해 둘레에서 끝난다. off 는 옆으로 민 거리.
  function edge(S, a, b, r, cls, off) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, ox = -uy * (off || 0), oy = ux * (off || 0);
    return S.arrow(a[0] + ux * (r + 2) + ox, a[1] + uy * (r + 2) + oy, b[0] - ux * (r + 3) + ox, b[1] - uy * (r + 3) + oy, cls);
  }
  function node(S, p, r, str, cls) { return S.circle(p[0], p[1], r, cls || "f-surface s-ink") + S.text(p[0], p[1] + 4, str, "t b", "middle"); }
  // 사다리 꼴 이중나선(가로) — x0~x1, 두 가닥 y1 · y2, 가로대는 gap 구간 밖에만
  function ladderH(S, x0, x1, y1, y2, cls, cut1, cut2) {
    var out = "", x;
    for (x = x0 + 8; x < x1 - 4; x += 14) if (!(cut2 && x > cut2[0] - 3 && x < cut2[1] + 3)) out += S.line(x, y1, x, y2, "s-mute");
    function strand(y, cut) { return cut ? S.line(x0, y, cut[0], y, cls) + S.line(cut[1], y, x1, y, cls) : S.line(x0, y, x1, y, cls); }
    return out + strand(y1, cut1) + strand(y2, cut2);
  }

  /* ══ p01 — DNA · 염색질의 위상 ══════════════════════════ */

  FIG("p01-lk-tw-wr", {
    title: "연결수 = 꼬임 + 뒤틀림", caption: "같은 연결수(Lk)를 두 가닥의 꼬임(Tw)이 받을 수도, 축의 뒤틀림(Wr)이 받을 수도 있다. 끊지 않는 한 둘의 합은 그대로다.",
    w: 640, h: 300,
    draw: function (S) {
      var out = "";
      // 왼쪽: 축은 평평한 원, 두 가닥이 많이 감는다
      out += S.text(135, 24, "꼬임이 받을 때", "t b", "middle");
      out += ribbon(S, function (t) { return [135 + 60 * Math.cos(t), 122 + 60 * Math.sin(t)]; }, 10, 6, [], "s-acc w2", "s-tag w2");
      out += S.text(135, 126, "축은 평평하다", "t-m t-s", "middle");
      out += S.text(135, 210, "두 가닥이 많이 감긴다 — 꼬임수 Tw 가 크다", "t", "middle");
      // 오른쪽: 축이 스스로 엇갈린다(초나선), 두 가닥은 덜 감는다
      out += S.text(490, 24, "뒤틀림이 받을 때", "t b", "middle");
      var ax = function (t) { return [490 + 96 * Math.sin(t), 118 + 50 * Math.sin(2 * t)]; }, d = 0.09;
      out += ribbon(S, ax, 7, 6, [[PI - d, PI + d]], "s-acc w2", "s-tag w2");
      out += S.text(490, 188, "축이 스스로 엇갈린다(초나선)", "t-m t-s", "middle");
      out += S.text(490, 210, "뒤틀림수 Wr 이 생기고, 그만큼 꼬임이 풀린다", "t", "middle");
      // 가운데: 등식
      out += S.text(290, 96, "Lk = Tw + Wr", "t-l", "middle");
      out += S.arrow(258, 122, 210, 122, "s-mute") + S.arrow(322, 122, 380, 122, "s-mute");
      out += S.text(290, 126, "같은 Lk", "t-a b", "middle");
      out += S.text(290, 148, "끊지 않으면", "t-m t-s", "middle") + S.text(290, 162, "Lk 는 그대로", "t-m t-s", "middle");
      // 아래: 본문의 손 계산
      out += S.rect(40, 232, 560, 52, "f-soft s-acc", 8);
      out += S.text(320, 253, "본문의 예 — 이완 상태 Lk = 200, 효소가 12 줄여 Lk = 188", "t", "middle");
      out += S.text(320, 273, "188 = Tw 197 + Wr (−9)   ← 줄어든 12 를 꼬임이 3, 뒤틀림이 9 받았다", "t b", "middle");
      return out;
    }
  });

  FIG("p01-link-sign", {
    title: "엇갈린 곳의 부호로 세는 연결수", caption: "두 고리가 엇갈린 곳마다 +1 이나 −1 을 매기고, 합을 2 로 나눈다. 걸린 고리는 1, 겹쳐 그렸을 뿐인 고리는 0 이다.",
    w: 640, h: 262,
    draw: function (S) {
      var out = "", r = 52, d = 30, th = Math.acos(d / r) * 180 / PI, h = Math.sqrt(r * r - d * d), cy = 118;
      function pair(cx, linked) {
        var o = "";
        // A(왼쪽 고리)는 위 엇갈림에서 늘 위로 지난다. 아래 엇갈림에서는 걸린 그림이면 B 가 위, 아니면 A 가 위.
        o += ring(S, cx - d, cy, r, linked ? [th] : [], 9, "s-acc w2");
        o += ring(S, cx + d, cy, r, linked ? [-(180 - th)] : [-(180 - th), 180 - th], 9, "s-tag w2");
        // 방향(둘 다 반시계)
        o += S.arrow(cx - d - r, cy - 6, cx - d - r, cy + 6, "s-acc w2") + S.arrow(cx + d + r, cy + 6, cx + d + r, cy - 6, "s-tag w2");
        o += S.text(cx, cy - h - 12, "+1", "t-ok b", "middle");
        o += S.text(cx, cy + h + 22, linked ? "+1" : "−1", linked ? "t-ok b" : "t-bad b", "middle");
        return o;
      }
      out += S.text(170, 24, "사슬처럼 걸린 두 고리", "t b", "middle") + pair(170, true);
      out += S.text(170, 212, "(1 + 1) / 2 = 1", "t-l", "middle") + S.text(170, 232, "끊지 않고는 빠지지 않는다", "t-m", "middle");
      out += S.line(320, 14, 320, 240, "s-mute dash");
      out += S.text(470, 24, "떨어진 두 고리를 겹쳐 그린 것", "t b", "middle") + pair(470, false);
      out += S.text(470, 212, "(1 − 1) / 2 = 0", "t-l", "middle") + S.text(470, 232, "그냥 떼어진다", "t-m", "middle");
      out += S.text(320, 254, "가닥이 끊겨 보이는 쪽이 아래로 지나는 고리다", "t-m t-s", "middle");
      return out;
    }
  });

  FIG("p01-knots", {
    title: "매듭 셋과 엇갈린 수", caption: "풀린 고리, 세잎 매듭, 8자 매듭. 끊지 않고는 서로 옮길 수 없다. 가닥이 끊겨 보이는 곳이 아래로 지나는 곳이다.",
    w: 640, h: 236,
    draw: function (S) {
      var out = "";
      out += S.path(arc(110, 104, 56, 0, 360), "s-acc w2");
      var tre = knot(S, function (t) { return [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t), -Math.sin(3 * t)]; }, 320, 92, 23, "s-acc w2", 5);
      var fig8 = knot(S, function (t) { return [(2 + Math.cos(2 * t)) * Math.cos(3 * t), (2 + Math.cos(2 * t)) * Math.sin(3 * t), Math.sin(4 * t)]; }, 530, 104, 21, "s-acc w2", 5);
      out += tre.svg + fig8.svg;
      out += S.text(110, 198, "풀린 고리", "t b", "middle") + S.text(110, 216, "엇갈림 0", "t-m", "middle");
      out += S.text(320, 198, "세잎 매듭", "t b", "middle") + S.text(320, 216, "엇갈림 " + tre.n, "t-m", "middle");
      out += S.text(530, 198, "8자 매듭", "t b", "middle") + S.text(530, 216, "엇갈림 " + fig8.n, "t-m", "middle");
      return out;
    }
  });

  FIG("p01-topoisomerase", {
    title: "끊어서 연결수를 바꾸는 효소", caption: "제1형은 한 가닥만, 제2형은 두 가닥을 모두 끊고 다른 이중나선을 통과시킨다. 약은 효소가 끊고 붙잡은 그 순간을 가둔다.",
    w: 640, h: 292,
    draw: function (S) {
      var out = "";
      out += S.line(320, 14, 320, 280, "s-mute dash");
      // 제1형
      out += S.text(165, 24, "제1형", "t-l", "middle") + S.text(165, 42, "한 가닥을 끊는다", "t-m", "middle");
      out += ladderH(S, 50, 280, 86, 106, "s-acc w2", [154, 176], null);
      out += S.line(154, 79, 154, 93, "s-bad w2") + S.line(176, 79, 176, 93, "s-bad w2");
      out += S.text(165, 70, "끊은 한 가닥", "t-bad", "middle") + S.text(165, 126, "다른 가닥은 그대로", "t-m t-s", "middle");
      out += S.arrow(165, 136, 165, 156, "s-mute w2");
      out += S.box(75, 160, 180, 30, "연결수가 1 단위로 바뀐다", "f-soft s-acc", "t b");
      // 제2형
      out += S.text(475, 24, "제2형", "t-l", "middle") + S.text(475, 42, "두 가닥을 모두 끊는다", "t-m", "middle");
      out += ladderH(S, 360, 590, 86, 106, "s-acc w2", [458, 492], [458, 492]);
      out += S.line(458, 79, 458, 113, "s-bad w2") + S.line(492, 79, 492, 113, "s-bad w2");
      for (var y = 60; y < 140; y += 12) out += S.line(469, y, 481, y, "s-mute");
      out += S.line(469, 54, 469, 142, "s-tag w2") + S.line(481, 54, 481, 142, "s-tag w2");
      out += S.arrow(475, 142, 475, 156, "s-tag w2");
      out += S.text(402, 70, "두 가닥을 끊은 틈", "t-bad", "middle") + S.text(556, 70, "통과하는 다른 이중나선", "t-tag", "middle");
      out += S.box(385, 160, 180, 30, "연결수가 2 씩 바뀐다", "f-soft s-acc", "t b");
      out += S.text(475, 208, "매듭을 묶거나 풀고, 걸린 두 고리를 떼어 낸다", "t t-s", "middle");
      // 약
      out += S.line(40, 222, 300, 222, "s-mute") + S.line(340, 222, 600, 222, "s-mute");
      out += S.text(165, 240, "끊은 채로 가두는 약", "t-m t-s", "middle") + S.text(475, 240, "끊은 채로 가두는 약", "t-m t-s", "middle");
      out += S.text(165, 258, "캄프토테신 계열 → 사람의 제1형", "t", "middle");
      out += S.text(475, 258, "에토포시드, 안트라사이클린 → 사람의 제2형", "t", "middle");
      out += S.text(475, 276, "퀴놀론 → 세균의 자이레이스와 Topo IV", "t", "middle");
      return out;
    }
  });

  FIG("p01-loop-extrusion", {
    title: "고리 압출", caption: "코헤신이 염색질 실을 고리로 밀어내다가, 서로 마주 보는 방향의 CTCF 자리에서 멈춘다. 그렇게 닫힌 고리 안쪽이 한 구역(TAD)이 된다.",
    w: 640, h: 262,
    draw: function (S) {
      var out = "", by = 190, bx = [110, 320, 530], H = [26, 60, 98], W = [20, 44, 66], ct = [68, 44, 25];
      var head = ["① 코헤신이 앉는다", "② 고리가 자란다", "③ 마주 보는 CTCF 에서 멈춘다"];
      bx.forEach(function (x, i) {
        out += S.text(x, 24, head[i], "t b", "middle");
        out += S.line(x - 90, by, x - 5, by, "s-ink w2") + S.line(x + 5, by, x + 90, by, "s-ink w2");
        var cy = by - H[i] / 0.75;
        out += S.d("M" + (x - 5) + " " + by + " C " + (x - 5 - W[i]) + " " + cy + ", " + (x + 5 + W[i]) + " " + cy + ", " + (x + 5) + " " + by, "s-ink w2");
        out += S.ellipse(x, by - 3, 13, 7, "f-none s-acc w2");
        // CTCF — 세모의 뾰족한 쪽이 방향
        var l = x - ct[i], r = x + ct[i];
        out += S.path([[l - 6, by - 8], [l - 6, by + 8], [l + 7, by]], "f-tag", true) + S.path([[r + 6, by - 8], [r + 6, by + 8], [r - 7, by]], "f-tag", true);
      });
      out += S.text(110 - 68, 214, "CTCF", "t-tag t-s", "middle") + S.text(110 + 68, 214, "CTCF", "t-tag t-s", "middle") + S.text(110, 214, "코헤신", "t-a t-s", "middle");
      out += S.arrow(320 - 84, 206, 320 - 58, 206, "s-acc") + S.arrow(320 + 84, 206, 320 + 58, 206, "s-acc");
      out += S.text(320, 226, "실이 고리 안으로 들어간다", "t-m t-s", "middle");
      out += S.text(530, 122, "TAD", "t-a b", "middle");
      out += S.text(530, 214, "마주 본 CTCF 한 쌍", "t-tag t-s", "middle");
      out += S.arrow(204, 130, 226, 130, "s-mute w2") + S.arrow(414, 130, 436, 130, "s-mute w2");
      out += S.text(320, 250, "세모의 뾰족한 쪽 = CTCF 결합 서열의 방향", "t-m t-s", "middle");
      return out;
    }
  });

  FIG("p01-boundary-loss", {
    title: "경계가 깨질 때", caption: "경계가 있으면 인핸서는 제 구역의 유전자만 만난다. 경계가 깨지면 이웃 구역의 유전자까지 닿아 엉뚱한 곳에서 켠다.",
    w: 640, h: 250,
    draw: function (S) {
      var out = "", by = 170;
      function panel(ox, broken) {
        var o = "", ex = ox + 105, ga = ox + 45, gb = ox + 207;
        if (!broken) {
          o += S.path([[ox + 10, by], [ox + 75, by - 46], [ox + 140, by]], "f-acc o2 s-mute", true);
          o += S.path([[ox + 140, by], [ox + 207, by - 47], [ox + 275, by]], "f-tag o2 s-mute", true);
          o += S.text(ox + 75, by - 54, "구역 1", "t-m t-s", "middle") + S.text(ox + 207, by - 55, "구역 2", "t-m t-s", "middle");
        } else {
          o += S.path([[ox + 10, by], [ox + 142, by - 92], [ox + 275, by]], "f-bad o2 s-mute", true);
          o += S.text(ox + 142, by - 100, "합쳐진 구역", "t-m t-s", "middle");
        }
        o += S.line(ox, by, ox + 285, by, "s-ink w2");
        // 만남
        o += S.d("M" + ex + " " + (by - 8) + " Q " + ((ex + ga) / 2) + " " + (by - 50) + " " + ga + " " + (by - 8), "s-ok w2");
        o += S.d("M" + ex + " " + (by - 8) + " Q " + ((ex + gb) / 2) + " " + (by - 60) + " " + gb + " " + (by - 8), broken ? "s-bad w2" : "s-mute dash");
        if (!broken) {
          var xx = ox + 140, xy = by - 31.5;
          o += S.line(xx - 5, xy - 5, xx + 5, xy + 5, "s-bad w2") + S.line(xx - 5, xy + 5, xx + 5, xy - 5, "s-bad w2");
          o += S.rect(ox + 137, by - 13, 6, 26, "f-tag");
        } else {
          o += S.rect(ox + 136, by - 14, 8, 28, "f-none s-bad dash");
        }
        o += S.rect(ga - 15, by - 7, 30, 14, "f-ok", 3) + S.circle(ex, by, 7, "f-acc") + S.rect(gb - 17, by - 7, 34, 14, broken ? "f-bad" : "f-mute", 3);
        o += S.text(ga, by + 26, "유전자 A", "t t-s", "middle") + S.text(ex, by + 26, "인핸서", "t-a t-s", "middle") + S.text(gb, by + 26, "유전자 B", broken ? "t-bad t-s" : "t t-s", "middle");
        o += S.text(ox + 140, by + 42, broken ? "깨진 경계" : "경계(CTCF)", broken ? "t-bad t-s" : "t-tag t-s", "middle");
        return o;
      }
      out += S.text(162, 24, "경계가 온전할 때", "t b", "middle") + panel(20, false);
      out += S.text(162, 236, "인핸서는 같은 구역의 유전자 A 만 만난다", "t-ok", "middle");
      out += S.line(320, 14, 320, 240, "s-mute dash");
      out += S.text(477, 24, "경계가 깨졌을 때", "t b", "middle") + panel(335, true);
      out += S.text(477, 236, "인핸서가 이웃 유전자 B 까지 닿는다", "t-bad", "middle");
      return out;
    }
  });

  /* ══ p02 — 조립 · 범유전체 그래프 ═══════════════════════ */

  FIG("p02-euler-hamilton", {
    title: "조각을 마디로, 조각을 변으로", caption: "같은 조각 넷을 마디에 두면 마디를 한 번씩 지나는 길(해밀턴)을, 변에 두면 변을 한 번씩 지나는 길(오일러)을 찾게 된다.",
    w: 640, h: 262,
    draw: function (S) {
      var out = "", i;
      out += S.text(320, 22, "ACGTCG 의 3글자 조각: ACG, CGT, GTC, TCG", "t", "middle");
      out += S.line(320, 34, 320, 250, "s-mute dash");
      // 왼쪽 — 겹침 그래프
      out += S.text(160, 54, "조각이 마디 — 겹침 그래프", "t b", "middle");
      var xs = [22, 96, 170, 244], km = ["ACG", "CGT", "GTC", "TCG"];
      for (i = 0; i < 4; i++) out += S.box(xs[i], 96, 52, 26, km[i], "f-surface s-ink", "t b");
      for (i = 0; i < 3; i++) out += S.arrow(xs[i] + 54, 109, xs[i + 1] - 2, 109, "s-ok w2") + S.text(xs[i] + 63, 90, "①②③".charAt(i), "t-ok t-s", "middle");
      out += S.d("M270 124 C 270 168, 122 168, 122 134", "s-mute dash") + S.arrow(122, 136, 122, 124, "s-mute");
      out += S.text(196, 176, "쓰지 않는 겹침", "t-m t-s", "middle");
      out += S.text(160, 208, "모든 마디를 한 번씩 = 해밀턴 경로", "t b", "middle");
      out += S.text(160, 228, "마디마다 세는 조건이 알려져 있지 않다", "t-bad t-s", "middle");
      out += S.text(160, 244, "NP-완전", "t-bad t-s", "middle");
      // 오른쪽 — 드브루인 그래프
      out += S.text(480, 54, "조각이 변 — 드브루인 그래프", "t b", "middle");
      var AC = [372, 113], CG = [452, 113], GT = [566, 84], TC = [566, 154], R = 16;
      out += edge(S, AC, CG, R, "s-ok w2") + edge(S, CG, GT, R, "s-ok w2") + edge(S, GT, TC, R, "s-ok w2") + edge(S, TC, CG, R, "s-ok w2");
      out += node(S, AC, R, "AC") + node(S, CG, R, "CG", "f-warn o3 s-warn") + node(S, GT, R, "GT") + node(S, TC, R, "TC");
      out += S.text(412, 104, "① ACG", "t-ok t-s", "middle") + S.text(500, 86, "② CGT", "t-ok t-s", "middle");
      out += S.text(588, 123, "③ GTC", "t-ok t-s", "start") + S.text(500, 152, "④ TCG", "t-ok t-s", "middle");
      out += S.line(452, 131, 452, 168, "s-warn") + S.text(452, 182, "마디 CG 는 두 번 지난다", "t-warn t-s", "middle");
      out += S.text(480, 208, "모든 변을 한 번씩 = 오일러 경로", "t b", "middle");
      out += S.text(480, 228, "마디마다 세어 보면 있는지 안다", "t-ok t-s", "middle");
      out += S.text(480, 244, "변의 수에 비례하는 시간", "t-ok t-s", "middle");
      return out;
    }
  });

  var SEQ = "ACGTCGACGG";

  FIG("p02-debruijn-build", {
    title: "서열에서 드브루인 그래프로", caption: "서열을 3글자씩 한 칸씩 밀며 자른다. 조각의 앞 두 글자와 뒤 두 글자가 마디, 조각이 변이다. CG 에 변이 셋 들어오고 셋 나간다.",
    w: 640, h: 300,
    draw: function (S) {
      var out = "", i, j;
      out += S.text(124, 22, "서열을 3글자 조각으로", "t b", "middle");
      for (i = 0; i < SEQ.length; i++) out += S.text(34 + 20 * i, 48, SEQ.charAt(i), "t-l", "middle");
      for (i = 0; i <= SEQ.length - 3; i++) {
        var y = 72 + 18 * i, rep = SEQ.substr(i, 3) === "ACG";
        out += S.rect(24 + 20 * i, y - 12, 60, 16, rep ? "f-warn o3 s-warn" : "f-surface s-mute", 3);
        for (j = 0; j < 3; j++) out += S.text(34 + 20 * (i + j), y, SEQ.charAt(i + j), "t", "middle");
      }
      out += S.text(92, 76, "ACG 는 두 번 나온다", "t-warn t-s", "start");
      out += S.arrow(240, 140, 268, 140, "s-mute w2");
      // 그래프
      out += S.text(450, 22, "드브루인 그래프(k = 3)", "t b", "middle");
      var R = 16, AC = [306, 150], CG = [426, 150], TC = [404, 62], GT = [524, 72], GA = [366, 244], GG = [574, 192];
      out += edge(S, AC, CG, R, "s-warn w2", -5) + edge(S, AC, CG, R, "s-warn w2", 5);
      out += edge(S, CG, GT, R, "s-acc w2") + edge(S, GT, TC, R, "s-acc w2") + edge(S, TC, CG, R, "s-acc w2");
      out += edge(S, CG, GA, R, "s-tag w2") + edge(S, GA, AC, R, "s-tag w2");
      out += edge(S, CG, GG, R, "s-ink w2");
      out += node(S, AC, R, "AC") + node(S, CG, R, "CG", "f-warn o3 s-warn") + node(S, TC, R, "TC") + node(S, GT, R, "GT") + node(S, GA, R, "GA") + node(S, GG, R, "GG");
      out += S.text(366, 136, "ACG × 2", "t-warn t-s", "middle");
      out += S.text(488, 122, "CGT", "t-a t-s", "start") + S.text(464, 54, "GTC", "t-a t-s", "middle") + S.text(402, 110, "TCG", "t-a t-s", "end");
      out += S.text(408, 204, "CGA", "t-tag t-s", "start") + S.text(324, 204, "GAC", "t-tag t-s", "end");
      out += S.text(508, 162, "CGG", "t t-s", "middle");
      out += S.text(530, 244, "마디 CG", "t-warn b", "middle") + S.text(530, 262, "들어오는 변 3, 나가는 변 3", "t-warn t-s", "middle");
      out += S.text(450, 290, "마디 = (k−1)글자 조각, 변 = k글자 조각", "t-m t-s", "middle");
      return out;
    }
  });

  FIG("p02-repeat-fork", {
    title: "반복이 만드는 갈림길", caption: "CG 에서 T 쪽 고리와 A 쪽 고리 가운데 어느 쪽을 먼저 돌아도 모든 변을 한 번씩 지난다. 그래프만으로는 두 서열을 가릴 수 없다.",
    w: 640, h: 304,
    draw: function (S) {
      var out = "";
      function panel(cx, tFirst, seq) {
        var o = "", cy = 132, i;
        o += S.arrow(cx - 110, cy, cx - 21, cy, "s-ink w2") + S.arrow(cx + 19, cy, cx + 110, cy, "s-ink w2");
        o += S.text(cx - 66, cy - 8, "ACG", "t t-s", "middle") + S.text(cx + 64, cy - 8, "CGG", "t t-s", "middle");
        o += S.text(cx - 114, cy + 4, "시작", "t-m t-s", "end") + S.text(cx + 116, cy + 4, "끝", "t-m t-s", "start");
        o += S.d("M" + (cx - 9) + " " + (cy - 16) + " C " + (cx - 64) + " " + (cy - 96) + ", " + (cx + 64) + " " + (cy - 96) + ", " + (cx + 12) + " " + (cy - 21), "s-acc w2");
        o += S.arrow(cx + 12.5, cy - 21.6, cx + 9, cy - 16, "s-acc w2");
        o += S.d("M" + (cx + 9) + " " + (cy + 16) + " C " + (cx + 64) + " " + (cy + 96) + ", " + (cx - 64) + " " + (cy + 96) + ", " + (cx - 12) + " " + (cy + 21), "s-tag w2");
        o += S.arrow(cx - 12.5, cy + 21.6, cx - 9, cy + 16, "s-tag w2");
        o += S.circle(cx, cy, 17, "f-warn o3 s-warn") + S.text(cx, cy + 4, "CG", "t b", "middle");
        o += S.text(cx, cy - 46, "T 고리", "t-a b", "middle") + S.text(cx, cy + 54, "A 고리", "t-tag b", "middle");
        o += S.text(cx + 46, cy - 62, "CGT → GTC → TCG", "t-a t-s", "start") + S.text(cx + 46, cy + 70, "CGA → GAC → ACG", "t-tag t-s", "start");
        o += S.text(cx - 46, cy - 62, tFirst ? "① 먼저" : "② 나중", "t b", "end") + S.text(cx - 46, cy + 70, tFirst ? "② 나중" : "① 먼저", "t b", "end");
        for (i = 0; i < seq.length; i++) {
          var ch = seq.charAt(i), hot = i === 3 || i === 6;
          o += S.text(cx - 58.5 + 13 * i, 250, ch, hot ? (ch === "T" ? "t-a t-l" : "t-tag t-l") : "t-l", "middle");
        }
        return o;
      }
      out += S.text(165, 24, "길 1 — T 고리 먼저", "t b", "middle") + panel(165, true, "ACGTCGACGG") + S.text(165, 268, "원래 서열", "t-m t-s", "middle");
      out += S.line(320, 14, 320, 272, "s-mute dash");
      out += S.text(475, 24, "길 2 — A 고리 먼저", "t b", "middle") + panel(475, false, "ACGACGTCGG") + S.text(475, 268, "T 와 A 의 순서가 바뀐 서열", "t-m t-s", "middle");
      out += S.text(320, 294, "두 서열은 3글자 조각의 묶음이 완전히 같다", "t b", "middle");
      return out;
    }
  });

  FIG("p02-transitive-reduction", {
    title: "남는 변을 지운다", caption: "A 가 B 와 겹치고 B 가 C 와 겹치면, A 에서 C 로 바로 가는 변은 없어도 된다. 이렇게 지우는 것이 추이 축약이다.",
    w: 640, h: 190,
    draw: function (S) {
      var out = "", R = 15;
      out += S.text(150, 24, "읽기 셋의 겹침", "t b", "middle");
      out += S.line(90, 46, 90, 106, "s-mute dash") + S.line(160, 46, 160, 138, "s-mute dash") + S.line(140, 78, 140, 138, "s-mute dash") + S.line(210, 78, 210, 138, "s-mute dash");
      out += S.rect(40, 52, 120, 16, "f-acc o3 s-acc", 3) + S.rect(90, 84, 120, 16, "f-tag o3 s-tag", 3) + S.rect(140, 116, 120, 16, "f-ok o3 s-ok", 3);
      out += S.text(30, 64, "A", "t b", "end") + S.text(80, 96, "B", "t b", "end") + S.text(130, 128, "C", "t b", "end");
      function tri(ox, cut) {
        var A = [ox, 136], B = [ox + 55, 66], C = [ox + 110, 136], o = "";
        o += edge(S, A, B, R, cut ? "s-ok w2" : "s-ink w2") + edge(S, B, C, R, cut ? "s-ok w2" : "s-ink w2");
        o += edge(S, A, C, R, cut ? "s-mute dash" : "s-warn w2");
        o += node(S, A, R, "A") + node(S, B, R, "B") + node(S, C, R, "C");
        o += S.text(ox + 55, 158, cut ? "지운다" : "없어도 되는 변", cut ? "t-m t-s" : "t-warn t-s", "middle");
        return o;
      }
      out += S.text(355, 24, "겹침 그래프", "t b", "middle") + tri(300, false);
      out += S.arrow(440, 100, 468, 100, "s-mute w2") + S.text(454, 90, "추이 축약", "t-m t-s", "middle");
      out += S.text(555, 24, "문자열 그래프", "t b", "middle") + tri(500, true);
      return out;
    }
  });

  FIG("p02-variation-graph", {
    title: "변이 그래프", caption: "마디에 DNA 조각을 적고, 한 사람의 서열은 마디를 차례로 지나는 길이 된다. 모두가 같은 곳은 한 길로 모이고, 사람마다 다른 곳은 거품으로 갈라졌다 합쳐진다.",
    w: 640, h: 270,
    draw: function (S) {
      var out = "", cls = ["s-acc w2", "s-tag w2", "s-ok w2"], off = [-4, 0, 4];
      function seg(x1, y1, x2, y2, who) { return who.map(function (p) { return S.line(x1, y1 + off[p], x2, y2 + off[p], cls[p]); }).join(""); }
      function nd(x, w, cy, str) { return S.rect(x, cy - 13, w, 26, "f-surface s-ink", 5) + S.text(x + w / 2, cy + 4, str, "t b", "middle"); }
      var all = [0, 1, 2];
      out += seg(8, 112, 30, 112, all);
      out += seg(90, 112, 130, 76, [0, 2]) + seg(90, 112, 130, 148, [1]);
      out += seg(160, 76, 200, 112, [0, 2]) + seg(160, 148, 200, 112, [1]);
      out += seg(250, 112, 300, 76, [0, 1]) + seg(380, 76, 430, 112, [0, 1]);
      out += S.d("M250 116 C 300 166, 380 166, 430 116", cls[2]);
      out += seg(470, 112, 500, 112, all);
      out += nd(30, 60, 112, "ACGT") + nd(130, 30, 76, "A") + nd(130, 30, 148, "G") + nd(200, 50, 112, "TTC") + nd(300, 80, 76, "CAGCAG") + nd(430, 40, 112, "GA");
      out += S.text(145, 40, "거품 — 한 글자가 다르다", "t-m t-s", "middle");
      out += S.text(340, 40, "거품 — 긴 조각이 있거나 없다", "t-m t-s", "middle");
      out += S.text(60, 144, "공통 길", "t-m t-s", "middle");
      out += S.text(340, 170, "이 조각을 건너뛰는 길", "t-ok t-s", "middle");
      // 사람마다의 길
      var rows = [["사람 1", "ACGT · A · TTC · CAGCAG · GA"], ["사람 2", "ACGT · G · TTC · CAGCAG · GA"], ["사람 3", "ACGT · A · TTC · GA"]];
      rows.forEach(function (r, i) {
        var y = 206 + 22 * i;
        out += S.line(30, y - 4, 62, y - 4, cls[i]) + S.text(72, y, r[0], "t b") + S.text(126, y, r[1], "t");
      });
      out += S.text(520, 206, "길 = 한 사람의 서열", "t-m t-s", "middle");
      return out;
    }
  });

  FIG("p02-alignment-cost", {
    title: "한 줄에 맞추기, 그래프에 맞추기", caption: "한 줄 참조에서는 m × n 칸의 표를 채운다. 그래프에서는 마디마다 표가 있고, 들어오는 변마다 앞 마디의 표를 이어 받는다.",
    w: 640, h: 262,
    draw: function (S) {
      var out = "", r, c;
      function grid(x, y, cols, rows, cw, ch) {
        var o = S.rect(x, y, cols * cw, rows * ch, "f-surface s-ink");
        for (var a = 1; a < cols; a++) o += S.line(x + a * cw, y, x + a * cw, y + rows * ch, "s-mute");
        for (var b = 1; b < rows; b++) o += S.line(x, y + b * ch, x + cols * cw, y + b * ch, "s-mute");
        return o;
      }
      out += S.line(320, 14, 320, 250, "s-mute dash");
      // 한 줄
      out += S.text(160, 24, "한 줄 참조", "t b", "middle");
      out += S.text(169, 56, "참조 n 글자 →", "t-m t-s", "middle") + S.text(62, 104, "읽기", "t-m t-s", "end") + S.text(62, 118, "m 글자 ↓", "t-m t-s", "end");
      out += grid(70, 64, 9, 5, 22, 18);
      out += S.rect(158, 100, 22, 18, "f-acc o3 s-acc");
      out += S.arrow(140, 109, 157, 109, "s-acc") + S.arrow(169, 84, 169, 99, "s-acc") + S.arrow(143, 87, 157, 99, "s-acc");
      out += S.text(160, 188, "칸 수 = m × n", "t-l", "middle");
      out += S.text(160, 210, "칸마다 바로 앞의 세 칸을 본다", "t-m t-s", "middle");
      // 그래프
      out += S.text(480, 24, "그래프 참조", "t b", "middle");
      out += grid(350, 82, 3, 5, 14, 12) + grid(442, 42, 3, 5, 14, 12) + grid(442, 122, 3, 5, 14, 12) + grid(534, 82, 3, 5, 14, 12);
      out += S.rect(534, 82, 14, 60, "f-acc o3 s-acc");
      out += S.arrow(394, 104, 440, 76, "s-ink") + S.arrow(394, 120, 440, 148, "s-ink");
      out += S.arrow(486, 72, 532, 104, "s-acc w2") + S.arrow(486, 152, 532, 120, "s-acc w2");
      out += S.text(371, 158, "마디", "t-m t-s", "middle") + S.text(556, 160, "앞 마디가 둘이면", "t-a t-s", "middle") + S.text(556, 174, "둘 다 본다", "t-a t-s", "middle");
      out += S.text(480, 206, "O(|V| + m|E|)", "t-l", "middle");
      out += S.text(480, 226, "읽기 쪽 글자만 고칠 수 있을 때", "t-m t-s", "middle");
      out += S.text(480, 242, "V 마디, E 변", "t-m t-s", "middle");
      return out;
    }
  });
})();
