/* 공용 바구니의 저장과 화면 갱신. 다른 화면에서 담은 ID를 일부 목록으로 걸러 버리지 않는다. */
var MEDKOS_BASKET = (function (rules) {
  "use strict";
  var key = "medkos_research_basket";
  function read(catalog) {
    var raw = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(raw)) throw new Error();
    return rules.cleanBasket(raw, catalog);
  }
  function ids(catalog) {
    try { return read(catalog); } catch (e) { return []; }
  }
  function save(next) {
    try {
      read(); // 복구할 수 있는 손상 데이터를 빈 배열로 덮어쓰지 않는다.
      localStorage.setItem(key, JSON.stringify(next));
      return true;
    } catch (e) { return false; }
  }
  function observe(refresh) {
    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", function (event) {
      if (!event.key || event.key === key) refresh();
    });
  }
  function bind(root, cards) {
    var catalog = new Set(cards.map(function (n) { return n.id; }));
    function refresh() {
      var list = ids(), count = document.getElementById("basketCount");
      if (count) count.textContent = list.length + "/10";
      root.querySelectorAll("[data-evidence]").forEach(function (button) {
        var on = list.includes(button.dataset.evidence);
        button.setAttribute("aria-pressed", String(on));
        button.textContent = on ? "✓ 담김" : "🧺 근거 바구니 담기";
      });
    }
    root.addEventListener("click", function (e) {
      var button = e.target.closest("[data-evidence]");
      if (!button) return;
      var change;
      try { change = rules.toggleBasket(read(), button.dataset.evidence, catalog); } catch (err) {}
      var error = change && change.error;
      if (!error && (!change || !save(change.ids))) error = "이 기기에서 바구니를 읽거나 저장하지 못했습니다.";
      refresh();
      button.nextElementSibling.textContent = error || "";
    });
    observe(refresh);
    return refresh;
  }
  return { ids:ids, save:save, observe:observe, bind:bind };
})(MEDKOS_CZ_RESEARCH);
