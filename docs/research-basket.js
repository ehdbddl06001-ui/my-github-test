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
      Array.isArray(p.anchors) && p.anchors.length === (p.kind === "question" ? 1 : 2) && Array.isArray(p.relatedNotes) &&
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
    var rows = new Map(Object.values(saved).map(function (p) { return [p.gapId,Object.assign({},p,{archived:p.kind !== "question"})]; }));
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
      globalThis.MEDKOS_SESSIONS?.touch("research_gaps",id);
      Object.assign(pack,next);
      return true;
    } catch (e) { return false; }
  }
  return {read:read,save:save,merge:merge,labels:labels,molecularUrl:molecularUrl};
})();
/* 성좌와 연구 화면의 공통 비교기. 분석 단서는 표시 전용이며 관계를 추가하지 않는다. */
var MEDKOS_EVIDENCE_DESK = (() => {
  "use strict";
  function add(host,tag,text) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    host.append(node);
    return node;
  }
  function compare(host,cards) {
    const rows = MEDKOS_CZ_RESEARCH.comparisonRows(cards);
    if (rows.length < 2) { add(host,"p","논문을 바구니에 담아 비교할 수 있습니다."); return; }
    const wrap = add(host,"div");
    wrap.className = "evidence-scroll";
    wrap.tabIndex = 0;
    const table = add(wrap,"table");
    add(table,"caption","논문별 발췌 · 미기재 항목은 — 로 표시");
    rows[0].forEach((name,i) => {
      const tr = table.insertRow();
      add(tr,"th",name).scope = "row";
      for (const values of rows.slice(1)) tr.insertCell().textContent = values[i];
    });
    for (const card of cards) {
      add(host,"a",card.title).href = "papers.html?id=" + encodeURIComponent(card.id);
      add(host,"div").dataset.reading = card.id;
    }
    MEDKOS_READING.bind(host,id=>cards.find(n=>n.id===id));
  }
  function mount(graph) {
    const desk = document.getElementById("evidenceDesk");
    if (!desk || desk.dataset.ready) return;
    const by = new Map(graph.nodes.map(n=>[n.id,n]));
    const pairs = (graph.discoveries?.conflictCandidates || []).filter(r=>r.kind === "hypothesis" &&
      r.verification_status === "needs_fulltext_review" && by.has(r.a) && by.has(r.b));
    desk.dataset.ready = "1";
    const content = desk.querySelector("div");
    content.replaceChildren();
    const label = add(content,"label","비교할 자료 ");
    const select = add(label,"select"), note = add(content,"p"), result = add(content,"div");
    select.add(new Option("내 근거 바구니",""));
    pairs.forEach((p,i)=>select.add(new Option((i+1) + " · " + p.terms.join(" · ") + " / " + p.cueA + " ↔ " + p.cueB,i)));
    function draw() {
      const pair = pairs[select.value];
      note.className = pair ? "knowledge-diff" : "";
      note.textContent = pair ? "가설 · 원문 대조 필요 · 초록 결론 문장의 낱말만 견준 것입니다. 대상과 평가지표가 같은지 확인하세요." :
        "결론의 방향 낱말이 다른 논문 쌍 " + pairs.length + "건(지침 · 종설 제외) · 선택 목록에서 비교하세요.";
      const ids = pair ? [pair.a,pair.b] : MEDKOS_BASKET.ids();
      result.replaceChildren();
      compare(result,ids.map(id=>by.get(id)).filter(n=>n?.kind === "paper"));
    }
    const lineage = add(content,"details");
    add(lineage,"summary","논문 인용 · 연결 계보");
    const linePick = add(lineage,"select"), lineRows = add(lineage,"ol");
    linePick.setAttribute("aria-label","기준 논문");
    const path = add(content,"details");
    add(path,"summary","분자에서 임상까지 · 5단계 경로");
    const pathPick = add(path,"select"), pathRows = add(path,"ol");
    pathPick.setAttribute("aria-label","경로의 기준 단원");
    for (const n of graph.nodes) {
      if (n.kind === "paper") linePick.add(new Option((n.year || "—") + " · " + n.title,n.id));
      if (["genomics","structbio","basic","concept","drug"].includes(n.kind)) pathPick.add(new Option(n.kind+" · "+n.title,n.id));
    }
    const relation = {focus:"기준",citing:"기준 논문을 인용",cited:"기준 논문이 인용",similar:"핵심어 유사 · 인용 미확인"};
    const stage = {focus:"중점",prior:"선행",later:"후속",contemporary:"동년",unknown:"연도 미상"};
    linePick.onchange = () => {
      lineRows.replaceChildren();
      for (const r of MEDKOS_CZ_RESEARCH.buildCitationLineage(graph,linePick.value)) {
        const li = add(lineRows,"li",(r.year || "—") + " · " + stage[r.stage] + " · " + relation[r.relation]);
        add(li,"a",r.title).href = "papers.html?id=" + encodeURIComponent(r.id);
      }
    };
    pathPick.onchange = () => {
      pathRows.replaceChildren();
      MEDKOS_CZ_RESEARCH.molecularClinicalPath(graph,pathPick.value).forEach((r,i) => {
        const label = ["유전체","단백질","기초 기전","질환","약물·근거"][i];
        const li = add(pathRows,"li",label + (r.gap ? " · 공백 (Gap)" : r.rel ? " · " + r.rel : " · 기준"));
        if (!r.gap) add(li,"a",r.title).href = "constellation.html#node=" + encodeURIComponent(r.id);
      });
    };
    lineage.ontoggle = linePick.onchange;
    path.ontoggle = pathPick.onchange;
    select.onchange = draw;
    desk.addEventListener("toggle",draw);
    MEDKOS_BASKET.observe(draw);
    draw();
  }
  return {mount};
})();
var MEDKOS_READING = (() => {
  "use strict";
  /* <reading-core> */
  function followupGap(paper,question) {
    const text = question.trim();
    if (!text) return null;
    let hash = 2166136261;
    for (const ch of paper.id + "\n" + text) hash = Math.imul(hash ^ ch.codePointAt(0),16777619);
    return {gapId:"gap-question-"+(hash>>>0).toString(36),kind:"question",status:"detected",
      verification_status:"needs_fulltext_review",question:text,anchors:[{id:paper.id,title:paper.title || paper.id}],
      userNote:"",relatedNotes:[],disconnectReasons:["읽기 중 남긴 후속 질문"],gap_priority_score:0,
      pubmedQuery:text,openalexQuery:text};
  }
  /* </reading-core> */
  const key = "medkos_paper_reading";
  function read() {
    const rows = JSON.parse(localStorage.getItem(key) || "{}");
    if (!rows || typeof rows !== "object" || Array.isArray(rows) ||
        !Object.values(rows).every(MEDKOS_SESSIONS.validReading)) throw Error();
    return rows;
  }
  function bind(host,lookup) {
    const labels = {unread:"안 읽음",skimming:"훑어보는 중",read:"읽음",deep_read:"정독"};
    const empty = {status:"unread",progress:0,quote:"",note:"",question:""};
    let initial;
    try { initial = read(); } catch (_) {}
    for (const slot of host.querySelectorAll("[data-reading]")) {
      if (slot.childElementCount) continue;
      const id = slot.dataset.reading, paper = lookup(id);
      if (!paper) continue;
      const details = document.createElement("details"), summary = document.createElement("summary");
      details.className = "reading";
      slot.append(details);
      details.append(summary);
      function title(r) { summary.textContent = "읽기 기록 · " + labels[r.status] + " " + r.progress + "%"; }
      title(initial?.[id] || empty);
      details.ontoggle = () => {
        if (!details.open) return;
        let value;
        try { value = read()[id] || empty; }
        catch (_) { summary.textContent = "기존 읽기 기록을 확인하세요. 저장을 중단했습니다."; return; }
        if (location.pathname.endsWith("papers.html")) MEDKOS_SESSIONS.watchReading("paper",id,slot);
        const box = document.createElement("div");
        details.replaceChildren(summary,box);
        box.innerHTML = '<label>읽기 상태 <select name="status"></select></label>' +
          '<label>진도 (%) <input type="number" name="progress" min="0" max="100" required></label>' +
          '<label>중요 문장 인용<textarea name="quote" maxlength="1200"></textarea></label>' +
          '<label>내 해석<textarea name="note" maxlength="4000"></textarea></label>' +
          '<label>후속 질문<textarea name="question" maxlength="600"></textarea></label>' +
          '<button type="button">연구 공백에 질문 저장</button><p role="status"></p>';
        const msg = box.querySelector("p"), select = box.querySelector("select");
        for (const [code,label] of Object.entries(labels)) select.add(new Option(label,code));
        for (const field of box.querySelectorAll("[name]")) field.value = value[field.name];
        box.oninput = e => {
          const field = e.target, name = field.name;
          if (!Object.hasOwn(empty,name)) return;
          if (!field.validity.valid) { msg.textContent = "진도를 0~100 사이의 정수로 입력하세요."; return; }
          try {
            const rows = read();
            const next = {...(rows[id] || empty),[name]:name === "progress" ? field.valueAsNumber : field.value};
            if (!MEDKOS_SESSIONS.validReading(next)) throw Error();
            rows[id] = next;
            localStorage.setItem(key,JSON.stringify(rows));
            MEDKOS_SESSIONS.touch("paper_reading",id);
            title(next);
            msg.textContent = "저장했습니다.";
          } catch (_) { msg.textContent = "기기 저장소와 남은 용량을 확인하세요."; }
        };
        box.querySelector("button").onclick = () => {
          const gap = followupGap(paper,box.querySelector("[name=question]").value);
          if (!gap) { msg.textContent = "후속 질문을 입력하세요."; return; }
          if (!MEDKOS_GAPS.save(gap)) { msg.textContent = "연구 공백을 저장하지 못했습니다."; return; }
          const link = document.createElement("a");
          link.href = "research.html?gap=" + gap.gapId + "#gapDesk";
          link.textContent = "저장된 질문 보기";
          msg.replaceChildren(link);
        };
      };
    }
  }
  return {bind,followupGap};
})();
