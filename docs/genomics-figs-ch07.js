/* genomics-figs-ch07.js — 7장 「진핵생물의 핵 유전체」의 그림. 색은 클래스로만(genomics-figs.js 머리말). */
(function () {
  "use strict";
  var FIG = window.GENOMICS_FIGS.FIG;

  // 씨앗이 정해진 난수 — 「불규칙한 사슬」 같은 개념 그림을 볼 때마다 같은 모양으로 그린다
  function rng(seed) { var s = seed; return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
  // 3차 베지어 위의 점
  function bez(p0, p1, p2, p3, t) {
    var u = 1 - t;
    return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
  }

  /* 1절 — 길이와 부피 */
  FIG("ch07-packing-scale", {
    title: "2 m 를 10 μm 에: 길이와 부피는 다른 문제다", caption: "세포 하나의 DNA 는 핵 지름의 약 20만 배 길이지만, 부피로는 핵의 1.2 % 뿐이다. 자리는 남는다 — 어려운 것은 엉키지 않게 넣고 쓸 곳을 꺼내는 일이다.",
    w: 640, h: 250,
    draw: function (S) {
      var out = "", r = rng(7), pts = [], i, x, y;
      out += S.text(165, 26, "길이 — 1만 배로 키워 보면", "t b", "middle");
      out += S.circle(80, 118, 44, "f-soft s-acc w2") + S.text(80, 114, "공", "t b", "middle") + S.text(80, 131, "지름 10 cm", "t-s", "middle");
      out += S.text(80, 184, "핵(지름 10 μm)", "t-m", "middle");
      x = 150; y = 118; pts.push([x, y]);
      for (i = 0; i < 46; i++) { x += 3.6; y = 118 + 30 * Math.sin(i * 0.9) * (0.5 + 0.5 * r()); pts.push([x, y]); }
      out += S.path(pts, "s-tag");
      out += S.text(235, 70, "실 약 21 km", "t b", "middle") + S.text(235, 166, "굵기 0.02 mm", "t-s", "middle");
      out += S.text(235, 184, "DNA(약 2 m · 굵기 2 nm)", "t-m", "middle");
      out += S.text(165, 222, "길이는 지름의 약 20만 배", "t-a b", "middle");
      out += S.line(336, 16, 336, 234, "s-mute dash");
      out += S.text(490, 26, "부피 — 핵을 100 으로 놓으면", "t b", "middle");
      out += S.rect(365, 96, 250, 34, "f-surface s-mute", 4) + S.rect(365, 96, 3, 34, "f-tag");
      out += S.arrow(380, 70, 368, 92, "s-tag") + S.text(386, 66, "DNA 약 1.2 %", "t-tag b");
      out += S.text(490, 152, "나머지: 단백질 · RNA · 물", "t-m", "middle");
      out += S.lines(490, 196, ["자리는 남는다", "문제는 엉킴과 꺼내 쓰기다"], "t-a b", "middle", 18);
      return out;
    }
  });

  /* 2절 — 구슬 꿴 실과 사다리 */
  FIG("ch07-beads-ladder", {
    title: "자르면 사다리가 나온다", caption: "뉴클레아제는 히스톤에 감기지 않은 연결 DNA 부터 자른다. 조금 자르면 되풀이 길이의 배수로 띠가 서고, 오래 자르면 심에 감긴 약 147 염기쌍만 남는다.",
    w: 640, h: 300,
    draw: function (S) {
      var out = "", i, x, lg = function (v) { return 152 + (Math.log(800) - Math.log(v)) / (Math.log(800) - Math.log(147)) * 112; };
      out += S.line(40, 62, 600, 62, "s-acc w2");
      for (i = 0; i < 5; i++) {
        x = 100 + i * 110;
        out += S.circle(x, 62, 19, "f-warn o5 s-warn") + S.d("M" + (x - 19) + " 56 C " + (x - 8) + " 44, " + (x + 8) + " 80, " + (x + 19) + " 68", "s-acc w2");
        if (i < 4) out += S.path([[x + 50, 34], [x + 60, 34], [x + 55, 46]], "f-bad", true) + S.line(x + 55, 46, x + 55, 76, "s-bad dash");
      }
      out += S.text(155, 26, "뉴클레아제가 자르는 곳", "t-bad", "middle");
      out += S.path([[100, 96], [100, 102], [210, 102], [210, 96]], "s-ink") + S.text(155, 118, "되풀이 길이 약 200 염기쌍", "t", "middle");
      out += S.text(430, 102, "심: 히스톤 8개 + DNA 약 147 염기쌍", "t-warn b", "middle");
      out += S.text(540, 118, "사이: 연결 DNA", "t-a", "middle");
      // 전기영동
      out += S.rect(110, 140, 220, 140, "f-surface s-mute", 6);
      out += S.text(170, 136, "조금 자름", "t b", "middle") + S.text(270, 136, "오래 자름", "t b", "middle");
      [800, 600, 400, 200].forEach(function (v, k) {
        out += S.text(100, lg(v) + 4, String(v), "t-m", "end") + S.rect(140, lg(v) - 3, 60, 6, "f-acc" + (k === 0 ? " o3" : k === 1 ? " o5" : ""), 2);
      });
      out += S.text(100, lg(147) + 4, "147", "t-warn b", "end") + S.rect(240, lg(147) - 3, 60, 6, "f-warn", 2);
      out += S.text(60, 150, "염기쌍", "t-m t-s", "middle");
      out += S.lines(352, 176, ["띠 사이의 간격이 일정하다", "→ 보호받는 단위가 같은 간격으로", "   되풀이된다"], "t", null, 17);
      out += S.lines(352, 246, ["연결 DNA 가 다 깎이면", "→ 심에 감긴 길이로 모인다"], "t-warn", null, 17);
      return out;
    }
  });

  /* 3절 — 연결수 역설의 장부 */
  FIG("ch07-link-paradox", {
    title: "연결수 역설의 장부", caption: "DNA 는 히스톤 둘레를 왼쪽으로 약 1.65바퀴 감지만, 뉴클레오솜 하나가 붙잡는 연결수 변화는 약 −1 이다. 납작한 코일의 뒤틀림은 바퀴 수보다 작고(약 −1.5), 표준 설명은 남은 +0.5 를 꼬임이 메운다고 본다.",
    w: 640, h: 250,
    draw: function (S) {
      var out = "", z = 440, u = 140, rows = [
        ["감긴 바퀴 수", -1.65, "f-none s-mute dash", "−1.65(왼쪽으로)", "t-m"],
        ["뒤틀림 Wr 로 세면", -1.5, "f-acc o5", "약 −1.5", "t-a b"],
        ["꼬임 Tw 가 늘어난 몫", 0.5, "f-warn o5", "+0.5(표준 설명)", "t-warn b"],
        ["합 = 잰 연결수 변화", -1.0, "f-ok o5", "−1.0", "t-ok b"]];
      rows.forEach(function (r, i) {
        var y = 44 + i * 40, a = Math.min(z, z + r[1] * u), w = Math.abs(r[1] * u);
        out += S.text(20, y + 15, r[0], i === 3 ? "t b" : "t") + S.rect(a, y, w, 22, r[2], 3);
        out += S.text(r[1] > 0 ? z + w + 8 : z + 8, y + 15, r[3], r[4]);
      });
      out += S.line(z, 34, z, 206, "s-ink");
      [-2, -1, 0, 1].forEach(function (v) { out += S.line(z + v * u, 202, z + v * u, 210, "s-mute") + S.text(z + v * u, 224, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v), "t-m", "middle"); });
      out += S.line(z - 2 * u, 206, z + u, 206, "s-mute");
      out += S.text(20, 240, "ΔLk = ΔTw + ΔWr   →   −1.0 = (+0.5) + (−1.5)", "t-l");
      return out;
    }
  });

  /* 4절 — 계단 모형과 불규칙한 사슬 */
  FIG("ch07-fiber-models", {
    title: "굵어지는 계단인가, 밀도가 다른 사슬인가", caption: "왼쪽은 시험관 구조에서 나온 계단 모형이다. 오른쪽은 세포 안에서 DNA 만 물들여 본 모습을 옮긴 개념 그림이다 — 지름 5~24 nm 의 불규칙한 사슬이고, 간기와 분열기는 굵기가 아니라 밀도가 다르다(사슬의 모양은 지어낸 것).",
    w: 640, h: 262,
    draw: function (S) {
      var out = "", steps = [["11 nm", 4], ["30 nm", 9], ["120 nm", 16], ["300~700 nm", 28]], y = 56;
      out += S.text(150, 26, "계단 모형", "t b", "middle");
      steps.forEach(function (st, i) {
        out += S.rect(40, y, 130, st[1], "f-mute o5", 3) + S.text(184, y + st[1] / 2 + 4, st[0], "t");
        if (i < 3) out += S.arrow(105, y + st[1] + 4, 105, y + st[1] + 22, "s-mute");
        y += st[1] + 28;
      });
      out += S.text(150, 246, "단계마다 더 굵은 섬유로 감긴다", "t-m", "middle");
      out += S.line(306, 16, 306, 250, "s-mute dash");
      out += S.text(470, 26, "세포 안에서 본 것", "t b", "middle");
      function chain(x0, y0, w, h, n, seed, cls) {
        var r = rng(seed), pts = [], px = x0 + w / 2, py = y0 + h / 2, i, a = 0;
        for (i = 0; i < n; i++) {
          a += (r() - 0.5) * 2.4;
          px += 9 * Math.cos(a); py += 9 * Math.sin(a);
          if (px < x0 + 8 || px > x0 + w - 8) { a = Math.PI - a; px = Math.max(x0 + 8, Math.min(x0 + w - 8, px)); }
          if (py < y0 + 8 || py > y0 + h - 8) { a = -a; py = Math.max(y0 + 8, Math.min(y0 + h - 8, py)); }
          pts.push([px, py]);
        }
        return S.rect(x0, y0, w, h, "f-surface s-mute", 8) + S.path(pts, cls);
      }
      out += chain(330, 58, 130, 130, 60, 11, "s-acc w2") + chain(480, 58, 130, 130, 240, 23, "s-acc w2");
      out += S.text(395, 50, "간기 — 성기다", "t", "middle") + S.text(545, 50, "분열기 — 빽빽하다", "t", "middle");
      out += S.text(470, 212, "같은 굵기의 사슬(5~24 nm)", "t-a b", "middle") + S.text(470, 232, "달라지는 것은 한 칸에 든 양이다", "t-a", "middle");
      return out;
    }
  });

  /* 4절 — 분열기 염색체의 고리 배열 */
  FIG("ch07-mitotic-loops", {
    title: "분열기 염색체: 고리 속의 고리", caption: "닭 세포주에서 접촉 지도와 중합체 모의실험으로 얻은 모형을 옮긴 개념 그림이다. 약 400 kb 바깥 고리 안에 약 80 kb 안쪽 고리가 들어 있고, 고리 배열 전체가 콘덴신 뼈대를 따라 나선으로 돈다(고리의 수와 모양은 줄여 그렸다).",
    w: 640, h: 270,
    draw: function (S) {
      var out = "", k, j, x, p, pts = [];
      out += S.line(50, 168, 590, 168, "s-ink w3") + S.text(590, 188, "콘덴신 뼈대", "t b", "end");
      for (k = 0; k < 4; k++) {
        x = 125 + k * 130;
        var p0 = [x - 26, 168], p1 = [x - 86, 22], p2 = [x + 86, 22], p3 = [x + 26, 168];
        out += S.d("M" + p0[0] + " " + p0[1] + " C " + p1[0] + " " + p1[1] + ", " + p2[0] + " " + p2[1] + ", " + p3[0] + " " + p3[1], "s-acc w2");
        for (j = 0; j < 5; j++) {
          p = bez(p0, p1, p2, p3, 0.14 + j * 0.18);
          var dx = p[0] - x, dy = p[1] - 112, L = Math.sqrt(dx * dx + dy * dy);
          out += S.circle(p[0] + 10 * dx / L, p[1] + 10 * dy / L, 10, "f-none s-tag w2");
        }
      }
      out += S.arrow(40, 44, 84, 86, "s-acc") + S.text(20, 34, "바깥 고리 약 400 kb", "t-a b");
      out += S.arrow(318, 26, 300, 44, "s-tag") + S.text(324, 24, "안쪽 고리 약 80 kb", "t-tag b");
      for (k = 0; k <= 108; k++) pts.push([50 + k * 5, 222 + 12 * Math.sin(k * Math.PI / 18)]);
      out += S.path(pts, "s-mute w2");
      out += S.path([[50, 240], [50, 246], [230, 246], [230, 240]], "s-ink") + S.text(140, 262, "나선 한 바퀴 약 12 Mb", "t b", "middle");
      out += S.text(420, 258, "뼈대 자체가 나선으로 돌아 길이가 더 준다", "t-m", "middle");
      return out;
    }
  });

  /* 5절 — 중심절 */
  FIG("ch07-centromere", {
    title: "중심절: 반복 서열 위에 놓인 표지", caption: "약 171 염기쌍 단위가 묶음(고차 반복)을 이루고 묶음이 수천 번 되풀이된다. 동원체는 그 배열 가운데 CENP-A 뉴클레오솜이 놓인 일부에만 선다. 묶음의 크기 12 는 가상의 값이다.",
    w: 640, h: 286,
    draw: function (S) {
      var out = "", i, x, shade = ["o2", "o3", "o5", ""];
      out += S.text(40, 26, "단위 약 171 염기쌍 — 서로 조금씩 다르다", "t");
      for (i = 0; i < 12; i++) out += S.rect(40 + i * 22, 36, 20, 16, "f-acc " + shade[(i * 7) % 4] + " s-acc", 2);
      out += S.path([[40, 58], [40, 64], [302, 64], [302, 58]], "s-ink") + S.text(171, 80, "묶음 하나(고차 반복 단위)", "t b", "middle");
      out += S.line(40, 86, 248, 118, "s-mute dash") + S.line(302, 86, 270, 118, "s-mute dash");
      out += S.text(40, 112, "배열", "t-m");
      for (i = 0; i < 24; i++) { x = 40 + i * 23; out += S.rect(x, 120, 21, 18, i === 9 ? "f-acc o5 s-acc w2" : "f-acc o2 s-acc", 2); }
      out += S.text(600, 112, "묶음이 수천 번 — 묶음끼리는 거의 같다", "t", "end");
      // CENP-A 가 놓인 구간
      for (i = 10; i < 16; i++) { x = 40 + i * 23 + 10; out += S.circle(x, 156, 8, "f-warn s-warn"); }
      out += S.rect(264, 170, 150, 12, "f-ok o5 s-ok", 4) + S.text(424, 181, "동원체", "t-ok b");
      [285, 312, 339, 366, 393].forEach(function (mx) { out += S.line(mx, 182, mx, 236, "s-ok"); });
      out += S.text(339, 254, "방추사", "t-ok", "middle");
      out += S.arrow(196, 186, 262, 162, "s-warn") + S.lines(40, 184, ["CENP-A 뉴클레오솜이", "놓인 곳"], "t-warn b", null, 16);
      out += S.lines(452, 216, ["나머지 배열은", "이질염색질로 남는다"], "t-m", null, 16);
      out += S.text(320, 278, "자리를 정하는 것은 서열이 아니라 그 위에 놓인 표지다", "t-a b", "middle");
      return out;
    }
  });

  /* 6절 — 끝 복제 문제와 텔로머레이스 */
  FIG("ch07-end-replication", {
    title: "끝은 왜 닳고 어떻게 메우는가", caption: "지연 가닥의 마지막 RNA 프라이머가 떨어져 나간 자리는 메울 수 없다 — DNA 중합효소에 3′ 끝을 내줄 바깥쪽 조각이 없기 때문이다. 텔로머레이스는 제 RNA 를 주형으로 주형 가닥의 3′ 끝을 늘려 프라이머가 설 자리를 다시 만든다.",
    w: 640, h: 306,
    draw: function (S) {
      var out = "";
      function tpl(y, x2, cls) { return S.line(40, y, 56, y, "s-mute dash") + S.line(56, y, x2, y, cls || "s-ink w2"); }
      function primer(x, y, w) { return S.rect(x, y - 4, w, 8, "f-warn", 2); }
      // ① 지연 가닥
      out += S.text(20, 26, "① 끝에서 지연 가닥을 만든다", "t b");
      out += tpl(48, 520) + S.text(528, 52, "3′ 끝", "t-m") + S.text(60, 40, "주형", "t-m t-s");
      [[70, 190, 26], [226, 346, 26], [382, 484, 36]].forEach(function (f) {
        out += S.arrow(f[1], 70, f[0], 70, "s-acc w2") + primer(f[1], 70, f[2]);
      });
      out += S.text(536, 74, "RNA 프라이머", "t-warn") + S.text(60, 90, "새 가닥 — 조각마다 프라이머에서 시작해 안쪽으로 자란다", "t-m t-s");
      // ② 프라이머 제거
      out += S.text(20, 130, "② 프라이머를 떼고 DNA 로 메운다", "t b");
      out += tpl(152, 520) + S.line(70, 174, 484, 174, "s-acc w2");
      out += S.rect(484, 166, 36, 16, "f-bad o2 s-bad dash", 2);
      out += S.lines(530, 164, ["메울 수 없다", "→ 그만큼 짧아진다"], "t-bad b", null, 16);
      out += S.text(60, 194, "가운데의 빈 곳은 바깥쪽 조각의 3′ 끝에서 이어 메운다 — 맨 끝에는 바깥쪽 조각이 없다", "t-m t-s");
      // ③ 텔로머레이스
      out += S.text(20, 234, "③ 텔로머레이스가 주형을 늘린다", "t b");
      out += tpl(256, 520) + S.line(520, 256, 606, 256, "s-ok w3");
      out += S.ellipse(572, 250, 40, 20, "f-ok o2 s-ok") + S.text(572, 240, "RNA 주형", "t-ok t-s", "middle");
      out += S.line(70, 278, 484, 278, "s-acc w2") + S.arrow(570, 278, 486, 278, "s-acc w2") + primer(570, 278, 30);
      out += S.text(60, 298, "늘어난 주형 위에 프라이머가 한 번 더 선다 → 잃은 만큼을 되찾는다", "t-ok");
      return out;
    }
  });

  /* 7절 — 유전자 밀도와 유전체 크기 */
  FIG("ch07-gene-density", {
    title: "같은 150 kb, 다른 밀도", caption: "효모는 약 2 kb 마다 유전자가 하나, 사람은 평균 약 153 kb 마다 하나다. 아래는 유전체 크기를 로그 눈금으로 놓은 것이다. 유전자의 길이와 엑손의 수는 지어낸 개념 그림이고, 개수와 크기만 본문의 값이다.",
    w: 640, h: 300,
    draw: function (S) {
      var out = "", i, x0 = 50, W = 540, n = 73, p = W / n, lx = function (mb) { return 150 + 95 * Math.log(mb) / Math.LN10; };
      out += S.text(x0, 24, "효모 — 150 kb 에 유전자 약 73개", "t b");
      out += S.rect(x0, 32, W, 16, "f-surface s-mute", 3);
      for (i = 0; i < n; i++) out += S.rect(x0 + i * p + 1, 34, p - 2.4, 12, "f-acc o5");
      out += S.text(x0, 80, "사람 — 150 kb 에 평균 1개", "t b");
      out += S.rect(x0, 88, W, 16, "f-surface s-mute", 3);
      out += S.line(200, 96, 420, 96, "s-acc");
      [200, 236, 262, 300, 331, 368, 396, 412].forEach(function (x) { out += S.rect(x, 90, 5, 12, "f-acc"); });
      [70, 96, 131, 150, 172, 436, 452, 480, 501, 522, 548, 566].forEach(function (x) { out += S.rect(x, 91, 12, 10, "f-tag o3"); });
      out += S.text(310, 122, "유전자 하나(대부분 인트론)", "t-a", "middle") + S.text(590, 122, "흩어진 반복", "t-tag", "end");
      out += S.path([[x0, 54], [x0, 60], [x0 + W, 60], [x0 + W, 54]], "s-mute") + S.text(x0 + W, 74, "150 kb", "t-m t-s", "end");
      // 유전체 크기(로그)
      out += S.text(x0, 164, "유전체 크기(로그 눈금 — 한 칸이 10배)", "t b");
      [["효모", 12.1, "12.1 Mb", "f-acc o5"], ["사람", 3055, "3,055 Mb", "f-acc o5"], ["폐어", 43000, "약 43,000 Mb · 반복 약 90 %", "f-tag o5"]].forEach(function (r, k) {
        var y = 178 + k * 26;
        out += S.text(140, y + 14, r[0], "t", "end") + S.rect(150, y, lx(r[1]) - 150, 18, r[3], 3) + (k === 2 ? S.text(lx(r[1]) - 8, y + 14, r[2], "t b", "end") : S.text(lx(r[1]) + 8, y + 14, r[2], "t"));
      });
      [1, 10, 100, 1000, 10000].forEach(function (v, k) { out += S.line(lx(v), 258, lx(v), 264, "s-mute") + S.text(lx(v), 280, ["1 Mb", "10", "100", "1,000", "10,000"][k], "t-m t-s", "middle"); });
      out += S.line(150, 258, lx(100000), 258, "s-mute");
      return out;
    }
  });

  /* 8절 — 유전자 가족과 가짜 유전자 */
  FIG("ch07-gene-family", {
    title: "복사하고, 고치고, 버린다", caption: "위: 중복으로 생긴 사본이 가는 세 갈래. 아래: mRNA 가 역전사되어 다른 자리에 끼어들면 인트론과 프로모터가 없고 A 꼬리가 남은 사본, 곧 가공된 가짜 유전자가 된다.",
    w: 640, h: 300,
    draw: function (S) {
      var out = "";
      out += S.box(24, 50, 104, 26, "조상 유전자", "f-soft s-acc") + S.arrow(132, 63, 196, 63, "s-ink") + S.text(164, 54, "중복", "t-m t-s", "middle");
      out += S.line(200, 63, 400, 63, "s-mute w2") + S.box(212, 50, 76, 26, "사본 1", "f-soft s-acc") + S.box(312, 50, 76, 26, "사본 2", "f-soft s-tag");
      out += S.arrow(392, 54, 436, 30, "s-ok") + S.arrow(392, 63, 436, 63, "s-acc") + S.arrow(392, 72, 436, 98, "s-bad");
      out += S.text(442, 32, "둘 다 쓴다 — 산물이 는다", "t-ok") + S.text(442, 67, "달라져서 나눠 쓴다", "t-a") + S.text(442, 103, "망가진다 → 가짜 유전자", "t-bad");
      out += S.line(20, 132, 620, 132, "s-mute dash");
      // 가공된 가짜 유전자
      out += S.text(24, 158, "유전자 — 프로모터 · 엑손 · 인트론", "t b");
      out += S.line(40, 180, 290, 180, "s-mute w2") + S.path([[50, 180], [50, 166], [64, 170], [50, 174]], "f-ok s-ok", true);
      [[76, 44], [156, 34], [232, 44]].forEach(function (e) { out += S.rect(e[0], 172, e[1], 16, "f-acc o5 s-acc", 2); });
      out += S.arrow(176, 194, 176, 222, "s-ink") + S.text(184, 212, "전사 · 인트론 제거", "t-m t-s");
      out += S.rect(110, 228, 122, 16, "f-acc o5 s-acc", 2) + S.text(238, 241, "AAAA", "t-warn b") + S.text(24, 241, "mRNA", "t b");
      out += S.arrow(286, 236, 372, 236, "s-bad") + S.text(329, 228, "역전사", "t-bad t-s", "middle") + S.text(329, 254, "끼어든다", "t-bad t-s", "middle");
      out += S.line(380, 236, 620, 236, "s-mute w2") + S.rect(420, 228, 122, 16, "f-bad o3 s-bad", 2) + S.text(548, 241, "AAAA", "t-warn b");
      out += S.text(500, 212, "다른 염색체의 어느 자리", "t-m t-s", "middle");
      out += S.text(500, 272, "가공된 가짜 유전자", "t-bad b", "middle") + S.text(500, 290, "인트론 ✗ · 프로모터 ✗ · A 꼬리 ○", "t", "middle");
      return out;
    }
  });

  /* 9절 — 직렬 반복과 산재 반복 */
  FIG("ch07-repeat-classes", {
    title: "줄지은 반복, 흩어진 반복", caption: "직렬 반복은 한곳에서 횟수가 달라지고, 산재 반복은 유전체 곳곳에 사본이 흩어진다. 아래는 4글자 단위 직렬 반복 한 자리를 두 사람에서 잰 가상의 예다 — 길이가 곧 횟수다.",
    w: 640, h: 300,
    draw: function (S) {
      var out = "", i;
      out += S.rect(40, 44, 560, 16, "f-surface s-mute", 4);
      for (i = 0; i < 14; i++) out += S.rect(150 + i * 9, 45, 8, 14, "f-warn s-warn");
      [62, 108, 304, 352, 408, 446, 512, 566].forEach(function (x) { out += S.rect(x, 45, 16, 14, "f-tag o5 s-tag"); });
      out += S.text(213, 34, "직렬 반복 — 한곳에 줄지어", "t-warn b", "middle") + S.text(440, 34, "산재 반복 — 곳곳에 한 벌씩", "t-tag b", "middle");
      out += S.text(213, 78, "횟수가 사람마다 다르다", "t-m", "middle") + S.text(440, 78, "대부분 전이 요소에서 왔다(9장)", "t-m", "middle");
      out += S.line(20, 96, 620, 96, "s-mute dash");
      out += S.text(40, 122, "짧은 직렬 반복 한 자리(단위 4글자, 옆 서열 합 100 염기쌍)", "t b");
      function allele(y, n, name) {
        var s = S.text(40, y + 11, name, "t") + S.rect(150, y, 34, 14, "f-mute o5", 2), k;
        for (k = 0; k < n; k++) s += S.rect(186 + k * 16, y, 14, 14, "f-warn o5 s-warn", 2);
        s += S.rect(188 + n * 16, y, 34, 14, "f-mute o5", 2);
        return s + S.text(232 + n * 16, y + 11, n + "번", "t-warn b") + S.text(600, y + 11, (100 + 4 * n) + " 염기쌍", "t", "end");
      }
      out += allele(140, 7, "사람 1 · 한 벌") + allele(162, 9, "사람 1 · 다른 벌");
      out += allele(200, 8, "사람 2 · 한 벌") + allele(222, 8, "사람 2 · 다른 벌");
      out += S.text(600, 132, "증폭한 길이", "t-m t-s", "end");
      out += S.text(320, 268, "길이 = 옆 서열 + 단위 × 횟수   →   사람 1: 128 · 136,  사람 2: 132 · 132", "t-a b", "middle");
      out += S.text(320, 290, "이런 자리를 여럿 재면 사람마다 다른 조합이 나온다", "t-m", "middle");
      return out;
    }
  });
})();
