// 새 자료 화면 — window.MEDKOS_WHATSNEW(whatsnew-index.js, 경량) 또는 window.MEDKOS_INDEX 를 날짜순으로 보여주고 앱 내 항목으로 연결한다.
var MEDKOS_NEWS = (function () {
  "use strict";
/* <wn-core> */
function markSeen(docs, now) {
  var seenHashes = Object.create(null);
  docs.forEach(function (d) { seenHashes[d.id] = d.hash || ""; });
  return { lastSeenAt: now, seenHashes: seenHashes };
}

function migrateSeen(raw, docs) {
  var state = raw;
  if (typeof raw === "string") {
    try { state = JSON.parse(raw); } catch (_) { /* legacy unquoted date */ }
  }
  if (typeof state === "string" && /^\d{4}-\d\d-\d\d$/.test(state)) {
    return markSeen(docs.filter(function (d) { return (d.updated || d.date) <= state; }), state);
  }
  if (state && typeof state.lastSeenAt === "string" && state.seenHashes &&
      typeof state.seenHashes === "object" && !Array.isArray(state.seenHashes)) return state;
  return markSeen([], "");
}

function whatsnewStatus(d, seen, today) {
  if (Object.prototype.hasOwnProperty.call(seen.seenHashes, d.id)) {
    return d.hash && seen.seenHashes[d.id] !== d.hash ? "UPDATED" : "";
  }
  if (seen.lastSeenAt || Date.parse(today) - Date.parse(d.updated || d.date) < 7 * 86400000)
    return d.updated && d.updated > d.date && (!seen.lastSeenAt || d.date < seen.lastSeenAt.slice(0, 10)) ? "UPDATED" : "NEW";
  return "";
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
    if (d.type === "structbio") return "structbio.html#" + id;
    if (d.type === "reasoning") return "constellation.html#node=" + id;
    return "search.html";
  }
function pipelineWarnings(health, today) {
  return Object.entries(health || {}).map(([id,info]) => {
    const days = (Date.parse(today) - Date.parse(info.latest))/86400000;
    return {id,days,level:!Number.isFinite(days) ? "unknown" : days >= 7 ? "week" : days >= 3 ? "delay" : ""};
  }).filter(r => r.level);
}
/* </wn-core> */
  var key = "medkos_whatsnew_seen";
  function save(state) {
    try { localStorage.setItem(key, JSON.stringify(state)); return true; } catch (_) { return false; }
  }
  function load(docs) {
    var raw;
    try { raw = localStorage.getItem(key); } catch (_) {}
    var state = migrateSeen(raw, docs);
    if (state.lastSeenAt && raw && raw[0] !== "{" && docs.length) save(state);
    return state;
  }
  function showHealth(health) {
    var host = document.getElementById("pipelineHealth");
    if (!host || !health) return;
    var panel = document.createElement("details"), title = document.createElement("summary");
    title.textContent = "수집 현황 · 최근 7일";
    panel.append(title);
    Object.entries(health).forEach(function (entry) {
      var p = document.createElement("p");
      p.textContent = entry[0].toUpperCase() + " · " + entry[1].last7 + "건 · 최근 " + (entry[1].latest || "기록 없음");
      panel.append(p);
    });
    var today = new Date(Date.now()+9*3600000).toISOString().slice(0,10);
    var warnings = pipelineWarnings(health,today);
    host.replaceChildren(panel);
    if (warnings.length) {
      var banner = document.createElement("div"), link = document.createElement("a");
      banner.className = "knowledge-diff";
      banner.setAttribute("role","status");
      banner.textContent = "수집 지연 확인 · " + warnings.map(w=>w.id.toUpperCase() +
        (w.level === "unknown" ? " 날짜 미상" : " " + w.days + "일" + (w.level === "week" ? " (일주일 이상)" : ""))).join(" · ") +
        " — 새 자료 등록일 기준입니다. ";
      link.href = "https://github.com/ehdbddl06001-ui/my-github-test/actions";
      link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "GitHub Actions 확인";
      banner.append(link);
      host.prepend(banner);
    }
  }
  return { showHealth:showHealth, load: load, save: save, markSeen: markSeen, status: whatsnewStatus, href: openHref };
})();

