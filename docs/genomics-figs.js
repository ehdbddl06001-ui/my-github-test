/* genomics-figs.js — 「유전체학」 창의 그림 엔진 (2026-12-09)

   글 안에 `::fig <열쇠>` 한 줄을 쓰면 그 자리에 그림이 들어간다(genomics-app.js 가 바꾼다). 그림은 사진이 아니라 여기서 그린 도해다 —
   내려받은 그림 파일을 쓰지 않으므로 출처 · 저작권 문제가 없고, 어두운 화면에서도 색이 맞는다.
   그림 하나 = FIG("<열쇠>", { title, caption, w, h, draw(S) → svg 안쪽 문자열 }). 파일은 genomics-figs-<묶음>.js 로 나눠 둔다.
   색은 클래스로만 준다(색 값을 직접 적지 않는다 — test_genomics.py 가 막는다):
     선   s-ink · s-mute · s-acc · s-ok · s-bad · s-warn · s-tag      굵기 w2 · w3     점선 dash
     칠   f-ink · f-mute · f-acc · f-ok · f-bad · f-warn · f-tag · f-card · f-soft · f-surface · f-none     옅게 o2 · o3 · o5
     글자 t(기본) · t-m(옅게) · t-a(강조) · t-ok · t-bad · t-warn · t-tag    크기 t-s(작게) · t-l(크게 굵게)    굵게 b
   좌표는 viewBox(0 0 w h) 기준. 글자는 12px 가 기본이라 w 는 640 안팎, 한 그림에 글자를 너무 많이 넣지 않는다(설명은 caption 으로). */
(function () {
  "use strict";
  var REG = {};
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n(v) { return Math.round(v * 10) / 10; }

  var S = {};
  S.line = function (x1, y1, x2, y2, cls) { return '<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '" class="' + (cls || "s-mute") + '"/>'; };
  S.rect = function (x, y, w, h, cls, rx) { return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(Math.max(0, w)) + '" height="' + n(Math.max(0, h)) + '"' + (rx ? ' rx="' + rx + '"' : "") + ' class="' + (cls || "f-surface s-mute") + '"/>'; };
  S.circle = function (x, y, r, cls) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" class="' + (cls || "f-acc") + '"/>'; };
  S.ellipse = function (x, y, rx, ry, cls) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" class="' + (cls || "f-none s-ink") + '"/>'; };
  S.text = function (x, y, str, cls, anchor) { return '<text x="' + n(x) + '" y="' + n(y) + '" class="' + (cls || "t") + '"' + (anchor ? ' text-anchor="' + anchor + '"' : "") + ">" + esc(str) + "</text>"; };
  // 여러 줄 글자 — lines 배열을 lh 간격으로 내려 쓴다
  S.lines = function (x, y, lines, cls, anchor, lh) { return lines.map(function (t, i) { return S.text(x, y + i * (lh || 15), t, cls, anchor); }).join(""); };
  // 꺾은선 — pts = [[x, y], …], close 면 닫는다
  S.path = function (pts, cls, close) {
    var d = "";
    for (var i = 0; i < pts.length; i++) d += (i ? "L" : "M") + n(pts[i][0]) + " " + n(pts[i][1]);
    return '<path d="' + d + (close ? "Z" : "") + '" class="' + (cls || "s-ink") + '"/>';
  };
  // 곡선 등 — path 의 d 를 직접 준다(예: "M10 10 C 40 0, 60 40, 90 20")
  S.d = function (d, cls) { return '<path d="' + d + '" class="' + (cls || "s-ink") + '"/>'; };
  // 화살표 — 선 + 끝의 세모(색은 cls 의 선 색을 따라간다: s-acc → f-acc)
  S.arrow = function (x1, y1, x2, y2, cls) {
    cls = cls || "s-ink";
    var a = Math.atan2(y2 - y1, x2 - x1), L = 8, W = 4, bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
    var fill = (cls.match(/s-(ink|mute|acc|ok|bad|warn|tag)/) || [0, "ink"])[1];
    return S.line(x1, y1, bx, by, cls) + S.path([[x2, y2], [bx + W * Math.sin(a), by - W * Math.cos(a)], [bx - W * Math.sin(a), by + W * Math.cos(a)]], "f-" + fill, true);
  };
  // 이름표 달린 상자 — 가운데 글자
  S.box = function (x, y, w, h, str, cls, tcls) { return S.rect(x, y, w, h, cls || "f-soft s-acc", 6) + S.text(x + w / 2, y + h / 2 + 4, str, tcls || "t", "middle"); };
  S.g = function (inner, tx, ty) { return '<g transform="translate(' + n(tx || 0) + " " + n(ty || 0) + ')">' + inner + "</g>"; };
  S.esc = esc;

  function FIG(key, def) { REG[key] = def; }
  function html(key) {
    var f = REG[key];
    if (!f) return '<figure class="gx-fig gx-fig-miss"><figcaption>그림 「' + esc(key) + "」 은 아직 준비되지 않았다.</figcaption></figure>";
    var inner;
    try { inner = f.draw(S); } catch (e) { return '<figure class="gx-fig gx-fig-miss"><figcaption>그림 「' + esc(key) + "」 을 그리지 못했다.</figcaption></figure>"; }
    return '<figure class="gx-fig" data-fig="' + esc(key) + '"><div class="gx-fig-box"><svg class="lab-svg gx-svg" viewBox="0 0 ' + (f.w || 640) + " " + (f.h || 300) + '" role="img" aria-label="' + esc(f.title || key) + '">' + inner + "</svg></div>" +
      "<figcaption><b>" + esc(f.title || "") + "</b>" + (f.caption ? " " + esc(f.caption) : "") + "</figcaption></figure>";
  }
  window.GENOMICS_FIGS = { FIG: FIG, reg: REG, html: html, svg: S };

  /* 본보기 — 품질 점수 눈금(4장 3절) */
  FIG("phred-scale", {
    title: "품질 점수 Q 와 오류 확률", caption: "Q 가 10 오를 때마다 오류 확률은 10분의 1 이 된다. Q30 은 염기 1,000개에 하나꼴로 틀린다는 뜻이다.",
    w: 640, h: 190,
    draw: function (S) {
      var out = "", qs = [10, 20, 30, 40], ps = ["10분의 1", "100분의 1", "1,000분의 1", "1만분의 1"], acc = ["90 %", "99 %", "99.9 %", "99.99 %"];
      out += S.line(60, 96, 600, 96, "s-mute w2");
      qs.forEach(function (q, i) {
        var x = 110 + i * 150;
        out += S.circle(x, 96, 16, i < 2 ? "f-warn o5" : "f-ok o5") + S.text(x, 100, "Q" + q, "t b", "middle");
        out += S.text(x, 56, "오류 " + ps[i], "t", "middle") + S.text(x, 136, "정확도 " + acc[i], "t-m", "middle");
        if (i < 3) out += S.arrow(x + 24, 78, x + 122, 78, "s-acc") + S.text(x + 75, 72, "÷ 10", "t-a t-s", "middle");
      });
      out += S.text(320, 172, "Q = −10 × log10(오류 확률)", "t-l", "middle");
      return out;
    }
  });
})();
