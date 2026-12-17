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
/* 목록이 바뀌어도 사용자가 저장한 공백은 당시의 두 출처와 함께 보존한다. */
var MEDKOS_GAPS = (function () {
  "use strict";
  var key = "medkos_research_gaps";
  var labels = {detected:"탐지",literature_screened:"문헌 검토",hypothesis_refined:"가설 구체화",
    active_research:"연구 진행 중",bridged_by_new_paper:"신규 논문 연결",rejected:"제외"};
  function molecularUrl(key,id,by) {
    if (typeof id !== "string") return "";
    var part = encodeURIComponent(id);
    if (key === "pdbIds" && /^(?:[0-9][a-z0-9]{3}|pdb_[a-z0-9]{8})$/i.test(id)) return "https://www.rcsb.org/structure/" + part;
    if (key === "uniprotIds" && /^(?:[OPQ][0-9][A-Z0-9]{3}[0-9]|[A-NR-Z][0-9](?:[A-Z][A-Z0-9]{2}[0-9]){1,2})$/i.test(id))
      return "https://www.uniprot.org/uniprotkb/" + part + "/entry";
    if (key === "genomicsIds" && by.has(id) && by.get(id).kind === "genomics") return "genomics.html#" + part;
    if (key === "reactomePathways" && /^R-[A-Z]{3}-[0-9]+(?:\.[0-9]+)?$/.test(id)) return "https://reactome.org/content/detail/" + part;
    return "";
  }
  function valid(p) {
    return p && typeof p.gapId === "string" && /^gap-[a-z0-9-]+$/.test(p.gapId) &&
      Object.hasOwn(labels,p.status) && typeof p.userNote === "string" &&
      Array.isArray(p.anchors) && p.anchors.length === 2 && Array.isArray(p.relatedNotes) &&
      p.anchors.concat(p.relatedNotes).every(function (n) { return n && typeof n.id === "string" && typeof n.title === "string"; }) &&
      Array.isArray(p.disconnectReasons) && Number.isFinite(p.gap_priority_score) &&
      (p.molecularLinks == null || (typeof p.molecularLinks === "object" && !Array.isArray(p.molecularLinks) &&
       Object.values(p.molecularLinks).every(function (ids) {
         return Array.isArray(ids) && ids.every(function (v) { return typeof v === "string"; });
       })));
  }
  function read() {
    var raw = localStorage.getItem(key), saved = raw === null ? {} : JSON.parse(raw);
    if (!saved || typeof saved !== "object" || Array.isArray(saved) ||
        !Object.keys(saved).every(function (id) { return valid(saved[id]) && saved[id].gapId === id; })) throw new Error("invalid gap data");
    return saved;
  }
  function merge(fresh,saved) {
    var rows = new Map(Object.values(saved).map(function (p) { return [p.gapId,Object.assign({},p,{archived:true})]; }));
    fresh.filter(valid).forEach(function (p) {
      var old = saved[p.gapId], row = Object.assign({},p);
      if (old) { row.status = old.status; row.userNote = old.userNote; row.molecularLinks = old.molecularLinks; }
      rows.set(row.gapId,row);
    });
    return Array.from(rows.values()).sort(function (a,b) {
      return b.gap_priority_score-a.gap_priority_score || a.gapId.localeCompare(b.gapId);
    });
  }
  function save(pack,changes) {
    try {
      var saved = read(), id = pack.gapId, prior = saved[id] || pack;
      var next = Object.assign({},pack,{status:prior.status,userNote:prior.userNote,molecularLinks:prior.molecularLinks},changes);
      if (!valid(next) || next.gapId !== id) return false;
      saved[id] = next;
      localStorage.setItem(key,JSON.stringify(saved));
      window.MEDKOS_SESSIONS?.touch("research_gaps",id);
      Object.assign(pack,next);
      return true;
    } catch (e) { return false; }
  }
  return {read:read,save:save,merge:merge,labels:labels,molecularUrl:molecularUrl};
})();
