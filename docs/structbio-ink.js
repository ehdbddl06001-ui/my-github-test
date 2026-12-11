/* structbio-ink.js — 「구조화학」 창의 글 위에 펜슬 필기 (2026-12-11)

   genomics-ink.js 와 같은 짜임이다. 새 필기 엔진을 만들지 않고 docs/ink.js(MEDKOS_INK)를 그대로 쓰며, 이 파일은 둘을 잇는다:
     ① 종이: MEDKOS_INK.sources.structbio = 공급자. 엔진이 STRUCTBIO_APP.paper(box, id) 로 글을 종이에 올린다
        (article 바로 아래 자식의 data-bk = 필기가 붙는 덩이 이름표 — 글이 고쳐져도 다른 덩이의 필기가 밀리지 않는다).
     ② 단추: 글 머리의 「✍ 이 글에 필기」(structbio-app.js 가 숨겨서 그려 둔 button.sb-ink-b[data-ink])를 켜고, 필기가 있으면 획 수를 적는다.
     ③ 앱의 「필기 모음」 에서 온 주소(structbio.html?ink=1#<id>)면 그 글의 필기장을 바로 연다.
   저장 · 동기화는 엔진의 것 그대로: 기기 안(IndexedDB "structbio:<id>") + 동기화 키가 있으면 암호문으로 /api/ink
   (가지 ink-data 의 state/ink_sync/structbio/<id>.json). 이 화면에서는 로그인 화면을 스스로 띄우지 않는다.
   읽는 순서: structbio-app.js → synckey.js → ink.js(data-ink-host="structbio") → 이 파일. */
(function () {
  "use strict";
  var INK = window.MEDKOS_INK, APP = window.STRUCTBIO_APP, EXAM = "structbio";
  var ID_RE = /^sb-(mod|case)-\d{2}$|^sb-run-\d{4}-\d{4}$/;
  if (!INK || !APP || !INK.sources || typeof INK.open !== "function" || typeof APP.paper !== "function") return;

  INK.sources[EXAM] = {
    paper: function (box, id) { return APP.paper(box, id); },
    title: function (id) { return APP.title(id); },
    has: function (id) { return APP.has(id); }
  };

  var remote = {};   // 다른 기기에서 올린 필기(☁) — 동기화 키가 있을 때만 채워진다
  function valid(id) { return ID_RE.test(String(id || "")) && APP.has(id); }
  function paint() {
    [].forEach.call(document.querySelectorAll("button.sb-ink-b[data-ink]"), function (b) {
      var id = b.getAttribute("data-ink");
      if (!valid(id)) return;
      var n = INK.count(EXAM, id), cloud = !n && remote[id] != null;
      b.hidden = false;
      b.textContent = n ? "✍ 필기 " + n + "획" : cloud ? "✍ 이 글에 필기 ☁" : "✍ 이 글에 필기";
      b.title = n ? "이 글에 쓴 필기 " + n + "획 — 눌러서 이어 쓴다" : cloud ? "다른 기기에서 쓴 필기가 있다 — 열면 받아 온다" : "이 글을 종이에 올려 펜슬로 쓴다";
      b.classList.toggle("has", !!(n || cloud));
    });
  }
  function askRemote() {
    if (typeof INK.remote !== "function") return;
    INK.remote(EXAM).then(function (files) {
      var before = JSON.stringify(remote);
      remote = files || {};
      if (JSON.stringify(remote) !== before) paint();
    }, function () { /* 목록의 ☁ 표시만 못 한다 */ });
  }

  document.addEventListener("sb:render", function () { paint(); askRemote(); });   // askRemote 는 엔진이 1분에 한 번만 서버에 묻는다
  document.addEventListener("medkos:ink", paint);
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("button.sb-ink-b[data-ink]") : null;
    if (!b) return;
    var id = b.getAttribute("data-ink");
    if (valid(id)) INK.open(EXAM, id);
  });
  // 필기장을 띄운 채 뒤로 가기 · 다른 글로 넘어가면 필기장을 닫는다(저장은 닫을 때 한다)
  window.addEventListener("hashchange", function () { if (INK.isOpen && INK.isOpen()) INK.close(); });

  paint();
  askRemote();

  try {   // 앱의 「필기 모음」 에서 넘어왔다 — structbio.html?ink=1#sb-mod-01
    var q = new URLSearchParams(location.search);
    if (q.get("ink") === "1") {
      var id = decodeURIComponent((location.hash || "").replace(/^#/, ""));
      q.delete("ink");
      var rest = q.toString();
      history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);   // 새로 고쳐도 다시 열리지 않게
      if (valid(id)) INK.open(EXAM, id);
    }
  } catch (err) { /* 주소를 못 읽으면 단추로 연다 */ }
})();