(function () {
  if (!document.getElementById("timeline")) return;
  "use strict";
  var DATA = window.MEDKOS_WHATSNEW || window.MEDKOS_INDEX || {};
  var DOCS = (DATA.docs || []).filter(function (d) { return d.date; });
  var seen = MEDKOS_NEWS.load(DOCS), today = kstToday();
  function status(d) { return MEDKOS_NEWS.status(d, seen, today); }
  function day(d) {
    if (status(d) !== "UPDATED") return d.date;
    if (d.updated > d.date && (!seen.lastSeenAt || d.updated >= seen.lastSeenAt.slice(0,10))) return d.updated;
    return today;
  }
  function badges(items) {
    return ["NEW", "UPDATED"].map(function (label) {
      var count = items.filter(function (d) { return status(d) === label; }).length;
      return count ? label + " " + count : "";
    }).filter(Boolean).join(" · ");
  }
  var DAY_CAP = 15, expandedDays = {};

  var TYPE_LABEL = {
    structbio: "구조생물학", reasoning: "임상 추론", kmle: "KMLE", usmle: "USMLE", paper: "논문", concept: "정리본",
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
    return Math.round((new Date(today) - new Date(iso)) / 86400000);
  }
  function ghUrl(path) {
    if (!REPO || !path) return "";
    return "https://github.com/" + REPO + "/blob/" + BRANCH + "/" + path;
  }
  function weekday(iso) {
    var d = new Date(iso + "T00:00:00Z");
    return ["일", "월", "화", "수", "목", "금", "토"][d.getUTCDay()];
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
      if (range > 0 && daysAgo(day(d)) >= range && status(d) !== "UPDATED") return false;
      if (q) {
        var hay = (d.subtopic + " " + d.topic + " " + (d.tags || []).join(" ") + " " + d.id).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function card(d) {
    var href = MEDKOS_NEWS.href(d);
    var gh = ghUrl(d.path);
    return '<li class="wn-item' + (status(d) ? " is-new" : "") + '">' +
      '<span class="wn-type wn-' + esc(d.type) + '">' + esc(TYPE_LABEL[d.type] || d.type) + "</span>" +
      (status(d) ? '<span class="wn-badge">' + status(d) + '</span>' : "") +
      '<span class="wn-title">' + esc(d.subtopic || d.topic || d.id) + "</span>" +
      (d.topic && d.subtopic ? '<span class="wn-topic">' + esc(d.topic) + "</span>" : "") +
      '<span class="wn-links">' +
        '<a href="' + href + '">열기</a>' +
        (gh ? ' · <a href="' + esc(gh) + '" target="_blank" rel="noopener">원본</a>' : "") +
      "</span></li>";
  }

  function render() {
    var rows = filtered();
    var byDate = {};
    var order = [];
    rows.forEach(function (d) {
      var date = day(d);
      if (!byDate[date]) { byDate[date] = []; order.push(date); }
      byDate[date].push(d);
    });
    order.sort().reverse();
    var q = ($("q").value || "").trim();
    var html = order.map(function (date, idx) {
      var items = byDate[date];
      items.sort(function (a, b) { return Number(!!status(b)) - Number(!!status(a)); });
      var n = badges(items);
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
          (n ? ' <span class="wn-badge">' + n + "</span>" : "") +
          '<span class="wn-type-pills">' + pills + "</span>" +
        "</summary><ul class=\"wn-list\">" + shown.map(card).join("") + "</ul>" + moreBtn + "</details>";
    }).join("");
    $("timeline").innerHTML = html || '<div class="card muted">조건에 맞는 자료가 없습니다.</div>';
    $("count").textContent = rows.length + "건 · " + order.length + "일";

    var newTotal = badges(DOCS);
    var badge = $("newBadge");
    if (newTotal) { badge.textContent = newTotal; badge.hidden = false; }
    else { badge.hidden = true; }
  }

  function init() {
    if (!DOCS.length) {
      $("timeline").innerHTML = '<div class="card muted">색인이 비어 있습니다. ' +
        "<code>python pipelines/export_search_web.py</code> 로 재생성하세요.</div>";
      return;
    }
    MEDKOS_NEWS.showHealth(DATA.pipelineHealth);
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
      var next = MEDKOS_NEWS.markSeen(DOCS, new Date().toISOString());
      if (!MEDKOS_NEWS.save(next)) { $("meta").textContent = "저장 공간을 확인해 주세요."; return; }
      seen = next;
      $("meta").textContent = "총 " + DOCS.length + "건 · 마지막 확인 " + today;
      render();
    });
    var s = seen.lastSeenAt;
    $("meta").textContent = "색인 생성 " + (DATA.generated || "?") +
      " · 총 " + DOCS.length + "건" +
      (s ? " · 마지막 확인 " + s : " · 마지막 확인 기록 없음(최근 7일을 NEW로 표시)");
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
