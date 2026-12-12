/* 의학 지식망과 시험 복습의 경계. 원본 번들과 학습 기록을 변경하지 않는다. */
var MEDKOS_CZ_RESEARCH = (function () {
  "use strict";
  /* <cz-research-core> */
  var layerNames = ["분자·구조/유전체", "기초 기전", "임상 정리본", "근거 논문", "수학·AI/연구 트랙"];
  var layerIndex = { structbio: 0, genomics: 0, basic: 1, concept: 2, paper: 3, math: 4, prep: 4 };
  var groupNames = ["정리본 ↔ 논문", "기초 기전 뿌리", "유전체·구조생물학", "유사 논문", "수학·추론", "임상 단원"];
  function byId(a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; }
  function byYear(a, b) { return (a.year || Infinity) - (b.year || Infinity) || byId(a, b); }
  function edgeGroup(a, b, rel) {
    if (rel === "sim") return 3;
    if (rel === "root" || rel === "shared-root") return 1;
    if (rel === "same-disease") return 5;
    if (rel === "lens") return 4;
    var kinds = [a.kind, b.kind];
    if (kinds.includes("structbio") || kinds.includes("genomics")) return 2;
    if (kinds.includes("paper") && (kinds.includes("concept") || kinds.includes("basic"))) return 0;
    return 4;
  }

  // 전체 그래프를 먼저 자른다. 검색·인스펙터·최단 경로·3D가 같은 노드와 선을 쓴다.
  function inYear(n, year) {
    return n.kind !== "paper" || year == null || (Number.isInteger(n.year) && n.year <= year);
  }
  function studyNeighbors(data, weakIds) {
    var weak = new Set(weakIds), ids = new Set(weakIds);
    var by = new Map(data.nodes.map(function (n) { return [n.id, n]; }));
    data.edges.forEach(function (e) {
      if (e.kind !== "fact") return;
      var n = by.get(weak.has(e.a) ? e.b : weak.has(e.b) ? e.a : "");
      if (n && (n.kind === "basic" || n.kind === "paper" || (n.kind === "structbio" && n.sub === "case"))) ids.add(n.id);
    });
    return ids;
  }
  function projectGraph(data, state, review) {
    var study = state.scope === "study", expand = !study && state.expand;
    var ids = new Set(), linked = new Set();
    data.nodes.forEach(function (n) {
      if (study) {
        if (n.kind === "concept" || n.kind === "basic" || review.has(n.id)) ids.add(n.id);
      } else if (inYear(n, state.year) && (expand || (layerIndex[n.kind] != null && n.kind !== "prep") || n.kind === "lens")) {
        ids.add(n.id);
      }
    });
    var edges = data.edges.filter(function (e) {
      if (!ids.has(e.a) || !ids.has(e.b)) return false;
      if (e.kind !== "fact" && !expand) return false;
      if (study && e.rel === "sim") return false;
      linked.add(e.a); linked.add(e.b);
      return true;
    });
    var nodes = data.nodes.filter(function (n) {
      if (!ids.has(n.id)) return false;
      // 확정 보기에서는 linked에 사실 연결만, 가설 확장에서는 명시된 추론 연결도 담긴다.
      return n.kind !== "paper" || study || state.isolated || linked.has(n.id);
    });
    return { nodes: nodes, edges: edges };
  }
  function yearRange(nodes) {
    var years = nodes.filter(function (n) { return n.kind === "paper" && Number.isInteger(n.year); })
      .map(function (n) { return n.year; });
    return years.length ? { min: Math.min.apply(null, years), max: Math.max.apply(null, years) } : null;
  }
  // 논문 사이의 선은 두 논문이 모두 발표된 해부터 그릴 수 있다.
  function playbackYears(data, state) {
    var graph = projectGraph(data, { scope:"research", expand:state.expand, isolated:state.isolated });
    var dates = new Map(), years = new Set();
    graph.nodes.forEach(function (n) {
      if (n.kind !== "paper") return;
      dates.set(n.id, n.year);
      if (state.isolated && Number.isInteger(n.year)) years.add(n.year);
    });
    graph.edges.forEach(function (e) {
      var a = dates.get(e.a), b = dates.get(e.b);
      if ((dates.has(e.a) && !Number.isInteger(a)) || (dates.has(e.b) && !Number.isInteger(b))) return;
      if (a || b) years.add(Math.max(a || 0, b || 0));
    });
    return Array.from(years).sort(function (a, b) { return a - b; });
  }
  function factIndex(data, year) {
    var by = new Map(), adj = new Map();
    data.nodes.forEach(function (n) {
      if (!inYear(n, year)) return;
      by.set(n.id, n);
      adj.set(n.id, []);
    });
    var edges = data.edges.filter(function (e) {
      if (e.kind !== "fact" || !by.has(e.a) || !by.has(e.b)) return false;
      adj.get(e.a).push({ node:by.get(e.b), edge:e });
      adj.get(e.b).push({ node:by.get(e.a), edge:e });
      return true;
    });
    return { by:by, adj:adj, edges:edges };
  }
  function layerCounts(nodes) {
    var counts = layerNames.map(function () { return 0; });
    nodes.forEach(function (n) {
      var i = layerIndex[n.kind];
      if (i != null) counts[i]++;
    });
    return counts;
  }
  // 여러 출발점을 한꺼번에 탐색해 순환·중복 연결이 있어도 이웃을 한 번만 센다.
  function coverage(index, seeds) {
    var seen = new Set(seeds), frontier = Array.from(seen), found = [];
    for (var depth = 0; depth < 2; depth++) {
      var next = [];
      frontier.forEach(function (id) {
        (index.adj.get(id) || []).forEach(function (link) {
          if (seen.has(link.node.id)) return;
          seen.add(link.node.id);
          next.push(link.node.id);
          found.push(link.node);
        });
      });
      frontier = next;
    }
    return layerCounts(found);
  }
  function chronology(index, id) {
    var papers = new Map();
    (index.adj.get(id) || []).forEach(function (link) {
      var n = link.node;
      if (n.kind !== "paper") return;
      if (!papers.has(n.id)) papers.set(n.id, { node:n, reasons:[] });
      papers.get(n.id).reasons.push(link.edge.why);
    });
    return Array.from(papers.values()).sort(function (a,b) { return byYear(a.node,b.node); });
  }
  function paperInfo(n) {
    return (n.year ? n.year + "년" : "발행연도 미상") + (n.landmark ? " · ⭐ 랜드마크" : "") +
      (n.citations == null ? " · 인용 수 미상" : " · 인용 " + n.citations + "회");
  }

  // 바구니에는 원본 카드 id만 보관한다. 연결과 지표는 매번 새 번들에서 읽는다.
  var limit = 10;
  function cleanBasket(raw, catalog) {
    return Array.from(new Set(Array.isArray(raw) ? raw : [])).filter(function (id) {
      return catalog.has(id);
    }).slice(0, limit);
  }
  function addBasket(current, ids, catalog) {
    if (ids.some(function (id) { return !catalog.has(id); })) return { error:"저장소 카드만 담을 수 있습니다. 개인 가지와 자유 주제는 제외해 주세요." };
    var merged = Array.from(new Set(current.concat(ids)));
    if (merged.length > limit) return { error:"바구니는 10개까지 담을 수 있습니다. 경로에서 필요한 카드만 골라 주세요." };
    return { ids:merged, added:merged.length - current.length };
  }
  function isMap(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function transfer(state, track, cards, now) {
    if (!track || track.kind !== "prep" || !isMap(state) || (state.papers != null && !isMap(state.papers))) return null;
    var tid = track.id, papers = Object.assign({}, state.papers);
    if (papers[tid] != null && !isMap(papers[tid])) return null;
    var saved = Object.assign({}, papers[tid]), added = [];
    cards.forEach(function (n) {
      if (n.kind !== "paper" || saved[n.id]) return;
      saved[n.id] = { id:n.id, title:n.title, date:n.date || "", note:"", added:now };
      added.push(n.id);
    });
    if (!added.length) return { state:state, added:added };
    papers[tid] = saved;
    var count = Object.keys(papers).reduce(function (n, key) {
      return n + (isMap(papers[key]) ? Object.keys(papers[key]).length : 0);
    }, 0);
    var meta = Object.assign({}, state.meta, { paperCount:count, updated:now });
    return { state:Object.assign({ checks:{}, draft:{}, active:"" }, state, { papers:papers, meta:meta }), added:added };
  }
  function gaps(counts) {
    return layerNames.filter(function (_, i) { return !counts[i]; }).join(" · ") || "없음";
  }
  function briefing(index, ids) {
    var cards = cleanBasket(ids, index.by).map(function (id) { return index.by.get(id); });
    var selected = new Set(cards.map(function (n) { return n.id; }));
    var papers = cards.filter(function (n) { return n.kind === "paper"; }).sort(byYear);
    var lines = ["[MedKOS 다중 근거 연구 브리핑]", "선택한 카드 " + cards.length + "개"];
    cards.forEach(function (n) {
      lines.push("- [" + n.id + "] " + n.title + (n.kind === "reasoning" ? " (검증 전 추론)" : ""));
    });
    var edges = index.edges.filter(function (e) { return selected.has(e.a) && selected.has(e.b); });
    lines.push("", "카드 사이의 사실 연결 " + edges.length + "건");
    edges.forEach(function (e) { lines.push("- " + e.a + " ↔ " + e.b + " [" + e.rel + "] " + e.why); });
    lines.push("", "발행 연도순 논문 근거 " + papers.length + "편");
    papers.forEach(function (p) {
      lines.push("- " + paperInfo(p) + " · " + p.id + " · " + p.title +
        (p.pmid ? " · PMID " + p.pmid : "") + (p.doi ? " · DOI " + p.doi : ""));
    });
    var counts = layerCounts(cards), near = coverage(index, Array.from(selected));
    lines.push("", "바구니 안에 없는 층 — " + gaps(counts),
      "사실 연결을 한두 걸음 더 따라가도 비어 있는 층 — " + gaps(counts.map(function (n,i) { return n + near[i]; })),
      "", "위 카드와 연결 근거를 바탕으로 검증 가능한 연구 질문 하나, 필요한 비교군과 평가 지표, 추가로 검토할 자료를 제안해 주세요.",
      "제목·초록의 유사성은 문헌 탐색 단서입니다. 임상 결과 또는 인과관계로 해석하지 마세요.",
      "확인된 사실과 가설을 구분하고 원문 검토가 필요한 부분을 표시하세요. 없는 식별자나 수치를 만들지 마세요.");
    return lines.join("\n");
  }
  // 논문에서 출발해 유사 논문만 경유한다. 의학 카드에 닿으면 그 가지를 끝낸다.
  // 같은 길이의 후보는 원본 배열 순서와 무관하게 카드 id 순으로 고른다.
  function medicalPaths(index, start) {
    var first = index.by.get(start);
    if (!first || first.kind !== "paper") return [];
    var queue = [start], prev = new Map([[start, null]]), targets = [];
    for (var i = 0; i < queue.length && targets.length < 3; i++) {
      var current = queue[i];
      var links = index.adj.get(current).slice().sort(function (a,b) { return byId(a.node,b.node); });
      for (var j = 0; j < links.length && targets.length < 3; j++) {
        var link = links[j], n = link.node;
        if (prev.has(n.id)) continue;
        if (n.kind === "paper" && link.edge.rel === "sim") queue.push(n.id);
        else if (["concept","basic","genomics","structbio"].includes(n.kind)) targets.push(n.id);
        else continue;
        prev.set(n.id, { id:current, edge:link.edge });
      }
    }
    return targets.map(function (target) {
      var ids = [target], steps = [], p = prev.get(target);
      while (p) {
        ids.push(p.id); steps.push(p.edge);
        p = prev.get(p.id);
      }
      return { ids:ids.reverse(), steps:steps.reverse() };
    });
  }
  /* </cz-research-core> */
  return { medicalPaths:medicalPaths, yearRange:yearRange, playbackYears:playbackYears, factIndex:factIndex, coverage:coverage, chronology:chronology, paperInfo:paperInfo,
           cleanBasket:cleanBasket, addBasket:addBasket, transfer:transfer, briefing:briefing, gaps:gaps, layerCounts:layerCounts,
           projectGraph: projectGraph, studyNeighbors: studyNeighbors, edgeGroup: edgeGroup,
           groupNames: groupNames, layerNames: layerNames, byYear: byYear };
})();
