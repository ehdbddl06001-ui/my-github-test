/* ailab-labs-3.js — 「AI 기초 실험실」 6단계 「연구의 빈 곳」 실험 (엔진은 ailab-labs.js)
   네 묶음: 신뢰 · 안전 / 인과 · 역학 방법 / 새 모델 · 새 자료 / 연구 실무.
   숫자는 모두 화면 안에서 식으로 만든 가상의 값이다. 「개념 그림」이라고 적은 곡선은 실제 측정값이 아니라 모양만 보이는 것이다. */
(function () {
  "use strict";
  var L = window.AILAB_LABS, LAB = L.LAB, U = L.util, S = L.svg, pct = U.pct, fix = U.fix;
  function pfmt(d) { return function (v) { return pct(v, d || 0); }; }
  function bar(label, v, cls, d) { return { label: label, value: pct(v, d == null ? 1 : d), bar: v, cls: cls || "f-acc" }; }
  function ppv(p, se, sp) { var a = p * se, b = (1 - p) * (1 - sp); return a + b > 0 ? a / (a + b) : 0; }

  /* ════════ 신뢰 · 안전 ════════ */

  LAB("abstain", {
    mission: "답한 것의 정확도가 95 % 이상이면서 기권은 30 % 이하인 조합을 찾는다 — 기권만 늘려서 되는가?",
    controls: [
      { id: "w", label: "기권하는 폭", type: "range", min: 0, max: 2, step: 0.05, value: 0, fmt: function (v) { return "± " + fix(v, 2); } },
      { id: "d", label: "모델의 분리도", type: "range", min: 0.5, max: 3.5, step: 0.1, value: 1.5, fmt: function (v) { return fix(v, 1); } },
    ],
    view: function (s) {
      var mid = s.d / 2, ok = U.cdf(mid - s.w, 0), bad = 1 - U.cdf(mid + s.w, 0), cov = ok + bad, acc = cov > 0 ? ok / cov : 1, base = U.cdf(mid, 0);
      var X = S.scale(-3.5, 7.5, 14, 546), g = S.rect(X(mid - s.w), 30, X(mid + s.w) - X(mid - s.w), 154, "f-warn o2");
      g += S.dists({ x: 14, y: 34, w: 532, h: 150, mu0: 0, mu1: s.d, t: mid, tLabel: s.w > 0 ? "모르겠다" : "임계값" });
      return {
        m: { acc: acc, abst: 1 - cov },
        svg: S.svg(560, 206, g, "임계값 둘레의 기권 구간"),
        stats: [bar("답한 것 중 정확도", acc, "f-ok"), bar("기권한 비율", 1 - cov, "f-warn"), { label: "기권 없이 전부 답할 때", value: pct(base, 1) }],
        note: "노란 띠 안의 점수는 「모르겠다」로 넘긴다. 띠를 넓히면 남은 답은 정확해지지만, 넘긴 환자는 누군가 다시 봐야 한다.",
      };
    },
    done: function (s, v) { return v.m.acc >= 0.95 && v.m.abst <= 0.30; },
  });

  LAB("fairness", {
    mission: "두 집단의 민감도를 2 %p 안으로(둘 다 80 % 이상) 맞춘다. 그때 양성예측도와 특이도는 같아지는가?",
    controls: [
      { id: "tA", label: "임계값 — 집단 A", type: "range", min: -1, max: 3, step: 0.05, value: 1, fmt: function (v) { return fix(v, 2); } },
      { id: "tB", label: "임계값 — 집단 B", type: "range", min: -1, max: 3, step: 0.05, value: 1, fmt: function (v) { return fix(v, 2); } },
      { id: "pB", label: "집단 B 의 유병률", type: "range", min: 0.02, max: 0.5, step: 0.01, value: 0.1, fmt: pfmt(0) },
    ],
    view: function (s) {
      var dA = 2, dB = 1.4, pA = 0.3;
      var seA = 1 - U.cdf(s.tA, dA), spA = U.cdf(s.tA, 0), seB = 1 - U.cdf(s.tB, dB), spB = U.cdf(s.tB, 0);
      var g = S.text(14, 14, "집단 A — 훈련 자료의 대부분(유병률 30 %)", "t-m") + S.dists({ x: 14, y: 30, w: 532, h: 62, mu0: 0, mu1: dA, t: s.tA, labels: false, tLabel: " " });
      g += S.text(14, 118, "집단 B — 훈련 자료에 적었던 집단(모델이 덜 가려낸다)", "t-m") + S.dists({ x: 14, y: 134, w: 532, h: 62, mu0: 0, mu1: dB, t: s.tB, labels: false, tLabel: " " });
      return {
        m: { gap: Math.abs(seA - seB), lo: Math.min(seA, seB) },
        svg: S.svg(560, 206, g, "두 집단의 점수 분포와 임계값"),
        stats: [bar("민감도 — A", seA, "f-ok"), bar("민감도 — B", seB, "f-ok"), bar("특이도 — A", spA), bar("특이도 — B", spB),
          bar("양성예측도 — A", ppv(pA, seA, spA), "f-warn"), bar("양성예측도 — B", ppv(s.pB, seB, spB), "f-warn")],
        note: "한 지표를 맞추면 다른 지표가 벌어진다. 무엇을 같게 할지는 계산이 아니라 그 검사가 쓰이는 자리에서 정하는 일이다.",
      };
    },
    done: function (s, v) { return v.m.gap <= 0.02 && v.m.lo >= 0.8; },
  });

  LAB("team", {
    mission: "팀이 의사 혼자보다도, AI 혼자보다도 나쁜 조건을 먼저 찾는다. 그다음 둘 다보다 나은 팀으로 바꾼다.",
    controls: [
      { id: "pc", label: "의사 혼자 정확도", type: "range", min: 0.6, max: 0.95, step: 0.01, value: 0.8, fmt: pfmt(0) },
      { id: "pa", label: "AI 혼자 정확도", type: "range", min: 0.6, max: 0.99, step: 0.01, value: 0.9, fmt: pfmt(0) },
      { id: "a", label: "AI 가 맞을 때 받아들이는 비율", type: "range", min: 0, max: 1, step: 0.05, value: 0.7, fmt: pfmt(0) },
      { id: "b", label: "AI 가 틀릴 때 따라가는 비율", type: "range", min: 0, max: 1, step: 0.05, value: 0.3, fmt: pfmt(0) },
    ],
    view: function (s) {
      var team = s.pa * s.pc + s.pa * (1 - s.pc) * s.a + (1 - s.pa) * s.pc * (1 - s.b);
      if (team < Math.min(s.pa, s.pc) - 0.001) s.sawBad = true;
      var x0 = 60, W = 480, y0 = 30, H = 150, wa = W * s.pa, hc = H * s.pc, g = "";
      g += S.rect(x0, y0, wa, hc, "f-ok o5") + S.rect(x0, y0 + hc, wa * s.a, H - hc, "f-ok o3") + S.rect(x0 + wa * s.a, y0 + hc, wa * (1 - s.a), H - hc, "f-bad o3");
      g += S.rect(x0 + wa, y0, W - wa, hc * (1 - s.b), "f-ok o3") + S.rect(x0 + wa, y0 + hc * (1 - s.b), W - wa, hc * s.b, "f-bad o5") + S.rect(x0 + wa, y0 + hc, W - wa, H - hc, "f-bad o5");
      g += S.line(x0 + wa, y0 - 4, x0 + wa, y0 + H + 4, "s-ink dash") + S.line(x0 - 4, y0 + hc, x0 + W + 4, y0 + hc, "s-ink dash");
      g += S.text(x0 + wa / 2, 20, "AI 가 맞은 환자", "t-m", "middle") + S.text(x0 + wa + (W - wa) / 2, 20, "AI 가 틀림", "t-m", "middle");
      g += S.text(54, y0 + hc / 2 + 4, "의사 맞음", "t-m", "end") + S.text(54, y0 + hc + (H - hc) / 2 + 4, "틀림", "t-m", "end");
      g += S.text(x0, 200, "초록 = 팀의 최종 답이 맞음, 빨강 = 틀림 (의사와 AI 의 실수가 서로 무관하다고 둔 그림)", "t-m");
      return {
        m: { team: team },
        svg: S.svg(560, 208, g, "의사와 AI 의 판단이 겹치는 네 칸"),
        stats: [bar("팀(의사 + AI)", team, team > Math.max(s.pa, s.pc) ? "f-ok" : (team < Math.min(s.pa, s.pc) ? "f-bad" : "f-warn")), bar("AI 혼자", s.pa), bar("의사 혼자", s.pc, "f-ink")],
        note: s.sawBad ? "나쁜 팀을 봤다. 이제 맞는 조언은 받고 틀린 조언은 거르는 쪽으로 옮겨 본다." : "팀의 성적은 AI 의 정확도가 아니라 「언제 따르고 언제 안 따르는가」에 달려 있다.",
      };
    },
    done: function (s, v) { return !!s.sawBad && v.m.team > Math.max(s.pa, s.pc) + 0.001; },
  });

  /* ════════ 인과 · 역학 방법 ════════ */

  LAB("confound", {
    mission: "실제로는 이로운 치료(참 위험비 0.7)가 겉보기에는 해로워 보이게(겉보기 위험비 1.3 이상) 만든다.",
    controls: [
      { id: "ps", label: "중증 환자가 치료받는 비율", type: "range", min: 0.05, max: 0.95, step: 0.05, value: 0.3, fmt: pfmt(0) },
      { id: "pm", label: "경증 환자가 치료받는 비율", type: "range", min: 0.05, max: 0.95, step: 0.05, value: 0.3, fmt: pfmt(0) },
      { id: "rr", label: "치료의 참 위험비", type: "range", min: 0.4, max: 1.2, step: 0.05, value: 0.7, fmt: function (v) { return fix(v, 2); } },
    ],
    view: function (s) {
      var q = 0.4, rm = 0.05, rs = 0.30;                       // 중증 40 %, 치료 안 할 때 사망 위험: 경증 5 % · 중증 30 %
      var tm = (1 - q) * s.pm, ts = q * s.ps, um = (1 - q) * (1 - s.pm), us = q * (1 - s.ps);
      var rt = (tm * rm + ts * rs) * s.rr / (tm + ts), ru = (um * rm + us * rs) / (um + us), crude = rt / ru;
      var x0 = 70, W = 470, g = "", wm = W * (1 - q);
      g += S.rect(x0, 34, wm, 60, "f-mute o2") + S.rect(x0, 34, wm * s.pm, 60, "f-acc o5") + S.rect(x0 + wm, 34, W - wm, 60, "f-mute o2") + S.rect(x0 + wm, 34, (W - wm) * s.ps, 60, "f-acc o5");
      g += S.line(x0 + wm, 26, x0 + wm, 100, "s-ink dash") + S.text(x0 + wm / 2, 22, "경증 60 %", "t-m", "middle") + S.text(x0 + wm + (W - wm) / 2, 22, "중증 40 %", "t-m", "middle");
      g += S.text(64, 68, "치료받음", "t-a", "end") + S.text(x0, 116, "파란 칸 = 치료받은 사람. 치료군에 중증이 몰릴수록 두 군은 처음부터 다른 사람들이다.", "t-m");
      var Y = S.scale(0, 0.35, 196, 136);
      g += S.rect(x0 + 60, Y(rt), 60, 196 - Y(rt), "f-acc o5") + S.rect(x0 + 140, Y(ru), 60, 196 - Y(ru), "f-mute o5") + S.line(x0, 196, x0 + W, 196, "s-mute");
      g += S.text(x0 + 90, Y(rt) - 4, pct(rt, 1), "t b", "middle") + S.text(x0 + 170, Y(ru) - 4, pct(ru, 1), "t b", "middle");
      g += S.text(x0 + 90, 210, "치료군 사망", "t-m", "middle") + S.text(x0 + 170, 210, "비치료군 사망", "t-m", "middle");
      g += S.text(x0 + 250, 160, "겉보기 위험비 " + fix(crude, 2), "t b") + S.text(x0 + 250, 180, "중증 안에서 " + fix(s.rr, 2) + " · 경증 안에서 " + fix(s.rr, 2), "t-m");
      return {
        m: { crude: crude },
        svg: S.svg(560, 218, g, "중증도에 따라 달라지는 치료 배정과 겉보기 위험"),
        stats: [{ label: "겉보기(보정 전) 위험비", value: fix(crude, 2), cls: crude > 1 ? "c-bad" : "c-ok" }, { label: "층 안에서의 위험비", value: fix(s.rr, 2) }, { label: "치료군 가운데 중증", value: pct(ts / (tm + ts), 0) }],
        note: crude > 1 && s.rr < 1 ? "방향이 뒤집혔다. 치료가 해로운 것이 아니라, 아픈 사람이 치료를 받은 것이다(적응증에 의한 교란)." : "두 비율이 같으면 겉보기와 참값이 같다. 차이를 벌려 본다.",
      };
    },
    done: function (s, v) { return s.rr <= 0.71 && v.m.crude >= 1.3; },
  });

  LAB("missing", {
    mission: "검사 「값」은 보지 않고 「검사를 했는가」만으로 AUC 0.80 이상이 나오는 조건을 찾는다.",
    controls: [
      { id: "ps", label: "아픈 사람이 검사받는 비율", type: "range", min: 0, max: 1, step: 0.05, value: 0.5, fmt: pfmt(0) },
      { id: "ph", label: "건강한 사람이 검사받는 비율", type: "range", min: 0, max: 1, step: 0.05, value: 0.5, fmt: pfmt(0) },
    ],
    view: function (s) {
      var p = 0.2, a = p * s.ps, b = (1 - p) * s.ph, obs = a + b, prevObs = obs > 0 ? a / obs : 0, meanObs = prevObs * 2, auc = (s.ps + 1 - s.ph) / 2;
      var x0 = 120, W = 420, g = "";
      g += S.text(114, 46, "아픈 사람 200명", "t", "end") + S.rect(x0, 30, W * 0.2, 24, "f-mute o2") + S.rect(x0, 30, W * 0.2 * s.ps, 24, "f-bad o5");
      g += S.text(114, 90, "건강한 사람 800명", "t", "end") + S.rect(x0, 74, W * 0.8, 24, "f-mute o2") + S.rect(x0, 74, W * 0.8 * s.ph, 24, "f-acc o5");
      g += S.text(x0, 122, "진한 칸 = 검사 값이 기록에 남은 사람. 흐린 칸은 「결측」이다.", "t-m");
      g += S.text(x0, 150, "기록에 남은 사람만 보면 유병률 " + pct(prevObs, 0) + " (실제 20 %)", "t b") + S.text(x0, 170, "남은 검사 값의 평균 " + fix(meanObs, 2) + " (전체의 참 평균 0.40)", "t");
      return {
        m: { auc: auc },
        svg: S.svg(560, 184, g, "검사를 받은 사람과 안 받은 사람"),
        stats: [{ label: "「검사했는가」만으로 AUC", value: fix(auc, 2), cls: auc >= 0.8 ? "c-bad" : "" }, bar("완전한 사례만 남겼을 때 유병률", prevObs, "f-warn", 0), { label: "버려지는 사람", value: pct(1 - obs, 0) }],
        note: "의사가 의심할 때만 검사하면, 검사를 냈다는 사실에 이미 의사의 판단이 들어 있다. 모델은 병이 아니라 그 판단을 배운다.",
      };
    },
    done: function (s, v) { return v.m.auc >= 0.8 - 1e-9; },
  });

  LAB("refstd", {
    mission: "한 번도 틀리지 않는 검사가, 참조표준 탓에 민감도 80 % 아래로 보이게 만든다.",
    controls: [
      { id: "sr", label: "참조표준의 민감도", type: "range", min: 0.6, max: 1, step: 0.01, value: 1, fmt: pfmt(0) },
      { id: "cr", label: "참조표준의 특이도", type: "range", min: 0.6, max: 1, step: 0.01, value: 1, fmt: pfmt(0) },
      { id: "p", label: "유병률", type: "range", min: 0.02, max: 0.5, step: 0.01, value: 0.2, fmt: pfmt(0) },
    ],
    view: function (s) {
      var n = 1000, d = n * s.p, h = n - d, a = d * s.sr, b = h * (1 - s.cr), c = d * (1 - s.sr), e = h * s.cr;   // a: 진짜 환자 · 표준 양성, b: 건강 · 표준 양성 …
      var se = a / (a + b), sp = e / (e + c), po = (a + e) / n, pe = ((a + b) * d + (c + e) * h) / (n * n), kappa = pe < 1 ? (po - pe) / (1 - pe) : 1;
      var html = '<table class="lab-22"><caption>완벽한 새 검사(= 진짜 병 유무)를 참조표준과 견준 표 — 1,000명</caption><tr><th></th><th>표준 양성</th><th>표준 음성</th></tr>' +
        '<tr><th>새 검사 양성</th><td class="c-ok">' + Math.round(a) + '</td><td class="c-warn">' + Math.round(c) + " <small>표준이 놓친 환자</small></td></tr>" +
        '<tr><th>새 검사 음성</th><td class="c-bad">' + Math.round(b) + " <small>표준의 위양성</small></td><td class=\"c-mute\">" + Math.round(e) + "</td></tr></table>";
      return {
        m: { se: se },
        html: html,
        stats: [bar("새 검사의 겉보기 민감도", se, "f-ok"), bar("새 검사의 겉보기 특이도", sp), { label: "두 검사의 일치도 κ", value: fix(kappa, 2) }],
        note: "새 검사는 한 번도 틀리지 않았다. 「틀린」 칸은 전부 참조표준의 실수다. 유병률이 낮을수록 표준의 위양성이 민감도를 더 깎는다.",
      };
    },
    done: function (s, v) { return v.m.se < 0.8; },
  });

  var CENS = (function () {                     // 300명의 사망 시각(지수분포, 5년 생존 60 %)과 탈락 시각의 바탕 난수 — 조절에 따라 다시 뽑지 않는다
    var r = U.rng(7), lam = -Math.log(0.6) / 5, a = [], i;
    for (i = 0; i < 300; i++) a.push({ t: -Math.log(1 - r()) / lam, u: -Math.log(1 - r()) });
    return { lam: lam, a: a };
  })();
  LAB("censor", {
    mission: "「탈락한 사람은 살아 있다」고 센 5년 사망 위험이 참값(40 %)보다 10 %p 이상 낮아지게 만든다. 그때 Kaplan–Meier 는?",
    controls: [
      { id: "c", label: "해마다 추적에서 빠지는 비율", type: "range", min: 0, max: 0.4, step: 0.02, value: 0, fmt: pfmt(0) },
      { id: "f", label: "연구를 닫는 시점", type: "range", min: 5, max: 10, step: 0.5, value: 10, fmt: function (v) { return v + "년" } },
    ],
    view: function (s) {
      var rows = CENS.a.map(function (o) { var cz = s.c > 0 ? o.u / s.c : 1e9, end = Math.min(o.t, cz, s.f); return { x: end, ev: o.t <= cz && o.t <= s.f }; });
      rows.sort(function (p, q) { return p.x - q.x; });
      var n = rows.length, at = n, surv = 1, km5 = 1, pts = [[0, 1]], d5 = 0, c5 = 0;
      rows.forEach(function (r) {
        if (r.ev) { pts.push([r.x, surv]); surv *= (at - 1) / at; pts.push([r.x, surv]); if (r.x <= 5) { km5 = surv; d5++; } }
        else if (r.x < 5) c5++;
        at--;
      });
      pts.push([s.f, surv]);
      var X = S.scale(0, 10, 50, 540), Y = S.scale(0, 1, 190, 20), g = "", t, tru = [];
      for (t = 0; t <= 10; t += 0.25) tru.push([X(t), Y(Math.exp(-CENS.lam * t))]);
      g += S.line(50, 190, 540, 190, "s-mute") + S.line(50, 20, 50, 190, "s-mute") + S.path(tru, "s-mute w2 dash") + S.path(pts.map(function (p) { return [X(p[0]), Y(p[1])]; }), "s-acc w2");
      g += S.line(X(5), 20, X(5), 194, "s-ink dash") + S.text(X(5), 14, "5년", "t b", "middle") + S.text(56, 34, "생존 비율 — 파란 선: Kaplan–Meier, 점선: 참값", "t-m");
      [0, 2, 4, 6, 8, 10].forEach(function (v) { g += S.text(X(v), 206, v + "년", "t-m", "middle"); });
      var naive = d5 / n, excl = (n - c5) > 0 ? d5 / (n - c5) : 0;
      return {
        m: { naive: naive },
        svg: S.svg(560, 212, g, "생존 곡선과 5년 시점"),
        stats: [{ label: "5년 사망 위험 — 참값", value: "40.0 %" }, bar("Kaplan–Meier", 1 - km5, "f-acc"), bar("탈락자를 생존으로 셈", naive, "f-bad"), bar("탈락자를 빼고 셈", excl, "f-warn"), { label: "5년 전에 탈락", value: c5 + "명 / 300" }],
        note: "탈락한 사람은 「그때까지는 살아 있었다」는 정보만 준다. Kaplan–Meier 는 그 정보를 쓰고 버리지 않는다(단, 탈락이 예후와 무관할 때만 옳다).",
      };
    },
    done: function (s, v) { return 0.4 - v.m.naive >= 0.10; },
  });

  /* ════════ 새 모델 · 새 자료 ════════ */

  LAB("pretrain", {
    mission: "사전학습의 이득이 0.02 아래로 사라지는 조건을 두 가지 찾는다(라벨 쪽에서 한 번, 닮은 정도 쪽에서 한 번).",
    controls: [
      { id: "e", label: "내가 가진 라벨 수", type: "range", min: 1, max: 4, step: 0.1, value: 2, fmt: function (v) { return Math.round(Math.pow(10, v)).toLocaleString() + "개"; } },
      { id: "sim", label: "사전학습 자료와 내 자료가 닮은 정도", type: "range", min: 0, max: 1, step: 0.05, value: 0.8, fmt: pfmt(0) },
    ],
    init: function (s) { s.by = {}; },
    view: function (s) {
      function scratch(n) { return 0.9 - 0.4 * Math.exp(-n / 1500); }
      function pre(n) { return 0.9 - (0.4 - 0.3 * s.sim) * Math.exp(-n / (1500 * (1 - 0.7 * s.sim))); }
      var n = Math.pow(10, s.e), a = scratch(n), b = pre(n), gain = b - a, X = S.scale(1, 4, 60, 540), Y = S.scale(0.45, 0.95, 190, 20), pa = [], pb = [], e, g = "";
      for (e = 1; e <= 4.001; e += 0.05) { pa.push([X(e), Y(scratch(Math.pow(10, e)))]); pb.push([X(e), Y(pre(Math.pow(10, e)))]); }
      if (gain < 0.02) { if (s.sim >= 0.3 && s.e > 3) s.by.n = true; else if (s.sim < 0.3 && s.e <= 3) s.by.sim = true; }
      g += S.line(60, 190, 540, 190, "s-mute") + S.line(60, 20, 60, 190, "s-mute") + S.path(pa, "s-ink w2") + S.path(pb, "s-acc w2") + S.line(X(s.e), 20, X(s.e), 194, "s-acc dash");
      [1, 2, 3, 4].forEach(function (v) { g += S.text(X(v), 206, Math.pow(10, v).toLocaleString(), "t-m", "middle"); });
      [0.5, 0.7, 0.9].forEach(function (v) { g += S.text(54, Y(v) + 4, fix(v, 1), "t-m", "end"); });
      g += S.text(66, 32, "개념 그림(실제 측정값 아님) — 검은 선: 처음부터 학습, 파란 선: 사전학습 뒤 미세조정", "t-m") + S.text(300, 220, "라벨 수(로그 눈금) →", "t-m", "middle");
      return {
        m: { both: !!(s.by.sim && s.by.n) },
        svg: S.svg(560, 226, g, "라벨 수에 따른 성능 — 사전학습 유무"),
        stats: [{ label: "처음부터 학습", value: fix(a, 3) }, { label: "사전학습 뒤 미세조정", value: fix(b, 3) }, { label: "이득", value: (gain >= 0 ? "+" : "") + fix(gain, 3), cls: gain < 0.02 ? "c-warn" : "c-ok" },
          { label: "찾은 조건", value: (s.by.n ? "라벨 ✓ " : "라벨 □ ") + (s.by.sim ? "닮음 ✓" : "닮음 □") }],
        note: "사전학습은 라벨이 적고 자료가 닮았을 때 값을 한다. 「얼마나 닮아야 하는가」는 아직 자료마다 재 봐야 아는 물음이다.",
      };
    },
    done: function (s, v) { return v.m.both; },
  });

  LAB("llmeval", {
    mission: "처음 보는 문제는 60 % 만 맞히는 모델이 합격선 80 % 를 넘은 것처럼 보이게 만든다.",
    controls: [
      { id: "q", label: "진짜 능력(처음 보는 문제 정답률)", type: "range", min: 0.3, max: 0.95, step: 0.01, value: 0.6, fmt: pfmt(0) },
      { id: "leak", label: "시험 문제가 학습 자료에 들어 있던 비율", type: "range", min: 0, max: 1, step: 0.05, value: 0, fmt: pfmt(0) },
      { id: "n", label: "문항 수", type: "range", min: 20, max: 1000, step: 10, value: 100, fmt: function (v) { return v + "문항"; } },
    ],
    view: function (s) {
      var app = s.leak * 0.98 + (1 - s.leak) * s.q, hw = 1.96 * Math.sqrt(app * (1 - app) / s.n), X = S.scale(0, 1, 60, 540), g = "";
      g += S.line(60, 70, 540, 70, "s-mute") + S.rect(60, 50, X(app) - 60, 40, "f-acc o5") + S.rect(60, 104, X(s.q) - 60, 26, "f-ok o5");
      g += S.line(X(U.clamp(app - hw, 0, 1)), 70, X(U.clamp(app + hw, 0, 1)), 70, "s-ink w3") + S.line(X(0.8), 30, X(0.8), 140, "s-bad w2 dash") + S.text(X(0.8), 24, "합격선 80 %", "t b", "middle");
      g += S.text(54, 74, "시험 점수", "t", "end") + S.text(54, 122, "진짜 능력", "t", "end");
      [0, 0.25, 0.5, 0.75, 1].forEach(function (v) { g += S.text(X(v), 158, (v * 100) + " %", "t-m", "middle"); });
      g += S.text(60, 180, "굵은 검은 선 = 문항 수에서 오는 95 % 구간. 구간은 우연만 말한다 — 새어 든 문제는 구간 밖의 일이다.", "t-m");
      return {
        m: { app: app },
        svg: S.svg(560, 190, g, "겉보기 시험 점수와 진짜 능력"),
        stats: [{ label: "겉보기 점수", value: pct(app, 1), cls: app >= 0.8 ? "c-bad" : "" }, { label: "부풀려진 폭", value: "+" + pct(app - s.q, 1) }, { label: "95 % 구간", value: pct(U.clamp(app - hw, 0, 1), 0) + " ~ " + pct(U.clamp(app + hw, 0, 1), 0) }],
        note: "공개된 시험 문제는 학습 자료에 들어가 있을 수 있다. 외운 문제의 정답률은 능력이 아니다 — 3단계에서 본 누설과 같은 병이다.",
      };
    },
    done: function (s, v) { return s.q <= 0.62 && v.m.app >= 0.8; },
  });

  LAB("wearable", {
    mission: "하루 위양성률이 0.5 % 이하인데도 건강한 사람의 절반 이상이 거짓 경보를 한 번은 겪는 감시 기간을 찾는다.",
    controls: [
      { id: "f", label: "하루 위양성률", type: "range", min: -4, max: -2, step: 0.05, value: -3, fmt: function (v) { return fix(Math.pow(10, v) * 100, 2) + " %"; } },
      { id: "days", label: "감시 일수", type: "range", min: 1, max: 365, step: 1, value: 30, fmt: function (v) { return v + "일"; } },
      { id: "prev", label: "숨은 환자의 비율", type: "range", min: 0.001, max: 0.05, step: 0.001, value: 0.01, fmt: pfmt(1) },
    ],
    view: function (s) {
      var f = Math.pow(10, s.f), fa = 1 - Math.pow(1 - f, s.days), tp = s.prev * 0.9, fp = (1 - s.prev) * fa, pv = tp / (tp + fp);
      var X = S.scale(0, 365, 60, 540), Y = S.scale(0, 1, 180, 24), pts = [], d, g = "";
      for (d = 0; d <= 365; d += 5) pts.push([X(d), Y(1 - Math.pow(1 - f, d))]);
      g += S.line(60, 180, 540, 180, "s-mute") + S.line(60, 24, 60, 180, "s-mute") + S.line(60, Y(0.5), 540, Y(0.5), "s-mute dash") + S.path(pts, "s-bad w2") + S.circle(X(s.days), Y(fa), 5, "f-bad");
      g += S.text(54, Y(0.5) + 4, "50 %", "t-m", "end") + S.text(54, Y(1) + 4, "100 %", "t-m", "end") + S.text(66, 18, "건강한 사람이 거짓 경보를 한 번 이상 받을 확률", "t-m");
      [0, 90, 180, 270, 365].forEach(function (v) { g += S.text(X(v), 196, v + "일", "t-m", "middle"); });
      return {
        m: { fa: fa, f: f },
        svg: S.svg(560, 204, g, "감시 일수에 따라 쌓이는 거짓 경보"),
        stats: [bar("거짓 경보를 겪는 건강한 사람", fa, "f-bad"), bar("경보가 울린 사람 중 진짜 환자", pv, "f-ok"),
          { label: "1만 명당 거짓 경보", value: Math.round(10000 * fp).toLocaleString() + "명" }, { label: "1만 명당 찾아낸 환자", value: Math.round(10000 * tp).toLocaleString() + "명" }],
        note: "검사를 한 번 하는 것과 날마다 하는 것은 다른 검사다. 작은 위양성률이 날수만큼 곱해져 쌓인다(환자는 기간 안에 90 % 가 잡힌다고 두었다).",
      };
    },
    done: function (s, v) { return v.m.f <= 0.00502 && v.m.fa >= 0.5; },
  });

  /* ════════ 연구 실무 ════════ */

  var GUIDE = [["TRIPOD+AI", "예측모델(진단 · 예후)의 개발과 검증 보고 — 2024"], ["STARD-AI", "진단 정확도 연구 보고 — 2025"], ["SPIRIT-AI", "AI 개입을 넣은 임상시험의 계획서 — 2020"],
    ["CONSORT-AI", "AI 개입을 넣은 무작위 대조시험의 결과 보고 — 2020"], ["DECIDE-AI", "실제 진료에 처음 넣어 보는 초기 임상 평가 — 2022"], ["PROBAST+AI", "남의 예측모델 연구의 바이어스 위험을 평가하는 도구 — 2025"], ["TRIPOD-LLM", "대규모 언어 모델을 쓴 연구의 보고 — 2025"]];
  var SCENE = [
    ["PTB-XL 로 만든 심전도 분류 모델을 다른 병원 자료로 외부검증해 논문으로 쓴다.", 0, "모델을 만들고 검증한 연구다. 표본 · 결측 · 캘리브레이션까지 적으라고 요구한다."],
    ["AI 판독을 켠 응급실과 끈 응급실에 환자를 무작위로 배정해 진단까지 걸린 시간을 견준 결과를 보고한다.", 3, "무작위 대조시험의 결과 보고다. 입력 자료의 질, 사람과 AI 가 맞물린 방식, 오류 분석을 더 적는다."],
    ["그 무작위 시험을 시작하기 전에, 계획서를 등록하려고 쓴다.", 2, "결과가 아니라 계획서다. 결과 보고 지침과 짝을 이룬다."],
    ["새 모델의 심방세동 판정을 심장내과 전문의 판독(참조표준)과 견주어 민감도 · 특이도를 낸다.", 1, "참조표준과 견주는 진단 정확도 연구다."],
    ["병동 한 곳에서 간호사 20명이 패혈증 경보 모델을 석 달 써 보고, 얼마나 따랐는지와 안전 문제를 적는다.", 4, "대조군 없는 초기 실사용 평가다. 사람 요인과 학습 곡선, 안전을 적으라고 한다."],
    ["체계적 고찰을 하면서, 모아 온 예측모델 논문 30편의 질을 하나씩 판정한다.", 5, "보고 지침이 아니라 평가 도구다 — 내 논문을 쓸 때가 아니라 남의 논문을 판정할 때 쓴다."],
    ["퇴원 요약을 LLM 에게 쓰게 하고, 전공의가 쓴 것과 정확성을 견준 연구를 쓴다.", 6, "언어 모델 연구다. 프롬프트 · 모델 판 · 평가자 지침을 적으라고 한다."],
  ];
  LAB("guideline", {
    mission: "일곱 장면에 맞는 지침을 모두 맞힌다.",
    controls: [],
    init: function (s) { s.at = 0; s.right = 0; s.pick = null; s.miss = 0; },
    click: function (s, k) {
      if (k === "next") { s.at++; s.pick = null; return; }
      if (k === "again") { s.at = 0; s.right = 0; s.pick = null; s.miss = 0; return; }
      if (s.pick != null) return;
      s.pick = +k; if (s.pick === SCENE[s.at][1]) s.right++; else s.miss++;
    },
    view: function (s) {
      var html = '<div class="lab-abs">';
      if (s.at >= SCENE.length) {
        html += '<p class="lab-abs-h">끝. ' + s.right + " / " + SCENE.length + ' 맞혔다.</p><div class="lab-sent" data-k="again">처음부터 다시</div>';
        GUIDE.forEach(function (gd) { html += '<div class="lab-doc"><b>' + U.esc(gd[0]) + "</b><p>" + U.esc(gd[1]) + "</p></div>"; });
      } else {
        var sc = SCENE[s.at];
        html += '<p class="lab-abs-h">장면 ' + (s.at + 1) + " / " + SCENE.length + '</p><div class="lab-doc"><b>' + U.esc(sc[0]) + "</b></div>";
        GUIDE.forEach(function (gd, i) {
          var cls = s.pick == null ? "" : (i === sc[1] ? " safe" : (i === s.pick ? " hit" : ""));
          html += '<div class="lab-sent' + cls + '" data-k="' + i + '"><b>' + U.esc(gd[0]) + "</b> — " + U.esc(gd[1]) + "</div>";
        });
        if (s.pick != null) html += '<div class="lab-doc"><p>' + U.esc(sc[2]) + '</p></div><div class="lab-sent" data-k="next">' + (s.at + 1 < SCENE.length ? "다음 장면 →" : "결과 보기 →") + "</div>";
      }
      return { m: { ok: s.at >= SCENE.length && s.right === SCENE.length }, html: html + "</div>", stats: [{ label: "맞힌 장면", value: s.right + " / " + SCENE.length }, { label: "틀린 장면", value: s.miss + "개" }],
        note: "지침의 이름과 연도는 2026년 기준이다. 쓰기 전에 EQUATOR Network 에서 최신판을 확인한다." };
    },
    done: function (s, v) { return v.m.ok; },
  });

  LAB("seeds", {
    mission: "AUC 0.01 의 개선이 우연이 아니라고 말하려면(차이의 95 % 구간이 0 을 벗어남) 씨앗을 몇 개 돌려야 하는지 찾는다.",
    controls: [
      { id: "k", label: "방법마다 돌린 씨앗 수", type: "range", min: 1, max: 20, step: 1, value: 1, fmt: function (v) { return v + "번"; } },
      { id: "sd", label: "씨앗만 바꿔도 흔들리는 폭(표준편차)", type: "range", min: 0.002, max: 0.03, step: 0.001, value: 0.01, fmt: function (v) { return fix(v, 3); } },
      { id: "dl", label: "새 방법의 참 개선폭", type: "range", min: 0, max: 0.03, step: 0.001, value: 0.01, fmt: function (v) { return fix(v, 3); } },
      { id: "again", label: "다시 돌리기", type: "button", act: function (s) { s.seed = (s.seed || 1) + 1; } },
    ],
    init: function (s) { s.seed = 1; },
    view: function (s) {
      var r = U.rng(100 + s.seed), a = [], b = [], i, ma = 0, mb = 0;
      for (i = 0; i < s.k; i++) { a.push(0.85 + r.n() * s.sd); b.push(0.85 + s.dl + r.n() * s.sd); }
      a.forEach(function (v) { ma += v / s.k; }); b.forEach(function (v) { mb += v / s.k; });
      var hw = 1.96 * s.sd * Math.sqrt(2 / s.k), flip = U.cdf(-s.dl / (s.sd * Math.SQRT2), 0), X = S.scale(0.78, 0.95, 110, 540), g = "";
      [[a, 50, "기존 방법", "f-ink"], [b, 100, "새 방법", "f-acc"]].forEach(function (row) {
        g += S.text(104, row[1] + 4, row[2], "t", "end") + S.line(110, row[1], 540, row[1], "s-mute");
        row[0].forEach(function (v) { g += S.circle(X(U.clamp(v, 0.78, 0.95)), row[1], 5, row[3] + " o5"); });
      });
      g += S.line(X(ma), 34, X(ma), 66, "s-ink w2") + S.line(X(mb), 84, X(mb), 116, "s-acc w2");
      [0.80, 0.85, 0.90, 0.95].forEach(function (v) { g += S.text(X(v), 140, fix(v, 2), "t-m", "middle"); });
      g += S.text(110, 18, "점 하나 = 씨앗 하나로 학습한 모델의 AUC, 세로선 = 평균", "t-m");
      return {
        m: { ok: s.dl > 0 && s.dl <= 0.0101 && hw < s.dl },
        svg: S.svg(560, 150, g, "씨앗마다 달라지는 AUC"),
        stats: [{ label: "이번에 본 차이", value: (mb - ma >= 0 ? "+" : "") + fix(mb - ma, 4), cls: mb < ma ? "c-bad" : "" }, { label: "차이의 95 % 구간 반폭", value: "± " + fix(hw, 4), cls: hw < s.dl ? "c-ok" : "c-warn" },
          { label: "한 번씩만 돌리면 새 방법이 지는 확률", value: pct(flip, 0) }],
        note: "씨앗 하나짜리 비교는 동전 던지기에 가깝다. 「다시 돌리기」를 눌러 차이의 부호가 뒤집히는 것을 본다.",
      };
    },
    done: function (s, v) { return v.m.ok; },
  });

  LAB("drift", {
    mission: "달마다 거짓 경보 확률은 1 % 이하로 두고, 정확도가 5 %p 떨어진 것을 한 달 안에 잡을 확률이 50 % 를 넘게 한다.",
    controls: [
      { id: "n", label: "달마다 다시 확인하는 사례 수", type: "range", min: 20, max: 1000, step: 10, value: 100, fmt: function (v) { return v + "건"; } },
      { id: "z", label: "경보선(표준오차의 몇 배 아래)", type: "range", min: 1, max: 3.5, step: 0.05, value: 2, fmt: function (v) { return fix(v, 2); } },
      { id: "dl", label: "7달째부터 떨어진 정확도", type: "range", min: 0, max: 0.15, step: 0.01, value: 0.05, fmt: function (v) { return pct(v, 0) + "p"; } },
      { id: "again", label: "다시 뽑기", type: "button", act: function (s) { s.seed = (s.seed || 1) + 1; } },
    ],
    init: function (s) { s.seed = 1; },
    view: function (s) {
      var p0 = 0.9, p1 = p0 - s.dl, se0 = Math.sqrt(p0 * (1 - p0) / s.n), lim = p0 - s.z * se0, se1 = Math.sqrt(p1 * (1 - p1) / s.n);
      var fa = U.cdf(-s.z, 0), det = U.cdf((lim - p1) / se1, 0), r = U.rng(500 + s.seed), X = S.scale(1, 18, 70, 530), Y = S.scale(0.6, 1, 180, 24), pts = [], m, first = 0, falseN = 0, g = "";
      for (m = 1; m <= 18; m++) {
        var p = m >= 7 ? p1 : p0, obs = U.clamp(p + r.n() * Math.sqrt(p * (1 - p) / s.n), 0, 1), al = obs < lim;
        pts.push([X(m), Y(Math.max(0.6, obs))]);
        if (al && m < 7) falseN++; if (al && m >= 7 && !first) first = m;
        g += S.circle(X(m), Y(Math.max(0.6, obs)), al ? 6 : 4, al ? "f-bad" : "f-acc");
      }
      g = S.rect(X(6.5), 24, X(18) - X(6.5) + 10, 156, "f-warn o2") + S.line(70, Y(lim), 540, Y(lim), "s-bad w2 dash") + S.line(70, Y(p0), 540, Y(p0), "s-mute dash") + S.path(pts, "s-acc") + g;
      g += S.text(536, Y(lim) + 14, "경보선 " + pct(lim, 1), "t", "end") + S.text(X(6.6), 18, "여기서부터 환자 구성이 바뀌었다", "t-m") + S.line(70, 180, 540, 180, "s-mute");
      [1, 4, 7, 10, 13, 16].forEach(function (v) { g += S.text(X(v), 196, v + "달째", "t-m", "middle"); });
      return {
        m: { fa: fa, det: det },
        svg: S.svg(560, 204, g, "달마다 잰 정확도와 경보선"),
        stats: [{ label: "달마다 거짓 경보 확률", value: pct(fa, 1), cls: fa <= 0.01 ? "c-ok" : "c-warn" }, { label: "떨어진 뒤 달마다 잡을 확률", value: pct(det, 0), cls: det >= 0.5 ? "c-ok" : "c-warn" },
          { label: "잡기까지 기대 달 수", value: det > 0.001 ? fix(1 / det, 1) + "달" : "거의 못 잡음" }, { label: "이번 그림", value: (first ? (first - 6) + "달 만에 경보" : "경보 없음") + (falseN ? " · 거짓 경보 " + falseN + "번" : "") }],
        note: "경보선을 내리면 거짓 경보가 줄지만 진짜 변화도 늦게 잡는다. 둘 다 잡으려면 달마다 정답을 다시 확인하는 사례가 충분해야 한다 — 그 정답은 누가, 언제 붙이는가?",
      };
    },
    done: function (s, v) { return v.m.fa <= 0.0101 && v.m.det >= 0.5 && s.dl <= 0.0501 && s.dl > 0; },
  });
})();
