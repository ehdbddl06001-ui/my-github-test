/* 세션 및 연구 기록. 기존 tracks 암호문에 항목별 수정 시각과 삭제 기록을 함께 보낸다. */
var MEDKOS_SESSIONS = (() => {
  "use strict";
  /* <sessions-core> */
  const kinds = ["kmle","usmle","imaging","constellation_bridge","clinical_sim","reading"];
  const record = v => v && typeof v === "object" && !Array.isArray(v);
  const texts = a => Array.isArray(a) && a.every(v => typeof v === "string");
  const slot = p => p.bridge ? "constellation_bridge" : p.exam === "ecg" ? "imaging" : p.exam === "variant" ? "kmle" : p.exam;
  function validSession(kind,p) {
    if (!kinds.includes(kind) || !record(p)) return false;
    if (kind === "reading") return ["paper","concept"].includes(p.type) && typeof p.id === "string" &&
      !!p.id && Number.isFinite(p.scroll) && p.scroll >= 0;
    if (kind === "clinical_sim") return Number.isInteger(p.selected) && p.selected >= 0 &&
      Array.isArray(p.steps) && p.steps.length < 6 && p.steps.every(s => record(s) && typeof s.step === "string" &&
        Number.isFinite(s.estimate) && s.estimate >= 0 && s.estimate <= 1);
    return slot(p) === kind && texts(p.ids) && p.ids.length > 0 && Number.isInteger(p.pos) &&
      p.pos >= 0 && p.pos < p.ids.length && (!p.decks || texts(p.decks)) &&
      (!p.bridge || typeof p.bridge === "string" && texts(p.bridgeSignature)) &&
      Array.isArray(p.answers) && p.answers.length <= p.ids.length &&
      p.answers.every(v => v == null || Number.isInteger(v) && v >= 0 && v < 100);
  }
  // 저장된 기록(record: {at,value} 또는 없음)과 새 값이 같은가 — 같으면 다시 쓰지 않는다. 없던 자리에 「비움」도 같다.
  function sameValue(record,value) {
    return JSON.stringify(record ? record.value ?? null : null) === JSON.stringify(value ?? null);
  }
  function migrateProgress(legacy,sessions,now) {
    if (!legacy || !validSession(slot(legacy),legacy) || sessions[slot(legacy)]) return sessions;
    return {...sessions,[slot(legacy)]:{at:now,value:legacy}};
  }
  function validReading(r) {
    return record(r) && ["unread","skimming","read","deep_read"].includes(r.status) &&
      Number.isInteger(r.progress) && r.progress >= 0 && r.progress <= 100 &&
      ["quote","note","question"].every(k => typeof r[k] === "string");
  }
  function validGap(g,id) {
    return record(g) && g.gapId === id && /^gap-[a-z0-9-]+$/.test(id) &&
      ["detected","literature_screened","hypothesis_refined","active_research","bridged_by_new_paper","rejected"].includes(g.status) &&
      typeof g.userNote === "string" && Array.isArray(g.anchors) && g.anchors.length === (g.kind === "question" ? 1 : 2) &&
      Array.isArray(g.relatedNotes) && g.anchors.concat(g.relatedNotes).every(n => n && typeof n.id === "string" && typeof n.title === "string") &&
      Array.isArray(g.disconnectReasons) && Number.isFinite(g.gap_priority_score) &&
      (g.molecularLinks == null || record(g.molecularLinks) && Object.values(g.molecularLinks).every(texts));
  }
  // 실습 메모(선택 항목, 2026-12-18) — {기간 id: 글}. 없는 백업(옛 파일)도 그대로 받는다.
  const validNotes = n => n === undefined || record(n) && Object.values(n).every(text => typeof text === "string");
  function validateBackup(b) {
    if (!record(b) || b.v !== 2 || !record(b.sessions) || !record(b.paper_reading) || !record(b.research_gaps) ||
        !validNotes(b.clerkship_notes) ||
        !texts(b.subscriptions) || !b.subscriptions.every(t => t.trim() && t.length <= 80) ||
        !Object.entries(b.sessions).every(([k,r]) => kinds.includes(k) && record(r) && Number.isFinite(Date.parse(r.at)) &&
          (r.value === null || validSession(k,r.value))) ||
        !Object.entries(b.paper_reading).every(([id,r]) => /^[a-z0-9][a-z0-9._-]*$/i.test(id) && validReading(r)) ||
        !Object.entries(b.research_gaps).every(([id,g]) => validGap(g,id)))
      throw Error("세션 또는 연구 기록의 백업 형식이 올바르지 않습니다.");
    const out = {v:2,sessions:b.sessions,subscriptions:b.subscriptions,research_gaps:b.research_gaps,paper_reading:b.paper_reading};
    if (b.clerkship_notes && Object.keys(b.clerkship_notes).length) out.clerkship_notes = b.clerkship_notes;
    return out;
  }
  // 백업 한 줄 요약 — 복구 전에 「지금 이 기기」와 「백업 파일」을 나란히 보여 준다.
  function backupSummary(b) {
    const notes = Object.keys(b.clerkship_notes || {}).length;
    return "세션 " + Object.values(b.sessions).filter(s => s && s.value).length + " · 구독 " + b.subscriptions.length +
      " · 연구 공백 " + Object.keys(b.research_gaps).length + " · 논문 읽기 " + Object.keys(b.paper_reading).length +
      (notes ? " · 실습 메모 " + notes : "");
  }
  /* </sessions-core> */
  const key = "medkos_sessions_v2", old = "medkos_quiz_progress", stamps = "medkos_portable_ts";
  const read = (k, fallback) => JSON.parse(localStorage.getItem(k) || JSON.stringify(fallback));
  const write = (k,v) => localStorage.setItem(k,JSON.stringify(v));
  const now = () => new Date().toISOString();
  function all() {
    try {
      const current = read(key,{}), legacy = read(old,null), merged = migrateProgress(legacy,current,now());
      if (current !== merged) write(key,merged);
      if (legacy && validSession(slot(legacy),legacy) && merged[slot(legacy)]) localStorage.removeItem(old);
      return merged;
    } catch (_) { return {}; }
  }
  function touch(domain,id,lazy) {
    if (domain) {
      const times = read(stamps,{});
      times[domain + "/" + id] = now();
      write(stamps,times);
    }
    window.MEDKOS_TRACKS_SYNC?.touch("sessions",lazy ? {lazy:true} : undefined);
  }
  // 퀴즈 진행 · 읽던 자리는 문항마다 · 스크롤이 멈출 때마다 저장된다. 값이 그대로면 시각을 새로 찍지 않고,
  // 바뀌었어도 동기화는 느리게 깨운다(tracks-sync.js 「느린 동기화」) — 올릴 때마다 커밋이 하나씩 남기 때문이다.
  function put(kind,value) {
    if (!kinds.includes(kind) || value != null && !validSession(kind,value)) return false;
    try {
      const current = all();
      if (sameValue(current[kind],value)) return true;
      write(key,{...current,[kind]:{at:now(),value:value || null}});
      touch(null,null,true);
      return true;
    } catch (_) { return false; }
  }
  function get(kind) { return all()[kind]?.value || null; }
  function backup() {
    return validateBackup({v:2,sessions:all(),subscriptions:read("medkos_subscriptions",[]),
      research_gaps:read("medkos_research_gaps",{}),paper_reading:read("medkos_paper_reading",{})});
  }
  const noteKey = "medkos_clerkship_notes";
  function notes() {
    try {
      const n = read(noteKey,{});
      return record(n) ? Object.fromEntries(Object.entries(n).filter(([,text]) => typeof text === "string" && text.trim())) : {};
    } catch (_) { return {}; }
  }
  // 파일로 내려받는 백업 — 동기화에 쓰는 backup() 에 실습 메모를 더한다.
  function exportBackup() { return validateBackup({...backup(),clerkship_notes:notes()}); }
  function portable() {
    const b = backup(), t = read(stamps,{}), rows = {};
    for (const key of Object.keys(t)) rows[key] = {at:t[key],value:null};
    for (const [id,r] of Object.entries(b.sessions)) rows["sessions/"+id] = r;
    for (const name of ["subscriptions","research_gaps","paper_reading"]) {
      const items = name === "subscriptions" ? (b.subscriptions.length || t["subscriptions/list"] ? {list:b.subscriptions} : {}) : b[name];
      for (const [id,value] of Object.entries(items)) {
        const k = name + "/" + id;
        rows[k] = {at:t[k] || "1970-01-01T00:00:00.000Z",value};
      }
    }
    return rows;
  }
  function apply(rows) {
    const b = backup(), times = read(stamps,{});
    for (const [k,r] of Object.entries(rows)) {
      const [name,id] = k.split("/");
      if (name === "sessions") { b.sessions[id] = r; continue; }
      if (k === "subscriptions/list") b.subscriptions = r.value || [];
      else if (["research_gaps","paper_reading"].includes(name) && /^[a-z0-9][a-z0-9._-]*$/i.test(id)) {
        if (r.value === null) delete b[name][id];
        else b[name][id] = r.value;
      } else continue;
      times[k] = r.at;
    }
    validateBackup(b);
    const writes = {[key]:b.sessions,[stamps]:times,medkos_subscriptions:b.subscriptions,
      medkos_research_gaps:b.research_gaps,medkos_paper_reading:b.paper_reading};
    const previous = Object.keys(writes).map(k => [k,localStorage.getItem(k)]);
    try { for (const [k,v] of Object.entries(writes)) write(k,v); }
    catch (e) {
      for (const [k,v] of previous) if (v == null) localStorage.removeItem(k); else localStorage.setItem(k,v);
      throw e;
    }
  }
  function restore(b) {
    validateBackup(b);
    const rows = portable(), stamp = now();
    for (const k of kinds) rows["sessions/"+k] = {at:stamp,value:b.sessions[k]?.value || null};
    rows["subscriptions/list"] = {at:stamp,value:b.subscriptions};
    for (const name of ["research_gaps","paper_reading"]) {
      for (const k of Object.keys(rows)) if (k.startsWith(name+"/")) rows[k] = {at:stamp,value:null};
      for (const [id,value] of Object.entries(b[name])) rows[name+"/"+id] = {at:stamp,value};
    }
    apply(rows);
    // 실습 메모는 백업에 든 기간만 덮어쓴다 — 백업에 없는 기간의 메모는 지우지 않는다.
    if (b.clerkship_notes) write(noteKey,{...notes(),...b.clerkship_notes});
    touch();
  }
  let stopReading;
  function watchReading(type,id,host) {
    if (stopReading) stopReading();
    if (!id) return;
    const previous = get("reading");
    if (previous?.type === type && previous.id === id && new URLSearchParams(location.search).has("resume"))
      requestAnimationFrame(() => window.scrollTo(0,previous.scroll));
    let timer;
    const save = () => (!host || host.getClientRects().length) && put("reading",{type,id,scroll:Math.max(0,Math.round(window.scrollY))});
    const move = () => { clearTimeout(timer); timer = setTimeout(save,400); };
    move();
    window.addEventListener("scroll",move,{passive:true});
    const flush = () => { clearTimeout(timer); save(); };
    window.addEventListener("pagehide",flush,{once:true});
    stopReading = () => { clearTimeout(timer); window.removeEventListener("scroll",move); window.removeEventListener("pagehide",flush); };
  }
  function home(resume) {
    const el = id => document.getElementById(id);
    const labels = ["KMLE","USMLE","영상","성좌 통합","임상 추론","읽던 자료"];
    function draw() {
      const list = el("sessionList");
      list.replaceChildren();
      for (const [i,k] of kinds.entries()) {
        const p = get(k);
        if (!p || (k === "constellation_bridge" && !bridgeEnabled()) ||
            (k === "clinical_sim" && !window.MEDKOS_FEATURES?.ENABLE_CLINICAL_SIMULATOR)) continue;
        const btn = document.createElement("button");
        const unit = k === "reading" && p.type === "concept" && window.MEDKOS_CONCEPTS?.[p.id];
        btn.textContent = labels[i] + " · " + (p.ids ? (p.pos+1)+"/"+p.ids.length : p.steps ? (p.steps.length+1)+"/6" : unit?.title || p.id);
        btn.onclick = () => {
          if (k === "reading" && p.type === "concept" && ["shelf","basic"].includes(p.shelf))
            location.href = "index.html?view=" + p.shelf + "&read=" + encodeURIComponent(p.id) + "&resume=1";
          else if (k === "reading") location.href = (p.type === "paper" ? "papers.html?id=" : "index.html?concept=") +
            encodeURIComponent(p.id) + "&resume=1";
          else if (k === "clinical_sim") location.href = "constellation.html?resume=clinical#scope=research";
          else resume(p);
        };
        list.append(btn);
      }
      if (!list.children.length) list.textContent = "이어갈 세션이 없습니다.";
    }
    let pending;
    const message = el("backupMessage");
    el("saveBackup").onclick = () => {
      try {
        const link = document.createElement("a");
        link.download = "medkos-backup.json";
        link.href = URL.createObjectURL(new Blob([JSON.stringify(exportBackup())],{type:"application/json"}));
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href),1000);
      } catch (e) { message.textContent = e.message; }
    };
    el("backupFile").onchange = async e => {
      el("restoreBackup").disabled = true;
      pending = null;
      const file = e.target.files[0];
      if (!file) return;
      try {
        const b = validateBackup(JSON.parse(await file.text()));
        if (el("backupFile").files[0] !== file) return;
        pending = b;
        message.textContent = "교체할 기록 · " + backupSummary(b);
        el("restoreBackup").disabled = false;
      } catch (err) { message.textContent = err.message; }
    };
    // 복구는 되돌릴 수 없다 — 백업에 없는 기록은 지워지고, 그 삭제가 동기화로 다른 기기에도 간다. 누르기 전에 한 번 묻는다(2026-12-18).
    el("restoreBackup").onclick = () => {
      if (!pending) return;
      let mine;
      try { mine = backupSummary(exportBackup()); } catch (_) { mine = "읽을 수 없음"; }
      if (!confirm("이 기기의 기록을 백업 파일 내용으로 바꿉니다.\n\n지금 이 기기 · " + mine + "\n백업 파일 · " + backupSummary(pending) +
          "\n\n백업에 없는 세션 · 구독 · 연구 공백 · 논문 읽기 기록은 지워지고, 동기화를 켠 다른 기기에서도 지워집니다. " +
          "되돌릴 수 없습니다(먼저 「JSON 내보내기」로 지금 상태를 받아 두면 안전합니다).\n\n계속할까요?")) {
        message.textContent = "복구를 취소했습니다. 이 기기의 기록은 그대로입니다.";
        return;
      }
      try { restore(pending); location.reload(); } catch (err) { message.textContent = err.message; }
    };
    document.addEventListener("medkos:tracks-sync",e => {
      if (e.detail.changed) { draw(); window.MEDKOS_BRIEFING?.refresh(); }
    });
    window.addEventListener("storage",e => { if (e.key === key) draw(); });
    draw();
    return draw;
  }
  return {get,put,all,slot,touch,portable,apply,home,watchReading,validGap,validReading};
})();
