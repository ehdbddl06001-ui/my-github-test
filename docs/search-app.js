// 통합검색 · 대시보드 — content/ 에서 생성된 window.MEDKOS_INDEX + 3D 병변(ATLAS3D_LESIONS)을 검색하고 앱 내 바로 열기를 제공한다.
(function () {
  "use strict";
  var IDX = window.MEDKOS_INDEX || { docs: [], stats: {} };
  var LES = (window.ATLAS3D_LESIONS && window.ATLAS3D_LESIONS.lesions) || [];
  var LESION_DOCS = LES.map(function (l) {
    return {
      id: l.id,
      type: "lesion",
      topic: l.area || "3D 아틀라스",
      subtopic: l.title || "",
      tags: [l.category, l.scene].concat(l.partLabels || []),
      source: "3D 아틀라스 · 검증 임상 영상 " + ((l.media && l.media.length) || 0) + "건",
      confidence: "high",
      date: (window.ATLAS3D_LESIONS && window.ATLAS3D_LESIONS.generated) || "",
      path: "",
      snippet: l.summary || "",
      text: [l.title, l.en, l.area, l.summary, (l.partLabels || []).join(" "), (l.keySigns || []).join(" ")].join(" "),
    };
  });
  var DOCS = (IDX.docs || []).concat(LESION_DOCS);
  var STATS = IDX.stats || {};

  var $ = function (id) { return document.getElementById(id); };
  var qEl = $("q"), typeEl = $("typeFilter"), topicEl = $("topicFilter");
  var resultsEl = $("results"), countEl = $("count");

  var TYPE_LABEL = {
    kmle: "KMLE", usmle: "USMLE", imaging: "영상", concept: "정리본",
    paper: "논문", basic: "기초의학", disease: "질환", drug: "약물",
    ailab: "AI랩", lesion: "3D 병변"
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function blobUrl(path) {
    if (!IDX.repo || !path) return null;
    return "https://github.com/" + IDX.repo + "/blob/" + (IDX.branch || "main") + "/" + path;
  }
  function inAppLink(d) {
    var id = encodeURIComponent(d.id);
    if (d.type === "kmle" || d.type === "usmle" || d.type === "imaging") return { href: "index.html?q=" + id, label: "🧠 앱에서 풀기 →" };
    if (d.type === "concept") return { href: "index.html?concept=" + id, label: "📖 정리본 열기 →" };
    if (d.type === "paper") return { href: "papers.html?id=" + id, label: "📄 논문 보기 →" };
    if (d.type === "ailab") return { href: "ailab.html#card-" + id, label: "🤖 AI랩 열기 →" };
    if (d.type === "lesion") return { href: "atlas3d.html#lesion=" + id, label: "🧊 3D 병변 보기 →" };
    return null;
  }

  // ── 대시보드 (학습·약점 / 콘텐츠 현황) ────────────────────────
  function renderDashboard() {
    if (window.MEDKOS_ANALYTICS && $("dashAnalytics")) {
      window.MEDKOS_ANALYTICS.render($("dashAnalytics"));
    }
    var totalAll = (STATS.total || (IDX.docs || []).length) + LESION_DOCS.length;
    $("dashTotal").textContent = "· 총 " + totalAll + "개";

    var byType = Object.assign({}, STATS.byType || {});
    if (LESION_DOCS.length) byType.lesion = LESION_DOCS.length;
    var maxType = Math.max.apply(null, Object.keys(byType).map(function (k) { return byType[k]; }).concat([1]));
    var typesHtml = Object.keys(byType).sort(function (a, b) { return byType[b] - byType[a]; })
      .map(function (t) {
        var n = byType[t], pct = Math.round((n / maxType) * 100);
        return '<button class="dash-type" data-type="' + esc(t) + '" title="이 타입만 보기">'
          + '<span class="dt-label">' + esc(TYPE_LABEL[t] || t) + "</span>"
          + '<span class="dt-bar"><span style="width:' + pct + '%"></span></span>'
          + '<span class="dt-n">' + n + "</span></button>";
      }).join("");
    $("dashTypes").innerHTML = typesHtml;

    var byTopic = STATS.byTopic || {};
    var topicsHtml = Object.keys(byTopic).slice(0, 14).map(function (t) {
      return '<button class="chip" data-topic="' + esc(t) + '">' + esc(t)
        + ' <span class="chip-n">' + byTopic[t] + "</span></button>";
    }).join("");
    $("dashTopics").innerHTML = topicsHtml || '<span class="muted">주제 없음</span>';

    var conf = STATS.byConfidence || {};
    var confStr = Object.keys(conf).sort().map(function (c) { return c + " " + conf[c]; }).join(" · ");
    $("dashMeta").textContent = "신뢰도: " + (confStr || "-")
      + "  ·  태그 " + (STATS.tagCount || 0) + "종  ·  색인 생성 " + (IDX.generated || "-");

    Array.prototype.forEach.call(document.querySelectorAll(".dash-type"), function (b) {
      b.addEventListener("click", function () { typeEl.value = b.getAttribute("data-type"); render(); scrollToResults(); });
    });
    Array.prototype.forEach.call(document.querySelectorAll("#dashTopics .chip"), function (b) {
      b.addEventListener("click", function () { topicEl.value = b.getAttribute("data-topic"); render(); scrollToResults(); });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-dtab]"), function (b) {
      b.addEventListener("click", function () {
        var tab = b.getAttribute("data-dtab");
        Array.prototype.forEach.call(document.querySelectorAll("[data-dtab]"), function (x) {
          var on = x.getAttribute("data-dtab") === tab;
          x.classList.toggle("on", on);
          x.setAttribute("aria-selected", String(on));
        });
        $("dashAnalytics").hidden = tab !== "analytics";
        $("dashCorpus").hidden = tab !== "corpus";
      });
    });
  }

  function scrollToResults() { countEl.scrollIntoView({ behavior: "smooth", block: "center" }); }

  // ── 필터 채우기 ────────────────────────────────────────────
  function fillFilters() {
    var byType = Object.assign({}, STATS.byType || {});
    if (LESION_DOCS.length) byType.lesion = LESION_DOCS.length;
    Object.keys(byType).sort().forEach(function (t) {
      var o = document.createElement("option");
      o.value = t; o.textContent = (TYPE_LABEL[t] || t) + " (" + byType[t] + ")";
      typeEl.appendChild(o);
    });
    var byTopic = STATS.byTopic || {};
    Object.keys(byTopic).sort().forEach(function (t) {
      var o = document.createElement("option");
      o.value = t; o.textContent = t + " (" + byTopic[t] + ")";
      topicEl.appendChild(o);
    });
  }

  // ── 검색/렌더 ──────────────────────────────────────────────
  function highlight(text, terms) {
    var out = esc(text);
    terms.forEach(function (term) {
      if (!term) return;
      var re = new RegExp("(" + term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
      out = out.replace(re, "<mark>$1</mark>");
    });
    return out;
  }

  function card(d, terms) {
    var tag = TYPE_LABEL[d.type] || d.type;
    var conf = d.confidence
      ? '<span class="pill conf-' + esc(d.confidence) + '">' + esc(d.confidence) + "</span>" : "";
    var sub = d.subtopic ? " / " + highlight(d.subtopic, terms) : "";
    var tags = (d.tags || []).slice(0, 6).map(function (t) {
      return '<span class="tag">' + esc(t) + "</span>";
    }).join(" ");
    var app = inAppLink(d);
    var url = blobUrl(d.path);
    var links = [];
    if (app) links.push('<a class="plink" href="' + app.href + '">' + esc(app.label) + "</a>");
    if (url) links.push('<a class="plink muted" href="' + url + '" target="_blank" rel="noopener">원본 .md ↗</a>');
    var snippet = d.snippet ? highlight(d.snippet, terms) : "";

    return '<article class="paper">'
      + '<div class="ptop"><span class="pill">' + esc(tag) + "</span>"
      + '<span class="rid">' + esc(d.id) + "</span>" + conf + "</div>"
      + '<div class="ptitle">' + highlight(d.topic || "?", terms) + sub + "</div>"
      + (snippet ? '<div class="rsnip">' + snippet + (d.snippet.length >= 240 ? "…" : "") + "</div>" : "")
      + (tags ? '<div class="rtags">' + tags + "</div>" : "")
      + '<div class="rmeta">' + esc(d.date || "") + (d.source ? " · " + esc(d.source) : "") + "</div>"
      + (links.length ? '<div class="rlinks" style="margin-top:6px;display:flex;gap:12px;flex-wrap:wrap">' + links.join("") + "</div>" : "")
      + "</article>";
  }

  function render() {
    var q = (qEl.value || "").trim().toLowerCase();
    var terms = q ? q.split(/\s+/) : [];
    var type = typeEl.value, topic = topicEl.value;

    var out = DOCS.filter(function (d) {
      if (type !== "__ALL__" && d.type !== type) return false;
      if (topic !== "__ALL__" && d.topic !== topic) return false;
      if (!terms.length) return true;
      var hay = (d.text || "").toLowerCase();
      return terms.every(function (t) { return hay.indexOf(t) !== -1; });
    });

    countEl.innerHTML = esc(out.length + "건")
      + (q ? ' · "' + esc(q) + '"' : "")
      + (type !== "__ALL__" ? " · " + esc(TYPE_LABEL[type] || type) : "")
      + (topic !== "__ALL__" ? " · " + esc(topic) : "");

    if (!out.length) {
      resultsEl.innerHTML = '<p class="empty">일치하는 문서가 없습니다.</p>';
      return;
    }
    resultsEl.innerHTML = out.slice(0, 200).map(function (d) { return card(d, terms); }).join("");
    if (out.length > 200) {
      resultsEl.innerHTML += '<p class="muted" style="text-align:center">상위 200건만 표시 — 검색어로 좁혀주세요.</p>';
    }
  }

  var t;
  qEl.addEventListener("input", function () { clearTimeout(t); t = setTimeout(render, 150); });
  typeEl.addEventListener("change", render);
  topicEl.addEventListener("change", render);

  renderDashboard();
  fillFilters();
  render();
})();
