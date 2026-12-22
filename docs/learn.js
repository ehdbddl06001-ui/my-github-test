/* 동기화 서버 주소 — 같은 주소면 상대경로, 옛 GitHub Pages 주소면 Cloudflare 주소(2026-09-22). */
var API_BASE = window.MEDKOS_API_BASE = /\.github\.io$/.test(location.hostname) ? "https://my-github-test.pages.dev/" : "";
/* MedKOS 오답 뒤 학습 흐름 — 순수 JS, 의존성 없음 (app.js 의 $·escapeHtml·label·sanitizeHtml·openZoom 을 쓴다)

   흐름(강요하지 않음 — 훑고 넘어가도, 깊게 봐도, 저장만 하고 계속 풀어도 된다):
     채점 → 오답 확인(내 답/정답 · 결정적 차이 · 학습 목표) → 선택한 오답과 정답 비교
     → 개념 정리본 → 임상 판단 도식(이 사례 경로 · 갈림 지점) → 인출 확인 → 변형 문제 → 복습 기록

   원칙
   - 답을 내기 전에는 아무것도 보이지 않는다(app.js 의 grade 뒤에만 불린다).
   - 학습 기록은 **덧붙이기만** 한다(learn-store.js — IndexedDB · 옛 localStorage medkos_learning_events 는 이전 뒤 비움). 고치거나 지우지 않는다 — 상태는 기록에서 계산한다.
   - 열람은 학습의 증거가 아니다. 해설 열람 · 정리본 읽음 · 이해 표시 · 이후 적용 성공을 따로 센다.
     「재확인 완료」는 **다음 날 이후** 같은 목표의 다른 문항·변형 문제를 맞혔을 때만.
   - 우선순위는 반복 오답과 후속 확인 실패로 정한다. 「다시 풀 날」(schedule — 2026-09-23 사용자 채택)은 틀린 날 +1일·+7일이
     기본값이지만 **최적이라는 근거로 정한 값이 아니다**(2026-09-18 지시) — 개념 복습 화면에서 바꿀 수 있다.
   - 콘텐츠는 미리 만들어 검토한다 — 여기서 생성하지 않는다(브라우저에 API 키 없음).
   - 콘텐츠의 글자는 escape 하거나 허용 태그만 남기고(sanitizeHtml), 도식은 createElementNS+textContent 로 그린다.
     스크립트·속성·외부 리소스가 끼어들 길을 만들지 않는다. 링크는 https 만.
   - 정리본·도식·문항 필드가 없어도 흐름이 멈추지 않는다(있는 것만 보여 준다). */
"use strict";

