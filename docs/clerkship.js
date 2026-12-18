var MEDKOS_CLERKSHIP = (() => {
  "use strict";
  /* <clerkship-core> */
  function buildClerkshipSummaryMd(period,events,subjects,titles={},note="") {
    const dept = period.department || period.subject, days = new Map(), weak = new Set();
    let total = 0, correct = 0;
    for (const e of events.slice().sort((a,b) => String(a.t).localeCompare(String(b.t)))) {
      if (e.kind !== "answer" || (subjects[e.qid] || subjects[e.objective] || e.subject) !== dept) continue;
      const day = e.day || (Number.isFinite(Date.parse(e.t)) ?
        new Date(Date.parse(e.t)+9*3600000).toISOString().slice(0,10) : "");
      if (day < period.from || day > period.to) continue;
      const row = days.get(day) || {n:0,ok:0}, id = e.objective || e.qid;
      row.n++; total++;
      if (e.ok) { correct++; weak.delete(id); } else weak.add(id);
      days.set(day,row);
    }
    const percent = (n,ok) => n ? Math.round(100*ok/n) + "%" : "—";
    return ["# 실습 회고 · " + (period.rotationLabel || period.label || dept),
      dept + " · " + period.from + " ~ " + period.to + " (KST)",
      "학습량 " + total + "문항 · 정답률 " + percent(total,correct),"","## 일별 추이",
      ...[...days].sort(([a],[b])=>a.localeCompare(b)).map(([day,r])=>"- " + day + " · " + r.ok + "/" + r.n + " · " + percent(r.n,r.ok)),
      "","## 남은 약점 · 기간 내 마지막 풀이가 오답인 단원",
      ...(weak.size ? [...weak].sort().map(id=>"- " + (titles[id] || id)) : ["- 기록 없음"]),
      ...(String(note || "").trim() ? ["","## 개인 메모",String(note).trim()] : [])].join("\n");
  }
  function clerkshipResources(dept,graph,subjectOf) {
    const nodes = graph.nodes || [], ids = new Set(nodes.filter(n=>subjectOf(n.topic)===dept).map(n=>n.id));
    const near = new Set(ids);
    for (const e of graph.edges || []) if (e.kind === "fact" && ["root","link","related"].includes(e.rel)) {
      if (ids.has(e.a)) near.add(e.b);
      if (ids.has(e.b)) near.add(e.a);
    }
    const local = nodes.filter(n=>near.has(n.id));
    const papers = local.filter(n=>n.kind === "paper")
      .sort((a,b)=>(b.year||0)-(a.year||0) || String(b.date).localeCompare(String(a.date)));
    return {notes:local.filter(n=>n.kind === "concept" && ids.has(n.id)),
      basics:local.filter(n=>n.kind === "basic" && /Anatomy|Physiology|해부|생리/i.test(n.topic)),
      drugs:local.filter(n=>n.kind === "drug" || n.topic === "Pharmacology" || n.id.startsWith("cn.pharm.")),
      guidelines:papers.filter(n=>n.studyType === "guideline"),papers};
  }
  /* </clerkship-core> */

  // 개인 메모 — 이 기기에만 둔다({기간 id: 글}). 기간이 끝나도 지우지 않고, 리포트(.md)와 백업(JSON)에 함께 나간다.
  // 전에는 종료된 기간의 메모 칸을 그리지 않아, 써 둔 글이 보이지도 내보내지지도 않았다(2026-12-18).
  const NOTES = "medkos_clerkship_notes";
  function loadNotes() {
    const n = JSON.parse(localStorage.getItem(NOTES) || "{}");
    return n && typeof n === "object" && !Array.isArray(n) ? n : {};
  }
  function noteOf(id) {
    try { const text = loadNotes()[id]; return typeof text === "string" ? text : ""; } catch (_) { return ""; }
  }
  function notedPeriods(periods) { return periods.filter(p => p.mode === "clerkship" && noteOf(p.id).trim()); }
  function dropNotes(ids) {
    try {
      const n = loadNotes(), hit = ids.filter(id => id in n);
      for (const id of hit) delete n[id];
      if (hit.length) localStorage.setItem(NOTES,JSON.stringify(n));
    } catch (_) { /* 읽지 못하는 저장값은 건드리지 않는다 */ }
  }
  function memo(host,p,dept,hint) {
    const area = append(host,"textarea","");
    area.setAttribute("aria-label",subjKo(dept) + " 실습 메모");
    area.placeholder = "환자 식별 정보는 기록하지 마세요";
    const msg = append(host,"small",hint || "");
    try { area.value = loadNotes()[p.id] || ""; } catch (_) { msg.textContent = "메모 읽기 실패"; }
    area.oninput = () => {
      try { localStorage.setItem(NOTES,JSON.stringify({...loadNotes(),[p.id]:area.value})); msg.textContent = "저장됨"; }
      catch (_) { msg.textContent = "저장 실패"; }
    };
  }
  function append(parent,tag,text) {
    const n = document.createElement(tag);
    n.textContent = text;
    parent.append(n);
    return n;
  }
  function oral(host,notes) {
    const start = append(host,"button","30초 구술 시작");
    let idx = 0, timer;
    const body = append(host,"div","");
    start.onclick = async () => {
      start.disabled = true;
      clearInterval(timer);
      body.replaceChildren();
      try {
        for (let i=0;i<notes.length;i++) {
          const id = notes[(idx+i)%notes.length].id;
          await MEDKOS_LAZY.ensureConcept(id);
          const checks = (LEARN.concept(id)?.checks || []).filter(c => c.q && c.a && !c.needs_human_review);
          if (!checks.length) continue;
          const check = checks[Math.floor(idx / notes.length) % checks.length];
          idx += i+1;
          append(body,"p",check.q);
          const answer = append(body,"p",check.a);
          answer.hidden = true;
          const button = append(body,"button","답 확인 · 30초");
          const deadline = Date.now()+30000;
          button.onclick = () => { clearInterval(timer); answer.hidden = false; button.remove(); };
          timer = setInterval(() => {
            const left = Math.ceil((deadline-Date.now())/1000);
            if (left <= 0 || !body.isConnected) button.click();
            else button.textContent = "답 확인 · " + left + "초";
          },250);
          start.textContent = "다음 구술";
          return;
        }
        body.textContent = "구술 체크가 없습니다.";
      } catch (_) { body.textContent = "본문을 받을 수 없습니다."; }
      finally { start.disabled = false; }
    };
  }
  function report(p) {
    const subjects = {}, titles = {};
    for (const q of [...KMLE,...USMLE,...IMAGING,...VARIANT]) subjects[q.id] = subjCanon(q);
    for (const c of Object.values(window.MEDKOS_CONCEPTS || {})) {
      titles[c.id] = c.title;
      subjects[c.id] = subjCanonRaw(c.topic);
    }
    const md = buildClerkshipSummaryMd(p,LEARN.load(),subjects,titles,noteOf(p.id));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([md],{type:"text/markdown;charset=utf-8"}));
    a.download = "medkos-clerkship-" + p.to + ".md";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function render() {
    const host = document.getElementById("clerkship"), today = todayStr();
    const periods = loadFocus().filter(p=>p.mode==="clerkship" && p.from<=today);
    host.hidden = !periods.length;
    host.replaceChildren();
    for (const p of periods) {
      const expired = p.to < today, dept = p.department;
      const section = append(host,"details","");
      section.open = !expired;
      append(section,"summary",(expired ? "종료 리포트 · " : "🏥 실습 집중 대시보드 · ") +
        (p.rotationLabel || subjKo(dept)) + " · " + p.to + (expired && noteOf(p.id).trim() ? " · 메모 있음" : ""));
      append(section,"button","실습 리포트 내보내기 (.md)").onclick = () => report(p);
      if (expired) {
        const kept = append(append(section,"div",""),"div","");
        kept.parentNode.className = "rotation-grid";
        append(kept,"strong","개인 메모 · 이 기기");
        memo(kept,p,dept,"기간이 끝나도 메모는 남습니다 · 리포트(.md)에 함께 내보냅니다");
        continue;
      }
      const resources = clerkshipResources(dept,window.MEDKOS_CONSTELLATION || {},subjCanonRaw);
      const grid = append(section,"div","");
      grid.className = "rotation-grid";
      function block(title) {
        const box = append(grid,"div","");
        append(box,"strong",title);
        return box;
      }
      function links(title,list,type) {
        const host = block(title);
        if (!list.length) append(host,"small","연결 자료 없음");
        for (const n of list.slice(0,4)) {
          const name = n.title || [n.modality,n.id].filter(Boolean).join(" · ");
          append(host,"a",name).href = MEDKOS_NEWS.href({type,id:n.id});
        }
      }
      links("핵심 질환",resources.notes,"concept");
      links("심전도 · 영상",IMAGING.filter(q=>subjCanon(q)===dept),"imaging");
      links("약물 카드",resources.drugs,"concept");
      links("해부 · 생리",resources.basics,"concept");
      links("최근 지침 문헌",resources.guidelines,"paper");
      links("주요 논문",resources.papers,"paper");
      const prep = block("교수님 질문 대비");
      if (p.oralPrepEnabled) oral(prep,resources.notes);
      else append(prep,"small","구술 연습 꺼짐");
      memo(block("개인 메모 · 이 기기"),p,dept);
    }
  }
  return {render,buildClerkshipSummaryMd,noteOf,notedPeriods,dropNotes};
})();
