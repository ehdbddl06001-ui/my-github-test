// 새 자료 화면 — window.MEDKOS_WHATSNEW(whatsnew-index.js, 경량) 또는 window.MEDKOS_INDEX 를 날짜순으로 보여주고 앱 내 항목으로 연결한다.
(function () {
  "use strict";
  var DATA = window.MEDKOS_WHATSNEW || window.MEDKOS_INDEX || {};
  var DOCS = (DATA.docs || []).filter(function (d) { return d.date; });
  var SEEN_KEY = "medkos_whatsnew_seen";   // 마지막으로 "여기까지 봤음" 누른 날짜
  var DAY_CAP = 15, expandedDays = {};

  var TYPE_LABEL = {
    kmle: "KMLE", usmle: "USMLE", paper: "논문", concept: "정리본",
    ailab: "AI랩", genomics: "유전체학", basic: "기초의학", disease: "질환", drug: "약물", imaging: "영상"
  };
  var REPO = DATA.repo || "";
  var BRANCH = DATA.branch || "main";

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function kstToday() {
    return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date());
  }
  function daysAgo(iso) {
    return Math.round((new Date(kstToday()) - new Date(iso)) / 86400000);
  }
  function seenDate() {
    try { return localStorage.getItem(SEEN_KEY) || ""; } catch (e) { return ""; }
  }
  function setSeen(v) {
    try { localStorage.setItem(SEEN_KEY, v); } catch (e) { /* 무시 */ }
  }
  function ghUrl(path) {
    if (!REPO || !path) return "";
    return "https://github.com/" + REPO + "/blob/" + BRANCH + "/" + path;
  }
  function openHref(d) {
    var id = encodeURIComponent(d.id);
    if (d.type === "kmle" || d.type === "usmle" || d.type === "imaging") return "index.html?q=" + id;
    if (d.type === "concept") return "index.html?concept=" + id;
    if (d.type === "paper") return "papers.html?id=" + id;
    if (d.type === "ailab" && String(d.id).indexOf("ailab-basics-") === 0) return "ailab-basics.html#" + id;
    if (d.type === "ailab" && String(d.id).indexOf("paper-prep-") === 0) return "research.html#" + id;
    if (d.type === "ailab") return "ailab.html#card-" + id;
    if (d.type === "genomics") return "genomics.html#" + id;
    if (d.type === "reasoning") return "constellation.html#node=" + id;
    return "search.html";
  }
  function weekday(iso) {
    var d = new Date(iso + "T00:00:00+09:00");
    return ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
  }

  function isNew(d) {
    var s = seenDate();
    return s ? d.date > s : daysAgo(d.date) <= 7;
  }

  function fillTypes() {
    var sel = $("typeFilter");
    var counts = {};
    DOCS.forEach(function (d) { counts[d.type] = (counts[d.type] || 0) + 1; });
    Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })
      .forEach(function (t) {
        var o = document.createElement("option");
        o.value = t;
        o.textContent = (TYPE_LABEL[t] || t) + " (" + counts[t] + ")";
        sel.appendChild(o);
      });
  }

  function filtered() {
    var t = $("typeFilter").value;
    var range = parseInt($("rangeFilter").value, 10);
    var q = ($("q").value || "").trim().toLowerCase();
    return DOCS.filter(function (d) {
      if (t !== "__ALL__" && d.type !== t) return false;
      if (range > 0 && daysAgo(d.date) > range) return false;
      if (q) {
        var hay = (d.subtopic + " " + d.topic + " " + (d.tags || []).join(" ") + " " + d.id).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function card(d) {
    var href = openHref(d);
    var gh = ghUrl(d.path);
    return '<li class="wn-item' + (isNew(d) ? " is-new" : "") + '">' +
      '<span class="wn-type wn-' + esc(d.type) + '">' + esc(TYPE_LABEL[d.type] || d.type) + "</span>" +
      '<span class="wn-title">' + esc(d.subtopic || d.topic || d.id) + "</span>" +
      (d.topic && d.subtopic ? '<span class="wn-topic">' + esc(d.topic) + "</span>" : "") +
      '<span class="wn-links">' +
        '<a href="' + href + '">열기</a>' +
        (gh ? ' · <a href="' + gh + '" target="_blank" rel="noopener">원본</a>' : "") +
      "</span></li>";
  }

  function render() {
    var rows = filtered();
    var byDate = {};
    var order = [];
    rows.forEach(function (d) {
      if (!byDate[d.date]) { byDate[d.date] = []; order.push(d.date); }
      byDate[d.date].push(d);
    });
    var q = ($("q").value || "").trim();
    var html = order.map(function (date, idx) {
      var items = byDate[date];
      var n = items.filter(isNew).length;
      var tc = {};
      items.forEach(function (d) { tc[d.type] = (tc[d.type] || 0) + 1; });
      var pills = Object.keys(tc).map(function (t) {
        return '<span class="wn-type wn-' + esc(t) + '">' + esc(TYPE_LABEL[t] || t) + " " + tc[t] + "</span>";
      }).join("");
      var showAll = !!(q || expandedDays[date]);
      var shown = showAll ? items : items.slice(0, DAY_CAP);
      var openAttr = (q || idx < 3 || expandedDays[date]) ? " open" : "";
      var moreBtn = (!showAll && items.length > DAY_CAP)
        ? '<div class="wn-day-more"><button type="button" class="wn-btn" data-wn-more="' + esc(date) + '">+' + (items.length - DAY_CAP) + "건 더 보기 (총 " + items.length + "건)</button></div>"
        : "";
      return '<details class="card wn-day" data-wndate="' + esc(date) + '"' + openAttr + ">" +
        '<summary class="wn-date">' + esc(date) + " (" + weekday(date) + ")" +
          '<span class="muted"> · ' + items.length + "건</span>" +
          (n ? ' <span class="wn-badge">NEW ' + n + "</span>" : "") +
          '<span class="wn-type-pills">' + pills + "</span>" +
        "</summary><ul class=\"wn-list\">" + shown.map(card).join("") + "</ul>" + moreBtn + "</details>";
    }).join("");
    $("timeline").innerHTML = html || '<div class="card muted">조건에 맞는 자료가 없습니다.</div>';
    $("count").textContent = rows.length + "건 · " + order.length + "일";

    var newTotal = DOCS.filter(isNew).length;
    var badge = $("newBadge");
    if (newTotal) { badge.textContent = "NEW " + newTotal; badge.hidden = false; }
    else { badge.hidden = true; }
  }

  function init() {
    if (!DOCS.length) {
      $("timeline").innerHTML = '<div class="card muted">색인이 비어 있습니다. ' +
        "<code>python pipelines/export_search_web.py</code> 로 재생성하세요.</div>";
      return;
    }
    fillTypes();
    ["typeFilter", "rangeFilter"].forEach(function (id) {
      $(id).addEventListener("change", render);
    });
    $("q").addEventListener("input", render);
    $("timeline").addEventListener("click", function (e) {
      var mb = e.target.closest("[data-wn-more]");
      if (mb) {
        expandedDays[mb.getAttribute("data-wn-more")] = true;
        render();
      }
    });
    $("markSeen").addEventListener("click", function () {
      setSeen(DOCS[0].date);
      render();
    });
    var s = seenDate();
    $("meta").textContent = "색인 생성 " + (DATA.generated || "?") +
      " · 총 " + DOCS.length + "건" +
      (s ? " · 마지막 확인 " + s : " · 마지막 확인 기록 없음(최근 7일을 NEW로 표시)");
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
