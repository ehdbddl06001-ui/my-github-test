/* ailab-labs.js — 「AI 기초 실험실」 실험 위젯 엔진 + 1 · 2단계 실험 (2026-12-09)

   실험 하나 = LAB("<열쇠>", { mission, controls[], init?, view(s, ctx), done?(s, v), click?(s, k) }).
   - 열쇠는 카드 frontmatter 의 `lab` 과 같다(export_ailab_basics_web.py 가 이 파일에서 열쇠를 읽어 대조한다).
   - view 는 상태 s 만 보고 { svg, html, stats[], note } 를 돌려준다 — 그림은 전부 SVG 글자열이고 색은 CSS 클래스(변수)로만 준다.
   - done 이 참이 되면 미션 달성. 화면(ailab-basics-app.js)이 그것을 받아 진도에 적는다.
   자료는 모두 화면 안에서 만든 가상의 값이다(실제 환자 자료 없음). 난수는 씨앗을 고정해 같은 조작이면 같은 그림이 나온다. */
(function () {
  "use strict";

  var REG = {};
  function LAB(key, def) { REG[key] = def; }

  /* ── 수 ───────────────────────────────────────────── */
  var U = {};
  U.clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  U.pct = function (x, d) { return (x * 100).toFixed(d == null ? 0 : d) + " %"; };
  U.fix = function (x, d) { return Number(x).toFixed(d == null ? 2 : d); };
  U.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  U.erf = function (x) {                      // Abramowitz–Stegun 7.1.26 (오차 1.5e-7)
    var sg = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    return sg * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
  };
  U.cdf = function (x, mu, sd) { return 0.5 * (1 + U.erf((x - (mu || 0)) / ((sd || 1) * Math.SQRT2))); };
  U.pdf = function (x, mu, sd) { sd = sd || 1; var z = (x - (mu || 0)) / sd; return Math.exp(-0.5 * z * z) / (sd * 2.5066282746); };
  U.sig = function (x) { return 1 / (1 + Math.exp(-x)); };
  U.rng = function (seed) {                   // mulberry32 — 씨앗이 같으면 같은 수열
    var a = seed >>> 0;
    var f = function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    f.n = function () { var u = 1 - f(), v = f(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * v); };
    return f;
  };
  U.solve = function (A, b) {                 // 가우스 소거(부분 피벗) — 작은 연립방정식
    var n = b.length, i, j, k, M = A.map(function (r, q) { return r.concat([b[q]]); });
    for (i = 0; i < n; i++) {
      var p = i;
      for (k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
      var tmp = M[i]; M[i] = M[p]; M[p] = tmp;
      var d = M[i][i] || 1e-12;
      for (j = i; j <= n; j++) M[i][j] /= d;
      for (k = 0; k < n; k++) if (k !== i) { var f = M[k][i]; if (f) for (j = i; j <= n; j++) M[k][j] -= f * M[i][j]; }
    }
    return M.map(function (r) { return r[n]; });
  };

  /* ── SVG 글자열 ──────────────────────────────────── */
  var S = {};
  function n1(v) { return Math.round(v * 10) / 10; }
  S.svg = function (w, h, inner, label) { return '<svg class="lab-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + U.esc(label || "실험 그림") + '">' + inner + "</svg>"; };
  S.line = function (x1, y1, x2, y2, cls) { return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" class="' + (cls || "s-mute") + '"/>'; };
  S.rect = function (x, y, w, h, cls, extra) { return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(Math.max(0, w)) + '" height="' + n1(Math.max(0, h)) + '" class="' + (cls || "") + '"' + (extra || "") + "/>"; };
  S.circle = function (x, y, r, cls, extra) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '" class="' + (cls || "") + '"' + (extra || "") + "/>"; };
  S.text = function (x, y, str, cls, anchor) { return '<text x="' + n1(x) + '" y="' + n1(y) + '" class="' + (cls || "t") + '"' + (anchor ? ' text-anchor="' + anchor + '"' : "") + ">" + U.esc(str) + "</text>"; };
  S.path = function (pts, cls, close) {
    var d = "";
    for (var i = 0; i < pts.length; i++) d += (i ? "L" : "M") + n1(pts[i][0]) + " " + n1(pts[i][1]);
    return '<path d="' + d + (close ? "Z" : "") + '" class="' + (cls || "s-ink") + '"/>';
  };
  S.scale = function (d0, d1, r0, r1) { return function (v) { return r0 + (v - d0) / (d1 - d0) * (r1 - r0); }; };
  /* 정규분포 둘(비환자 · 환자)과 임계값 — 여러 실험이 같이 쓴다. o: {x,y,w,h, mu0,mu1, t, w0,w1(높이 배율), lo,hi, labels} */
  S.dists = function (o) {
    var lo = o.lo == null ? -3.5 : o.lo, hi = o.hi == null ? 7.5 : o.hi;
    var X = S.scale(lo, hi, o.x, o.x + o.w), top = 0.42, Y = S.scale(0, top, o.y + o.h, o.y);
    var w0 = o.w0 == null ? 1 : o.w0, w1 = o.w1 == null ? 1 : o.w1, out = "", i, v;
    function area(mu, wt, from, to, cls) {
      var pts = [[X(from), Y(0)]];
      for (i = 0; i <= 60; i++) { v = from + (to - from) * i / 60; pts.push([X(v), Y(U.pdf(v, mu) * wt)]); }
      pts.push([X(to), Y(0)]);
      return S.path(pts, cls, true);
    }
    function curve(mu, wt, cls) {
      var pts = [];
      for (i = 0; i <= 120; i++) { v = lo + (hi - lo) * i / 120; pts.push([X(v), Y(U.pdf(v, mu) * wt)]); }
      return S.path(pts, cls);
    }
    var t = U.clamp(o.t, lo, hi);
    out += area(o.mu0, w0, lo, t, "f-mute o2") + area(o.mu0, w0, t, hi, "f-warn o5");
    out += area(o.mu1, w1, lo, t, "f-bad o5") + area(o.mu1, w1, t, hi, "f-ok o3");
    out += curve(o.mu0, w0, "s-mute w2") + curve(o.mu1, w1, "s-acc w2");
    out += S.line(o.x, Y(0), o.x + o.w, Y(0), "s-mute");
    out += S.line(X(t), o.y - 10, X(t), Y(0) + 4, "s-ink w2 dash");
    out += S.text(X(t), o.y - 14, o.tLabel || "임계값", "t b", "middle");
    if (o.labels !== false) {
      var l0 = o.l0 || "질환 없음", l1 = o.l1 || "질환 있음";
      var near = X(o.mu1) - X(o.mu0) < (l0.length + l1.length) * 6 + 10;      // 두 봉우리가 가까우면 이름표가 겹친다 — 바깥쪽으로 벌린다
      out += S.text(X(o.mu0) + (near ? 6 : 0), Y(U.pdf(0) * w0) - 6, l0, "t-m", near ? "end" : "middle");
      out += S.text(X(o.mu1) - (near ? 6 : 0), Y(U.pdf(0) * w1) - 6, l1, "t-a", near ? "start" : "middle");
    }
    return out;
  };

  /* ── 틀: 미션 · 그림 · 숫자 · 조절 장치 ───────────── */
  function statsHtml(list) {
    var chips = "", bars = "";
    (list || []).forEach(function (it) {
      if (!it) return;
      if (it.bar != null) {
        var w = U.clamp(it.bar, 0, 1) * 100;
        bars += '<div class="lab-bar"><span class="lab-bar-l">' + U.esc(it.label) + '</span><span class="lab-bar-t"><i class="' + (it.cls || "f-acc") + '" style="width:' + w.toFixed(1) + '%"></i>' +
          (it.mark != null ? '<em style="left:' + (U.clamp(it.mark, 0, 1) * 100).toFixed(1) + '%"></em>' : "") + '</span><span class="lab-bar-v">' + U.esc(it.value) + "</span></div>";
      } else {
        chips += '<div class="lab-stat' + (it.cls ? " " + it.cls : "") + '"><span>' + U.esc(it.label) + "</span><b>" + U.esc(it.value) + "</b></div>";
      }
    });
    return (chips ? '<div class="lab-chips">' + chips + "</div>" : "") + (bars ? '<div class="lab-bars">' + bars + "</div>" : "");
  }

  function mount(root, key, opts) {
    var def = REG[key];
    opts = opts || {};
    if (!def) { root.innerHTML = '<p class="muted">이 실험은 아직 준비되지 않았습니다.</p>'; return null; }
    var s = {}, done = !!opts.done, ctx = opts.ctx || {};
    (def.controls || []).forEach(function (c) { if (c.type !== "button") s[c.id] = c.value; });
    if (def.init) def.init(s, ctx);
    var ctl = "";
    (def.controls || []).forEach(function (c) {
      if (c.type === "range") {
        ctl += '<label class="lab-c"><span class="lab-c-l">' + U.esc(c.label) + '</span><input type="range" data-id="' + c.id + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.value + '"/><output data-out="' + c.id + '"></output></label>';
      } else if (c.type === "choice") {
        ctl += '<div class="lab-c"><span class="lab-c-l">' + U.esc(c.label) + '</span><span class="lab-seg" data-seg="' + c.id + '">' + c.options.map(function (o) {
          return '<button type="button" data-v="' + o[0] + '"' + (o[0] === c.value ? ' class="on"' : "") + ">" + U.esc(o[1]) + "</button>";
        }).join("") + "</span></div>";
      } else if (c.type === "toggle") {
        ctl += '<label class="lab-c lab-c-tg"><input type="checkbox" data-tg="' + c.id + '"' + (c.value ? " checked" : "") + "/> " + U.esc(c.label) + "</label>";
      } else if (c.type === "button") {
        ctl += '<button type="button" class="lab-act" data-act="' + c.id + '">' + U.esc(c.label) + "</button>";
      } else if (c.type === "text") {
        ctl += '<div class="lab-c lab-c-tx"><input type="search" data-tx="' + c.id + '" placeholder="' + U.esc(c.placeholder || "") + '" value="' + U.esc(c.value || "") + '"/>' +
          (c.chips || []).map(function (t) { return '<button type="button" class="lab-chip" data-chip="' + c.id + '">' + U.esc(t) + "</button>"; }).join("") + "</div>";
      }
    });
    var hasReset = (def.controls || []).some(function (c) { return c.type === "button" && c.id === "reset"; });
    if (!hasReset && (def.controls || []).length) ctl += '<button type="button" class="lab-act lab-reset" data-reset="1">↺ 초기화</button>';
    root.innerHTML = '<div class="lab" data-lab="' + key + '">' +
      '<div class="lab-mission' + (done ? " ok" : "") + '"><b>미션</b><span class="lab-mission-t">' + U.esc(def.mission || "") + '</span><span class="lab-mission-s">' + (done ? "달성" : "") + "</span></div>" +
      '<div class="lab-fig"></div><div class="lab-stats"></div><div class="lab-ctl">' + ctl + '</div><p class="lab-note muted"></p></div>';
    var box = root.firstChild, fig = box.querySelector(".lab-fig"), stats = box.querySelector(".lab-stats"), note = box.querySelector(".lab-note");

    function render() {
      var v = def.view(s, ctx) || {};
      fig.innerHTML = (v.svg || "") + (v.html || "");
      stats.innerHTML = statsHtml(v.stats);
      note.textContent = v.note || "";
      (def.controls || []).forEach(function (c) {
        if (c.type !== "range") return;
        var out = box.querySelector('[data-out="' + c.id + '"]');
        if (out) out.textContent = c.fmt ? c.fmt(s[c.id], s) : s[c.id];
      });
      if (!done && def.done && def.done(s, v)) {
        done = true;
        box.querySelector(".lab-mission").classList.add("ok");
        box.querySelector(".lab-mission-s").textContent = "달성";
        if (opts.onDone) opts.onDone(key);
      }
    }
    function ctlOf(id) { return (def.controls || []).filter(function (c) { return c.id === id; })[0]; }

    box.addEventListener("input", function (e) {
      var t = e.target;
      if (t.dataset.id) { s[t.dataset.id] = parseFloat(t.value); var c = ctlOf(t.dataset.id); if (c && c.on) c.on(s); render(); }
      else if (t.dataset.tx) { s[t.dataset.tx] = t.value; render(); }
    });
    box.addEventListener("change", function (e) {
      var t = e.target;
      if (t.dataset.tg) { s[t.dataset.tg] = t.checked; render(); }
    });
    box.addEventListener("click", function (e) {
      var t = e.target.closest("[data-act],[data-v],[data-chip],[data-k],[data-reset]");
      if (!t || !box.contains(t)) return;
      if (t.dataset.reset) {
        (def.controls || []).forEach(function (c) {
          if (c.type === "button") return;
          s[c.id] = c.value;
          if (c.type === "range") { var r = box.querySelector('[data-id="' + c.id + '"]'); if (r) r.value = c.value; }
          else if (c.type === "toggle") { var tg = box.querySelector('[data-tg="' + c.id + '"]'); if (tg) tg.checked = !!c.value; }
          else if (c.type === "text") { var tx = box.querySelector('[data-tx="' + c.id + '"]'); if (tx) tx.value = c.value || ""; }
          else if (c.type === "choice") {
            var seg = box.querySelector('[data-seg="' + c.id + '"]');
            if (seg) Array.prototype.forEach.call(seg.children, function (b) { b.classList.toggle("on", b.dataset.v === String(c.value)); });
          }
        });
        if (def.init) def.init(s, ctx);
        render();
      } else if (t.dataset.act) { var c = ctlOf(t.dataset.act); if (c && c.act) c.act(s, ctx); render(); }
      else if (t.dataset.v != null && t.parentNode.dataset.seg) {
        var id = t.parentNode.dataset.seg; s[id] = t.dataset.v;
        Array.prototype.forEach.call(t.parentNode.children, function (b) { b.classList.toggle("on", b === t); });
        render();
      } else if (t.dataset.chip) {
        var inp = box.querySelector('[data-tx="' + t.dataset.chip + '"]');
        inp.value = t.textContent; s[t.dataset.chip] = t.textContent; render();
      } else if (t.dataset.k != null && def.click) { def.click(s, t.dataset.k, ctx); render(); }
    });
    render();
    return { state: s, render: render };
  }

  window.AILAB_LABS = { LAB: LAB, reg: REG, mount: mount, util: U, svg: S };

  var pct = U.pct, fix = U.fix;
  function pfmt(d) { return function (v) { return pct(v, d || 0); }; }

  /* ════════ 1단계 — 진단검사의 눈 ════════ */

  function tbl2(tp, fn, fp, tn, cap) {
    return '<table class="lab-22"><caption>' + U.esc(cap) + "</caption><tr><th></th><th>질환 있음</th><th>질환 없음</th></tr>" +
      '<tr><th>검사 양성</th><td class="c-ok">진양성 ' + tp + '</td><td class="c-warn">위양성 ' + fp + "</td></tr>" +
      '<tr><th>검사 음성</th><td class="c-bad">위음성 ' + fn + '</td><td class="c-mute">진음성 ' + tn + "</td></tr></table>";
  }

  LAB("threshold", {
    mission: "민감도를 95 % 이상으로 올리고, 그때 특이도가 얼마 남는지 본다.",
    controls: [
      { id: "t", label: "임계값", type: "range", min: -2, max: 5, step: 0.05, value: 1.4, fmt: function (v) { return fix(v, 2); } },
      { id: "d", label: "분리도", type: "range", min: 0.5, max: 4, step: 0.1, value: 2, fmt: function (v) { return fix(v, 1); } },
    ],
    view: function (s) {
      var sens = 1 - U.cdf(s.t, s.d), spec = U.cdf(s.t, 0);
      var tp = Math.round(200 * sens), fp = Math.round(800 * (1 - spec));
      return {
        m: { sens: sens, spec: spec },
        svg: S.svg(560, 206, S.dists({ x: 14, y: 34, w: 532, h: 150, mu0: 0, mu1: s.d, t: s.t }), "두 점수 분포와 임계값"),
        html: tbl2(tp, 200 - tp, fp, 800 - fp, "1,000명(환자 200명)에게 썼을 때"),
        stats: [{ label: "민감도", value: pct(sens, 1), bar: sens, cls: "f-ok" }, { label: "특이도", value: pct(spec, 1), bar: spec, cls: "f-acc" }],
        note: "선의 오른쪽이 「양성」이다. 색칠된 넓이가 2×2 표의 네 칸과 같다.",
      };
    },
    done: function (s, v) { return v.m.sens >= 0.95; },
  });

  LAB("prevalence", {
    mission: "민감도 · 특이도를 90 % 근처에 둔 채, 양성예측도가 10 % 아래로 떨어지는 유병률을 찾는다.",
    controls: [
      { id: "p", label: "유병률", type: "range", min: 0.1, max: 50, step: 0.1, value: 20, fmt: function (v) { return fix(v, 1) + " %"; } },
      { id: "sens", label: "민감도", type: "range", min: 0.5, max: 0.99, step: 0.01, value: 0.9, fmt: pfmt() },
      { id: "spec", label: "특이도", type: "range", min: 0.5, max: 0.99, step: 0.01, value: 0.9, fmt: pfmt() },
    ],
    view: function (s) {
      var D = Math.round(10 * s.p), tp = Math.round(D * s.sens), fn = D - tp, fp = Math.round((1000 - D) * (1 - s.spec)), tn = 1000 - D - fp;
      var order = [[tp, "f-ok"], [fn, "f-bad"], [fp, "f-warn"], [tn, "f-mute o3"]], g = "", i = 0, k, c;
      for (k = 0; k < order.length; k++) for (c = 0; c < order[k][0]; c++, i++) g += S.rect(8 + Math.floor(i / 20) * 10.9, 8 + (i % 20) * 9.4, 9.3, 7.9, order[k][1], ' rx="1.6"');
      var ppv = tp + fp ? tp / (tp + fp) : 0, npv = tn + fn ? tn / (tn + fn) : 0;
      return {
        m: { ppv: ppv },
        svg: S.svg(560, 204, g, "1,000명을 네 칸으로 나눈 점 격자"),
        stats: [
          { label: "진양성", value: tp + "명", cls: "c-ok" }, { label: "위음성", value: fn + "명", cls: "c-bad" },
          { label: "위양성", value: fp + "명", cls: "c-warn" }, { label: "진음성", value: tn + "명", cls: "c-mute" },
          { label: "양성예측도", value: pct(ppv, 1), bar: ppv, cls: "f-ok" }, { label: "음성예측도", value: pct(npv, 1), bar: npv, cls: "f-acc" },
        ],
        note: "양성 " + (tp + fp) + "명 가운데 진짜 환자는 " + tp + "명이다.",
      };
    },
    done: function (s, v) { return v.m.ppv < 0.10 && s.sens >= 0.85 && s.spec >= 0.85; },
  });

  LAB("roc", {
    mission: "AUC 0.90 이상인 모델을 만들고, Youden 지수가 가장 커지는 자리에 임계값을 놓는다.",
    controls: [
      { id: "d", label: "분리도", type: "range", min: 0, max: 4, step: 0.05, value: 1.2, fmt: function (v) { return fix(v, 2); } },
      { id: "t", label: "임계값", type: "range", min: -2, max: 5, step: 0.02, value: 1.5, fmt: function (v) { return fix(v, 2); } },
    ],
    view: function (s) {
      var sens = 1 - U.cdf(s.t, s.d), fpr = 1 - U.cdf(s.t, 0), auc = U.cdf(s.d / Math.SQRT2), j = sens - fpr;
      var X = S.scale(0, 1, 360, 540), Y = S.scale(0, 1, 196, 16), pts = [], i, th;
      for (i = 0; i <= 80; i++) { th = -4 + (s.d + 8) * i / 80; pts.push([X(1 - U.cdf(th, 0)), Y(1 - U.cdf(th, s.d))]); }
      var g = S.dists({ x: 8, y: 36, w: 320, h: 150, mu0: 0, mu1: s.d, t: s.t, lo: -3.5, hi: 7.5 });
      g += S.rect(360, 16, 180, 180, "f-none s-mute") + S.line(X(0), Y(0), X(1), Y(1), "s-mute dash") + S.path(pts, "s-acc w2");
      g += S.line(X(fpr), Y(fpr), X(fpr), Y(sens), "s-ok w2") + S.circle(X(fpr), Y(sens), 5, "f-ink");
      g += S.text(450, 212, "1 − 특이도", "t-m", "middle") + S.text(352, 20, "민감도", "t-m", "end");
      return {
        m: { auc: auc, opt: Math.abs(s.t - s.d / 2) },
        svg: S.svg(560, 218, g, "점수 분포와 ROC 곡선"),
        stats: [{ label: "AUC", value: fix(auc, 3) }, { label: "민감도", value: pct(sens, 1) }, { label: "특이도", value: pct(1 - fpr, 1) },
          { label: "Youden 지수", value: fix(j, 3), bar: Math.max(0, j), cls: "f-ok" }],
        note: "초록 세로선의 길이가 Youden 지수다. 임계값을 옮기면 점만 움직이고 곡선은 그대로다.",
      };
    },
    done: function (s, v) { return v.m.auc >= 0.9 && v.m.opt <= 0.08; },
  });

  LAB("imbalance", {
    mission: "정확도는 95 % 이상인데 재현율은 20 % 아래인 설정을 만든다.",
    controls: [
      { id: "p", label: "유병률", type: "range", min: 0.5, max: 50, step: 0.5, value: 30, fmt: function (v) { return fix(v, 1) + " %"; } },
      { id: "t", label: "임계값", type: "range", min: -1, max: 5, step: 0.05, value: 1, fmt: function (v) { return fix(v, 2); } },
    ],
    view: function (s) {
      var p = s.p / 100, sens = 1 - U.cdf(s.t, 2), spec = U.cdf(s.t, 0);
      var acc = p * sens + (1 - p) * spec, pos = p * sens + (1 - p) * (1 - spec), prec = pos > 1e-9 ? p * sens / pos : 0;
      var f1 = prec + sens > 0 ? 2 * prec * sens / (prec + sens) : 0;
      return {
        m: { acc: acc, sens: sens },
        svg: S.svg(560, 196, S.dists({ x: 14, y: 34, w: 532, h: 140, mu0: 0, mu1: 2, t: s.t, w0: 1 - p, w1: Math.max(p, 0.012), l0: "질환 없음(많다)", l1: "질환 있음" }), "유병률만큼 높이를 준 두 분포"),
        stats: [
          { label: "정확도", value: pct(acc, 1), bar: acc, cls: "f-acc", mark: 1 - p },
          { label: "균형 정확도", value: pct((sens + spec) / 2, 1), bar: (sens + spec) / 2, cls: "f-acc" },
          { label: "재현율(민감도)", value: pct(sens, 1), bar: sens, cls: "f-ok" },
          { label: "정밀도(양성예측도)", value: pct(prec, 1), bar: prec, cls: "f-ok" },
          { label: "F1", value: fix(f1, 3), bar: f1, cls: "f-warn" },
        ],
        note: "정확도 막대의 세로 눈금은 「전부 음성」이라고만 답해도 얻는 정확도(" + pct(1 - p, 1) + ")다.",
      };
    },
    done: function (s, v) { return v.m.acc >= 0.95 && v.m.sens < 0.2; },
  });

  LAB("lr", {
    mission: "검사 전 확률 30 % 인 환자에서 양성이면 80 % 이상, 음성이면 5 % 이하가 되는 검사를 만든다.",
    controls: [
      { id: "pre", label: "검사 전 확률", type: "range", min: 0.01, max: 0.99, step: 0.01, value: 0.3, fmt: pfmt() },
      { id: "sens", label: "민감도", type: "range", min: 0.5, max: 0.99, step: 0.01, value: 0.8, fmt: pfmt() },
      { id: "spec", label: "특이도", type: "range", min: 0.5, max: 0.99, step: 0.01, value: 0.8, fmt: pfmt() },
    ],
    view: function (s) {
      var lp = s.sens / (1 - s.spec), ln = (1 - s.sens) / s.spec, o = s.pre / (1 - s.pre);
      var pp = o * lp / (1 + o * lp), pn = o * ln / (1 + o * ln), X = S.scale(0, 1, 30, 530), g = "", i;
      g += S.line(30, 70, 530, 70, "s-ink w2");
      for (i = 0; i <= 10; i++) g += S.line(X(i / 10), 64, X(i / 10), 76, "s-mute") + S.text(X(i / 10), 92, i * 10 + "", "t-m", "middle");
      g += S.path([[X(s.pre), 62], [X(s.pre), 40], [X(pp), 40], [X(pp), 60]], "s-bad w2") + S.path([[X(s.pre), 78], [X(s.pre), 112], [X(pn), 112], [X(pn), 80]], "s-ok w2");
      g += S.circle(X(s.pre), 70, 6, "f-ink") + S.circle(X(pp), 70, 6, "f-bad") + S.circle(X(pn), 70, 6, "f-ok");
      g += S.text((X(s.pre) + X(pp)) / 2, 34, "양성이면 × " + fix(lp, 1), "t", "middle") + S.text((X(s.pre) + X(pn)) / 2, 128, "음성이면 × " + fix(ln, 2), "t", "middle");
      g += S.text(280, 150, "질환일 확률(%) — 검은 점: 검사 전, 빨간 점: 양성 뒤, 초록 점: 음성 뒤", "t-m", "middle");
      return {
        m: { pp: pp, pn: pn },
        svg: S.svg(560, 160, g, "검사 전 확률에서 검사 후 확률로"),
        stats: [{ label: "양성 우도비", value: fix(lp, 2) }, { label: "음성 우도비", value: fix(ln, 3) },
          { label: "양성일 때 검사 후 확률", value: pct(pp, 1), bar: pp, cls: "f-bad" }, { label: "음성일 때 검사 후 확률", value: pct(pn, 1), bar: pn, cls: "f-ok" }],
        note: "곱하는 것은 확률이 아니라 오즈다: 검사 전 오즈 " + fix(o, 2) + " × 우도비 = 검사 후 오즈.",
      };
    },
    done: function (s, v) { return Math.abs(s.pre - 0.3) < 0.011 && v.m.pp >= 0.8 && v.m.pn <= 0.05; },
  });

  /* ════════ 2단계 — 모델이 배우는 법 ════════ */

  LAB("gd", {
    mission: "열 걸음 안에 바닥(손실 0.01 이하)에 닿는 학습률을 찾는다. 그다음 1 을 넘겨 발산도 시켜 본다.",
    controls: [
      { id: "lr", label: "학습률", type: "range", min: 0.01, max: 1.1, step: 0.01, value: 0.05, fmt: function (v) { return fix(v, 2); } },
      { id: "step", label: "한 걸음", type: "button", act: function (s) { gdStep(s, 1); } },
      { id: "step10", label: "10걸음", type: "button", act: function (s) { gdStep(s, 10); } },
      { id: "reset", label: "처음으로", type: "button", act: function (s) { s.w = -1.5; s.path = [-1.5]; } },
    ],
    init: function (s) { s.w = -1.5; s.path = [-1.5]; s.hit = false; },
    view: function (s) {
      var X = S.scale(-3, 9, 20, 540), Y = S.scale(0, 30, 190, 14), pts = [], i, w, g = "";
      for (i = 0; i <= 100; i++) { w = -3 + 12 * i / 100; pts.push([X(w), Y(Math.min(36, (w - 3) * (w - 3)))]); }
      g += S.line(20, 190, 540, 190, "s-mute") + S.path(pts, "s-mute w2");
      var tr = s.path.slice(-40).map(function (q) { var c = U.clamp(q, -3, 9); return [X(c), Y(Math.min(30, (c - 3) * (c - 3)))]; });
      if (tr.length > 1) g += S.path(tr, "s-acc");
      tr.forEach(function (q, k) { g += S.circle(q[0], q[1], k === tr.length - 1 ? 7 : 3, k === tr.length - 1 ? "f-acc" : "f-acc o5"); });
      g += S.text(X(3), 206, "바닥(w = 3)", "t-m", "middle") + S.text(24, 24, "손실", "t-m");
      var loss = (s.w - 3) * (s.w - 3), steps = s.path.length - 1, far = Math.abs(s.w) > 50;
      if (steps > 0 && steps <= 10 && loss <= 0.01) s.hit = true;
      return {
        svg: S.svg(560, 214, g, "손실 곡선 위를 내려가는 공"),
        stats: [{ label: "걸음 수", value: steps + "" }, { label: "가중치 w", value: far ? "발산" : fix(s.w, 3) }, { label: "손실", value: far ? "매우 큼" : fix(loss, 4), cls: loss <= 0.01 ? "c-ok" : "" }],
        note: far ? "학습률이 너무 커서 한 걸음마다 바닥을 더 멀리 지나친다. 「처음으로」를 누르고 학습률을 낮춘다."
          : "한 걸음 = 기울기의 반대쪽으로 (학습률 × 기울기)만큼. 이 그릇에서는 0.5 가 한 번에 바닥에 닿는 값이다.",
      };
    },
    done: function (s) { return s.hit; },
  });
  function gdStep(s, n) { for (var i = 0; i < n; i++) { s.w = s.w - s.lr * 2 * (s.w - 3); if (Math.abs(s.w) > 1e6) s.w = s.w > 0 ? 1e6 : -1e6; s.path.push(s.w); } }

  var LOGI = (function () {                 // 가상의 자료: x 0~10, 칸마다 30명
    var r = U.rng(7), bins = [], x, k, y;
    for (x = 0; x <= 10; x++) { y = 0; for (k = 0; k < 30; k++) if (r() < U.sig(-4.2 + 0.85 * x)) y++; bins.push([x, y, 30]); }
    function loss(b0, b1) { var L = 0, N = 0; bins.forEach(function (b) { var p = U.clamp(U.sig(b0 + b1 * b[0]), 1e-9, 1 - 1e-9); L -= b[1] * Math.log(p) + (b[2] - b[1]) * Math.log(1 - p); N += b[2]; }); return L / N; }
    var best = 9, a, c;
    for (a = -8; a <= 0; a += 0.05) for (c = 0; c <= 2; c += 0.01) best = Math.min(best, loss(a, c));
    return { bins: bins, loss: loss, best: best };
  })();

  LAB("logistic", {
    mission: "두 슬라이더로 S자 곡선을 점들에 맞춘다 — 로그 손실이 가장 작아지는 자리를 찾는다.",
    controls: [
      { id: "b0", label: "절편 β0", type: "range", min: -8, max: 0, step: 0.05, value: -1, fmt: function (v) { return fix(v, 2); } },
      { id: "b1", label: "기울기 β1", type: "range", min: 0, max: 2, step: 0.01, value: 0.2, fmt: function (v) { return fix(v, 2); } },
    ],
    view: function (s) {
      var X = S.scale(0, 10, 40, 540), Y = S.scale(0, 1, 180, 16), pts = [], i, g = "";
      g += S.line(40, 180, 540, 180, "s-mute") + S.line(40, 16, 40, 180, "s-mute") + S.line(40, Y(0.5), 540, Y(0.5), "s-mute dash");
      for (i = 0; i <= 100; i++) pts.push([X(i / 10), Y(U.sig(s.b0 + s.b1 * i / 10))]);
      g += S.path(pts, "s-acc w2");
      LOGI.bins.forEach(function (b) { g += S.circle(X(b[0]), Y(b[1] / b[2]), 5, "f-ink"); });
      g += S.text(290, 200, "위험 요인 값 x (가상의 자료, 칸마다 30명)", "t-m", "middle") + S.text(34, 20, "1", "t-m", "end") + S.text(34, 184, "0", "t-m", "end") + S.text(46, 14, "질환 확률", "t-m");
      var loss = LOGI.loss(s.b0, s.b1);
      return {
        m: { gap: loss - LOGI.best },
        svg: S.svg(560, 208, g, "관측 비율 점과 로지스틱 곡선"),
        stats: [{ label: "로그 손실", value: fix(loss, 4), cls: loss - LOGI.best <= 0.004 ? "c-ok" : "" }, { label: "가장 잘 맞을 때", value: fix(LOGI.best, 4) },
          { label: "오즈비 e^β1", value: fix(Math.exp(s.b1), 2) }],
        note: "x 가 1 늘 때마다 질환의 오즈가 " + fix(Math.exp(s.b1), 2) + "배가 된다. 점은 칸마다의 실제 비율이다.",
      };
    },
    done: function (s, v) { return v.m.gap <= 0.004; },
  });

  /* 다항식 맞추기 — 과적합 · 정규화 두 실험이 같은 가상의 자료를 쓴다 */
  var POLY = (function () {
    var r = U.rng(21), tr = [], va = [], i, x;
    function f(x) { return 0.75 * Math.sin(2 * Math.PI * x) + 0.1; }
    for (i = 0; i < 12; i++) { x = (i + 0.5) / 12 + (r() - 0.5) * 0.05; tr.push([x, f(x) + r.n() * 0.22]); }
    for (i = 0; i < 12; i++) { x = (i + 0.15 + 0.7 * r()) / 12; va.push([x, f(x) + r.n() * 0.22]); }
    function basis(x, deg) { var t = 2 * x - 1, b = [1, t], k; for (k = 2; k <= deg; k++) b.push(2 * t * b[k - 1] - b[k - 2]); return b.slice(0, deg + 1); }   // 체비셰프
    function fit(deg, lam) {
      var n = deg + 1, A = [], b = [], p, q;
      for (p = 0; p < n; p++) { A.push(new Array(n).fill(0)); b.push(0); }
      tr.forEach(function (d) { var B = basis(d[0], deg); for (p = 0; p < n; p++) { b[p] += B[p] * d[1]; for (q = 0; q < n; q++) A[p][q] += B[p] * B[q]; } });
      for (p = 1; p < n; p++) A[p][p] += lam;
      A[0][0] += 1e-10;
      return U.solve(A, b);
    }
    function pred(c, x) { var B = basis(x, c.length - 1), y = 0, k; for (k = 0; k < c.length; k++) y += c[k] * B[k]; return y; }
    function mse(c, set) { var e = 0; set.forEach(function (d) { var v = pred(c, d[0]) - d[1]; e += v * v; }); return e / set.length; }
    return { tr: tr, va: va, fit: fit, pred: pred, mse: mse };
  })();
  function polyPlot(c) {
    var X = S.scale(0, 1, 30, 350), Y = S.scale(-1.6, 1.6, 196, 14), pts = [], i, g = S.rect(30, 14, 320, 182, "f-none s-mute");
    for (i = 0; i <= 160; i++) pts.push([X(i / 160), Y(U.clamp(POLY.pred(c, i / 160), -1.6, 1.6))]);
    g += S.path(pts, "s-acc w2");
    POLY.va.forEach(function (d) { g += S.circle(X(d[0]), Y(d[1]), 4.5, "f-none s-warn w2"); });
    POLY.tr.forEach(function (d) { g += S.circle(X(d[0]), Y(d[1]), 4.5, "f-ink"); });
    g += S.text(36, 28, "● 훈련  ○ 검증", "t-m");
    return g;
  }

  var OVER = (function () { var tr = [], va = [], d, c, best = 1; for (d = 1; d <= 11; d++) { c = POLY.fit(d, 1e-9); tr.push(POLY.mse(c, POLY.tr)); va.push(POLY.mse(c, POLY.va)); if (va[d - 1] < va[best - 1]) best = d; } return { tr: tr, va: va, best: best }; })();
  LAB("overfit", {
    mission: "검증 오차가 바닥에 닿는 차수를 찾는다. 훈련 오차가 가장 작은 차수와 같은가?",
    controls: [{ id: "deg", label: "다항식 차수", type: "range", min: 1, max: 11, step: 1, value: 1, fmt: function (v) { return v + "차"; } }],
    view: function (s) {
      var c = POLY.fit(s.deg, 1e-9), g = polyPlot(c), X = S.scale(1, 11, 392, 540), top = 0.35, Y = S.scale(0, top, 180, 30), a = [], b = [], d;
      for (d = 1; d <= 11; d++) { a.push([X(d), Y(Math.min(top, OVER.tr[d - 1]))]); b.push([X(d), Y(Math.min(top, OVER.va[d - 1]))]); }
      g += S.line(392, 180, 540, 180, "s-mute") + S.path(a, "s-ink w2") + S.path(b, "s-warn w2") + S.line(X(s.deg), 26, X(s.deg), 184, "s-acc dash");
      g += S.text(466, 200, "차수 →", "t-m", "middle") + S.text(392, 22, "오차: 검은 선 훈련, 노란 선 검증", "t-m");
      var tr = OVER.tr[s.deg - 1], va = OVER.va[s.deg - 1];
      return {
        svg: S.svg(560, 208, g, "차수에 따른 곡선과 오차"),
        stats: [{ label: "훈련 오차", value: fix(tr, 4), bar: Math.min(1, tr / top), cls: "f-ink" }, { label: "검증 오차", value: fix(va, 4), bar: Math.min(1, va / top), cls: "f-warn" }],
        note: s.deg >= 10 ? "곡선이 훈련 점을 모두 지나간다. 외운 것이다 — 처음 보는 검증 점에서는 크게 빗나간다." : (s.deg <= 2 ? "곡선이 너무 뻣뻣해서 훈련 점조차 따라가지 못한다(과소적합)." : "훈련 오차는 차수를 올릴수록 줄기만 한다. 검증 오차가 꺾이는 곳을 본다."),
      };
    },
    done: function (s) { return OVER.va[s.deg - 1] <= OVER.va[OVER.best - 1] * 1.12; },
  });

  var REGU = (function () { var best = 9, e, v; for (e = -8; e <= 1.001; e += 0.25) { v = POLY.mse(POLY.fit(9, Math.pow(10, e)), POLY.va); if (v < best) best = v; } return { best: best }; })();
  LAB("regularize", {
    mission: "9차 다항식은 그대로 두고, 검증 오차가 가장 작아지는 벌점 세기를 찾는다.",
    controls: [{ id: "e", label: "벌점 세기 λ", type: "range", min: -8, max: 1, step: 0.25, value: -8, fmt: function (v) { return v <= -8 ? "거의 0" : "10^" + fix(v, 2); } }],
    view: function (s) {
      var c = POLY.fit(9, Math.pow(10, s.e)), g = polyPlot(c), tr = POLY.mse(c, POLY.tr), va = POLY.mse(c, POLY.va), k, mx = 0;
      for (k = 1; k < c.length; k++) mx = Math.max(mx, Math.abs(c[k]));
      var sc = Math.max(1.2, mx);
      for (k = 1; k < c.length; k++) g += S.rect(384 + (k - 1) * 17, 180 - Math.abs(c[k]) / sc * 140, 12, Math.abs(c[k]) / sc * 140, "f-acc o5");
      g += S.line(380, 180, 540, 180, "s-mute") + S.text(460, 200, "계수 크기(1~9차)", "t-m", "middle");
      return {
        m: { va: va },
        svg: S.svg(560, 208, g, "벌점에 따라 펴지는 곡선과 계수 크기"),
        stats: [{ label: "훈련 오차", value: fix(tr, 4), bar: Math.min(1, tr / 0.35), cls: "f-ink" }, { label: "검증 오차", value: fix(va, 4), bar: Math.min(1, va / 0.35), cls: "f-warn" }],
        note: s.e >= 0.5 ? "벌점이 너무 세면 계수가 모두 눌려 곡선이 직선에 가까워진다(과소적합)." : "벌점을 키우면 큰 계수부터 줄어 곡선이 펴진다. 훈련 오차는 조금 오르고 검증 오차는 내려간다.",
      };
    },
    done: function (s, v) { return v.m.va <= REGU.best * 1.03; },
  });

  var ECG = (function () {                  // 가상의 심전도 모양 신호(QRS 세 개)
    var r = U.rng(5), n = 240, x = [], i, q = [40, 120, 200];
    for (i = 0; i < n; i++) {
      var v = 0.16 * Math.sin(i / 38) + r.n() * 0.035;
      q.forEach(function (c) {
        v += 1.0 * Math.exp(-0.5 * Math.pow((i - c) / 1.8, 2)) - 0.18 * Math.exp(-0.5 * Math.pow((i - c + 5) / 1.6, 2)) - 0.22 * Math.exp(-0.5 * Math.pow((i - c - 5) / 1.6, 2));
        v += 0.28 * Math.exp(-0.5 * Math.pow((i - c - 32) / 9, 2)) + 0.1 * Math.exp(-0.5 * Math.pow((i - c + 22) / 5, 2));
      });
      x.push(v);
    }
    return { x: x, q: q };
  })();
  function kernelOf(kind, w) {
    var k = [], i, h = (w - 1) / 2, sum = 0;
    for (i = 0; i < w; i++) {
      if (kind === "smooth") k.push(1 / w);
      else if (kind === "edge") k.push(i < h ? -1 / h : (i > h ? 1 / h : 0));
      else k.push(Math.exp(-0.5 * Math.pow((i - h) / Math.max(0.8, w / 7), 2)));
    }
    if (kind === "peak") { k.forEach(function (v) { sum += v; }); k = k.map(function (v) { return v - sum / w; }); var m = Math.max.apply(null, k); k = k.map(function (v) { return v / m; }); }
    return k;
  }
  LAB("conv", {
    mission: "QRS 세 곳에서만 출력이 솟게 하는 커널과 폭을 찾는다(T 파와 기선 흔들림에는 반응하지 않게).",
    controls: [
      { id: "kind", label: "커널", type: "choice", options: [["smooth", "평활"], ["edge", "기울기"], ["peak", "뾰족한 봉우리"]], value: "smooth" },
      { id: "w", label: "커널 폭", type: "range", min: 3, max: 41, step: 2, value: 21, fmt: function (v) { return v + "칸"; } },
    ],
    view: function (s) {
      var k = kernelOf(s.kind, s.w), h = (s.w - 1) / 2, n = ECG.x.length, y = [], i, j, mx = 1e-9;
      for (i = 0; i < n; i++) { var a = 0; for (j = 0; j < s.w; j++) { var q = i + j - h; if (q >= 0 && q < n) a += ECG.x[q] * k[j]; } a = Math.max(0, a); y.push(a); if (a > mx) mx = a; }
      var peaks = [];
      for (i = 2; i < n - 2; i++) if (y[i] > 0.02 * mx && y[i] >= y[i - 1] && y[i] > y[i + 1]) {
        var last = peaks[peaks.length - 1];
        if (last && i - last[0] < 14) { if (y[i] > last[1]) peaks[peaks.length - 1] = [i, y[i]]; } else peaks.push([i, y[i]]);
      }
      peaks.sort(function (a, b) { return b[1] - a[1]; });
      var top3 = peaks.slice(0, 3).map(function (p) { return p[0]; }).sort(function (a, b) { return a - b; });
      var hitQ = top3.length === 3 && top3.every(function (p, m) { return Math.abs(p - ECG.q[m]) <= 4; });
      var ratio = peaks.length > 3 ? peaks[2][1] / peaks[3][1] : (peaks.length === 3 ? 99 : 0);
      var X = S.scale(0, n - 1, 12, 548), Y1 = S.scale(-0.4, 1.15, 78, 10), Y2 = S.scale(0, mx, 206, 136), g = "", p1 = [], p2 = [];
      for (i = 0; i < n; i++) { p1.push([X(i), Y1(ECG.x[i])]); p2.push([X(i), Y2(y[i])]); }
      g += S.text(12, 10, "입력: 가상의 심전도 모양 신호", "t-m") + S.path(p1, "s-ink");
      var KX = S.scale(0, s.w - 1, 250, 250 + Math.min(120, s.w * 6)), KY = S.scale(-1, 1, 124, 92), pk = k.map(function (v, m) { return [KX(m), KY(v / Math.max.apply(null, k.map(Math.abs)))]; });
      g += S.text(12, 110, "커널(찾으려는 무늬) →", "t-m") + S.line(KX(0), KY(0), KX(s.w - 1), KY(0), "s-mute dash") + S.path(pk, "s-acc w2");
      g += S.text(12, 134, "출력: 합성곱 → ReLU, 세모 = 최대 풀링이 남기는 곳", "t-m") + S.line(12, 206, 548, 206, "s-mute") + S.path(p2, "s-acc w2");
      peaks.slice(0, 3).forEach(function (p) { g += S.path([[X(p[0]) - 5, 214], [X(p[0]) + 5, 214], [X(p[0]), 207]], "f-ok", true); });
      return {
        m: { ok: s.kind === "peak" && hitQ && ratio >= 2 },
        svg: S.svg(560, 220, g, "신호, 커널, 합성곱 출력"),
        stats: [{ label: "가장 큰 세 봉우리가 QRS 자리인가", value: hitQ ? "그렇다" : "아니다", cls: hitQ ? "c-ok" : "c-bad" },
          { label: "셋째 대 넷째 봉우리", value: ratio >= 99 ? "넷째 없음" : fix(ratio, 1) + "배" }],
        note: s.kind === "smooth" ? "평활 커널은 평균을 낸다. 잡음은 줄지만 QRS 도 뭉개지고 기선 흔들림은 그대로 남는다."
          : (s.kind === "edge" ? "기울기 커널은 값이 빠르게 오르는 곳에 반응한다. QRS 의 오르막마다 솟는다." : "봉우리 커널은 합이 0 이라 평평한 곳과 느린 흔들림에는 0 을 낸다. 폭이 QRS 와 비슷할 때 가장 또렷하다."),
      };
    },
    done: function (s, v) { return v.m.ok; },
  });
})();
