/* genomics-figs-ch01.js — 1장 「유전체 · 전사체 · 단백질체」의 그림. 색은 클래스로만(genomics-figs.js 머리말).
   색의 뜻: acc = DNA · 기준, tag = RNA(둘째 계열), ink = 단백질, ok = 같다 · 충분하다, bad = 우연 · 모자람, warn = 주의 · 사람마다 다름, mute = 배경. */
(function () {
  "use strict";
  var FIG = window.GENOMICS_FIGS.FIG;

  /* 4절 — 같은 유전체, 다른 전사체 · 단백질체 */
  FIG("ch01-three-omes", {
    title: "세 층: 유전체 · 전사체 · 단백질체",
    caption: "두 세포의 유전체(왼쪽)는 같다. 어느 유전자에서 RNA 가 얼마나 나오는지(가운데), 단백질이 얼마나 있는지(오른쪽)가 세포마다 다르다. RNA 가 많다고 단백질이 꼭 많지는 않다(7절).",
    w: 640, h: 286,
    draw: function (S) {
      var out = "", cols = [190, 380, 555];
      var heads = ["유전체", "전사체", "단백질체"], subs = ["한 생물의 DNA 전체", "그때 있는 RNA 전체", "그때 있는 단백질 전체"];
      heads.forEach(function (h, i) {
        out += S.text(cols[i], 24, h, "t-l", "middle") + S.text(cols[i], 42, subs[i], "t-m t-s", "middle");
      });
      var rows = [
        { y: 104, name: "간세포", rna: [3, 1, 0, 2, 0, 0], pro: [2, 3, 0, 1, 0, 0] },
        { y: 192, name: "신경세포", rna: [0, 1, 2, 0, 3, 1], pro: [0, 3, 1, 0, 2, 2] }
      ];
      rows.forEach(function (r) {
        var y = r.y, k, j, x;
        out += S.rect(96, y - 32, 534, 64, "f-surface", 8);
        out += S.text(20, y + 4, r.name, "t b");
        // 유전체 — 두 줄이 똑같다
        out += S.line(114, y, 266, y, "s-mute w2");
        for (k = 0; k < 6; k++) out += S.rect(120 + k * 24, y - 7, 20, 14, "f-acc o5 s-acc", 2);
        out += S.arrow(274, y, 300, y, "s-mute");
        // 전사체 — 켜진 유전자에서만 RNA 가 나온다
        for (k = 0; k < 6; k++) {
          x = 310 + k * 24;
          if (!r.rna[k]) { out += S.line(x + 4, y, x + 16, y, "s-mute dash"); continue; }
          for (j = 0; j < r.rna[k]; j++) {
            var yy = y + (j - (r.rna[k] - 1) / 2) * 9;
            out += S.d("M" + x + " " + yy + " q5 -6 10 0 t10 0", "s-tag w2");
          }
        }
        out += S.arrow(458, y, 480, y, "s-mute");
        // 단백질체
        for (k = 0; k < 6; k++) {
          x = 495 + k * 24;
          if (!r.pro[k]) { out += S.line(x - 6, y, x + 6, y, "s-mute dash"); continue; }
          for (j = 0; j < r.pro[k]; j++) out += S.circle(x, y + (j - (r.pro[k] - 1) / 2) * 10, 4, "f-ink o5 s-ink");
        }
      });
      out += S.line(120, 242, 260, 242, "s-ok w2") + S.text(190, 262, "두 세포가 같다 · 거의 고정", "t-ok", "middle");
      out += S.line(310, 242, 622, 242, "s-tag w2") + S.text(466, 262, "세포의 종류 · 시간 · 자극에 따라 달라진다", "t-tag", "middle");
      return out;
    }
  });

  /* 2절 — 염기쌍 · 일정한 폭 · 상보성 */
  FIG("ch01-base-pairing", {
    title: "이중나선을 펴서 본 염기쌍",
    caption: "긴 염기(퓨린)는 짧은 염기(피리미딘)와만 짝을 지으므로 어느 쌍이든 폭이 같다. 두 가닥은 방향이 서로 반대이고, 한 가닥의 순서가 맞은편 가닥의 순서를 하나로 정한다.",
    w: 640, h: 322,
    draw: function (S) {
      var out = "", top = ["A", "G", "T", "C", "G", "A"], pair = { A: "T", T: "A", G: "C", C: "G" };
      var yT = 44, yB = 164, LONG = 66, SHORT = 42;
      function isPurine(b) { return b === "A" || b === "G"; }
      function cls(b) { return (b === "A" || b === "T") ? "f-acc o3 s-acc" : "f-tag o3 s-tag"; }
      out += S.text(220, 24, "뼈대(당–인산): 서열이 달라도 똑같다", "t-m", "middle");
      out += S.line(48, yT, 392, yT, "s-mute w3") + S.line(48, yB, 392, yB, "s-mute w3");
      out += S.text(38, yT + 4, "5′", "t-m", "end") + S.text(402, yT + 4, "3′", "t-m");
      out += S.text(38, yB + 4, "3′", "t-m", "end") + S.text(402, yB + 4, "5′", "t-m");
      top.forEach(function (b, i) {
        var cx = 80 + i * 56, c = pair[b], h1 = isPurine(b) ? LONG : SHORT, h2 = isPurine(c) ? LONG : SHORT;
        out += S.rect(cx - 15, yT + 4, 30, h1, cls(b), 3) + S.text(cx, yT + 4 + h1 / 2 + 4, b, "t b", "middle");
        out += S.rect(cx - 15, yB - 4 - h2, 30, h2, cls(c), 3) + S.text(cx, yB - 4 - h2 / 2 + 4, c, "t b", "middle");
      });
      out += S.text(220, 190, "염기는 안쪽: 정보는 염기의 순서에만 있다", "t-m", "middle");
      // 폭이 일정하다
      out += S.arrow(432, 104, 432, yT + 2, "s-ok") + S.arrow(432, 104, 432, yB - 2, "s-ok");
      out += S.lines(442, 100, ["어느 쌍이든", "폭이 같다"], "t-ok");
      // 범례 — 길이로 퓨린 · 피리미딘을 가른다
      out += S.rect(528, 40, 14, 34, "f-surface s-ink", 2) + S.text(550, 54, "퓨린 A · G", "t") + S.text(550, 69, "고리 둘(길다)", "t-m t-s");
      out += S.rect(528, 96, 14, 20, "f-surface s-ink", 2) + S.text(550, 104, "피리미딘 T · C", "t") + S.text(550, 119, "고리 하나(짧다)", "t-m t-s");
      out += S.rect(528, 138, 14, 10, "f-acc o3 s-acc", 2) + S.text(550, 147, "A–T 쌍", "t-s");
      out += S.rect(528, 156, 14, 10, "f-tag o3 s-tag", 2) + S.text(550, 165, "G–C 쌍", "t-s");
      // 아래 — 한 가닥이 본이 된다
      out += S.line(30, 208, 610, 208, "s-mute dash");
      out += S.text(48, 230, "두 가닥을 풀면: 한 가닥이 다른 가닥의 본이 된다", "t b");
      top.forEach(function (b, i) {
        var cx = 80 + i * 56, c = pair[b], done = i < 4;
        out += S.rect(cx - 15, 244, 30, 22, cls(b), 3) + S.text(cx, 259, b, "t b", "middle");
        out += S.arrow(cx, 269, cx, 283, "s-ok");
        out += S.rect(cx - 15, 286, 30, 22, done ? cls(c) : "f-none s-mute dash", 3) + S.text(cx, 301, c, done ? "t b" : "t-m", "middle");
      });
      out += S.text(402, 259, "풀린 가닥(주형)", "t");
      out += S.text(402, 301, "새 가닥: 짝이 하나로 정해진다", "t-ok");
      return out;
    }
  });

  /* 3절 — 같은 유전체를 세 가지 기준으로 센다 */
  FIG("ch01-genome-composition", {
    title: "사람 유전체를 세는 세 가지 눈금",
    caption: "띠 하나가 유전체 전체다. 암호화 서열은 왼쪽 끝의 가는 줄만큼이다. 세 띠는 서로 다른 것을 세므로 숫자가 어긋나지 않는다. 띠의 길이만 몫이고 자리는 실제 위치가 아니다. 나머지 99 % 안의 몫은 본문에 없어 나누지 않았다.",
    w: 640, h: 262,
    draw: function (S) {
      var out = "", x0 = 40, W = 560, H = 22;
      // ① 암호화 1 %
      out += S.text(x0, 28, "단백질을 암호화하는 서열: 약 1 %", "t-a b");
      out += S.rect(x0, 38, W, H, "f-surface s-mute", 3) + S.rect(x0, 38, W * 0.01, H, "f-acc");
      out += S.text(x0 + W / 2, 53, "나머지 99 %", "t-m", "middle");
      out += S.text(x0, 78, "인트론 · 조절 서열 · 비암호화 RNA 유전자 · 퍼진 서열의 흔적 · 반복 서열 · 모르는 서열", "t-m t-s");
      // ② 생화학적 활동 80 %
      out += S.text(x0, 114, "생화학적 활동이 관찰된 몫: 80 %", "t-tag b");
      out += S.rect(x0, 124, W, H, "f-surface s-mute", 3) + S.rect(x0, 124, W * 0.8, H, "f-tag o3", 3);
      out += S.text(x0 + W * 0.4, 139, "전사된다 · 단백질이 붙는다 · 염색질에 표지가 있다", "t", "middle");
      // ③ 2022년에 채워진 8 %
      out += S.text(x0, 180, "2022년에야 채워진 몫: 약 8 %", "t-warn b");
      out += S.rect(x0, 190, W, H, "f-surface s-mute", 3) + S.rect(x0, 190, W * 0.08, H, "f-warn o5", 3);
      out += S.text(x0 + W * 0.08 + 10, 205, "새 서열 약 2억 염기쌍 · 대부분 반복 서열", "t-m");
      out += S.text(320, 244, "「기능이 있다」(80 %)와 「아미노산 서열을 적었다」(1 %)는 다른 것을 센다", "t-m", "middle");
      return out;
    }
  });

  /* 5절 — 4 · 16 · 64 와 아미노산 20 */
  FIG("ch01-codon-count", {
    title: "글자 수와 낱말의 가짓수",
    caption: "칸 하나가 낱말 하나다. 한 글자(4)와 두 글자(16)로는 아미노산 20가지를 다 적지 못하고, 세 글자(64)에서 처음 남는다. 남는 낱말이 축퇴가 된다.",
    w: 640, h: 284,
    draw: function (S) {
      var out = "", P = 14, C = 13, k, r, c;
      out += S.text(320, 22, "적어야 할 것: 아미노산 20가지", "t b", "middle");
      for (k = 0; k < 20; k++) out += S.rect(180 + k * P, 32, C, C, "f-ok o5", 2);
      // 한 글자
      out += S.text(110, 82, "한 글자", "t b", "middle");
      ["A", "C", "G", "T"].forEach(function (b, i) {
        out += S.rect(82 + i * P, 140, C, C, "f-mute o3", 2) + S.text(82 + i * P + 6.5, 150, b, "t-s", "middle");
      });
      // 두 글자
      out += S.text(290, 82, "두 글자", "t b", "middle");
      for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) out += S.rect(262 + c * P, 119 + r * P, C, C, "f-mute o3", 2);
      // 세 글자
      out += S.text(490, 82, "세 글자(코돈)", "t b", "middle");
      for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) out += S.rect(434 + c * P, 91 + r * P, C, C, (r === 7 && c > 4) ? "f-warn" : "f-acc o5", 2);
      out += S.arrow(152, 146, 248, 146, "s-acc") + S.text(200, 139, "× 4", "t-a t-s", "middle");
      out += S.arrow(332, 146, 420, 146, "s-acc") + S.text(376, 139, "× 4", "t-a t-s", "middle");
      out += S.text(110, 228, "4가지", "t-l", "middle") + S.text(110, 246, "20에 모자란다", "t-bad", "middle");
      out += S.text(290, 228, "16가지", "t-l", "middle") + S.text(290, 246, "20에 모자란다", "t-bad", "middle");
      out += S.text(490, 228, "64가지", "t-l", "middle") + S.text(490, 246, "아미노산 61 + 종결 3", "t-ok", "middle");
      out += S.text(320, 272, "글자 n 개로 만드는 낱말은 4^n 가지 — 3이 가장 짧은 길이다", "t-m", "middle");
      return out;
    }
  });

  /* 6절 — 유전자 하나에서 단백질형 여럿 */
  FIG("ch01-one-gene-many-proteins", {
    title: "유전자 하나, 단백질형 여럿",
    caption: "엑손을 다르게 골라 이으면 전사물이 갈리고, 번역된 뒤 붙는 화학기가 다시 갈린다. 여기에 사람마다 다른 서열 변이가 곱해진다. 서열과 변형이 다른 분자 하나하나가 단백질형이다. 아세틸기 · 유비퀴틴 · 잘림은 그리지 않았다.",
    w: 640, h: 322,
    draw: function (S) {
      var out = "", gy = 166, k;
      out += S.text(85, 22, "유전자 하나", "t b", "middle") + S.text(85, 40, "× 사람마다 다른 서열 변이", "t-warn t-s", "middle");
      out += S.text(292, 22, "전사물 여럿", "t b", "middle") + S.text(292, 40, "× 대체 스플라이싱", "t-tag t-s", "middle");
      out += S.text(510, 22, "단백질형 여럿", "t b", "middle") + S.text(510, 40, "× 번역 뒤 변형", "t-a t-s", "middle");
      // 유전자 — 엑손 4개와 그 사이 인트론
      out += S.line(20, gy, 152, gy, "s-mute w2");
      for (k = 0; k < 4; k++) out += S.rect(26 + k * 32, gy - 9, 24, 18, "f-acc o3 s-acc", 2) + S.text(38 + k * 32, gy + 4, String(k + 1), "t-s", "middle");
      out += S.text(85, gy + 30, "엑손 넷 · 사이는 인트론", "t-m t-s", "middle");
      out += S.circle(102, gy - 16, 4, "f-warn") + S.text(110, gy - 13, "변이", "t-warn t-s");
      // 전사물 셋
      var ts = [{ y: 82, ex: [1, 2, 3, 4] }, { y: 166, ex: [1, 2, 4] }, { y: 250, ex: [1, 3, 4] }];
      var marks = [
        [[], ["p", "p"]],
        [["p"], ["s"]],
        [[], ["p", "s"]]
      ];
      ts.forEach(function (t, ti) {
        var y = t.y, x0 = 244;
        out += S.arrow(158, gy + (ti - 1) * 6, 234, y, "s-mute");
        t.ex.forEach(function (e, i) {
          out += S.rect(x0 + i * 24, y - 9, 24, 18, "f-tag o3 s-tag", 2) + S.text(x0 + i * 24 + 12, y + 4, String(e), "t-s", "middle");
        });
        var len = t.ex.length * 28;
        [0, 1].forEach(function (f) {
          var py = y + (f ? 16 : -16), px = 452;
          out += S.arrow(x0 + 104, y, 442, py, "s-mute");
          out += S.rect(px, py - 6, len, 12, "f-ink o2 s-ink", 6);
          marks[ti][f].forEach(function (m, mi) {
            var mx = px + 22 + mi * 34;
            out += m === "p" ? S.circle(mx, py - 9, 4.5, "f-acc") : S.rect(mx - 4, py - 14, 8, 8, "f-ink");
          });
        });
      });
      // 범례
      out += S.circle(250, 302, 4.5, "f-acc") + S.text(260, 306, "인산기", "t-s");
      out += S.rect(316, 298, 8, 8, "f-ink") + S.text(330, 306, "당 사슬", "t-s");
      out += S.text(392, 306, "숫자는 엑손 번호 — 빠진 번호가 건너뛴 엑손", "t-m t-s");
      return out;
    }
  });

  /* 7절 — 관문과 가장 단순한 모형 */
  FIG("ch01-information-filter", {
    title: "유전체에서 단백질까지의 관문",
    caption: "유전체에 적힌 것이 단백질이 되려면 관문을 차례로 지나야 하고, 관문마다 속도가 있다. 아래는 그 가운데 번역과 분해만 남긴 가장 단순한 모형이다.",
    w: 640, h: 284,
    draw: function (S) {
      var out = "", gates = [["염색질이", "열린다"], ["전사가", "시작된다"], ["가공되어", "핵 밖으로"], ["분해 전에", "번역된다"], ["접히고", "변형된다"], ["결국", "분해된다"]];
      var bw = 90, gap = 16, x0 = 10;
      var bands = [["DNA", "s-acc", "t-a"], ["전령 RNA", "s-tag", "t-tag"], ["단백질", "s-ink", "t"]];
      bands.forEach(function (b, i) {
        var bx = x0 + i * 2 * (bw + gap);
        out += S.text(bx + bw + gap / 2, 20, b[0], b[2] + " b", "middle") + S.line(bx, 30, bx + 2 * bw + gap, 30, b[1] + " w2");
      });
      gates.forEach(function (g, i) {
        var x = x0 + i * (bw + gap), layer = Math.floor(i / 2);
        out += S.rect(x, 44, bw, 46, ["f-soft s-acc", "f-surface s-tag", "f-surface s-ink"][layer], 6);
        out += S.text(x + bw / 2, 63, g[0], "t", "middle") + S.text(x + bw / 2, 79, g[1], "t", "middle");
        if (i < 5) out += S.arrow(x + bw + 2, 67, x + bw + gap - 2, 67, "s-mute");
      });
      out += S.text(320, 114, "관문마다 속도가 있다", "t-m", "middle");
      out += S.line(30, 132, 610, 132, "s-mute dash");
      // 모형
      out += S.lines(24, 172, ["가장 단순한", "모형"], "t-m");
      out += S.box(128, 152, 124, 38, "전령 RNA m 개", "f-surface s-tag");
      out += S.arrow(256, 171, 336, 171, "s-ink") + S.text(296, 163, "번역 k_tl", "t-a t-s", "middle");
      out += S.box(340, 152, 110, 38, "단백질 P 개", "f-surface s-ink");
      out += S.arrow(454, 171, 534, 171, "s-ink") + S.text(494, 163, "k_deg", "t-a t-s", "middle");
      out += S.text(542, 175, "분해", "t-m");
      out += S.text(320, 228, "변화가 멈춘 상태: P = m × k_tl ÷ k_deg", "t-l", "middle");
      out += S.text(320, 256, "전령 RNA 가 같아도 번역 · 분해 속도가 다르면 단백질의 양이 다르다", "t-m", "middle");
      return out;
    }
  });

  /* 8절 — 한꺼번에 많이 검정하면 */
  FIG("ch01-many-tests", {
    title: "한꺼번에 검정하면 섞이는 우연",
    caption: "진짜 차이가 하나도 없어도 기준이 0.05 이면 그 몫만큼 「유의」가 나온다(왼쪽의 색칠한 점). 기준을 낮추면 우연은 눌리지만 진짜 차이도 함께 놓친다. 점은 유전자를 줄여 그린 것이다.",
    w: 640, h: 262,
    draw: function (S) {
      var out = "", hit = { "3,1": 1, "17,0": 1, "9,2": 1, "14,3": 1, "1,5": 1, "6,6": 1, "12,7": 1, "18,8": 1, "4,9": 1, "10,4": 1 };
      out += S.text(320, 22, "진짜 차이가 하나도 없는 유전자 20,300개를 하나씩 검정한다", "t b", "middle");
      function grid(x0, withHit) {
        var s = "", r, c;
        for (r = 0; r < 10; r++) for (c = 0; c < 20; c++) {
          var on = withHit && hit[c + "," + r];
          s += S.circle(x0 + c * 12, 78 + r * 12, on ? 4.5 : 3.2, on ? "f-bad" : "f-mute o3");
        }
        return s;
      }
      out += S.text(160, 56, "기준 0.05", "t-l", "middle") + grid(46, true);
      out += S.text(480, 56, "기준 0.05 ÷ 20,300 = 약 2.5 × 10^(−6)", "t-l", "middle") + grid(366, false);
      out += S.arrow(292, 132, 348, 132, "s-acc") + S.text(320, 122, "기준을 낮춘다", "t-a t-s", "middle");
      out += S.text(160, 218, "20,300 × 0.05 = 1,015개", "t-bad b", "middle") + S.text(160, 236, "우연히 「유의」하게 나온다", "t", "middle");
      out += S.text(480, 218, "우연한 발견은 통틀어 5 % 아래", "t-ok b", "middle") + S.text(480, 236, "대신 진짜 차이도 많이 놓친다", "t-warn", "middle");
      return out;
    }
  });
})();
