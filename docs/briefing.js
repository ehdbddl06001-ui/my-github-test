/* 개인화에 쓰는 기록은 브라우저 안에서만 결합한다. */
var MEDKOS_BRIEFING = (() => {
  "use strict";
  /* <briefing-core> */
  function classifyNotificationTier({retraction_status, related, weak}) {
    if (["retracted","major_correction"].includes(retraction_status)) return "critical_retraction";
    if (related) return "research_direct";
    if (weak?.length) return "wrong_linked";
    return "general";
  }
  function computeMorningBriefing({whatsnewDocs = [], seenState = {seenHashes:{}}, learnEvents = [], learnStats = {},
      focusPeriods = [], savedPapers = [], researchGaps = {}, subscriptions = [], now,
      graph = {}, audits = [], canon = s => s, label = s => s, status}) {
    const today = new Date(new Date(now).getTime() + 9 * 3600000).toISOString().slice(0, 10);
    function badgeFor(d) {
      if (status) return status(d,seenState,today);
      const hashes = seenState.seenHashes || {};
      if (Object.hasOwn(hashes,d.id)) return d.hash && d.hash !== hashes[d.id] ? "UPDATED" : "";
      if (!seenState.lastSeenAt && Date.parse(today) - Date.parse(d.updated || d.date) >= 7 * 86400000) return "";
      return d.updated > d.date && (!seenState.lastSeenAt || d.date < seenState.lastSeenAt.slice(0,10)) ? "UPDATED" : "NEW";
    }
    const by = new Map(whatsnewDocs.map(d => [d.id,d]));
    const flags = new Map(audits.map(r => [r.id,r.retraction_status]));
    const topicsWanted = subscriptions.filter(s => typeof s === "string" && s.trim()).map(s => s.trim().toLowerCase());
    const objectives = graph.qidObjectives || {};
    const studied = new Set(), wrong = new Set(), repeated = new Map(), topics = new Set();
    const active = new Set(focusPeriods.filter(p => p.from <= today && today <= p.to).map(p => p.subject));
    const research = new Set(savedPapers), fields = new Set();
    for (const gap of Object.values(researchGaps)) {
      if (!gap || gap.status === "rejected") continue;
      for (const n of [].concat(gap.anchors || [], gap.relatedNotes || [])) if (n) research.add(n.id);
    }
    for (const id of research) if (by.get(id)?.topic) fields.add(by.get(id).topic);
    for (const e of learnEvents) {
      const id = e.objective || objectives[e.qid] || e.qid;
      if (!id || !["view","answer","check"].includes(e.kind)) continue;
      studied.add(id);
      if (e.qid) studied.add(e.qid);
      if (e.kind === "answer" && e.ok === false) {
        repeated.set(id, (repeated.get(id) || 0) + 1);
        if (Date.parse(today) - Date.parse(e.day || e.t) < 14 * 86400000) wrong.add(id);
      }
    }
    for (const id of studied) if (by.get(id)?.topic) topics.add(by.get(id).topic);
    for (const [id,s] of Object.entries(learnStats))
      if (s.needsReview || s.status === "need" || s.status === "doing" || (s.wrongs && !s.applied)) {
        wrong.add(id);
        repeated.set(id, Math.max(s.wrongs || 1, repeated.get(id) || 0));
      }
    const links = new Map(), heat = new Map();
    function connect(a,b) {
      if (!links.has(a)) links.set(a,[]);
      links.get(a).push(b);
    }
    for (const e of graph.edges || []) {
      if (e.kind !== "fact") continue;
      connect(e.a,e.b); connect(e.b,e.a);
      if (e.rel === "root" && wrong.has(e.a)) heat.set(e.b,(heat.get(e.b) || 0) + repeated.get(e.a));
    }
    const counts = {notes:0, questions:0, papers:0, wrong:0, research:0, review:0}, items = [];
    for (const d of whatsnewDocs) {
      const review = learnStats[d.id]?.reReviewReason === "knowledge_changed";
      const badge = review ? "UPDATED" : badgeFor(d);
      const retraction_status = learnStats[d.id]?.change?.type === "retraction_correction" && review ?
        "major_correction" : flags.get(d.id) || d.retraction_status;
      if (!badge && classifyNotificationTier({retraction_status}) !== "critical_retraction") continue;
      const id = objectives[d.id] || d.objective || d.id;
      const nearby = [id,...(links.get(id) || [])];
      const weak = nearby.filter(key => wrong.has(key));
      const reasons = [];
      let score = 0;
      const add = (n,reason) => { score += n; reasons.push(reason); };
      if (review) add(150,"학습 후 근거 변경 · 재복습");
      if (weak.length) { counts.wrong++; add(90,"최근 오답 또는 미해소 약점"); }
      if (nearby.some(k => heat.get(k) >= 2)) add(40,"반복 오답의 기초 기전");
      if (active.has(canon(d.topic)) || active.has(d.topic)) add(25,"현재 집중 과목");
      const text = [d.topic,label(canon(d.topic)),d.subtopic,...(d.tags || [])].join(" ").toLowerCase();
      const subscribed = topicsWanted.some(s => text.includes(s));
      const related = d.type === "paper" && (subscribed || fields.has(d.topic) || nearby.some(k => research.has(k)));
      const tier = classifyNotificationTier({retraction_status,related,weak});
      if (tier === "critical_retraction") add(300,"근거 철회·정정 확인 필요");
      if (subscribed) add(35,"구독 주제");
      if (related) { counts.research++; add(60,"연구 주제 연관"); }
      if (!studied.has(id) && d.topic && !topics.has(d.topic)) add(5,"아직 학습하지 않은 분야");
      if (!badge || badge === "UPDATED") { counts.review++; add(15,"수정 자료 재확인"); }
      else if (d.type === "paper") counts.papers++;
      else if (d.type === "concept") counts.notes++;
      else if (["kmle","usmle","imaging"].includes(d.type)) counts.questions++;
      if (!reasons.length) reasons.push("새 자료");
      items.push({doc:d, score, reasons, badge:badge || "확인 필요", weak,tier});
    }
    items.sort((a,b) => b.score - a.score || (b.doc.updated || b.doc.date).localeCompare(a.doc.updated || a.doc.date)
      || a.doc.id.localeCompare(b.doc.id));
    return {counts, items};
  }
  /* </briefing-core> */

  const el = id => document.getElementById(id);
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem("medkos_" + key)) || fallback; }
    catch (_) { return fallback; }
  }
  function row(item) {
    const li = document.createElement("li"), a = document.createElement("a"), why = document.createElement("small");
    a.href = MEDKOS_NEWS.href(item.doc);
    a.textContent = item.doc.subtopic || item.doc.topic || item.doc.id;
    why.textContent = item.badge + " · " + item.reasons.join(" · ");
    li.append(a,why);
    if (item.weak.length) {
      const ids = item.weak.filter(id => id.startsWith("cn."));
      const review = document.createElement("a");
      review.href = ids.length ? "index.html?cluster_review=" + encodeURIComponent(ids.slice(0,15).join(",")) : a.href;
      review.textContent = "오답 복습 시작";
      li.append(review);
    }
    return li;
  }
  function subscriptions() {
    const sub = read("subscriptions",[]);
    return Array.isArray(sub) ? sub.filter(s => typeof s === "string" && s.trim()) : [];
  }
  function saveSubs(values) {
    try {
      localStorage.setItem("medkos_subscriptions",JSON.stringify(values));
      window.MEDKOS_SESSIONS?.touch("subscriptions","list");
      el("subMessage").textContent = "이 기기에 저장했습니다.";
      refresh();
    } catch (_) { el("subMessage").textContent = "저장 공간을 확인해 주세요."; }
  }
  function showGroup(id,title,rows) {
    const group = el(id);
    group.hidden = !rows.length;
    group.querySelector("summary").textContent = title + " · " + rows.length;
    group.querySelector("ul").replaceChildren(...rows.slice(0,id === "briefPins" ? 20 : 5).map(row));
  }
  function refresh() {
    const docs = window.MEDKOS_WHATSNEW?.docs || [], basket = read("research_basket",[]);
    const saved = new Set(Array.isArray(basket) ? basket : []);
    for (const track of Object.values(read("research",{}).papers || {}))
      for (const id of Object.keys(track || {})) saved.add(id);
    for (const [id,r] of Object.entries(read("paper_reading",{}))) if (r?.status && r.status !== "unread") saved.add(id);
    for (const id of Object.keys(read("paper_notes",{}))) saved.add(id);
    const {counts:c,items} = computeMorningBriefing({
      whatsnewDocs:docs, seenState:MEDKOS_NEWS.load(docs), learnEvents:LEARN.load(), learnStats:LEARN.states(),
      focusPeriods:loadFocus(), savedPapers:[...saved], researchGaps:read("research_gaps",{}),
      subscriptions:subscriptions(), audits:window.MEDKOS_EVIDENCE_AUDIT?.rows,
      now:new Date().toISOString(), graph:window.MEDKOS_CONSTELLATION, canon:s => subjCanonRaw(s), label:subjKo,
      status:MEDKOS_NEWS.status
    });
    const alerts = items.filter(i => i.tier === "critical_retraction");
    el("briefAlert").hidden = !alerts.length;
    const alertList = document.createElement("ul");
    alertList.append(...alerts.map(row));
    el("briefAlert").replaceChildren(alertList);
    const pins = items.filter(i => i.tier === "research_direct");
    showGroup("briefPins","연구 · 구독 논문",pins);
    showGroup("briefWeekly","이번 주 일반 자료",items.filter(i => i.tier === "general" &&
      Date.now() - Date.parse(i.doc.updated || i.doc.date) < 7 * 86400000));
    el("subList").replaceChildren(...subscriptions().map(value => {
      const button = document.createElement("button");
      button.textContent = value + " ×";
      button.setAttribute("aria-label",value + " 구독 해제");
      button.onclick = () => saveSubs(subscriptions().filter(s => s !== value));
      return button;
    }));
    el("briefCounts").textContent = docs.length ?
      `새 정리본 ${c.notes} · 문제 ${c.questions} · 논문 ${c.papers} | 오답 연결 ${c.wrong} · 연구 연결 ${c.research} · 재검토 ${c.review}` :
      dataState === "failed" ? "새 자료 색인을 받을 수 없습니다." : "새 자료 확인 중…";
    el("briefList").replaceChildren(...items.slice(0,5).map(row));
    el("briefEmpty").hidden = !!items.length;
    el("briefStart").disabled = el("todayStartBtn").disabled;
  }
  // 브리핑 자료는 첫 화면이 기다리지 않는다(2026-12-18). 새 자료 색인 1.8 MB · 근거 감사 0.2 MB · 성좌 2 MB 를
  // index.html 이 막고 읽으면 퀴즈가 뜨기 전에 4 MB 를 받는다. 카드가 화면에 들어오거나 「5분 브리핑」을 누를 때 한 번 받는다.
  const BUNDLES = [["MEDKOS_WHATSNEW","whatsnew-index.js"],["MEDKOS_EVIDENCE_AUDIT","evidence-audit.js"],
    ["MEDKOS_CONSTELLATION","constellation.js"]];
  let dataState = "idle", dataLoad = null;
  function need(name,src) {
    if (window[name]) return Promise.resolve(true);
    return new Promise(done => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => done(!!window[name]);
      s.onerror = () => { s.remove(); done(false); };
      document.head.appendChild(s);
    });
  }
  function showHealth() { MEDKOS_NEWS.showHealth(window.MEDKOS_WHATSNEW?.pipelineHealth); }
  function fillTopics() {
    const topics = new Set([...(window.MEDKOS_WHATSNEW?.docs || []).map(d => d.topic),...loadFocus().map(p => p.subject)]);
    el("subTopics").replaceChildren(...[...topics].filter(Boolean).map(topic => new Option(topic,topic)));
  }
  function ensureData() {
    if (!dataLoad) {
      dataState = "loading";
      dataLoad = Promise.all(BUNDLES.map(b => need(b[0],b[1]))).then(ok => {
        dataState = ok[0] ? "ready" : "failed";
        if (!ok.every(Boolean)) dataLoad = null;      // 못 받은 것이 있으면 다음에 다시 받는다(오프라인 등)
        showHealth(); fillTopics(); refresh();
        window.MEDKOS_CLERKSHIP?.render();
      });
    }
    return dataLoad;
  }
  function watchVisible() {
    const targets = [el("briefing"),el("clerkship")].filter(Boolean);
    if (!("IntersectionObserver" in window)) { setTimeout(ensureData,1500); return; }
    const seen = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      seen.disconnect();
      ensureData();
    },{rootMargin:"160px 0px"});
    targets.forEach(t => seen.observe(t));
  }
  async function init() {
    if (!el("briefing")) return;
    await LEARN.ready;
    showHealth();
    window.addEventListener("pageshow",showHealth);
    fillTopics();
    el("subForm").onsubmit = e => {
      e.preventDefault();
      const value = el("subText").value.trim(), before = subscriptions();
      if (value && !before.some(s => s.toLowerCase() === value.toLowerCase())) saveSubs([...before,value]);
      el("subForm").reset();
    };
    el("briefPins").open = true;
    el("briefOpen").onclick = async () => {
      const open = el("briefOpen");
      open.disabled = true;
      try { await ensureData(); } finally { open.disabled = false; }
      refresh();
      el("briefDialog").showModal();
    };
    el("briefStart").onclick = () => el("todayStartBtn").click();
    refresh();
    window.addEventListener("pageshow",refresh);
    window.addEventListener("storage",e => { if (["medkos_subscriptions","medkos_whatsnew_seen","medkos_research_gaps","medkos_research_basket","medkos_focus","medkos_research","medkos_paper_reading","medkos_paper_notes"].includes(e.key)) refresh(); });
    watchVisible();
  }
  return {init,refresh,ensureData,computeMorningBriefing};
})();
