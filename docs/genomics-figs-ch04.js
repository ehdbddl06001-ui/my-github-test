/* genomics-figs-ch04.js — 4장 「유전체 서열 분석」의 그림. 색은 클래스로만(genomics-figs.js 머리말). */
(function () {
  "use strict";
  var FIG = window.GENOMICS_FIGS.FIG;

  // 네 염기의 형광 색 — 이 파일의 그림 안에서만 쓰는 약속(글자를 함께 적어 색만으로 읽지 않게 한다)
  var BASE = { A: "ok", C: "acc", G: "warn", T: "bad" };
  function dot(S, x, y, ch, r) { return S.circle(x, y, r || 10, "f-" + BASE[ch] + " o5") + S.text(x, y + 4, ch, "t b", "middle"); }
  function cell(S, x, y, ch) { return S.rect(x - 11, y - 11, 22, 22, "f-card s-mute", 4) + S.text(x, y + 4, ch, "t", "middle"); }

  /* 1절 — 사슬 종결법 */
  FIG("ch04-chain-termination", {
    title: "사슬 종결법: 순서를 길이로", caption: "새 가닥은 ddNTP 가 들어간 자리에서 끝난다. 끝난 가닥을 길이 순으로 세우고 끝의 색을 짧은 것부터 읽으면 그것이 서열이다.",
    w: 640, h: 290,
    draw: function (S) {
      var out = "", seq = "ATGGCGTG", n = seq.length, x0 = 150, dx = 40, y0 = 62, dy = 22, yr = 262, L, y, cx;
      out += S.text(40, 42, "길이", "t-m", "middle") + S.text(100, 42, "프라이머", "t-m t-s", "middle");
      out += S.text(290, 42, "새 가닥 — 끝나는 자리가 분자마다 다르다", "t", "middle");
      for (L = n; L >= 1; L--) {
        y = y0 + (n - L) * dy; cx = x0 + (L - 1) * dx;
        out += S.line(cx, y + 11, cx, yr - 12, "s-mute dash");
        out += S.text(40, y + 4, String(L), "t-m", "middle");
        out += S.rect(70, y - 5, 60, 10, "f-mute o3", 3) + S.line(130, y, cx - 10, y, "s-mute w2");
        out += dot(S, cx, y, seq.charAt(L - 1));
        out += dot(S, cx, yr, seq.charAt(L - 1));
      }
      out += S.text(128, yr + 4, "읽은 서열", "t-a b", "end");
      out += S.lines(458, yr - 3, ["← 짧은 것부터", "색을 차례로 읽는다"], "t-a");
      out += S.lines(470, 100, ["끝(ddNTP)의 색이", "그 자리의 염기다"], "t");
      ["A", "C", "G", "T"].forEach(function (ch, i) { out += dot(S, 482 + i * 30, 142, ch); });
      return out;
    }
  });

  /* 2절 — 샷건과 읽기 깊이 */
  FIG("ch04-shotgun-coverage", {
    title: "무작위 읽기가 유전체를 덮는 모습", caption: "읽기가 겹친 곳은 이어지고, 한 번도 안 읽힌 틈에서 조립이 끊긴다. 아래 계단은 자리마다 읽힌 횟수(깊이)다 — 자리마다 고르지 않다.",
    w: 640, h: 280,
    draw: function (S) {
      var out = "", x0 = 40, u = 10, G = 56, L = 8, yb = 236, hd = 11, i, k;
      var starts = [0, 2, 5, 9, 12, 14, 18, 20, 21, 33, 36, 38, 43, 46, 48], depth = [], rowEnd = [];
      for (i = 0; i < G; i++) depth.push(0);
      var gapA = -1, gapB = -1, reads = "";
      starts.forEach(function (s) {
        for (k = s; k < s + L && k < G; k++) depth[k]++;
        var r = 0;
        while (rowEnd[r] !== undefined && rowEnd[r] > s - 1) r++;
        rowEnd[r] = s + L;
        reads += S.rect(x0 + s * u, 80 + r * 14, L * u, 8, "f-acc o5", 3);
      });
      for (i = 0; i < G; i++) if (!depth[i]) { if (gapA < 0) gapA = i; gapB = i + 1; }
      var gx = x0 + gapA * u, gw = (gapB - gapA) * u;
      out += S.rect(gx, 34, gw, yb - 34, "f-bad o2");
      out += S.text(x0, 28, "유전체(길이 G)", "t b") + S.text(gx + gw / 2, 28, "한 번도 안 읽힌 틈", "t-bad b", "middle");
      out += S.rect(x0, 38, G * u, 10, "f-mute o5", 3);
      out += S.text(x0, 68, "읽기(길이 L) N개 — 떨어지는 자리는 무작위", "t-m") + reads;
      // 이어진 덩어리
      out += S.path([[x0, 140], [x0, 146], [gx, 146], [gx, 140]], "s-ok w2") + S.text((x0 + gx) / 2, 163, "겹침으로 이어진 덩어리", "t-ok", "middle");
      out += S.path([[gx + gw, 140], [gx + gw, 146], [x0 + G * u, 146], [x0 + G * u, 140]], "s-ok w2") + S.text((gx + gw + x0 + G * u) / 2, 163, "겹침으로 이어진 덩어리", "t-ok", "middle");
      // 깊이 계단
      var pts = [[x0, yb]];
      for (i = 0; i < G; i++) { pts.push([x0 + i * u, yb - depth[i] * hd]); pts.push([x0 + (i + 1) * u, yb - depth[i] * hd]); }
      pts.push([x0 + G * u, yb]);
      out += S.path(pts, "f-acc o2 s-acc", true) + S.line(x0, yb, x0 + G * u, yb, "s-mute");
      out += S.text(18, 220, "깊이", "t-m b", "middle") + S.text(34, yb + 4, "0", "t-m t-s", "end");
      out += S.text(255, 186, "여러 번 읽힌 곳", "t-s", "middle") + S.text(gx + gw / 2, yb - 6, "깊이 0", "t-bad t-s", "middle");
      out += S.text(320, 264, "평균 깊이 c = N × L ÷ G  ·  한 번도 안 읽힐 확률 = e^(−c)", "t b", "middle");
      return out;
    }
  });

  /* 4절 — 합성하며 읽기 한 주기 */
  FIG("ch04-sbs-cycle", {
    title: "합성하며 읽기 한 주기", caption: "한 주기에 한 염기만 붙이고, 사진을 찍고, 형광과 막은 것을 떼어 낸다. 자리를 길이가 아니라 주기의 번호로 가른다.",
    w: 640, h: 272,
    draw: function (S) {
      var out = "", tpl = ["T", "A", "C", "C", "G"], names = ["① 붙인다", "② 찍는다", "③ 떼어 낸다"];
      var notes = [["3' 끝을 막아 두어", "한 염기만 붙는다"], ["색이 이번 주기의", "염기(G)를 알려 준다"], ["형광과 막은 것을", "떼어 낸다"]];
      for (var p = 0; p < 3; p++) {
        var X = 20 + p * 210, cx = X + 90, cy = 126;
        out += S.text(X + 90, 48, names[p], "t-l", "middle") + S.rect(X, 60, 180, 150, "f-surface s-mute", 8);
        out += S.text(X + 12, 82, "주형", "t-m t-s") + S.text(X + 12, 156, "새 가닥", "t-m t-s");
        tpl.forEach(function (ch, j) { out += S.text(X + 34 + j * 28, 99, ch, "t-m", "middle"); });
        out += S.line(X + 20, 106, X + 160, 106, "s-ink w2");
        out += cell(S, X + 34, cy, "A") + cell(S, X + 62, cy, "T");
        if (p === 0) {
          out += dot(S, cx, cy, "G", 11) + S.rect(cx + 11, cy - 6, 6, 12, "f-ink");
          out += S.arrow(X + 128, 166, cx + 19, cy + 10, "s-ink");
        } else if (p === 1) {
          out += S.circle(cx, cy, 19, "f-warn o2") + dot(S, cx, cy, "G", 11) + S.rect(cx + 11, cy - 6, 6, 12, "f-ink");
        } else {
          out += cell(S, cx, cy, "G");
          out += S.arrow(cx + 14, cy + 14, X + 124, 156, "s-mute") + S.circle(X + 134, 160, 7, "f-warn o5") + S.rect(X + 145, 154, 6, 12, "f-ink");
        }
        out += S.lines(X + 90, 186, notes[p], "t", "middle");
        if (p < 2) out += S.arrow(X + 184, 135, X + 206, 135, "s-ink");
      }
      out += S.path([[530, 210], [530, 238], [110, 238]], "s-acc w2") + S.arrow(110, 238, 110, 213, "s-acc w2");
      out += S.text(320, 258, "다음 주기로 — 주기의 번호가 곧 자리의 번호다", "t-a", "middle");
      return out;
    }
  });

  /* 5절 — 긴 읽기와 짧은 읽기 */
  FIG("ch04-long-read", {
    title: "반복을 건너는 읽기, 못 건너는 읽기", caption: "짧은 읽기는 반복 안에서 길을 잃는다. 긴 읽기는 반복 전체와 양쪽의 고유한 서열을 한꺼번에 품어 자리를 정한다.",
    w: 640, h: 232,
    draw: function (S) {
      var out = "", i;
      out += S.text(130, 34, "고유한 서열", "t-m", "middle") + S.text(320, 34, "반복 — 같은 단위가 줄지어 있다", "t-warn b", "middle") + S.text(510, 34, "고유한 서열", "t-m", "middle");
      out += S.rect(40, 44, 180, 18, "f-acc o3") + S.rect(420, 44, 180, 18, "f-acc o3");
      for (i = 0; i < 5; i++) out += S.rect(220 + i * 40, 44, 40, 18, "f-warn o3 s-warn");
      out += S.line(220, 62, 220, 116, "s-mute dash") + S.line(420, 62, 420, 116, "s-mute dash");
      // 짧은 읽기
      out += S.text(40, 92, "짧은 읽기", "t b");
      [60, 150, 204].forEach(function (x) { out += S.rect(x, 102, 32, 8, "f-acc o5", 3); });
      [250, 300, 350].forEach(function (x) { out += S.rect(x, 102, 32, 8, "f-bad o5", 3) + S.text(x + 16, 97, "?", "t-bad b", "middle"); });
      [404, 480, 550].forEach(function (x) { out += S.rect(x, 102, 32, 8, "f-acc o5", 3); });
      out += S.text(40, 134, "반복 안에서 온 읽기는 몇 번째 단위의 것인지 알 수 없다 → 조립이 끊긴다", "t-bad");
      // 긴 읽기
      out += S.text(40, 172, "긴 읽기", "t b");
      out += S.rect(150, 180, 70, 10, "f-acc o5") + S.rect(220, 180, 200, 10, "f-warn o5") + S.rect(420, 180, 70, 10, "f-acc o5");
      out += S.rect(150, 180, 340, 10, "f-none s-ok w2", 3);
      out += S.text(40, 214, "읽기 하나가 반복 전체와 양쪽의 고유한 서열을 함께 품는다 → 끊기지 않는다", "t-ok");
      return out;
    }
  });

  /* 6절 — 드브루인 그래프(본문의 예 서열) */
  FIG("ch04-debruijn", {
    title: "드브루인 그래프(k = 3)", caption: "ATGGCGTGCA 의 3글자 조각 여덟 개를 변으로 놓았다. 마디 TG 와 GC 에서 길이 갈려, 모든 변을 한 번씩 지나는 길이 둘이다. 조각만으로는 두 서열을 가를 수 없다.",
    w: 640, h: 320,
    draw: function (S) {
      var out = "", R = 18;
      var kmers = ["ATG", "TGG", "GGC", "GCG", "CGT", "GTG", "TGC", "GCA"];
      var N = { AT: [70, 190], TG: [190, 190], GG: [300, 128], GC: [410, 190], CA: [540, 190], CG: [350, 264], GT: [250, 264] };
      function edge(a, b) {
        var p = N[a], q = N[b], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len;
        return S.arrow(p[0] + ux * (R + 2), p[1] + uy * (R + 2), q[0] - ux * (R + 3), q[1] - uy * (R + 3), "s-ink");
      }
      out += S.text(20, 32, "서열", "t-m") + S.text(70, 33, "ATGGCGTGCA", "t-l") + S.text(200, 32, "→ 한 칸씩 옮기며 3글자씩 자른다(k = 3)", "t-m");
      out += S.text(20, 73, "조각", "t-m");
      kmers.forEach(function (km, i) { out += S.box(70 + i * 62, 58, 52, 22, km, "f-soft s-acc"); });
      [["AT", "TG"], ["TG", "GG"], ["GG", "GC"], ["TG", "GC"], ["GC", "CA"], ["GC", "CG"], ["CG", "GT"], ["GT", "TG"]].forEach(function (e) { out += edge(e[0], e[1]); });
      Object.keys(N).forEach(function (key) {
        var br = key === "TG" || key === "GC";
        out += S.circle(N[key][0], N[key][1], R, br ? "f-warn o3 s-warn w2" : "f-soft s-acc") + S.text(N[key][0], N[key][1] + 4, key, "t b", "middle");
      });
      out += S.text(186, 158, "갈림길", "t-warn b", "middle") + S.text(414, 158, "갈림길", "t-warn b", "middle");
      out += S.text(130, 182, "ATG", "t-a", "middle") + S.text(236, 148, "TGG", "t-a", "end") + S.text(364, 148, "GGC", "t-a", "start");
      out += S.text(300, 184, "TGC", "t-a", "middle") + S.text(475, 182, "GCA", "t-a", "middle");
      out += S.text(392, 236, "GCG", "t-a", "start") + S.text(300, 256, "CGT", "t-a", "middle") + S.text(208, 236, "GTG", "t-a", "end");
      out += S.lines(452, 242, ["마디 = 2글자(k−1)", "변 = 3글자 조각(k)"], "t-m", null, 18);
      out += S.text(20, 304, "모든 변을 한 번씩 지나는 길이 둘", "t b");
      out += S.text(236, 304, "① ATGGCGTGCA", "t-a b") + S.text(380, 304, "② ATGCGTGGCA", "t-a b") + S.text(524, 304, "— 조각은 같다", "t-m");
      return out;
    }
  });

  /* 7절 — 반복이 조립을 끊는 까닭 */
  FIG("ch04-repeat-collapse", {
    title: "반복이 조립을 끊는 까닭", caption: "같은 서열 R 이 두 곳에 있으면 그래프에서는 한 마디로 겹친다. R 다음에 어느 쪽이 오는지 정할 수 없어 조립기는 거기서 끊고, 토막(콘티그)이 남는다.",
    w: 640, h: 276,
    draw: function (S) {
      var out = "";
      function seg(x, y, w, h, name, cls) { return S.rect(x, y, w, h, cls, 4) + S.text(x + w / 2, y + h / 2 + 4, name, "t b", "middle"); }
      // 진짜 유전체
      out += S.text(20, 30, "진짜 유전체", "t b") + S.text(320, 30, "같은 서열(반복) R 이 두 곳에 있다", "t-warn", "middle");
      out += seg(60, 42, 70, 20, "A", "f-acc o3") + seg(130, 42, 90, 20, "R", "f-warn o5") + seg(220, 42, 70, 20, "B", "f-acc o3");
      out += S.line(294, 52, 346, 52, "s-mute dash");
      out += seg(350, 42, 70, 20, "C", "f-mute o3") + seg(420, 42, 90, 20, "R", "f-warn o5") + seg(510, 42, 70, 20, "D", "f-mute o3");
      // 그래프
      out += S.text(320, 98, "그래프에서는 두 R 이 한 마디로 겹친다", "t-m", "middle");
      out += seg(60, 101, 90, 28, "A", "f-acc o3 s-acc") + seg(60, 161, 90, 28, "C", "f-mute o3 s-ink");
      out += seg(270, 131, 100, 28, "R", "f-warn o5 s-warn w2");
      out += seg(490, 101, 90, 28, "B", "f-acc o3 s-acc") + seg(490, 161, 90, 28, "D", "f-mute o3 s-ink");
      out += S.arrow(152, 117, 267, 139, "s-acc") + S.arrow(152, 173, 267, 151, "s-ink");
      out += S.arrow(373, 139, 487, 117, "s-bad dash") + S.arrow(373, 151, 487, 173, "s-bad dash");
      out += S.text(430, 150, "?", "t-bad t-l", "middle");
      out += S.text(320, 214, "R 다음이 B 인가 D 인가 — 읽기가 R 보다 짧으면 알 수 없어, 조립기는 여기서 끊는다", "t-bad", "middle");
      // 콘티그
      out += S.text(20, 252, "콘티그", "t b");
      out += seg(80, 238, 80, 20, "A", "f-acc o3") + seg(180, 238, 80, 20, "R", "f-warn o5") + seg(280, 238, 80, 20, "B", "f-acc o3") + seg(380, 238, 80, 20, "C", "f-mute o3") + seg(480, 238, 80, 20, "D", "f-mute o3");
      return out;
    }
  });

  /* 7절 — N50 */
  FIG("ch04-n50", {
    title: "N50 을 읽는 법", caption: "콘티그를 긴 것부터 더해 전체의 절반을 넘는 순간의 콘티그 길이가 N50 이다. 이어진 정도를 잴 뿐, 옳게 이었는지는 재지 않는다.",
    w: 640, h: 212,
    draw: function (S) {
      var out = "", x0 = 40, sc = 1.6;
      function bar(lens, y, hit, cls) {
        var x = x0, s = "";
        lens.forEach(function (v, i) {
          var w = v * sc;
          s += S.rect(x, y, w, 30, i === hit ? cls : "f-surface s-mute") + S.text(x + w / 2, y + 19, String(v), i === hit ? "t b" : (v < 20 ? "t-m t-s" : "t-m"), "middle");
          x += w;
        });
        return s;
      }
      out += S.text(x0, 28, "콘티그를 긴 것부터 더한다", "t b") + S.text(600, 29, "N50 = 80", "t-l t-a", "end");
      out += bar([100, 80, 60, 40, 30, 20, 10, 10], 40, 1, "f-acc o5 s-acc w2");
      out += S.text(198, 88, "누적 100", "t-m", "end") + S.text(330, 88, "100 + 80 = 180 → 절반을 넘는다", "t-a");
      out += S.text(312, 114, "합 350 의 절반 = 175", "t b", "end");
      out += S.text(x0, 136, "100짜리가 50 둘로 끊기면", "t b") + S.text(600, 137, "N50 = 50", "t-l t-bad", "end");
      out += bar([80, 60, 50, 50, 40, 30, 20, 10, 10], 148, 2, "f-bad o5 s-bad w2");
      out += S.text(262, 196, "누적 140", "t-m", "end") + S.text(330, 196, "80 + 60 + 50 = 190 → 절반을 넘는다", "t-bad");
      out += S.line(320, 34, 320, 200, "s-ink dash");
      return out;
    }
  });

  /* 8절 — 바코드 */
  FIG("ch04-barcode", {
    title: "바코드로 여러 표본을 한 번에", caption: "표본마다 다른 짧은 서열을 조각 끝에 붙여 섞어 읽고, 읽은 뒤 바코드로 다시 나눈다. 바코드도 읽기 오류를 겪으므로 서로 멀리 떨어지게 만든다.",
    w: 640, h: 296,
    draw: function (S) {
      var out = "", col = ["acc", "ok", "warn"], ys = [90, 160, 230];
      function frag(x, y, c, err) { return S.rect(x, y, 18, 8, "f-" + c + (err ? " s-bad w2" : ""), 2) + S.rect(x + 18, y, 70, 8, "f-mute o3", 2); }
      out += S.text(85, 34, "① 바코드를 붙인다", "t b", "middle") + S.text(300, 34, "② 섞어서 한 번에 읽는다", "t b", "middle") + S.text(534, 34, "③ 바코드로 다시 가른다", "t b", "middle");
      ys.forEach(function (yc, i) {
        out += S.text(20, yc - 16, "표본 " + (i + 1), "t-" + (col[i] === "acc" ? "a" : col[i]) + " b");
        out += frag(20, yc - 8, col[i]) + frag(40, yc + 6, col[i]);
        out += S.arrow(140, yc, 226, 160 + (i - 1) * 30, "s-" + col[i]);
        out += S.arrow(372, 160 + (i - 1) * 30, 442, yc, "s-" + col[i]);
        out += S.rect(448, yc - 28, 172, 54, "f-surface s-" + col[i], 6);
        out += S.text(458, yc - 11, "표본 " + (i + 1) + "의 읽기", "t-m t-s");
        out += frag(458, yc - 3, col[i]) + frag(478, yc + 11, col[i], i === 2);
      });
      out += S.rect(232, 62, 136, 196, "f-surface s-mute", 8);
      ["ok", "acc", "warn", "acc", "ok", "warn"].forEach(function (c, i) { out += frag(246 + (i % 2) * 14, 80 + i * 30, c, i === 5); });
      out += S.text(320, 282, "바코드 한 글자가 틀린 읽기(붉은 테두리)도, 바코드끼리 거리가 3이면 제 표본으로 간다", "t", "middle");
      return out;
    }
  });
})();