const LEARN = (() => {
  const KEY = "medkos_learning_events";
  const CONCEPTS = (window.MEDKOS_CONCEPTS && typeof window.MEDKOS_CONCEPTS === "object") ? window.MEDKOS_CONCEPTS : {};
  const STATUS = { need: "복습 필요", doing: "복습 중", done: "재확인 완료" };
  // 틀린 이유(선택). 학습자가 고르는 것이고, 앱이 「무엇을 모른다」고 단정하지 않는다.
  const REASONS = [
    ["missed_clue", "결정적 단서를 놓쳤다"],
    ["misread_clue", "단서의 의미를 다르게 해석했다"],
    ["two_options", "두 보기 사이에서 망설였다"],
    ["priority", "순서·우선순위가 헷갈렸다"],
    ["criteria", "기준·수치를 다르게 기억했다"],
    ["misread_q", "질문을 다르게 읽었다"],
    ["unsure", "확신 없이 골랐다"],
  ];
  const FLAGS = [
    ["guessed", "찍었다"],
    ["not_understood", "해설이 이해되지 않았다"],
    ["confused", "반복해서 헷갈린다"],
    ["want_note", "정리본으로 보고 싶다"],
  ];
  // 문항 오류 신고(2026-12-11) — 사건은 kind "flag" · flag "suspect"(서버 KINDS 그대로). 학습 상태에 들어가지 않는다.
  // 저장소 쪽 목록 = pipelines/question_reports.py(종류 이름이 같아야 한다).
  const SUSPECT = "suspect";
  const REPORT_WHY = [
    ["answer", "정답이 틀린 것 같다"],
    ["options", "보기가 둘 이상 맞거나 모호하다"],
    ["explanation", "해설이 문항과 안 맞는다"],
    ["typo", "오탈자 · 표기"],
    ["other", "기타"],
  ];
  const KIND_LABEL = { start: "시작", step: "평가·처치", decision: "판단", info: "추가 정보 필요", alert: "위험·이 도식 범위 밖", end: "결론" };
  const STATE_MARK = { path: "★ 이 사례", normal: "★ 정상·음성 확인", abnormal: "★ 이상 소견", unknown: "? 문항에 정보 없음", not_done: "○ 미시행" };

  /* ---------- 기록(덧붙이기만) ----------
     저장은 docs/learn-store.js(IndexedDB + 메모리 캐시 · 2026-12-11)가 한다. load() 는 그 캐시 배열을 그대로 돌려준다 —
     호출마다 parse 하지 않으므로 **받은 배열을 고치지 않는다**(정렬 · 추가가 필요하면 slice() 한 사본에). 저장소가 없는 곳
     (learn.js 만 읽는 시험 · 옛 쪽)에서는 아래 STORE_LITE 가 예전처럼 localStorage 배열 하나를 쓴다. */
  const STORE = (typeof window === "object" && window && window.MEDKOS_LEARN_STORE) || storeLite();
  function storeLite() {
    let list = null;
    const get = () => {
      if (!list) { try { const a = JSON.parse(localStorage.getItem(KEY) || "[]"); list = Array.isArray(a) ? a : []; } catch (e) { list = []; } }
      return list;
    };
    const put = () => { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; } };
    return {
      lite: true, ready: Promise.resolve(), isReady: () => true, events: get, seen: () => ({}), markSent: () => {}, on: () => {},
      status: () => ({ mode: "local", error: "", loaded: true, count: get().length, unsent: get().length }),
      add: (e) => { get().push(e); return put(); },
      merge: (incoming) => {
        const l = get(), seen = new Set(l.map((e) => e.eid));
        let n = 0;
        (Array.isArray(incoming) ? incoming : []).forEach((e) => {
          if (e && typeof e === "object" && typeof e.eid === "string" && !seen.has(e.eid) && typeof e.kind === "string") { l.push(e); seen.add(e.eid); n++; }
        });
        if (n) { l.sort((a, b) => String(a.t).localeCompare(String(b.t))); put(); }
        return n;
      },
      pending: async () => get().slice(),
      pickBatch: (p) => ({ events: p, periods: [], more: false }),
    };
  }
  /* <error-cause> */
  const causeLabels = {knowledge_gap:"지식 부족",similar_disease:"유사 질환 혼동",workup_order:"검사 순서 혼동",
    indication_confusion:"적응증 혼동",missed_clue:"단서 누락",high_conf_wrong:"확신한 오답",time_pressure:"시간 부족"};
  function suggestErrorCause({conf,ms,trap_type,wrongs=0,ok}) {
    if (ok) return null;
    const traps = {wrong_workup_order:"workup_order",wrong_indication:"indication_confusion",
      patient_condition_shift:"indication_confusion",similar_disease:"similar_disease"};
    if (Object.hasOwn(traps,trap_type)) return traps[trap_type];
    if (Object.hasOwn(causeLabels,trap_type)) return trap_type;
    if (conf === 3) return "high_conf_wrong";
    if (ms >= 90000) return "time_pressure";
    if (conf === 1 || wrongs >= 2) return "knowledge_gap";
    return ms > 0 && ms < 15000 ? "missed_clue" : "knowledge_gap";
  }
  function routeNextStudyByCause(code) {
    const routes = {knowledge_gap:"concept",similar_disease:"differential_quiz",workup_order:"clinical_sim",
      indication_confusion:"condition_variants",missed_clue:"highlight_clues",high_conf_wrong:"counterexample_first",
      time_pressure:"timed_drill"};
    return Object.hasOwn(routes,code) ? routes[code] : null;
  }
  // 채점 사건은 불변이다. 같은 답에 붙인 마지막 확인만 투영하므로 재채점이나 중복 동기화가 없다.
  function withErrorCauses(events) {
    const picked = new Map();
    for (const e of events) if (e.kind === "reason" && e.answer_eid && Object.hasOwn(causeLabels,e.error_cause)) {
      const old = picked.get(e.answer_eid);
      const order = (e.revision || 0) - (old?.revision || 0);
      if (!old || e.t > old.t || (e.t === old.t && (order > 0 || (!order && e.eid > old.eid)))) picked.set(e.answer_eid,e);
    }
    if (!picked.size) return events;
    return events.map(e => {
      const r = picked.get(e.eid);
      if (!r || !((e.kind === "answer" && !e.ok) || (e.kind === "check" && e.result === "miss"))) return e;
      return {...e,error_cause:r.error_cause};
    });
  }
  /* </error-cause> */

  function causePanel(host,q,chosen,answer=lastAnswer(q.id)) {
    if (!answer || answer.ok || host.closest(".ink-sheet")) return;
    const panel = document.createElement("section"), buttons = document.createElement("div");
    const title = document.createElement("b"), go = document.createElement("button");
    const suggested = suggestErrorCause({...answer,trap_type:q.traps?.[chosen] || q.trap_type || q.distractors?.[letterOf(chosen)]?.trap_type,
      wrongs:states()[keyOf(q)]?.wrongs});
    const actions = {concept:"핵심 정리본",differential_quiz:"30초 감별 퀴즈",clinical_sim:"단계별 임상 추론",
      condition_variants:"환자 조건 변경 문제",highlight_clues:"발문 단서 다시 보기",counterexample_first:"반례 먼저 풀기",timed_drill:"60초 집중 드릴"};
    panel.className = "brief cause-panel";
    buttons.className = "chips";
    let revision = load().filter(e => e.answer_eid === answer.eid).length;
    function select(code,save) {
      if (save) add({kind:"reason",answer_eid:answer.eid,error_cause:code,revision:++revision,reasons:[]});
      title.textContent = code ? "오답 원인 · " + causeLabels[code] : "추천 원인 · " + causeLabels[suggested] + " — 눌러서 확정";
      for (const b of buttons.children) b.setAttribute("aria-pressed",String(b.dataset.cause === code));
      const route = routeNextStudyByCause(code);
      go.hidden = !route;
      go.textContent = actions[route] || "";
      go.onclick = () => openCauseStudy(route,q);
    }
    for (const [code,label] of Object.entries(causeLabels)) {
      const b = document.createElement("button");
      b.className = "chip"; b.type = "button"; b.dataset.cause = code;
      b.textContent = (code === suggested ? "추천 · " : "") + label;
      b.onclick = () => select(code,true);
      buttons.append(b);
    }
    select(answer.error_cause,false);
    panel.append(title,buttons,go);
    host.append(panel);
  }

  function load() { return memo("causes","",() => withErrorCauses(STORE.events())); }
  /* 계산 캐시(2026-12-11) — 기록은 덧붙이기만 하므로 저장소 판(사건이 늘 때만 +1)이 같으면 states() · schedule() 결과도 같다.
     예전에는 복습 예정 목표마다 기록 전체를 두 번씩 훑어(pickRetest) 사건 12만 건에서 첫 화면이 26초였다(헤드리스 크롬 실측).
     **돌려받은 값은 읽기만 한다**(고치면 다음 호출이 그 값을 본다). 문항 · 정리본 번들이 나중에 더 실리면 invalidate() 를 부른다
     (기록의 목표를 지금 번들로 다시 읽기 때문). 저장소에 판이 없는 곳(storeLite — vm 시험)은 캐시하지 않는다. */
  const MEMO = {};
  let MEMO_EPOCH = 0;
  function memo(name, extra, fn) {
    if (typeof STORE.version !== "function") return fn();
    const k = MEMO_EPOCH + ":" + STORE.version() + ":" + STORE.events().length + ":" + extra;
    const m = MEMO[name];
    if (m && m.k === k) return m.v;
    const v = fn();
    MEMO[name] = { k, v };
    return v;
  }
  function invalidate() { MEMO_EPOCH += 1; }
  function device() { return (typeof SYNC === "object" && SYNC.device) || "web"; }
  function add(ev) {
    const e = Object.assign({}, ev, {
      eid: `${device()}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      t: new Date().toISOString(), day: kstDay(), device: device(),
    });
    STORE.add(e);
    // 답 하나마다 보내지 않는다 — 마지막 사건 뒤 조용히 IDLE_SYNC 지나면(덱 끝 · 나가기 · 화면 가림은 바로)
    scheduleLearnSync(IDLE_SYNC);
    return e;
  }
  // 다른 기기·내보낸 파일과 합칠 때: eid 합집합(기존 기록은 그대로). source "import" 는 서버에 보낼 것으로 표시한다.
  function mergeEvents(incoming, source) {
    const n = STORE.merge(incoming, { source: source || "import" });
    if (n && source !== "server") scheduleLearnSync(IDLE_SYNC);
    return n;
  }
  function kstDay(t) { return new Date((t ? Date.parse(t) : Date.now()) + 9 * 3600 * 1000).toISOString().slice(0, 10); }

  /* ---------- 문항·정리본 조회 ---------- */
  let BY_ID = null;
  function qById(id) {
    if (!BY_ID) {
      BY_ID = {};
      [KMLE, USMLE, IMAGING].forEach((arr) => arr.forEach((q) => { if (q && q.id && !BY_ID[q.id]) BY_ID[q.id] = q; }));
    }
    return BY_ID[id] || null;
  }
  function concept(id) { return id && CONCEPTS[id] ? CONCEPTS[id] : null; }
  // 이 문항의 목표를 다룬 정리본이 아직 없을 때, 같은 주제(cn.과.주제)의 다른 정리본 — 목표가 다르므로 「같은 주제」라고 밝히고 연다(2026-12-22).
  function nearConcepts(objective) {
    const t = String(objective || "").split(".");
    if (concept(objective) || t.length < 4) return [];
    const head = t.slice(0, 3).join(".") + ".";
    return Object.keys(CONCEPTS).filter((id) => id.startsWith(head)).sort().slice(0, 2).map((id) => CONCEPTS[id]);
  }
  function nearHtml(q) {
    return nearConcepts(q.objective).map((c) => `<button type="button" class="small" data-open-near="${escapeHtml(c.id)}">같은 주제 정리본 — ${escapeHtml(c.title)}</button>`).join(" ");
  }
  // 그 정리본에서 내가 틀린 문항(도식 경로가 있는 것만, 최근에 틀린 것부터 넷까지) — 필기장이 도식에 「내가 틀린 사례」로 그린다.
  // 학습 기록의 오답이 먼저이고, 기록이 생기기 전의 오답(오답노트에만 있다)이 뒤에 온다.
  function wrongCases(cid) {
    const seen = {}, out = [];
    const take = (qid) => {
      if (!qid || seen[qid]) return;
      seen[qid] = 1;
      const q = qById(qid);
      if (q && q.objective === cid && (q.casePath || []).length) out.push(q);
    };
    load().filter((e) => e && e.kind === "answer" && !e.ok && e.qid).sort((a, b) => String(b.t).localeCompare(String(a.t))).forEach((e) => take(e.qid));
    try { if (typeof wrongIds === "function") Array.from(wrongIds()).sort().reverse().forEach(take); } catch (e) { /* 오답노트를 못 읽으면 기록만 쓴다 */ }
    return out.slice(0, 4);
  }
  function keyOf(q) { return q && q.objective ? q.objective : "q:" + (q && q.id); }
  function reviewKey(e) {
    return e.objective || (e.qid ? ((qById(e.qid) || {}).objective || "q:" + e.qid) : null);
  }
  function letterOf(i) { return "ABCDE"[i] || ""; }

  /* ---------- 상태 계산(기록에서만) ---------- */
  /* <knowledge-core> */
  function knowledgeReview(changes, lastStudiedDay, today) {
    if (!lastStudiedDay) return null;
    const change = (changes || []).filter(r => r.major !== false && r.date > lastStudiedDay && r.date <= today)
      .sort((a,b) => b.date.localeCompare(a.date))[0];
    return change ? {reReviewReason:"knowledge_changed", change} : null;
  }
  /* </knowledge-core> */
  function changeRecord(cid) { return window.MEDKOS_KNOWLEDGE_CHANGES?.[cid] || {}; }
  function changeHtml(cid) {
    const r = changeRecord(cid);
    if (!r.changes?.length && !r.changed?.length) return "";
    const labels = {guideline_update:"지침 개정",new_evidence:"근거 추가",diagnostic_criteria:"진단 기준",
      treatment_order:"치료 순서",retraction_correction:"정정·철회 영향",exam_vs_clinical_diff:"시험·임상 차이"};
    return '<aside class="knowledge-diff"><b>변경 전후 비교</b>' +
      (r.changed.length ? " · 수정된 절 " + escapeHtml(r.changed.join(" / ")) : "") +
      r.changes.map(e => '<p><strong>' + escapeHtml(e.date + " · " + labels[e.type] + " " + (e.section || "")) +
        '</strong><br>이전 ' + escapeHtml(e.before || "—") + '<br>변경 <mark>' +
        escapeHtml(e.after || e.summary || "—") + '</mark> ' + escapeHtml(e.source || "") + '</p>').join("") + '</aside>';
  }
  function states() { return memo("states", "", computeStates); }
  function computeStates() {
    const ev = load();
    const S = {};
    const get = (key) => (S[key] = S[key] || {
      key, objective: key.startsWith("q:") ? null : key, qids: new Set(), wrongs: 0, wrongQids: new Set(),
      lastWrongT: "", lastWrongDay: "", followFails: 0, followOk: 0, applied: false, appliedT: "",
      viewedExpl: false, viewedNote: false, understood: false, later: false, flags: {}, reasons: {}, chosen: [],
      checksOk: 0, checksMiss: 0, memo: "", lastT: "", active: false, confWrong: 0,
    });
    ev.forEach((e) => {
      // 문항 오류 신고(flag suspect)는 문항에 대한 기록이지 내 학습의 증거가 아니다 — 상태 계산에서 통째로 뺀다(learning_log.py 와 같다)
      if (e.kind === "flag" && e.flag === SUSPECT) return;
      // 기록의 objective 는 푼 순간의 값이다 — 정리본이 나중에 생긴 문항은 지금의 목표로 모은다(learning_log.py 와 같은 규칙)
      const key = reviewKey(e);
      if (!key) return;
      const s = get(key);
      if (e.kind === "answer" || e.kind === "check" || (e.kind === "view" && ["note","read"].includes(e.what))) {
        const day = e.day || kstDay(e.t);
        if (!s.lastStudiedDay || day > s.lastStudiedDay) s.lastStudiedDay = day;
      }
      s.lastT = e.t > s.lastT ? e.t : s.lastT;
      if (e.qid && e.mode !== "variant") s.qids.add(e.qid);
      if (e.kind === "answer") {
        // 확신도(2026-12-11, 선택): 찍어서 맞힘 = 「찍었다」 표시와 같은 효과 · 확신한 오답 = 우선순위 가산
        const cf = Number.isInteger(e.conf) && e.conf >= 1 && e.conf <= 3 ? e.conf : 0;
        if (e.ok && cf === 1) s.flags.guessed = true;
        if (!e.ok && cf === 3) s.confWrong++;
        if (!e.ok) {
          s.wrongs++; s.wrongQids.add(e.qid); s.lastWrongT = e.t; s.lastWrongDay = e.day || kstDay(e.t);
          s.applied = false; s.active = false;          // 상태는 마지막 오답 뒤의 활동만 본다
          if (e.chosenText) s.chosen.push({ qid: e.qid, text: e.chosenText, answer: e.answerText || "", day: e.day });
          if (s.wrongs > 1 || e.mode === "variant") s.followFails++;
        } else if (s.wrongs) {
          const later = (e.day || kstDay(e.t)) > s.lastWrongDay;
          const other = e.mode === "variant" || !s.wrongQids.has(e.qid);
          if (later && other) { s.applied = true; s.appliedT = e.t; } else { s.followOk++; s.active = true; }
        }
      } else if (e.kind === "view") {
        if (e.what === "explanation") s.viewedExpl = true;
        if (e.what === "note") s.viewedNote = true;
      } else if (e.kind === "check") {
        if (e.result === "ok") { s.checksOk++; if (s.wrongs) s.followOk++; } else { s.checksMiss++; s.followFails++; }
        s.active = true;
      } else if (e.kind === "understood") { s.understood = true; s.active = true; }
      else if (e.kind === "later") s.later = true;
      else if (e.kind === "flag") s.flags[e.flag] = !!e.on;
      else if (e.kind === "reason") { (e.reasons || []).forEach((r) => { s.reasons[r] = (s.reasons[r] || 0) + 1; }); }
      else if (e.kind === "memo") s.memo = String(e.text || "");
    });
    Object.values(S).forEach((s) => {
      const review = knowledgeReview(changeRecord(s.objective).changes,s.lastStudiedDay,kstDay());
      if (review) Object.assign(s,review);
      const flagged = Object.values(s.flags).some(Boolean);
      if (!s.wrongs && !flagged && !s.later) { s.status = null; return; }
      if (s.applied) s.status = "done";
      else if (s.active) s.status = "doing";   // 마지막 오답 뒤 능동적 후속 활동(인출 확인·변형 문제·이해 표시). 열람만으로는 바뀌지 않는다
      else s.status = "need";
      s.priority = s.wrongs * 2 + s.followFails * 2 + (s.flags.confused ? 2 : 0) + (s.flags.not_understood ? 1 : 0)
        + (s.flags.guessed ? 1 : 0) + s.confWrong * 2 + (s.status === "done" ? -10 : 0);
    });
    return S;
  }
  /* ---------- 다시 풀 날(learning_log.py 의 schedule() 과 같은 규칙 — test_learning_books.py 가 같은 픽스처로 본다) ----------
     틀리면 그날이 기준일·0단계. 기준일 + 간격[단계] 일 이후에 같은 목표 문항(변형 포함)을 맞히면 한 단계 올라가고 그날이 새 기준일.
     예정일 전에 맞힌 것은 연습(단계 그대로). 마지막 단계를 넘기면 예정 끝. 다시 틀리면 0단계. */
  const STEPS_KEY = "medkos_review_steps";
  const DEFAULT_STEPS = [1, 7];
  function parseSteps(v) {
    const parts = Array.isArray(v) ? v : String(v == null ? "" : v).replace(/\s/g, "").split(",");
    const out = [];
    for (const x of parts) {
      if (!/^\d+$/.test(String(x))) return DEFAULT_STEPS.slice();
      const n = parseInt(String(x), 10);
      if (n < 1 || n > 365) return DEFAULT_STEPS.slice();
      out.push(n);
    }
    return out.length ? out.slice(0, 6) : DEFAULT_STEPS.slice();
  }
  function reviewSteps() { try { return parseSteps(localStorage.getItem(STEPS_KEY)); } catch (e) { return DEFAULT_STEPS.slice(); } }
  function setReviewSteps(v) { const s = parseSteps(v); try { localStorage.setItem(STEPS_KEY, s.join(",")); } catch (e) { /* 저장 불가 — 이번 화면만 */ } return s; }
  function addDays(day, n) {
    const d = new Date(String(day) + "T00:00:00Z");
    if (isNaN(d.getTime())) return "";
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function schedule(steps) {
    const st = steps ? parseSteps(steps) : reviewSteps();
    return memo("schedule", st.join(","), () => computeSchedule(st));
  }
  function computeSchedule(st) {
    const out = {};
    load().slice().sort((a, b) => String(a.t).localeCompare(String(b.t)) || String(a.eid).localeCompare(String(b.eid))).forEach((e) => {
      if (e.kind !== "answer") return;
      const key = reviewKey(e);
      if (!key) return;
      const day = e.day || kstDay(e.t);
      const r = out[key];
      if (!e.ok) out[key] = { stage: 0, total: st.length, anchor: day, due: addDays(day, st[0]) };
      else if (r && r.due && day >= r.due) {
        r.stage++; r.anchor = day;
        r.due = r.stage < st.length ? addDays(day, st[r.stage]) : "";
      }
    });
    for (const s of Object.values(states())) if (s.reReviewReason) {
      const r = out[s.key] || {stage:0,total:st.length,anchor:s.lastStudiedDay};
      out[s.key] = {...r, due:r.due && r.due < s.change.date ? r.due : s.change.date, reReviewReason:s.reReviewReason};
    }
    return out;
  }
  function dueKeys() {
    const today = kstDay();
    const sc = schedule();
    return Object.keys(sc).filter((k) => sc[k].due && sc[k].due <= today);
  }
  // 다시 풀 문항 고르기: ① 틀린 문항에서 나온 변형(안 푼 것) ② 같은 목표의 다른 변형 ③ 같은 목표의 안 푼 다른 문항 ④ 틀린 문항 그대로
  function pickRetest(key) {
    const s = states()[key];
    if (!s) return null;
    const done = memo("answered", "", () => new Set(load().filter((e) => e.kind === "answer").map((e) => e.qid)));
    const c = concept(s.objective);
    const vs = (c && c.variants) || [];
    const fresh = vs.filter((v) => !done.has(v.id));
    const own = fresh.find((v) => v.of && s.wrongQids.has(v.of));
    if (own) return { type: "variant", c, v: own };
    if (fresh.length) return { type: "variant", c, v: fresh[0] };
    if (s.objective) {
      for (const arr of [KMLE, USMLE, IMAGING]) {
        const q = arr.find((x) => x && x.objective === s.objective && !done.has(x.id) && !s.wrongQids.has(x.id));
        if (q) return { type: "q", id: q.id };
      }
    }
    if (s.reReviewReason) {
      const q = [...KMLE,...USMLE,...IMAGING].find(x => x.objective === key);
      if (q) return {type:"q",id:q.id};
    }
    const first = Array.from(s.wrongQids).find((id) => id && id.indexOf("#") < 0 && qById(id));
    return first ? { type: "q", id: first } : null;
  }

  function phaseFor(key) {
    const s = states()[key];
    return s && s.lastWrongDay && kstDay() > s.lastWrongDay ? "delayed" : "immediate";
  }

  /* ---------- 채점 훅 ---------- */
  // track: 그 문항이 나온 칸(weak 🎯 약점 · base ⚖️ 기본, 2026-11-29 두 칸 학습) — 다시 풀기 등 칸이 없으면 남기지 않는다
  // sig: 풀이 시간 · 확신도(app.js answerSignalFields — {ms, msCapped, conf} 중 잰 것만, 2026-12-11)
  function signalOf(sig) {
    const o = {};
    if (sig && typeof sig.ms === "number" && sig.ms >= 0) { o.ms = Math.round(sig.ms); if (sig.msCapped) o.msCapped = true; }
    if (sig && Number.isInteger(sig.conf) && sig.conf >= 1 && sig.conf <= 3) o.conf = sig.conf;
    return o;
  }
  function onAnswer(q, chosenIdx, ok, track, sig) {
    const ci = q.answer - 1;
    add(Object.assign({ kind: "answer", qid: q.id, qver: q.qversion || 1, exam: q.exam || q.src || (typeof exam === "function" ? exam() : ""),
      objective: q.objective || null, chosen: letterOf(chosenIdx), correct: letterOf(ci), ok,
      chosenText: q.options[chosenIdx] || "", answerText: q.options[ci] || "", mode: "deck" }, track ? { track } : {}, signalOf(sig)));
    add({ kind: "view", what: "explanation", qid: q.id, objective: q.objective || null });
  }

  // 퀴즈 덱에서 푼 변형 문제(app.js 변형 덱) — 개념 복습 화면의 변형 풀기(renderVariant)와 같은 기록을 남긴다
  function onVariantAnswer(q, chosenIdx, ok, sig) {
    const ci = q.answer - 1;
    add(Object.assign({ kind: "answer", mode: "variant", qid: q.id, objective: q.objective, chosen: letterOf(chosenIdx), correct: letterOf(ci), ok,
      chosenText: q.options[chosenIdx] || "", answerText: q.options[ci] || "", phase: phaseFor(q.objective) }, signalOf(sig)));
  }
  // 이 문항의 마지막 채점 기록(확신한 오답 문구 · 신고 상자의 「내 답」)
  function lastAnswer(qid) {
    let last = null;
    load().forEach((e) => { if (e && e.kind === "answer" && e.qid === qid && (!last || String(e.t) >= String(last.t))) last = e; });
    return last;
  }

  /* ---------- 문항 오류 신고(2026-12-11) ---------- */
  // 그 문항의 마지막 신고 기록(취소는 on:false 사건 — 고치거나 지우지 않는다)
  function suspectOf(qid) {
    let last = null;
    load().forEach((e) => {
      if (e && e.kind === "flag" && e.flag === SUSPECT && e.qid === qid
        && (!last || String(e.t) > String(last.t) || (e.t === last.t && String(e.eid) > String(last.eid)))) last = e;
    });
    return last && last.on ? last : null;
  }
  function reportHtml(q) {
    if (!q || !q.id) return "";
    const cur = suspectOf(q.id);
    const whyT = (k) => (REPORT_WHY.find((x) => x[0] === k) || [k, k])[1];
    if (cur) {
      return `<div class="qreport done" data-qreport="1"><span class="qreport-st">신고함 · ${escapeHtml(whyT(cur.why))}`
        + (cur.note ? ` — ${escapeHtml(cur.note)}` : "") + ` · ${escapeHtml(cur.day || "")}</span>`
        + ` <button type="button" class="small" data-qr-cancel="1">신고 취소</button></div>`;
    }
    return `<details class="qreport" data-qreport="1"><summary>이 문항이 이상하다(신고)</summary>`
      + `<div class="learn-sub">무엇이 이상한가요 — 하나를 고르세요. 신고는 복습 목록 · 학습 상태에 영향을 주지 않습니다.</div>`
      + `<div class="qreport-why">` + REPORT_WHY.map(([k, t]) => `<button type="button" class="chip" data-qr-why="${k}" aria-pressed="false">${escapeHtml(t)}</button>`).join("") + `</div>`
      + `<input type="text" class="qreport-note" maxlength="200" placeholder="한 줄 메모(선택, 200자 · 저장소에 남으니 개인정보는 쓰지 않기)" aria-label="신고 메모" />`
      + `<div class="row"><button type="button" class="small" data-qr-send="1" disabled>신고하기</button></div></details>`;
  }
  function report(q, why, note, on) {
    // 판: 문항은 번들의 qversion(frontmatter version), 변형은 그 정리본의 version — question_reports.py 가 판이 올라가면 닫는다
    const qver = q.isVariant ? Number((concept(q.objective) || {}).version) || 1 : q.qversion || 1;
    const e = { kind: "flag", flag: SUSPECT, on: !!on, qid: q.id, qver, exam: q.exam || q.src || "" };
    if (on) { e.why = why; const n = String(note || "").trim().slice(0, 200); if (n) e.note = n; }
    return add(e);
  }
  function bindReport(root, q) {
    const box = root && root.querySelector("[data-qreport]");
    if (!box) return;
    const redraw = () => {
      const tmp = document.createElement("div");
      tmp.innerHTML = reportHtml(q);
      const nb = tmp.firstElementChild;
      if (nb) { box.replaceWith(nb); bindReport(root, q); }
    };
    const cancel = box.querySelector("button[data-qr-cancel]");
    if (cancel) { cancel.onclick = () => { report(q, "", "", false); redraw(); }; return; }
    let why = "";
    const send = box.querySelector("button[data-qr-send]");
    box.querySelectorAll("button[data-qr-why]").forEach((b) => {
      b.onclick = () => {
        why = b.getAttribute("data-qr-why");
        box.querySelectorAll("button[data-qr-why]").forEach((x) => setPressed(x, x === b));
        send.disabled = false;
      };
    });
    send.onclick = () => {
      if (!why) return;
      report(q, why, (box.querySelector(".qreport-note") || {}).value, true);
      redraw();
    };
  }

  /* ---------- 오답 화면 첫 부분 ---------- */
  function wrongPanelHtml(q, chosenIdx) {
    const ci = q.answer - 1;
    const L = String(letterOf(chosenIdx));
    const dist = (q.distractors && q.distractors[L]) || null;
    const d = q.design || {};
    const c = concept(q.objective);
    const diff = (dist && dist.discriminator) || d.discriminator || "";
    const goal = c ? c.objective : (d.decision || "");
    let h = `<section class="learn" data-learn="1">`
      + `<div class="learn-h">오답 확인</div>`
      + `<div class="learn-ab"><div class="mine"><span class="k">내 답</span>${label(chosenIdx, q)} ${escapeHtml(q.options[chosenIdx])}</div>`
      + `<div class="ans"><span class="k">정답</span>${label(ci, q)} ${escapeHtml(q.options[ci])}</div></div>`;
    const la = lastAnswer(q.id);
    if (la && !la.ok && la.conf === 3) h += `<div class="learn-row conf-wrong"><span class="k">확신한 오답</span>확신하고 고른 답이 틀렸습니다 — 잘못 알고 있던 내용일 수 있습니다. 복습 순서를 앞당깁니다.</div>`;
    if (diff) h += `<div class="learn-row"><span class="k">결정적 차이</span>${escapeHtml(diff)}</div>`;
    if (goal) h += `<div class="learn-row"><span class="k">학습 목표</span>${escapeHtml(goal)}</div>`;
    const sc = schedule()[keyOf(q)];
    if (sc && sc.due) h += `<div class="learn-row"><span class="k">다시 풀 날</span>${escapeHtml(sc.due)} — 개념 복습 ▸ 「오늘 다시 풀 것」에 나옵니다(가능하면 변형 문항으로)</div>`;
    if (dist) h += distCard(q, chosenIdx, dist, true);
    const others = q.distractors ? Object.keys(q.distractors).filter((k) => k !== L) : [];
    if (others.length) {
      h += `<details class="learn-others"><summary>다른 오답 보기와의 비교 (${others.length})</summary>`
        + others.map((k) => distCard(q, "ABCDE".indexOf(k), q.distractors[k], false)).join("") + `</details>`;
    }
    h += `<div class="learn-reasons"><div class="learn-sub">왜 이 답을 골랐는지 떠오르면 표시해 두세요 (선택)</div>`
      + REASONS.map(([k, t]) => `<button type="button" class="chip" data-reason="${k}" aria-pressed="false">${escapeHtml(t)}</button>`).join("")
      + `</div>`;
    h += `<div class="learn-actions">`
      + (c ? `<button type="button" class="primary" data-open-concept="${escapeHtml(c.id)}">개념 정리본 · 판단 도식 열기</button>`
           : (q.objective ? `<span class="muted">이 문항의 개념 정리본은 아직 준비 중입니다(목표 ${escapeHtml(q.objective)}).</span> ${nearHtml(q)}` : ""))
      + `<button type="button" data-later="1">나중에 복습 — 저장하고 계속</button></div>`
      + `<div class="learn-concept" hidden></div></section>`;
    return h;
  }
  function distCard(q, idx, dist, open) {
    const row = (k, v) => (v ? `<div class="dc-row"><span class="k">${k}</span>${escapeHtml(v)}</div>` : "");
    return `<div class="distcard${open ? " chosen" : ""}"><div class="dc-h">${open ? "선택한 " : ""}${label(idx, q)} ${escapeHtml(q.options[idx] || "")} ↔ 정답 ${label(q.answer - 1, q)}</div>`
      + row("왜 끌리는가", dist.tempting) + row("왜 정답이 먼저인가", dist.answer_first)
      + row("가르는 소견", dist.discriminator)
      + (dist.when_right ? row("이 보기가 맞는 경우", dist.when_right) : "") + `</div>`;
  }
  // 맞힌 문항에도 표시(찍었다·정리본 원함 등)를 남길 수 있게
  function flagRowHtml(q) {
    return `<div class="learn-flags" data-flags="1"><span class="learn-sub">표시(선택):</span>`
      + FLAGS.map(([k, t]) => `<button type="button" class="chip" data-flag="${k}" aria-pressed="false">${escapeHtml(t)}</button>`).join("")
      + (concept(q.objective) ? ` <button type="button" class="small" data-open-concept="${escapeHtml(q.objective)}">개념 정리본</button>` : " " + nearHtml(q))
      + `<div class="learn-concept" hidden></div></div>`;
  }

  function bind(root, q, chosenIdx) {
    if (!root) return;
    const key = keyOf(q);
    const S = states()[key] || { flags: {} };
    root.querySelectorAll("button[data-flag]").forEach((b) => {
      const f = b.getAttribute("data-flag");
      setPressed(b, !!S.flags[f]);
      b.onclick = () => {
        const on = b.getAttribute("aria-pressed") !== "true";
        setPressed(b, on);
        add({ kind: "flag", flag: f, on, qid: q.id, objective: q.objective || null });
      };
    });
    const picked = new Set();
    root.querySelectorAll("button[data-reason]").forEach((b) => {
      b.onclick = () => {
        const r = b.getAttribute("data-reason");
        if (picked.has(r)) picked.delete(r); else picked.add(r);
        setPressed(b, picked.has(r));
        add({ kind: "reason", qid: q.id, objective: q.objective || null, reasons: Array.from(picked) });
      };
    });
    root.querySelectorAll("button[data-later]").forEach((b) => {
      b.onclick = () => {
        add({ kind: "later", qid: q.id, objective: q.objective || null });
        b.textContent = "✓ 복습 목록에 저장됨"; b.disabled = true;
        const nb = $("nextBtn"); if (nb) nb.focus();
      };
    });
    root.querySelectorAll("button[data-open-concept]").forEach((b) => {
      b.onclick = () => {
        const box = b.closest("[data-learn],[data-flags]").querySelector(".learn-concept");
        if (!box) return;
        if (!box.hidden) { box.hidden = true; return; }
        renderConcept(box, b.getAttribute("data-open-concept"), q, chosenIdx);
        box.hidden = false;
        box.scrollIntoView({ block: "start", behavior: "smooth" });
      };
    });
    root.querySelectorAll("button[data-open-near]").forEach((b) => {
      b.onclick = () => {
        const box = b.closest("[data-learn],[data-flags]").querySelector(".learn-concept"), cid = b.getAttribute("data-open-near");
        if (!box) return;
        if (!box.hidden && box.dataset.near === cid) { box.hidden = true; return; }
        box.dataset.near = cid;
        renderConcept(box, cid, null, null);      // 문항은 넘기지 않는다 — 넘기면 이 문항이 다른 목표의 학습 기록에 섞인다
        box.hidden = false;
        box.scrollIntoView({ block: "start", behavior: "smooth" });
      };
    });
  }
  function setPressed(b, on) { b.setAttribute("aria-pressed", on ? "true" : "false"); b.classList.toggle("on", on); }

  /* ---------- 개념 정리본 ---------- */
  // over = 필기장(ink.js)이 넘기는 「내 필기본」의 고정 사본 — 원본이 고쳐진 뒤에도 내가 쓴 판을 그대로 그린다.
  // opts.form — 1 = 판형 12 전의 모양. 필기장(ink.js)이 그 모양일 때 써 둔 필기가 글자와 어긋나지 않게 고른다. 기본은 2(판형 12 · 2026-11-23).
  function renderConcept(box, cid, q, chosenIdx, over, opts) {
    // 정리본 본문 조각이 아직 없으면(첫 화면은 머리만 싣는다 — bundles.js) 받는 동안 「불러오는 중」, 받으면 다시 그린다
    if (!over && typeof MEDKOS_LAZY === "object" && !MEDKOS_LAZY.conceptReady(cid)) { MEDKOS_LAZY.waitConcept(box, cid, () => renderConcept(box, cid, q, chosenIdx, over, opts)); return; }
    const c = over || concept(cid);
    if (!c) { box.innerHTML = `<p class="muted">개념 정리본을 찾지 못했습니다(${escapeHtml(cid)}).</p>`; return; }
    if (!opts?.reader && !over && !q && !box.closest("dialog")) window.MEDKOS_SESSIONS?.watchReading("concept",cid,box);
    if (!opts?.snapshot) add({ kind: "view", what: "note", objective: cid, qid: q ? q.id : null });
    const L = q && chosenIdx != null && chosenIdx !== q.answer - 1 ? letterOf(chosenIdx) : "";
    const dist = L && q.distractors ? q.distractors[L] : null;
    const splitNode = dist && dist.split ? dist.split : "";
    const f2 = !(opts && opts.form === 1) && Array.isArray(c.slots);      // 옛 사본(떠 둔 판)에는 slots 가 없다 — 옛 모양으로 그린다
    const rev = c.reviewStatus === "reviewed"
      ? `<span class="badge-ok">내용 검토 완료</span>`
      : `<span class="badge-warn">의학적 내용 검토 전 — 형식 검사만 통과</span>`;
    // 「시험 쟁점」이 해당 없음 한 줄이면 절을 세우지 않고 머리의 배지로 줄인다
    const clean = f2 && c.issues && c.issues.none ? ` · <span class="badge-plain" title="${escapeHtml(c.issues.ref || "")}">Harrison 대조 · 충돌 없음</span>` : "";
    let h = `<article class="concept${f2 ? " f2" : ""}"><div class="cn-h"><div class="cn-title">${escapeHtml(c.title)}</div>`
      + `<div class="cn-meta">${escapeHtml(c.objectiveKind)} · v${escapeHtml(String(c.version || 1))} · ${escapeHtml(c.updated)} · ${rev}${clean}</div>`
      + `<div class="cn-goal"><span class="k">학습 목표</span>${escapeHtml(c.objective)}</div>${f2 ? headExtrasHtml(c) : ""}</div>`;
    if (f2 && c.slots.length) h += slotsHtml(c);
    else if (c.summary && c.summary.length) {
      h += `<div class="cn-sum"><div class="cn-sec">빠른 요약</div><ul>${c.summary.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul></div>`;
    }
    h += figuresHtml(c);
    // 필기장처럼 「이 사례」가 없는 화면에서는 내가 틀린 문항(opts.cases — 최근 것부터)의 경로를 도식에 진하게 그린다(2026-11-23).
    // 여럿이면 제목 줄의 칩으로 바꿔 본다. 칩은 제목 줄 안에 두어 도식의 자리가 밀리지 않는다.
    const cases = !q && opts && Array.isArray(opts.cases) ? opts.cases.filter((x) => x && x.objective === c.id && (x.casePath || []).length) : [];
    const dq = q || cases[0] || null;
    box._cases = cases;
    const chips = cases.length ? `<span class="dia-cases">` + cases.map((x, i) =>
      `<span class="dia-case${i === 0 ? " on" : ""}" role="button" tabindex="0" data-case="${i}">내가 틀린 사례${cases.length > 1 ? " " + (i + 1) : ""}</span>`).join("") + `</span>` : "";
    h += `<div class="cn-dia" data-bk="임상 판단 도식"><div class="cn-sec">임상 판단 도식${q ? " — 이 사례의 경로" : ""}${chips}</div>`
      + `<div class="dia-legend">★ 이 사례가 지난 곳 · ◆ ${L ? "선택한 " + escapeHtml(label(chosenIdx, q)) + " 보기와 " : "오답과 "}갈리는 곳 · ? 문항에 정보 없음 · ○ 미시행 · 굵은 실선 = 이 사례 경로</div>`
      + `<div class="dia-box" role="img" aria-label="${escapeHtml(c.diagramTitle || c.title)}"></div>`
      + `<div class="dia-hint muted">탭하면 크게 · 두 손가락으로 확대</div>`
      + (dist && splitNode ? `<div class="learn-row split"><span class="k">◆ ${escapeHtml(label(chosenIdx, q))} 보기와 갈리는 곳</span>${escapeHtml(nodeText(c, splitNode))} — ${escapeHtml(dist.discriminator || "")}</div>` : "")
      + ((c.diagramNotes || []).length ? `<div class="dia-notes"><div class="cn-sec small">도식에 담기지 않은 조건·예외</div><ul>${c.diagramNotes.map((x) => `<li>${sanitizeHtml(x)}</li>`).join("")}</ul></div>` : "")
      + `<details class="dia-text"><summary>도식을 글로 보기</summary>${stepsHtml(c, dq, splitNode, L ? label(chosenIdx, q) : "")}</details></div>`;
    (c.sections || []).forEach((s) => {
      if (f2 && s.issue && c.issues) return;                      // 시험 쟁점은 아래에서 카드로(해당 없음이면 머리의 배지로)
      const body = sanitizeHtml(s.html);
      h += s.deep
        ? `<details class="cn-deep"><summary>${escapeHtml(s.title)} (심화)</summary><div class="cn-body">${body}</div></details>`
        : `<details class="cn-part"><summary>${escapeHtml(s.title)}</summary><div class="cn-body">${body}</div></details>`;
    });
    (c.tables || []).forEach((tb) => {
      h += `<details class="cn-part"><summary>${escapeHtml(tb.title)}</summary><div class="cn-body"><table><thead><tr>`
        + tb.columns.map((x) => `<th>${escapeHtml(x)}</th>`).join("") + `</tr></thead><tbody>`
        + tb.rows.map((r) => `<tr>${r.map((x) => `<td>${sanitizeHtml(x)}</td>`).join("")}</tr>`).join("")
        + `</tbody></table>${tb.note ? `<p class="small">${sanitizeHtml(tb.note)}</p>` : ""}</div></details>`;
    });
    if (f2) h += checklistsHtml(c);
    if ((c.pitfalls || []).length) {
      h += f2
        // 혼동 ↔ 기준을 나란히 — 「무엇과 헷갈리나」를 왼쪽에서 읽고 「그래서 기준은」을 오른쪽에서 읽는다
        ? `<details class="cn-part" open><summary>혼동하기 쉬운 점 (${c.pitfalls.length})</summary><div class="pit2">`
          + c.pitfalls.map((pf) => `<div class="pc"><div class="pc-a"><span class="pc-k">혼동</span>${escapeHtml(pf.contrast)}</div>`
            + `<div class="pc-b"><span class="pc-k">기준</span>${sanitizeHtml(pf.point)}${pf.cites ? ` ${sanitizeHtml(pf.cites)}` : ""}`
            + (pf.exception ? `<div class="pc-x"><span class="pc-k">예외</span>${sanitizeHtml(pf.exception)}</div>` : "") + `</div></div>`).join("") + `</div></details>`
        : `<details class="cn-part" open><summary>혼동하기 쉬운 점 (${c.pitfalls.length})</summary><ul class="pit">`
          + c.pitfalls.map((pf) => `<li><b>${escapeHtml(pf.contrast)}</b> — ${sanitizeHtml(pf.point)}`
            + (pf.exception ? ` <span class="muted">예외: ${sanitizeHtml(pf.exception)}</span>` : "")
            + (pf.cites ? ` ${sanitizeHtml(pf.cites)}` : "") + `</li>`).join("") + `</ul></details>`;
    }
    if (c.criteria && c.criteria.length) {
      h += `<details class="cn-part"><summary>기준·권고 (${c.criteria.length})</summary>` + c.criteria.map((cr) => criterionHtml(c, cr, opts && opts.rawCites)).join("") + `</details>`;
    }
    if (f2) h += issuesHtml(c);
    // 필기 사본과 필기장에서는 기존 블록과 좌표를 유지한다.
    const transfer = !over && !box.closest(".ink-sheet") && typeof conceptTransferHtml === "function" ? conceptTransferHtml(c) : "";
    h += checksHtml(c, f2) + variantsHtml(c) + transfer + (f2 ? supportsHtml(c) : "") +
      atlasHtml(c) + selfHtml(c) + papersHtml(c) + sourcesHtml(c) + `</article>`;
    box.innerHTML = (over ? "" : changeHtml(cid)) + h;
    if (!opts?.snapshot) {
      const r = changeRecord(cid);
      const changed = [...(r.changed || []),...(r.changes || []).map(x => x.section)].filter(Boolean)
        .map(title => title.replace("(심화)", "").trim());
      box.querySelectorAll(".cn-part > summary,.cn-deep > summary").forEach(node => {
        if (changed.includes(node.textContent.replace("(심화)", "").trim())) node.classList.add("knowledge-edited");
      });
    }
    drawDiagram(box.querySelector(".dia-box"), c, dq, splitNode, L ? label(chosenIdx, q) : "", box.querySelector(".dia-text"));
    bindConcept(box, c, opts?.reader);
    // 필기 단추(ink.js) — 필기장 안에서 다시 그릴 때는 달지 않는다
    if (!opts?.reader && !box.closest(".ink-sheet") && typeof MEDKOS_INK === "object" && MEDKOS_INK.conceptButton) MEDKOS_INK.conceptButton(box, c.id);
  }
  /* ---------- 판형 12(2026-11-23 vNext Phase 3) — 한눈에 칸 · 같은 질환 · 기초 뿌리 · 시험 쟁점 카드 ----------
     풀이는 내보낼 때 한다(pipelines/note_parts.py — PDF 학습서와 같은 함수). 여기서는 그리기만 한다. 한 가지 톤 · 글자 라벨만(이모티콘 없음).
     종이(필기장) 안에서는 단추가 숨으므로 누르는 것은 <a data-goto> · <a data-root> 로 둔다 — 필기장이 톡을 받아 넘긴다. */
  const titleOf = (id) => { const x = concept(id); return x ? x.title : id; };
  function headExtrasHtml(c) {
    let h = "";
    if (c.series && c.series.length > 1) {
      h += `<div class="cn-series"><span class="k">같은 질환</span>` + c.series.map((s) => (s.id === c.id
        ? `<b class="here">${escapeHtml(s.kind || "이 단원")}</b>`
        : `<a href="#" data-goto="${escapeHtml(s.id)}" title="${escapeHtml(s.title)}">${escapeHtml(s.kind || s.title)}</a>`)).join(`<span class="sep">→</span>`) + `</div>`;
    }
    const ep = c.examPoints || {};
    if (ep.kmle) h += `<div class="cn-exam"><span class="k">KMLE 포인트</span>${sanitizeHtml(ep.kmle)}</div>`;
    if (ep.usmle) h += `<div class="cn-exam"><span class="k">USMLE 포인트</span>${sanitizeHtml(ep.usmle)}</div>`;
    if (c.roots && c.roots.length) {
      h += `<div class="cn-roots"><span class="k">기초 뿌리</span>` + c.roots.map((r) =>
        `<a href="#" data-root="${escapeHtml(r)}">${escapeHtml(titleOf(r))}</a>`).join(`<span class="sep">·</span>`) + `</div>`;
    }
    return h;
  }
  // 칸 안의 줄(2026-11-23 「약제 같은 부분이 다 한 줄이라 읽기 어렵다」) — 한 줄에 이어 쓴 나열을 덩이마다 줄을 바꿔 보인다.
  // 어디서 나눌지는 내보낼 때 정한다(note_parts.slot_groups — PDF 와 같다). 나눌 것이 없으면 글 그대로.
  function slotLinesHtml(s) {
    const gs = s.groups || [];
    const n = gs.reduce((a, g) => a + g.items.length + (g.lead ? 1 : 0), 0);
    if (n <= 1) return sanitizeHtml(s.html);
    return gs.map((g) => (g.lead ? `<div class="sl-lead">${sanitizeHtml(g.lead)}</div>` : "")
      + `<ul class="sl${g.lead ? " sub" : ""}">${g.items.map((x) => `<li>${sanitizeHtml(x)}</li>`).join("")}</ul>`).join("");
  }
  function slotsHtml(c) {
    const main = c.slots.filter((s) => s.kind !== "more"), more = c.slots.filter((s) => s.kind === "more");
    return `<div class="cn-sum"><div class="cn-sec">한눈에</div><div class="slots">`
      + main.map((s) => `<div class="slot k-${escapeHtml(s.kind)}"><div class="slot-k">${escapeHtml(s.label)}</div><div class="slot-t">${slotLinesHtml(s)}</div></div>`).join("")
      + `</div>` + (more.length ? `<ul class="slot-more">${more.map((s) => `<li>${slotLinesHtml(s)}</li>`).join("")}</ul>` : "") + `</div>`;
  }
  function checklistsHtml(c) {
    if (!c.checklists || !c.checklists.length) return "";
    return `<div class="cn-cl"><div class="cn-sec">점수 · 기준 체크리스트</div>` + c.checklists.map((k) =>
      `<div class="cl"><div class="cl-h">${escapeHtml(k.name)}</div><ul class="cl-i">`
      + k.items.map((it) => `<li><span class="cl-box"></span><span class="cl-t">${sanitizeHtml(it.label)}</span>${it.points ? `<span class="cl-p">${escapeHtml(it.points)}</span>` : ""}</li>`).join("")
      + `</ul>${k.cut ? `<div class="cl-c"><span class="pc-k">판정</span>${sanitizeHtml(k.cut)}</div>` : ""}${k.note ? `<div class="muted small">${sanitizeHtml(k.note)}</div>` : ""}</div>`).join("") + `</div>`;
  }
  function issuesHtml(c) {
    const z = c.issues;
    if (!z || z.none || !z.items.length) return "";
    const row = (k, v, cls) => (v ? `<div class="${cls}"><span class="pc-k">${k}</span>${sanitizeHtml(v)}</div>` : "");
    return `<div class="cn-issues"><div class="cn-sec">시험 쟁점</div>` + z.items.map((it) => {
      const four = it.exam || it.other || it.why || it.onexam;
      if (!four) return `<div class="iz iz-note">${sanitizeHtml(it.body)}</div>`;
      return `<div class="iz"><div class="iz-h"><span class="iz-id">${escapeHtml(it.id)}</span>${escapeHtml([it.kind, it.title].filter(Boolean).join(" · "))}</div>`
        + (it.body ? `<div class="iz-b">${sanitizeHtml(it.body)}</div>` : "")
        + `<div class="iz-2">${row("시험 기준", it.exam, "iz-a")}${row("다른 기준", it.other, "iz-o")}</div>`
        + row("왜 다른가", it.why, "iz-w") + row("시험에서는", it.onexam, "iz-s") + `</div>`;
    }).join("") + `</div>`;
  }
  // 기초 정리본 — 이 기전이 받치는 임상 단원(역방향 링크 모음)
  function supportsHtml(c) {
    if (c.layer !== "basic" || !c.rootSupports || !c.rootSupports.length) return "";
    return `<div class="cn-supports"><div class="cn-sec">이 기전이 받치는 임상 단원</div><ul>`
      + c.rootSupports.map((id) => `<li><a href="#" data-goto="${escapeHtml(id)}">${escapeHtml(titleOf(id))}</a></li>`).join("") + `</ul></div>`;
  }
  // 정독 확인(회독 수) — 학습 기록에 「읽음」을 하나 더한다. 정리본의 review_status(내용 검토)와는 다른 것이고,
  // 복습 상태 계산(states)에는 들어가지 않는다(열람은 학습 증거가 아니다 — 규칙은 learning_log.py 와 같다).
  function readCount(cid) { return load().filter((e) => e && e.kind === "view" && e.what === "read" && e.objective === cid).length; }
  function markRead(cid) { add({ kind: "view", what: "read", objective: cid }); return readCount(cid); }
  // 필기장(ink.js)의 「★ 정리본에 넣기」 — 맞힌 문항에도 표시를 남긴다. 규칙은 바꾸지 않고 기록만 더한다.
  function flagsOf(q) { const S = states()[keyOf(q)]; return (S && S.flags) || {}; }
  function setFlag(q, f, on) { return add({ kind: "flag", flag: f, on: !!on, qid: q.id, objective: q.objective || null }); }
  /* ---------- 그림(2026-09-27) — 확실한 라벨만. 소견은 먼저 떠올려 보고 연다(인출) ----------
     src 는 export 가 docs/ 아래 상대경로만 넘긴다. 글은 모두 escape, 링크는 https 만. */
  const BASIS = { dataset_expert: "전문가 판정 데이터셋 라벨", published_figure: "동료 심사 논문의 그림 설명" };
  function figuresHtml(c) {
    const figs = (c.figures || []).filter((f) => f && /^assets\/figures\/[\w.-]+$/.test(f.src || ""));
    if (!figs.length) return "";
    return `<div class="cn-figs"><div class="cn-sec">그림으로 보는 소견 — 먼저 무엇이 보이는지 떠올려 보세요</div>`
      + figs.map((f, i) => {
        const link = (u, t) => (/^https:\/\//.test(u || "") ? ` <a href="${escapeHtml(u)}" target="_blank" rel="noopener noreferrer">${t}</a>` : "");
        return `<figure class="cn-fig" data-fig="${i}"><img src="${escapeHtml(f.src)}" alt="${escapeHtml(f.shows)}" loading="lazy" />`
          + `<figcaption><button type="button" class="small" data-fig-open="${i}">소견 보기</button>`
          + `<div class="fig-ans" hidden><div class="fig-shows">${escapeHtml(f.shows)}</div>`
          + (f.look && f.look.length ? `<ul class="fig-look">${f.look.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : "")
          + `<div class="fig-label"><span class="k">데이터 라벨</span>${escapeHtml(f.label)}</div>`
          + `<div class="muted small">라벨 근거: ${escapeHtml(BASIS[f.basis] || f.basis)} — ${escapeHtml(f.reference)}`
          + (f.paper ? ` · ${escapeHtml(f.paper)}${f.citedBy ? ` (피인용 ${escapeHtml(String(f.citedBy))}회)` : ""}${link(f.doiUrl, "논문")}` : "")
          + `<br>「보는 곳」 설명은 모델이 쓴 것으로 검토 전입니다.${f.marked ? " " + escapeHtml(f.marked) : ""}</div></div>`
          + `<div class="muted small fig-credit">${escapeHtml(f.credit)} · ${escapeHtml(f.license)}${link(f.url, "원본")}</div>`
          + `</figcaption></figure>`;
      }).join("") + `</div>`;
  }
  function nodeText(c, id) {
    const n = (c.geo && c.geo.nodes || []).find((x) => x.id === id);
    return n ? n.lines.join(" ") : id;
  }
  // [[출처 id: 위치]] → 근거 번호. 표 · 혼동 칸은 내보낼 때(concepts.render_cites) 바꾸지만, 기준 카드와 변형 해설은 원문 그대로 와서
  // 화면에 「[[harrison-21: 126장]]」이 그대로 보였다(2026-12-22). 번호 · † 규칙은 render_cites 와 같다(sources 순서 · 본문 미대조 = †).
  function citeHtml(c, text) {
    const src = c.sources || [];
    return escapeHtml(text).replace(/\[\[(\?)?([a-z0-9][a-z0-9-]*)(?::\s*([^\]]+?))?\s*\]\]/g, (raw, un, id, loc) => {
      const i = src.findIndex((s) => s.id === id);
      return i < 0 ? raw : `<sup>[${i + 1}${un || src[i].verified !== "text" ? "†" : ""}${loc ? " " + loc : ""}]</sup>`;
    }).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  }
  // raw — 필기장이 옛 글자 위에 쓴 필기를 지킬 때(ink.js rawCites)
  function criterionHtml(c, cr, raw) {
    const cite = raw ? (_, t) => escapeHtml(t) : citeHtml;
    const src = (c.sources || []).find((s) => s.id === cr.source);
    const ex = Array.isArray(cr.exams) ? cr.exams.map((e) => e.toUpperCase()).join("·") : "";
    return `<div class="crit"><div class="crit-h">${escapeHtml(cr.name)} <span class="muted">${escapeHtml(cr.kind)}</span></div>`
      + `<div class="dc-row"><span class="k">대상</span>${cite(c, cr.population)}</div>`
      + `<div class="dc-row"><span class="k">내용</span>${cite(c, cr.statement)}</div>`
      + (cr.exceptions ? `<div class="dc-row"><span class="k">예외</span>${cite(c, cr.exceptions)}</div>` : "")
      + `<div class="dc-row muted">${escapeHtml(cr.basis === "past_exam" ? "기출 근거" : "현행 권고")}${ex ? " · " + escapeHtml(ex) : ""}`
      + (src ? ` · ${escapeHtml(src.org)} ${escapeHtml(src.year)} · 확인 ${escapeHtml(src.checkedAt)}` : "") + `</div></div>`;
  }
  function stepsHtml(c, q, splitNode, splitLabel) {
    const visit = {};
    ((q && q.objective === c.id && q.casePath) || []).forEach((v) => { visit[v.node] = v; });
    if (!c.steps || !c.steps.length) return `<p class="muted">이 정리본에는 도식이 없습니다.</p>`;
    return `<ol class="steps">` + c.steps.map((s) => {
      const v = visit[s.id];
      const marks = [s.kind];
      if (v) marks.push(STATE_MARK[v.state] || STATE_MARK.path);
      if (splitNode === s.id) marks.push(`◆ ${splitLabel} 보기와 갈림`);
      return `<li value="${s.num}"><span class="st-mark">${escapeHtml(marks.join(" · "))}</span> ${escapeHtml(s.text)}`
        + (v && v.note ? `<div class="st-note">이 사례: ${escapeHtml(v.note)}</div>` : "")
        + (s.branches.length ? `<ul>${s.branches.map((b) => `<li>${escapeHtml(b.label)} → ${b.to}번</li>`).join("")}</ul>` : "")
        + `</li>`;
    }).join("") + `</ol>`;
  }

  /* 도식: 파이프라인이 계산한 배치(geo)를 createElementNS + textContent 로 그린다(innerHTML 없음). */
  function drawDiagram(box, c, q, splitNode, splitLabel, textDetails) {
    const fail = (msg) => {
      box.textContent = msg;
      box.classList.add("dia-fail");
      if (textDetails) textDetails.open = true;       // 도식이 없거나 실패하면 글 대체본을 펼친다
    };
    try {
      const g = c.geo;
      if (!g || !Array.isArray(g.nodes) || !g.nodes.length) { fail("도식을 그릴 수 없어 아래 글로 보여 드립니다."); return; }
      const NS = "http://www.w3.org/2000/svg";
      const el = (tag, attrs, text) => {
        const n = document.createElementNS(NS, tag);
        Object.keys(attrs || {}).forEach((k) => n.setAttribute(k, String(attrs[k])));
        if (text != null) n.textContent = String(text);
        return n;
      };
      const states = {};
      const seq = [];
      ((q && q.objective === c.id && q.casePath) || []).forEach((v) => { states[v.node] = v.state || "path"; seq.push(v.node); });
      const pathEdges = new Set(seq.slice(1).map((n, i) => seq[i] + ">" + n));
      const svg = el("svg", { xmlns: NS, viewBox: `0 0 ${g.w} ${g.h}`, width: g.w, height: g.h, class: "dia-svg",
        "font-family": "NanumGothic, 'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif" });
      svg.appendChild(el("rect", { width: "100%", height: "100%", class: "d-bg" }));
      const defs = el("defs");
      [["ah", "d-arrow"], ["ahp", "d-arrow-path"]].forEach(([id, cls]) => {
        const m = el("marker", { id: id + "-" + c.id.replace(/[^a-z0-9]/gi, ""), viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" });
        m.appendChild(el("path", { d: "M0,0 L10,5 L0,10 z", class: cls }));
        defs.appendChild(m);
      });
      svg.appendChild(defs);
      const mid = c.id.replace(/[^a-z0-9]/gi, "");
      g.edges.forEach((e) => {
        const on = pathEdges.has(e.from + ">" + e.to);
        svg.appendChild(el("polyline", { points: e.points.map((p) => p.join(",")).join(" "), fill: "none",
          class: on ? "d-edge on" : (seq.length ? "d-edge off" : "d-edge"), "marker-end": `url(#${on ? "ahp" : "ah"}-${mid})` }));
      });
      // 사례가 있으면 그 사례가 지나지 않은 곳(노드 · 글 · 선 · 갈래 이름)은 흐리게 한다 — 이 사례의 경로만 진하게 남는다(2026-11-23)
      const has = seq.length > 0;
      g.nodes.forEach((n) => {
        const st = states[n.id];
        const split = n.id === splitNode;
        const dim = has && !st && !split, toff = dim ? " t-off" : "";
        const rx = n.kind === "start" || n.kind === "end" ? 14 : 4;
        svg.appendChild(el("rect", { x: n.x, y: n.y, width: n.w, height: n.h, rx,
          class: `d-node k-${n.kind}${st ? " st st-" + st : ""}${split ? " split" : ""}${dim ? " off" : ""}` }));
        const marks = [n.kindLabel || KIND_LABEL[n.kind] || ""];
        if (st) marks.push(STATE_MARK[st] || STATE_MARK.path);
        if (split) marks.push(`◆ ${splitLabel} 보기와 갈림`);
        svg.appendChild(el("text", { x: n.x + 10, y: n.y + 16, "font-size": 10, class: "d-sub" + (st || split ? " b" : "") + toff }, marks.join(" · ")));
        n.lines.forEach((ln, k) => svg.appendChild(el("text", { x: n.x + 10, y: n.y + 8 + 16 + 17 * k + 13, "font-size": 13,
          class: "d-txt" + (n.kind === "decision" || n.kind === "end" || st ? " b" : "") + toff }, ln)));
      });
      g.edges.forEach((e) => {
        const lab = e.label;
        if (!lab) return;
        const dim = has && !pathEdges.has(e.from + ">" + e.to);
        svg.appendChild(el("rect", { x: lab.x, y: lab.y, width: lab.w, height: lab.h, rx: 3, class: "d-lab" + (dim ? " off" : "") }));
        lab.lines.forEach((ln, k) => svg.appendChild(el("text", { x: lab.x + lab.w / 2, y: lab.y + 13 + 13 * k, "font-size": 11, "text-anchor": "middle",
          class: "d-txt" + (dim ? " t-off" : " b") }, ln)));
      });
      box.textContent = "";
      box.appendChild(svg);
      box.onclick = () => {
        try {
          // 확대 창은 <img> 라 페이지 CSS 가 안 먹는다 — 색을 박아 넣은 복사본을 만든다
          const clone = svg.cloneNode(true);
          const style = el("style", {}, zoomCss(box));
          clone.insertBefore(style, clone.firstChild);
          const blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" });
          openZoom(URL.createObjectURL(blob), c.diagramTitle || c.title);
        } catch (err) { /* 확대 실패는 무시 — 글 대체본이 있다 */ }
      };
    } catch (err) {
      fail("도식을 그리는 중 문제가 생겨 아래 글로 보여 드립니다.");
    }
  }
  // 확대 창은 <img> 라 페이지 CSS(변수 포함)가 안 먹는다 — 도식 상자에 걸린 지금 테마의 색을 읽어 박아 넣는다
  // (필기 종이 안이면 앱이 어두워도 밝은 색이 나온다). 색 이름은 style.css 맨 위 「임상 판단 도식」 변수.
  function zoomCss(box) {
    const cs = getComputedStyle(box);
    const v = (n, d) => (cs.getPropertyValue(n) || "").trim() || d;
    const bg = v("--d-bg", "#ffffff"), edge = v("--d-edge", "#7b8aa0"), on = v("--d-on", "#1d57a8"), stroke = v("--d-stroke", "#94a3b8");
    return `.d-bg{fill:${bg}}.d-edge{stroke:${edge};stroke-width:1.4}.d-edge.off{stroke-dasharray:5 4}`
      + `.d-edge.on{stroke:${on};stroke-width:3.2}.d-arrow{fill:${edge}}.d-arrow-path{fill:${on}}`
      + `.d-node{fill:${v("--d-node", "#ffffff")};stroke:${stroke};stroke-width:1.2}.k-decision{fill:${v("--d-decision", "#e9f0fa")}}`
      + `.k-info{fill:${v("--d-info", "#f8fafc")}}.k-alert{fill:${v("--d-alert", "#f1f4f8")}}.k-end{fill:${v("--d-end", "#f4f7fb")}}`
      + `.d-node.st{stroke:${on};stroke-width:3}.st-unknown,.st-not_done{stroke-dasharray:6 3}.d-node.split{stroke:${v("--d-split", "#d92d20")};stroke-width:3}`
      + `.d-sub{fill:${v("--d-sub", "#5c6c82")}}.d-txt{fill:${v("--d-txt", "#182334")}}.b{font-weight:700}.d-lab{fill:${bg};stroke:${stroke};stroke-width:.6}`
      // 이 사례의 경로만 진하게 — style.css 의 같은 규칙과 맞춘다(규칙의 순서도: 채움 → 정보 없음은 흰 바탕 → 흐리게)
      + `.d-node.st{fill:${v("--d-on-soft", "#d6e6fb")}}.d-node.st-unknown,.d-node.st-not_done{fill:${v("--d-node", "#ffffff")}}`
      + `.d-node.off,.t-off,.d-edge.off,.d-lab.off{opacity:.42}`;
  }

  /* ---------- 인출 확인 · 변형 문제 · 자기 표시 ---------- */
  // 판형 12 — 단원 끝의 「30초 구술 체크」. 종이(필기장) 안에서는 단추가 숨으므로 답을 가림막(.tape) 아래에 두고 톡 쳐서 연다.
  /* 30초 퀴즈(2026-11-23 사용자 「말로 확인하는 것보다 간단한 퀴즈로」) — 구술 체크의 질문마다 보기 넷을 만든다. 정답은 그 질문의 답.
     오답 보기(2026-11-30 고침): ① 그 질문의 함정 보기 `d`(정리본 frontmatter `checks[].d`, 그 질문에 그럴듯하지만 틀린 답) →
     ② 모자라면 다른 정리본의 답(같은 과 먼저, 길이가 비슷한 것 먼저). **같은 정리본의 다른 질문의 답은 보기로 쓰지 않는다** —
     예전엔 그것으로 채워서 질문마다 보기 묶음이 같았고, 위 문항의 답을 지우면 아래 문항이 저절로 풀렸다(사용자 지적).
     보기와 그 순서는 정리본 id · 질문 번호 · 글자로 **정해진다**(무작위가 아니다) — 종이 위에 써 둔 필기가 보기 자리와 어긋나지 않게. */
  function qzHash(s) {
    let h = 2166136261;
    for (let x = 0; x < s.length; x++) { h ^= s.charCodeAt(x); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function quizOptions(c, i) {
    const ans = String(c.checks[i].a), key = String(c.id) + "#" + i, seen = Object.create(null);
    seen[ans] = 1;
    c.checks.forEach((k) => { seen[String(k.a)] = 1; });          // 같은 정리본의 다른 답은 쓰지 않는다(지우기로 풀린다)
    let pool = [];
    (c.checks[i].d || []).forEach((x) => {
      const t = typeof x === "string" ? x : x && !x.needs_human_review && x.text;
      if (t && !seen[t]) {
        seen[t] = 1;
        pool.push({ t, trap_type: x.trap_type, rationale: x.rationale });
      }
    });
    pool = pool.slice(0, 3);
    if (pool.length < 3) {
      const far = (t) => (Math.abs(t.length - ans.length) > Math.max(12, ans.length * 0.6) ? 1 : 0);      // 길이로 답이 드러나지 않게 비슷한 길이 먼저
      const ext = [];
      Object.keys(CONCEPTS).forEach((id) => {
        const o = CONCEPTS[id];
        if (id === c.id) return;
        const other = c.topic && o.topic === c.topic ? 0 : 1;                                     // 같은 과 먼저
        (o.checks || []).forEach((k) => { const t = String(k.a); if (!seen[t]) { seen[t] = 1; ext.push({ t, other, far: far(t), s: qzHash(key + t) }); } });
      });
      ext.sort((a, b) => a.other - b.other || a.far - b.far || a.s - b.s);
      pool = pool.concat(ext.slice(0, 3 - pool.length));
    }
    const opts = pool.map((x) => ({ t: x.t, ok: false, trap_type:x.trap_type, rationale:x.rationale }));
    opts.quality = pool.filter(x => x.other === undefined).length === 3 ? "authored" :
      pool.some(x => x.other === undefined) ? "hybrid" : "borrowed";
    opts.splice(qzHash(key + "@") % (opts.length + 1), 0, { t: ans, ok: true });
    return opts;
  }
  const trapLabels = { similar_disease:"유사 질환", wrong_indication:"적응증 혼동",
    wrong_workup_order:"검사 순서", patient_condition_shift:"환자 조건 변화" };
  function showTraps(wrap,opts) {
    opts.forEach((option,j) => {
      if (!option.rationale || !trapLabels[option.trap_type]) return;
      const box = document.createElement("p"), badge = document.createElement("span");
      badge.className = "ev-badge";
      badge.textContent = QZ_NUM[j] + " " + trapLabels[option.trap_type];
      box.append(badge," " + option.rationale);
      wrap.appendChild(box);
    });
  }
  const QZ_NUM = ["①", "②", "③", "④"];
  // 절의 이름표(data-bk) — 필기장은 절 제목으로 필기를 붙들어 둔다. 제목을 바꿔도 전에 쓴 필기가 이 절에 남도록 옛 이름을 그대로 준다.
  const CHECKS_KEY = "30초 구술 체크 — 소리 내어 답해 보고 ";
  function quizQuestion(c,i) {
    if (!c || !c.checks || !c.checks[i] || c.checks[i].needs_human_review) return null;
    const opts = quizOptions(c,i);
    if (opts.length !== 4) return null;
    return {
      id:c.id + "#check-" + i, objective:c.id, src:"concept", isCheck:true, qversion:c.version || 1,
      subject:c.topic, conceptTitle:c.title, question:c.checks[i].q, quality:opts.quality,
      traps:opts.map(o => o.trap_type), options:opts.map(o => o.t), answer:opts.findIndex(o => o.ok)+1,
      explanationItems:[{k:"인출 확인",v:c.checks[i].a}].concat(opts.flatMap((o,j) => o.rationale ?
        [{k:QZ_NUM[j]+" "+trapLabels[o.trap_type],v:o.rationale}] : []))
    };
  }


  function quizHtml(c) {
    return `<div class="cn-checks" data-bk="${CHECKS_KEY}"><div class="cn-sec">30초 퀴즈 — 맞는 답을 톡 쳐서 고르세요<span class="qz-score" data-qz-score></span></div>`
      + c.checks.map((k, i) => `<div class="qz" data-qz-i="${i}"><div class="qz-q">Q${i + 1}. ${escapeHtml(k.q)}</div><div class="qz-opts">`
        + quizOptions(c, i).map((o, j) => `<div class="qz-opt" role="button" tabindex="0" data-qz="${i}:${j}"><span class="n">${QZ_NUM[j]}</span><span>${escapeHtml(o.t)}</span></div>`).join("")
        + `</div></div>`).join("")
      + `</div>`;
  }
  function checksHtml(c, f2) {
    if (!c.checks || !c.checks.length) return "";
    if (f2 && c.checks.length >= 2) return quizHtml(c);
    return `<div class="cn-checks"><div class="cn-sec">${f2 ? "30초 구술 체크 — 소리 내어 답해 보고 여세요" : "인출 확인 — 먼저 떠올려 보고 답을 여세요"}</div>`
      + c.checks.map((k, i) => `<div class="ck" data-ck="${i}"><div class="ck-q">Q${i + 1}. ${escapeHtml(k.q)}</div>`
        + (f2 ? `<div class="ck-tape"><span class="tape" data-tape="1">${escapeHtml(k.a)}</span></div>` : "")
        + `<button type="button" class="small" data-ck-open="${i}">답 보기</button>`
        + `<div class="ck-a" hidden>${escapeHtml(k.a)}<div class="ck-self">떠올린 답이 <button type="button" class="small" data-ck-res="ok">맞았다</button>`
        + `<button type="button" class="small" data-ck-res="miss">달랐다</button></div></div></div>`).join("")
      + `</div>`;
  }
  function variantsHtml(c) {
    if (!c.variants || !c.variants.length) return "";
    return `<div class="cn-var"><div class="cn-sec">변형 문제 — 같은 목표, 다른 맥락</div>`
      + `<p class="muted small">바로 풀면 「즉시 확인」, 다음 날 이후 풀면 「지연된 적용 확인」으로 기록됩니다. 재확인 완료는 지연된 확인에서만 나옵니다.</p>`
      + c.variants.map((v, i) => `<div class="var" data-var="${i}"><button type="button" data-var-open="${i}">변형 ${i + 1} 풀기</button><div class="var-body" hidden></div></div>`).join("")
      + `</div>`;
  }
  function selfHtml(c) {
    const S = states()[c.id] || { flags: {}, memo: "" };
    return `<div class="cn-self"><div class="cn-sec">내 기록</div>`
      + `<div class="learn-flags">` + FLAGS.map(([k, t]) => `<button type="button" class="chip${S.flags[k] ? " on" : ""}" data-cflag="${k}" aria-pressed="${S.flags[k] ? "true" : "false"}">${escapeHtml(t)}</button>`).join("") + `</div>`
      + `<button type="button" class="small" data-understood="1">${S.understood ? "✓ 이해했다고 표시함" : "이해했다고 표시"}</button>`
      + `<span class="muted small"> — 스스로 표시한 것이라 「재확인 완료」로 치지 않습니다.</span>`
      + `<label class="muted small" for="memo-${escapeHtml(c.id)}">내 메모(학습서의 「반복 혼동」 옆에 따로 보관)</label>`
      + `<textarea id="memo-${escapeHtml(c.id)}" class="cn-memo" rows="2">${escapeHtml(S.memo)}</textarea>`
      + `<button type="button" class="small" data-memo="1">메모 저장</button></div>`;
  }
  // 관련 논문(2026-11-15) — 스크랩한 논문 가운데 이 정리본의 질환 이름이 제목 · 초록에 나오는 것(pipelines/export_related_web.py).
  // 글자가 겹친다는 사실만 보인다 — 내용을 검토한 추천이 아니다. 누르면 논문 화면이 그 논문만 띄운다.
  function papersHtml(c) {
    const R = typeof MEDKOS_RELATED === "object" && MEDKOS_RELATED ? MEDKOS_RELATED : null;
    const rows = R && R.concepts ? R.concepts[c.id] : null;
    if (!rows || !rows.length) return "";
    return `<details class="cn-part cn-papers"><summary>관련 논문 (${rows.length})</summary><div class="cn-body">`
      + `<p class="muted small">스크랩한 논문 가운데 이 질환 이름이 제목 · 초록에 나오는 것입니다. 글자가 겹친다는 뜻이지 내용을 검토한 추천은 아닙니다.</p><ul class="cn-paperlist">`
      + rows.map((r) => {
        const p = (R.papers || {})[r.id] || {};
        return `<li><a href="papers.html?id=${encodeURIComponent(r.id)}" target="_blank" rel="noopener" data-paper="${escapeHtml(r.id)}">${escapeHtml(p.t || r.id)}</a>`
          + ` <span class="muted small">${escapeHtml([p.j, p.d].filter(Boolean).join(" · "))} · ${r.how === "t" ? "제목" : "초록"}에 「${escapeHtml(r.term)}」</span></li>`;
      }).join("")
      + `</ul></div></details>`;
  }
  function atlasHtml(c) {
    const A = typeof ATLAS3D_LESIONS === "object" && ATLAS3D_LESIONS ? ATLAS3D_LESIONS : null;
    const rows = A && A.byConcept ? A.byConcept[c.id] : null;
    if (!rows || !rows.length) return "";
    return `<div class="cn-atlas"><div class="cn-sec">3D 아틀라스 · 실제 병변</div><div class="btnrow">`
      + rows.map((x) => `<a class="pill" href="atlas3d.html#lesion=${encodeURIComponent(x.id)}" target="_blank" rel="noopener" data-atlas-lesion="${escapeHtml(x.id)}">🧊 ${escapeHtml(x.title || x.id)}</a>`).join("")
      + `</div></div>`;
  }
  function sourcesHtml(c) {
    if (!c.sources || !c.sources.length) return "";
    return `<details class="cn-part"><summary>출처와 확인일</summary><ul class="refs">` + c.sources.map((s) => {
      const link = /^https:\/\//.test(s.url) ? ` <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">원문</a>` : "";
      return `<li>${escapeHtml(s.org)}. ${escapeHtml(s.title)}. ${escapeHtml(s.citation || s.year)}${link}`
        + `<div class="muted small">${escapeHtml({ text: "본문 대조", abstract: "초록만 대조 †", citation: "서지만 확인 †" }[s.verified] || "서지만 확인 †")} ${escapeHtml(s.checkedAt)} — ${escapeHtml(s.checked)}</div></li>`;
    }).join("") + `</ul></details>`;
  }
  function bindConcept(box, c, reader) {
    // 같은 질환 · 기초 뿌리 · 받치는 임상 단원 — 그 정리본을 필기장으로 연다. 종이 안에서는 필기장(ink.js)이 톡을 받아 처리한다.
    if (!reader && !box.closest(".ink-sheet")) {
      box.querySelectorAll("a[data-goto], a[data-root]").forEach((a) => {
        a.onclick = (e) => {
          e.preventDefault();
          const id = a.getAttribute("data-goto") || a.getAttribute("data-root");
          if (typeof MEDKOS_INK === "object" && MEDKOS_INK.open && concept(id)) MEDKOS_INK.open("concept", id);
        };
      });
    }
    box.querySelectorAll("button[data-fig-open]").forEach((b) => {
      b.onclick = () => { const a = b.parentNode.querySelector(".fig-ans"); a.hidden = !a.hidden; b.textContent = a.hidden ? "소견 보기" : "소견 닫기"; };
    });
    box.querySelectorAll(".cn-fig img").forEach((img) => {
      img.onclick = () => { if (typeof openZoom === "function") openZoom(img.getAttribute("src"), img.getAttribute("alt")); };
    });
    // 30초 퀴즈 — 보기를 톡 치면 바로 채점한다(한 질문에 한 번). 결과는 인출 확인 기록(check)으로 남는다. 종이 안에서는 필기장이 톡을 넘겨 준다.
    box.querySelectorAll(".qz-opt").forEach((el) => {
      el.onclick = () => {
        const wrap = el.closest(".qz");
        if (!wrap || wrap.classList.contains("done")) return;
        const ij = el.getAttribute("data-qz").split(":").map(Number), opts = quizOptions(c, ij[0]);
        const ok = !!(opts[ij[1]] && opts[ij[1]].ok);
        wrap.classList.add("done");
        showTraps(wrap,opts);
        el.classList.add(ok ? "ok" : "no", "pick");
        if (!ok) { const right = wrap.querySelectorAll(".qz-opt")[opts.findIndex((o) => o.ok)]; if (right) right.classList.add("ok"); }
        const answer = add({ kind: "check", objective: c.id, idx: ij[0], result: ok ? "ok" : "miss", phase: phaseFor(c.id) });
        if (!ok) causePanel(wrap,quizQuestion(c,ij[0]) || {objective:c.id,question:c.checks[ij[0]].q},ij[1],answer);
        const sc = box.querySelector("[data-qz-score]"), all = box.querySelectorAll(".qz").length, done = box.querySelectorAll(".qz.done").length;
        if (sc) sc.textContent = `맞힘 ${box.querySelectorAll(".qz-opt.pick.ok").length} / ${done}` + (done === all ? " · 다 풀었습니다" : "");
      };
    });
    // 도식의 「내가 틀린 사례」 칩 — 그 사례의 경로로 도식을 다시 그린다(도식의 크기는 그대로라 종이가 밀리지 않는다)
    box.querySelectorAll("[data-case]").forEach((ch) => {
      ch.onclick = () => {
        const cases = box._cases || [], i = Number(ch.getAttribute("data-case")), q = cases[i];
        if (!q) return;
        box.querySelectorAll("[data-case]").forEach((x) => x.classList.toggle("on", x === ch));
        const det = box.querySelector(".dia-text");
        drawDiagram(box.querySelector(".dia-box"), c, q, "", "", det);
        if (det) { const ol = det.querySelector(".steps"); if (ol) ol.outerHTML = stepsHtml(c, q, "", ""); }
      };
    });
    box.querySelectorAll("button[data-ck-open]").forEach((b) => {
      b.onclick = () => { const a = b.parentNode.querySelector(".ck-a"); a.hidden = false; b.hidden = true; };
    });
    box.querySelectorAll("button[data-ck-res]").forEach((b) => {
      b.onclick = () => {
        const i = Number(b.closest("[data-ck]").getAttribute("data-ck"));
        add({ kind: "check", objective: c.id, idx: i, result: b.getAttribute("data-ck-res"), phase: phaseFor(c.id) });
        b.parentNode.textContent = b.getAttribute("data-ck-res") === "ok" ? "✓ 기록했습니다" : "✓ 기록했습니다 — 복습 우선순위에 반영됩니다";
      };
    });
    box.querySelectorAll("button[data-var-open]").forEach((b) => {
      b.onclick = () => {
        const i = Number(b.getAttribute("data-var-open"));
        const body = b.parentNode.querySelector(".var-body");
        renderVariant(body, c, c.variants[i]);
        body.hidden = false; b.hidden = true;
      };
    });
    box.querySelectorAll("button[data-cflag]").forEach((b) => {
      b.onclick = () => {
        const on = b.getAttribute("aria-pressed") !== "true";
        setPressed(b, on);
        add({ kind: "flag", flag: b.getAttribute("data-cflag"), on, objective: c.id });
      };
    });
    box.querySelectorAll("button[data-understood]").forEach((b) => {
      b.onclick = () => { add({ kind: "understood", objective: c.id }); b.textContent = "✓ 이해했다고 표시함"; };
    });
    box.querySelectorAll("button[data-memo]").forEach((b) => {
      b.onclick = () => {
        const ta = box.querySelector(".cn-memo");
        add({ kind: "memo", objective: c.id, text: String(ta.value || "").slice(0, 2000) });
        b.textContent = "✓ 저장됨";
      };
    });
  }
  function renderVariant(body, c, v) {
    // 변형의 줄기 · 보기는 정리본 몸 조각에 있다(bundles.js) — 없으면 받고 다시. 몸이 오면 변형 목록이 새 객체라 id 로 다시 찾는다.
    if (typeof MEDKOS_LAZY === "object" && !MEDKOS_LAZY.conceptReady(c.id)) { MEDKOS_LAZY.waitConcept(body, c.id, () => renderVariant(body, concept(c.id) || c, v)); return; }
    v = ((c.variants || []).find((x) => x && v && x.id === v.id)) || v;
    const phase = phaseFor(c.id);
    const clock = typeof ANSWER_CLOCK === "object" ? ANSWER_CLOCK : null;   // app.js 풀이 시계(없으면 시간 없이 기록)
    const t0 = clock ? clock.now() : null;
    body.innerHTML = `<div class="var-ctx muted small">${escapeHtml(v.context || "")}</div><p class="vignette">${escapeHtml(v.stem)}</p>`
      + `<div class="var-opts">${v.options.map((o, i) => `<button type="button" class="opt" data-vopt="${i}"><span class="num">${ALPHA[i]}</span>${escapeHtml(o)}</button>`).join("")}</div>`
      + `<div class="var-res" hidden></div>`;
    body.querySelectorAll("button[data-vopt]").forEach((b) => {
      b.onclick = () => {
        const i = Number(b.getAttribute("data-vopt"));
        const ok = i === v.answer - 1;
        body.querySelectorAll("button[data-vopt]").forEach((x, k) => {
          x.disabled = true;
          if (k === v.answer - 1) x.classList.add("correct");
          if (k === i && !ok) x.classList.add("wrong");
        });
        const answer = add(Object.assign({ kind: "answer", mode: "variant", qid: v.id, objective: c.id, chosen: letterOf(i), correct: letterOf(v.answer - 1), ok,
          chosenText: v.options[i], answerText: v.options[v.answer - 1], phase }, clock ? signalOf(clock.fields(t0)) : {}));
        const res = body.querySelector(".var-res");
        res.innerHTML = `<div class="verdict ${ok ? "ok" : "bad"}">${ok ? "맞았습니다" : "다릅니다"} · 정답 ${ALPHA[v.answer - 1]}</div>`
          + `<div class="expl-item">${citeHtml(c, v.explanation)}</div>`
          + (v.changed ? `<div class="learn-row"><span class="k">${v.flip ? "바뀐 단서 → 답이 바뀜" : "바뀐 겉모습 → 답은 그대로"}</span>${escapeHtml(v.changed)}</div>` : "")
          + `<div class="muted small">${phase === "delayed" ? "지연된 적용 확인으로 기록했습니다." : "즉시 확인으로 기록했습니다 — 다음 날 이후 다시 확인하면 재확인 완료가 될 수 있습니다."}</div>`;
        res.hidden = false;
        if (!ok) causePanel(res,{...v,objective:c.id,isVariant:true},i,answer);
        if (typeof updateReviewBadge === "function") updateReviewBadge();
      };
    });
  }

  /* ---------- 개념 복습 목록 ---------- */
  /* <recall-list> — 기록을 읽어 차례만 만든다. 복습 일정이나 정독·재확인 상태를 변경하지 않는다. */
  function recallRows(states, schedule, day) {
    return Object.values(states).map(s => {
      const plan = schedule[s.key], date = plan?.due || "";
      const due = !!date && date <= day;
      const days = due ? Math.max(0, Math.floor((Date.parse(day) - Date.parse(date)) / 86400000)) : 0;
      const marked = s.later || Object.values(s.flags || {}).some(Boolean);
      const repeat = s.status !== "done" && (s.wrongs >= 2 || s.followFails > 0 || s.confWrong > 0);
      const reason = s.reReviewReason ? "학습 내용 변경" : s.status === "done" ? "재확인 완료" :
        s.confWrong ? "확신한 오답" : s.wrongs >= 2 ? "반복 오답 " + s.wrongs + "회" :
        s.followFails ? "후속 확인 실패" : s.flags?.confused ? "헷갈린 개념" :
        s.flags?.guessed ? "찍은 문항" : s.flags?.not_understood ? "해설 확인 필요" :
        s.later ? "나중에 보기" : s.flags?.want_note ? "정리본 요청" : "";
      const stage = date && plan.stage < plan.total ? (plan.stage + 1) + "/" + plan.total + "단계" : "";
      return {s, date, due, days, marked, repeat, reason, stage};
    }).filter(r => r.s.status || r.date).sort((a,b) =>
      Number(b.due) - Number(a.due) || Number(!!b.s.reReviewReason) - Number(!!a.s.reReviewReason) ||
      (b.days + (b.s.confWrong ? 30 : 0)) - (a.days + (a.s.confWrong ? 30 : 0)) ||
      b.s.priority - a.s.priority || String(b.s.lastT).localeCompare(String(a.s.lastT)) || a.s.key.localeCompare(b.s.key));
  }
  /* </recall-list> */
  function recallList() {
    const today = kstDay();
    return memo("recall", today + reviewSteps().join(","), () => recallRows(states(), schedule(), today));
  }
  function reviewTitle(s) {
    const c = concept(s.objective);
    if (c) return c.title;
    const q = qById(s.qids.values().next().value || s.key.slice(2));
    if (!q) return s.key;
    const label = [q.subject, q.question || q.topic || q.id].filter(Boolean).join(" · ");
    return label || q.id;
  }
  function reviewCard(r) {
    const {s, date, due, days, reason} = r;
    const c = concept(s.objective), id = escapeHtml(s.key);
    const title = escapeHtml(reviewTitle(s));
    const ev = [date && "복습 예정일 " + date, r.stage, s.viewedExpl && "해설 열람", s.viewedNote && "정리본 열람", s.understood && "이해 표시",
      s.applied && "이후 적용 성공", s.lastWrongDay && "마지막 오답 " + s.lastWrongDay].filter(Boolean);
    const qids = Array.from(s.qids).filter(qById);
    const meta = [due ? (days ? days + "일 지남" : "오늘 예정") : date ? date + " 예정" : "",
      reason, s.status && STATUS[s.status] !== reason ? STATUS[s.status] : ""].filter(Boolean);
    const atlas = window.ATLAS3D_LESIONS;
    const lesion = atlas?.byConcept?.[s.objective]?.[0] || qids.map(q => atlas?.byQuestion?.[q]?.[0]).find(Boolean);
    const links = [];
    if (c) {
      const page = c.layer === "basic" && c.discipline ? "basic" : "shelf";
      links.push(`<a href="index.html?view=${page}&amp;read=${encodeURIComponent(c.id)}">학습서</a>`);
      links.push(`<a href="constellation.html#scope=study&amp;node=${encodeURIComponent(c.id)}">성좌</a>`);
    }
    if (lesion) links.push(`<a href="atlas3d.html#lesion=${encodeURIComponent(lesion.id)}">3D 병변</a>`);
    const canTry = pickRetest(s.key) || qids.length;
    return `<article class="rv" data-key="${id}">
      <div class="rv-info"><div class="rv-meta">${meta.map(t => `<span>${escapeHtml(t)}</span>`).join("")}</div>
      <h3>${title}</h3></div>
      ${canTry ? `<button type="button" class="rv-try" data-rt="${id}">다시 풀기</button>` : ""}
      <div class="rv-links">
        ${c ? `<button type="button" data-rv-open="${escapeHtml(c.id)}" aria-expanded="false">정리본·변형</button>` : ""}
        ${links.join("")}
        <details><summary>풀이 기록</summary>
          <p>오답 ${s.wrongs}회 · 후속 확인 실패 ${s.followFails}회 · 인출 확인 ${s.checksOk}/${s.checksOk+s.checksMiss}</p>
          ${ev.length ? `<p>${escapeHtml(ev.join(" · "))}</p>` : ""}
          ${qids.map(q => `<button type="button" data-rv-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join("")}
        </details>
      </div>
      <div class="rt-body" hidden></div><div class="learn-concept" hidden></div></article>`;
  }
  function renderReviewList(container, filter) {
    const rows = recallList();
    const groups = {due:rows.filter(r => r.due), repeat:rows.filter(r => r.repeat), marked:rows.filter(r => r.marked), all:rows};
    filter = filter || (groups.due.length ? "due" : groups.repeat.length ? "repeat" : groups.marked.length ? "marked" : "all");
    const labels = {due:"오늘",repeat:"다시 확인",marked:"표시·보류",all:"전체"};
    const group = groups[filter] || rows;
    const later = rows.filter(r => r.date && !r.due).sort((a,b) => a.date.localeCompare(b.date));
    container.innerHTML = `<div class="rv-filter" role="group" aria-label="복습 분류">` +
      Object.entries(groups).map(([k,items]) => `<button type="button" data-rvf="${k}" aria-pressed="${filter === k}">${labels[k]} <span>${items.length}</span></button>`).join("") +
      `</div><div class="rv-find">
        <input type="search" aria-label="복습 목록 검색" placeholder="단원명, 과목, 문항 검색">
        <select aria-label="복습 상태"><option value="">모든 상태</option>` +
      Object.entries(STATUS).map(([k,t]) => `<option value="${k}">${t}</option>`).join("") +
      `</select></div><div class="rv-results"></div>` +
      (later.length ? `<details class="rv-later"><summary>앞으로 예정 · ${later.length}</summary>` +
        later.map(r => `<p><time>${escapeHtml(r.date)}</time> ${escapeHtml(reviewTitle(r.s))}</p>`).join("") + "</details>" : "") +
      reviewSettings();
    const results = container.querySelector(".rv-results");
    const search = container.querySelector("input[type=search]"), status = container.querySelector("select");
    function draw() {
      const query = search.value.trim().toLowerCase().split(/\s+/);
      const hits = group.filter(({s}) => !status.value || s.status === status.value).filter(({s}) => {
        const text = [reviewTitle(s), s.objective, concept(s.objective)?.topic, ...s.qids].join(" ").toLowerCase();
        return query.every(word => text.includes(word));
      });
      results.replaceChildren();
      if (!hits.length) {
        const msg = !rows.length ? "아직 복습 기록이 없습니다. 문제를 풀거나 헷갈린 문항을 표시해 보세요." :
          status.value || search.value ? "조건에 맞는 기록이 없습니다." :
          filter === "due" ? "오늘 예정된 복습을 모두 마쳤습니다." :
          filter === "repeat" ? "반복 오답이나 재확인이 필요한 문항이 없습니다." : "표시하거나 나중에 보기로 남긴 항목이 없습니다.";
        results.innerHTML = `<p class="rv-empty" role="status">${msg}</p>`;
        if (!rows.length) {
          const start = document.createElement("button");
          start.className = "rv-more";
          start.textContent = "오늘의 학습 고르기 →";
          start.onclick = showHome;
          results.append(start);
        }
      }
      let offset = 0;
      function more() {
        const chunk = hits.slice(offset, offset + 10);
        offset += chunk.length;
        results.insertAdjacentHTML("beforeend", chunk.map(reviewCard).join(""));
        if (offset < hits.length) {
          const btn = document.createElement("button");
          btn.className = "rv-more"; btn.textContent = `더 보기 · ${offset} / ${hits.length}`;
          btn.onclick = () => {
            const last = btn.previousElementSibling;
            btn.remove(); more();
            last.nextElementSibling.querySelector("button,summary")?.focus({preventScroll:true});
          };
          results.appendChild(btn);
        }
      }
      more();
    }
    search.oninput = status.onchange = draw;
    draw();
    container.querySelector(".rv-filter").hidden = !rows.length;
    container.querySelector(".rv-find").hidden = !group.length;
    container.querySelectorAll("[data-rvf]").forEach(b => b.onclick = () => {
      renderReviewList(container,b.dataset.rvf);
      container.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    });
    results.onclick = e => {
      const b = e.target.closest("button");
      if (!b) return;
      const card = b.closest(".rv");
      if (b.dataset.rt) {
        const p = pickRetest(b.dataset.rt), body = card.querySelector(".rt-body");
        if (p?.type === "variant") {
          renderVariant(body,p.c,p.v); body.hidden = false; b.hidden = true;
        } else {
          const qid = p?.id || card.querySelector("[data-rv-q]")?.dataset.rvQ;
          if (qid) openSingleQuestion(qid,true);
          else { body.textContent = "다시 풀 문항을 찾지 못했습니다."; body.hidden = false; }
        }
      }
      if (b.dataset.rvOpen) {
        const box = card.querySelector(".learn-concept");
        box.hidden = !box.hidden;
        b.setAttribute("aria-expanded",String(!box.hidden));
        if (!box.hidden && !box.hasChildNodes()) renderConcept(box,b.dataset.rvOpen,null,null);
      }
      if (b.dataset.rvQ) openSingleQuestion(b.dataset.rvQ,true);
    };
    function saved(steps) {
      renderReviewList(container,filter);
      const settings = container.querySelector(".rv-settings");
      settings.open = true;
      settings.querySelector(".rt-steps-note").textContent = `저장했습니다 — ${steps.join("일 · ")}일`;
      settings.querySelector("summary").focus();
    }
    container.querySelector("[data-steps-save]").onclick = () => saved(setReviewSteps(container.querySelector("#rvSteps").value));
    container.querySelectorAll("[data-steps-preset]").forEach(b => {
      b.onclick = () => saved(setReviewSteps(b.getAttribute("data-steps-preset")));
    });
    if (typeof refreshQuickReview === "function") refreshQuickReview();
  }

  const STEP_PRESETS = [["1,7", "기본 1 · 7"], ["1,7,21,60,120", "국시까지 1 · 7 · 21 · 60 · 120"]];
  function reviewSettings() {
    const steps = reviewSteps();
    let h = `<details class="rv-settings"><summary>복습 간격 설정 · ${steps.join("일 · ")}일</summary>`;
    // 간격 묶음(2026-12-11) — 기본(사용자 2026-09-23 채택)과 국시까지 가는 긴 간격. 값은 parseSteps 한도(1~365일 · 6단계) 안.
    const cur = steps.join(",");
    const preset = STEP_PRESETS.find((p) => p[0] === cur);
    h += `<div class="rt-presets muted small" role="group" aria-label="복습 간격 묶음">간격 묶음 `
      + STEP_PRESETS.map((p) => `<button type="button" class="small chip" data-steps-preset="${p[0]}" aria-pressed="${p[0] === cur}">${escapeHtml(p[1])}</button>`).join(" ")
      + ` <span>${preset ? `지금: ${escapeHtml(preset[1])}` : `지금: 직접 정한 간격(${escapeHtml(steps.join(" · "))})`}</span><br>`
      + `국시까지 — 맞힐 때마다 21일 · 60일 · 120일 뒤에 한 번 더 나옵니다(틀린 날부터 7개월쯤). 간격을 바꾸면 지난 기록에도 새 간격이 적용되어 `
      + `이미 끝난 목표가 다시 예정에 오를 수 있습니다(오늘의 학습은 복습을 덱의 40 % 까지만 냅니다).</div>`;
    h += `<div class="rt-steps muted small"><label for="rvSteps">다시 풀 간격(일, 쉼표로)</label> `
      + `<input id="rvSteps" value="${escapeHtml(steps.join(","))}" size="10" inputmode="numeric" /> `
      + `<button type="button" class="small" data-steps-save="1">저장</button> <span class="rt-steps-note"></span><br>`
      + `틀린 날부터 첫 간격 뒤에 다시 풀고, 맞히면 다음 간격으로 넘어갑니다. 예정일 전에 푼 것은 연습으로 칩니다. `
      + `기본 1일·7일은 출발점일 뿐 최적이라고 검증된 값이 아닙니다 — 자신에게 맞게 바꾸세요.</div></details>`;
    return h;
  }

  /* ---------- 내보내기·가져오기(드라이브 수신함 · 기기 이동용) ---------- */
  function exportJson() {
    const body = { format: "medkos-learning-events/1", exported: new Date().toISOString(), device: device(), events: load() };
    download(`medkos_학습기록_${device()}_${kstDay()}.json`, JSON.stringify(body, null, 1), "application/json");
  }
  function importJson(file, done) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(String(r.result || "{}"));
        done(mergeEvents(Array.isArray(data) ? data : data.events, "import"));
      } catch (e) { done(-1); }
    };
    r.readAsText(file);
  }

  /* ---------- 동기화(/api/learning — 있으면) ---------- */
  // 옛 주소(GitHub Pages)에는 동기화 서버가 없다 — 그 주소에서 연 앱(예: 예전에 설치한 아이패드 홈 화면 앱)은
  // Cloudflare 주소의 /api 를 직접 부른다(서버 쪽 functions/api/_middleware.js 가 그 출처만 CORS 허용, 2026-09-22).
  // 2026-09-22: 예전에는 첫 전송이 한 번만 실패해도(잠깐 오프라인·서버 일시 오류) 그 세션 내내 다시 보내지 않았다.
  // 핸드폰 앱은 하루 종일 백그라운드에 살아 있어서 그날 기록이 통째로 저장소에 안 올라갔다.
  // 이제 「함수가 없는 호스트」(404·405·501·JSON 아님)만 포기하고, 나머지 실패는 간격을 늘려 다시 시도하며
  // 앱으로 돌아올 때·온라인이 될 때·「지금 동기화」를 누를 때도 보낸다. 서버는 eid 합집합이라 여러 번 보내도 안전하다.
  // 2026-12-11 — **묶어서 · 바뀐 것만**: 예전에는 사건 2.5초 뒤마다 기록 전체를 보내고 서버가 전체를 커밋 · 전체를 돌려줬다
  // (30일 main 커밋 740개 중 학습 기록 177개 · 본문 4 MB 상한이면 1만 2천 건쯤에서 영구 413). 이제
  //   보내는 것 = 아직 서버에 없는 사건(learn-store 의 「안 보냄」 표시)만, 오래된 것부터 조각 4개 · 약 0.9 MB 까지씩
  //   보내는 때 = 덱 끝 · 나가기(app.js → syncSoon) · 화면이 가려질 때(keepalive — 본문 64 KB 상한 안) · 앱을 켤 때 ·
  //               마지막 사건 뒤 IDLE_SYNC 조용할 때 · 「지금 동기화」 — 답 하나마다 보내지 않는다
  //   받는 것 = 서버 조각(state/learning_sync/events-<기간>.json) 가운데 이 기기가 마지막에 합친 sha(seen)와 다른 것만,
  //             많으면 more 로 나눠서(새 기기). 옛 서버(배포 전)가 { events: 전체 } 로 답해도 그대로 합친다.
  const IDLE_SYNC = 75 * 1000;
  const KEEPALIVE_MAX = 60000;          // keepalive 요청 본문 상한(브라우저 64 KiB)보다 조금 작게
  let syncTimer = null;
  const LSYNC = { url: API_BASE + "api/learning", available: null, busy: false, again: false, fails: 0, lastOk: "", lastError: "", needsKey: false };
  function scheduleLearnSync(delay) {
    if (LSYNC.available === false || typeof setTimeout !== "function") return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => syncLearning(true), delay == null ? IDLE_SYNC : delay);
  }
  // 덱을 끝냈을 때 · 나가기 — 곧 보낸다
  function syncSoon() { scheduleLearnSync(300); }
  // 보낸 묶음 가운데 서버가 받았다고 한 조각(stored)의 사건 — 「안 보냄」 표시를 지울 것
  function sentOf(batch, data) {
    if (!data || data.v !== 2) return batch.events.map((e) => e.eid);        // 옛 서버: 받은 것을 전부 합쳐 커밋했다
    const stored = new Set(Array.isArray(data.stored) ? data.stored : []);
    const per = STORE.periodOf || (() => "");
    return batch.events.filter((e) => stored.has(per(e))).map((e) => e.eid);
  }
  async function syncLearning(quiet, opts) {
    const o = opts || {};
    if (LSYNC.available === false || typeof fetch !== "function") return LSYNC;
    if (LSYNC.busy) { LSYNC.again = true; return LSYNC; }
    LSYNC.busy = true;
    try {
      await Promise.race([STORE.ready, new Promise((r) => (typeof setTimeout === "function" ? setTimeout(r, 4000) : r()))]);
      const headers = Object.assign({ "content-type": "application/json" }, typeof syncHeaders === "function" ? syncHeaders() : {});
      for (let round = 0; round < 40; round++) {
        const pend = await STORE.pending();
        const batch = STORE.pickBatch(pend, o.keepalive ? { maxEvents: 150, maxBytes: KEEPALIVE_MAX - 8000, maxPeriods: 2 } : {});
        const body = JSON.stringify({ v: 2, device: device(), events: batch.events, seen: STORE.seen() });
        const init = { method: "POST", headers, body };
        if (o.keepalive && body.length < KEEPALIVE_MAX) init.keepalive = true;
        const r = await fetch(LSYNC.url, init);
        if (r.status === 404 || r.status === 405 || r.status === 501) { LSYNC.available = false; return LSYNC; }  // 함수 없는 호스트
        // 키 없음·틀림은 다시 보내도 같다 — 재시도하지 않고 표시만 한다. 키가 바뀌면 app.js 가 syncLearning 을 다시 부른다(2026-09-23).
        if (r.status === 401) { LSYNC.needsKey = true; LSYNC.lastError = "동기화 키 필요"; return LSYNC; }
        if (!r.ok) throw new Error("HTTP " + r.status);
        if (!/json/.test(r.headers.get("content-type") || "")) { LSYNC.available = false; return LSYNC; }
        LSYNC.available = true; LSYNC.fails = 0; LSYNC.lastError = ""; LSYNC.needsKey = false;
        LSYNC.lastOk = new Date().toTimeString().slice(0, 5);
        const data = await r.json();
        STORE.markSent(sentOf(batch, data));
        if (data && data.v === 2) {
          Object.keys(data.chunks || {}).forEach((k) => {
            const c = data.chunks[k] || {};
            const evs = c.data && Array.isArray(c.data.events) ? c.data.events : [];
            STORE.merge(evs, { source: "server", seen: typeof c.sha === "string" ? { [k]: c.sha } : null });
          });
        } else if (data && Array.isArray(data.events)) mergeEvents(data.events, "server");
        if (o.keepalive) break;                                  // 화면이 가려지는 중 — 한 번만
        if (!(data && data.more) && !batch.more) break;
      }
    } catch (e) {
      LSYNC.fails += 1;
      LSYNC.lastError = String((e && e.message) || e);
      scheduleLearnSync(Math.min(10 * 60 * 1000, 20000 * Math.pow(2, LSYNC.fails - 1)));   // 20초·40초·80초 … 최대 10분
    } finally {
      LSYNC.busy = false;
      if (LSYNC.again) { LSYNC.again = false; scheduleLearnSync(1000); }
    }
    return LSYNC;
  }
  function learnSyncState() {
    const st = STORE.status();
    return { available: LSYNC.available, fails: LSYNC.fails, lastOk: LSYNC.lastOk, lastError: LSYNC.lastError, needsKey: LSYNC.needsKey,
      count: load().length, unsent: st.unsent, saveError: st.error, storeMode: st.mode };
  }
  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) scheduleLearnSync(500);                                // 돌아오면 다른 기기 것을 받는다
      else if (STORE.status().unsent) syncLearning(true, { keepalive: true });      // 가려지면 안 보낸 것만 바로(작은 본문)
    });
    window.addEventListener("online", () => scheduleLearnSync(500));
  }

  return { syncSoon, ready: STORE.ready, store: STORE, invalidate,        // 저장 · 동기화(2026-12-11) — ready = 기기 저장소가 열림(app.js 부팅이 기다린다)
    onAnswer, onVariantAnswer, wrongPanelHtml, flagRowHtml, bind, renderConcept, renderReviewList, recallList, exportJson, importJson,
    syncLearning, learnSyncState, states, schedule, dueKeys, pickRetest, reviewSteps, load, concept, STATUS, flagsOf, setFlag,
    reportHtml, bindReport, suspectOf, REPORT_WHY,
    quizQuestion,
    causePanel, suggestErrorCause, routeNextStudyByCause, changeHtml, nearConcepts, citeHtml, readCount, markRead, wrongCases, quizOptions };
})();
