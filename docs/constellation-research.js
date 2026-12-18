/* 의학 지식망과 시험 복습의 경계. 원본 번들과 학습 기록을 변경하지 않는다. */
var MEDKOS_CZ_RESEARCH = (function () {
  "use strict";
  /* <cz-research-core> */
  var layerNames = ["분자·구조/유전체", "기초 기전", "임상 정리본", "근거 논문", "수학·AI/연구 트랙", "3D 해부·병변"];
  var medicalKinds = ["concept", "basic", "genomics", "structbio", "atlas"];
  var layerIndex = { structbio: 0, genomics: 0, basic: 1, concept: 2, paper: 3, math: 4, prep: 4, lab: 4, atlas: 5 };
  var groupNames = ["정리본 ↔ 논문", "기초 기전 뿌리", "유전체·구조생물학", "유사 논문", "수학·추론", "임상 단원", "3D 해부·병변"];
  function byId(a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; }
  function byYear(a, b) { return (a.year || Infinity) - (b.year || Infinity) || byId(a, b); }
  function edgeGroup(a, b, rel) {
    if (rel === "sim") return 3;
    if (rel === "root" || rel === "shared-root") return 1;
    if (rel === "same-disease") return 5;
    if (rel === "lens") return 4;
    var kinds = [a.kind, b.kind];
    if (kinds.includes("atlas")) return 6;
    if (kinds.includes("structbio") || kinds.includes("genomics")) return 2;
    if (kinds.includes("paper") && (kinds.includes("concept") || kinds.includes("basic"))) return 0;
    return 4;
  }

  // 전체 그래프를 먼저 자른다. 검색·인스펙터·최단 경로·3D가 같은 노드와 선을 쓴다.
  var studyLabels = { guideline:"Guideline", meta:"Meta", rct:"RCT", cohort:"Cohort", preclinical:"Preclinical", review:"Review", other:"미분류" };
  function designOf(n) {
    return Object.prototype.hasOwnProperty.call(studyLabels, n.studyType) ? n.studyType : "other";
  }
  function studyCounts(nodes) {
    var counts = { guideline:0, meta:0, rct:0, cohort:0, preclinical:0, review:0, other:0 };
    nodes.forEach(function (n) { if (n.kind === "paper") counts[designOf(n)]++; });
    return counts;
  }
  function inYear(n, year, design) {
    return n.kind !== "paper" || ((!design || design === "all" || design === designOf(n)) &&
      (year == null || (Number.isInteger(n.year) && n.year <= year)));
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
    var principle = !study && state.principle;
    var ids = new Set(), linked = new Set();
    data.nodes.forEach(function (n) {
      if (study) {
        if (n.kind === "concept" || n.kind === "basic" || review.has(n.id)) ids.add(n.id);
      } else if (inYear(n, state.year, state.design) && (expand || (layerIndex[n.kind] != null && n.kind !== "prep" && n.kind !== "lab") || n.kind === "lens")) {
        ids.add(n.id);
      }
    });
    var edges = data.edges.filter(function (e) {
      if (!ids.has(e.a) || !ids.has(e.b)) return false;
      if (e.kind !== "fact" && !(e.kind === "hypothesis" && (expand || (principle && e.rel === "principle")))) return false;
      if (study && e.rel === "sim") return false;
      linked.add(e.a); linked.add(e.b);
      return true;
    });
    var nodes = data.nodes.filter(function (n) {
      if (!ids.has(n.id)) return false;
      // 선택한 범위의 선만 고립 여부를 결정한다. 원리 다리는 사실 색인에 포함하지 않는다.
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
    var graph = projectGraph(data, { scope:"research", expand:state.expand, principle:state.principle, isolated:state.isolated, design:state.design });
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
  function factIndex(data, year, design) {
    var by = new Map(), adj = new Map(), hypAdj = new Map(), hasAtlas = false;
    data.nodes.forEach(function (n) {
      if (!inYear(n, year, design)) return;
      by.set(n.id, n);
      if (n.kind === "atlas") hasAtlas = true;
      adj.set(n.id, []);
    });
    var edges = data.edges.filter(function (e) {
      if (!by.has(e.a) || !by.has(e.b)) return false;
      var target = e.kind === "fact" ? adj : e.kind === "hypothesis" ? hypAdj : null;
      if (!target) return false;
      if (!target.has(e.a)) target.set(e.a, []);
      if (!target.has(e.b)) target.set(e.b, []);
      target.get(e.a).push({ node:by.get(e.b), edge:e });
      target.get(e.b).push({ node:by.get(e.a), edge:e });
      return target === adj;
    });
    return { by:by, adj:adj, edges:edges, hasAtlas:hasAtlas, hypAdj:hypAdj };
  }
  var chainNames = ["수학·정량 원리", "분자·구조·유전체", "기초 기전", "임상·해부", "근거 논문"];
  var chainLayer = { lens:0, math:0, structbio:1, genomics:1, basic:2, concept:3, atlas:3, paper:4 };
  var designRank = ["guideline","meta","rct","cohort","preclinical","review","other"];
  function compareText(a,b) { return a < b ? -1 : a > b ? 1 : 0; }
  function routeOrder(a,b) {
    return Number(a.hyp)-Number(b.hyp) || a.hops-b.hops || compareText(a.key,b.key);
  }
  // 두 걸음 안에서 사실 경로를 우선한다. 층은 발견한 자료의 분류이며 인접한 층끼리의 인과를 뜻하지 않는다.
  function translationalChain(index, startId, opts) {
    var layers = chainNames.map(function (name) { return { name:name, items:[] }; });
    if (!index.by.has(startId)) return layers;
    var start = { id:startId, node:index.by.get(startId), ids:[startId], steps:[], hops:0,
                  hyp:false, principle:false, key:"" };
    var best = new Map([[startId,start]]), queue = [start];
    for (var head = 0; head < queue.length; head++) {
      var row = queue[head];
      if (row.hops >= 2) continue;
      var links = index.adj.get(row.id) || [];
      if (opts && opts.includeHyp && index.hypAdj) links = links.concat(index.hypAdj.get(row.id) || []);
      links.forEach(function (link) {
        var node = link.node, e = link.edge;
        if (row.ids.includes(node.id) || (e.kind !== "fact" && !(opts && opts.includeHyp && e.kind === "hypothesis"))) return;
        var path = { id:node.id, node:node, ids:row.ids.concat(node.id), steps:row.steps.concat(e),
          hops:row.hops+1, hyp:row.hyp || e.kind === "hypothesis", principle:row.principle || e.rel === "principle",
          key:row.key + JSON.stringify([node.id,e.kind,e.rel,e.why,e.a,e.b]) };
        if (!best.has(node.id) || routeOrder(path,best.get(node.id)) < 0) best.set(node.id,path);
        if (path.hops < 2) queue.push(path);
      });
    }
    best.forEach(function (path) {
      var layer = layers[chainLayer[path.node.kind]];
      if (layer) layer.items.push(path);
    });
    layers.forEach(function (layer,i) {
      layer.items.sort(function (a,b) {
        return Number(a.hyp)-Number(b.hyp) ||
          (i === 4 ? designRank.indexOf(designOf(a.node))-designRank.indexOf(designOf(b.node)) : 0) ||
          a.hops-b.hops || byId(a,b);
      });
    });
    return layers;
  }
  function lensSpecialties(graph, lenses) {
    var index = factIndex(graph);
    return lenses.slice().sort(function (a,b) { return compareText(a.key,b.key); }).map(function (lens) {
      var groups = new Map(), id = "lens:" + lens.key, count = 0, hyp = 0;
      translationalChain(index,id,{ includeHyp:true }).slice(1).forEach(function (layer) {
        layer.items.forEach(function (path) {
          var topic = path.node.topic;
          if (!topic) return;
          var item = groups.get(topic) || { topic:topic, fact:0, hypothesis:0, count:0 };
          item.count++; count++;
          if (path.hyp) { item.hypothesis++; hyp++; } else item.fact++;
          groups.set(topic,item);
        });
      });
      var topics = Array.from(groups.values()).sort(function (a,b) { return b.count-a.count || compareText(a.topic,b.topic); });
      return { id:id, name:lens.ko, count:count, fact:count-hyp, hypothesis:hyp, topics:topics };
    });
  }

  // 정리본에서 명시한 한두 걸음만 사용한다. 유사도·단순 렌즈 일치·가설로 경로를 만들지 않는다.
  function learningTransferPaths(index, startId, posMap) {
    var start = index.by.get(startId), result = { paths:[], hubByTopic:[] };
    if (!start || !["basic","concept"].includes(start.kind)) return result;
    function adjacent(id, kind, rel) {
      var unique = new Map();
      (index.adj.get(id) || []).forEach(function (link) {
        var e = link.edge, prev = unique.get(link.node.id);
        if (link.node.kind !== kind || e.kind !== "fact" || e.rel !== rel) return;
        if (!prev || (compareText(e.why,prev.edge.why) || compareText(e.a,prev.edge.a)) < 0) unique.set(link.node.id,link);
      });
      return Array.from(unique.values()).sort(function (a,b) { return byId(a.node,b.node); });
    }
    function distanceTo(id) {
      if (!posMap) return null;
      var a = posMap.get(startId), b = posMap.get(id);
      var d = a && b ? Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]) : null;
      return Number.isFinite(d) ? d : null;
    }
    function route(node,ids,steps) {
      return { id:node.id, title:node.title, topic:node.topic, ids:ids, steps:steps,
               hops:steps.length, distance:distanceTo(node.id) };
    }
    if (start.kind === "basic") {
      var groups = new Map();
      adjacent(startId,"concept","root").forEach(function (link) {
        var n = link.node;
        if (!groups.has(n.topic)) groups.set(n.topic,[]);
        groups.get(n.topic).push(route(n,[startId,n.id],[link.edge]));
      });
      groups.forEach(function (items,topic) {
        items.sort(function (a,b) { return (a.distance ?? Number.MAX_VALUE)-(b.distance ?? Number.MAX_VALUE) || byId(a,b); });
        result.hubByTopic.push({ topic:topic, items:items });
      });
      result.hubByTopic.sort(function (a,b) { return b.items.length-a.items.length || compareText(a.topic,b.topic); });
      return result;
    }
    var targets = new Map();
    function target(node) {
      if (node.topic === start.topic || node.id === startId) return null;
      if (!targets.has(node.id)) targets.set(node.id,{ node:node, direct:null, roots:[], papers:[] });
      return targets.get(node.id);
    }
    adjacent(startId,"concept","link").forEach(function (link) {
      var t = target(link.node);
      if (t) t.direct = route(t.node,[startId,t.node.id],[link.edge]);
    });
    function via(kind,rel,field) {
      adjacent(startId,kind,rel).forEach(function (first) {
        var mid = first.node, links = adjacent(mid.id,"concept",rel);
        links.forEach(function (next) {
          var t = target(next.node);
          if (t) t[field].push({ mid:mid, weight:1/Math.log2(2+links.length),
            route:route(t.node,[startId,mid.id,t.node.id],[first.edge,next.edge]) });
        });
      });
    }
    via("basic","root","roots");
    via("paper","related","papers");
    var lenses = new Set(adjacent(startId,"lens","lens").map(function (l) { return l.node.id; }));
    targets.forEach(function (t) {
      var shared = adjacent(t.node.id,"lens","lens").filter(function (l) { return lenses.has(l.node.id); });
      var score = (t.direct ? 2 : 0) + t.roots.reduce(function (sum,r) { return sum+r.weight; },0) +
                  .5 * t.papers.length + .25 * shared.length;
      t.roots.sort(function (a,b) { return b.weight-a.weight || byId(a.mid,b.mid); });
      // 가장 짧은 직접 경로, 가장 특이한 기초 뿌리, 공유 논문 순으로 실제 강조할 길을 고른다.
      var best = t.direct || (t.roots[0] || t.papers[0]).route;
      var bonus = best.distance == null ? 0 : .25 / (1+best.distance/40);
      result.paths.push(Object.assign(best,{ score:Math.round((score+bonus)*1e6)/1e6, seeAlso:!!t.direct,
        viaRoots:t.roots.map(function (r) { return r.mid; }), sharedPapers:t.papers.length,
        sharedLenses:shared.map(function (l) { return l.node.id.slice(5); }) }));
    });
    result.paths.sort(function (a,b) { return b.score-a.score || a.hops-b.hops || byId(a,b); });
    return result;
  }

  // 기존 다섯 축의 순번은 고정한다. 병변이 있는 번들에서만 여섯 번째 축을 연다.
  function layerCounts(nodes, hasAtlas) {
    var counts = [0, 0, 0, 0, 0];
    if (hasAtlas || nodes.some(function (n) { return n.kind === "atlas"; })) counts.push(0);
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
    return layerCounts(found, index.hasAtlas);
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
      return typeof id === "string" && !!id.trim() && (!catalog || catalog.has(id));
    }).slice(0, limit);
  }
  function addBasket(current, ids, catalog) {
    if (ids.some(function (id) { return !catalog.has(id); })) return { error:"저장소 카드만 담을 수 있습니다. 개인 가지와 자유 주제는 제외해 주세요." };
    var merged = Array.from(new Set(current.concat(ids)));
    if (merged.length > limit) return { error:"바구니는 10개까지 담을 수 있습니다. 경로에서 필요한 카드만 골라 주세요." };
    return { ids:merged, added:merged.length - current.length };
  }
  function toggleBasket(current, id, catalog) {
    if (current.includes(id)) return { ids:current.filter(function (key) { return key !== id; }) };
    return addBasket(current, [id], catalog);
  }
  function isMap(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function papersByYear(cards) {
    return cards.filter(function (n) { return n.kind === "paper"; }).sort(byYear);
  }
  function line(s) { return s == null ? "" : String(s).replace(/[\r\n]+/g, " ").trim(); }
  function comparisonRows(cards) {
    var header = ["연도", "연구(저자·제목)", "저널", "설계", "표본(발췌)", "핵심 수치(발췌)", "PMID/DOI",
      "연구 대상", "관찰기간", "평가지표", "주요 결과", "한계 단서"];
    return [header].concat(papersByYear(cards).map(function (p) {
      var design = designOf(p), ids = [p.pmid && "PMID " + p.pmid, p.doi && "DOI " + p.doi];
      return [p.year, [p.authorsShort, p.title].filter(Boolean).join(" · "), p.sub,
        design !== "other" ? studyLabels[design] : "", p.sampleCue, p.statCue, ids.filter(Boolean).join(" / "),
        p.populationCue,p.followUpCue,p.endpointCue,p.outcomeCue,p.limitationsCue]
        .map(function (value) { return line(value) || "—"; });
    }));
  }
  function comparisonTableMd(cards) {
    var rows = comparisonRows(cards);
    if (rows.length === 1) return "";
    rows.splice(1, 0, rows[0].map(function () { return "---"; }));
    return rows.map(function (cells) {
      return "| " + cells.map(function (s) {
        return s.replace(/[\\|]/g, "\\$&").replace(/<(?=[A-Za-z/!])/g, "&lt;");
      }).join(" | ") + " |";
    }).join("\n");
  }
  function citationsVancouver(cards) {
    function sentence(s) { return s && !/[.!?]$/.test(s) ? s + "." : s; }
    return papersByYear(cards).map(function (p, i) {
      return [i + 1 + ".", sentence(line(p.authorsShort)), sentence(line(p.title)), sentence(line(p.sub)),
        sentence(line(p.year)), p.doi && "doi: " + line(p.doi) + ".", p.pmid && "PMID: " + line(p.pmid) + "."]
        .filter(Boolean).join(" ");
    }).join("\n");
  }
  function citationsBibtex(cards) {
    function tex(s) {
      return line(s).replace(/[\\{}$&#%_~^]/g, function (ch) {
        return ({ "\\":"\\textbackslash{}", "~":"\\textasciitilde{}", "^":"\\textasciicircum{}" })[ch] || "\\" + ch;
      });
    }
    return papersByYear(cards).map(function (p) {
      var author = line(p.authorsShort), more = / et al\.$/.test(author);
      var fields = {
        author:author && "{" + tex(author.replace(/ et al\.$/, "")) + "}" + (more ? " and others" : ""),
        title:p.title && "{" + tex(p.title) + "}", journal:tex(p.sub), year:tex(p.year), doi:tex(p.doi), pmid:tex(p.pmid)
      };
      return "@article{" + p.id.replace(/[^a-zA-Z0-9_]/g, "_") + ",\n" +
        Object.keys(fields).filter(function (k) { return fields[k]; }).map(function (k) {
          return "  " + k + " = {" + fields[k] + "}";
        }).join(",\n") + "\n}";
    }).join("\n\n");
  }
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
    return layerNames.slice(0, counts.length).filter(function (_, i) { return !counts[i]; }).join(" · ") || "없음";
  }
  function briefing(index, ids) {
    var cards = cleanBasket(ids, index.by).map(function (id) { return index.by.get(id); });
    var selected = new Set(cards.map(function (n) { return n.id; }));
    var papers = papersByYear(cards);
    var lines = ["[MedKOS 다중 근거 연구 브리핑]", "선택한 카드 " + cards.length + "개"];
    cards.forEach(function (n) {
      lines.push("- [" + n.id + "] " + n.title + (n.kind === "reasoning" ? " (검증 전 추론)" : ""));
    });
    var edges = index.edges.filter(function (e) { return selected.has(e.a) && selected.has(e.b); });
    lines.push("", "카드 사이의 사실 연결 " + edges.length + "건");
    edges.forEach(function (e) { lines.push("- " + e.a + " ↔ " + e.b + " [" + e.rel + "] " + e.why); });
    lines.push("", "발행 연도순 논문 근거 " + papers.length + "편");
    papers.forEach(function (p) {
      lines.push("- " + paperInfo(p) + " · 설계 표지 " + designOf(p) + (p.studyCue ? " («" + p.studyCue + "»)" : "") +
        " · " + p.id + " · " + p.title +
        (p.pmid ? " · PMID " + p.pmid : "") + (p.doi ? " · DOI " + p.doi : ""));
    });
    var counts = layerCounts(cards, index.hasAtlas), near = coverage(index, Array.from(selected));
    lines.push("", "바구니 안에 없는 층 — " + gaps(counts),
      "사실 연결을 한두 걸음 더 따라가도 비어 있는 층 — " + gaps(counts.map(function (n,i) { return n + near[i]; })),
      "", "위 카드와 연결 근거를 바탕으로 검증 가능한 연구 질문 하나, 필요한 비교군과 평가 지표, 추가로 검토할 자료를 제안해 주세요.",
      "설계 표지는 제목·초록의 표현만으로 분류했습니다. 실제 연구 설계와 근거의 질은 원문에서 확인하세요.",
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
        else if (medicalKinds.includes(n.kind)) targets.push(n.id);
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
  var specialDomains = { "구조생물학":"structbio", "유전체학":"genomics", "3D 해부·병변":"atlas", "AI 기초":"math" };
  function matchesDomain(node, domain) {
    if (typeof domain === "function") return domain(node);
    var kind = specialDomains[domain];
    return kind ? node.kind === kind : node.topic === domain || node.kind === domain;
  }
  function crossBridge(index, filterA, filterB) {
    var result = { direct:[], hubs:[], paths:[], via:[] };
    if (!filterA || !filterB || filterA === filterB) return result;
    var a = new Set(), b = new Set(), adj = new Map();
    index.by.forEach(function (n) {
      if (matchesDomain(n, filterA)) a.add(n.id);
      if (matchesDomain(n, filterB)) b.add(n.id);
    });
    if (!a.size || !b.size) return result;
    function compare(x,y) { return x < y ? -1 : x > y ? 1 : 0; }
    function order(x,y) {
      return x.steps.length - y.steps.length || compare(x.ids.join("|"), y.ids.join("|")) ||
        compare(x.steps[0].rel, y.steps[0].rel) || compare(x.steps[0].why, y.steps[0].why);
    }
    index.adj.forEach(function (links, id) {
      var sorted = links.slice().sort(function (x,y) {
        return byId(x.node,y.node) || compare(x.edge.rel,y.edge.rel) || compare(x.edge.why,y.edge.why);
      });
      adj.set(id, sorted);
      var left = new Map(), right = new Map();
      sorted.forEach(function (l) {
        var key = l.node.id;
        if (a.has(key) && !left.has(key)) left.set(key,l.edge);
        if (b.has(key) && !right.has(key)) right.set(key,l.edge);
        if (a.has(id) && b.has(key)) result.direct.push({ ids:[id,key], steps:[l.edge] });
      });
      if (!left.size || !right.size) return;
      var x = left.keys().next().value;
      var y = Array.from(right.keys()).find(function (k) { return k !== x; });
      if (y == null) return;
      result.hubs.push({ id:id, left:left.size, right:right.size, ids:[x,id,y], steps:[left.get(x),right.get(y)] });
    });
    result.direct.sort(order);
    result.hubs.sort(function (x,y) { return (y.left+y.right)-(x.left+x.right) || byId(x,y); });

    // 출발점마다 너비 우선 탐색. 각 도착점의 첫 경로만 남겨 중복·순환을 피한다.
    a.forEach(function (start) {
      var seen = new Set([start]), queue = [{ ids:[start], steps:[] }];
      for (var i = 0; i < queue.length; i++) {
        var path = queue[i];
        adj.get(path.ids[path.ids.length-1]).forEach(function (link) {
          var id = link.node.id;
          if (seen.has(id)) return;
          seen.add(id);
          var next = { ids:path.ids.concat(id), steps:path.steps.concat(link.edge) };
          if (b.has(id)) result.paths.push(next);
          if (next.steps.length < 3) queue.push(next);
        });
      }
    });
    result.paths.sort(order);
    // 직접 연결이 많을 때도 다른 출발·도착 쌍의 두세 걸음짜리 최단 경로를 살펴볼 수 있다.
    result.via = result.paths.filter(function (p) { return p.steps.length > 1; }).slice(0,5);
    result.paths = result.paths.slice(0,5);
    return result;
  }
  // 질문을 만들지 않는다. 실제 root 엣지가 공유된 두 과목의 기존 문항과 인출 확인만 교대로 꺼낸다.
  function buildConstellationBridgeSession(anchorNodeId,index,questionIndex,quizIndex) {
    var anchor = index.by.get(anchorNodeId);
    if (!anchor || !["concept","basic"].includes(anchor.kind)) return null;
    function lookup(map,id) { return map instanceof Map ? map.get(id) : map[id]; }
    function source(id) {
      var card = lookup(quizIndex,id) || {};
      var checks = Array.isArray(card) ? card : card.checks || [];
      var bank = (lookup(questionIndex,id) || []).filter(function (q) {
        return q && q.id && (!q.objective || q.objective === id) && ["kmle","usmle"].includes(q.src || q.exam);
      }).sort(byId);
      var quizzes = checks.map(function (c,i) {
        if (!c || !c.q || !c.a || c.needs_human_review) return null;
        return {type:"check",id:id+"#check-"+i,objective:id,index:i,priority:(c.d || []).length};
      }).filter(Boolean).sort(function (a,b) { return b.priority-a.priority || a.index-b.index; });
      var exams = bank.map(function (q) { return {type:"exam",id:q.id,objective:id}; });
      var items = [];
      while (exams.length || quizzes.length) {
        if (exams.length) items.push(exams.shift());
        if (quizzes.length) items.push(quizzes.shift());
      }
      return {items:items,focus:card.objective || (checks[0] || {}).q || index.by.get(id).title};
    }
    var startIds = [anchor.id];
    if (anchor.kind === "basic") {
      startIds = learningTransferPaths(index,anchor.id).hubByTopic.flatMap(function (g) {
        return g.items.map(function (r) { return r.id; });
      });
    }
    for (var id of startIds) {
      for (var path of learningTransferPaths(index,id).paths) {
        var root = path.viaRoots.find(function (n) { return anchor.kind !== "basic" || anchor.id === n.id; });
        if (!root) continue;
        var left = source(id), right = source(path.id);
        if (!left.items.length || !right.items.length) continue;
        var seen = new Set(), items = [];
        for (var i=0; i<Math.max(left.items.length,right.items.length) && items.length<8; i++) {
          [left.items[i],right.items[i]].forEach(function (q) {
            if (q && !seen.has(q.id) && items.length < 8) { seen.add(q.id); items.push(q); }
          });
        }
        if (items.length < 5 || !items.some(function (q) { return q.type === "check"; })) continue;
        return {anchor:anchorNodeId,root:root,mechanism:root.title,items:items,
          contrasts:[{id:id,title:index.by.get(id).title,focus:left.focus},
                     {id:path.id,title:path.title,focus:right.focus}]};
      }
    }
    return null;
  }


  function inspectPaperBridge(index, data, a, c) {
    var left = index.by.get(a), right = index.by.get(c), d = data.discoveries || {};
    if (!left || !right || left.kind !== "paper" || right.kind !== "paper" || a === c) return null;
    function matches(row) { return row.a === a && row.c === c || row.a === c && row.c === a; }
    function via(one, two) {
      return {ids:[a,one.node.id,c], steps:[one.edge,two.edge]};
    }
    var hubs = [], hypotheses = [], direct = null;
    var last = (index.adj.get(c) || []).concat(index.hypAdj.get(c) || []);
    (index.adj.get(a) || []).concat(index.hypAdj.get(a) || []).forEach(function (one) {
      var n = one.node;
      if (n.id === c && one.edge.kind === "fact") direct = {ids:[a,c], steps:[one.edge]};
      last.filter(function (two) { return n.id === two.node.id; }).forEach(function (two) {
        if (one.edge.kind === "fact" && two.edge.kind === "fact") {
          // 글자 유사도(rel "sim")는 기록된 연결이 아니다 — 중점 판정에서 뺀다(export_constellation_web.paper_bridge_analysis 와 같은 규칙).
          if (one.edge.rel === "sim" || two.edge.rel === "sim") return;
          if (["basic","concept","structbio","genomics"].includes(n.kind) ||
              n.kind === "paper" && (n.landmark || n.studyType === "review")) hubs.push(via(one,two));
        } else if (["lens","reasoning"].includes(n.kind) ||
                   [one.edge,two.edge].some(function (e) {
                     return e.kind === "hypothesis" && ["principle","reasoning","lens","lens-ref"].includes(e.rel);
                   })) hypotheses.push(via(one,two));
      });
    });
    var guess = (d.hypothesisBridges || []).find(matches), gap = (d.researchGaps || []).find(matches);
    var kind = hubs.length ? "verified_bridge" : guess || hypotheses.length ? "hypothesis_bridge" :
               gap && !direct ? "research_gap" : "unclassified";
    return {a:a,c:c,kind:kind,hubs:hubs.map(function (p) { return index.by.get(p.ids[1]); }),
            factPath:hubs[0] || direct, hypothesisPath:hypotheses[0] || null,
            sharedTerms:(guess || gap || {}).sharedTerms || [], gap:kind === "research_gap" ? gap : null};
  }

  function buildGapSourcePack(index, gap, userNote) {
    var anchors = [gap.a,gap.c].map(function (id) { return index.by.get(id); });
    if (!gap.gapId || gap.a === gap.c || anchors.some(function (p) { return !p || p.kind !== "paper"; })) return null;
    function ref(n) { return {id:n.id,title:n.title}; }
    return {
      gapId:gap.gapId, kind:"research_gap", status:"detected", userNote:userNote || "",
      gap_priority_score:gap.gapTension, crossTopic:gap.crossTopic, suspectedAxis:gap.suspectedAxis,
      anchors:anchors.map(function (n) {
        return Object.assign(ref(n), {year:n.year || null,doi:n.doi || "",pmid:n.pmid || ""});
      }),
      disconnectReasons:gap.disconnectReasons || [], pubmedQuery:gap.pubmedQuery, openalexQuery:gap.openalexQuery,
      relatedNotes:(gap.relatedNotes || []).map(function (id) { return index.by.get(id); }).filter(Boolean).map(ref),
      question:"두 논문의 " + (gap.suspectedAxis || "연구 주제") + " 관련 대상·방법·결과를 연결하거나 반박하는 근거가 있는가?"
    };
  }
  function gapPackToMarkdown(p) {
    function cite(n) {
      return "- " + [n.title,n.year,n.doi && "DOI " + n.doi,n.pmid && "PMID " + n.pmid,n.id].filter(Boolean).join(" · ");
    }
    return ["# 연구 공백 " + p.gapId + " · " + p.status,"## 중심 물음",p.question,
      "## 한 줄 가설","원문 대조 대기 · " + (p.suspectedAxis || "매개 기전 탐색"),
      "## 논문·개념 연결 근거","저장소 내 단절 사유 · " + p.disconnectReasons.join(" · "),
      "## 연결된 자료",p.anchors.concat(p.relatedNotes).map(cite).join("\n"),
      "## 이번 주 15분 미션","- PubMed `" + p.pubmedQuery + "`\n- OpenAlex `" + p.openalexQuery + "`",
      "## 구조·유전체·경로 자료",Object.entries(p.molecularLinks || {}).filter(function (row) { return row[1].length; })
        .map(function (row) { return "- " + row[0] + " · " + row[1].join(", "); }).join("\n") || "미지정",
      "## 검증 안 된 추측(가설 가지)",p.userNote || "메모 없음"].join("\n\n") + "\n";
  }


  function buildCitationLineage(graph,seed) {
    const papers = graph.nodes.filter(n=>n.kind === "paper"), center = papers.find(n=>n.id === seed);
    const relation = new Map();
    if (center) {
      for (const e of graph.edges || []) {
        if (e.kind !== "fact" || ![e.a,e.b].includes(seed)) continue;
        const other = e.a === seed ? e.b : e.a;
        if (e.rel === "sim") relation.set(other,"similar");
        if (e.rel === "cites") relation.set(other,e.a === seed ? "cited" : "citing");
      }
      for (const id of center.cites || []) relation.set(id,"cited");
      for (const p of papers) if (p.cites?.includes(seed)) relation.set(p.id,"citing");
      relation.set(seed,"focus");
    } else {
      for (const p of papers) if (p.topic === seed) relation.set(p.id,"topic");
    }
    return papers.filter(n=>relation.has(n.id)).sort(byYear).map(n => {
      const stage = n.id === seed ? "focus" : !n.year || !center?.year ? "unknown" :
        n.year < center.year ? "prior" : n.year > center.year ? "later" : "contemporary";
      return {id:n.id,title:n.title,year:n.year || null,stage,relation:relation.get(n.id),design:designOf(n)};
    });
  }
  function molecularClinicalPath(graph,seed) {
    const stages = ["genomics","structbio","basic","concept","paper"];
    const by = new Map(graph.nodes.map(n=>[n.id,n]));
    const layer = n => n?.kind === "drug" ? 4 : stages.indexOf(n?.kind);
    const links = new Map(graph.nodes.map(n=>[n.id,[]]));
    for (const e of graph.edges || []) {
      if (e.kind !== "fact" || !by.has(e.a) || !by.has(e.b)) continue;
      const i = layer(by.get(e.a)), j = layer(by.get(e.b));
      if (i < 0 || j < 0 || Math.abs(i-j) !== 1) continue;
      links.get(e.a).push({id:e.b,rel:e.rel});
      links.get(e.b).push({id:e.a,rel:e.rel});
    }
    function longest(id,dir) {
      const next = layer(by.get(id))+dir;
      let best = [];
      for (const edge of links.get(id).slice().sort(byId)) {
        if (layer(by.get(edge.id)) !== next) continue;
        const path = [edge,...longest(edge.id,dir)];
        if (path.length > best.length) best = path;
      }
      return best;
    }
    const path = stages.map(kind=>({kind,gap:true,id:null}));
    if (layer(by.get(seed)) < 0) return path;
    for (const step of [...longest(seed,-1),{id:seed},...longest(seed,1)]) {
      const n = by.get(step.id);
      path[layer(n)] = {kind:n.kind,id:n.id,title:n.title,gap:false,rel:step.rel};
    }
    return path;
  }

  function computeKnowledgeBlankMap({nodes,edges,events=[],qidObjectives={},audit=[],rootHeat={},slowMs=90000}) {
    const units = nodes.filter(n => ["concept","basic"].includes(n.kind)).slice().sort(byId);
    const by = new Map(units.map(n => [n.id,n]));
    const answers = new Map(units.map(n => [n.id,[]]));
    const evidence = new Map(audit.map(r => [r.id,r]));
    const linked = new Set(), misses = new Map(), topics = new Map();
    for (const e of events) if (e.kind === "answer" && typeof e.ok === "boolean") {
      const id = by.has(e.objective) ? e.objective : qidObjectives[e.qid];
      if (answers.has(id)) answers.get(id).push(e);
    }
    for (const e of edges) {
      if (e.kind !== "fact") continue;
      const a = by.get(e.a), b = by.get(e.b);
      if (!a || !b || a.kind === b.kind) continue;
      const [basic,clinical] = a.kind === "basic" ? [a,b] : [b,a];
      linked.add(basic.id);
      if (e.rel === "root") misses.set(basic.id,(misses.get(basic.id)||0) +
        answers.get(clinical.id).filter(r => !r.ok).length);
    }
    for (const n of units) {
      const rows = answers.get(n.id), total = rows.length, correct = rows.filter(e => e.ok).length;
      const conf = rows.map(e => e.conf).filter(v => [1,2,3].includes(v));
      const times = rows.filter(e => !e.msCapped && Number.isFinite(e.ms) && e.ms >= 0).map(e => e.ms).sort((a,b)=>a-b);
      const i = Math.floor(times.length/2);
      const medianMs = !times.length ? null : times.length%2 ? times[i] : (times[i-1]+times[i])/2;
      const r = evidence.get(n.id), basic = n.kind === "basic", topic = n.topic || "기타";
      if (!topics.has(topic)) topics.set(topic,[]);
      topics.get(topic).push({id:n.id,title:n.title,total,correct,medianMs,
        fragile:!!conf.length && correct/total >= .8 && conf.filter(c => c === 1).length/conf.length >= .5,
        slow:medianMs !== null && medianMs >= slowMs,
        repeated:basic && (rootHeat[n.id]?.n >= 2 || (misses.get(n.id)||0)+total-correct >= 2),
        unlinked:basic && !linked.has(n.id),
        unverified:!r || r.review_status !== "reviewed" || r.unread > 0 || r.source_alerts > 0 ||
          r.textbook_checked < r.textbook_total || ["retracted","concern"].includes(r.retraction_status)});
    }
    function summary(topic,items) {
      const unseen = items.filter(u => !u.total), total = items.reduce((n,u)=>n+u.total,0);
      const unlinkedBasic = items.filter(u=>u.unlinked), unverifiedEvidence = items.filter(u=>u.unverified);
      return {topic,units:items,coveragePct:items.length ? Math.round(100*(1-unseen.length/items.length)) : 0,
        accuracyPct:total ? Math.round(100*items.reduce((n,u)=>n+u.correct,0)/total) : null,
        unseenCount:unseen.length,unseen,fragileMastery:items.filter(u=>u.fragile),slowUnits:items.filter(u=>u.slow),
        repeatedBasicMechanisms:items.filter(u=>u.repeated),unlinkedBasicCount:unlinkedBasic.length,unlinkedBasic,
        unverifiedEvidenceCount:unverifiedEvidence.length,unverifiedEvidence};
    }
    const rows = [...topics.entries()].sort(([a],[b])=>a.localeCompare(b,"ko")).map(([k,v])=>summary(k,v));
    return {...summary("전체",rows.flatMap(r=>r.units)),rows};
  }
  /* </cz-research-core> */
  return { buildCitationLineage, molecularClinicalPath, computeKnowledgeBlankMap, buildConstellationBridgeSession:buildConstellationBridgeSession,
           inspectPaperBridge:inspectPaperBridge, buildGapSourcePack:buildGapSourcePack, gapPackToMarkdown:gapPackToMarkdown,
           learningTransferPaths:learningTransferPaths, translationalChain:translationalChain, lensSpecialties:lensSpecialties,
           crossBridge:crossBridge, specialDomains:specialDomains, studyLabels:studyLabels, designOf:designOf, studyCounts:studyCounts,
           comparisonRows:comparisonRows, comparisonTableMd:comparisonTableMd,
           citationsVancouver:citationsVancouver, citationsBibtex:citationsBibtex,
           medicalKinds:medicalKinds, medicalPaths:medicalPaths, yearRange:yearRange, playbackYears:playbackYears, factIndex:factIndex, coverage:coverage, chronology:chronology, paperInfo:paperInfo,
           cleanBasket:cleanBasket, addBasket:addBasket, toggleBasket:toggleBasket, transfer:transfer, briefing:briefing, gaps:gaps, layerCounts:layerCounts,
           projectGraph: projectGraph, studyNeighbors: studyNeighbors, edgeGroup: edgeGroup,
           groupNames: groupNames, layerNames: layerNames, byYear: byYear };
})();
