/* genomics-figs-p34.js — 열린 문제 스레드 p03(RNA 접힘의 조합론) · p04(내성 · 종양 진화의 확률)의 그림. 색은 클래스로만(genomics-figs.js 머리말). */
(function () {
  "use strict";
  var FIG = window.GENOMICS_FIGS.FIG;
  var UP = -Math.PI / 2;

  function r1(v) { return Math.round(v * 10) / 10; }
  // 바닥선 y 위에서 x1 과 x2 를 잇는 반원 호
  function arcUp(S, x1, x2, y, cls) {
    var r = (x2 - x1) / 2;
    return S.d("M" + r1(x1) + " " + r1(y) + " A " + r1(r) + " " + r1(r) + " 0 0 1 " + r1(x2) + " " + r1(y), cls);
  }
  // 줄기 — (x, y) 에서 ang 쪽으로 len 만큼 뻗는 두 가닥과 그 사이의 짝(가로대) nr 개
  function stem(S, x, y, ang, len, hw, nr) {
    var ux = Math.cos(ang), uy = Math.sin(ang), px = -uy, py = ux, out = "";
    out += S.line(x + px * hw, y + py * hw, x + px * hw + ux * len, y + py * hw + uy * len, "s-ink");
    out += S.line(x - px * hw, y - py * hw, x - px * hw + ux * len, y - py * hw + uy * len, "s-ink");
    for (var k = 0; k < nr; k++) {
      var t = len * (k + 0.5) / nr, cx = x + ux * t, cy = y + uy * t;
      out += S.line(cx + px * hw, cy + py * hw, cx - px * hw, cy - py * hw, "s-ok w2");
    }
    return out;
  }
  // 머리핀 — 위로 선 줄기와 그 끝의 고리
  function hairpin(S, cx, yb, len, hw, r, nr) {
    var yt = yb - len;
    return stem(S, cx, yb, UP, len, hw, nr) + S.d("M" + r1(cx - hw) + " " + r1(yt) + " A " + r + " " + r + " 0 1 1 " + r1(cx + hw) + " " + r1(yt), "s-acc w2");
  }
  // 원 안에 점 N 개를 고르게 흩는 자리(해바라기 배열)
  function spiral(N, R) {
    var pts = [];
    for (var k = 0; k < N; k++) { var rr = R * Math.sqrt((k + 0.5) / N), th = k * 2.39996; pts.push([rr * Math.cos(th), rr * Math.sin(th)]); }
    return pts;
  }
  function cross(S, x, y) { return S.line(x - 5, y - 5, x + 5, y + 5, "s-bad w2") + S.line(x - 5, y + 5, x + 5, y - 5, "s-bad w2"); }

  /* ───────── p03 — RNA 접힘의 조합론 ───────── */

  FIG("p03-arc-diagram", {
    title: "짝을 호로 그리기",
    caption: "서열을 한 줄에 놓고 짝을 호로 잇는다. 호가 서로 만나지 않으면 2차 구조이고 괄호열로 적힌다. 호가 엇갈리면(i < k < j < l) 슈도놋이다.",
    w: 640, h: 236,
    draw: function (S) {
      var out = "", y = 170, L = 40, R = 360, i, br = "((..)).((.))", mark = { 1: "i", 4: "k", 7: "j", 11: "l" };
      function px(base, k) { return base + (k - 1) * 22; }
      out += S.text(161, 24, "엇갈리지 않는 짝짓기 = 2차 구조", "t b", "middle");
      out += S.text(481, 24, "호가 엇갈린다 = 슈도놋", "t b", "middle");
      out += S.line(320, 12, 320, 228, "s-mute dash");
      out += S.line(L - 12, y, px(L, 12) + 12, y, "s-mute") + S.line(R - 12, y, px(R, 12) + 12, y, "s-mute");
      [[1, 6], [2, 5], [8, 12], [9, 11]].forEach(function (p) { out += arcUp(S, px(L, p[0]), px(L, p[1]), y, "s-ok w2"); });
      [[1, 7], [2, 6]].forEach(function (p) { out += arcUp(S, px(R, p[0]), px(R, p[1]), y, "s-ok w2"); });
      [[4, 11], [5, 10]].forEach(function (p) { out += arcUp(S, px(R, p[0]), px(R, p[1]), y, "s-bad w2"); });
      for (i = 1; i <= 12; i++) {
        out += S.circle(px(L, i), y, 4.5, "f-ink") + S.circle(px(R, i), y, 4.5, "f-ink");
        out += S.text(px(L, i), y + 18, i, "t-s t-m", "middle") + S.text(px(R, i), y + 18, i, "t-s t-m", "middle");
        out += S.text(px(L, i), y + 36, br.charAt(i - 1), "t b", "middle");
        if (mark[i]) out += S.text(px(R, i), y + 36, mark[i], "t-bad b", "middle");
      }
      out += S.text(161, 226, "괄호가 올바르게 닫힌다", "t-m", "middle");
      out += S.text(481, 226, "i < k < j < l — 금지된 엇갈림", "t-bad", "middle");
      return out;
    }
  });

  FIG("p03-motifs", {
    title: "2차 구조의 부품",
    caption: "2차 구조는 짝이 차례로 쌓인 줄기와, 짝 없는 글자가 만드는 고리 몇 가지로 나뉜다. 최소 자유에너지 접힘은 짝의 개수 대신 이 쌓임과 고리의 자유에너지를 쓴다.",
    w: 640, h: 244,
    draw: function (S) {
      var out = "", k, c3 = 320, c4 = 448, c5 = 572;
      var names = [["줄기", "stem"], ["머리핀 고리", "hairpin loop"], ["불룩이", "bulge"], ["안쪽 고리", "internal loop"], ["여러 갈래 고리", "multibranch loop"]], cs = [64, 192, 320, 448, 572];
      out += S.line(150, 20, 172, 20, "s-ok w2") + S.text(178, 24, "짝 — 차례로 쌓인다(쌓임, stacking)", "t");
      out += S.line(400, 20, 422, 20, "s-acc w2") + S.text(428, 24, "고리 — 짝 없는 글자", "t");
      // 1 줄기
      out += stem(S, 64, 196, UP, 140, 10, 7);
      // 2 머리핀 고리
      out += hairpin(S, 192, 196, 80, 10, 24, 4);
      // 3 불룩이 — 한쪽 가닥만 불거진다
      out += S.line(c3 + 10, 196, c3 + 10, 56, "s-ink") + S.line(c3 - 10, 196, c3 - 10, 142, "s-ink") + S.line(c3 - 10, 130, c3 - 10, 56, "s-ink");
      out += S.d("M" + (c3 - 10) + " 142 A 13 13 0 1 1 " + (c3 - 10) + " 130", "s-acc w2");
      for (k = 0; k < 7; k++) out += S.line(c3 - 10, 186 - 20 * k, c3 + 10, 186 - 20 * k, "s-ok w2");
      // 4 안쪽 고리 — 두 가닥이 다 벌어진다
      out += stem(S, c4, 196, UP, 50, 10, 3) + stem(S, c4, 106, UP, 50, 10, 3);
      out += S.d("M" + (c4 - 10) + " 146 A 22 22 0 0 1 " + (c4 - 10) + " 106", "s-acc w2") + S.d("M" + (c4 + 10) + " 146 A 22 22 0 0 0 " + (c4 + 10) + " 106", "s-acc w2");
      // 5 여러 갈래 고리 — 고리 하나에서 줄기 셋이 갈라진다
      out += S.circle(c5, 126, 22, "f-none s-acc w2");
      [Math.PI / 2, -Math.PI / 6, -5 * Math.PI / 6].forEach(function (a) { out += stem(S, c5 + 20.5 * Math.cos(a), 126 + 20.5 * Math.sin(a), a, 41, 8, 3); });
      names.forEach(function (nm, i) {
        out += S.text(cs[i], 218, nm[0], "t b", "middle") + S.text(cs[i], 234, nm[1], "t-s t-m", "middle");
        if (i) out += S.line(cs[i] - 64, 44, cs[i] - 64, 236, "s-mute dash");
      });
      return out;
    }
  });

  FIG("p03-recurrence", {
    title: "가짓수 점화식의 분해",
    caption: "마지막 글자 L 은 짝이 없거나 어떤 k 와 짝이다. 짝이면 구조가 안쪽과 바깥쪽 두 토막으로 갈리고, 두 토막의 가짓수를 곱해 모든 k 에 대해 더한다.",
    w: 640, h: 266,
    draw: function (S) {
      var out = "";
      out += S.text(20, 30, "경우 1 — 마지막 글자가 짝이 없다", "t b");
      out += S.rect(40, 46, 480, 18, "f-acc o3 s-acc", 4);
      out += S.circle(548, 55, 10, "f-card s-mute") + S.text(548, 59, "L", "t-s b", "middle");
      out += S.text(280, 84, "앞의 L−1 글자가 만드는 구조: S(L−1) 가지", "t-a", "middle") + S.text(548, 84, "짝 없음", "t-s t-m", "middle");
      out += S.line(20, 104, 620, 104, "s-mute dash");
      out += S.text(20, 128, "경우 2 — 마지막 글자가 k 번째 글자와 짝이다", "t b");
      out += S.rect(40, 186, 160, 18, "f-tag o3 s-tag", 4) + S.rect(244, 186, 276, 18, "f-acc o3 s-acc", 4);
      out += S.d("M222 185 A 163 36 0 0 1 548 185", "s-ok w2");
      out += S.circle(222, 195, 10, "f-ok o5 s-ok") + S.text(222, 199, "k", "t-s b", "middle");
      out += S.circle(548, 195, 10, "f-ok o5 s-ok") + S.text(548, 199, "L", "t-s b", "middle");
      out += S.text(385, 172, "짝", "t-ok b", "middle");
      out += S.text(120, 224, "바깥쪽: S(k−1) 가지", "t-tag", "middle") + S.text(382, 224, "안쪽: S(L−k−1) 가지", "t-a", "middle");
      out += S.text(320, 252, "엇갈림 금지 → 두 토막은 서로 간섭하지 않는다 → 곱하고, 가능한 k 마다 더한다", "t-m", "middle");
      return out;
    }
  });

  FIG("p03-dp-table", {
    title: "세모 표를 채우는 차례",
    caption: "칸 하나가 구간 [i, j] 의 답이다. 짧은 구간(대각선)부터 채우면 긴 구간은 이미 채운 칸만 보고 정해지고, 오른쪽 위 구석이 서열 전체의 답이 된다.",
    w: 640, h: 286,
    draw: function (S) {
      var out = "", n = 7, c = 30, x0 = 70, y0 = 56, i, j;
      var hi = { "2,6": "f-warn o5 s-warn w2", "2,5": "f-ok o5 s-ok", "2,3": "f-tag o5 s-tag", "5,5": "f-tag o5 s-tag", "0,6": "f-acc o5 s-acc w2" };
      for (i = 0; i < n; i++) for (j = i; j < n; j++) out += S.rect(x0 + j * c, y0 + i * c, c, c, hi[i + "," + j] ? "f-card s-mute" : "f-acc o2 s-mute");
      for (i = 0; i < n; i++) for (j = i; j < n; j++) {
        if (hi[i + "," + j]) out += S.rect(x0 + j * c, y0 + i * c, c, c, hi[i + "," + j]);
        out += S.text(x0 + j * c + c / 2, y0 + i * c + 19, j - i + 1, "t-s t-m", "middle");
      }
      out += S.text(70, 44, "구간의 끝 →", "t-s t-m") + S.text(265, 44, "j", "t-warn b", "middle");
      out += S.lines(60, 72, ["구간의", "시작", "↓"], "t-s t-m", "end", 14) + S.text(60, 135, "i", "t-warn b", "end");
      out += S.text(74, 258, "아래 세모는 쓰지 않는다", "t-s t-m");
      var lg = [["f-warn o5 s-warn", "지금 채우는 칸 — 구간 [i, j]"], ["f-ok o5 s-ok", "j 가 비었다 → 왼쪽 칸 [i, j−1]"],
        ["f-tag o5 s-tag", "j 가 k 와 짝 → 두 칸 [i, k−1], [k+1, j−1]"], ["f-acc o5 s-acc", "마지막 칸 — 서열 전체의 답"]];
      lg.forEach(function (g, k) { out += S.rect(320, 56 + k * 30, 14, 14, g[0], 3) + S.text(342, 68 + k * 30, g[1], "t"); });
      out += S.text(320, 196, "칸 안의 수 = 채우는 차례", "t-m");
      out += S.lines(320, 214, ["짧은 구간부터 채우고, 긴 구간은", "이미 채운 칸만 본다"], "t-m", null, 16);
      out += S.text(320, 262, "시간은 길이의 세제곱", "t-a b");
      return out;
    }
  });

  FIG("p03-ensemble-shift", {
    title: "한 글자가 옮기는 무게",
    caption: "서열 하나는 구조 하나가 아니라 여러 구조의 앙상블로 있다. 한 글자가 바뀌면 가장 좋은 구조 하나만 보아서는 놓치는 무게의 이동이 생길 수 있다(개념 그림).",
    w: 640, h: 276,
    draw: function (S) {
      var out = "", i, A = 350, B = 530, y1 = 166, y2 = 230;
      // 구조 A — 긴 머리핀 하나
      out += S.line(A - 36, 104, A - 9, 104, "s-ink") + S.line(A + 9, 104, A + 36, 104, "s-ink") + hairpin(S, A, 104, 44, 9, 16, 3);
      // 구조 B — 짧은 머리핀 둘
      out += S.line(B - 46, 104, B - 29, 104, "s-ink") + S.line(B - 15, 104, B + 15, 104, "s-ink") + S.line(B + 29, 104, B + 46, 104, "s-ink");
      out += hairpin(S, B - 22, 104, 22, 7, 11, 2) + hairpin(S, B + 22, 104, 22, 7, 11, 2);
      out += S.text(A, 128, "구조 A", "t b", "middle") + S.text(B, 128, "구조 B", "t b", "middle");
      out += S.text(20, y1 - 10, "원래 서열", "t b") + S.text(20, y2 - 10, "한 글자 바뀐 서열", "t b");
      for (i = 0; i < 12; i++) {
        out += S.rect(20 + i * 11, y1 - 4, 9, 9, "f-mute o5");
        out += S.rect(20 + i * 11, y2 - 4, 9, 9, i === 7 ? "f-bad" : "f-mute o5");
      }
      out += S.text(101.5, y2 + 22, "바뀐 글자", "t-s t-bad", "middle");
      out += S.line(160, y1, A - 26, y1, "s-mute dash") + S.line(160, y2, A - 14, y2, "s-mute dash");
      out += S.circle(A, y1, 18, "f-acc o5 s-acc") + S.circle(B, y1, 6, "f-tag o5 s-tag");
      out += S.circle(A, y2, 6, "f-acc o5 s-acc") + S.circle(B, y2, 18, "f-tag o5 s-tag");
      out += S.arrow(A + 22, y1 + 10, B - 24, y2 - 12, "s-ink");
      out += S.text(514, 182, "무게가 옮겨 간다", "t b", "end");
      out += S.text(440, 266, "원의 크기 = 그 구조가 앙상블에서 차지하는 무게", "t-m", "middle");
      return out;
    }
  });

  /* ───────── p04 — 내성 · 종양 진화의 확률 ───────── */

  FIG("p04-two-hypotheses", {
    title: "요동 시험의 두 가설",
    caption: "나란히 키운 배양을 선택 조건에 뿌려 살아남은 집락(점)을 센다. 내성이 약을 만난 뒤 생긴다면 접시마다 비슷하고, 자라는 동안 무작위로 생긴다면 대부분 적다가 가끔 잭팟이 나온다(개념 그림).",
    w: 640, h: 212,
    draw: function (S) {
      var out = "", y = 112;
      function plate(cx, n, jack) {
        var o = S.circle(cx, y, 24, jack ? "f-card s-warn w2" : "f-card s-mute");
        spiral(n, n > 6 ? 19 : 12).forEach(function (p) { o += S.circle(cx + p[0], y + p[1], n > 6 ? 2.6 : 3.2, "f-bad"); });
        return o;
      }
      out += S.line(320, 12, 320, 204, "s-mute dash");
      out += S.text(160, 26, "가설 A — 약을 만난 뒤에 생긴다", "t b", "middle") + S.text(160, 46, "세포마다 살아남을 확률 p 가 같다", "t-m", "middle");
      out += S.text(480, 26, "가설 B — 자라는 동안 무작위로 생긴다", "t b", "middle") + S.text(480, 46, "분열마다 확률 u 로 생겨 자손에게 전해진다", "t-m", "middle");
      [2, 3, 2, 4, 3].forEach(function (n, i) { out += plate(44 + 58 * i, n, false); });
      [0, 1, 0, 18, 2].forEach(function (n, i) { out += plate(364 + 58 * i, n, n === 18); });
      out += S.text(538, 154, "잭팟", "t-warn b", "middle");
      out += S.lines(160, 180, ["배양마다 비슷하다", "분산 = 평균(포아송 분포)"], "t", "middle", 17);
      out += S.lines(480, 180, ["배양마다 크게 흩어진다", "분산 ÷ 평균이 1보다 훨씬 크다"], "t-a b", "middle", 17);
      return out;
    }
  });

  FIG("p04-jackpot-tree", {
    title: "이른 변이, 늦은 변이",
    caption: "세포 하나가 16개(N)로 자라는 두 배양이다. 같은 변이라도 세포 수 n 이 작을 때 생기면 끝에 N ÷ n 개쯤의 자손을 남긴다. 이 차이가 잭팟을 만든다.",
    w: 640, h: 268,
    draw: function (S) {
      var out = "", ys = [62, 97, 132, 167, 202], Lv = 4;
      function tree(x0, dx, mutG, mutK) {
        var o = "", nodes = "", g, k;
        function X(g, k) { var span = Math.pow(2, Lv - g); return x0 + dx * (k * span + (span - 1) / 2); }
        function mut(g, k) { return g >= mutG && (k >> (g - mutG)) === mutK; }
        for (g = 0; g <= Lv; g++) for (k = 0; k < Math.pow(2, g); k++) {
          if (g) o += S.line(X(g - 1, k >> 1), ys[g - 1], X(g, k), ys[g], mut(g, k) && mut(g - 1, k >> 1) ? "s-bad w2" : "s-mute");
          nodes += S.circle(X(g, k), ys[g], g === Lv ? 5 : 3.5, mut(g, k) ? "f-bad" : "f-mute");
          if (g === mutG && k === mutK) nodes += S.circle(X(g, k), ys[g], 8.5, "f-none s-bad w2");
        }
        return o + nodes;
      }
      out += S.text(150, 24, "일찍 생긴 변이", "t b", "middle") + S.text(150, 42, "세포가 2개일 때(n = 2)", "t-m", "middle");
      out += S.text(490, 24, "늦게 생긴 변이", "t b", "middle") + S.text(490, 42, "세포가 8개일 때(n = 8)", "t-m", "middle");
      out += tree(30, 16, 1, 0) + tree(370, 16, 3, 5);
      ["세포 수 1", "2", "4", "8", "16 = N"].forEach(function (t, i) { out += S.text(320, ys[i] + 4, t, "t-s t-m", "middle"); });
      out += S.text(150, 230, "끝에 내성 세포 8개 = N ÷ n = 16 ÷ 2", "t-bad", "middle");
      out += S.text(490, 230, "끝에 내성 세포 2개 = 16 ÷ 8", "t-bad", "middle");
      out += S.circle(196, 252, 3.5, "f-bad") + S.circle(196, 252, 8.5, "f-none s-bad w2") + S.text(212, 256, "변이가 생긴 세포 — 그 자손은 모두 내성 세포다", "t-m");
      return out;
    }
  });

  FIG("p04-variance-mean", {
    title: "분산 ÷ 평균과 두 분포",
    caption: "실제 자료가 아니라 모양만 보이는 개념 그림이다. 가설 A 는 평균 둘레에 모이고, 가설 B 는 대부분 작은 값에 몰리면서 드물게 아주 큰 값(잭팟)이 나와 분산을 키운다.",
    w: 640, h: 232,
    draw: function (S) {
      var out = "", base = 190;
      out += S.line(320, 12, 320, 224, "s-mute dash");
      out += S.text(165, 26, "가설 A — 포아송 분포", "t b", "middle") + S.text(165, 46, "분산 ÷ 평균 = 1", "t-a b", "middle");
      out += S.text(485, 26, "가설 B — 꼬리가 두꺼운 분포", "t b", "middle") + S.text(485, 46, "분산 ÷ 평균이 1보다 훨씬 크다", "t-a b", "middle");
      out += S.text(52, 76, "↑ 배양의 수", "t-s t-m") + S.text(352, 76, "↑ 배양의 수", "t-s t-m");
      [24, 60, 84, 60, 24].forEach(function (h, i) { out += S.rect(80 + i * 40, base - h, 30, h, "f-acc o5"); });
      [84, 46, 26, 14, 8].forEach(function (h, i) { out += S.rect(370 + i * 30, base - h, 22, h, "f-acc o5"); });
      out += S.text(546, base - 5, "⋯", "t-m", "middle") + S.rect(580, base - 8, 22, 8, "f-warn") + S.text(591, base - 16, "잭팟", "t-warn b", "middle");
      out += S.line(50, base, 290, base, "s-mute w2") + S.line(350, base, 620, base, "s-mute w2");
      out += S.lines(612, 88, ["x 를 10배 키워도", "확률은 10분의 1로만 준다"], "t-s t-m", "end", 14);
      out += S.text(381, base + 14, "0", "t-s t-m", "middle");
      out += S.text(165, base + 30, "배양 하나에서 센 내성 세포 수 →", "t-s t-m", "middle") + S.text(485, base + 30, "배양 하나에서 센 내성 세포 수 →", "t-s t-m", "middle");
      return out;
    }
  });

  FIG("p04-branching", {
    title: "분지 과정의 두 갈래",
    caption: "세포마다 서로 독립으로 분열하거나 죽는다. 세포 하나에서 시작한 계통은 끊기기도 하고 살아남아 불어나기도 하며, 분열이 쌓일수록 그 가운데 내성 변이가 하나라도 생겼을 확률이 커진다.",
    w: 640, h: 298,
    draw: function (S) {
      var out = "";
      function edges(list) { return list.map(function (e) { return S.line(e[0], e[1], e[2], e[3], "s-mute"); }).join(""); }
      function cells(list) { return list.map(function (p) { return S.circle(p[0], p[1], 5, "f-acc"); }).join(""); }
      out += S.text(150, 26, "끊기는 계통", "t b", "middle") + S.text(490, 26, "살아남는 계통", "t b", "middle");
      out += S.text(320, 56, "b > d 일 때", "t-m", "middle");
      // 왼쪽 — 끊긴다
      out += edges([[150, 60, 110, 100], [150, 60, 190, 100], [190, 100, 160, 140], [190, 100, 220, 140], [220, 140, 195, 180], [220, 140, 245, 180]]);
      out += cells([[150, 60], [190, 100], [220, 140]]);
      out += cross(S, 110, 100) + cross(S, 160, 140) + cross(S, 195, 180) + cross(S, 245, 180);
      // 오른쪽 — 살아남는다
      out += edges([[490, 60, 430, 100], [490, 60, 550, 100], [430, 100, 400, 140], [430, 100, 460, 140], [550, 100, 520, 140], [550, 100, 580, 140],
        [400, 140, 385, 180], [400, 140, 415, 180], [520, 140, 505, 180], [520, 140, 535, 180], [580, 140, 565, 180], [580, 140, 595, 180]]);
      [385, 415, 505, 565, 595].forEach(function (x) { out += S.line(x, 187, x, 203, "s-mute dash"); });
      out += cells([[490, 60], [430, 100], [550, 100], [400, 140], [520, 140], [580, 140], [385, 180], [415, 180], [505, 180], [595, 180]]);
      out += cross(S, 460, 140) + cross(S, 535, 180);
      out += S.circle(565, 180, 5, "f-bad") + S.circle(565, 180, 9, "f-none s-bad w2");
      // 범례
      out += S.circle(285, 92, 5, "f-acc") + S.text(296, 96, "분열 — 비율 b", "t");
      out += cross(S, 285, 120) + S.text(296, 124, "죽음 — 비율 d", "t");
      out += S.circle(285, 148, 5, "f-bad") + S.circle(285, 148, 9, "f-none s-bad w2") + S.text(300, 152, "변이 — 확률 u", "t");
      out += S.text(150, 226, "계통이 끊긴다", "t-bad b", "middle") + S.text(150, 244, "확률 d ÷ b", "t-m", "middle");
      out += S.text(490, 226, "살아남아 불어난다", "t-ok b", "middle") + S.text(490, 244, "확률 1 − d ÷ b", "t-m", "middle");
      out += S.text(320, 268, "죽음이 없으면 M 개까지 분열은 M − 1 번, 분열마다 확률 u 로 내성 변이가 생긴다", "t-m", "middle");
      out += S.text(320, 288, "P(내성 세포가 하나 이상) ≈ 1 − e^(−u·M)", "t-l", "middle");
      return out;
    }
  });

  FIG("p04-combination", {
    title: "병용 요법의 논리",
    caption: "두 약의 내성이 서로 다른 변이에서 오고 변이 하나로 둘 다 견디는 길이 없다고 놓은 셈이다. 약 하나에 내성인 세포는 거의 틀림없이 있지만, 둘 다 견디는 세포가 있을 확률은 훨씬 작다(u = 10^(−8) 은 예를 위한 가정).",
    w: 640, h: 276,
    draw: function (S) {
      var out = "", ys = [80, 150, 220];
      var labels = ["약 1 만", "약 2 만", "약 1 + 약 2"], sm = [[-6, -4], [5, -5], [0, 6]];
      out += S.text(110, 34, "치료 전 종양", "t b", "middle") + S.text(110, 52, "M = 10^9, u = 10^(−8)", "t-s t-m", "middle");
      out += S.circle(110, 150, 66, "f-mute o2 s-mute");
      [[-30, -22], [14, -42], [38, 14], [-12, 34]].forEach(function (p) { out += S.circle(110 + p[0], 150 + p[1], 4, "f-bad"); });
      [[-44, 10], [-6, -8], [32, -20], [18, 44]].forEach(function (p) { out += S.circle(110 + p[0], 150 + p[1], 4, "f-tag"); });
      out += S.circle(40, 236, 4, "f-bad") + S.text(50, 240, "약 1 에 내성", "t-s") + S.circle(128, 236, 4, "f-tag") + S.text(138, 240, "약 2 에 내성", "t-s");
      out += S.arrow(174, 116, 250, 84, "s-ink") + S.arrow(182, 150, 250, 150, "s-ink") + S.arrow(174, 184, 250, 216, "s-ink");
      ys.forEach(function (y, r) {
        out += S.box(256, y - 14, 100, 28, labels[r], r === 2 ? "f-soft s-acc w2" : "f-soft s-acc", r === 2 ? "t b" : "t");
        out += S.arrow(360, y, 388, y, "s-ink");
        out += S.circle(412, y, 16, r === 2 ? "f-card s-mute dash" : "f-card s-mute");
        if (r < 2) sm.forEach(function (p) { out += S.circle(412 + p[0], y + p[1], 3.5, r ? "f-tag" : "f-bad"); });
      });
      out += S.text(438, 77, "약 1 내성 세포가 남는다", "t") + S.text(438, 93, "있을 확률 0.99995", "t-bad b");
      out += S.text(438, 147, "약 2 내성 세포가 남는다", "t") + S.text(438, 163, "있을 확률 0.99995", "t-bad b");
      out += S.text(438, 217, "둘 다 견디는 세포만 남는다", "t") + S.text(438, 233, "있을 확률 약 4 × 10^(−6)", "t-ok b");
      out += S.text(430, 264, "둘 다 견디려면 한쪽 내성 클론 안에서 변이가 한 번 더 생겨야 한다", "t-m", "middle");
      return out;
    }
  });

  FIG("p04-adaptive", {
    title: "최대 용량과 적응 요법",
    caption: "전제는 내성 세포가 치료 전에는 민감 세포보다 덜 적합해 소수로 눌려 있다는 것이다. 민감 세포를 다 죽이면 그 억제가 풀리고, 일부러 남기면 경쟁이 이어진다(개념 그림).",
    w: 640, h: 292,
    draw: function (S) {
      var out = "", P = spiral(14, 30), cols = [170, 340, 510], rows = [92, 204];
      var res = [3, 9], sens = [0, 1, 2, 4, 5, 6, 7, 8, 10, 11, 12, 13], all = sens.concat(res);
      function tumor(cx, cy, okIdx, badIdx) {
        var o = S.circle(cx, cy, 38, "f-card s-mute");
        okIdx.forEach(function (k) { o += S.circle(cx + P[k][0], cy + P[k][1], 4, "f-ok"); });
        badIdx.forEach(function (k) { o += S.circle(cx + P[k][0], cy + P[k][1], 4, "f-bad"); });
        return o;
      }
      ["치료 전", "치료 직후", "그 뒤"].forEach(function (t, i) { out += S.text(cols[i], 30, t, "t-m", "middle"); });
      out += S.text(16, rows[0] - 4, "최대 용량", "t b") + S.text(16, rows[0] + 13, "박멸이 목표", "t-s t-m");
      out += S.text(16, rows[1] - 4, "적응 요법", "t b") + S.text(16, rows[1] + 13, "안정이 목표", "t-s t-m");
      out += tumor(cols[0], rows[0], sens, res) + tumor(cols[1], rows[0], [], res) + tumor(cols[2], rows[0], [], all);
      out += tumor(cols[0], rows[1], sens, res) + tumor(cols[1], rows[1], [0, 2, 5, 7, 11], res) + tumor(cols[2], rows[1], [0, 1, 2, 5, 7, 8, 11, 12], res);
      rows.forEach(function (y) { out += S.arrow(cols[0] + 44, y, cols[1] - 44, y, "s-ink") + S.arrow(cols[1] + 44, y, cols[2] - 44, y, "s-ink"); });
      out += S.lines(255, rows[0] - 24, ["민감 세포를", "다 죽인다"], "t-s", "middle", 13) + S.lines(425, rows[0] - 24, ["억제가", "풀린다"], "t-s t-bad", "middle", 13);
      out += S.lines(255, rows[1] - 24, ["민감 세포를", "일부러 남긴다"], "t-s", "middle", 13) + S.lines(425, rows[1] - 24, ["경쟁으로", "눌린다"], "t-s t-ok", "middle", 13);
      out += S.text(cols[2], rows[0] + 56, "내성 세포가 차지한다", "t-bad b", "middle");
      out += S.text(cols[2], rows[1] + 56, "내성 세포가 소수로 눌려 있다", "t-ok b", "middle");
      out += S.circle(60, 276, 4, "f-ok") + S.text(70, 280, "민감 세포", "t-s") + S.circle(140, 276, 4, "f-bad") + S.text(150, 280, "내성 세포", "t-s");
      return out;
    }
  });
})();
