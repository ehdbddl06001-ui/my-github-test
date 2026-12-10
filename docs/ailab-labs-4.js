/* ailab-labs-4.js — 「AI 기초 실험실」 7단계 「먼 곳에서 온 아이디어」 실험 (엔진은 ailab-labs.js)
   의학과 멀어 보이는 수학(위상수학 · 그래프 · 확률 · 부호이론 · 기하 · 조합론)이 유전체 · 바이러스 · 검사에 닿은 자리를 손으로 만져 본다.
   서열과 숫자는 모두 화면 안에서 만든 가상의 값이다(실제 생물의 서열이 아니다). */
(function () {
  "use strict";
  var L = window.AILAB_LABS, LAB = L.LAB, U = L.util, S = L.svg, pct = U.pct, fix = U.fix;
  function pfmt(d) { return function (v) { return pct(v, d || 0); }; }
  function arc(x1, x2, y, h, cls) { var pts = [], i, t; for (i = 0; i <= 16; i++) { t = Math.PI * i / 16; pts.push([x1 + (x2 - x1) * (1 - Math.cos(t)) / 2, y - h * Math.sin(t)]); } return S.path(pts, cls); }
  function pois(r, lam) { if (lam > 30) return Math.max(0, Math.round(lam + Math.sqrt(lam) * r.n())); var l = Math.exp(-lam), k = 0, p = 1; do { k++; p *= r(); } while (p > l); return k - 1; }
  function choose(n, k) { var v = 1, i; for (i = 1; i <= k; i++) v = v * (n - k + i) / i; return v; }

  /* ── 위상수학: 연결수 = 꼬임수 + 뒤틀림수 ── */
  LAB("dnatopo", {
    mission: "이완된 고리 DNA 를 세균이 평소 유지하는 초나선 밀도(σ ≈ −0.06)로 만든다. 효소를 몇 번 써야 하는가?",
    controls: [
      { id: "gyr", label: "자이레이스 한 번 (연결수 −2)", type: "button", act: function (s) { s.lk -= 2; } },
      { id: "top", label: "토포이소머라아제 I 한 번 (연결수 +1)", type: "button", act: function (s) { if (s.lk < 200) s.lk += 1; } },
      { id: "f", label: "변화를 꼬임(Tw)이 받는 몫", type: "range", min: 0, max: 1, step: 0.05, value: 0.25, fmt: pfmt(0) },
      { id: "reset", label: "처음으로", type: "button", act: function (s) { s.lk = 200; } },
    ],
    init: function (s) { s.lk = 200; },
    view: function (s) {
      var lk0 = 200, dl = s.lk - lk0, tw = lk0 + dl * s.f, wr = dl * (1 - s.f), sig = dl / lk0, n = Math.round(Math.abs(wr)), g = "", i, a = [], b = [];
      if (n === 0) { for (i = 0; i <= 48; i++) a.push([280 + 150 * Math.cos(i * Math.PI / 24), 100 + 62 * Math.sin(i * Math.PI / 24)]); g += S.path(a, "s-acc w2", true); }
      else {
        for (i = 0; i <= 160; i++) { var x = 60 + 440 * i / 160, y = 34 * Math.sin(Math.PI * n * i / 160); a.push([x, 100 + y]); b.push([x, 100 - y]); }
        g += S.path(a, "s-acc w2") + S.path(b, "s-ok w2");
      }
      g += S.text(280, 20, "고리 DNA 2,100 염기쌍 — 이완 상태의 연결수 200(10.5 염기쌍마다 한 바퀴)", "t-m", "middle");
      g += S.text(280, 190, n === 0 ? (dl === 0 ? "이완된 고리: 겹쳐 꼬인 곳이 없다" : "뒤틀림이 거의 없다 — 연결수의 변화를 꼬임이 다 받았다(이완된 것이 아니다)") : "초나선: 이중나선 줄기가 스스로를 " + n + "번 감았다(뒤틀림)", "t", "middle");
      return {
        m: { sig: sig },
        svg: S.svg(560, 200, g, "고리 DNA 의 초나선 모양"),
        stats: [{ label: "연결수 Lk", value: String(s.lk) }, { label: "꼬임수 Tw", value: fix(tw, 1) }, { label: "뒤틀림수 Wr", value: fix(wr, 1) }, { label: "초나선 밀도 σ", value: fix(sig, 3), cls: Math.abs(sig + 0.06) <= 0.001 ? "c-ok" : "" }],
        note: "Lk = Tw + Wr. 가닥을 끊지 않는 한 Lk 는 변하지 않는다 — 슬라이더로 Tw 와 Wr 사이를 옮겨도 합은 그대로다. Lk 를 바꾸는 것은 가닥을 끊었다 잇는 효소뿐이다.",
      };
    },
    done: function (s, v) { return Math.abs(v.m.sig + 0.06) <= 0.001; },
  });

  /* ── 그래프: 한붓그리기와 유전체 조립 ── */
  var DBG = (function () {
    var r = U.rng(31), al = "ACGT", rep = "ACGTTGCA", g = "", i;
    for (i = 0; i < 40; i++) g += al[Math.floor(r() * 4)];
    g = g.slice(0, 10) + rep + g.slice(10, 30) + rep + g.slice(30);
    function at(k) {                                   // (k−1)글자 마디, k글자 변 — 나가는 변이 둘 이상인 마디가 갈림길
      var out = {}, pos = {}, j, nodes = 0, br = 0, arcs = [];
      for (j = 0; j + k <= g.length; j++) { var a = g.substr(j, k - 1), e = g.substr(j, k); (out[a] = out[a] || {})[e] = 1; }
      for (j = 0; j + k - 1 <= g.length; j++) { var m = g.substr(j, k - 1); if (pos[m] != null) arcs.push([pos[m], j]); else { pos[m] = j; nodes++; } }
      Object.keys(out).forEach(function (a2) { if (Object.keys(out[a2]).length > 1) br++; });
      return { nodes: nodes, br: br, arcs: arcs };
    }
    var kmin = 3; while (kmin < 14 && at(kmin).br > 0) kmin++;
    return { g: g, at: at, kmin: kmin, rep: [10, 38] };
  })();
  LAB("debruijn", {
    mission: "갈림길이 처음으로 모두 사라지는 조각 길이 k 를 찾는다(더 길게도, 더 짧게도 말고).",
    controls: [{ id: "k", label: "조각 길이 k", type: "range", min: 3, max: 13, step: 1, value: 4, fmt: function (v) { return v + "글자"; } }],
    view: function (s) {
      var o = DBG.at(s.k), x0 = 22, dx = 9.2, g = "", i;
      if (o.br > 0) s.saw = true;
      o.arcs.forEach(function (a) { g += arc(x0 + a[0] * dx, x0 + a[1] * dx, 150, Math.min(110, 8 + (a[1] - a[0]) * 2.6), "s-warn"); });
      for (i = 0; i < DBG.g.length; i++) {
        var inRep = (i >= DBG.rep[0] && i < DBG.rep[0] + 8) || (i >= DBG.rep[1] && i < DBG.rep[1] + 8);
        g += S.text(x0 + i * dx, 166, DBG.g[i], inRep ? "t-a b" : "t", "middle");
      }
      g += S.text(14, 18, "가상의 서열 " + DBG.g.length + "글자. 호 = 같은 " + (s.k - 1) + "글자 조각이 두 곳에 있다(그래프에서 한 마디로 합쳐진다)", "t-m");
      g += S.text(14, 190, "파란 글자 = 똑같이 두 번 나오는 8글자 반복", "t-m");
      return {
        m: { br: o.br },
        svg: S.svg(560, 198, g, "서열과 반복되는 조각"),
        stats: [{ label: "서로 다른 마디", value: o.nodes + "개" }, { label: "갈림길 마디", value: o.br + "개", cls: o.br ? "c-warn" : "c-ok" }, { label: "조립 결과", value: o.br ? "갈림길에서 끊긴다" : "한 줄로 이어진다" }],
        note: o.br ? "갈림길에서는 어느 쪽으로 몇 번 돌아야 할지 조각만으로는 알 수 없어, 조립기는 거기서 서열을 끊는다. 조각이 반복보다 길어져야 갈림길이 풀린다." : "모든 변을 한 번씩 지나는 길(오일러 경로)이 하나뿐이다 — 서열이 되살아난다. 실제로는 읽기 길이가 k 보다 길어야 한다.",
      };
    },
    done: function (s, v) { return !!s.saw && v.m.br === 0 && s.k === DBG.kmin; },
  });

  /* ── 확률: 쿠폰 모으기와 시퀀싱 깊이 ── */
  LAB("coverage", {
    mission: "한 자리가 10번 이상 읽힐 확률이 99 % 를 넘는 평균 깊이를 찾는다.",
    controls: [
      { id: "c", label: "평균 깊이", type: "range", min: 0.5, max: 40, step: 0.5, value: 2, fmt: function (v) { return v + "×"; } },
      { id: "m", label: "변이를 부르려면 필요한 읽기 수", type: "range", min: 1, max: 20, step: 1, value: 1, fmt: function (v) { return v + "번 이상"; } },
    ],
    view: function (s) {
      var pm = [], p = Math.exp(-s.c), i, tail = 1, mx = 0, g = "", X = S.scale(0, 60, 50, 540);
      for (i = 0; i <= 60; i++) { pm.push(p); if (i < s.m) tail -= p; if (p > mx) mx = p; p *= s.c / (i + 1); }
      var Y = S.scale(0, mx, 176, 30);
      for (i = 0; i <= 60; i++) g += S.rect(X(i) - 3, Y(pm[i]), 6, 176 - Y(pm[i]), i >= s.m ? "f-ok o5" : "f-bad o5");
      g += S.line(50, 176, 546, 176, "s-mute") + S.text(56, 20, "한 자리가 읽힌 횟수의 분포(포아송) — 초록: 충분히 읽힘, 빨강: 모자람", "t-m");
      [0, 10, 20, 30, 40, 50, 60].forEach(function (v) { g += S.text(X(v), 192, v + "번", "t-m", "middle"); });
      var miss = Math.exp(-s.c);
      return {
        m: { tail: tail },
        svg: S.svg(560, 200, g, "읽기 깊이의 분포"),
        stats: [{ label: "한 번도 안 읽힌 자리", value: miss < 0.0001 ? "1만 자에 1자 미만" : pct(miss, 2) }, { label: "사람 유전체(약 31억 자)에서 빠지는 자리", value: Math.round(3.1e9 * miss).toLocaleString() + "자" },
          { label: s.m + "번 이상 읽힌 자리", value: pct(Math.max(0, tail), 1), bar: Math.max(0, tail), cls: "f-ok" }],
        note: "읽기는 무작위로 떨어지므로 평균 깊이가 c 일 때 빈 자리는 e^(−c) 만큼 남는다. 평균이 10 이어도 10번 못 채운 자리가 절반 가까이다.",
      };
    },
    done: function (s, v) { return s.m >= 10 && v.m.tail >= 0.99; },
  });

  /* ── 부호이론: 해밍 거리와 표본 바코드 ── */
  LAB("barcode", {
    mission: "염기 오류율 1 % 에서, 다른 표본으로 샐 수 있는 읽기를 1만 개 중 1개 아래로 줄이면서 바코드를 96개 이상 쓸 수 있게 한다.",
    controls: [
      { id: "len", label: "바코드 길이", type: "range", min: 4, max: 12, step: 1, value: 6, fmt: function (v) { return v + "글자"; } },
      { id: "d", label: "바코드끼리 최소로 다른 글자 수", type: "range", min: 1, max: 5, step: 1, value: 1, fmt: function (v) { return v + "글자"; } },
      { id: "e", label: "염기 하나를 잘못 읽을 확률", type: "range", min: -3, max: -1.3, step: 0.05, value: -2, fmt: function (v) { return fix(Math.pow(10, v) * 100, 1) + " %"; } },
    ],
    view: function (s) {
      var n = s.len, d = Math.min(s.d, n), e = Math.pow(10, s.e), t = Math.floor((d - 1) / 2), pr = [], i, fixp = 0, drop = 0, leak = 0, ball = 0;
      for (i = 0; i <= n; i++) pr.push(choose(n, i) * Math.pow(e, i) * Math.pow(1 - e, n - i));
      for (i = 1; i <= n; i++) { if (i <= t) fixp += pr[i]; else if (i <= d - 1 - t) drop += pr[i]; else leak += pr[i]; }
      for (i = 0; i <= t; i++) ball += choose(n, i) * Math.pow(3, i);
      var cap = Math.floor(Math.min(Math.pow(4, n) / ball, Math.pow(4, n - d + 1))), A = "ACGTTGCAACGT".slice(0, n), sw = { A: "C", C: "G", G: "T", T: "A" }, g = "", x0 = 150;
      for (i = 0; i < n; i++) {
        g += S.rect(x0 + i * 30, 30, 26, 26, "f-acc o3") + S.text(x0 + i * 30 + 13, 48, A[i], "t b", "middle");
        g += S.rect(x0 + i * 30, 76, 26, 26, i < d ? "f-bad o5" : "f-acc o3") + S.text(x0 + i * 30 + 13, 94, i < d ? sw[A[i]] : A[i], "t b", "middle");
      }
      g += S.text(140, 48, "표본 1 의 바코드", "t", "end") + S.text(140, 94, "가장 닮은 다른 바코드", "t", "end");
      g += S.text(x0, 126, "빨간 칸 " + d + "개가 다르다 → 오류 " + t + "개까지 고치고, " + (d - 1 - t > t ? (d - 1 - t) + "개까지는 알아채 버린다. " : "") + (d - t) + "개부터는 다른 바코드로 잘못 읽힐 수 있다.", "t-m");
      function per(v) { return v < 1e-9 ? "거의 0" : (v * 10000 >= 1 ? fix(v * 10000, 1) : fix(v * 10000, 3)) + "개"; }
      return {
        m: { leak: leak, cap: cap, e: e },
        svg: S.svg(560, 136, g, "두 바코드의 해밍 거리"),
        stats: [{ label: "1만 개 중 — 오류 없음", value: per(pr[0]) }, { label: "고쳐서 살림", value: per(fixp), cls: "c-ok" }, { label: "알아채고 버림", value: per(drop), cls: "c-warn" },
          { label: "다른 표본으로 샐 수 있음", value: per(leak), cls: leak < 1e-4 ? "c-ok" : "c-bad" }, { label: "쓸 수 있는 바코드 수(상한)", value: cap.toLocaleString() + "개", cls: cap >= 96 ? "c-ok" : "c-bad" }],
        note: "거리를 벌리면 안전해지지만 쓸 수 있는 바코드가 준다(상한은 이론값 — 실제로 만들 수 있는 수는 더 적을 수 있다). 같은 길이에 더 많은 부호를 넣는 법이 부호이론이고, 그 계산은 유한체 위의 산술이다.",
      };
    },
    done: function (s, v) { return v.m.e >= 0.0099 && v.m.leak < 1e-4 && v.m.cap >= 96; },
  });

  /* ── 기하 · 정수: 정이십면체 껍질과 T 수 ── */
  var TNOTE = { 1: "T = 1 — 단백질 60개. 가장 작은 껍질이다(예: 아데노연관바이러스).", 3: "T = 3 — 180개(예: 노로바이러스).", 4: "T = 4 — 240개(예: B형간염바이러스의 core 껍질).", 13: "T = 13 — 780개(예: 로타바이러스의 가운데 층)." };
  LAB("capsid", {
    mission: "단백질 240개로 닫히는 껍질을 만든다. 그다음 T = 2 나 5 를 만들 수 있는지 해 본다.",
    controls: [
      { id: "h", label: "한 방향으로 h 걸음", type: "range", min: 0, max: 5, step: 1, value: 1, fmt: function (v) { return String(v); } },
      { id: "k", label: "60° 꺾어 k 걸음", type: "range", min: 0, max: 5, step: 1, value: 0, fmt: function (v) { return String(v); } },
    ],
    view: function (s) {
      var h = s.h, k = s.k, T = h * h + h * k + k * k, sc = 17, ox = 200, oy = 186, g = "", i, j;
      function P(a, b) { return [ox + (a + b / 2) * sc, oy - b * 0.866 * sc]; }
      for (i = -8; i <= 16; i++) for (j = 0; j <= 11; j++) { var q = P(i, j); if (q[0] > 12 && q[0] < 548 && q[1] > 10) g += S.circle(q[0], q[1], 2, "f-mute"); }
      if (T > 0) {
        var o = P(0, 0), p = P(h, k), r = P(-k, h + k);
        g += S.path([o, p, r], "f-acc o2 s-acc w2", true) + S.circle(o[0], o[1], 5, "f-bad") + S.circle(p[0], p[1], 5, "f-bad") + S.circle(r[0], r[1], 5, "f-bad");
        g += S.path([o, P(h, 0), p], "s-warn w2 dash");
      }
      g += S.text(14, 16, "육각 격자 위의 정삼각형 한 장 = 정이십면체의 한 면. 빨간 점(꼭짓점)에 오각형이 온다.", "t-m");
      return {
        m: { T: T },
        svg: S.svg(560, 200, g, "육각 격자 위에 놓은 정이십면체의 한 면"),
        stats: [{ label: "T = h² + hk + k²", value: T ? String(T) : "—", cls: T === 4 ? "c-ok" : "" }, { label: "단백질 수 60T", value: T ? (60 * T).toLocaleString() + "개" : "—" }, { label: "오각형 자리", value: T ? "12개" : "—" }, { label: "육각형 자리 10(T − 1)", value: T ? 10 * (T - 1) + "개" : "—" }],
        note: T === 0 ? "h 와 k 가 둘 다 0 이면 삼각형이 없다." : (TNOTE[T] || "T = " + T + ". 나올 수 있는 값은 1, 3, 4, 7, 9, 12, 13 … 뿐이다 — 2, 5, 6, 8 은 어떤 h, k 로도 안 나온다.") + (h && k && h !== k ? " h, k 가 둘 다 0 이 아니고 다르면 격자가 왼쪽 · 오른쪽으로 비틀린 두 모양이 생긴다." : ""),
      };
    },
    done: function (s, v) { return v.m.T === 4; },
  });

  /* ── 확률과정: 잭팟 분포(Luria–Delbrück) ── */
  LAB("luria", {
    mission: "두 가설을 모두 돌려 보고, 분산이 평균의 10배를 넘는 쪽을 골라 둔다.",
    controls: [
      { id: "mode", label: "내성 변이가 생기는 때", type: "choice", value: "induced", options: [["induced", "약을 만난 뒤"], ["random", "약을 만나기 전(무작위)"]] },
      { id: "mu", label: "분열 한 번에 변이가 생길 확률", type: "range", min: 1, max: 20, step: 1, value: 5, fmt: function (v) { return v + " × 10⁻⁷"; } },
      { id: "again", label: "다시 배양", type: "button", act: function (s) { s.seed = (s.seed || 1) + 1; } },
    ],
    init: function (s) { s.seed = 1; s.saw = {}; },
    view: function (s) {
      var r = U.rng(900 + s.seed), gen = 26, mu = s.mu * 1e-7, lamAll = gen * mu * Math.pow(2, gen - 1), cnt = [], c, i, m = 0, v = 0, g = "", X = S.scale(0, 20, 60, 540);
      for (c = 0; c < 20; c++) {
        var n = 0;
        if (s.mode === "induced") n = pois(r, lamAll);
        else for (i = 0; i < gen; i++) n += pois(r, mu * Math.pow(2, i)) * Math.pow(2, gen - i - 1);
        cnt.push(n); m += n / 20;
      }
      cnt.forEach(function (n2) { v += (n2 - m) * (n2 - m) / 19; });
      var ratio = m > 0 ? v / m : 0, top = Math.log(1 + Math.max(50, Math.max.apply(null, cnt))) / Math.LN10, Y = S.scale(0, top, 170, 30);
      s.saw[s.mode] = true;
      cnt.forEach(function (n3, q) { var y = Y(Math.log(1 + n3) / Math.LN10); g += S.rect(X(q) + 4, y, 16, 170 - y, n3 > m * 5 && n3 > 20 ? "f-bad" : "f-acc o5") + S.text(X(q) + 12, y - 4, n3 > 9999 ? Math.round(n3 / 10000) + "만" : (n3 > 999 ? fix(n3 / 1000, 1) + "천" : String(n3)), "t-m", "middle"); });
      g += S.line(60, 170, 540, 170, "s-mute") + S.text(60, 18, "배양 20개(각각 세포 하나에서 약 7천만 개로 자람)를 약 든 배지에 뿌렸을 때 살아남은 집락 수 — 세로는 로그 눈금", "t-m") + S.text(300, 190, "배양 번호 →", "t-m", "middle");
      return {
        m: { ratio: ratio, both: !!(s.saw.random && s.saw.induced) },
        svg: S.svg(560, 198, g, "배양마다 다른 내성 집락 수"),
        stats: [{ label: "평균", value: Math.round(m).toLocaleString() }, { label: "분산", value: v > 9999 ? Math.round(v).toLocaleString() : fix(v, 1) }, { label: "분산 ÷ 평균", value: fix(ratio, 1), cls: ratio > 10 ? "c-bad" : "" }],
        note: s.mode === "random" ? "일찍 생긴 변이 하나가 자손을 불려 「잭팟」 배양을 만든다. 약이 변이를 만든 것이 아니라, 이미 있던 변이를 골라낸 것이다." : "약을 만난 뒤에야 변이가 생긴다면 배양마다 기회가 같다 — 집락 수가 평균 둘레에 고르게 모인다(분산 ≈ 평균).",
      };
    },
    done: function (s, v) { return v.m.both && s.mode === "random" && v.m.ratio > 10; },
  });

  /* ── 확률 · 조합: 묶음 검사 ── */
  LAB("pooling", {
    mission: "유병률 2 % 에서 검사 수를 70 % 넘게 아끼는 묶음 크기를 찾는다. 유병률을 20 % 로 올리면 어떻게 되는가?",
    controls: [
      { id: "n", label: "한 묶음에 섞는 사람 수", type: "range", min: 1, max: 32, step: 1, value: 1, fmt: function (v) { return v + "명"; } },
      { id: "p", label: "유병률", type: "range", min: -3, max: -0.5, step: 0.05, value: -1.7, fmt: function (v) { return fix(Math.pow(10, v) * 100, 1) + " %"; } },
    ],
    view: function (s) {
      var p = Math.pow(10, s.p);
      function per(n) { return n === 1 ? 1 : 1 / n + 1 - Math.pow(1 - p, n); }
      var X = S.scale(1, 32, 60, 540), Y = S.scale(0, 1.3, 180, 24), pts = [], n, best = 1, g = "";
      for (n = 1; n <= 32; n++) { pts.push([X(n), Y(Math.min(1.3, per(n)))]); if (per(n) < per(best)) best = n; }
      var cur = per(s.n);
      g += S.line(60, 180, 540, 180, "s-mute") + S.line(60, Y(1), 540, Y(1), "s-mute dash") + S.path(pts, "s-acc w2") + S.circle(X(s.n), Y(Math.min(1.3, cur)), 5, cur < 1 ? "f-ok" : "f-bad");
      g += S.text(536, Y(1) - 5, "한 사람씩 따로 검사", "t-m", "end") + S.text(66, 18, "한 사람당 드는 검사 수", "t-m");
      [1, 8, 16, 24, 32].forEach(function (v) { g += S.text(X(v), 196, v + "명", "t-m", "middle"); });
      return {
        m: { save: 1 - cur, p: p },
        svg: S.svg(560, 204, g, "묶음 크기에 따른 검사 수"),
        stats: [{ label: "한 사람당 검사 수", value: fix(cur, 3) }, { label: "아낀 검사", value: pct(1 - cur, 1), cls: cur < 1 ? "c-ok" : "c-bad" }, { label: "가장 좋은 묶음 크기", value: best + "명" }, { label: "묶음이 양성일 확률", value: pct(1 - Math.pow(1 - p, s.n), 0) }],
        note: "묶음이 음성이면 모두 음성으로 끝나고, 양성이면 한 사람씩 다시 검사한다. 병이 드물수록 큰 묶음이 이긴다 — 흔해지면 거의 모든 묶음이 양성이라 손해다.",
      };
    },
    done: function (s, v) { return v.m.p >= 0.0199 && v.m.p <= 0.0201 && v.m.save >= 0.7; },
  });

  /* ── 조합론 · 동적계획법: RNA 접기 ── */
  var RNA = "GGGAUACUCGAAAGAGUAGCGCUUCGGCGCAAUCCC";
  function fold(minLoop, gu) {
    var n = RNA.length, i, j, k, M = [], C = [], pr = [];
    function ok(a, b) { var p = RNA[a] + RNA[b]; return p === "AU" || p === "UA" || p === "GC" || p === "CG" || (gu && (p === "GU" || p === "UG")); }
    for (i = 0; i <= n; i++) { M.push([]); C.push([]); for (j = 0; j <= n; j++) { M[i].push(0); C[i].push(1); } }
    function m(a, b) { return a > b ? 0 : M[a][b]; }
    function c(a, b) { return a > b ? 1 : C[a][b]; }
    for (var len = 1; len < n; len++) for (i = 0; i + len < n; i++) {
      j = i + len;
      var best = m(i + 1, j), cnt = c(i + 1, j);
      for (k = i + minLoop + 1; k <= j; k++) if (ok(i, k)) { var v = 1 + m(i + 1, k - 1) + m(k + 1, j); if (v > best) best = v; cnt += c(i + 1, k - 1) * c(k + 1, j); }
      M[i][j] = best; C[i][j] = cnt;
    }
    (function tb(a, b) {
      if (a >= b) return;
      if (m(a, b) === m(a + 1, b)) { tb(a + 1, b); return; }
      for (var q = a + minLoop + 1; q <= b; q++) if (ok(a, q) && m(a, b) === 1 + m(a + 1, q - 1) + m(q + 1, b)) { pr.push([a, q]); tb(a + 1, q - 1); tb(q + 1, b); return; }
    })(0, n - 1);
    return { pairs: pr, count: C[0][n - 1], best: M[0][n - 1] };
  }
  LAB("rnafold", {
    mission: "G–U 짝을 켰을 때와 껐을 때를 모두 보고, 고리 최소 길이를 0 에서 3 이상으로 올려 가능한 구조의 수가 얼마나 주는지 본다.",
    controls: [
      { id: "loop", label: "머리핀 고리의 최소 길이", type: "range", min: 0, max: 5, step: 1, value: 0, fmt: function (v) { return v + "글자"; } },
      { id: "gu", label: "G–U 흔들 짝 허용", type: "toggle", value: false },
    ],
    init: function (s) { s.saw = {}; },
    view: function (s) {
      var o = fold(s.loop, s.gu), x0 = 22, dx = 14.6, g = "", i;
      s.saw[s.gu ? "gu" : "nogu"] = true; if (s.loop === 0) s.saw.l0 = true;
      o.pairs.forEach(function (p) { var gu = (RNA[p[0]] + RNA[p[1]]).replace("U", "").replace("G", "") === ""; g += arc(x0 + p[0] * dx, x0 + p[1] * dx, 168, Math.min(140, 6 + (p[1] - p[0]) * 3.9), gu ? "s-warn w2" : "s-acc w2"); });
      for (i = 0; i < RNA.length; i++) g += S.text(x0 + i * dx, 184, RNA[i], "t b", "middle");
      g += S.text(14, 16, "가상의 RNA " + RNA.length + "글자 — 호 하나가 염기쌍 하나. 호끼리 엇갈리지 않게 가장 많이 짝지은 접힘", "t-m");
      return {
        m: { ok: !!(s.saw.gu && s.saw.nogu && s.saw.l0) && s.loop >= 3 },
        svg: S.svg(560, 194, g, "RNA 염기쌍의 호 그림"),
        stats: [{ label: "가장 많이 짝지은 수", value: o.best + "쌍" }, { label: "규칙을 지키는 접힘의 가짓수", value: o.count >= 1e8 ? fix(o.count / 1e8, 1) + "억" : (o.count >= 1e4 ? Math.round(o.count / 1e4).toLocaleString() + "만" : Math.round(o.count).toLocaleString()) }, { label: "본 조건", value: (s.saw.gu ? "G–U ✓ " : "G–U □ ") + (s.saw.nogu ? "끔 ✓ " : "끔 □ ") + (s.saw.l0 ? "고리 0 ✓" : "고리 0 □") }],
        note: "가짓수는 글자 수에 따라 폭발하지만, 「작은 구간의 답을 모아 큰 구간의 답을 만든다」(동적계획법)로 세제곱 시간에 가장 좋은 접힘을 찾는다. 실제 예측은 짝 수가 아니라 자유에너지를 줄인다.",
      };
    },
    done: function (s, v) { return v.m.ok; },
  });

  /* ── 가지 만들기: 엉뚱한 짝 뽑기 ── */
  var TOOLS = ["불변량(끊지 않으면 안 변하는 양)", "대칭과 군", "그래프와 경로", "오류정정부호", "최적화(가장 작은 값 찾기)", "분지 · 확산 과정", "스케일링 · 프랙탈", "게임 이론", "정보량(엔트로피)", "매듭 · 구멍 같은 위상", "소수 · 합동식", "쪽매맞춤 · 공 채우기", "극단값 통계", "무작위 행렬"];
  var THINGS = ["유전체 서열", "RNA 접힘", "단백질 접힘", "염색질의 3차 구조", "면역 수용체 레퍼토리", "종양 클론의 진화", "심전도 리듬", "장내 미생물 군집", "혈관 · 기관지의 가지", "신경 회로", "약물 내성", "감염의 전파망", "세포 분화의 길", "후성유전 표지"];
  var FRAMES = ["여기서 끝까지 변하지 않는 양은 무엇인가?", "가장 드문 사건은 얼마나 드문가, 그리고 그것이 결과를 좌우하는가?", "오류가 생겼을 때 스스로 알아채거나 고치는 구조가 있는가?", "크기를 10배로 키우면 무엇이 그대로이고 무엇이 달라지는가?",
    "가능한 경우의 수는 몇이고, 실제로 쓰이는 것은 그중 얼마인가?", "둘이 경쟁한다면 안정된 균형은 어디인가?", "이것을 가장 짧게 적으려면 몇 비트가 드는가?", "이미 누가 했는지 무엇으로 검색하면 나오는가?"];
  var BKEY = "medkos_ailab_branches";
  LAB("ideas", {
    mission: "짝을 다섯 번 이상 뽑아 보고, 마음에 걸리는 하나를 새로 담아 둔다.",
    controls: [{ id: "draw", label: "짝 뽑기", type: "button", act: function (s) { s.n++; s.cur = [Math.floor(Math.random() * TOOLS.length), Math.floor(Math.random() * THINGS.length), Math.floor(Math.random() * FRAMES.length)]; } }],
    init: function (s) { s.n = 0; s.cur = null; s.added = 0; try { s.kept = JSON.parse(localStorage.getItem(BKEY) || "[]") || []; } catch (e) { s.kept = []; } },
    click: function (s, k) {
      if (k === "keep" && s.cur) { var t = TOOLS[s.cur[0]] + " × " + THINGS[s.cur[1]] + " — " + FRAMES[s.cur[2]]; if (s.kept.indexOf(t) < 0) { s.kept.unshift(t); s.added++; } }
      else if (k.indexOf("del") === 0) s.kept.splice(+k.slice(3), 1);
      try { localStorage.setItem(BKEY, JSON.stringify(s.kept)); } catch (e) { /* 저장 못 해도 화면은 돈다 */ }
    },
    view: function (s) {
      var html = '<div class="lab-abs">';
      if (s.cur) html += '<div class="lab-doc"><b>' + U.esc(TOOLS[s.cur[0]]) + " × " + U.esc(THINGS[s.cur[1]]) + "</b><p>" + U.esc(FRAMES[s.cur[2]]) + '</p></div><div class="lab-sent" data-k="keep">이 짝을 가지로 담기</div>';
      else html += '<p class="lab-abs-h">「짝 뽑기」를 누르면 수학 도구 하나 · 의학의 대상 하나 · 물음 하나가 무작위로 붙는다. 대부분은 말이 안 된다 — 그래도 열에 하나는 걸린다.</p>';
      if (s.kept.length) html += '<p class="lab-abs-h">담아 둔 가지 ' + s.kept.length + "개(이 기기에 저장 — 「연구 지도 모아 보기」에도 나온다)</p>";
      s.kept.forEach(function (t, i) { html += '<div class="lab-q on" data-k="del' + i + '"><span class="lab-q-box">×</span><div><b>' + U.esc(t) + "</b><p>누르면 지운다</p></div></div>"; });
      return { m: { ok: s.n >= 5 && s.added >= 1 }, html: html + "</div>", stats: [{ label: "뽑은 횟수", value: s.n + "번" }, { label: "담은 가지", value: s.kept.length + "개" }],
        note: "뽑힌 짝은 근거가 아니라 물음의 씨앗이다. 담기 전에 「이미 누가 했는가」를 먼저 찾아본다." };
    },
    done: function (s, v) { return v.m.ok; },
  });
})();
