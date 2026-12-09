/* ailab-labs-2.js — 「AI 기초 실험실」 3 · 4 · 5단계 실험 (엔진은 ailab-labs.js)
   모두 화면 안에서 만든 가상의 값이다. 5단계의 임베딩 · 어텐션 · 다음 낱말 확률은 원리를 보이려고 손으로 놓은 장난감 수치다
   (실제 모델에서 뽑은 값이 아니다 — 화면에도 그렇게 적는다). */
(function () {
  "use strict";
  var L = window.AILAB_LABS, LAB = L.LAB, U = L.util, S = L.svg, pct = U.pct, fix = U.fix;
  function pfmt(d) { return function (v) { return pct(v, d || 0); }; }
  function mean(a) { var t = 0; a.forEach(function (v) { t += v; }); return a.length ? t / a.length : 0; }
  function sd(a) { var m = mean(a), t = 0; a.forEach(function (v) { t += (v - m) * (v - m); }); return a.length > 1 ? Math.sqrt(t / (a.length - 1)) : 0; }

  /* ════════ 3단계 — 검증 ════════ */

  function kfDraw(s) {
    var r = U.rng(100 + s.seed), ok = [], i;
    for (i = 0; i < 40; i++) ok.push(r() < 0.8 ? 1 : 0);
    s.ok = ok;
    s.hold.push(mean(ok.slice(32)));            // 마지막 8개만 떼어 한 번 채점
    s.cv.push(mean(ok));                        // k겹: 40개가 모두 한 번씩 시험에 쓰인다
    if (s.hold.length > 40) { s.hold.shift(); s.cv.shift(); }
  }
  LAB("kfold", {
    mission: "k 를 5 이상에 두고 열 번 넘게 다시 뽑아, 아래 두 줄의 점이 퍼진 정도를 견준다.",
    controls: [
      { id: "k", label: "겹 수 k", type: "range", min: 2, max: 10, step: 1, value: 5, fmt: function (v) { return v + "겹"; }, on: function (s) { s.n5 = 0; } },
      { id: "again", label: "다시 뽑기", type: "button", act: function (s) { s.seed++; kfDraw(s); if (s.k >= 5) s.n5++; } },
    ],
    init: function (s) { s.seed = 1; s.hold = []; s.cv = []; s.n5 = 0; kfDraw(s); },
    view: function (s) {
      var g = "", i, f, sz = 40 / s.k, folds = [], X = S.scale(0.3, 1, 150, 540);
      for (f = 0; f < s.k; f++) folds.push([]);
      for (i = 0; i < 40; i++) {
        f = Math.min(s.k - 1, Math.floor(i / sz)); folds[f].push(s.ok[i]);
        g += S.rect(14 + i * 13.3, 22, 11.6, 16, (f % 2 ? "f-acc o5" : "f-acc") + "", ' rx="2"') + S.circle(14 + i * 13.3 + 5.8, 48, 2.6, s.ok[i] ? "f-ok" : "f-bad");
      }
      var sc = folds.map(mean);
      g += S.text(14, 14, "표본 40개 — 색 띠 하나가 한 겹, 점은 맞힘(초록) · 틀림(빨강)", "t-m");
      function strip(y, label, arr, cls) {
        var o = S.text(14, y + 4, label, "t") + S.line(150, y, 540, y, "s-mute");
        arr.forEach(function (v) { o += S.circle(X(U.clamp(v, 0.3, 1)), y, 4.5, cls); });
        return o;
      }
      g += strip(86, "이번 겹별 점수", sc, "f-acc o5") + strip(122, "8개만 떼어 한 번", s.hold, "f-warn o5") + strip(158, "k겹 평균", s.cv, "f-ok o5");
      [0.4, 0.6, 0.8, 1].forEach(function (v) { g += S.line(X(v), 166, X(v), 172, "s-mute") + S.text(X(v), 186, (v * 100) + " %", "t-m", "middle"); });
      g += S.line(X(0.8), 70, X(0.8), 166, "s-ink dash") + S.text(X(0.8), 66, "참값 80 %", "t-m", "middle");
      return {
        svg: S.svg(560, 192, g, "k겹 교차검증과 한 번 나누기의 흔들림"),
        stats: [{ label: "다시 뽑은 횟수", value: s.hold.length + "" }, { label: "겹별 점수 범위", value: pct(Math.min.apply(null, sc)) + " ~ " + pct(Math.max.apply(null, sc)) },
          { label: "한 번 나눈 점수의 표준편차", value: fix(sd(s.hold), 3) }, { label: "k겹 평균의 표준편차", value: fix(sd(s.cv), 3) }],
        note: "모델의 참 성능은 늘 80 % 로 같다. 달라지는 것은 어떤 표본이 시험에 뽑혔느냐뿐이다.",
      };
    },
    done: function (s) { return s.k >= 5 && s.n5 >= 10; },
  });

  var LEAK = (function () {                  // 환자 20명(군마다 10명) × 박동 12개. 우연을 줄이려고 같은 설계의 자료 6벌을 평균한다(그림은 첫 벌).
    function make(seed) {
      var r = U.rng(seed), pts = [], p, b;
      for (p = 0; p < 20; p++) { var cx = r.n(), cy = r.n(); for (b = 0; b < 12; b++) pts.push({ p: p, y: p % 2, cx: cx, cy: cy, ex: r.n() * 0.3, ey: r.n() * 0.3, f: Math.floor(r() * 5) }); }
      return pts;
    }
    var sets = [11, 12, 13, 14, 15, 16].map(make);
    function xy(pts, sp) { return pts.map(function (d) { return [(d.y ? 0.25 : -0.25) + sp * d.cx + d.ex, sp * d.cy + d.ey]; }); }
    function acc1(pts, P, testOf) {             // 겹마다: 시험 점의 가장 가까운 훈련 점이 같은 군인가
      var hit = 0, i, j;
      for (i = 0; i < pts.length; i++) {
        var f = testOf(pts[i]), best = 1e9, lab = 0;
        for (j = 0; j < pts.length; j++) { if (testOf(pts[j]) === f) continue; var dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = dx * dx + dy * dy; if (d < best) { best = d; lab = pts[j].y; } }
        if (lab === pts[i].y) hit++;
      }
      return hit / pts.length;
    }
    function acc(sp, testOf) { var t = 0; sets.forEach(function (pts) { t += acc1(pts, xy(pts, sp), testOf); }); return t / sets.length; }
    return { pts: sets[0], xy: function (sp) { return xy(sets[0], sp); }, acc: acc, byBeat: function (d) { return d.f; }, byPatient: function (d) { return Math.floor(d.p / 2) % 5; } };
  })();
  LAB("leak", {
    mission: "두 분할의 정확도가 25 %p 이상 벌어지는 조건을 찾는다 — 어느 쪽이 「새 환자」에서의 성능인가?",
    controls: [
      { id: "mode", label: "나누는 단위", type: "choice", options: [["beat", "박동 단위 무작위"], ["patient", "환자 단위"]], value: "beat" },
      { id: "sp", label: "환자끼리 다른 정도", type: "range", min: 0, max: 2.5, step: 0.05, value: 0.3, fmt: function (v) { return fix(v, 2); } },
    ],
    view: function (s) {
      var P = LEAK.xy(s.sp), a1 = LEAK.acc(s.sp, LEAK.byBeat), a2 = LEAK.acc(s.sp, LEAK.byPatient), g = "", lim = 1.1 + s.sp * 2.6, yl = lim * 0.5;
      var X = S.scale(-lim, lim, 12, 548), Y = S.scale(-yl, yl, 296, 26), of = s.mode === "beat" ? LEAK.byBeat : LEAK.byPatient;
      LEAK.pts.forEach(function (d, i) {
        var test = of(d) === 0;
        g += S.circle(X(U.clamp(P[i][0], -lim, lim)), Y(U.clamp(P[i][1], -yl, yl)), test ? 5 : 3.2, (d.y ? "f-acc" : "f-warn") + (test ? " s-ink w2" : " o5"));
      });
      g += S.text(14, 16, "점 = 박동, 색 = 정답 군, 굵은 테 = 첫째 겹의 시험 자료 (가상의 자료 6벌 중 한 벌)", "t-m");
      return {
        m: { gap: a1 - a2 },
        svg: S.svg(560, 304, g, "환자별로 무리 지은 박동과 시험 자료"),
        stats: [{ label: "박동 단위로 나눴을 때", value: pct(a1, 1), bar: a1, cls: "f-warn" }, { label: "환자 단위로 나눴을 때", value: pct(a2, 1), bar: a2, cls: "f-ok" },
          { label: "차이", value: fix((a1 - a2) * 100, 1) + " %p", cls: a1 - a2 >= 0.25 ? "c-bad" : "" }],
        note: s.mode === "beat" ? "시험 박동 바로 옆에 같은 환자의 훈련 박동이 있다. 가장 가까운 이웃은 「같은 사람」이다 — 병이 아니라 사람을 알아본 것이다."
          : "시험 환자의 박동은 훈련 자료에 하나도 없다. 새 환자를 만났을 때의 성능은 이쪽이다.",
      };
    },
    done: function (s, v) { return v.m.gap >= 0.25; },
  });

  function wilson(k, n) { var z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; }
  LAB("bootstrap", {
    mission: "관측 민감도 90 % 에서, 95 % 신뢰구간의 폭이 10 %p 이하로 줄어드는 환자 수를 찾는다.",
    controls: [
      { id: "n", label: "질환자 수 n", type: "range", min: 5, max: 500, step: 5, value: 20, fmt: function (v) { return v + "명"; } },
      { id: "p", label: "관측 민감도", type: "range", min: 0.5, max: 0.99, step: 0.01, value: 0.9, fmt: pfmt() },
    ],
    view: function (s) {
      var k = Math.round(s.n * s.p), ph = k / s.n, r = U.rng(3), B = 1000, vals = [], b, i, c, bins = new Array(50).fill(0);
      for (b = 0; b < B; b++) { c = 0; for (i = 0; i < s.n; i++) if (r() < ph) c++; vals.push(c / s.n); bins[Math.min(49, Math.floor(c / s.n * 50))]++; }
      vals.sort(function (a, z) { return a - z; });
      var lo = vals[24], hi = vals[974], w = wilson(k, s.n), X = S.scale(0, 1, 20, 540), mx = Math.max.apply(null, bins), g = "";
      bins.forEach(function (v, j) { if (v) g += S.rect(X(j / 50) + 0.6, 150 - v / mx * 120, 520 / 50 - 1.2, v / mx * 120, "f-acc o5"); });
      g += S.line(20, 150, 540, 150, "s-mute");
      [0, 0.25, 0.5, 0.75, 1].forEach(function (v) { g += S.text(X(v), 166, (v * 100) + " %", "t-m", "middle"); });
      g += S.line(X(lo), 178, X(hi), 178, "s-acc w3") + S.text(X(hi) + 6, 182, "부트스트랩", "t-m") + S.line(X(w[0]), 192, X(w[1]), 192, "s-ok w3") + S.text(X(w[1]) + 6, 196, "Wilson", "t-m");
      g += S.line(X(ph), 24, X(ph), 150, "s-ink dash") + S.text(X(ph), 18, "관측값 " + pct(ph, 1), "t b", "middle");
      return {
        m: { width: w[1] - w[0] },
        svg: S.svg(560, 204, g, "복원추출 1,000번의 민감도 분포와 신뢰구간"),
        stats: [{ label: "맞힌 환자", value: k + " / " + s.n }, { label: "부트스트랩 95 % 구간", value: pct(lo, 1) + " ~ " + pct(hi, 1) },
          { label: "Wilson 95 % 구간", value: pct(w[0], 1) + " ~ " + pct(w[1], 1) }, { label: "구간 폭", value: fix((w[1] - w[0]) * 100, 1) + " %p", cls: w[1] - w[0] <= 0.1 ? "c-ok" : "" }],
        note: "같은 「90 %」라도 환자 20명에서 나온 것과 400명에서 나온 것은 다른 숫자다. 폭을 반으로 줄이려면 환자가 네 배 필요하다.",
      };
    },
    done: function (s, v) { return Math.abs(s.p - 0.9) < 0.006 && v.m.width <= 0.1; },
  });

  LAB("multitest", {
    mission: "비교 20개 이상에서 「유의한」 결과가 둘 이상 나올 때까지 다시 실험한 뒤, Bonferroni 보정을 켠다.",
    controls: [
      { id: "k", label: "비교 횟수 k", type: "range", min: 1, max: 50, step: 1, value: 20, fmt: function (v) { return v + "번"; } },
      { id: "again", label: "다시 실험", type: "button", act: function (s) { s.seed++; } },
      { id: "bonf", label: "Bonferroni 보정", type: "toggle", value: false },
    ],
    init: function (s) { s.seed = 1; s.hit = false; },
    view: function (s) {
      var r = U.rng(500 + s.seed), a = s.bonf ? 0.05 / s.k : 0.05, g = "", i, sig = 0, raw = 0;
      var Y = function (p) { return 190 - (Math.log10(Math.max(p, 0.0005)) + 3.3) / 3.3 * 170; }, X = S.scale(0, 51, 46, 540);
      [1, 0.1, 0.01, 0.001].forEach(function (p) { g += S.line(46, Y(p), 540, Y(p), "s-mute") + S.text(40, Y(p) + 4, p + "", "t-m", "end"); });
      g += S.rect(46, Y(a), 494, Math.max(0, 190 - Y(a)), "f-bad o2") + S.line(46, Y(a), 540, Y(a), "s-bad w2") + S.text(538, Y(a) - 5, "유의수준 " + (s.bonf ? "0.05 / " + s.k : "0.05"), "t", "end");
      for (i = 1; i <= s.k; i++) { var p = r(); if (p < 0.05) raw++; var isSig = p < a; if (isSig) sig++; g += S.circle(X(i), Y(p), 5, isSig ? "f-bad" : "f-ink o5"); }
      g += S.text(46, 12, "p 값(로그 눈금) — 점 하나가 비교 하나. 실제로는 모든 비교에서 차이가 없다.", "t-m");
      if (!s.bonf && s.k >= 20 && raw >= 2) s.hit = true;
      return {
        svg: S.svg(560, 200, g, "차이가 없는 비교들의 p 값"),
        stats: [{ label: "「유의한」 결과", value: sig + "개", cls: sig ? "c-bad" : "c-ok" }, { label: "하나 이상 거짓 양성일 확률", value: pct(1 - Math.pow(1 - a, s.k), 0) }],
        note: s.bonf ? "유의수준을 비교 횟수로 나누면 거짓 양성은 거의 사라진다. 대신 진짜 차이를 놓칠 위험(2종 오류)이 커진다."
          : "빨간 점은 모두 우연이다. 이 가운데 가장 좋은 것만 골라 보고하면 그것이 「발견」이 된다.",
      };
    },
    done: function (s) { return s.hit && s.bonf; },
  });

  var CAL = (function () {                   // 참 위험의 로짓 ~ N(-1, 1.5²) 를 격자로 놓는다
    var g = [], i, tw = 0;
    for (i = 0; i < 161; i++) { var l = -7 + i * 0.075, w = U.pdf(l, -1, 1.5); g.push([l, w, U.sig(l)]); tw += w; }
    g.forEach(function (q) { q[1] /= tw; });
    var prev = 0, num = 0, a, b; g.forEach(function (q) { prev += q[1] * q[2]; });
    for (a = 0; a < g.length; a++) for (b = 0; b < g.length; b++) { var w2 = g[a][1] * g[a][2] * g[b][1] * (1 - g[b][2]); num += w2 * (a > b ? 1 : (a === b ? 0.5 : 0)); }
    return { g: g, prev: prev, auc: num / (prev * (1 - prev)) };
  })();
  LAB("calibration", {
    mission: "곡선을 과신 쪽(기울기 0.6 이하)으로 망가뜨렸다가 다시 대각선에 맞춘다. 그동안 AUC 가 변하는지 본다.",
    controls: [
      { id: "a", label: "과신 정도", type: "range", min: 0.4, max: 3, step: 0.05, value: 1.3, fmt: function (v) { return v > 1.05 ? "과신 ×" + fix(v, 2) : (v < 0.95 ? "소심 ×" + fix(v, 2) : "알맞음"); } },
      { id: "b", label: "전체 치우침", type: "range", min: -2, max: 2, step: 0.05, value: 0, fmt: function (v) { return v > 0.07 ? "높게 +" + fix(v, 2) : (v < -0.07 ? "낮게 " + fix(v, 2) : "없음"); } },
    ],
    init: function (s) { s.broke = false; },
    view: function (s) {
      var X = S.scale(0, 1, 60, 250), Y = S.scale(0, 1, 200, 10), pts = [], brier = 0, mp = 0, g = "", bins = [], i;
      for (i = 0; i < 10; i++) bins.push([0, 0, 0]);
      CAL.g.forEach(function (q) {
        var pr = U.sig(s.b + s.a * (q[0] + 1) - 1);            // 가운데(로짓 −1)를 축으로 벌린다
        pts.push([X(pr), Y(q[2])]); brier += q[1] * ((pr - q[2]) * (pr - q[2]) + q[2] * (1 - q[2])); mp += q[1] * pr;
        var bi = Math.min(9, Math.floor(pr * 10)); bins[bi][0] += q[1]; bins[bi][1] += q[1] * pr; bins[bi][2] += q[1] * q[2];
      });
      g += S.rect(60, 10, 190, 190, "f-none s-mute") + S.line(X(0), Y(0), X(1), Y(1), "s-mute dash") + S.path(pts, "s-acc w2");
      bins.forEach(function (b) { if (b[0] > 0.004) g += S.circle(X(b[1] / b[0]), Y(b[2] / b[0]), 3 + Math.sqrt(b[0]) * 9, "f-acc o5"); });
      g += S.text(155, 216, "모델이 말한 확률", "t-m", "middle") + S.text(54, 16, "실제", "t-m", "end") + S.text(54, 28, "빈도", "t-m", "end");
      var hx = S.scale(0, 1, 300, 540), mxw = 0; bins.forEach(function (b) { mxw = Math.max(mxw, b[0]); });
      bins.forEach(function (b, j) { g += S.rect(hx(j / 10) + 1, 200 - b[0] / mxw * 150, 22, b[0] / mxw * 150, "f-mute o5"); });
      g += S.line(300, 200, 540, 200, "s-mute") + S.text(420, 216, "예측 확률의 분포(0 → 1)", "t-m", "middle");
      var slope = 1 / s.a;
      if (slope <= 0.6) s.broke = true;
      return {
        svg: S.svg(560, 222, g, "신뢰도 곡선과 예측 확률의 분포"),
        stats: [{ label: "AUC(변별)", value: fix(CAL.auc, 3) }, { label: "Brier 점수", value: fix(brier, 4) }, { label: "캘리브레이션 기울기", value: fix(slope, 2), cls: Math.abs(slope - 1) < 0.07 ? "c-ok" : "" },
          { label: "평균 예측 / 실제 유병률", value: pct(mp, 1) + " / " + pct(CAL.prev, 1) }],
        note: s.a > 1.05 ? "곡선이 대각선보다 누워 있다. 「90 %」라고 한 환자들의 실제 빈도는 그보다 낮다 — 확신이 지나치다."
          : (Math.abs(s.b) > 0.07 ? "곡선 전체가 대각선에서 한쪽으로 밀렸다. 유병률이 다른 곳으로 모델을 옮기면 이렇게 된다." : "줄 세우는 순서는 한 번도 바뀌지 않았다. 그래서 AUC 는 그대로다. 확률이 맞는지는 AUC 가 말해 주지 않는다."),
      };
    },
    done: function (s) { return s.broke && Math.abs(s.a - 1) <= 0.06 && Math.abs(s.b) <= 0.1; },
  });

  LAB("shift", {
    mission: "AUC 는 거의 그대로인데 외부 병원에서 특이도가 70 % 아래로 떨어지는 조건을 찾는다.",
    controls: [
      { id: "m", label: "외부의 경증 환자 비율", type: "range", min: 0, max: 1.5, step: 0.05, value: 0, fmt: function (v) { return v < 0.05 ? "내부와 같음" : (v < 0.8 ? "조금 많음" : "훨씬 많음"); } },
      { id: "o", label: "기기 차이(점수 밀림)", type: "range", min: -1, max: 1.5, step: 0.05, value: 0, fmt: function (v) { return (v > 0 ? "+" : "") + fix(v, 2); } },
    ],
    view: function (s) {
      var t = 1, mu1 = 2 - s.m, se0 = 1 - U.cdf(t, 2), sp0 = U.cdf(t, 0), se1 = 1 - U.cdf(t, mu1 + s.o), sp1 = U.cdf(t, s.o), au0 = U.cdf(2 / Math.SQRT2), au1 = U.cdf(mu1 / Math.SQRT2);
      var g = S.text(14, 14, "내부 자료 — 여기서 임계값을 정했다", "t-m") + S.dists({ x: 14, y: 30, w: 532, h: 66, mu0: 0, mu1: 2, t: t, labels: false, tLabel: " " });
      g += S.text(14, 122, "외부 병원 — 같은 임계값을 그대로 쓴다", "t-m") + S.dists({ x: 14, y: 138, w: 532, h: 66, mu0: s.o, mu1: mu1 + s.o, t: t, labels: false, tLabel: " " });
      return {
        m: { sp1: sp1, dauc: au0 - au1 },
        svg: S.svg(560, 214, g, "내부와 외부의 점수 분포"),
        stats: [
          { label: "민감도 — 내부", value: pct(se0, 1), bar: se0, cls: "f-mute" }, { label: "민감도 — 외부", value: pct(se1, 1), bar: se1, cls: "f-ok" },
          { label: "특이도 — 내부", value: pct(sp0, 1), bar: sp0, cls: "f-mute" }, { label: "특이도 — 외부", value: pct(sp1, 1), bar: sp1, cls: "f-acc" },
          { label: "AUC — 내부", value: fix(au0, 3), bar: au0, cls: "f-mute" }, { label: "AUC — 외부", value: fix(au1, 3), bar: au1, cls: "f-warn" },
        ],
        note: "기기 차이는 점수를 통째로 밀 뿐이라 줄 세우기(AUC)는 그대로다. 그런데 고정된 임계값에서는 민감도 · 특이도가 무너진다. 경증 환자가 늘면 AUC 자체가 내려간다.",
      };
    },
    done: function (s, v) { return v.m.sp1 < 0.7 && v.m.dauc <= 0.02; },
  });

  /* ════════ 4단계 — 연구 설계의 눈 ════════ */

  LAB("verification", {
    mission: "겉보기 민감도가 참값(80 %)보다 10 %p 이상 부풀어 보이게 만든다.",
    controls: [{ id: "v", label: "음성자 중 확진검사를 받은 비율", type: "range", min: 0.05, max: 1, step: 0.05, value: 1, fmt: pfmt() }],
    view: function (s) {
      var TP = 160, FN = 40, FP = 80, TN = 720, fn = FN * s.v, tn = TN * s.v, se = TP / (TP + fn), sp = tn / (tn + FP);
      var html = '<table class="lab-22"><caption>확진검사를 받은 사람만으로 만든 표 (전체 1,000명 중 ' + Math.round(TP + FP + fn + tn) + "명)</caption><tr><th></th><th>질환 있음</th><th>질환 없음</th></tr>" +
        '<tr><th>검사 양성(모두 확진)</th><td class="c-ok">' + TP + '</td><td class="c-warn">' + FP + "</td></tr>" +
        '<tr><th>검사 음성(' + pct(s.v) + '만 확진)</th><td class="c-bad">' + Math.round(fn) + " <small>/ 실제 " + FN + '</small></td><td class="c-mute">' + Math.round(tn) + " <small>/ 실제 " + TN + "</small></td></tr></table>";
      return {
        m: { se: se },
        html: html,
        stats: [{ label: "겉보기 민감도", value: pct(se, 1), bar: se, cls: "f-bad", mark: 0.8 }, { label: "겉보기 특이도", value: pct(sp, 1), bar: sp, cls: "f-warn", mark: 0.9 }],
        note: "막대의 세로 눈금이 참값이다(민감도 80 %, 특이도 90 %). 확진받지 못한 음성자는 표에서 사라진다 — 위음성이 줄어 보이고 진음성도 줄어 보인다.",
      };
    },
    done: function (s, v) { return v.m.se >= 0.9; },
  });

  LAB("shortcut", {
    mission: "내부 시험 정확도는 90 % 를 넘는데, 배포하면 「진짜 신호만 쓴 모델」보다 못한 조건을 찾는다.",
    controls: [{ id: "rho", label: "훈련 자료에서 표지와 질환이 같이 다니는 정도", type: "range", min: 0.5, max: 0.99, step: 0.01, value: 0.5, fmt: pfmt() }],
    view: function (s) {
      var Lw = Math.log(s.rho / (1 - s.rho)), up = U.cdf(0.7 + Lw / 1.4), dn = U.cdf(0.7 - Lw / 1.4);
      var inner = s.rho * up + (1 - s.rho) * dn, dep = 0.5 * up + 0.5 * dn, sig = U.cdf(0.7), g = "";
      g += S.text(14, 16, "모델이 각 특징에 준 무게", "t-m") + S.text(14, 44, "진짜 신호", "t") + S.rect(110, 32, 1.4 / 5 * 420, 16, "f-ok") + S.text(14, 76, "지름길 표지", "t") + S.rect(110, 64, Math.min(1, Lw / 5) * 420, 16, "f-bad");
      return {
        m: { inner: inner, dep: dep, sig: sig },
        svg: S.svg(560, 92, g, "두 특징에 준 무게"),
        stats: [{ label: "내부 시험 정확도", value: pct(inner, 1), bar: inner, cls: "f-warn" }, { label: "배포 환경 정확도", value: pct(dep, 1), bar: dep, cls: "f-bad", mark: sig },
          { label: "진짜 신호만 쓴 모델", value: pct(sig, 1), bar: sig, cls: "f-ok" }],
        note: "배포 환경에서는 표지와 질환이 무관하다(50 %). 세로 눈금은 「진짜 신호만 쓴 모델」의 정확도다. 내부 시험 세트에는 훈련과 같은 지름길이 들어 있어 점수가 오르기만 한다.",
      };
    },
    done: function (s, v) { return v.m.inner >= 0.9 && v.m.dep < v.m.sig - 0.02; },
  });

  LAB("samplesize", {
    mission: "유병률 5 % 인 집단에서 민감도 90 % 를 ± 5 %p 로 말하려면 모두 몇 명을 모아야 하는지 구한다.",
    controls: [
      { id: "p", label: "기대 민감도", type: "range", min: 0.5, max: 0.99, step: 0.01, value: 0.8, fmt: pfmt() },
      { id: "d", label: "허용 오차(95 % 구간 반폭)", type: "range", min: 0.01, max: 0.15, step: 0.01, value: 0.1, fmt: function (v) { return "± " + fix(v * 100, 0) + " %p"; } },
      { id: "prev", label: "유병률", type: "range", min: 0.01, max: 0.5, step: 0.01, value: 0.2, fmt: pfmt() },
    ],
    view: function (s) {
      var n = Math.ceil(1.96 * 1.96 * s.p * (1 - s.p) / (s.d * s.d) - 1e-9), tot = Math.ceil(n / s.prev - 1e-9), g = "", mx = Math.max(tot, 400);
      g += S.text(14, 20, "필요한 질환자", "t") + S.rect(130, 8, Math.max(2, n / mx * 410), 16, "f-ok") + S.text(130 + Math.max(2, n / mx * 410) + 6, 21, n.toLocaleString() + "명", "t b");
      g += S.text(14, 54, "모아야 할 전체", "t") + S.rect(130, 42, Math.max(2, tot / mx * 410 * 0.86), 16, "f-acc") + S.text(130 + Math.max(2, tot / mx * 410 * 0.86) + 6, 55, tot.toLocaleString() + "명", "t b");
      return {
        m: { ok: Math.abs(s.p - 0.9) < 0.006 && Math.abs(s.d - 0.05) < 0.006 && Math.abs(s.prev - 0.05) < 0.006 },
        svg: S.svg(560, 70, g, "필요한 질환자 수와 전체 모집 인원"),
        stats: [{ label: "식", value: "1.96² × p(1 − p) / d²" }, { label: "질환자", value: n.toLocaleString() + "명" }, { label: "전체", value: tot.toLocaleString() + "명" }],
        note: "민감도의 분모는 질환자뿐이다. 병이 드물수록 질환자 한 명을 얻으려고 모아야 하는 사람이 늘어난다. 허용 오차를 반으로 줄이면 네 배가 필요하다.",
      };
    },
    done: function (s, v) { return v.m.ok; },
  });

  function nbAt(pt, pi) {
    var d = 1.5, x = (Math.log(pt / (1 - pt)) - Math.log(pi / (1 - pi))) / d + d / 2, tpr = 1 - U.cdf(x, d), fpr = 1 - U.cdf(x, 0), w = pt / (1 - pt);
    return { model: pi * tpr - (1 - pi) * fpr * w, all: pi - (1 - pi) * w, tpr: tpr, fpr: fpr };
  }
  LAB("netbenefit", {
    mission: "모델이 「모두 치료」보다 나을 것이 없는 임계 확률을 찾는다(순이득 차이 0.005 미만).",
    controls: [
      { id: "pt", label: "임계 확률 pt", type: "range", min: 0.01, max: 0.6, step: 0.01, value: 0.3, fmt: pfmt() },
      { id: "pi", label: "유병률", type: "range", min: 0.02, max: 0.5, step: 0.01, value: 0.2, fmt: pfmt() },
    ],
    view: function (s) {
      var X = S.scale(0, 0.6, 50, 540), lo = -0.06, hi = Math.max(0.1, s.pi * 1.08), Y = S.scale(lo, hi, 190, 14), a = [], b = [], i, g = "";
      for (i = 1; i <= 60; i++) { var q = nbAt(i / 100, s.pi); a.push([X(i / 100), Y(U.clamp(q.model, lo, hi))]); if (q.all >= lo) b.push([X(i / 100), Y(q.all)]); }
      g += S.line(50, Y(0), 540, Y(0), "s-ink") + S.text(536, Y(0) - 5, "아무도 치료 안 함", "t-m", "end");
      if (b.length > 1) g += S.path(b, "s-warn w2");
      g += S.path(a, "s-acc w2") + S.line(X(s.pt), 14, X(s.pt), 190, "s-mute dash");
      var cur = nbAt(s.pt, s.pi);
      g += S.circle(X(s.pt), Y(U.clamp(cur.model, lo, hi)), 5, "f-acc") + S.text(56, 24, "순이득 — 파란 선: 모델, 노란 선: 모두 치료", "t-m");
      [0.1, 0.2, 0.3, 0.4, 0.5, 0.6].forEach(function (v) { g += S.text(X(v), 206, (v * 100) + " %", "t-m", "middle"); });
      var gain = cur.model - Math.max(cur.all, 0);
      return {
        m: { gain: cur.model - cur.all },
        svg: S.svg(560, 212, g, "결정곡선"),
        stats: [{ label: "모델의 순이득", value: fix(cur.model, 4) }, { label: "모두 치료", value: fix(cur.all, 4) }, { label: "더 나은 기본 전략 대비", value: (gain >= 0 ? "+" : "") + fix(gain, 4), cls: gain > 0.005 ? "c-ok" : "c-bad" },
          { label: "위양성 1명의 무게", value: fix(s.pt / (1 - s.pt), 3) }],
        note: "pt 가 낮다는 것은 놓치는 것이 훨씬 무섭다는 뜻이다. 그럴 때는 가려낼 것 없이 모두 치료하는 편이 모델만큼 좋다. 모델이 쓸모 있는 구간은 두 선이 벌어지는 곳뿐이다.",
      };
    },
    done: function (s, v) { return v.m.gain < 0.005; },
  });

  var ABS = [
    ["한 대학병원에서 심방세동으로 확진된 환자 1,200명과 건강검진에서 정상으로 판정된 1,200명의 심전도를 모았다.", "스펙트럼 바이어스", "뚜렷한 환자와 건강한 사람만 모았다. 실제 진료에서 헷갈리는 사람(다른 부정맥 · 잡음 많은 기록)이 빠져 민감도 · 특이도가 모두 부풀어 보인다. 유병률도 연구자가 정한 50 % 다.", "STARD · QUADAS-2(환자 선택)"],
    ["심전도를 10초 구간으로 잘라 얻은 48,000개 구간을 무작위로 8 : 2 로 나눠 훈련과 시험에 썼다.", "데이터 누설", "한 사람의 구간이 훈련과 시험 양쪽에 들어간다. 나누는 단위는 구간이 아니라 환자여야 한다.", "TRIPOD+AI(자료 분할)"],
    ["참조 표준은 심장내과 전문의 두 명의 독립 판독이었고, 불일치는 제3의 전문의가 정했다.", "", "", ""],
    ["시험 세트에서 Youden 지수가 최대가 되는 점을 임계값으로 골랐다.", "시험 세트로 임계값을 정함", "시험 세트를 보고 임계값을 고르면 그 세트에 맞춘 낙관적인 성능이 나온다. 임계값은 훈련 · 검증 자료에서 미리 정한다.", "STARD(임계값 사전 지정)"],
    ["그 결과 시험 세트에서 정확도는 98.7 % 였다.", "정확도 하나 · 신뢰구간 없음", "민감도 · 특이도가 따로 없고 구간도 없다. 유병률이 바뀌면 정확도는 뜻이 달라진다.", "STARD(정밀도 추정치)"],
    ["모델 구조와 학습 코드는 공개 저장소에 올려 두었다.", "", "", ""],
    ["다른 병원의 자료로는 평가하지 않았으나, 표본이 충분히 커서 일반화에는 문제가 없다고 본다.", "외부검증 없음", "표본이 크면 흔들림(신뢰구간)이 줄 뿐이다. 다른 기기 · 다른 환자 구성에서의 성능은 표본 크기가 대신해 주지 않는다.", "TRIPOD+AI(외부검증) · PROBAST"],
    ["따라서 이 모델은 일차 진료에서 심방세동 선별에 바로 쓸 수 있다.", "근거를 넘어선 결론", "일차 진료는 유병률이 훨씬 낮아 양성예측도가 크게 떨어진다. 실제 진료 흐름에서의 평가와 환자 결과를 본 적이 없다.", "DECIDE-AI · CONSORT-AI"],
  ];
  LAB("detective", {
    mission: "가상의 초록에서 구멍 난 문장 여섯 개를 모두 찾는다.",
    controls: [],
    init: function (s) { s.open = {}; },
    click: function (s, k) { s.open[k] = !s.open[k]; },
    view: function (s) {
      var found = 0, miss = 0, html = '<div class="lab-abs"><p class="lab-abs-h">가상의 초록 — 실제 논문이 아니다. 문제가 있다고 생각하는 문장을 누른다.</p>';
      ABS.forEach(function (a, i) {
        var on = !!s.open[i], bad = !!a[1];
        if (on && bad) found++; if (on && !bad) miss++;
        html += '<div class="lab-sent' + (on ? (bad ? " hit" : " safe") : "") + '" data-k="' + i + '"><span>' + U.esc(a[0]) + "</span>" +
          (on ? '<div class="lab-sent-x">' + (bad ? "<b>" + U.esc(a[1]) + "</b> — " + U.esc(a[2]) + ' <em>' + U.esc(a[3]) + "</em>" : "이 문장은 문제가 없다. 오히려 잘 쓴 부분이다.") + "</div>" : "") + "</div>";
      });
      return { m: { found: found }, html: html + "</div>", stats: [{ label: "찾은 구멍", value: found + " / 6", cls: found === 6 ? "c-ok" : "" }, { label: "헛짚은 문장", value: miss + "개" }] };
    },
    done: function (s, v) { return v.m.found === 6; },
  });

  /* ════════ 5단계 — 지금의 AI ════════ */

  var EMB = (function () {
    var groups = [["심장", 28, ["심근경색", "협심증", "심부전", "심방세동", "트로포닌", "심전도", "빈맥", "서맥"]], ["폐", 118, ["폐렴", "천식", "만성폐쇄성폐질환", "폐색전증", "흉부 X선", "객담"]],
      ["콩팥", 208, ["급성 신손상", "만성 콩팥병", "단백뇨", "크레아티닌", "투석", "사구체신염"]], ["약", 298, ["아스피린", "헤파린", "베타차단제", "이뇨제", "스타틴", "항생제"]]];
    var r = U.rng(42), items = [];
    groups.forEach(function (g, gi) { g[2].forEach(function (name, k) { var ang = (g[1] + (k - g[2].length / 2) * 9 + (r() - 0.5) * 6) * Math.PI / 180, rad = 0.55 + 0.4 * r(); items.push({ name: name, g: gi, x: Math.cos(ang) * rad, y: Math.sin(ang) * rad }); }); });
    function put(name, deg, rad) { items.forEach(function (it) { if (it.name === name) { it.x = Math.cos(deg * Math.PI / 180) * rad; it.y = Math.sin(deg * Math.PI / 180) * rad; } }); }
    put("빈맥", 20, 0.62); put("서맥", 24, 0.7);          // 반대말인데도 바로 옆 — 쓰이는 자리가 같기 때문이다
    put("이뇨제", 262, 0.78); put("폐색전증", 78, 0.8); put("헤파린", 322, 0.72);
    function cos(a, b) { return (a.x * b.x + a.y * b.y) / (Math.sqrt(a.x * a.x + a.y * a.y) * Math.sqrt(b.x * b.x + b.y * b.y)); }
    return { items: items, groups: groups, cos: cos };
  })();
  LAB("embed", {
    mission: "서로 다른 무리 세 곳에서 용어를 하나씩 눌러, 가장 가까운 이웃이 누구인지 본다.",
    controls: [],
    init: function (s) { s.sel = -1; s.seen = {}; },
    click: function (s, k) { s.sel = +k; s.seen[EMB.items[+k].g] = 1; },
    view: function (s) {
      var X = S.scale(-1.15, 1.15, 20, 540), Y = S.scale(-1.15, 1.15, 250, 10), g = S.line(X(-1.1), Y(0), X(1.1), Y(0), "s-mute dash") + S.line(X(0), Y(-1.1), X(0), Y(1.1), "s-mute dash"), nb = [];
      var cls = ["f-bad", "f-acc", "f-ok", "f-warn"], sel = s.sel >= 0 ? EMB.items[s.sel] : null;
      if (sel) {
        nb = EMB.items.map(function (it, i) { return [i, i === s.sel ? -9 : EMB.cos(sel, it)]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3);
        nb.forEach(function (q) { g += S.line(X(sel.x), Y(sel.y), X(EMB.items[q[0]].x), Y(EMB.items[q[0]].y), "s-ink w2"); });
        g += S.line(X(0), Y(0), X(sel.x), Y(sel.y), "s-mute");
      }
      EMB.items.forEach(function (it, i) {
        g += '<g data-k="' + i + '" class="lab-hit">' + S.circle(X(it.x), Y(it.y), i === s.sel ? 7 : 5, cls[it.g] + (i === s.sel ? " s-ink w2" : "")) + S.text(X(it.x) + 8, Y(it.y) + 4, it.name, i === s.sel ? "t b" : "t") + "</g>";
      });
      return {
        svg: S.svg(560, 260, g, "의학 용어의 2차원 장난감 지도"),
        stats: sel ? nb.map(function (q, n) { return { label: (n + 1) + "번째 이웃: " + EMB.items[q[0]].name, value: "유사도 " + fix(q[1], 3), bar: Math.max(0, q[1]), cls: "f-acc" }; }) : [{ label: "용어를 하나 누른다", value: "—" }],
        note: "손으로 놓은 장난감 좌표다(실제 임베딩은 수백~수천 차원이다). 유사도는 원점에서 본 방향이 얼마나 같은가(코사인)다. 빈맥과 서맥이 바로 옆에 있는 것을 본다 — 가깝다는 것은 같다는 뜻이 아니다.",
      };
    },
    done: function (s) { return Object.keys(s.seen).length >= 3; },
  });

  var ATT = (function () {                    // [낱말, 가진 것 k(증상, 심전도 소견, 진단, 문법), 찾는 것 q]
    var T = [["환자", [0.3, 0, 0.2, 0], [0.5, 0.2, 0.5, 0]], ["는", [0, 0, 0, 1], [0, 0, 0, 0.3]], ["흉통", [1, 0, 0, 0], [0.2, 0.6, 0.6, 0]], ["을", [0, 0, 0, 1], [0, 0, 0, 0.3]],
      ["호소", [0.4, 0, 0, 0.2], [1, 0, 0, 0]], ["했고", [0, 0, 0, 1], [0, 0, 0, 0.3]], ["심전도", [0, 0.7, 0, 0], [0, 1, 0, 0]], ["에서", [0, 0, 0, 1], [0, 0, 0, 0.3]],
      ["ST", [0, 1, 0, 0], [0, 1, 0, 0]], ["분절", [0, 0.9, 0, 0], [0, 1, 0, 0]], ["상승", [0, 1, 0, 0], [0, 1, 0, 0]], ["이", [0, 0, 0, 1], [0, 0, 0, 0.3]],
      ["보였다", [0, 0.2, 0, 0.3], [0, 1, 0, 0]], [".", [0, 0, 0, 0.6], [0, 0, 0, 0.2]], ["그", [0, 0, 0, 0.5], [0, 1, 0, 0]], ["소견", [0, 0.5, 0.2, 0], [0, 1, 0, 0]],
      ["은", [0, 0, 0, 1], [0, 0, 0, 0.3]], ["심근경색", [0.2, 0.2, 1, 0], [0.9, 0.9, 0, 0]], ["을", [0, 0, 0, 1], [0, 0, 0, 0.3]], ["시사", [0, 0, 0.4, 0.2], [0.3, 0.7, 0.7, 0]], ["한다", [0, 0, 0, 1], [0, 0, 0, 0.3]]];
    function w(i) {
      var sc = T.map(function (t, j) { if (j === i) return -1e9; var d = 0, k; for (k = 0; k < 4; k++) d += T[i][2][k] * t[1][k]; return 3.2 * d; }), m = Math.max.apply(null, sc), z = 0;
      sc = sc.map(function (v) { var e = Math.exp(v - m); z += e; return e; });
      return sc.map(function (v) { return v / z; });
    }
    return { T: T, w: w };
  })();
  LAB("attention", {
    mission: "「그」나 「소견」이 어느 낱말을 가리키는지, 「심근경색」이 무엇을 근거로 삼는지 확인한다(낱말 세 개 이상).",
    controls: [],
    init: function (s) { s.sel = -1; s.seen = {}; },
    click: function (s, k) { s.sel = +k; s.seen[ATT.T[+k][0]] = 1; },
    view: function (s) {
      var w = s.sel >= 0 ? ATT.w(s.sel) : null, mx = w ? Math.max.apply(null, w) : 1, html = '<div class="lab-toks">';
      ATT.T.forEach(function (t, i) {
        var a = w && i !== s.sel ? w[i] / mx : 0;
        html += '<span class="lab-tok' + (i === s.sel ? " sel" : "") + '" data-k="' + i + '"><i style="opacity:' + (a * 0.85).toFixed(2) + '"></i><b>' + U.esc(t[0]) + "</b>" + (w && i !== s.sel && w[i] >= 0.06 ? "<small>" + fix(w[i], 2) + "</small>" : "<small>&nbsp;</small>") + "</span>";
      });
      html += "</div>";
      var top = w ? w.map(function (v, i) { return [i, v]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3) : [];
      return {
        html: html,
        stats: w ? top.map(function (q) { return { label: "「" + ATT.T[s.sel][0] + "」 → 「" + ATT.T[q[0]][0] + "」", value: pct(q[1], 0), bar: q[1], cls: "f-acc" }; }) : [{ label: "낱말을 하나 누른다", value: "—" }],
        note: "진할수록 누른 낱말이 그 낱말을 많이 본다. 가중치의 합은 1 이다. 손으로 놓은 장난감 벡터로 계산한 값이며 실제 모델의 값이 아니다.",
      };
    },
    done: function (s) { return (s.seen["그"] || s.seen["소견"]) && s.seen["심근경색"] && Object.keys(s.seen).length >= 3; },
  });

  var TOK = [["심전도", 3.2, 0], ["트로포닌", 2.4, 0], ["흉부 X선", 1.7, 0], ["심초음파", 0.9, 0], ["위내시경", -0.6, 1], ["혈액 배양", -0.9, 1], ["뇌 MRI", -1.3, 1]];
  function tokProbs(s) {
    var e = TOK.map(function (t) { return Math.exp(t[1] / s.T); }), z = 0, p, acc = 0, keep = [];
    e.forEach(function (v) { z += v; }); p = e.map(function (v) { return v / z; });
    var ord = p.map(function (v, i) { return [i, v]; }).sort(function (a, b) { return b[1] - a[1]; }), z2 = 0;
    ord.forEach(function (q) { if (acc < s.topp - 1e-9) { keep.push(q[0]); z2 += q[1]; } acc += q[1]; });
    return p.map(function (v, i) { return keep.indexOf(i) >= 0 ? v / z2 : 0; });
  }
  LAB("temperature", {
    mission: "온도를 올려 엉뚱한 낱말이 뽑히는 것을 본 뒤, 온도나 top-p 를 낮춰 20번 모두 그럴듯한 답만 나오게 한다.",
    controls: [
      { id: "T", label: "온도", type: "range", min: 0.1, max: 2, step: 0.05, value: 0.7, fmt: function (v) { return fix(v, 2); } },
      { id: "topp", label: "top-p", type: "range", min: 0.1, max: 1, step: 0.05, value: 1, fmt: function (v) { return fix(v, 2); } },
      { id: "draw", label: "20번 뽑기", type: "button", act: function (s) {
        var p = tokProbs(s), r = U.rng(900 + (s.seed++)), i, k, u, c, odd = 0; s.cnt = TOK.map(function () { return 0; });
        for (i = 0; i < 20; i++) { u = r(); c = 0; for (k = 0; k < p.length; k++) { c += p[k]; if (u < c) break; } k = Math.min(k, p.length - 1); s.cnt[k]++; if (TOK[k][2]) odd++; }
        if (odd > 0) s.sawOdd = true; else if (s.sawOdd) s.fixed = true;
      } },
    ],
    init: function (s) { s.seed = 1; s.cnt = null; s.sawOdd = false; s.fixed = false; },
    view: function (s) {
      var p = tokProbs(s), g = S.text(14, 16, "「흉통 환자에서 가장 먼저 할 검사는 ___」 — 다음 낱말 후보(가상의 값)", "t-m"), i;
      for (i = 0; i < TOK.length; i++) {
        var y = 30 + i * 24;
        g += S.text(96, y + 12, TOK[i][0], "t", "end") + S.rect(104, y, Math.max(p[i] ? 1.5 : 0, p[i] * 330), 15, TOK[i][2] ? "f-bad" : "f-acc") + S.text(104 + p[i] * 330 + 6, y + 12, p[i] ? pct(p[i], 1) : "잘림", "t-m");
        if (s.cnt) g += S.text(546, y + 12, s.cnt[i] ? s.cnt[i] + "번" : "", TOK[i][2] && s.cnt[i] ? "t b" : "t", "end");
      }
      if (s.cnt) g += S.text(546, 16, "뽑힌 횟수", "t-m", "end");
      return {
        svg: S.svg(560, 204, g, "다음 낱말의 확률 분포"),
        stats: [{ label: "가장 높은 후보", value: pct(Math.max.apply(null, p), 1) }, { label: "엉뚱한 낱말(빨강)의 확률 합", value: pct(p[4] + p[5] + p[6], 1), cls: p[4] + p[5] + p[6] > 0.02 ? "c-bad" : "c-ok" }],
        note: "온도는 점수 차이를 벌리거나 좁힌다. top-p 는 확률이 높은 것부터 그만큼만 남기고 나머지를 잘라 낸다. 어느 쪽이든 모델이 아는 것은 바뀌지 않는다 — 뽑는 방식만 바뀐다.",
      };
    },
    done: function (s) { return s.sawOdd && s.fixed; },
  });

  function grams(t) { var x = String(t).toLowerCase().replace(/[^0-9a-z가-힣]+/g, " ").trim().split(/\s+/), out = []; x.forEach(function (w) { if (!w) return; if (w.length <= 2) out.push(w); for (var i = 0; i + 2 <= w.length; i++) out.push(w.slice(i, i + 2)); }); return out; }
  LAB("rag", {
    mission: "질문 세 개를 던져, 1위로 올라온 카드가 정말 답이 있는 카드인지 본다.",
    controls: [{ id: "q", label: "질문", type: "text", value: "", placeholder: "예: 양성이 나왔는데 진짜 환자일 확률", chips: ["양성이 나왔는데 진짜 환자일 확률", "같은 환자가 훈련과 시험에 들어가면", "정확도가 높은데 환자를 못 찾는다", "예측 확률이 실제 빈도와 맞는가"] }],
    init: function (s, ctx) {
      s.asked = {};
      s.docs = (ctx.cards || []).map(function (c) { return { title: c.title, one: c.one, g: grams(c.title + " " + c.one + " " + (c.tags || []).join(" ")) }; });
      s.df = {};
      s.docs.forEach(function (d) { var seen = {}; d.g.forEach(function (x) { if (!seen[x]) { seen[x] = 1; s.df[x] = (s.df[x] || 0) + 1; } }); });
    },
    view: function (s) {
      var q = grams(s.q || ""), N = s.docs.length || 1, res = [];
      if ((s.q || "").trim().length >= 4) {
        s.asked[(s.q || "").trim()] = 1;
        s.docs.forEach(function (d) {
          var sc = 0, tf = {}; d.g.forEach(function (x) { tf[x] = (tf[x] || 0) + 1; });
          q.forEach(function (x) { if (tf[x]) sc += (1 + Math.log(tf[x])) * Math.log(1 + N / (s.df[x] || 1)); });
          res.push([sc / Math.sqrt(d.g.length + 8), d]);
        });
        res.sort(function (a, b) { return b[0] - a[0]; });
        res = res.slice(0, 3).filter(function (r) { return r[0] > 0; });
      }
      var html = '<div class="lab-rag">' + (res.length ? res.map(function (r, i) {
        return '<div class="lab-doc"><b>' + (i + 1) + "위 · " + U.esc(r[1].title) + '</b><small>점수 ' + fix(r[0], 2) + "</small><p>" + U.esc(r[1].one) + "</p></div>";
      }).join("") : '<p class="muted">' + (s.docs.length ? "질문을 적거나 아래 예시를 누른다. 문서 창고는 이 트랙 카드 " + s.docs.length + "장의 「한 줄」이다." : "카드가 아직 없다.") + "</p>") + "</div>";
      return {
        html: html,
        stats: [{ label: "던진 질문", value: Object.keys(s.asked).length + "개" }],
        note: "여기서는 글자 두 개씩 겹치는 정도로 점수를 낸다(뜻이 아니라 글자를 본다). 말을 바꿔 물으면 엉뚱한 카드가 올라오는지 시험해 본다 — 검색이 틀리면 그 위에 붙는 답도 틀린다.",
      };
    },
    done: function (s) { return Object.keys(s.asked).length >= 3; },
  });

  var QUEST = [
    ["PTB-XL 의 권장 분할(strat_fold)을 쓰는지 노트북에서 확인한다", "같은 환자의 기록이 훈련과 시험에 갈라져 들어가지 않는가."],
    ["임계값은 검증 겹에서 정하고, 시험 겹은 마지막에 한 번만 쓴다", "진단군마다 임계값이 따로 있는가."],
    ["진단군별 민감도 · 특이도에 환자 단위 부트스트랩 신뢰구간을 붙인다", "가장 드문 군의 구간 폭이 얼마인가."],
    ["신뢰도 곡선을 한 장 그린다", "AUROC 는 좋은데 확률이 과신 쪽으로 누워 있지 않은가."],
    ["다른 자료에서의 성능은 따로 적는다", "내부 점수와 한 표에 섞어 평균하지 않는다."],
  ];
  var QKEY = "medkos_ailab_quest";
  LAB("quest", {
    mission: "다섯 가운데 하나를 골라 30분만 해 보고 체크한다.",
    controls: [],
    init: function (s) { try { s.done = JSON.parse(localStorage.getItem(QKEY) || "{}") || {}; } catch (e) { s.done = {}; } },
    click: function (s, k) { s.done[k] = !s.done[k]; try { localStorage.setItem(QKEY, JSON.stringify(s.done)); } catch (e) { /* 저장 못 해도 화면은 돈다 */ } },
    view: function (s) {
      var n = 0, html = '<div class="lab-quest">';
      QUEST.forEach(function (q, i) { var on = !!s.done[i]; if (on) n++; html += '<div class="lab-q' + (on ? " on" : "") + '" data-k="' + i + '"><span class="lab-q-box">' + (on ? "✓" : "") + "</span><div><b>" + U.esc(q[0]) + "</b><p>" + U.esc(q[1]) + "</p></div></div>"; });
      html += '<p class="muted"><a href="ailab.html#card-ailab-2026-0012">2주차 실습 카드 열기</a> · <a href="ailab.html#card-ailab-2026-0014">이어지는 퀘스트 카드 열기</a></p></div>';
      return { m: { n: n }, html: html, stats: [{ label: "끝낸 점검", value: n + " / 5", bar: n / 5, cls: "f-ok" }], note: "한 번에 하나, 30분이면 된다. 체크는 이 기기에 저장된다." };
    },
    done: function (s, v) { return v.m.n >= 1; },
  });
})();
