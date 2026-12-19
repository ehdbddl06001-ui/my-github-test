// 통합검색 · 대시보드 — 범위별 프리셋 · 다중 범위 선택 · 범위별 정리/주제 소제목 보기를 지원한다.
(function () {
  "use strict";
  var IDX = window.MEDKOS_INDEX || { docs: [], stats: {} };
  var LES = (window.ATLAS3D_LESIONS && window.ATLAS3D_LESIONS.lesions) || [];
  var LESION_DOCS = LES.map(function (l) {
    var modelTag = l.model3d && l.model3d.type ? [l.model3d.type] : [];
    var surgTag = l.surgical && l.surgical.kind ? [l.surgical.label || "수술 경로"] : [];
    return {
      id: l.id,
      type: "lesion",
      topic: l.area || "3D 아틀라스",
      subtopic: l.title || "",
      tags: [l.category, l.scene].concat(l.partLabels || []).concat(modelTag).concat(surgTag),
      source: "3D 아틀라스 · 검증 임상 영상 " + ((l.media && l.media.length) || 0) + "건",
      confidence: "high",
      date: (window.ATLAS3D_LESIONS && window.ATLAS3D_LESIONS.generated) || "",
      path: "",
      snippet: l.summary || "",
      text: [
        l.title, l.en, l.area, l.summary,
        (l.partLabels || []).join(" "),
        (l.keySigns || []).join(" "),
        l.surgical ? (l.surgical.label + " " + l.surgical.note) : ""
      ].join(" "),
    };
  });
  var DOCS = (IDX.docs || []).concat(LESION_DOCS);
  var STATS = IDX.stats || {};

  var $ = function (id) { return document.getElementById(id); };
  var qEl = $("q"), topicEl = $("topicFilter"), dateEl = $("dateFilter"), sortEl = $("sortBy");
  var presetsEl = $("scopePresets"), chipsEl = $("scopeChips");
  var viewGroupedEl = $("viewGrouped"), viewFlatEl = $("viewFlat");
  var toggleAllEl = $("toggleAllGroups"), resetEl = $("resetFilters");
  var resultsEl = $("results"), countEl = $("count");

  var TYPE_LABEL = {
    kmle: "KMLE", usmle: "USMLE", imaging: "영상", concept: "정리본",
    paper: "논문", basic: "기초의학", disease: "질환", drug: "약물",
    ailab: "AI랩", lesion: "3D 병변", genomics: "유전체학"
  };
  var SCOPE_META = {
    lesion: { label: "3D 병변", icon: "🧊" },
    concept: { label: "정리본", icon: "📖" },
    basic: { label: "기초의학", icon: "🧬" },
    kmle: { label: "KMLE", icon: "🧠" },
    imaging: { label: "영상", icon: "🩻" },
    usmle: { label: "USMLE", icon: "🩺" },
    paper: "paper",
    ailab: { label: "AI랩", icon: "🤖" },
    genomics: { label: "유전체학", icon: "🔬" },
    disease: { label: "질환", icon: "🏥" },
    drug: { label: "약물", icon: "💊" }
  };
  SCOPE_META.paper = { label: "논문", icon: "📄" };

  var SCOPE_ORDER = ["lesion", "concept", "basic", "kmle", "imaging", "usmle", "paper", "ailab", "genomics", "disease", "drug"];
  var PRESETS = {
    all: null,
    study: ["lesion", "concept", "basic", "genomics"],
    questions: ["kmle", "imaging", "usmle"],
    papers: ["paper"],
    ailab: ["ailab"]
  };

  var availableScopes = [];
  var seenTypes = {};
  DOCS.forEach(function (d) { if (d && d.type) seenTypes[d.type] = (seenTypes[d.type] || 0) + 1; });
  SCOPE_ORDER.forEach(function (t) { if (seenTypes[t]) availableScopes.push(t); });
  Object.keys(seenTypes).forEach(function (t) { if (availableScopes.indexOf(t) === -1) availableScopes.push(t); });

  var activeScopes = new Set(availableScopes);
  var viewMode = "grouped";   // "grouped" | "flat"
  var groupCaps = {};
  var groupSubtopic = {};
  var groupClosed = {};
  var flatCap = 40;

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
    if (d.type === "ailab" && String(d.id).indexOf("ailab-basics-") === 0) return { href: "ailab-basics.html#" + id, label: "🧪 AI 기초 실험실에서 열기 →" };
    if (d.type === "ailab" && String(d.id).indexOf("paper-prep-") === 0) return { href: "research.html#" + id, label: "🏆 논문 준비에서 열기 →" };
    if (d.type === "ailab") return { href: "ailab.html#card-" + id, label: "🤖 AI랩 열기 →" };
    if (d.type === "genomics") return { href: "genomics.html#" + id, label: "🔬 유전체학에서 열기 →" };
    if (d.type === "reasoning") return { href: "constellation.html#node=" + id, label: "🌌 지식 성좌에서 열기 →" };
    if (d.type === "lesion") return { href: "atlas3d.html#lesion=" + id, label: "🧊 3D 병변 보기 →" };
    return null;
  }

  function kstToday() {
    try { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function cutoffIso(days) {
    if (!days || days <= 0) return "";
    var base = Date.parse(kstToday() + "T00:00:00Z");
    return new Date(base - days * 86400000).toISOString().slice(0, 10);
  }

  function highlight(text, terms) {
    var out = esc(text);
    terms.forEach(function (term) {
      if (!term) return;
      var re = new RegExp("(" + term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
      out = out.replace(re, "<mark>$1</mark>");
    });
    return out;
  }

  function scoreDoc(d, terms, rawQ) {
    if (!terms.length) return 0;
    var hay = (d.text || "").toLowerCase();
    for (var i = 0; i < terms.length; i++) {
      if (hay.indexOf(terms[i]) === -1) return -1;
    }
    var title = (d.subtopic || "").toLowerCase();
    var topic = (d.topic || "").toLowerCase();
    var tags = (d.tags || []).join(" ").toLowerCase();
    var score = 1;
    if (rawQ && title.indexOf(rawQ) !== -1) score += 12;
    if (rawQ && topic.indexOf(rawQ) !== -1) score += 6;
    terms.forEach(function (t) {
      if (title.indexOf(t) !== -1) score += 6;
      if (topic.indexOf(t) !== -1) score += 4;
      if (tags.indexOf(t) !== -1) score += 3;
      if ((d.id || "").toLowerCase().indexOf(t) !== -1) score += 2;
    });
    return score;
  }

  function sortDocs(arr, scores, mode) {
    return arr.slice().sort(function (a, b) {
      if (mode === "date") {
        return (b.date || "").localeCompare(a.date || "") || (scores.get(b) - scores.get(a));
      }
      if (mode === "topic") {
        return (a.topic || "zzz").localeCompare(b.topic || "zzz", "ko")
          || (scores.get(b) - scores.get(a))
          || (b.date || "").localeCompare(a.date || "");
      }
      var ds = (scores.get(b) || 0) - (scores.get(a) || 0);
      if (ds) return ds;
      return (b.date || "").localeCompare(a.date || "");
    });
  }

  // ── URL 동기화 ─────────────────────────────────────────────
  function applyUrlParams() {
    var p = new URLSearchParams(location.search);
    if (p.get("q")) qEl.value = p.get("q");
    var sc = p.get("scope");
    if (sc) {
      var list = sc.split(",").filter(function (x) { return availableScopes.indexOf(x) !== -1; });
      if (list.length) activeScopes = new Set(list);
    }
    if (p.get("topic") && topicEl) topicEl.dataset.pending = p.get("topic");
    if (p.get("days") && dateEl && [].some.call(dateEl.options, function (o) { return o.value === p.get("days"); })) {
      dateEl.value = p.get("days");
    }
    if (p.get("sort") && sortEl && [].some.call(sortEl.options, function (o) { return o.value === p.get("sort"); })) {
      sortEl.value = p.get("sort");
    }
    if (p.get("view") === "flat") viewMode = "flat";
  }

  function syncUrl() {
    try {
      var p = new URLSearchParams();
      var q = (qEl.value || "").trim();
      if (q) p.set("q", q);
      if (activeScopes.size && activeScopes.size < availableScopes.length) {
        p.set("scope", availableScopes.filter(function (s) { return activeScopes.has(s); }).join(","));
      }
      if (topicEl.value !== "__ALL__") p.set("topic", topicEl.value);
      if (dateEl.value !== "0") p.set("days", dateEl.value);
      if (sortEl.value !== "rel") p.set("sort", sortEl.value);
      if (viewMode !== "grouped") p.set("view", viewMode);
      var qs = p.toString();
      history.replaceState(null, "", qs ? ("?" + qs) : location.pathname);
    } catch (e) { /* 무시 */ }
  }

  // ── 범위 프리셋 · 칩 ──────────────────────────────────────
  function setPreset(key) {
    if (key === "all" || !PRESETS[key]) activeScopes = new Set(availableScopes);
    else {
      var arr = PRESETS[key].filter(function (t) { return availableScopes.indexOf(t) !== -1; });
      activeScopes = new Set(arr.length ? arr : availableScopes);
    }
    groupCaps = {};
    flatCap = 40;
    render();
  }

  function matchesPreset(key) {
    if (key === "all") return activeScopes.size === availableScopes.length;
    var arr = (PRESETS[key] || []).filter(function (t) { return availableScopes.indexOf(t) !== -1; });
    return arr.length > 0 && activeScopes.size === arr.length && arr.every(function (t) { return activeScopes.has(t); });
  }

  function paintScopeControls(countsByType) {
    Array.prototype.forEach.call(presetsEl.querySelectorAll("[data-preset]"), function (b) {
      var on = matchesPreset(b.getAttribute("data-preset"));
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    });
    var scopeCount = $("scopeCount");
    if (scopeCount) scopeCount.textContent = activeScopes.size + " / " + availableScopes.length;
    chipsEl.innerHTML = availableScopes.map(function (t) {
      var meta = SCOPE_META[t] || { label: TYPE_LABEL[t] || t, icon: "•" };
      var on = activeScopes.has(t);
      var cnt = countsByType[t] || 0;
      return '<button type="button" class="chip' + (on ? " on" : "") + '" data-scope="' + esc(t) + '" aria-pressed="' + on + '">'
        + esc(meta.label) + ' <span class="chip-n">' + cnt + "</span></button>";
    }).join("");
    viewGroupedEl.classList.toggle("on", viewMode === "grouped");
    viewGroupedEl.setAttribute("aria-pressed", String(viewMode === "grouped"));
    viewFlatEl.classList.toggle("on", viewMode === "flat");
    viewFlatEl.setAttribute("aria-pressed", String(viewMode === "flat"));
    toggleAllEl.hidden = viewMode !== "grouped";
  }

  // ── 대시보드 (학습·약점 / 콘텐츠 현황) ────────────────────────
  function renderDashboard() {
    if (window.MEDKOS_ANALYTICS && $("dashAnalytics")) {
      window.MEDKOS_ANALYTICS.render($("dashAnalytics"));
      // 학습 기록이 IndexedDB 에서 아직 안 올라왔으면(learn-store.js) 올라온 뒤 한 번 더 그린다
      var LS = window.MEDKOS_LEARN_STORE;
      if (LS && LS.on && LS.isReady && !LS.isReady()) {
        LS.on(function (what) { if (what === "loaded") window.MEDKOS_ANALYTICS.render($("dashAnalytics")); });
      }
    }
    var totalAll = (STATS.total || (IDX.docs || []).length) + LESION_DOCS.length;
    $("dashTotal").textContent = "· 총 " + totalAll + "개";

    var byType = Object.assign({}, STATS.byType || {});
    if (LESION_DOCS.length) byType.lesion = LESION_DOCS.length;
    var maxType = Math.max.apply(null, Object.keys(byType).map(function (k) { return byType[k]; }).concat([1]));
    $("dashTypes").innerHTML = Object.keys(byType).sort(function (a, b) { return byType[b] - byType[a]; })
      .map(function (t) {
        var n = byType[t], pct = Math.round((n / maxType) * 100);
        return '<button class="dash-type" data-type="' + esc(t) + '" title="이 범위만 보기">'
          + '<span class="dt-label">' + esc(TYPE_LABEL[t] || t) + "</span>"
          + '<span class="dt-bar"><span style="width:' + pct + '%"></span></span>'
          + '<span class="dt-n">' + n + "</span></button>";
      }).join("");

    var byTopic = STATS.byTopic || {};
    $("dashTopics").innerHTML = Object.keys(byTopic).slice(0, 14).map(function (t) {
      return '<button class="chip" data-topic="' + esc(t) + '">' + esc(t)
        + ' <span class="chip-n">' + byTopic[t] + "</span></button>";
    }).join("") || '<span class="muted">주제 없음</span>';

    var conf = STATS.byConfidence || {};
    var confStr = Object.keys(conf).sort().map(function (c) { return c + " " + conf[c]; }).join(" · ");
    $("dashMeta").textContent = "신뢰도: " + (confStr || "-")
      + "  ·  태그 " + (STATS.tagCount || 0) + "종  ·  색인 생성 " + (IDX.generated || "-");

    Array.prototype.forEach.call(document.querySelectorAll(".dash-type"), function (b) {
      b.addEventListener("click", function () {
        var t = b.getAttribute("data-type");
        if (availableScopes.indexOf(t) !== -1) activeScopes = new Set([t]);
        groupCaps = {};
        render();
        scrollToResults();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("#dashTopics .chip"), function (b) {
      b.addEventListener("click", function () {
        topicEl.value = b.getAttribute("data-topic");
        groupCaps = {};
        render();
        scrollToResults();
      });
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

  function fillTopics() {
    var byTopic = {};
    DOCS.forEach(function (d) { if (d && d.topic) byTopic[d.topic] = (byTopic[d.topic] || 0) + 1; });
    Object.keys(byTopic).sort(function (a, b) { return a.localeCompare(b, "ko"); }).forEach(function (t) {
      var o = document.createElement("option");
      o.value = t; o.textContent = t + " (" + byTopic[t] + ")";
      topicEl.appendChild(o);
    });
    if (topicEl.dataset.pending) {
      var p = topicEl.dataset.pending;
      if ([].some.call(topicEl.options, function (o) { return o.value === p; })) topicEl.value = p;
      delete topicEl.dataset.pending;
    }
  }

  function rowHtml(d, terms, showTypePill) {
    var tag = TYPE_LABEL[d.type] || d.type;
    var sub = d.subtopic ? " · " + highlight(d.subtopic, terms) : "";
    var title = highlight(d.topic || "?", terms) + sub;
    var snippet = d.snippet ? highlight(d.snippet, terms) : "";
    var app = inAppLink(d);
    var url = blobUrl(d.path);
    var act = [];
    if (app) act.push('<a class="pill" href="' + app.href + '">' + esc(app.label) + "</a>");
    if (url) act.push('<a class="plink muted" href="' + url + '" target="_blank" rel="noopener">원본 .md ↗</a>');

    return '<div class="sr-item">'
      + '<div class="sr-imain">'
      + '<div class="sr-itop">'
      + (showTypePill ? '<span class="pill">' + esc(tag) + "</span>" : "")
      + '<span class="sr-ititle">' + title + "</span>"
      + '<span class="rid">' + esc(d.id) + "</span>"
      + (d.confidence ? '<span class="pill conf-' + esc(d.confidence) + '">' + esc(d.confidence) + "</span>" : "")
      + "</div>"
      + (snippet ? '<div class="sr-isnip">' + snippet + (d.snippet.length >= 240 ? "…" : "") + "</div>" : "")
      + '<div class="sr-imeta muted small">' + esc(d.date || "") + (d.source ? " · " + esc(d.source) : "") + "</div>"
      + "</div>"
      + (act.length ? '<div class="sr-iact">' + act.join("") + "</div>" : "")
      + "</div>";
  }

  function renderGrouped(byType, scores, terms, hasFilter) {
    var order = SCOPE_ORDER.filter(function (t) { return activeScopes.has(t) && byType[t] && byType[t].length; });
    if (!order.length) return '<p class="empty">조건에 맞는 자료가 없습니다. 범위 칩이나 필터를 넓혀 보세요.</p>';
    var solo = activeScopes.size === 1;
    var defaultCap = solo ? 20 : (hasFilter ? 5 : 3);
    var sortMode = sortEl.value;

    return order.map(function (t, gIdx) {
      var meta = SCOPE_META[t] || { label: TYPE_LABEL[t] || t, icon: "•" };
      var allDocs = sortDocs(byType[t], scores, sortMode);

      // 그룹 안 주제 집계 (상위 8개 빠른 좁히기 칩)
      var topicCounts = {};
      allDocs.forEach(function (d) { if (d.topic) topicCounts[d.topic] = (topicCounts[d.topic] || 0) + 1; });
      var subTopics = Object.keys(topicCounts).sort(function (a, b) { return topicCounts[b] - topicCounts[a] || a.localeCompare(b, "ko"); });
      var curSub = groupSubtopic[t] || "__ALL__";
      if (curSub !== "__ALL__" && !topicCounts[curSub]) { curSub = "__ALL__"; delete groupSubtopic[t]; }
      var filtered = curSub === "__ALL__" ? allDocs : allDocs.filter(function (d) { return d.topic === curSub; });

      var cap = groupCaps[t] || defaultCap;
      var shown = filtered.slice(0, cap);
      var rest = filtered.length - shown.length;
      var defaultOpen = (terms.length > 0 || solo || gIdx < 2);
      var isOpen = Object.prototype.hasOwnProperty.call(groupClosed, t) ? !groupClosed[t] : defaultOpen;
      var openAttr = isOpen ? " open" : "";

      var subChips = subTopics.length > 1
        ? '<div class="sr-gtopics">'
          + '<button type="button" class="chip small' + (curSub === "__ALL__" ? " on" : "") + '" data-gsub="' + esc(t) + ':__ALL__">전체 ' + allDocs.length + "</button>"
          + subTopics.slice(0, 8).map(function (tp) {
            return '<button type="button" class="chip small' + (curSub === tp ? " on" : "") + '" data-gsub="' + esc(t) + ":" + esc(tp) + '">'
              + esc(tp) + " " + topicCounts[tp] + "</button>";
          }).join("") + "</div>"
        : "";

      var bodyHtml = "";
      if (sortMode === "topic") {
        var curH = null;
        shown.forEach(function (d) {
          var tp = d.topic || "기타";
          if (tp !== curH) {
            curH = tp;
            bodyHtml += '<h4 class="sr-subh">' + esc(tp) + ' <span class="muted small">(' + (topicCounts[tp] || 0) + ")</span></h4>";
          }
          bodyHtml += rowHtml(d, terms, false);
        });
      } else {
        bodyHtml = shown.map(function (d) { return rowHtml(d, terms, false); }).join("");
      }

      var moreHtml = rest > 0
        ? '<div class="sr-more">'
          + '<button type="button" class="small" data-more="' + esc(t) + '">더 보기 (+' + Math.min(15, rest) + "건 · 남은 " + rest + "건)</button>"
          + (!solo ? '<button type="button" class="small" data-solo="' + esc(t) + '">이 범위만 집중 보기 →</button>' : "")
          + "</div>"
        : "";

      return '<details class="sr-group" data-gscope="' + esc(t) + '"' + openAttr + ">"
        + '<summary class="sr-ghead">'
        + '<span class="sr-gtitle">' + meta.icon + " " + esc(meta.label) + ' <span class="pill">' + filtered.length + "건</span></span>"
        + (!solo ? '<button type="button" class="small sr-solo" data-solo="' + esc(t) + '">이 범위만</button>' : "")
        + "</summary>"
        + subChips
        + '<div class="sr-items">' + bodyHtml + "</div>"
        + moreHtml
        + "</details>";
    }).join("");
  }

  function renderFlat(docs, scores, terms) {
    if (!docs.length) return '<p class="empty">일치하는 문서가 없습니다.</p>';
    var sorted = sortDocs(docs, scores, sortEl.value);
    var shown = sorted.slice(0, flatCap);
    var rest = sorted.length - shown.length;
    var out = '<div class="sr-items">' + shown.map(function (d) { return rowHtml(d, terms, true); }).join("") + "</div>";
    if (rest > 0) {
      out += '<div class="sr-more"><button type="button" class="small" data-flat-more="1">더 보기 (+' + Math.min(40, rest) + "건 · 남은 " + rest + "건)</button></div>";
    }
    return out;
  }

  function render() {
    var rawQ = (qEl.value || "").trim().toLowerCase();
    var terms = rawQ ? rawQ.split(/\s+/) : [];
    var topic = topicEl.value;
    var days = Number(dateEl.value) || 0;
    var cut = cutoffIso(days);

    // 1) 검색어·주제·기간 조건까지 적용해 범위별 건수 계산 (범위 칩에도 실시간 건수 표시)
    var baseByType = {};
    var scores = new Map();
    DOCS.forEach(function (d) {
      if (topic !== "__ALL__" && d.topic !== topic) return;
      if (cut && (!d.date || d.date < cut)) return;
      var sc = scoreDoc(d, terms, rawQ);
      if (sc < 0) return;
      scores.set(d, sc);
      (baseByType[d.type] = baseByType[d.type] || []).push(d);
    });

    var countsByType = {};
    var selectedDocs = [];
    Object.keys(baseByType).forEach(function (t) {
      countsByType[t] = baseByType[t].length;
      if (activeScopes.has(t)) Array.prototype.push.apply(selectedDocs, baseByType[t]);
    });

    paintScopeControls(countsByType);
    syncUrl();

    var hasFilter = !!(rawQ || topic !== "__ALL__" || days > 0);
    var scopeSummary = activeScopes.size === availableScopes.length
      ? "전체 범위"
      : availableScopes.filter(function (s) { return activeScopes.has(s); })
        .map(function (s) { return (SCOPE_META[s] && SCOPE_META[s].label) || s; }).join("·");

    countEl.innerHTML = esc(selectedDocs.length + "건")
      + " · " + esc(scopeSummary)
      + (rawQ ? ' · "' + esc(rawQ) + '"' : "")
      + (topic !== "__ALL__" ? " · " + esc(topic) : "")
      + (days ? " · 최근 " + days + "일" : "");

    resultsEl.innerHTML = viewMode === "grouped"
      ? renderGrouped(baseByType, scores, terms, hasFilter)
      : renderFlat(selectedDocs, scores, terms);
  }

  // ── 이벤트 바인딩 ──────────────────────────────────────────
  presetsEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-preset]");
    if (b) setPreset(b.getAttribute("data-preset"));
  });

  chipsEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-scope]");
    if (!b) return;
    var s = b.getAttribute("data-scope");
    if (activeScopes.size === availableScopes.length) {
      activeScopes = new Set([s]);
    } else if (activeScopes.has(s)) {
      if (activeScopes.size === 1) activeScopes = new Set(availableScopes);
      else activeScopes.delete(s);
    } else {
      activeScopes.add(s);
    }
    groupCaps = {};
    flatCap = 40;
    render();
  });

  resultsEl.addEventListener("click", function (e) {
    var solo = e.target.closest("[data-solo]");
    if (solo) {
      e.preventDefault();
      e.stopPropagation();
      var s = solo.getAttribute("data-solo");
      activeScopes = new Set([s]);
      delete groupClosed[s];
      groupCaps[s] = 30;
      render();
      return;
    }
    var more = e.target.closest("[data-more]");
    if (more) {
      var ms = more.getAttribute("data-more");
      groupCaps[ms] = (groupCaps[ms] || 5) + 15;
      render();
      return;
    }
    var sub = e.target.closest("[data-gsub]");
    if (sub) {
      var val = sub.getAttribute("data-gsub");
      var sep = val.indexOf(":");
      var gt = val.slice(0, sep), tp = val.slice(sep + 1);
      if (tp === "__ALL__") delete groupSubtopic[gt];
      else groupSubtopic[gt] = tp;
      groupCaps[gt] = 20;
      render();
      return;
    }
    if (e.target.closest("[data-flat-more]")) {
      flatCap += 40;
      render();
    }
  });

  resultsEl.addEventListener("toggle", function (e) {
    var det = e.target;
    if (det && det.classList && det.classList.contains("sr-group")) {
      var gs = det.getAttribute("data-gscope");
      if (gs) groupClosed[gs] = !det.open;
    }
  }, true);

  viewGroupedEl.addEventListener("click", function () { viewMode = "grouped"; render(); });
  viewFlatEl.addEventListener("click", function () { viewMode = "flat"; render(); });

  toggleAllEl.addEventListener("click", function () {
    var groups = resultsEl.querySelectorAll(".sr-group");
    var anyOpen = [].some.call(groups, function (g) { return g.open; });
    [].forEach.call(groups, function (g) {
      g.open = !anyOpen;
      var gs = g.getAttribute("data-gscope");
      if (gs) groupClosed[gs] = anyOpen;
    });
  });

  resetEl.addEventListener("click", function () {
    qEl.value = "";
    topicEl.value = "__ALL__";
    dateEl.value = "0";
    sortEl.value = "rel";
    activeScopes = new Set(availableScopes);
    viewMode = "grouped";
    groupCaps = {};
    groupSubtopic = {};
    groupClosed = {};
    flatCap = 40;
    render();
  });

  var timer;
  qEl.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { groupCaps = {}; flatCap = 40; render(); }, 150);
  });
  topicEl.addEventListener("change", function () { groupCaps = {}; flatCap = 40; render(); });
  dateEl.addEventListener("change", function () { groupCaps = {}; flatCap = 40; render(); });
  sortEl.addEventListener("change", render);

  renderDashboard();
  fillTopics();
  applyUrlParams();
  render();
})();
