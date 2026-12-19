/* theme.js — 밝은 화면(기본 · Daylight Clinical Paper) / 어두운 화면 (2026-11-23 vNext Phase 1)
   <head> 에서 style.css 보다 먼저 읽는다 — 첫 그림 전에 html[data-theme] 를 걸어 깜빡임이 없다.
   저장: localStorage.medkos_theme = "light" | "dark"(없으면 밝은 화면 — 기기의 다크 모드를 따라가지 않는다).
   메뉴 줄(.nav) 끝에 단추를 하나 넣는다. 색은 전부 style.css 의 변수가 정한다 — 여기서는 속성만 바꾼다. */
(function () {
  "use strict";
  var KEY = "medkos_theme";
  var BAR = { light: "#fcfcfd", dark: "#0f1620" };      // 브라우저 주소줄 색(style.css --bg 와 같게)

  function saved() {
    try { return localStorage.getItem(KEY) === "dark" ? "dark" : "light"; } catch (e) { return "light"; }
  }
  function apply(t) {
    document.documentElement.setAttribute("data-theme", t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", BAR[t]);
    var b = document.getElementById("themeToggle");
    if (b) {
      b.textContent = t === "dark" ? "밝은 화면" : "어두운 화면";
      b.setAttribute("aria-pressed", String(t === "dark"));
      b.title = t === "dark" ? "밝은 화면으로 바꾸기" : "어두운 화면으로 바꾸기";
    }
  }
  function set(t) {
    t = t === "dark" ? "dark" : "light";
    try { localStorage.setItem(KEY, t); } catch (e) { /* 저장 못 해도 이번 화면에는 건다 */ }
    apply(t);
  }
  /* 「탐구」 묶음(2026-12-19 디자인 개편) — 메뉴 줄에는 자주 쓰는 것만 두고, .nav-x 항목(논문 · 실험실 화면)은 단추 하나 아래 펼침 창으로 모은다.
     항목은 HTML 에 그대로 있다(이 코드가 못 돌면 줄에 그대로 보인다 — style.css 는 .nav.has-more 일 때만 숨긴다). */
  var GROUPS = [["lit", "문헌 · 근거"], ["lab", "실험실 · 3D"]];
  function mountMore(nav) {
    if (document.getElementById("navMore")) return;
    var xs = nav.querySelectorAll("a.nav-x");
    if (!xs.length) return;
    var btn = document.createElement("button");
    btn.type = "button"; btn.id = "navMore"; btn.className = "nav-more";
    btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "navPanel");
    var cur = nav.querySelector("a.nav-x.active");
    btn.textContent = cur ? "탐구 · " + cur.textContent : "탐구";
    if (cur) btn.classList.add("active");
    var panel = document.createElement("div");
    panel.id = "navPanel"; panel.className = "nav-panel"; panel.hidden = true;
    GROUPS.forEach(function (g) {
      var box = document.createElement("div"); box.className = "np-group";
      var h = document.createElement("p"); h.className = "np-h"; h.textContent = g[1]; box.appendChild(h);
      for (var i = 0; i < xs.length; i++) {
        if (xs[i].getAttribute("data-g") !== g[0]) continue;
        var a = document.createElement("a");
        a.href = xs[i].getAttribute("href"); a.textContent = xs[i].textContent;
        if (xs[i].classList.contains("active")) { a.className = "active"; a.setAttribute("aria-current", "page"); }
        box.appendChild(a);
      }
      panel.appendChild(box);
    });
    function close() { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); }
    function open() {
      panel.hidden = false; btn.setAttribute("aria-expanded", "true");
      var r = btn.getBoundingClientRect(), w = panel.offsetWidth;
      panel.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + "px";
    }
    btn.onclick = function () { if (panel.hidden) open(); else close(); };
    document.addEventListener("click", function (e) { if (!panel.hidden && !panel.contains(e.target) && e.target !== btn) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { close(); btn.focus(); } });
    window.addEventListener("resize", close);
    nav.addEventListener("scroll", close);
    var search = nav.querySelector(".nav-search");
    nav.insertBefore(btn, search || null);
    document.body.appendChild(panel);
    nav.classList.add("has-more");
  }
  function mount() {
    // 맨 위 불투명 띠 — iPadOS 26 홈 화면 앱이 상태 막대를 흐리게 덧씌우지 않고 이 색으로 반듯하게 채우게 한다(style.css .edge-band)
    if (document.body && !document.getElementById("edgeBand")) {
      var band = document.createElement("div");
      band.id = "edgeBand"; band.className = "edge-band"; band.setAttribute("aria-hidden", "true");
      document.body.insertBefore(band, document.body.firstChild);
    }
    var nav = document.querySelector(".nav");
    if (nav) mountMore(nav);
    if (nav && !document.getElementById("themeToggle")) {
      var b = document.createElement("button");
      b.type = "button"; b.id = "themeToggle"; b.className = "theme-toggle";
      b.onclick = function () { set(saved() === "dark" ? "light" : "dark"); };
      nav.appendChild(b);
    }
    apply(saved());
  }

  apply(saved());
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(saved()); });   // 다른 탭에서 바꾸면 따라간다
  window.MEDKOS_THEME = { get: saved, set: set };
})();
