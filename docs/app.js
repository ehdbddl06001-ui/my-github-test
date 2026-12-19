/* MedKOS 대화형 웹 퀴즈 — 순수 JS, 의존성 없음 (PWA 겸용)
   - 문항: window.KMLE_QUESTIONS (questions.js) + window.KMLE_CONTENT_QUESTIONS, window.USMLE_QUESTIONS,
           window.IMAGING_QUESTIONS (오픈데이터 실제 영상 문항, 국시형/USMLE형 혼합) — 달별 조각 q/<종류>-<YYYY-MM>.js,
           정리본 window.MEDKOS_CONCEPTS 는 과별 조각. 목록 q/manifest.js 를 index.html 이 읽어 순서대로 싣는다(web_chunks.py)
   - 오답: localStorage("wrong_<exam>")에 문항 id 기준으로 시험별 분리 저장
           + 삭제 묘비(wrong_removed_<exam>)로 기기 간 동기화 시 삭제가 되살아나지 않게 한다
   - 동기화: 같은 출처의 /api/wrong (Cloudflare Pages Function) 이 있으면 GitHub 저장소와 합친다.
             GitHub Pages 처럼 함수가 없는 호스트에서는 404 → 조용히 로컬 모드.
   - USMLE는 Step 1(기초의학)/Step 2(임상) 필터, 영상은 국시형/USMLE형 필터를 지원
   - 심전도 덱(ecg) = 영상 문항 중 modality ECG — 매일 심전도 트랙(exam-builder ecg_daily) + 영상 세트의 ECG.
     오답은 따로 두지 않고 wrong_imaging 을 함께 쓴다(같은 문항이 두 곳에 갈라지지 않게).
   - 종목(덱)은 첫 화면 칩으로 여러 개를 함께 고른다(2026-11-02). 학습 구역의 「안 푼 문항」·「푼 문항 다시」는
     학습 기록(learn.js 채점 기록)과 오답노트로 「푼 것」을 센다. */
"use strict";

// 각 문항에 출처 덱(src)을 박아 둔다 — '최신 세트'는 출처별 최신 날짜를 합쳐서 만든다.
function tagSrc(list, src) { list.forEach((q) => { if (!q.src) q.src = src; }); return list; }
const IMAGING = tagSrc(Array.isArray(window.IMAGING_QUESTIONS) ? window.IMAGING_QUESTIONS : [], "imaging");
const ECG = IMAGING.filter((q) => String(q.modality || "").toUpperCase() === "ECG");
// KMLE 덱 = content/kmle(MedKOS SoT) + 레거시 quiz.py 번들 + 영상 세트의 국시형 문항(그날 만든 문항을 한 자리에서).
const KMLE = [].concat(
  tagSrc(Array.isArray(window.KMLE_CONTENT_QUESTIONS) ? window.KMLE_CONTENT_QUESTIONS : [], "kmle"),
  tagSrc(Array.isArray(window.KMLE_QUESTIONS) ? window.KMLE_QUESTIONS : [], "kmle"),
  IMAGING.filter((q) => q.style === "kmle_style")
);
// USMLE 덱 = content/usmle + 영상 세트의 USMLE형 문항(step="Step 2" 로 임상 필터 통과).
const USMLE = [].concat(
  tagSrc(Array.isArray(window.USMLE_QUESTIONS) ? window.USMLE_QUESTIONS : [], "usmle"),
  IMAGING.filter((q) => q.style === "usmle_style")
);
const CIRCLED = ["①", "②", "③", "④", "⑤"];
const ALPHA = ["A", "B", "C", "D", "E"];
// 변형 문제 덱(2026-11-03) — 정리본(concepts.js)의 변형: 틀린 문항에서 단서 하나를 바꾼 문항. 개념 복습 화면에서 한 개씩만
// 열리던 것을 덱으로 모아 푼다. 기록은 learn.js 의 변형 기록(kind answer · mode variant)과 똑같이 남겨 복습 일정·재확인이 그대로 돈다.
// 오답노트(wrong_*)에는 넣지 않는다 — 오답 동기화·오답노트 .md 는 실제 문항만 다룬다. 「오답」은 마지막 풀이가 틀린 변형.
const VARIANT = (() => {
  const C = window.MEDKOS_CONCEPTS && typeof window.MEDKOS_CONCEPTS === "object" ? window.MEDKOS_CONCEPTS : {};
  const byId = {};
  [].concat(KMLE, USMLE, IMAGING).forEach((q) => { if (q && q.id && !byId[q.id]) byId[q.id] = q; });
  const out = [];
  Object.keys(C).forEach((cid) => {
    const c = C[cid];
    (c && Array.isArray(c.variants) ? c.variants : []).forEach((v) => {
      // 머리 조각(2026-12-11 bundles.js)의 변형에는 보기 대신 보기 수(n)만 있다 — 줄기 · 보기 · 해설은 정리본 몸이 오면 fillVariant 가 채운다
      const n = v && Array.isArray(v.options) ? v.options.length : (v && v.n) || 0;
      if (!v || !v.id || !n || !v.answer) return;
      const of = byId[v.of] || null;
      out.push(fillVariant({
        id: v.id, src: "variant", isVariant: true, objective: c.id || cid, conceptTitle: c.title || "",
        subject: (of && of.subject) || c.topic || "기타", created: c.updated || "",
        question: "", answer: v.answer, of: v.of || "", ofQ: of,
      }, v));
    });
  });
  return out;
})();
// 변형 문항의 본문(줄기 · 보기 · 해설) — 정리본 몸에서. 몸이 아직 없으면(머리만) 그대로 둔다.
function fillVariant(item, v) {
  if (!v || !Array.isArray(v.options)) return item;
  const cite = (t) => String(t || "").replace(/\[\[([^\]]+)\]\]/g, "(출처 $1)");   // 원본의 [[출처]] 표기를 읽을 수 있게
  const items = [{ k: "정답 근거", v: cite(v.explanation) }];
  if (v.changed) items.push({ k: v.flip ? "바뀐 단서 → 답이 바뀜" : "바뀐 겉모습 → 답은 그대로", v: cite(v.changed) });
  return Object.assign(item, { vignette: v.stem || "", options: v.options, context: v.context || "", explanationItems: items.filter((it) => it.v) });
}
// 정리본 몸 조각이 오면 그 정리본의 변형 문항을 채운다(덱이 들고 있는 같은 객체에)
if (typeof MEDKOS_LAZY === "object") {
  MEDKOS_LAZY.onBody((key, ids, g) => {
    if (g !== "MEDKOS_CONCEPTS") return;
    const got = new Set(ids), C = window.MEDKOS_CONCEPTS || {};
    VARIANT.forEach((q) => {
      if (!got.has(q.objective)) return;
      const v = ((C[q.objective] || {}).variants || []).find((x) => x && x.id === q.id);
      if (v) fillVariant(q, v);
    });
  });
}
const EXAM_NAME = { kmle: "KMLE", usmle: "USMLE", imaging: "영상", ecg: "심전도", variant: "변형" };
// 종목(덱). 덱끼리 겹치는 문항(영상 세트의 국시형 등)은 여러 덱을 골라도 한 번만 낸다.
const DECKS = { kmle: KMLE, usmle: USMLE, imaging: IMAGING, ecg: ECG, variant: VARIANT };
const DECK_ORDER = ["kmle", "usmle", "imaging", "ecg", "variant"];
const DECK_KEY = "medkos_decks";

/* 과목 이름 통일(2026-12-09). 글 문항은 영어(「Cardiology」), 영상 카드는 한글(「순환기」), 옛 번들은 또 다른 한글(「신경과」)이라
   과목 목록에 같은 과가 두세 줄로 갈려 나왔고, 한 줄을 고르면 그 과의 글 문항이나 영상 문항 한쪽만 풀렸다.
   과목 열쇠 = 가중치 · 분석과 같은 영어 이름(영상 카드는 kmleTopic, 없으면 아래 표로 옮긴다), 화면에는 한글 이름.
   저장하는 값(오답노트 · 학습 기록의 subject)은 건드리지 않는다 — 고르고 묶고 보여 줄 때만 쓴다. */
const SUBJ_ALIAS = {
  "순환기": "Cardiology", "호흡기": "Pulmonology", "소화기": "Gastroenterology", "신장": "Nephrology", "신장·비뇨기": "Nephrology",
  "내분비": "Endocrinology", "혈액종양": "Hematology", "혈액·종양": "Hematology", "Hematology-Oncology": "Hematology",
  "감염": "Infectious Disease", "류마티스": "Rheumatology", "근골격·류마티스": "Orthopedics", "알레르기": "Allergy",
  "신경": "Neurology", "신경과": "Neurology", "정신과": "Psychiatry", "정신건강의학과": "Psychiatry",
  "소아과": "Pediatrics", "소아청소년과": "Pediatrics", "산부인과": "Obstetrics & Gynecology", "Obstetrics and Gynecology": "Obstetrics & Gynecology",
  "외과": "General Surgery", "Surgery": "General Surgery", "안과": "Ophthalmology", "피부과": "Dermatology", "이비인후과": "Otorhinolaryngology",
  "응급·중환자": "Emergency Medicine", "예방의학·역학": "Preventive Medicine", "의료관계법규": "Medical Law",
  "병리·조직학": "Pathology", "약리": "Pharmacology", "영상의학": "Radiology", "기타마이너": "Other", "의학총론": "General Principles",
};
const SUBJ_KO = {
  "Cardiology": "순환기", "Pulmonology": "호흡기", "Gastroenterology": "소화기", "Nephrology": "신장", "Endocrinology": "내분비",
  "Hematology": "혈액종양", "Infectious Disease": "감염", "Rheumatology": "류마티스", "Allergy": "알레르기", "Neurology": "신경",
  "Psychiatry": "정신", "Pediatrics": "소아청소년", "Obstetrics & Gynecology": "산부인과", "General Surgery": "외과",
  "Orthopedics": "정형외과", "Urology": "비뇨의학", "Dermatology": "피부", "Ophthalmology": "안과", "Otorhinolaryngology": "이비인후과",
  "Emergency Medicine": "응급의학", "Medical Law": "보건의료법규", "Preventive Medicine": "예방의학", "Other": "기타",
  "Internal Medicine": "내과", "Pathology": "병리학", "Pharmacology": "약리학", "Physiology": "생리학", "Biochemistry": "생화학",
  "Microbiology": "미생물학", "Immunology": "면역학", "Anatomy": "해부학", "Histology": "조직학", "Embryology": "발생학",
  "Radiology": "영상의학", "General Principles": "의학총론",
};
// 과목 열쇠(영어). kmleTopic 「Other」는 영상 카드의 병리 · 약리 · 영상의학을 뭉친 값이라 쓰지 않고 과목 이름에서 옮긴다.
function subjCanonRaw(subject, kmleTopic) {
  if (kmleTopic && kmleTopic !== "Other") return kmleTopic;
  const s = String(subject || "");
  return SUBJ_ALIAS[s] || s || "Other";
}
function subjCanon(q) { return subjCanonRaw(q && q.subject, q && q.kmleTopic); }
function subjKo(key) { return SUBJ_KO[key] || key; }
// 목록에 쓰는 이름 — 「순환기 Cardiology」(한글 이름이 따로 없으면 그대로)
function subjBoth(key) { return SUBJ_KO[key] ? SUBJ_KO[key] + " " + key : key; }

const $ = (id) => document.getElementById(id);
const show = (el) => el.classList.remove("hidden");
const hide = (el) => el.classList.add("hidden");

/* ---------- 시험 컨텍스트(고른 종목) ---------- */
let SEL = loadSel();
function loadSel() {
  try {
    const a = JSON.parse(localStorage.getItem(DECK_KEY) || "null");
    const ok = Array.isArray(a) ? DECK_ORDER.filter((d) => a.indexOf(d) >= 0) : [];
    return ok.length ? ok : ["kmle"];
  } catch (e) { return ["kmle"]; }
}
function setSel(list) {
  const ok = DECK_ORDER.filter((d) => list.indexOf(d) >= 0);
  SEL = ok.length ? ok : ["kmle"];
  try { localStorage.setItem(DECK_KEY, JSON.stringify(SEL)); } catch (e) { /* 저장 불가 — 이번 화면만 */ }
  renderChips();
}
function has(d) { return SEL.indexOf(d) >= 0; }
// 대표 종목 — 한 종목만 골랐을 때의 옛 뜻 그대로(여러 개면 첫 칩). 문항마다 갈리는 것(글머리·오답 저장)은 q 의 필드로 정한다.
function exam() { return SEL[0]; }                      // "kmle" | "usmle" | "imaging" | "ecg"
function isUsmle() { return SEL.length === 1 && SEL[0] === "usmle"; }
function isEcg() { return SEL.length === 1 && SEL[0] === "ecg"; }
function isImaging() { return SEL.length === 1 && (SEL[0] === "imaging" || SEL[0] === "ecg"); }   // 심전도 덱은 영상 덱의 한 갈래
function examName(e) {
  if (!e) return SEL.map((d) => EXAM_NAME[d]).join(" + ");
  return EXAM_NAME[e] || String(e).toUpperCase();
}
// 보기 글머리: USMLE 문항과 영상 세트의 USMLE형은 A~E, 나머지(국시)는 ①~⑤. 여러 종목을 섞어 풀어도 문항마다 맞게.
function labelsFor(q) {
  const alpha = q && (q.exam || q.src || q.style)
    ? q.style === "usmle_style" || q.exam === "usmle" || q.src === "usmle" || q.src === "variant"
    : isUsmle();
  return alpha ? ALPHA : CIRCLED;
}
function label(i, q) { return labelsFor(q || deck[pos])[i] || String(i + 1); }
// 저장·동기화 단위 — 심전도 덱은 영상 오답(wrong_imaging)에 쌓는다.
function storeExam(e) { const x = e || exam(); return x === "ecg" ? "imaging" : x; }
function storeKey(e) { return "wrong_" + storeExam(e); }
function removedKey(e) { return "wrong_removed_" + storeExam(e); }
// 영상 세트 문항은 어느 덱에서 풀었든 오답을 wrong_imaging 에 모은다(같은 문항이 두 곳에 갈라지지 않게).
function wrongExamOf(q) { return q && q.exam === "imaging" ? "imaging" : (q && q.src) || exam(); }

/* 한 덱의 기준 문항 — Step(USMLE)·형식(영상) 필터는 그 덱에만 건다 */
function deckList(d) {
  let list = (DECKS[d] || []).slice();
  if (d === "usmle") {
    const step = $("step").value;
    if (step && step !== "__ALL__") list = list.filter((q) => q.step === step);
  }
  if (d === "imaging" || d === "ecg") {
    const st = $("style").value;
    if (st && st !== "__ALL__") list = list.filter((q) => q.style === st);
    // 기본은 영상이 붙은 문항만. 세트의 텍스트 문항은 KMLE/USMLE 덱(그날 세트)에서 함께 풀린다.
    if ($("imgOnly") && $("imgOnly").checked) list = list.filter((q) => q.figureImg && q.figureImg.src);
  }
  return list;
}
function unionLists(lists) {
  const seen = new Set(), out = [];
  lists.forEach((l) => l.forEach((q) => { if (!seen.has(q.id)) { seen.add(q.id); out.push(q); } }));
  return out;
}
/* 고른 종목 전부의 기준 문항(겹치는 문항은 한 번) */
function baseList() { return unionLists(SEL.map(deckList)); }

/* ---------- 오답노트 저장소(시험별) ---------- */
// 한 덱의 오답노트 — 심전도 덱이면 영상 오답 중 심전도 문항만.
function deckWrongOf(d) {
  const m = loadWrong(d);
  if (d !== "ecg") return m;
  const ids = new Set(ECG.map((q) => q.id));
  const out = {};
  Object.keys(m).forEach((id) => { if (ids.has(id)) out[id] = m[id]; });
  return out;
}
// 고른 종목들의 오답노트를 합친 것(오답노트 화면·내보내기)
function deckWrong() {
  const out = {};
  SEL.forEach((d) => Object.assign(out, deckWrongOf(d)));
  return out;
}
function loadWrong(e) {
  try { return JSON.parse(localStorage.getItem(storeKey(e))) || {}; }
  catch (err) { return {}; }
}
function saveWrong(map, e) { localStorage.setItem(storeKey(e), JSON.stringify(map)); }
function loadRemoved(e) {
  try { return JSON.parse(localStorage.getItem(removedKey(e))) || {}; }
  catch (err) { return {}; }
}
function saveRemoved(map, e) { localStorage.setItem(removedKey(e), JSON.stringify(map)); }
// 한국시간(KST=UTC+9) 기준 '오늘'. 콘텐츠 date도 KST로 스탬프하므로 '오늘의 문항'이
// 한국 날짜와 일치한다(UTC로 하면 새벽 생성분이 하루 밀려 안 잡힘).
function todayStr() { return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10); }
function nowIso() { return new Date().toISOString(); }

function recordWrong(q, chosenIdx) {
  const we = wrongExamOf(q);
  const map = loadWrong(we);
  const prev = map[q.id] || {};
  map[q.id] = {
    id: q.id, exam: we, subject: q.subject, step: q.step || "", type: q.type,
    style: q.style || "", modality: q.modality || "",
    question: q.question,
    chosen: chosenIdx, chosenText: q.options[chosenIdx],
    answer: q.answer - 1, answerText: q.options[q.answer - 1],
    coreNote: q.explanationText ? "" : (q.explanation && q.explanation["임상핵심"]) || "",
    differ: q.explanationText ? "" : (q.explanation && q.explanation["오답감별"]) || "",
    decision: (q.design && q.design.summary) || "",
    source: q.source || "", date: todayStr(), device: SYNC.device,
    note: prev.note || "",
  };
  saveWrong(map, we);
  const rm = loadRemoved(we);
  if (rm[q.id]) { delete rm[q.id]; saveRemoved(rm, we); }   // 다시 틀렸으면 묘비 철회
  scheduleSync();
}
// e = 그 오답이 저장된 시험(오답 기록의 exam). 여러 종목을 함께 보는 오답노트에서 제자리를 지운다.
function removeWrong(id, e) {
  const m = loadWrong(e); delete m[id]; saveWrong(m, e);
  const rm = loadRemoved(e); rm[id] = nowIso(); saveRemoved(rm, e);
  scheduleSync();
}
function setWrongNote(id, note, e) {
  const m = loadWrong(e);
  if (!m[id]) return;
  m[id].note = note;
  m[id].date = todayStr();      // 메모를 고친 기기의 값이 병합에서 이기도록 기록일 갱신
  saveWrong(m, e);
  scheduleSync();
}
// 오답 id 전부(모든 시험) — 고른 덱의 문항과 겹치는 것만 쓰인다(영상 세트 문항은 어느 덱에서 풀었든 wrong_imaging).
function wrongIds() {
  const ids = new Set();
  SYNC_EXAMS.forEach((e) => Object.keys(loadWrong(e)).forEach((id) => ids.add(id)));
  // 변형 문제는 오답노트가 없다 — 마지막으로 푼 결과가 틀린 변형
  if (typeof LEARN === "object" && LEARN.load) {
    const last = {};
    LEARN.load().forEach((e) => { if (e && e.kind === "answer" && e.mode === "variant" && e.qid) last[e.qid] = e.ok; });
    Object.keys(last).forEach((id) => { if (last[id] === false) ids.add(id); });
  }
  return ids;
}
// 푼 문항 id — 학습 기록의 채점(answer, 2026-09-18~ · 기기 간 동기화분 포함, 변형 문제 포함 — 변형 id 는 「…#v1」이라
// 실제 문항과 겹치지 않는다) + 오답노트(지운 오답의 묘비 포함 — 한 번 틀렸으면 푼 것). 기록을 읽기만 하고 고치지 않는다.
function solvedIds() {
  const ids = new Set();
  if (typeof LEARN === "object" && LEARN.load) {
    LEARN.load().forEach((e) => { if (e && e.kind === "answer" && e.qid) ids.add(e.qid); });
  }
  SYNC_EXAMS.forEach((e) => {
    Object.keys(loadWrong(e)).forEach((id) => ids.add(id));
    Object.keys(loadRemoved(e)).forEach((id) => ids.add(id));
  });
  return ids;
}

// 오늘 다시 풀 것(2026-11-10) — 복습 예정일이 된 학습 목표마다 다시 풀 문항 하나를 덱으로 모은다.
// 고르는 규칙은 개념 복습 화면과 같다(learn.js pickRetest: 안 푼 변형 → 같은 목표의 안 푼 문항 → 틀린 문항 그대로).
// 왜: 복습 일정(틀린 다음 날 · 그 뒤 7일)은 계산되고 있었지만 개념 복습 화면에서 하나씩 눌러야만 나와서
// 예정 74개가 전부 밀리고(중앙값 37일) 끝난 것이 0이었다. 종목 선택과 무관하게 전부 모은다 — 다시 풀 문항이
// 대부분 변형 문제라 종목에 묶으면 빠진다. 오래 밀린 것부터.
function dueList(questions) {
  if (typeof LEARN !== "object" || !LEARN.dueKeys || !LEARN.pickRetest || !LEARN.schedule) return [];
  let keys, sc;
  try { sc = LEARN.schedule(); keys = LEARN.dueKeys(); } catch (e) { return []; }
  const byId = {};
  [].concat(KMLE, USMLE, IMAGING, VARIANT).forEach((q) => { if (q && q.id && !byId[q.id]) byId[q.id] = q; });
  const seen = new Set(), out = [];
  const states = LEARN.states(), today = todayStr();
  const score = new Map(keys.map(k => [k, reviewPriority(sc[k].due, states[k], today) + (states[k]?.reReviewReason ? 100 : 0)]));
  keys.sort((a,b) => score.get(b)-score.get(a) || sc[a].due.localeCompare(sc[b].due) || a.localeCompare(b))
    .forEach((k) => {
      let p = null;
      try { p = LEARN.pickRetest(k); } catch (e) { p = null; }
      const q = p ? byId[p.type === "variant" ? p.v.id : p.id] : null;
      if (q && !seen.has(q.id)) {
        seen.add(q.id); out.push(q);
        if (questions) questions.set(k,q);
      }
    });
  return out;
}

/* ---------- 오답 동기화(/api/wrong) ---------- */
const SYNC = {
  url: (window.MEDKOS_API_BASE || "") + "api/wrong",   // 옛 GitHub Pages 주소면 Cloudflare 서버로(learn.js)
  available: null,          // null=미확인, true/false
  timer: null,
  busy: false,
  device: deviceId(),
  lastError: "",
  auth: null,               // null=모름 · "ok" · "missing"(서버는 키가 필요한데 이 기기에 없음) · "wrong"(틀린 키)
};
const SYNC_EXAMS = ["kmle", "usmle", "imaging"];
function deviceId() {
  try {
    let id = localStorage.getItem("medkos_device");
    if (!id) {
      const kind = /Android/i.test(navigator.userAgent) ? "android"
        : /iPhone|iPad/i.test(navigator.userAgent) ? "ios" : "pc";
      id = kind + "-" + Math.random().toString(36).slice(2, 8);
      localStorage.setItem("medkos_device", id);
    }
    return id;
  } catch (e) { return "web"; }
}
// 키는 docs/synckey.js 가 관리한다(#k= 연결 링크로 받은 키 포함).
function syncKey() {
  if (typeof MEDKOS_SYNC === "object") return MEDKOS_SYNC.get();
  try { return localStorage.getItem("medkos_sync_key") || ""; } catch (e) { return ""; }
}
// 이 기기에만 있는 것 — 키가 들어오면 전부 합쳐 올라간다(서버는 합집합).
function localBacklog() {
  let wrong = 0;
  SYNC_EXAMS.forEach((e) => { wrong += Object.keys(loadWrong(e)).length; });
  const events = typeof LEARN === "object" && LEARN.load ? LEARN.load().length : 0;
  return { wrong, events };
}
/* 키가 없거나 틀린 기기는 첫 화면에 크게 알린다(2026-09-23). 예전에는 상태 줄 한 칸의 「실패」뿐이라
   몇 주 동안 오답이 기기 안에만 쌓인 것을 아무도 몰랐다. */
function renderSyncBanner() {
  const el = $("syncNeedKey");
  if (!el) return;
  if (SYNC.auth !== "missing" && SYNC.auth !== "wrong") { el.classList.add("hidden"); return; }
  const b = localBacklog();
  const why = SYNC.auth === "wrong" ? "이 기기에 저장된 동기화 키가 서버와 맞지 않아" : "이 기기에 동기화 키가 없어";
  $("syncNeedKeyText").textContent =
    `${why} 오답 ${b.wrong}개 · 학습 기록 ${b.events}건이 이 기기에만 있습니다. ` +
    "키가 있는 기기의 「동기화 설정 ▸ 다른 기기 연결 링크」를 이 기기에서 열거나, 아래에 키를 넣으세요. " +
    "넣는 즉시 지금까지의 기록이 모두 올라갑니다.";
  el.classList.remove("hidden");
}
/* 학습 기록을 기기에 저장하지 못하면(저장 공간 부족 · IndexedDB 막힘 — docs/learn-store.js) 첫 화면에 크게 알린다(2026-12-11).
   예전에는 localStorage 가 차면 저장 실패를 삼켜 기록이 조용히 사라질 길이었다. */
function renderStoreWarn() {
  const at = $("setup");
  if (!at || typeof LEARN !== "object" || !LEARN.learnSyncState) return;
  const err = LEARN.learnSyncState().saveError;
  let el = $("learnStoreWarn");
  if (!err) { if (el) el.classList.add("hidden"); return; }
  if (!el) {
    el = document.createElement("div");
    el.id = "learnStoreWarn";
    el.className = "syncwarn";
    el.setAttribute("role", "alert");
    const p = document.createElement("p");
    const b = document.createElement("button");
    b.className = "small";
    b.textContent = "학습 기록 내보내기";
    b.onclick = () => LEARN.exportJson();
    el.appendChild(p); el.appendChild(b);
    at.insertBefore(el, at.firstChild);
  }
  el.querySelector("p").textContent = "⚠ " + err;
  el.classList.remove("hidden");
}
function describeAuth() {
  const el = $("syncAuthInfo");
  if (!el) return;
  el.textContent = SYNC.auth === "ok" ? "이 기기: 키 확인됨"
    : SYNC.auth === "missing" ? "이 기기: 키 없음 — 동기화 안 됨"
    : SYNC.auth === "wrong" ? "이 기기: 키 틀림 — 동기화 안 됨"
    : "이 기기: 키 상태 확인 전";
}
// 서버에 「이 기기의 키가 맞는가」만 묻는다(데이터는 읽지 않음). 옛 배포라 /api/status 가 없으면 동기화 응답(401)으로 판단한다.
async function checkSyncAuth() {
  if (location.protocol === "file:" || typeof fetch !== "function") return;
  try {
    const r = await fetch((window.MEDKOS_API_BASE || "") + "api/status", { headers: syncHeaders() });
    if (!r.ok || !/json/.test(r.headers.get("content-type") || "")) return;
    const s = await r.json();
    SYNC.auth = s.keyOk ? "ok" : (s.keySent ? "wrong" : "missing");
  } catch (e) { return; }
  renderSyncBanner(); describeAuth();
}
async function onSyncKeyChange(value) {
  if (typeof MEDKOS_SYNC === "object") MEDKOS_SYNC.set(value);
  else try { localStorage.setItem("medkos_sync_key", String(value || "").trim()); } catch (e) { /* ignore */ }
  SYNC.available = null;
  SYNC.auth = null;
  await checkSyncAuth();
  if (typeof LEARN === "object") await LEARN.syncLearning(false);
  await syncAll(false);
}
async function shareSyncLink() {
  const k = syncKey();
  const out = $("syncLinkOut");
  if (!k) { alert("이 기기에 동기화 키가 없어 링크를 만들 수 없습니다. 키가 있는 기기에서 만드세요."); return; }
  const link = typeof MEDKOS_SYNC === "object" ? MEDKOS_SYNC.linkFor(k) : "";
  if (out) { out.value = link; out.classList.remove("hidden"); out.select(); }
  try {
    if (navigator.share) { await navigator.share({ title: "MedKOS 기기 연결", url: link }); return; }
    if (navigator.clipboard) { await navigator.clipboard.writeText(link); setSyncStatus("☁ 연결 링크를 복사했습니다 — 본인 기기에서만 여세요.", "ok"); }
  } catch (e) { /* 공유 취소 — 아래 칸에서 직접 복사 */ }
}
function syncHeaders() {
  const h = { "content-type": "application/json" };
  const k = syncKey();
  if (k) h["x-sync-key"] = k;
  return h;
}
function setSyncStatus(text, cls) {
  const el = $("syncStatus");
  if (!el) return;
  el.textContent = text;
  el.className = "muted sync " + (cls || "");
}
/* 오답노트를 묶어서 보낸다(2026-12-11) — 예전에는 오답 하나마다 2.5초 뒤 보내 서버가 그때마다 main 에 커밋했다
   (30일 오답 관련 커밋 252개 · 답 약 130개 — 커밋마다 Pages 빌드와 wrong-sync.yml 이 돈다). 이제 마지막 변경 뒤
   WRONG_IDLE 조용하거나 · 덱 끝 · 나가기(syncSoon) · 화면이 가려질 때(flushOnHide) · 「지금 동기화」에 보낸다. */
const WRONG_IDLE = 75 * 1000;
function scheduleSync(delay) {
  if (SYNC.available === false || location.protocol === "file:") return;
  SYNC.dirty = true;
  clearTimeout(SYNC.timer);
  SYNC.timer = setTimeout(() => syncAll(true), delay == null ? WRONG_IDLE : delay);
}
// 덱을 끝냈을 때 · 나가기 — 안 보낸 오답 · 학습 기록을 곧 보낸다
function syncSoon() {
  if (SYNC.dirty) scheduleSync(300);
  if (typeof LEARN === "object" && LEARN.syncSoon) LEARN.syncSoon();
}
// 화면이 가려질 때 — 아직 안 보낸 오답이 있으면 keepalive 로 바로(본문이 64 KB 를 넘으면 보통 요청 — 닫히면 다음에 켤 때 보낸다)
function flushOnHide() {
  if (!SYNC.dirty || SYNC.available === false || location.protocol === "file:" || typeof fetch !== "function") return;
  clearTimeout(SYNC.timer);
  SYNC.dirty = false;
  SYNC_EXAMS.forEach((e) => {
    const items = loadWrong(e), removed = loadRemoved(e);
    if (!Object.keys(items).length && !Object.keys(removed).length) return;
    const body = JSON.stringify({ exam: e, device: SYNC.device, items, removed });
    fetch(SYNC.url, { method: "POST", headers: syncHeaders(), body, keepalive: body.length < 60000 })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (data && data.items) { saveWrong(data.items, e); saveRemoved(data.removed || {}, e); } })
      .catch(() => { SYNC.dirty = true; });
  });
}
// 현재 덱과 영상 오답을 함께 동기화한다(영상 문항은 어느 덱에서 풀어도 wrong_imaging 에 쌓이므로).
// 상태 줄은 마지막 덱이 아니라 **덱별 개수를 모아** 한 줄로 적는다 — 예전에는 늘 뒤에 도는 영상 결과만 남아
// 「영상 오답 0개」로 보여, KMLE 오답이 안 올라간 것처럼 읽혔다(2026-09-20).
async function syncAll(quiet) {
  // 지금 연 덱만이 아니라 이 기기에 기록이 있는 모든 시험을 보낸다(2026-09-23) — 예전에는 KMLE 덱을 열면
  // USMLE 오답이 올라가지 않아 저장소에 USMLE 오답 파일이 한 번도 생기지 않았다.
  const mine = SEL.map(storeExam);
  const list = SYNC_EXAMS.filter((e) => mine.indexOf(e) >= 0 || e === "imaging"
    || Object.keys(loadWrong(e)).length || Object.keys(loadRemoved(e)).length);
  if (!quiet) setSyncStatus("☁ 동기화 중…");
  clearTimeout(SYNC.timer);
  const wasDirty = SYNC.dirty;
  SYNC.dirty = false;
  const parts = [];
  for (const e of list) {
    const n = await syncNow(e, true);
    if (SYNC.available === false) return;
    if (n === null) { SYNC.dirty = SYNC.dirty || wasDirty; renderStoreWarn(); return; }   // 실패 — 그 메시지를 그대로 둔다
    parts.push(`${examName(e)} ${n}개`);
  }
  const t = new Date().toTimeString().slice(0, 5);
  // 학습 기록(정리본 큐가 읽는 것)은 따로 전송된다 — 실패 중이면 상태 줄에 드러낸다
  const ls = typeof LEARN === "object" && LEARN.learnSyncState ? LEARN.learnSyncState() : null;
  const learnNote = !ls ? ""
    : ls.saveError ? " · ⚠ 학습 기록을 저장하지 못했습니다 — 「학습 기록 내보내기」"
    : ls.available === false ? ""
    : ls.fails ? ` · 학습 기록 전송 실패 ${ls.fails}회(자동 재시도)`
    : ls.lastOk ? ` · 학습 기록 ${ls.count}건${ls.unsent ? `(안 보냄 ${ls.unsent})` : ""} ${ls.lastOk}` : "";
  setSyncStatus(`☁ 오답 ${parts.join(" · ")} 동기화됨 · ${t}${learnNote}`, ls && (ls.fails || ls.saveError) ? "bad" : "ok");
  renderStoreWarn();
  if (!$("setup").classList.contains("hidden")) onModeChange();   // 다른 기기의 오답이 들어왔으면 수를 다시 센다
}
// 반환: 동기화된 오답 수(실패·서버 없음이면 null)
async function syncNow(e, quiet) {
  if (location.protocol === "file:") { setSyncStatus("로컬 파일로 열림 — 동기화 없음"); return null; }
  if (SYNC.busy) return null;
  SYNC.busy = true;
  if (!quiet) setSyncStatus("☁ 동기화 중…");
  try {
    const res = await fetch(SYNC.url, {
      method: "POST", headers: syncHeaders(),
      body: JSON.stringify({ exam: e, device: SYNC.device, items: loadWrong(e), removed: loadRemoved(e) }),
    });
    if (res.status === 404 || res.status === 405 || res.status === 501) {   // 정적 호스트(GitHub Pages·http.server)
      SYNC.available = false;
      setSyncStatus("이 주소에는 동기화 서버가 없습니다 — 오답은 이 기기에만 저장됩니다.");
      return null;
    }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {                     // 키 없음·틀림 — 첫 화면에 크게 알린다
      SYNC.auth = syncKey() ? "wrong" : "missing";
      SYNC.lastError = data.error || "동기화 키 필요";
      setSyncStatus("동기화 안 됨: 이 기기에 맞는 동기화 키가 없습니다(아래 경고 참고)", "bad");
      renderSyncBanner(); describeAuth();
      return null;
    }
    if (!res.ok) {
      SYNC.available = res.status !== 503;
      SYNC.lastError = data.error || ("HTTP " + res.status);
      setSyncStatus("동기화 실패: " + SYNC.lastError, "bad");
      return null;
    }
    SYNC.available = true;
    if (SYNC.auth !== "ok") { SYNC.auth = "ok"; renderSyncBanner(); describeAuth(); }
    saveWrong(data.items || {}, e);
    saveRemoved(data.removed || {}, e);
    const n = Object.keys(data.items || {}).length;
    updateWrongCount();
    if (!$("wrongbook").classList.contains("hidden")) renderWrongbook();
    return n;
  } catch (err) {
    SYNC.lastError = String((err && err.message) || err);
    setSyncStatus("동기화 연결 실패(오프라인?) — 나중에 다시 시도합니다.", "bad");
    return null;
  } finally {
    SYNC.busy = false;
  }
}

/* ---------- 퀴즈 상태 ---------- */
let deck = [];
let pos = 0;
let correctCnt = 0;
let sessionWrong = [];
let answers = [];   // 위치별 선택(idx). null=미답 → 뒤로가기·이어풀기 지원

let drawSessions;

function latestCreated(list) {
  return list.reduce((mx, q) => (q.created && q.created > mx ? q.created : mx), "");
}
function minCreated(list) {
  return list.reduce((mn, q) => (q.created && (!mn || q.created < mn) ? q.created : mn), "");
}
// '최신 세트' 대상 날짜 = 가장 최근 생성일. 날짜(오늘) 판단을 하지 않으므로, 새 세트가
// 나오기 전까지(예: 다음 생성까지 며칠간) 최근 세트가 계속 노출된다.
function latestSetDate(list) { return latestCreated(list); }
// 최신 세트 = 출처(src)별 최신 날짜의 합집합. KMLE 세트가 어제, 영상 세트가 오늘이면 둘 다 뜬다
// (영상 세트만 새로 나왔다고 어제 KMLE 세트가 사라지지 않게).
function latestSet(list) {
  const by = {};
  list.forEach((q) => { const s = q.src || "x"; if (q.created && (!by[s] || q.created > by[s])) by[s] = q.created; });
  return list.filter((q) => q.created && q.created === by[q.src || "x"]);
}
function latestLabelOf(list) {
  const dates = [...new Set(latestSet(list).map((q) => q.created))].sort();
  return dates.length > 1 ? `${dates[0]}~${dates[dates.length - 1]}` : (dates[0] || "");
}

// 기간(range) 모드 입력값 — 없으면 전체 범위(min~max)로 폴백.
function rangeBounds(base) {
  const lo = $("rangeFrom") && $("rangeFrom").value ? $("rangeFrom").value : minCreated(base);
  const hi = $("rangeTo") && $("rangeTo").value ? $("rangeTo").value : latestCreated(base);
  return { lo, hi };
}
function inRange(q, lo, hi) {
  if (!q.created) return false;
  if (lo && q.created < lo) return false;
  if (hi && q.created > hi) return false;
  return true;
}

// 학습 구역별 문항 — 덱마다 고른 뒤 합친다(최신 세트는 덱마다 그 덱의 최신 날짜).
//   latest 최신 세트 · unsolved 안 푼 문항 · due 오늘 다시 풀 것 · review 오답노트 · solved 푼 문항 전부 · range 기간 · all 전체
function modeListOf(list, mode, ctx) {
  if (mode === "latest") return latestSet(list);
  if (mode === "due") return list.filter((q) => ctx.due.has(q.id));     // 칩 숫자용 — 덱 자체는 modeList 가 종목과 무관하게 낸다
  if (mode === "range") return list.filter((q) => inRange(q, ctx.lo, ctx.hi));
  if (mode === "review") return list.filter((q) => ctx.wrong.has(q.id));
  if (mode === "solved") return list.filter((q) => ctx.solved.has(q.id));
  if (mode === "unsolved" || mode === "today" || TRACK_MODES.includes(mode)) return list.filter((q) => !ctx.solved.has(q.id));
  return list;
}
function modeCtx(mode) {
  const ctx = { wrong: wrongIds(), solved: solvedIds(), lo: "", hi: "", dueQs: [], due: new Set() };
  if (mode === "range") Object.assign(ctx, rangeBounds(baseList()));
  if (mode === "due") { ctx.dueQs = dueList(); ctx.due = new Set(ctx.dueQs.map((q) => q.id)); }
  return ctx;
}
function modeList(mode, ctx) {
  if (mode === "due") return ctx.dueQs.slice();                          // 종목 선택과 무관 · 오래 밀린 순
  return unionLists(SEL.map((d) => modeListOf(deckList(d), mode, ctx)));
}
// 지금 설정(종목·학습 구역·과목)으로 풀 문항 — 섞기 전 순서
function currentList(ctx) {
  const mode = $("mode").value;
  let list = modeList(mode, ctx || modeCtx(mode));
  const subj = $("subject").value;
  if (subj && subj !== "__ALL__") list = list.filter((q) => subjCanon(q) === subj);
  return list;
}

/* <subject-balance> 과목 돌림(2026-11-23). 이 덩이는 DOM 을 쓰지 않는다 — test_learning_books 가 떼어 node 로 돌린다.
   왜: 번들은 id 내림차순이고 하루 세트의 id 는 과목 영어 이름순으로 붙어서, 섞기를 켜지 않으면 「최신 세트」·「안 푼 문항」이
   늘 Rheumatology → Pulmonology → … → Cardiology 순으로 나왔다. 앞의 몇 문항만 풀고 닫는 날이 쌓여 푼 문항이
   류마티스 14 · 순환기 1 로 쏠렸고, 오답에서 생기는 정리본도 그 과에만 쌓였다.
   규칙(사용자 선택 「덜 푼 과목 먼저」): 만든 날짜가 최신인 묶음부터, 묶음 안에서는 지금까지 푼 문항이 적은 과목부터
   한 문항씩 번갈아 낸다(한 과의 두 문항이 붙지 않는다). 푼 수가 같은 과목끼리는 그날 날짜를 씨앗으로 순서를 정한다 —
   같은 날에는 같은 순서(문항 목록 · 이어 풀기와 맞음), 날이 바뀌면 달라진다. */
function seedHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
// 과목 열쇠 — 영상 카드는 subject 가 한글(「순환기」)이고 글 문항은 영어(「Cardiology」)라, 영상 카드는 KMLE 과목 이름(kmleTopic)으로
// 맞춘다(2026-11-30). 안 맞추면 같은 과의 글 · 영상 문항이 다른 과로 세져 나란히 붙을 수 있었다.
function subjKey(q) { return (q && (q.kmleTopic || q.subject)) || ""; }
// 사진(영상 자료)이 붙은 문항 — 영상 세트 안에서도 사진 없이 글로 바뀐 칸은 글 문항으로 센다
function hasFigure(q) { return !!(q && q.figureImg && q.figureImg.src); }
/* 사진 문항 고르게 흩기(2026-11-30 사용자 요청 「앞의 10문항이 다 글이었다 — 영상 있는 것과 없는 것이 섞여 나오게」).
   목록 안 사진 문항의 비율대로 자리를 고르게 나눈다(사진 k · 전체 N 이면 p 번째 자리까지 사진 ≈ p·k/N 개). 사진끼리 · 글끼리의
   원래 순서는 그대로 — 과목 돌림 · 가중 순서를 깨지 않는다. 하루 세트(글 16 · 영상 16)면 거의 번갈아 나온다. */
function spreadFigures(list) {
  const img = [], txt = [];
  list.forEach((q) => (hasFigure(q) ? img : txt).push(q));
  if (!img.length || !txt.length) return list;
  const N = list.length, out = [];
  let i = 0, j = 0;
  for (let p = 0; p < N; p++) {
    const want = Math.floor((p + 1) * img.length / N + 0.5);
    if ((i < want && i < img.length) || j >= txt.length) out.push(img[i++]);
    else out.push(txt[j++]);
  }
  return out;
}
// {과목: 푼 문항 수} — 같은 문항이 여러 덱에 있어도 한 번만 센다.
function solvedBySubject(questions, solved) {
  const cnt = {}, seen = new Set();
  questions.forEach((q) => {
    if (!q || !q.id || seen.has(q.id) || !solved.has(q.id)) return;
    seen.add(q.id);
    const s = subjKey(q);
    cnt[s] = (cnt[s] || 0) + 1;
  });
  return cnt;
}
function balanceBySubject(list, counts, day) {
  const key = {};
  const rank = (s) => key[s] || (key[s] = [counts[s] || 0, seedHash(day + "|" + s)]);
  const cmp = (a, b) => rank(a)[0] - rank(b)[0] || rank(a)[1] - rank(b)[1] || (a < b ? -1 : a > b ? 1 : 0);
  const groups = new Map();
  list.forEach((q) => { const k = q.created || ""; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(q); });
  const out = [];
  [...groups.keys()].sort().reverse().forEach((k) => {          // 최신 날짜부터 · 날짜 없는 문항은 맨 뒤
    const by = new Map(), g = [];
    groups.get(k).forEach((q) => { const s = subjKey(q); if (!by.has(s)) by.set(s, []); by.get(s).push(q); });
    const subs = [...by.keys()].sort(cmp);
    for (let i = 0, took = true; took; i++) {
      took = false;
      subs.forEach((s) => { const a = by.get(s); if (i < a.length) { g.push(a[i]); took = true; } });
    }
    spreadFigures(g).forEach((q) => out.push(q));                 // 날짜 묶음 안에서 사진 문항을 고르게
  });
  return out;
}
/* </subject-balance> */

/* <weak-track> 두 칸 학습(2026-11-29 사용자 결정). 이 덩이도 DOM 을 쓰지 않는다 — test_weak_track 이 subject-balance 덩이와
   함께 떼어 node 로 돌린다(seedHash · balanceBySubject 를 쓴다).
   왜: 임상의학종합평가 결과(과목 · 묻는 것별 오답률 → docs/weights.js)로 약한 곳에 문항을 더 주되, 가중만 하면 약한 과로
   쏠려 다른 과를 잊는다. 그래서 🎯 약점 칸(가중 무작위 순서)과 ⚖️ 기본 칸(과목 돌림 · 가중 없음)을 4 : 6 으로 섞고,
   푼 기록에 어느 칸에서 나왔는지(track)를 남겨 두 칸 정답률을 나란히 본다 — 기본 칸이 대조군이다.
   약점 칸 점수 = 과목 가중치 × 묻는 것(design.target) 가중치(없으면 1) × (약점 판단 지점에서 만든 문항이면 1.3).
   순서는 가중 무작위(Efraimidis–Spirakis: −ln u / 점수, u = 날짜 · id 씨앗) — 같은 날엔 같은 순서, 점수가 낮아도 언젠가 나온다. */
const TRACK_PATTERN = ["weak", "base", "base", "weak", "base", "weak", "base", "base", "weak", "base"];   // 10문항에 약점 4 · 기본 6
function weakScore(q, W) {
  const tw = (W && W.topics) || {}, gw = (W && W.targets) || {};
  const g = q.design && q.design.target ? gw[q.design.target] : undefined;
  return (tw[q.kmleTopic || q.subject] || 1) * (g || 1) * (q.track === "weak" ? 1.3 : 1);   // 영상 카드는 KMLE 과목 이름(kmleTopic)으로
}
function weakOrder(list, W, day) {
  return list
    .map((q) => [-Math.log((seedHash(day + "|" + q.id) + 1) / 4294967298) / weakScore(q, W), q.id, q])
    .sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0))
    .map((x) => x[2]);
}
// 두 목록을 TRACK_PATTERN 대로 엮는다 — 같은 문항은 한 번만, 한쪽이 바닥나면 다른 쪽으로 채운다. [{q, track}]
// k0: 무늬를 어디서부터 이어 갈지(풀던 덱의 뒷부분만 다시 엮을 때 그 자리)
function mixTracks(weak, base, k0) {
  const out = [], seen = new Set();
  let i = 0, j = 0, k = k0 || 0;
  for (;;) {
    while (i < weak.length && seen.has(weak[i].id)) i++;
    while (j < base.length && seen.has(base[j].id)) j++;
    if (i >= weak.length && j >= base.length) break;
    let t = TRACK_PATTERN[k++ % TRACK_PATTERN.length];
    if (t === "weak" && i >= weak.length) t = "base";
    if (t === "base" && j >= base.length) t = "weak";
    const q = t === "weak" ? weak[i++] : base[j++];
    seen.add(q.id);
    out.push({ q, track: t });
  }
  return out;
}
// 문항마다 처음 푼 채점 기록만(시간순) — weak_track.py first_attempts 와 같다
function firstAttempts(events) {
  const seen = new Set();
  return events.filter((e) => e && e.kind === "answer" && e.qid)
    .sort((a, b) => (a.t || "") < (b.t || "") ? -1 : (a.t || "") > (b.t || "") ? 1 : 0)
    .filter((e) => (seen.has(e.qid) ? false : (seen.add(e.qid), true)));
}
// 칸별 첫 풀이 정답 — 다시 풀기는 학습 효과가 섞여 세지 않는다. weak_track.py track_stats 와 같은 규칙.
function trackStats(events) {
  const out = { weak: { n: 0, ok: 0 }, base: { n: 0, ok: 0 } };
  firstAttempts(events).forEach((e) => { if (out[e.track]) { out[e.track].n++; if (e.ok) out[e.track].ok++; } });
  return out;
}
/* 문항을 풀 때마다 가중치 다시 계산(2026-11-29 사용자 요청) — weak_track.py live_weights 와 같은 규칙(test_weak_track 이 맞춰 본다).
   시험 집계(W.exam: [문항, 오답]) + 이 기기의 첫 풀이(KMLE 만)를 근거마다 나이만큼 덜 세어(반감기 W.halfLife 일) 합치고,
   (오답 + m·평균)/(문항 + m) ÷ 평균 을 clip 으로 자른다. qmeta: 문항 id → [과목, design.target] */
function liveWeights(W, events, qmeta, today) {
  if (!W || !W.exam) return W;
  const hl = W.halfLife || 60, m = W.m || 10, lo = (W.clip || [0.5, 2])[0], hi = (W.clip || [0.5, 2])[1];
  const age = (d) => { const a = Math.round((Date.parse(today) - Date.parse(String(d || "").slice(0, 10))) / 864e5); return a > 0 ? a : 0; };
  const f = Math.pow(0.5, age(W.exam.date || today) / hl);
  const dims = { topics: {}, targets: {} };
  ["topics", "targets"].forEach((sec) => Object.keys(W.exam[sec] || {}).forEach((k) => {
    const c = W.exam[sec][k]; dims[sec][k] = [f * c[0], f * c[1]];
  }));
  firstAttempts(events).forEach((e) => {
    const qm = qmeta[e.qid];
    if (!qm) return;
    const g = Math.pow(0.5, age(e.day || e.t) / hl), bad = e.ok ? 0 : 1;
    [["topics", qm[0]], ["targets", qm[1]]].forEach((p) => {
      if (!p[1]) return;
      const c = dims[p[0]][p[1]] || (dims[p[0]][p[1]] = [0, 0]);
      c[0] += g; c[1] += g * bad;
    });
  });
  const out = Object.assign({}, W);
  ["topics", "targets"].forEach((sec) => {
    let tn = 0, tw = 0;
    Object.values(dims[sec]).forEach((c) => { tn += c[0]; tw += c[1]; });
    const o = {};
    Object.keys(dims[sec]).forEach((k) => {
      const n = dims[sec][k][0], w = dims[sec][k][1], pbar = tw / tn;
      o[k] = tn > 0 && tw > 0 ? Math.round(100 * Math.max(lo, Math.min(hi, ((w + m * pbar) / (n + m)) / pbar))) / 100 : 1;
    });
    out[sec] = o;
  });
  return out;
}
/* </weak-track> */

const TRACK_MODES = ["mix", "weak"];
let deckTrack = {};                     // 지금 덱의 문항 id → 나온 칸(weak|base). 기록(track)과 이어 풀기에 쓴다
let KMLE_META = null;                  // KMLE 덱 문항 id → [과목, design.target] — liveWeights 가 첫 풀이를 과목 · 단계로 나눌 때
// 영상 카드 중 국시형도 KMLE 덱에서 풀리므로 함께 센다(과목 = kmleTopic) — weak_track.py question_meta 와 같은 규칙
function kmleMeta() {
  if (!KMLE_META) {
    KMLE_META = {};
    KMLE.forEach((q) => {
      if (q && q.exam === "kmle") KMLE_META[q.id] = [q.subject || "", (q.design && q.design.target) || ""];
      else if (q && q.exam === "imaging" && q.style === "kmle_style" && q.kmleTopic)
        KMLE_META[q.id] = [q.kmleTopic, (q.design && q.design.target) || ""];
    });
  }
  return KMLE_META;
}
// 지금 가중치 — 시험 집계 + (서버에 모인 첫 풀이 ∪ 이 기기 기록)으로 바로 다시 계산. 같은 문항은 firstAttempts 가 한 번만 센다 —
// 동기화 안 된 기기에서도 서버 기록을 잃지 않고, 방금 푼 문항은 서버를 기다리지 않고 바로 반영된다.
function serverAnswers(W) {
  return (W.medkos || []).map((a) => ({ kind: "answer", qid: a[0], ok: !!a[1], day: a[2], t: a[3] }));
}
function currentWeights() {
  const W = window.MEDKOS_WEIGHTS || null;
  if (!W) return W;
  const local = typeof LEARN === "object" && LEARN.load ? LEARN.load() : [];
  return liveWeights(W, serverAnswers(W).concat(local), kmleMeta(), todayStr());
}
// 두 칸 엮기 — 🎯 약점 칸 순서와 ⚖️ 기본 칸(과목 돌림) 순서. k0 = 무늬를 이어 갈 자리
function trackLists(list, solved, k0) {
  const day = todayStr();
  const weak = spreadFigures(weakOrder(list, currentWeights(), day));     // 약점 칸도 사진 문항을 고르게(2026-11-30)
  if ($("mode").value === "weak") return weak.map((q) => ({ q, track: "weak" }));
  const all = [].concat(KMLE, USMLE, IMAGING, VARIANT);
  return mixTracks(weak, balanceBySubject(list, solvedBySubject(all, solved || solvedIds()), day), k0);
}
// 두 칸 덱 — 안 푼 문항에서
function trackedDeck(solved) { return trackLists(currentList(), solved, 0); }
// 한 문항을 채점할 때마다 — 가중치가 방금 바뀌었으니 아직 안 푼 뒷부분을 다시 엮는다(이미 답한 문항 · 지금 문항은 그대로)
function reorderRest() {
  if (deck.bridge || deck.shortReview || deck.retest) return;
  if (!TRACK_MODES.includes($("mode").value)) return;
  let from = pos + 1;
  answers.forEach((a, i) => { if (a != null && i + 1 > from) from = i + 1; });
  if (from >= deck.length - 1) return;
  const tl = trackLists(deck.slice(from), null, from);
  deck = deck.slice(0, from).concat(tl.map((x) => x.q));
  tl.forEach((x) => { deckTrack[x.q.id] = x.track; });
}
// 이 문항이 어느 칸에서 나왔나 — 두 칸 덱은 엮을 때 정한 칸, 최신 세트 · 안 푼 문항(과목 돌림 · 가중 없음)은 기본 칸,
// 다시 풀기 · 골라 풀기는 칸 없음(첫 풀이 비교에 섞지 않는다)
function trackOf(q) {
  if (deck.bridge || deck.shortReview || deck.retest) return null;
  if (deckTrack[q.id]) return deckTrack[q.id];
  return BALANCED_MODES.includes($("mode").value) ? "base" : null;
}
function trackStatsText() {
  if (typeof LEARN !== "object" || !LEARN.load) return "";
  const st = trackStats(LEARN.load());
  const f = (t) => `${st[t].ok}/${st[t].n}` + (st[t].n ? ` (${Math.round(100 * st[t].ok / st[t].n)}%)` : "");
  const enough = st.weak.n >= 20 && st.base.n >= 20;
  const Wl = currentWeights();
  const top = Wl && Wl.topics ? Object.entries(Wl.topics).filter((x) => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map((x) => `${x[0]} ×${x[1]}`).join(" · ") : "";
  return `첫 풀이 정답 — 🎯 약점 칸 ${f("weak")} · ⚖️ 기본 칸 ${f("base")}`
    + (enough ? "" : " · 두 칸 모두 20문항 이상 쌓이면 비교합니다.")
    + (top ? ` 지금 가장 약한 곳(풀 때마다 갱신): ${top}.` : "");
}

/* <today-session> 오늘의 학습(2026-12-09). 이 덩이도 DOM 을 쓰지 않는다 — test_weak_track 이 떼어 node 로 돌린다.
   왜: 문항은 3,300개가 넘게 쌓였는데 첫 화면의 기본이 「최신 세트」라, 시간이 날 때 잠깐 열면 그날 새 문항 몇 개만 풀고 닫게 된다.
   복습 예정(틀린 다음 날 · 7일 뒤)과 약점 칸은 학습 구역을 직접 바꿔야만 나와서 거의 쓰이지 않았다(오답 178개 중 다시 푼 것 15건 ·
   약점 칸 첫 풀이 0건 — 2026-12-09 집계). 그래서 「지금 쓸 수 있는 시간」만 고르면 한 덱으로 엮는다:
   ① 복습 예정 문항을 오래 밀린 것부터 — 덱의 40 % 까지(밀린 복습이 새 문항을 다 밀어내지 않게)
   ② 나머지는 안 푼 문항을 두 칸(🎯 약점 4 : ⚖️ 기본 6)으로. 한쪽이 모자라면 다른 쪽으로 채운다.
   분량은 한 문항에 해설 읽기까지 80초쯤으로 잡았다(10분 8 · 20분 15 · 30분 22).
   집중 과목(2026-12-11 — 본3·4 실습은 과를 몇 주씩 돌고, 겨울에는 호흡기 계절학기): 기기 설정 medkos_focus 의 기간 가운데 오늘(KST)이
   들어가는 것(시작 · 끝 날 포함)이 「지금 집중」이다. 새 문항 자리의 절반(TODAY_FOCUS_SHARE)을 그 과목의 안 푼 문항으로 채우고
   (칸 track "focus" — 두 칸 비교에는 안 들어가고 가중치 갱신에는 첫 풀이로 들어간다), 나머지는 두 칸 엮기 그대로.
   기간이 겹치면 둘 다 집중이다 — 집중 자리를 과목마다 번갈아 채운다(roundRobin). 집중 과목 문항이 모자라면 두 칸이 채운다.
   오래 전 맞힌 것 다시 확인(켰을 때만, medkos_today_keep): 덱의 10 %(최소 1)를 60일 넘게 전에 첫 풀이로 맞히고 그 뒤 다시 풀지 않은
   문항으로 — 자리는 복습 다음, 칸은 붙이지 않는다(복습과 같이 첫 풀이 비교에 섞이지 않게). */
const TODAY_SIZES = { 10: 8, 20: 15, 30: 22 };
const TODAY_DUE_SHARE = 0.4;
const TODAY_FOCUS_SHARE = 0.5;   // 복습 · 다시 확인 뒤 남은 새 문항 자리 중 집중 과목 몫
const TODAY_KEEP_SHARE = 0.1;    // 오래 전 맞힌 것 다시 확인(켰을 때) — 덱의 몫, 최소 1문항
const TODAY_KEEP_DAYS = 60;      // 첫 풀이가 이 날수보다 오래된 것만
// due: 복습 문항(오래 밀린 순) · fresh: 두 칸으로 엮은 안 푼 문항 [{q, track}] · n: 덱 크기
// opt.focus: 집중 과목의 안 푼 문항(쓸 순서) · opt.keep: 다시 확인할 문항(오래된 순)
// → [{q, track, slot}] — slot due · keep · focus · weak · base. 복습 · 다시 확인은 track "".
function overdueDays(due, day) {
  return Math.max(0, (Date.parse(day) - Date.parse(due)) / 86400000) || 0;
}
// 확신 오답에는 한 달치 우선순위를 더한다. 먼저 밀린 목표도 계속 앞으로 온다.
function reviewPriority(due, state, day) {
  return overdueDays(due,day) + (state && state.confWrong ? 30 : 0);
}
function clusterDeck(raw, due, all) {
  const groups = new Map(raw.split(",").filter(x => x.startsWith("cn.")).slice(0, 30).map(id => [id, []]));
  const seen = new Set();
  for (const q of due.concat(all)) {
    if (groups.has(q.objective) && !seen.has(q.id)) {
      seen.add(q.id);
      groups.get(q.objective).push(q);
    }
  }
  const result = [];
  for (let i=0; i<15 && result.length<15; i++) {
    const round = [...groups.values()].map(g => g[i]).filter(Boolean);
    if (!round.length) break;
    result.push(...round);
  }
  return result.slice(0,15);
}
function todayPlan(due, fresh, n, opt) {
  const o = opt || {};
  const dueIds = new Set(due.map((q) => q.id));
  const rest = fresh.filter((x) => !dueIds.has(x.q.id));
  const keep = (o.keep || []).filter((q) => !dueIds.has(q.id));
  const focus = (o.focus || []).filter((q) => !dueIds.has(q.id));
  const restIds = new Set();
  rest.forEach((x) => restIds.add(x.q.id)); keep.forEach((q) => restIds.add(q.id)); focus.forEach((q) => restIds.add(q.id));
  const auto = o.backlogMode === "auto";
  const share = o.backlogMode === "catchup" || (auto && o.overdue30Count >= 50) ? 10/15
    : auto && o.overdue30Count >= 15 ? 8/15 : TODAY_DUE_SHARE;
  const wantDue = Math.min(due.length, Math.max(Math.ceil(n * share), n - restIds.size));
  const out = due.slice(0, wantDue).map((q) => ({ q, track: "", slot: "due" }));
  const used = new Set(out.map((x) => x.q.id));
  const take = (x) => { used.add(x.q.id); out.push(x); };
  if (keep.length) {
    const wantKeep = Math.min(n - out.length, Math.max(1, Math.round(n * TODAY_KEEP_SHARE)));
    for (let i = 0, k = 0; i < keep.length && k < wantKeep; i++) {
      if (!used.has(keep[i].id)) { take({ q: keep[i], track: "", slot: "keep" }); k++; }
    }
  }
  const N = n - out.length;
  const fpool = focus.filter((q) => !used.has(q.id));
  const wantFocus = Math.min(fpool.length, Math.round(N * TODAY_FOCUS_SHARE));
  const F = fpool.slice(0, wantFocus), X = fpool.slice(wantFocus);
  const fIds = new Set(F.map((q) => q.id));
  const R = rest.filter((x) => !fIds.has(x.q.id));
  let fi = 0, ri = 0, xi = 0, got = 0;
  const nextR = () => { while (ri < R.length && used.has(R[ri].q.id)) ri++; return ri < R.length ? R[ri++] : null; };
  const nextX = () => { while (xi < X.length && used.has(X[xi].id)) xi++; return xi < X.length ? X[xi++] : null; };
  for (let p = 0; p < N; p++) {                 // 집중 몫을 새 문항 자리에 고르게 흩는다(앞에 몰리지 않게)
    const wantF = Math.floor((p + 1) * wantFocus / N + 0.5);
    let x = null;
    if (fi < F.length && got < wantF) x = { q: F[fi++], track: "focus", slot: "focus" };
    if (!x) { const r = nextR(); if (r) x = Object.assign({}, r, { slot: r.track === "weak" ? "weak" : "base" }); }
    if (!x && fi < F.length) x = { q: F[fi++], track: "focus", slot: "focus" };
    if (!x) { const q = nextX(); if (q) x = { q, track: "focus", slot: "focus" }; }   // 두 칸이 바닥나면 집중 과목을 더
    if (!x) break;
    if (x.slot === "focus") got++;
    take(x);
  }
  return out;
}
// {due, keep, focus, weak, base} — 카드 · 안내 글에 쓰는 구성
function todayCounts(plan) {
  const c = { due: 0, keep: 0, focus: 0, weak: 0, base: 0 };
  plan.forEach((x) => {
    const s = x.slot || (x.track === "weak" ? "weak" : x.track === "base" ? "base" : x.track === "focus" ? "focus" : "due");
    c[s] = (c[s] || 0) + 1;
  });
  return c;
}
// 집중 기간 — 기기 설정(JSON)을 고른 꼴로. 날짜가 틀리거나 시작 > 끝인 것은 버린다. 시작일 → 끝일 순.
const FOCUS_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
function focusPeriods(raw) {
  const arr = Array.isArray(raw) ? raw : raw && Array.isArray(raw.periods) ? raw.periods : [];
  return arr.filter((p) => p && typeof p.subject === "string" && p.subject && FOCUS_DAY_RE.test(String(p.from || ""))
      && FOCUS_DAY_RE.test(String(p.to || "")) && p.from <= p.to)
    .map((p) => ({ id: String(p.id || p.subject + "|" + p.from), subject: p.subject, from: p.from, to: p.to,
      label: String(p.label || "").slice(0, 40),
      ...(p.mode === "clerkship" ? {mode:"clerkship",department:p.subject,
        rotationLabel:String(p.rotationLabel || p.label || "").slice(0,40),oralPrepEnabled:p.oralPrepEnabled !== false} : {}) }))
    .sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : a.to < b.to ? -1 : a.to > b.to ? 1 : 0));
}
// 오늘이 든 기간(시작 · 끝 날 포함) · 앞으로 올 기간
function focusNow(periods, today) { return periods.filter((p) => p.from <= today && today <= p.to); }
function focusLater(periods, today) { return periods.filter((p) => p.from > today); }
// 지금 집중하는 과목(열쇠) — 겹치면 둘 다, 시작이 이른 기간의 과목부터
function focusSubjects(periods, today) {
  const out = [];
  focusNow(periods, today).forEach((p) => { if (out.indexOf(p.subject) < 0) out.push(p.subject); });
  return out;
}
// 여러 목록을 한 문항씩 번갈아(같은 문항은 한 번)
function roundRobin(lists) {
  const out = [], seen = new Set();
  for (let i = 0, took = true; took; i++) {
    took = false;
    lists.forEach((l) => { if (i < l.length) { took = true; if (!seen.has(l[i].id)) { seen.add(l[i].id); out.push(l[i]); } } });
  }
  return out;
}
// 오래 전 맞힌 것 — 채점 기록이 그 하나뿐이고(다시 푼 적 없음) 맞혔고, 그날이 오늘보다 days 일 넘게 전인 문항 id. 오래된 순.
// 변형(id 에 「#」)은 복습 흐름의 것이라 뺀다.
function keepPicks(events, today, days) {
  const by = {};
  events.forEach((e) => {
    if (!e || e.kind !== "answer" || !e.qid || String(e.qid).indexOf("#") >= 0) return;
    (by[e.qid] || (by[e.qid] = [])).push(e);
  });
  const cut = new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10);
  return Object.keys(by)
    .map((id) => { const a = by[id]; return a.length === 1 && a[0].ok ? [a[0].day || String(a[0].t || "").slice(0, 10), id] : null; })
    .filter((x) => x && x[0] && x[0] < cut)
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0))
    .map((x) => x[1]);
}
// 한 과목의 첫 풀이 정답 — subjOf: 문항 id → 과목 열쇠(모르는 문항은 "")
function subjectFirst(events, subjOf, subj) {
  const seen = new Set(), r = { n: 0, ok: 0 };
  events.filter((e) => e && e.kind === "answer" && e.qid)
    .sort((a, b) => ((a.t || "") < (b.t || "") ? -1 : (a.t || "") > (b.t || "") ? 1 : 0))
    .forEach((e) => {
      if (seen.has(e.qid)) return;
      seen.add(e.qid);
      if (subjOf(e.qid) === subj) { r.n++; if (e.ok) r.ok++; }
    });
  return r;
}
// 채점한 날(KST) 목록에서 오늘 · 이번 주(최근 7일) 문항 수와 이어진 날 수. 오늘 아직 안 풀었으면 어제까지 이어진 것을 센다.
function studyStreak(days, today) {
  const per = {};
  days.forEach((d) => { if (d) per[d] = (per[d] || 0) + 1; });
  const back = (n) => new Date(Date.parse(today) - n * 864e5).toISOString().slice(0, 10);
  let week = 0;
  for (let i = 0; i < 7; i++) week += per[back(i)] || 0;
  let streak = 0;
  for (let i = per[today] ? 0 : 1; per[back(i)]; i++) streak++;
  return { today: per[today] || 0, week, streak };
}
/* </today-session> */

const TODAY_KEY = "medkos_today_min";
function todayMinutes() {
  let v = 20;
  try { v = +localStorage.getItem(TODAY_KEY) || 20; } catch (e) { v = 20; }
  return TODAY_SIZES[v] ? v : 20;
}
/* 집중 과목 일정 · 다시 확인 스위치 — 이 기기의 설정(동기화하지 않는다).
   medkos_focus = {"v":1,"periods":[{"id","subject"(subjCanon 열쇠),"from","to"(YYYY-MM-DD, 둘 다 포함),"label"}]}
   medkos_today_keep = "1"(켬) · 없거나 다른 값이면 끔 */
const FOCUS_KEY = "medkos_focus";
const KEEP_KEY = "medkos_today_keep";
function loadFocus() {
  try { return focusPeriods(JSON.parse(localStorage.getItem(FOCUS_KEY) || "null")); } catch (e) { return []; }
}
function saveFocus(periods) {
  try { localStorage.setItem(FOCUS_KEY, JSON.stringify({ v: 1, periods: focusPeriods(periods) })); } catch (e) { /* 저장 불가 — 이번 화면만 */ }
  if (window.MEDKOS_BRIEFING) MEDKOS_BRIEFING.refresh();
}
function keepOn() { try { return localStorage.getItem(KEEP_KEY) === "1"; } catch (e) { return false; } }
// 다시 확인할 문항 — 고른 종목에 있는 것만, 오래된 순
function keepList() {
  if (typeof LEARN !== "object" || !LEARN.load) return [];
  const byId = {};
  baseList().forEach((q) => { byId[q.id] = q; });
  return keepPicks(LEARN.load(), todayStr(), TODAY_KEEP_DAYS).map((id) => byId[id]).filter(Boolean);
}
// 문항 id → 과목 열쇠(모든 덱) — 집중 과목 첫 풀이 정답을 셀 때
let QSUBJ = null;
function qSubj(id) {
  if (!QSUBJ) {
    QSUBJ = {};
    [].concat(KMLE, USMLE, IMAGING).forEach((q) => { if (q && q.id && !QSUBJ[q.id]) QSUBJ[q.id] = subjCanon(q); });
  }
  return QSUBJ[id] || "";
}
// 집중 자리의 순서 — 과목마다 약점 칸과 같은 가중 순서(약점 판단 지점 문항이 앞쪽에 많다) → 사진 문항 고르게, 과목이 둘 이상이면 번갈아
function focusOrder(list, subs, W, day) {
  return roundRobin(subs.map((s) => spreadFigures(weakOrder(list.filter((q) => subjCanon(q) === s), W, day))));
}
// 오늘의 학습 덱 — list: 안 푼 문항(고른 종목 · 과목). 새 문항 쪽은 「두 칸 섞어 풀기」와 같은 순서다.
const BACKLOG_KEY = "medkos_backlog_mode";
let backlogMode = "auto";
try {
  const saved = localStorage.getItem(BACKLOG_KEY);
  if (["balanced","catchup"].includes(saved)) backlogMode = saved;
} catch (e) { /* 기기 설정을 읽지 못하면 자동 */ }
function overdue30Count(day) {
  return Object.values(LEARN.schedule()).filter(r => r.due && overdueDays(r.due,day) >= 30).length;
}
function todayDeck(list, solved) {
  const day = todayStr(), s = solved || solvedIds();
  const all = [].concat(KMLE, USMLE, IMAGING, VARIANT);
  const W = currentWeights();
  const weak = spreadFigures(weakOrder(list, W, day));
  const fresh = mixTracks(weak, balanceBySubject(list, solvedBySubject(all, s), day), 0);
  const subs = focusSubjects(loadFocus(), day);
  return todayPlan(dueList(), fresh, TODAY_SIZES[todayMinutes()], {
    backlogMode, overdue30Count:overdue30Count(day),
    focus: subs.length ? focusOrder(list, subs, W, day) : [],
    keep: keepOn() ? keepList() : [],
  });
}
// 첫 화면 카드 — 학습 구역 · 과목을 무엇으로 두었든 고른 종목의 안 푼 문항 전체에서 짠다
function todayCardDeck(solved) {
  const s = solved || solvedIds();
  return todayDeck(unionLists(SEL.map((d) => deckList(d).filter((q) => !s.has(q.id)))), s);
}
function renderStudyDays(days, day) {
  const chart = $("studyDays");
  if (!chart) return;
  const totals = new Map();
  for (const d of days) totals.set(d, (totals.get(d) || 0) + 1);
  const week = Array.from({length: 7}, (_, i) => addDayStr(day, i - 6));
  const peak = Math.max(1, ...week.map(d => totals.get(d) || 0));
  chart.replaceChildren();
  for (const d of week) {
    const n = totals.get(d) || 0;
    const item = document.createElement("li");
    item.title = dayKo(d) + " · " + n + "문항";
    item.setAttribute("aria-label", item.title);
    const bar = document.createElement("span");
    bar.style.setProperty("--share", (100 * n / peak) + "%");
    const weekday = "일월화수목금토"[new Date(d).getUTCDay()];
    item.append(String(n), bar, d === day ? "오늘" : weekday);
    chart.appendChild(item);
  }
}
function renderToday() {
  const box = $("todayBox");
  if (!box) return;
  const min = todayMinutes();
  box.querySelectorAll("button[data-min]").forEach((b) => b.setAttribute("aria-pressed", +b.getAttribute("data-min") === min ? "true" : "false"));
  box.querySelectorAll("[data-backlog]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.backlog===backlogMode)));
  let plan = [], dueAll = 0;
  try { plan = todayCardDeck(); dueAll = dueList().length; } catch (e) { plan = []; }
  const c = todayCounts(plan);
  const parts = [];
  if (c.due) parts.push(`복습 ${c.due}` + (dueAll > c.due ? `(예정 ${dueAll}개 중 30일 이상 ${overdue30Count(todayStr())}개 · 확신 오답 우선)` : ""));
  if (c.keep) parts.push(`다시 확인 ${c.keep}`);
  if (c.focus + c.weak + c.base) {
    const subs = focusSubjects(loadFocus(), todayStr()).map(subjKo).join(" · ");
    parts.push(`새 문항 ${c.focus + c.weak + c.base}(` + (c.focus ? `집중 ${subs} ${c.focus} · ` : "") + `🎯 약점 ${c.weak} · ⚖️ 기본 ${c.base})`);
  }
  renderTodayFocus();
  const kp = $("todayKeep");
  if (kp) kp.checked = keepOn();
  const day = todayStr();
  const date = $("studyDate");
  if (date) {
    date.dateTime = day;
    date.textContent = dayKo(day) + " " + "일월화수목금토"[new Date(day).getUTCDay()] + "요일";
  }
  const setting = $("studySetting");
  if (setting) {
    const active = focusSubjects(loadFocus(), day).map(subjKo);
    const ratio = box.querySelector('[data-backlog][aria-pressed="true"]');
    setting.textContent = [ratio?.textContent, ...active, keepOn() && "다시 확인"].filter(Boolean).join(" · ");
  }
  const counts = [c.due && "복습 " + c.due + "문항", c.keep && "다시 확인 " + c.keep + "문항",
    (c.focus + c.weak + c.base) && "새 문항 " + (c.focus + c.weak + c.base) + "개"];
  $("todayPlan").textContent = plan.length
    ? [examName(), ...counts, counts.filter(Boolean).length > 1 && "총 " + plan.length + "문항"].filter(Boolean).join("  ·  ")
    : "풀 문항이 없습니다. 아래에서 다른 종목을 골라 보세요.";
  if ($("studyBreakdown")) $("studyBreakdown").textContent = plan.length
    ? `${parts.join(" + ")} = ${plan.length}문항 · 새 문항은 ${examName()}의 안 푼 것에서 고릅니다.`
    : "오늘 풀 문항이 없습니다 — 고른 종목을 다 풀었고 복습 예정도 없습니다.";
  const sb = $("todayStartBtn");
  sb.textContent = plan.length ? `${min}분 학습 시작` : "오늘의 학습";
  sb.disabled = !plan.length;
  if ($("briefStart")) $("briefStart").disabled = sb.disabled;
  const st = $("todayStreak");
  if (st && typeof LEARN === "object" && LEARN.load) {
    const days = LEARN.load().filter((e) => e && e.kind === "answer").map((e) => e.day || String(e.t || "").slice(0, 10));
    const k = studyStreak(days, todayStr());
    st.textContent = k.week + "문항";
    const today = document.createElement("span");
    today.textContent = "오늘 " + k.today + "문항" + (k.streak > 1 ? " · " + k.streak + "일 연속" : "");
    st.appendChild(today);
    renderStudyDays(days, day);
  }
  if (window.MEDKOS_WEEKLY) MEDKOS_WEEKLY.homeLine($("todayBox"));   // 이번 주 한 줄 + 주간 리포트 열기(weekly.js)
  renderExtTracks();
}
// 「12월 21일」
function dayKo(d) { const p = String(d || "").split("-"); return p.length === 3 ? `${+p[1]}월 ${+p[2]}일` : String(d || ""); }
function addDayStr(d, n) { return new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10); }
function focusName(p) { return p.label || subjKo(p.subject); }
// 카드의 집중 과목 줄 — 지금 집중(이름표 · 끝나는 날 · 안 푼 수 · 첫 풀이 정답) 또는 한 줄 권유 + 「일정」
function renderTodayFocus() {
  if (window.MEDKOS_CLERKSHIP) MEDKOS_CLERKSHIP.render();
  const host = $("todayFocus");
  if (!host) return;
  const day = todayStr(), periods = loadFocus(), now = focusNow(periods, day), later = focusLater(periods, day);
  let h = "";
  if (now.length) {
    const solved = solvedIds(), base = baseList(), ev = typeof LEARN === "object" && LEARN.load ? LEARN.load() : [];
    h = now.map((p) => {
      const u = base.filter((q) => !solved.has(q.id) && subjCanon(q) === p.subject).length;
      const f = subjectFirst(ev, qSubj, p.subject);
      const ko = subjKo(p.subject);
      return `<div class="tf-row"><span class="tf-k">지금 집중</span> <b>${escapeHtml(focusName(p))}</b>`
        + (p.label ? ` <span class="muted">(${escapeHtml(ko)})</span>` : "")
        + ` · ${escapeHtml(dayKo(p.to))}까지 · 안 푼 ${u} · 첫 풀이 정답 ${f.ok}/${f.n}`
        + (u ? ` <a href="#" class="tf-go" data-focus-go="${escapeHtml(p.subject)}">안 푼 ${escapeHtml(ko)} 문항만 풀기</a>` : "")
        + `</div>`;
    }).join("");
  } else {
    h = `<div class="tf-row muted">실습 · 계절학기 과목을 정하면 오늘의 학습이 그 과목을 더 냅니다.`
      + (later.length ? ` 다음 일정: ${escapeHtml(focusName(later[0]))} ${escapeHtml(dayKo(later[0].from))}부터.` : "") + `</div>`;
  }
  host.innerHTML = `<div class="tf-main">${h}</div><button type="button" class="small tf-edit" id="focusEditBtn" aria-expanded="${FOCUS_EDIT_OPEN}">일정</button>`;
  $("focusEditBtn").onclick = () => { FOCUS_EDIT_OPEN = !FOCUS_EDIT_OPEN; renderFocusEdit(); renderTodayFocus(); };
  host.querySelectorAll("a[data-focus-go]").forEach((a) => {
    a.onclick = (e) => { e.preventDefault(); startFocusUnsolved(a.getAttribute("data-focus-go")); };
  });
}
// 집중 과목의 안 푼 문항만 — 지금 있는 「안 푼 문항」 + 과목 고르기 그대로
function startFocusUnsolved(subj) {
  $("mode").value = "unsolved";
  onModeChange();
  if ([...$("subject").options].some((o) => o.value === subj)) $("subject").value = subj;
  startQuiz();
}
let FOCUS_EDIT_OPEN = false;
// 실습 메모가 달린 기간을 지울 때는 먼저 묻는다(2026-12-18) — 메모는 기간에 붙어 있어, 기간을 지우면 다시 볼 길이 없다.
// 계속하면 메모도 같이 지운다(안 보이는 글이 기기에 남지 않게).
function dropFocusOk(gone) {
  const noted = window.MEDKOS_CLERKSHIP ? MEDKOS_CLERKSHIP.notedPeriods(gone) : [];
  if (!noted.length) return true;
  if (!confirm(`실습 메모가 있는 기간 ${noted.length}개(${noted.map(focusName).join(" · ")})를 지웁니다.\n`
      + "메모도 함께 지워지고 되돌릴 수 없습니다. 남기려면 먼저 「실습 리포트 내보내기 (.md)」로 받아 두세요.\n\n지울까요?")) return false;
  MEDKOS_CLERKSHIP.dropNotes(noted.map((p) => p.id));
  return true;
}
// 일정 편집 칸 — 과목 · 시작 · 끝 · 이름표 → 추가, 지금 · 앞으로 올 기간 목록(삭제), 지난 기간 지우기
function renderFocusEdit() {
  const box = $("focusEdit");
  if (!box) return;
  box.classList.toggle("hidden", !FOCUS_EDIT_OPEN);
  if (!FOCUS_EDIT_OPEN) { box.innerHTML = ""; return; }
  const day = todayStr(), periods = loadFocus();
  const cnt = {};
  unionLists([KMLE, USMLE, IMAGING]).forEach((q) => { const k = subjCanon(q); cnt[k] = (cnt[k] || 0) + 1; });
  const subs = Object.keys(cnt).filter((k) => k !== "Other").sort((a, b) => subjKo(a).localeCompare(subjKo(b), "ko"));
  const cur = periods.filter((p) => p.to >= day), past = periods.length - cur.length;
  box.innerHTML = `<div class="fe-form">`
    + `<label>과목 <select id="feSubj">${subs.map((k) => `<option value="${escapeHtml(k)}">${escapeHtml(subjKo(k))}</option>`).join("")}</select></label>`
    + `<label>시작 <input type="date" id="feFrom" value="${day}"></label>`
    + `<label>끝 <input type="date" id="feTo" value="${addDayStr(day, 13)}"></label>`
    + `<label class="fe-label">이름표 <input id="feLabel" maxlength="40" placeholder="예: 호흡기 계절학기"></label>`
    + `<label><input type="checkbox" id="feClerk"> 실습 집중</label><label><input type="checkbox" id="feOral" checked> 구술 연습</label>`
    + `<button type="button" class="small primary" id="feAdd">추가</button></div>`
    + `<p class="fe-msg muted small" id="feMsg">기간 안에서는 새 문항의 절반을 그 과목에서 냅니다(복습 · 두 칸은 그대로). 기간이 겹치면 두 과목을 번갈아 냅니다.</p>`
    + (cur.length ? `<ul class="fe-list">` + cur.map((p) => `<li><span>${p.from <= day ? "<b>지금</b> · " : ""}${escapeHtml(focusName(p))}`
        + (p.label ? ` (${escapeHtml(subjKo(p.subject))})` : "") + ` · ${escapeHtml(dayKo(p.from))} ~ ${escapeHtml(dayKo(p.to))}</span>`
        + ` <button type="button" class="small" data-fe-del="${escapeHtml(p.id)}">삭제</button></li>`).join("") + `</ul>`
      : `<p class="muted small">정한 일정이 없습니다.</p>`)
    + `<div class="fe-foot">` + (past ? `<button type="button" class="small" id="fePast">지난 기간 ${past}개 지우기</button>` : "")
    + `<button type="button" class="small" id="feClose">닫기</button></div>`;
  const sub = $("feSubj");
  if (subs.indexOf("Pulmonology") >= 0) sub.value = "Pulmonology";
  const changed = () => { renderFocusEdit(); onModeChange(); };
  $("feAdd").onclick = () => {
    const from = $("feFrom").value, to = $("feTo").value;
    if (!FOCUS_DAY_RE.test(from) || !FOCUS_DAY_RE.test(to) || from > to) { $("feMsg").textContent = "시작 · 끝 날을 확인하세요(시작이 끝보다 늦을 수 없습니다)."; return; }
    if (to < day) { $("feMsg").textContent = "이미 지난 기간입니다."; return; }
    const label = $("feLabel").value.trim();
    const extra = $("feClerk").checked ? {mode:"clerkship",department:sub.value,rotationLabel:label,oralPrepEnabled:$("feOral").checked} : {};
    saveFocus(periods.concat([{ id:"f"+Date.now().toString(36), subject:sub.value, from,to,label,...extra }]));
    changed();
  };
  box.querySelectorAll("button[data-fe-del]").forEach((b) => {
    b.onclick = () => {
      const id = b.getAttribute("data-fe-del");
      if (!dropFocusOk(periods.filter((p) => p.id === id))) return;
      saveFocus(periods.filter((p) => p.id !== id)); changed();
    };
  });
  if ($("fePast")) $("fePast").onclick = () => { if (!dropFocusOk(periods.filter((p) => p.to < day))) return; saveFocus(cur); changed(); };
  $("feClose").onclick = () => { FOCUS_EDIT_OPEN = false; renderFocusEdit(); renderTodayFocus(); };
}
function renderExtTracks() {
  const host = $("extTracks");
  if (!host) return;
  let ab = {}, gx = {}, sb = {};
  try { ab = JSON.parse(localStorage.getItem("medkos_ailab_basics") || "{}") || {}; } catch (e) { ab = {}; }
  try { gx = JSON.parse(localStorage.getItem("medkos_genomics") || "{}") || {}; } catch (e) { gx = {}; }
  try { sb = JSON.parse(localStorage.getItem("medkos_structbio") || "{}") || {}; } catch (e) { sb = {}; }

  const abCards = ab.cards && typeof ab.cards === "object" ? ab.cards : {};
  const abKeys = Object.keys(abCards);
  const abMeta = ab.meta && typeof ab.meta === "object" ? ab.meta : null;
  let abDone = 0, abTotal = 0, abStars = 0, abWrong = 0, abWrongAt = "", abNextId = "", abNextTitle = "";
  if (abMeta && abMeta.total) {
    abDone = abMeta.done || 0; abTotal = abMeta.total; abStars = abMeta.stars || 0;
    abWrong = abMeta.wrong || 0; abWrongAt = abMeta.wrongAt || "";
    abNextId = abMeta.nextId || ""; abNextTitle = abMeta.nextTitle || "";
  } else if (abKeys.length) {
    abKeys.forEach((id) => {
      const r = abCards[id] || {}, nq = r.n || 3;
      if (r.quiz != null && r.quiz >= Math.ceil(nq * 2 / 3)) abDone++;
      abStars += (r.read ? 1 : 0) + (r.mission ? 1 : 0) + (nq && r.quiz >= nq ? 1 : 0);
      if (r.wrong && r.wrong.length) { abWrong += r.wrong.length; if (!abWrongAt) abWrongAt = id; }
    });
    abNextId = ab.last || "";
  }
  const abPct = abTotal ? Math.round(abDone / abTotal * 100) : 0;
  const abHref = abWrong && abWrongAt ? `ailab-basics.html#wrong=${encodeURIComponent(abWrongAt)}`
    : abNextId ? `ailab-basics.html#${encodeURIComponent(abNextId)}` : "ailab-basics.html";
  const abSub = abTotal
    ? (abNextTitle ? `이어서: ${abNextTitle.split(" — ")[0]} →` : `끝낸 카드 ${abDone} / ${abTotal}`)
    : abKeys.length ? `다룬 카드 ${abKeys.length}장 · 이어서 하기 →`
    : "7단계 · 손으로 움직이는 개념 실험과 퀴즈 →";

  const gxCh = gx.ch && typeof gx.ch === "object" ? gx.ch : {};
  const gxMeta = gx.meta && typeof gx.meta === "object" ? gx.meta : null;
  let gxRead = 0, gxTotal = 0, gxFull = 0, gxMine = 0, gxMineId = "", gxNextId = "", gxNextTitle = "";
  if (gxMeta && gxMeta.total) {
    gxRead = gxMeta.read || 0; gxTotal = gxMeta.total; gxFull = gxMeta.full || 0;
    gxMine = gxMeta.mineCount || 0; gxMineId = gxMeta.mineId || "";
    gxNextId = gxMeta.nextId || ""; gxNextTitle = gxMeta.nextTitle || "";
  } else {
    gxRead = Object.keys(gxCh).filter((k) => gxCh[k] && gxCh[k].read).length;
  }
  // 구조화학 — 홈에서는 90 KB 번들을 받지 않는다. structbio-app.js 가 적어 둔 요약만 읽는다(한 번도 안 열었으면 고정 글).
  const sbMeta = sb.meta && typeof sb.meta === "object" ? sb.meta : null;
  const sbRead = sbMeta ? (sbMeta.read || 0) : Object.keys(sb.read || {}).length;
  const sbTotal = sbMeta ? (sbMeta.total || 0) : 0;
  const sbPct = sbTotal ? Math.round(sbRead / sbTotal * 100) : 0;
  const sbNextId = sbMeta ? (sbMeta.nextId || "") : "";
  const sbHref = sbNextId ? `structbio.html#${encodeURIComponent(sbNextId)}` : "structbio.html";
  const sbSub = sbTotal
    ? (sbMeta.nextTitle ? `이어 읽기: ${sbMeta.nextTitle} →` : `읽은 글 ${sbRead} / ${sbTotal}`)
    : "AlphaFold 를 기하로 읽고 · 구조를 돌려 보고 · 내가 돌린 예측을 쌓는다 →";

  const gxPct = gxTotal ? Math.round(gxRead / gxTotal * 100) : 0;
  const gxHref = gxMine && gxMineId ? `genomics.html#${encodeURIComponent(gxMineId)}`
    : gxNextId ? `genomics.html#${encodeURIComponent(gxNextId)}` : "genomics.html";
  const gxSub = gxTotal
    ? (gxNextTitle ? `이어 읽기: ${gxNextTitle} →` : `읽은 장 ${gxRead} / ${gxTotal}`)
    : gxRead ? `읽은 장 ${gxRead}개 · 이어 읽기 →`
    : "교과서 18장 지도 · 열린 문제 스레드 · 3D 모형 →";

  let aProg = {}, aMeta = {};
  try { aProg = JSON.parse(localStorage.getItem("medkos_atlas3d_progress") || "{}") || {}; } catch (e) { aProg = {}; }
  try { aMeta = JSON.parse(localStorage.getItem("medkos_atlas3d_meta") || "{}") || {}; } catch (e) { aMeta = {}; }
  let aDone = Number(aMeta.done || 0), aStar = Number(aMeta.star || 0);
  const aTotal = Number(aMeta.total || 0);
  if (!aTotal && !aDone) {
    Object.keys(aProg).forEach((k) => {
      const pr = aProg[k];
      if (pr && pr.done) aDone++;
      if (pr && pr.star) aStar++;
    });
  }
  const aQuizOk = Number(aMeta.quizOk || 0), aQuizTotal = Number(aMeta.quizTotal || 0);
  const aLastId = aMeta.lastId || "", aLastTitle = aMeta.lastTitle || "";
  const aPct = aTotal ? Math.round(aDone / aTotal * 100) : 0;
  const aHref = aLastId ? `atlas3d.html#lesion=${encodeURIComponent(aLastId)}` : "atlas3d.html";
  const aSub = aLastTitle
    ? `이어서: ${aLastTitle} →`
    : aTotal ? `병변 학습 ${aDone} / ${aTotal}`
    : aDone ? `복습 완료 ${aDone}개 · 이어서 하기 →`
    : "전신 3D 모형 · 임상 병변 · 해부 위치 퀴즈 →";

  let rs = {};
  try { rs = JSON.parse(localStorage.getItem("medkos_research") || "{}") || {}; } catch (e) { rs = {}; }
  const rsMeta = rs.meta && typeof rs.meta === "object" ? rs.meta : {};
  const rsChecks = rs.checks && typeof rs.checks === "object" ? rs.checks : {};
  const rsPapers = rs.papers && typeof rs.papers === "object" ? rs.papers : {};
  const rsDone = Number(rsMeta.done != null ? rsMeta.done : Object.keys(rsChecks).filter((k) => rsChecks[k]).length);
  const rsTotal = Number(rsMeta.total || 0);
  const rsMissionDone = Number(rsMeta.missionDone || 0), rsMissionTotal = Number(rsMeta.missionTotal || 0);
  let rsPaperN = Number(rsMeta.paperCount || 0);
  if (!rsPaperN) {
    Object.keys(rsPapers).forEach((tid) => {
      if (rsPapers[tid] && typeof rsPapers[tid] === "object") rsPaperN += Object.keys(rsPapers[tid]).length;
    });
  }
  const rsMainId = rsMeta.mainId || "paper-prep-01";
  const rsActive = rsMeta.active || rs.active || rsMainId;
  const rsPct = rsTotal ? Math.round(rsDone / rsTotal * 100) : 0;
  const rsHref = rsActive ? `research.html#${encodeURIComponent(rsActive)}` : "research.html";
  const rsSub = rsMissionTotal
    ? `이번 주 15분 미션 ${rsMissionDone}/${rsMissionTotal} · Main(ECG) →`
    : "Main(ECG) · Sub 3트랙 · 나↔Claude 연구 스레드 →";

  host.innerHTML =
    `<div class="ext-card">` +
      `<a class="ext-card-main" href="${abHref}">` +
        `<div class="ext-card-top"><span>🧪 AI 기초 실험실</span><span class="ext-b${abDone && abDone === abTotal ? " ok" : ""}">${abTotal ? `${abDone}/${abTotal}` : "0주차"}</span></div>` +
        `<div class="ext-card-sub">${escapeHtml(abSub)}</div>` +
        (abTotal ? `<div class="ext-bar"><i style="width:${abPct}%"></i></div>` : "") +
      `</a>` +
      `<div class="ext-badges">${abStars ? `<span class="ext-b">★ ${abStars}</span>` : ""}${abWrong ? `<a class="ext-b warn" href="ailab-basics.html#wrong=${encodeURIComponent(abWrongAt)}">오답 ${abWrong}</a>` : ""}<a class="ext-b link" href="ailab-basics.html#research">연구 워크벤치</a><a class="ext-b link" href="ailab-basics.html#checks">체크</a></div>` +
    `</div>` +
    `<div class="ext-card">` +
      `<a class="ext-card-main" href="${gxHref}">` +
        `<div class="ext-card-top"><span>🔬 유전체학 창</span><span class="ext-b${gxTotal && gxRead === gxTotal ? " ok" : ""}">${gxTotal ? `${gxRead}/${gxTotal}장` : "18장"}</span></div>` +
        `<div class="ext-card-sub">${escapeHtml(gxSub)}</div>` +
        (gxTotal ? `<div class="ext-bar"><i style="width:${gxPct}%"></i></div>` : "") +
      `</a>` +
      `<div class="ext-badges">${gxFull ? `<span class="ext-b">깊이 읽기 ${gxFull}</span>` : ""}${gxMine ? `<a class="ext-b on" href="genomics.html#${encodeURIComponent(gxMineId)}">내 차례 ${gxMine}</a>` : ""}<a class="ext-b link" href="genomics.html#glossary">용어 사전</a><a class="ext-b link" href="genomics.html#figs">3D·도해</a></div>` +
    `</div>` +
    `<div class="ext-card">` +
      `<a class="ext-card-main" href="${sbHref}">` +
        `<div class="ext-card-top"><span>🧬 구조화학 랩</span><span class="ext-b${sbTotal && sbRead === sbTotal ? " ok" : ""}">${sbTotal ? `${sbRead}/${sbTotal}` : "6단계"}</span></div>` +
        `<div class="ext-card-sub">${escapeHtml(sbSub)}</div>` +
        (sbTotal ? `<div class="ext-bar"><i style="width:${sbPct}%"></i></div>` : "") +
      `</a>` +
      `<div class="ext-badges">${sbMeta && sbMeta.runs ? `<span class="ext-b">내 실행 ${sbMeta.runs}</span>` : ""}${sbMeta && sbMeta.notes ? `<span class="ext-b">메모 ${sbMeta.notes}</span>` : ""}<a class="ext-b link" href="structbio.html#bench">실전 워크벤치</a><a class="ext-b link" href="structbio.html#runs">내 실행</a></div>` +
    `</div>` +
    `<div class="ext-card">` +
      `<a class="ext-card-main" href="${aHref}">` +
        `<div class="ext-card-top"><span>🧊 3D 아틀라스</span><span class="ext-b${aTotal && aDone === aTotal ? " ok" : ""}">${aTotal ? `${aDone}/${aTotal}` : (aDone ? `${aDone} 완료` : "해부 · 병변 3D")}</span></div>` +
        `<div class="ext-card-sub">${escapeHtml(aSub)}</div>` +
        (aTotal ? `<div class="ext-bar"><i style="width:${aPct}%"></i></div>` : "") +
      `</a>` +
      `<div class="ext-badges">${aStar ? `<span class="ext-b">★ ${aStar}</span>` : ""}${aQuizTotal ? `<span class="ext-b">퀴즈 ${aQuizOk}/${aQuizTotal}</span>` : ""}<a class="ext-b link" href="atlas3d.html">전신 탐색</a><a class="ext-b link" href="atlas3d.html#quiz">3D 위치 퀴즈</a></div>` +
    `</div>` +
    `<div class="ext-card">` +
      `<a class="ext-card-main" href="${rsHref}">` +
        `<div class="ext-card-top"><span>🏆 도전! 논문 준비</span><span class="ext-b${rsTotal && rsDone === rsTotal ? " ok" : ""}">${rsTotal ? `${rsDone}/${rsTotal}` : (rsDone ? `${rsDone} 완료` : "4트랙")}</span></div>` +
        `<div class="ext-card-sub">${escapeHtml(rsSub)}</div>` +
        (rsTotal ? `<div class="ext-bar"><i style="width:${rsPct}%"></i></div>` : "") +
      `</a>` +
      `<div class="ext-badges">${rsPaperN ? `<span class="ext-b">논문 ${rsPaperN}</span>` : ""}<a class="ext-b on" href="research.html#${encodeURIComponent(rsMainId)}">트랙 1 (ECG)</a><a class="ext-b link" href="research.html">전체 보드</a></div>` +
    `</div>`;
}
function startToday() {
  $("subject").value = "__ALL__";               // 카드는 과목을 가리지 않는다(과목을 골라 풀려면 아래 학습 구역에서)
  $("mode").value = "today";
  onModeChange();
  startQuiz();
}

// 과목 돌림을 거는 학습 구역. 「오늘 다시 풀 것」(오래 밀린 순) · 오답노트 · 푼 문항 · 기간 · 전체는 순서를 바꾸지 않는다.
const BALANCED_MODES = ["latest", "unsolved"];
// 섞기를 켜지 않았을 때 실제로 푸는 순서(문항 목록도 이 순서로 보인다)
function orderedList(solved) {
  if ($("mode").value === "today") return todayDeck(currentList(), solved).map((x) => x.q);
  if (TRACK_MODES.includes($("mode").value)) return trackedDeck(solved).map((x) => x.q);
  const list = currentList();
  if (!BALANCED_MODES.includes($("mode").value)) return list;
  const all = [].concat(KMLE, USMLE, IMAGING, VARIANT);
  return balanceBySubject(list, solvedBySubject(all, solved || solvedIds()), todayStr());
}

function buildDeck() {
  deckTrack = {};
  if ($("mode").value === "today") {                // 오늘의 학습: 복습 → 두 칸으로 엮은 새 문항. 복습 문항에는 칸을 붙이지 않는다
    const tl = todayDeck(currentList());
    tl.forEach((x) => { if (x.track) deckTrack[x.q.id] = x.track; });
    return tl.map((x) => x.q);
  }
  if (TRACK_MODES.includes($("mode").value)) {      // 두 칸 덱은 순서 자체가 설계라 섞기를 따르지 않는다
    const tl = trackedDeck();
    tl.forEach((x) => { deckTrack[x.q.id] = x.track; });
    return tl.map((x) => x.q);
  }
  if (!$("shuffle").checked) return orderedList();
  const list = currentList();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function startQuiz() {
  deck = buildDeck();
  beginDeck();
}
function bridgeEnabled() {
  return !!(window.MEDKOS_FEATURES && window.MEDKOS_FEATURES.ENABLE_CONSTELLATION_BRIDGE_QUIZ);
}
function startBridgeQuiz(anchor, saved) {
  if (!bridgeEnabled()) return;
  const msg = $("bridgeMessage");
  function unavailable(text) { msg.hidden = false; msg.textContent = text; }
  function build() {
    const R = window.MEDKOS_CZ_RESEARCH, data = window.MEDKOS_CONSTELLATION;
    if (!R || !data) { unavailable("성좌 자료를 불러올 수 없습니다."); return; }
    const byId = new Map(), groups = new Map();
    for (const q of [...KMLE,...USMLE]) {
      if (!q.objective || byId.has(q.id)) continue;
      byId.set(q.id,q);
      if (!groups.has(q.objective)) groups.set(q.objective,[]);
      groups.get(q.objective).push(q);
    }
    const session = R.buildConstellationBridgeSession(anchor,R.factIndex(data),groups,window.MEDKOS_CONCEPTS || {});
    if (!session) { unavailable("공통 기전으로 연결된 두 과목에서 5문항을 구성할 수 없습니다."); return; }
    const list = session.items.map(item => item.type === "exam" ? byId.get(item.id) :
      LEARN.quizQuestion(LEARN.concept(item.objective),item.index));
    if (list.some(q => !q)) { unavailable("감별 퀴즈 보기가 부족합니다."); return; }
    if (!$("quiz").classList.contains("hidden")) return;
    list.bridge = session;
    list.signature = list.map(q => q.id + "@" + (q.qversion || 1) + (q.isCheck ? JSON.stringify(q.options) : ""));
    if (saved && JSON.stringify(saved.bridgeSignature) !== JSON.stringify(list.signature)) {
      unavailable("문항 구성이 변경되어 이전 답을 복원할 수 없습니다. 성좌에서 새로 시작하세요.");
      return;
    }
    deckTrack = {};
    deck = list;
    if (saved) restoreDeck(saved);
    else beginDeck();
  }
  if (window.MEDKOS_CONSTELLATION) { build(); return; }
  const script = document.createElement("script");
  script.src = "constellation.js";
  script.onload = build;
  script.onerror = () => unavailable("성좌 자료가 이 기기에 없습니다. 연결 후 다시 시도하세요.");
  document.head.appendChild(script);
}


function startClusterReview(raw) {
  const chosen = clusterDeck(raw, dueList(), [...KMLE, ...USMLE, ...IMAGING, ...VARIANT]);
  if (!chosen.length) {
    $("todayPlan").textContent = "이 군집에 연결된 문항이 없습니다.";
    return;
  }
  deckTrack = {};
  deck = chosen;
  beginDeck();
}
function beginDeck() {
  if (deck.length === 0) {
    const mode = $("mode").value;
    const msg = mode === "today"
      ? "오늘 풀 문항이 없습니다 — 고른 종목(과목)을 다 풀었고 복습 예정도 없습니다. 👏"
      : mode === "latest"
      ? "아직 생성된 문항이 없습니다."
      : mode === "range"
      ? "선택한 기간에 생성된 문항이 없습니다. 날짜 범위를 조정해 보세요."
      : mode === "due"
      ? "오늘 다시 풀 것이 없습니다. 👏 틀린 문항은 다음 날, 그다음은 7일 뒤에 여기로 돌아옵니다."
      : mode === "review"
      ? "고른 종목의 오답노트에 쌓인 문항이 없습니다. 먼저 문항을 풀어보세요."
      : mode === "unsolved"
      ? "고른 종목(과목)에 안 푼 문항이 없습니다. 👏"
      : mode === "solved"
      ? "고른 종목(과목)에서 푼 문항이 아직 없습니다."
      : "조건에 맞는 문항이 없습니다.";
    alert(msg);
    return;
  }
  pos = 0; correctCnt = 0; sessionWrong = []; answers = [];
  hide($("setup")); hide($("result")); hide($("wrongbook"));
  if ($("analytics")) hide($("analytics"));
  show($("quiz"));
  renderQuestion();
  saveProgress();
  window.scrollTo(0, 0);
}

function figureHtml(q) {
  if (q.figureImg && q.figureImg.src) {
    const cap = q.figureImg.caption ? escapeHtml(q.figureImg.caption) + " · " : "";
    return `<figure class="imgfig"><img src="${escapeHtml(q.figureImg.src)}" alt="${escapeHtml(q.figureImg.alt || "임상 영상")}" loading="lazy" data-zoom="1" />
      <figcaption>${cap}<span class="zoomhint">탭하면 크게 · 두 손가락으로 확대</span></figcaption></figure>`;
  }
  if (q.figureSvg) return `<div class="figbox">${q.figureSvg}</div>`;
  return "";
}

/* <answer-signals> 풀이 시간 · 확신도(2026-12-11). 이 덩이는 DOM 을 쓰지 않는다 — test_answer_signals 가 떼어 node 로 돌린다.
   왜: 답 사건에 맞고 틀림만 있어 「빨리 찍어서 틀렸나 · 오래 고민하다 틀렸나 · 확신하고 틀렸나」를 나중에 가를 수 없었다.
   지금 안 모은 값은 되살릴 수 없으니 자동(마찰 0)인 시간과, 누르지 않아도 되는 확신도만 더한다.
   - ms: 문항이 그려진 때부터 채점까지 **화면이 보인 동안만** 센 밀리초(탭이 가려진 시간 제외). 상한 MS_CAP 을 넘으면 상한값 + msCapped.
     이어 풀기 · 이전/다음으로 돌아온 문항은 돌아온 때부터 다시 센다. 푸는 동안 시계는 보여 주지 않는다.
   - conf: 보기 위 칩(확신 3 · 반반 2 · 찍음 1)을 누르고 답했을 때만. 안 누르면 필드가 없다(강요 없음). */
const MS_CAP = 10 * 60 * 1000;
const CONF_CHIPS = [[3, "확신"], [2, "반반"], [1, "찍음"]];
function confValid(v) { return Number.isInteger(v) && v >= 1 && v <= 3; }
// start · end: 같은 시계(performance.now)의 값. hidden: [[가려진 때, 다시 보인 때 | null(아직 가려짐)], …] — 겹쳐도 한 번만 뺀다.
function visibleMs(start, end, hidden) {
  if (!(typeof start === "number" && typeof end === "number" && end >= start)) return null;
  const iv = (hidden || []).map((h) => [Math.max(start, Number(h[0])), Math.min(end, h[1] == null ? end : Number(h[1]))])
    .filter((h) => h[1] > h[0]).sort((a, b) => a[0] - b[0]);
  let gone = 0, lo = null, hi = null;
  iv.forEach(([a, b]) => {
    if (hi == null || a > hi) { if (hi != null) gone += hi - lo; lo = a; hi = b; } else if (b > hi) hi = b;
  });
  if (hi != null) gone += hi - lo;
  return Math.max(0, Math.round(end - start - gone));
}
// 사건에 붙일 필드 — 잴 수 없었으면 빈 객체(필드 없음)
function answerSignalFields(ms, conf, cap) {
  const c = cap || MS_CAP;
  const out = {};
  if (typeof ms === "number" && ms >= 0 && isFinite(ms)) { if (ms > c) { out.ms = c; out.msCapped = true; } else out.ms = Math.round(ms); }
  if (confValid(conf)) out.conf = conf;
  return out;
}
/* </answer-signals> */

/* <quick-keys> 문항 화면 키보드(2026-12-11 UI-A). 이 덩이는 DOM 을 쓰지 않는다 — test_quick_controls 가 떼어 node(또는 크롬)로 돌린다.
   왜: 기록의 96 % 가 PC 인데 문항 화면에 단축키가 없었다. 보기 고르기 = 채점(보기를 누를 때와 같은 동작)이고 새 동작은 만들지 않는다.
   ev: { key, code, ctrl, alt, meta, shift, composing, repeat }
   st: { quiz(문항 화면이 보임), blocked(입력 칸 초점 · 필기장 · 겹침 창), focusBtn(단추 · 링크 · 접힘 머리에 초점 — Enter 는 그쪽 몫),
         graded, nOpts, hasPrev, canNext(다음 단추가 보임 = 채점 뒤), chips(확신도 칩이 보임) }
   돌려주는 것: "pick:<0부터>" · "next" · "prev" · "conf:<3|2|1>" · "help" · ""(아무것도 안 함).
   Q · W · E 는 code(KeyQ …)로 본다 — 한글 자판에서는 key 가 「ㅂ · ㅈ · ㄷ」이다. 숫자는 숫자줄(Digit) · 숫자패드(Numpad) 둘 다. */
const QK_CONF = { KeyQ: 3, KeyW: 2, KeyE: 1 };
function quickKey(ev, st) {
  if (!ev || !st || !st.quiz || st.blocked) return "";
  if (ev.ctrl || ev.alt || ev.meta || ev.composing || ev.key === "Process") return "";
  if (ev.repeat) return "";                                   // 누르고 있어도 한 번만(Enter 를 누른 채로 덱을 넘기지 않게)
  const key = String(ev.key || ""), code = String(ev.code || "");
  if (key === "?" || (code === "Slash" && ev.shift)) return "help";
  if (ev.shift) return "";
  const m = /^(?:Digit|Numpad)([1-9])$/.exec(code) || (/^[1-9]$/.test(key) ? [key, key] : null);
  if (m) {
    const i = Number(m[1]) - 1;
    return !st.graded && i < Math.min(5, st.nOpts || 0) ? "pick:" + i : "";
  }
  if (key === "Enter" || code === "NumpadEnter") return st.canNext && !st.focusBtn ? "next" : "";
  if (key === "ArrowRight") return st.canNext ? "next" : "";
  if (key === "ArrowLeft") return st.hasPrev ? "prev" : "";
  if (QK_CONF[code] && st.chips && !st.graded) return "conf:" + QK_CONF[code];
  return "";
}
/* </quick-keys> */

/* <deck-summary> 덱 끝 요약(2026-12-11 UI-A). 이 덩이도 DOM 을 쓰지 않는다 — test_quick_controls 가 떼어 돌린다.
   items: 덱의 문항 순서대로 [{ qid, objective, answered, ok }]
   events: 학습 기록(LEARN.load() — 읽기만). 문항마다 **마지막** 답 사건의 ms · conf 를 쓴다(방금 이 덱에서 남긴 것).
   schedule: LEARN.schedule() — { 목표: { due } }(읽기만). today: "YYYY-MM-DD"(KST).
   돌려주는 것: { n, ok, wrong, msSum, msN, groups:[{ objective, qids }](목표 없는 오답은 objective null 한 묶음 · 맨 뒤),
                 confWrong:[qid], tomorrow(내일까지 예정 — 이미 밀린 것 포함), week(7일 안 — 내일 것 포함) } */
function dayPlus(day, n) {
  const d = new Date(String(day) + "T00:00:00Z");
  if (isNaN(d.getTime())) return "";
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function deckSummary(items, events, schedule, today) {
  const list = Array.isArray(items) ? items : [];
  const want = {};
  list.forEach((it) => { if (it && it.answered && it.qid) want[it.qid] = true; });
  const last = {};
  (Array.isArray(events) ? events : []).forEach((e) => {
    if (!e || e.kind !== "answer" || !want[e.qid]) return;
    const p = last[e.qid];
    if (!p || String(e.t) >= String(p.t)) last[e.qid] = e;
  });
  const out = { n: 0, ok: 0, wrong: 0, msSum: 0, msN: 0, groups: [], confWrong: [], tomorrow: 0, week: 0 };
  const byObj = {}, order = [], none = [];
  list.forEach((it) => {
    if (!it || !it.answered) return;
    out.n++;
    const e = last[it.qid];
    if (e && typeof e.ms === "number" && e.ms >= 0 && isFinite(e.ms)) { out.msSum += e.ms; out.msN++; }
    if (it.ok) { out.ok++; return; }
    out.wrong++;
    if (e && e.conf === 3 && !e.ok) out.confWrong.push(it.qid);
    if (it.objective) {
      if (!byObj[it.objective]) { byObj[it.objective] = []; order.push(it.objective); }
      if (byObj[it.objective].indexOf(it.qid) < 0) byObj[it.objective].push(it.qid);
    } else if (none.indexOf(it.qid) < 0) none.push(it.qid);
  });
  order.forEach((o) => out.groups.push({ objective: o, qids: byObj[o] }));
  if (none.length) out.groups.push({ objective: null, qids: none });
  const t1 = dayPlus(today, 1), t7 = dayPlus(today, 7);
  Object.keys(schedule || {}).forEach((k) => {
    const due = schedule[k] && schedule[k].due;
    if (!due) return;
    if (t1 && due <= t1) out.tomorrow++;
    if (t7 && due <= t7) out.week++;
  });
  return out;
}
// 걸린 시간 글자 — 「12분 30초」 · 1분 안이면 「45초」
function fmtDur(ms) {
  const s = Math.round(Math.max(0, Number(ms) || 0) / 1000);
  const m = Math.floor(s / 60), r = s % 60;
  return m ? (r ? `${m}분 ${r}초` : `${m}분`) : `${r}초`;
}
/* </deck-summary> */

/* 풀이 시계(DOM 쪽) — 가려진 구간 기록은 페이지에 하나, 문항마다 시작 시각만 둔다. learn.js 의 개념 복습 변형 풀기도 같이 쓴다. */
const ANSWER_CLOCK = (() => {
  const now = () => (typeof performance === "object" && performance.now ? performance.now() : Date.now());
  const hidden = [];
  let from = document.visibilityState === "hidden" ? now() : null;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { if (from == null) from = now(); }
    else if (from != null) { hidden.push([from, now()]); from = null; if (hidden.length > 400) hidden.splice(0, hidden.length - 400); }
  });
  return {
    now,
    // 시작 시각 t0 부터 지금까지 보인 시간 → {ms[, msCapped]} (t0 가 없으면 {})
    fields(t0, conf) {
      if (typeof t0 !== "number") return answerSignalFields(null, conf);
      const t = now();
      return answerSignalFields(visibleMs(t0, t, from != null ? hidden.concat([[from, null]]) : hidden), conf);
    },
  };
})();
// 지금 문항의 시계 · 고른 확신도. 문항이 (다시) 그려질 때 새로 시작한다.
const QSIG = { key: "", t0: null, conf: null };
const CONF_KEY = "medkos_conf_chips";             // "off" = 칩 숨김(기본 켬 — 「동기화 · 오프라인 · 앱 설치 안내」의 스위치)
function confChipsOn() { try { return localStorage.getItem(CONF_KEY) !== "off"; } catch (e) { return true; } }
function renderConfRow(q, answered) {
  let row = $("confRow");
  if (!row) {
    row = document.createElement("div");
    row.id = "confRow"; row.className = "conf-row";
    row.setAttribute("role", "group"); row.setAttribute("aria-label", "확신도(선택)");
    $("options").parentNode.insertBefore(row, $("options"));
  }
  if (answered || !confChipsOn()) { row.classList.add("hidden"); row.innerHTML = ""; return; }
  row.classList.remove("hidden");
  row.innerHTML = `<span class="conf-k">확신도</span>` + CONF_CHIPS.map(([v, t]) =>
    `<button type="button" class="chip conf-chip" data-conf="${v}" aria-pressed="false">${t}</button>`).join("");
  row.querySelectorAll("button[data-conf]").forEach((b) => {
    b.onclick = () => {
      const v = Number(b.getAttribute("data-conf"));
      QSIG.conf = QSIG.conf === v ? null : v;          // 같은 칩을 다시 누르면 풀린다
      row.querySelectorAll("button[data-conf]").forEach((x) => {
        const on = Number(x.getAttribute("data-conf")) === QSIG.conf;
        x.setAttribute("aria-pressed", on ? "true" : "false"); x.classList.toggle("on", on);
      });
    };
  });
}
// 「동기화 · 오프라인 · 앱 설치 안내」 안의 스위치(index.html #confChipsToggle) — 부팅 순서와 무관하게 여기서 건다
(() => {
  const t = document.getElementById("confChipsToggle");
  if (!t) return;
  t.checked = confChipsOn();
  t.onchange = () => { try { localStorage.setItem(CONF_KEY, t.checked ? "on" : "off"); } catch (e) { /* 저장 불가 — 이번 화면만 */ } };
})();

/* 문항 머리표. subtopic(q.type)은 정답을 말해 버리는 경우가 많아(예: 「… — Oral Vancomycin」, 2026-09-25 감사)
   풀기 전에는 숨기고 채점 뒤에만 보인다. */
function tagText(q, reveal) {
  let tag;
  if (q.isCheck) return "성좌 · 30초 감별 퀴즈";
  if (q.isVariant) {
    tag = "🔁 변형 문제" + (reveal && q.context ? " · " + q.context : "");
  } else if (q.exam === "imaging") {
    tag = ["🩻 영상 세트", q.styleLabel || "", q.modality || (reveal ? q.type : "") || "", q.difficultyLabel ? "난이도 " + q.difficultyLabel : ""].filter(Boolean).join(" · ");
  } else {
    const t = reveal ? (q.type || "") : "";
    tag = q.step ? (t ? `${q.step} · ${t}` : q.step) : (t || (q.exam === "usmle" ? "USMLE" : "국시형"));
  }
  return q.created ? `${tag}  ·  ${q.created}` : tag;
}

function renderQuestion() {
  const q = deck[pos];
  $("progress").textContent = `${pos + 1} / ${deck.length}`;
  $("typeTag").textContent = tagText(q, answers[pos] != null);
  $("subjTag").textContent = subjKo(subjCanon(q));
  if (typeof MEDKOS_LAZY === "object" && !MEDKOS_LAZY.readyQ(deck, pos, renderQuestion)) return;   // 본문 조각을 받는 중(bundles.js) — 받으면 다시 그린다
  $("vignette").textContent = (q.vignette || "").trim();
  $("vignette").classList.toggle("hidden", !(q.vignette || "").trim());
  $("clindata").innerHTML = figureHtml(q) + dataBox(q);
  $("vignette").parentElement.scrollTop = 0;  // 이전 문항의 검사표까지 내려갔어도 새 증례는 처음부터 읽는다.
  $("clindata").querySelectorAll("img[data-zoom]").forEach((img) => {
    img.onclick = () => openZoom(img.getAttribute("src"), img.getAttribute("alt"), {
      modality: q.modality || "",
      caption: (q.figureImg && q.figureImg.caption) || "",
    });
  });
  $("question").textContent = (q.question || "").trim() ? "Q. " + q.question.trim() : "";
  $("question").classList.toggle("hidden", !(q.question || "").trim());

  const box = $("options");
  box.innerHTML = "";
  q.options.forEach((opt, i) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.innerHTML = `<span class="num">${labelsFor(q) === CIRCLED ? i + 1 : label(i, q)}</span><span>${escapeHtml(opt)}</span>`;
    b.onclick = () => grade(i, b);
    box.appendChild(b);
  });

  // 풀이 시계 · 확신도 칩 — 아직 안 푼 문항만(돌아온 문항은 돌아온 때부터 센다)
  const answered = answers[pos] != null;
  QSIG.key = `${pos}:${q.id}`; QSIG.conf = null; QSIG.t0 = answered ? null : ANSWER_CLOCK.now();
  renderConfRow(q, answered);

  const ex = $("explanation");
  ex.classList.add("hidden");
  ex.innerHTML = "";
  hide($("nextBtn"));
  // 아래 고정 줄(2026-12-11 UI-A) — 채점 전에는 「다음」이 흐린 자리표(건너뛰기는 원래 없다). #nextBtn 의 hidden 은 필기장(ink.js next)이 본다
  if ($("nextGhost")) { $("nextGhost").textContent = pos >= deck.length - 1 ? "결과 보기 ▶" : "다음 문항 ▶"; show($("nextGhost")); }
  $("prevBtn").disabled = pos === 0;
  if ($("qbCount")) $("qbCount").textContent = `${pos + 1} / ${deck.length}`;
  if ($("qbFill")) $("qbFill").style.width = `${Math.round(((pos + (answered ? 1 : 0)) / Math.max(1, deck.length)) * 100)}%`;
  // 이미 답한 문항이면 채점 상태로 복원(뒤로가기·이어풀기 시)
  if (answers[pos] != null) showGraded(answers[pos]);
}

// 채점 결과 표시(정답/오답 표시 + 해설 + 다음 버튼). grade·복원에서 공용.
function showGraded(chosenIdx) {
  const q = deck[pos];
  const correctIdx = q.answer - 1;
  Array.from($("options").children).forEach((b, i) => {
    b.disabled = true;
    if (i === correctIdx) b.classList.add("correct");
    if (i === chosenIdx && chosenIdx !== correctIdx) b.classList.add("wrong");
  });
  renderExplanation(q, chosenIdx, chosenIdx === correctIdx);
  const nb = $("nextBtn");
  nb.textContent = pos >= deck.length - 1 ? "결과 보기 ▶" : "다음 문항 ▶";
  show(nb);
  if ($("nextGhost")) hide($("nextGhost"));
  if ($("qbFill")) $("qbFill").style.width = `${Math.round(((pos + 1) / Math.max(1, deck.length)) * 100)}%`;
}

function grade(chosenIdx, btn) {
  if (answers[pos] != null) return;   // 이미 답한 문항(뒤로 왔다 온 경우) 재채점 방지
  answers[pos] = chosenIdx;
  const q = deck[pos];
  const ok = chosenIdx === q.answer - 1;
  // 풀이 시간 · 확신도(있을 때만) — 시계는 이 문항이 그려질 때 시작했다
  const sig = QSIG.key === `${pos}:${q.id}` ? ANSWER_CLOCK.fields(QSIG.t0, QSIG.conf) : {};
  QSIG.t0 = null;
  renderConfRow(q, true);
  if (ok) {
    correctCnt++;
  } else {
    if (!q.isVariant && !q.isCheck) recordWrong(q, chosenIdx);    // 변형은 오답노트가 아니라 학습 기록에만
    sessionWrong.push(q);
  }
  if (typeof LEARN === "object") {                  // 덧붙이기만 하는 학습 기록
    if (q.isVariant) LEARN.onVariantAnswer(q, chosenIdx, ok, sig);
    else LEARN.onAnswer(q, chosenIdx, ok, trackOf(q), sig);
  }
  reorderRest();                                    // 두 칸 덱: 방금 기록으로 가중치가 바뀌면 남은 순서도 바뀐다
  updateReviewBadge();
  showGraded(chosenIdx);
  $("typeTag").textContent = tagText(q, true);
  updateWrongCount();
  saveProgress();
}

function attributionHtml(q) {
  const a = q.attribution;
  if (!a || !(a.dataset || a.license || a.text)) return "";
  const link = a.url ? ` · <a href="${escapeHtml(a.url)}" target="_blank" rel="noopener">원본</a>` : "";
  const lic = a.license_url ? `<a href="${escapeHtml(a.license_url)}" target="_blank" rel="noopener">${escapeHtml(a.license)}</a>` : escapeHtml(a.license);
  const body = a.text ? escapeHtml(a.text) : `${escapeHtml(a.dataset)} · ${lic}`;
  return `<div class="src">영상 출처: ${body}${link}${a.asset_id ? ` · <span class="muted">${escapeHtml(a.asset_id)}</span>` : ""}</div>`;
}

function atlasLinksHtml(q) {
  const A = typeof ATLAS3D_LESIONS === "object" && ATLAS3D_LESIONS ? ATLAS3D_LESIONS : null;
  if (!A || !q) return "";
  const seen = new Set();
  const list = [];
  const push = (arr) => (arr || []).forEach((x) => {
    if (x && x.id && !seen.has(x.id)) { seen.add(x.id); list.push(x); }
  });
  if (A.byQuestion && q.id) push(A.byQuestion[q.id]);
  if (A.byConcept && q.objective) push(A.byConcept[q.objective]);
  if (!list.length) return "";
  return `<div class="atlas-links"><span class="k">🧊 3D 아틀라스 · 실제 병변</span>`
    + list.map((x) => `<a class="pill" href="atlas3d.html#lesion=${encodeURIComponent(x.id)}" target="_blank" rel="noopener">${escapeHtml(x.title || x.id)}</a>`).join("")
    + `</div>`;
}

function renderExplanation(q, chosenIdx, ok) {
  const el = $("explanation");
  const verdict = ok
    ? `<div class="verdict ok">정답입니다 · ${label(q.answer - 1, q)}</div>`
    : `<div class="verdict bad">오답입니다 · 내 선택 ${label(chosenIdx, q)} / 정답 ${label(q.answer - 1, q)}
       <div class="muted">${q.isCheck ? "정리본 학습 기록에 남았습니다." : q.isVariant ? "학습 기록에 남았습니다 — 「오답 복습」에서 이 변형을 다시 풀 수 있습니다."
                                          : "오답노트에 자동 저장했습니다."}</div></div>`;

  let bodyHtml;
  if (q.explanationItems && q.explanationItems.length) {
    // 구조화 해설(항목별 박스) + 정보 선별(있으면) + 부록 결정표 박스.
    bodyHtml = renderExplItems(q.explanationItems) + renderTriage(q) + renderAppendix(q.appendix);
  } else if (q.explanationText) {
    bodyHtml = `<pre class="expl-text">${escapeHtml(q.explanationText)}</pre>` + renderTriage(q) + renderAppendix(q.appendix);
  } else {
    const ex = q.explanation || {};
    const rows = [];
    ["진단", "정답근거", "오답감별", "임상핵심"].forEach((k) => {
      if (ex[k]) rows.push(`<div class="expl-item"><span class="k">${k}</span>${fmtExplValue(ex[k])}</div>`);
    });
    const src = q.source ? `<div class="src">출처: ${escapeHtml(q.source)}</div>` : "";
    bodyHtml = rows.join("") + src + renderTriage(q) + renderAppendix(q.appendix);
  }
  // 오답이면 해설보다 먼저 「오답 확인 → 선택한 오답과 정답 비교 → 정리본」 흐름을, 정답이면 표시(찍었다 등)만 붙인다.
  let learnHtml = "";
  try {
    if (q.isVariant || q.isCheck) learnHtml = variantFootHtml(q);
    else if (typeof LEARN === "object") learnHtml = ok ? LEARN.flagRowHtml(q) : LEARN.wrongPanelHtml(q, chosenIdx);
  } catch (e) { learnHtml = ""; }             // 학습 흐름 오류가 해설 표시를 막지 않게
  // 변형은 해설이 먼저, 원래 문항·정리본은 그 뒤(오답 흐름 패널이 없다)
  const atlasHtml = atlasLinksHtml(q);
  // 문항 오류 신고(2026-12-11) — 해설까지 본 뒤 맨 끝. 학습 상태와 무관한 기록이다.
  let reportHtml = "";
  try { if (typeof LEARN === "object" && LEARN.reportHtml) reportHtml = LEARN.reportHtml(q); } catch (e) { reportHtml = ""; }
  el.innerHTML = ok || q.isVariant ? verdict + bodyHtml + attributionHtml(q) + atlasHtml + learnHtml + reportHtml
                    : verdict + learnHtml + `<div class="expl-head">해설</div>` + bodyHtml + attributionHtml(q) + atlasHtml + reportHtml;
  el.classList.remove("hidden");
  if (!ok && typeof LEARN === "object") LEARN.causePanel(el,q,chosenIdx);
  try {
    if (q.isVariant || q.isCheck) bindVariantFoot(el, q);
    else if (typeof LEARN === "object") LEARN.bind(el, q, chosenIdx);
  } catch (e) { /* 무시 — 해설은 이미 보인다 */ }
  try { if (typeof LEARN === "object" && LEARN.bindReport) LEARN.bindReport(el, q); } catch (e) { /* 무시 */ }
}

// 변형 문제 해설 끝 — 원래 문항(무엇이 바뀌었나 견주기)과 개념 정리본. 풀던 덱을 떠나지 않게 그 자리에서 펼친다.
function variantFootHtml(q) {
  const o = q.ofQ;
  const orig = o ? `<details class="var-orig"><summary>원래 문항 보기 (#${escapeHtml(o.id)})</summary>`
    + `<p class="vignette">${escapeHtml(String(o.vignette || "").trim())}</p>`
    + (o.question ? `<p class="question">Q. ${escapeHtml(String(o.question).trim())}</p>` : "")
    + `<div class="ans">정답 ${labelsFor(o)[o.answer - 1] || ""} ${escapeHtml(o.options[o.answer - 1] || "")}</div></details>` : "";
  const cn = q.objective && typeof LEARN === "object" && LEARN.concept && LEARN.concept(q.objective)
    ? `<div class="row"><button type="button" class="small" data-var-concept="1">개념 정리본 펼치기 — ${escapeHtml(q.conceptTitle || "")}</button></div>`
      + `<div class="learn-concept var-concept" hidden></div>` : "";
  return orig || cn ? `<div class="var-foot">${orig}${cn}</div>` : "";
}
function bindVariantFoot(el, q) {
  const b = el.querySelector("button[data-var-concept]");
  const box = el.querySelector(".var-concept");
  if (!b || !box) return;
  b.onclick = () => {
    if (box.hidden && !box.childNodes.length) LEARN.renderConcept(box, q.objective, null, null);
    box.hidden = !box.hidden;
    b.textContent = (box.hidden ? "개념 정리본 펼치기 — " : "개념 정리본 접기 — ") + (q.conceptTitle || "");
  };
}

// 해설의 '오답감별' 값을 보기(A~E·①~⑤)별로 각 줄에 나눠 가독성을 높인다.
function fmtExplValue(v) {
  let s = escapeHtml(v);
  if (s.indexOf("\n") >= 0) {
    return `<span class="optlines">${s.replace(/^\n+/, "")}</span>`;
  }
  const markers = s.match(/(?:\([A-E]\)|(?:^|\s)[A-E](?=\s+\S)|[①②③④⑤])/g) || [];
  if (markers.length >= 3) {
    s = s.replace(/\s+(?=(?:\([A-E]\)|[A-E]\s+\S|[①②③④⑤]))/g, "\n").replace(/^\n+/, "");
    return `<span class="optlines">${s}</span>`;
  }
  return splitEnums(s);
}

// 한 문단 안에 (1)·(2)… 또는 ①·②… 로 나열한 항목이 있으면 항목마다 줄을 바꾼다(2026-09-19 사용자 요청).
// (1)과 (2)가 함께 있을 때만 — 「127(2):389」 같은 쪽 표기나 「(1C)」 같은 권고 등급은 건드리지 않는다.
// html 은 이미 escape·정화된 글이어야 한다(여기서는 <br>·<span> 만 더한다).
const ENUM_RE = /(^|[\s:;,.—])(\((?:[1-9]|1[0-9])\)|[①-⑳])(?=\s)/g;
function splitEnums(html) {
  const found = new Set();
  String(html).replace(ENUM_RE, (m, pre, mk) => { found.add(mk); return m; });
  if (!((found.has("(1)") && found.has("(2)")) || (found.has("①") && found.has("②")))) return html;
  return String(html).replace(ENUM_RE, (m, pre, mk, off) => {
    const keep = pre.trim();                         // 「:」「;」 같은 앞 문장부호는 줄 끝에 남긴다
    const brk = off === 0 && !keep ? "" : "<br>";
    return `${keep}${brk}<span class="enum">${mk}</span>`;
  });
}
// 깊이 해설(원리·비교): <br> 로 나뉜 덩어리를 문단으로 띄우고, 문단 안의 나열 항목은 줄을 바꾼다.
function deepBodyHtml(raw) {
  return sanitizeHtml(raw).split(/<br\s*\/?>/i).map((s) => s.trim()).filter(Boolean)
    .map((s) => `<p class="dp">${splitEnums(s)}</p>`).join("");
}

// 깊이 해설(정리본 해설지 규칙): 원리·비교는 HTML(<b>·<br>·<table>)을 허용하되 화이트리스트로 정화해 그린다.
const DEEP_KEYS = { "원리": ["prin", "왜 그런가 — 원리"], "비교": ["cmpx", "경계는 어디인가 — 비교"] };
const SAFE_TAGS = new Set(["B", "STRONG", "I", "EM", "U", "BR", "TABLE", "THEAD", "TBODY", "TR", "TH", "TD", "UL", "OL", "LI", "P", "SPAN", "SUB", "SUP"]);
function sanitizeHtml(html) {
  let doc;
  try { doc = new DOMParser().parseFromString("<div>" + String(html || "") + "</div>", "text/html"); }
  catch (e) { return escapeHtml(html); }
  const walk = (node) => {
    let out = "";
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) { out += escapeHtml(n.nodeValue); return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName;
      if (!SAFE_TAGS.has(tag)) { out += walk(n); return; }   // 허용 밖 태그는 벗기고 내용만
      const t = tag.toLowerCase();
      out += t === "br" ? "<br>" : `<${t}>${walk(n)}</${t}>`;
    });
    return out;
  };
  return walk(doc.body.firstChild || doc.body);
}

// 구조화 해설: `- **키**: 값` 항목들을 각각 간격을 둔 박스로 렌더한다. 원리·비교는 정리본 해설지와 같은 제목의 박스.
function renderExplItems(items) {
  return items.map((it) => {
    const deep = DEEP_KEYS[it.k];
    if (deep) return `<div class="expl-item deep ${deep[0]}"><div class="k">${deep[1]}</div><div class="deep-body">${deepBodyHtml(it.v)}</div></div>`;
    const key = it.k === "오답 이유" ? "선지별로 틀린 이유 — 정답이 되려면 무엇이 달라져야 하는가" : it.k;
    return `<div class="expl-item"><span class="k">${escapeHtml(key)}</span>${fmtExplValue(it.v)}</div>`;
  }).join("");
}

// 구조화 임상 자료(활력징후·검사소견)를 문제 상단 박스로 렌더한다.
function dataBox(q) {
  const vit = Array.isArray(q.vitals) ? q.vitals : [];
  const labs = Array.isArray(q.labs) ? q.labs : [];
  if (!vit.length && !labs.length) return "";
  let html = '<div class="databox">';
  if (vit.length) {
    html += '<div class="db-h">활력징후</div><div class="db-vitals">'
      + vit.map((v) => `<span class="vchip"><b>${escapeHtml(v.name)}</b> ${escapeHtml(v.value)}</span>`).join("")
      + "</div>";
  }
  if (labs.length) {
    html += '<div class="db-h">검사 소견</div>'
      + '<table class="db-labs"><thead><tr><th>항목</th><th>값</th><th>참고치</th></tr></thead><tbody>'
      + labs.map((l) => `<tr><td>${escapeHtml(l.name)}</td><td>${escapeHtml(l.value)}</td><td class="ref">${escapeHtml(l.ref || "")}</td></tr>`).join("")
      + "</tbody></table>";
  }
  return html + "</div>";
}

// 정보를 어떻게 선별했는가 — 문항 frontmatter 의 design(출제 설계·정보 역할)에서 그린다.
// 채점(renderExplanation) 뒤에만 불리므로 답을 내기 전에는 보이지 않는다. 핵심 판단 요약만 펼쳐 두고
// 단서별 분류는 접어 둔다(기본 해설은 빠르게 복습할 분량을 유지). design 이 없는 기존 문항은 아무것도 그리지 않는다.
function renderTriage(q) {
  const d = q && q.design;
  if (!d || typeof d !== "object") return "";
  const li = (arr) => (Array.isArray(arr) ? arr : [])
    .filter((x) => x && x.item)
    .map((x) => `<li><b>${escapeHtml(x.item)}</b>${x.why ? " — " + escapeHtml(x.why) : ""}`
      + (Array.isArray(x.also) && x.also.length ? ` <span class="tg-also">+ ${x.also.map(escapeHtml).join(" · ")}</span>` : "")
      + "</li>").join("");
  const group = (cls, title, arr) => {
    const items = li(arr);
    return items ? `<div class="tg ${cls}"><div class="tg-h">${title}</div><ul>${items}</ul></div>` : "";
  };
  const optLabel = (letter) => {
    const i = "ABCDE".indexOf(String(letter || "").toUpperCase());
    return i >= 0 ? label(i, q) : escapeHtml(letter || "");
  };
  const parts = [
    group("key", "결정적 단서", d.key),
    group("ruleout", "의미 있는 정상·음성 소견", d.ruleOut),
    group("mgmt", "중증도·금기·치료 선택에 영향", d.management),
    group("bg", "비중이 낮은 정보 — 이번 질문에서 결정적이지 않은 이유", d.background),
  ];
  if (Array.isArray(d.rival) && d.rival.length && d.discriminator) {
    parts.push(`<div class="tg rival"><div class="tg-h">가장 헷갈리는 선택지 ${d.rival.map(optLabel).join("·")}</div><p>${escapeHtml(d.discriminator)}</p></div>`);
  }
  if (d.switch && d.switch.choice && d.switch.condition) {
    parts.push(`<div class="tg switch"><div class="tg-h">조건이 바뀌면 — ${optLabel(d.switch.choice)} 가 더 적절해지는 경우</div><p>${escapeHtml(d.switch.condition)}</p></div>`);
  }
  const more = parts.filter(Boolean).join("");
  const target = d.target ? `<span class="tg-target">평가: ${escapeHtml(d.target)}${d.steps ? ` · 판단 ${escapeHtml(String(d.steps))}단계` : ""}</span>` : "";
  const sum = (d.summary ? `<div class="triage-sum"><span class="k">핵심 판단</span>${escapeHtml(d.summary)}</div>` : "")
    + (Array.isArray(d.chain) && d.chain.length
      ? `<div class="triage-chain"><span class="k">판단 사슬 — 어느 단계에서 갈렸는지 짚어 보세요</span><ol>${d.chain.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ol></div>`
      : "");
  const review = q.reviewStatus === "reviewed"
    ? '<div class="triage-rev ok">내용 검토 완료</div>'
    : '<div class="triage-rev">의학적 내용 검토 전 문항 — 생성 후 자동 형식 검사만 통과했습니다</div>';
  return `<div class="triage"><div class="triage-head">정보를 어떻게 선별했는가 ${target}</div>${sum}`
    + (more ? `<details class="triage-more"><summary>단서별로 보기</summary>${more}</details>` : "")
    + review + "</div>";
}

// 부록 「가이드라인」 글을 표로 — 원본은 여러 모양으로 쓰여 있다(2026-09-22, 295문항 조사).
//   목록형: 제목 / 「- 항목: 내용」 / 「· 하위」 / 「각주: …」        → 항목 | 내용 표
//   정렬형: 제목 / ───── / 「조건   : 처치」(들여쓴 다음 줄은 이어짐) / 「† ‡ ※」 주석
//   결정표: 「상황 → 진단 → 검사」 줄들                                → 화살표 단계마다 한 칸
//   마크다운 표: 「| 지표 | 정의 |」 + 「|---|」                       → 머리행이 있는 표
// 읽어 내지 못하면 예전처럼 글 그대로(<pre>). 모든 글은 escapeHtml 을 거친다(**굵게**만 허용).
function guideTableHtml(raw) {
  const text = String(raw || "").replace(/\r/g, "").trim();
  if (!text) return "";
  const inline = (t) => escapeHtml(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const RULE = /^[─━═\-=_]{3,}\s*$/;
  const NOTE = /^(각주\s*[:：]?|[†‡§¶※*]+)\s*/;
  const PIPE = /^\|.*\|\s*$/;
  const splitKV = (t) => {
    if (/→/.test(t.split(/[:：]/)[0])) return null;                   // 화살표가 콜론보다 먼저면 결정표 줄
    const m = t.match(/^([^:：]{1,28}?)\s*[:：]\s*(.+)$/);
    if (!m) return null;
    const k = m[1].replace(/\s{2,}/g, " ").trim(), v = m[2].trim();
    if (!k || !v || (/\d$/.test(k) && /^\d/.test(v))) return null;     // 1:1 같은 비율은 나누지 않는다
    return [k, v];
  };
  const cellsOf = (row) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const blocks = [], notes = [];
  const push = (type, row) => {
    const last = blocks[blocks.length - 1];
    if (last && last.type === type) last.rows.push(row); else blocks.push({ type, rows: [row] });
  };
  const lastRow = () => { const b = blocks[blocks.length - 1]; return b && b.type === "kv" ? b.rows[b.rows.length - 1] : null; };
  const lines = text.split("\n");
  let caption = "", i = 0;
  const first = lines[0].trim();
  if (first && !RULE.test(first) && !PIPE.test(first) && !/^[-•·ㆍ]\s/.test(first) && !NOTE.test(first)
      && !splitKV(first) && !/→/.test(first)) { caption = first; i = 1; }
  for (; i < lines.length; i++) {
    const line = lines[i].replace(/\s+$/, "");
    const t = line.trim();
    if (!t || RULE.test(t)) continue;
    if (PIPE.test(t)) {                                              // 마크다운 표
      const cells = cellsOf(t);
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) {               // |---| 구분선 → 앞 행이 머리행
        const b = blocks[blocks.length - 1];
        if (b && b.type === "md" && b.rows.length === 1) b.head = b.rows.pop();
        continue;
      }
      push("md", cells);
      continue;
    }
    if (NOTE.test(t) && !/^\*\*/.test(t)) { notes.push(t.replace(/^각주\s*[:：]\s*/, "")); continue; }
    const sub = t.match(/^[·ㆍ]\s*(.+)$/);
    if (sub && lastRow()) { lastRow().subs.push(sub[1]); continue; }
    if (/^\s{2,}/.test(line) && lastRow() && !/^[-•]\s/.test(t)) { lastRow().v.push(t); continue; }   // 들여쓴 줄 = 윗줄의 이어짐
    const body = (t.match(/^(?:[-•]|\d+[.)])\s+(.+)$/) || [null, t])[1];
    const kv = splitKV(body);
    if (!kv && (body.match(/→/g) || []).length >= 1) { push("flow", body.split(/\s*→\s*/)); continue; }
    push("kv", kv ? { k: kv[0], v: [kv[1]], subs: [] } : { k: "", v: [body], subs: [] });
  }
  if (!blocks.length) return `<pre class="guide-table">${escapeHtml(text)}</pre>`;
  const subList = (subs) => subs.length ? `<ul>${subs.map((x) => {
    const kv = splitKV(x);
    return `<li>${kv ? `<b>${inline(kv[0])}</b> — ${inline(kv[1])}` : inline(x)}</li>`;
  }).join("")}</ul>` : "";
  const html = blocks.map((b) => {
    if (b.type === "md") {
      const n = Math.max(b.head ? b.head.length : 0, ...b.rows.map((r) => r.length));
      const pad = (r) => r.concat(Array(Math.max(0, n - r.length)).fill(""));
      const head = b.head ? `<thead><tr>${pad(b.head).map((c) => `<th scope="col">${inline(c)}</th>`).join("")}</tr></thead>` : "";
      return `<table class="gt-table gt-grid">${head}<tbody>${b.rows.map((r) =>
        `<tr>${pad(r).map((c, j) => j === 0 ? `<th scope="row">${inline(c)}</th>`
          : `<td${b.head && b.head[j] ? ` data-h="${escapeHtml(b.head[j])}"` : ""}>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    }
    if (b.type === "flow") {                                          // 결정표: 단계마다 한 칸, 마지막 칸이 결론
      const n = Math.max(...b.rows.map((r) => r.length));
      return `<table class="gt-table gt-flow"><tbody>${b.rows.map((r) => {
        // 단계가 적은 줄은 가운데를 비워 결론이 늘 마지막 칸에 오게 한다
        const cells = r.length >= n ? r : r.slice(0, -1).concat(Array(n - r.length).fill(""), r.slice(-1));
        return `<tr>${cells.map((c, j) => j === 0 ? `<th scope="row">${inline(c)}</th>`
          : `<td${j === n - 1 ? ' class="gt-end"' : ""}>${c ? `<span class="gt-arrow" aria-hidden="true">→</span>${inline(c)}` : ""}</td>`).join("")}</tr>`;
      }).join("")}</tbody></table>`;
    }
    return `<table class="gt-table"><tbody>${b.rows.map((r) => {
      const val = r.v.map(inline).join("<br>") + subList(r.subs);
      return r.k ? `<tr><th scope="row">${inline(r.k)}</th><td>${val}</td></tr>`
                 : `<tr><td colspan="2" class="gt-wide">${val}</td></tr>`;
    }).join("")}</tbody></table>`;
  }).join("");
  return `<div class="gt">${caption ? `<div class="gt-cap">${inline(caption)}</div>` : ""}${html}`
    + (notes.length ? `<ul class="gt-notes">${notes.map((n) => `<li>${inline(n)}</li>`).join("")}</ul>` : "")
    + "</div>";
}

function renderAppendix(ap) {
  if (!ap) return "";
  const parts = [];
  if (ap["가이드라인"]) {
    parts.push(`<div class="item"><span class="k">가이드라인</span></div>${guideTableHtml(ap["가이드라인"])}`);
  }
  if (ap["최신지견"]) {
    parts.push(`<div class="item"><span class="k">최신지견</span>${escapeHtml(ap["최신지견"])}</div>`);
  }
  if (Array.isArray(ap["참고문헌"]) && ap["참고문헌"].length) {
    const refs = ap["참고문헌"].map((r) => `<li>${escapeHtml(r)}</li>`).join("");
    parts.push(`<div class="item"><span class="k">참고문헌</span></div><ul class="refs">${refs}</ul>`);
  }
  if (parts.length === 0) return "";
  return `<div class="appendix"><div class="appendix-head">부록 — 함께 알아두면 좋은 내용</div>${parts.join("")}</div>`;
}

function nextQuestion() {
  if (pos >= deck.length - 1) { finish(); return; }
  pos++;
  renderQuestion();
  saveProgress();
  window.scrollTo(0, 0);
}

function prevQuestion() {
  if (pos > 0) { pos--; renderQuestion(); saveProgress(); window.scrollTo(0, 0); }
}

// 나가기 = 진행 저장 후 설정으로(나중에 '이어서 풀기'로 복귀). 완료(finish)와 구분.
function pauseQuiz() {
  syncSoon();                   // 나가기 — 모아 둔 오답 · 학습 기록을 곧 보낸다
  saveProgress();
  hide($("quiz"));
  show($("setup"));
  refreshQuickReview();
  onModeChange();               // 방금 푼 문항이 「안 푼 문항」 수에서 빠지게
  refreshResume();
}

/* ---------- 문항 화면 키보드(2026-12-11 UI-A) — 판단은 <quick-keys> 덩이, 여기서는 상태를 읽고 기존 단추를 누른다 ---------- */
// 겹침 창: 그림 확대 · 필기장(펜으로 풀기 · 학습서 필기 · 필기 모음) · 로그인 · 좁은 화면 「더보기」 · 열린 dialog
const QK_OVERLAYS = ".zoom:not(.hidden), .ink-ov:not(.hidden), .ink-list:not(.hidden), .ink-login:not(.hidden), .more-sheet:not(.hidden), .mk-pop:not([hidden]), dialog[open]";
function quickKeyState() {
  const quiz = $("quiz");
  const a = document.activeElement;
  const tag = (a && a.tagName) || "";
  const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || !!(a && a.isContentEditable);
  const b = document.body;
  const overlay = !!(b && (b.classList.contains("ink-open") || b.classList.contains("noscroll"))) || !!document.querySelector(QK_OVERLAYS);
  const row = $("confRow");
  return {
    quiz: !!(quiz && !quiz.classList.contains("hidden") && deck.length && deck[pos]),
    blocked: typing || overlay,
    focusBtn: !!(a && a !== b && /^(BUTTON|A|SUMMARY)$/.test(tag) && a.id !== "nextBtn"),
    graded: answers[pos] != null,
    nOpts: $("options") ? $("options").children.length : 0,
    hasPrev: pos > 0,
    canNext: !!($("nextBtn") && !$("nextBtn").classList.contains("hidden")),
    chips: !!(row && !row.classList.contains("hidden") && row.querySelector("button[data-conf]")),
  };
}
function onQuickKey(e) {
  const act = quickKey({ key: e.key, code: e.code, ctrl: e.ctrlKey, alt: e.altKey, meta: e.metaKey, shift: e.shiftKey,
    composing: e.isComposing || e.keyCode === 229, repeat: e.repeat }, quickKeyState());
  if (!act) return;
  e.preventDefault();
  if (act.indexOf("pick:") === 0) {
    const btn = $("options").children[Number(act.slice(5))];
    if (btn && btn.tagName === "BUTTON" && !btn.disabled) btn.click();                    // 보기를 누른 것과 같다(grade)
  } else if (act === "next") $("nextBtn").click();
  else if (act === "prev") prevQuestion();
  else if (act.indexOf("conf:") === 0) {
    const c = $("confRow").querySelector(`button[data-conf="${act.slice(5)}"]`);
    if (c) c.click();                                         // 같은 키 다시 = 해제(칩의 동작 그대로)
  } else if (act === "help") {
    const d = $("qkHelp");
    if (d) d.open = !d.open;
  }
}

/* ---------- 좁은 화면 아래 탭(2026-12-11 UI-A) — 640px 이하에서만 보인다(style.css). 문항을 푸는 동안은 숨기고 아래 고정 줄만 ---------- */
function showHome() {
  ["quiz", "result", "wrongbook", "review", "analytics"].forEach((s) => { if ($(s)) hide($(s)); });
  show($("setup")); onModeChange(); updateWrongCount(); refreshResume(); updateReviewBadge();
  window.scrollTo(0, 0);
}
function closeMore() { const m = $("moreSheet"); if (m) hide(m); const t = $("tabMore"); if (t) t.setAttribute("aria-expanded", "false"); }
function openMore() {
  const m = $("moreSheet"), list = $("moreList");
  if (!m || !list) return;
  // 맨 위 메뉴 줄에서 아래 탭에 없는 것을 그대로 옮겨 온다 — 누르면 원래 항목을 누른다(필기장이 건 처리 · 화면 밝기 단추 그대로)
  const inTab = { "index.html": 1, "index.html?view=shelf": 1 };
  list.innerHTML = "";
  document.querySelectorAll(".nav a:not(.mk-brand), .nav #themeToggle, .nav #pwaInstall").forEach((o) => {
    if (o.tagName === "A" && inTab[o.getAttribute("href")]) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "more-item"; b.textContent = o.textContent;
    b.onclick = () => { closeMore(); o.click(); };
    list.appendChild(b);
  });
  const w = document.createElement("button");
  w.type = "button"; w.className = "more-item"; w.textContent = "오답노트";
  w.onclick = () => { closeMore(); ["result", "review", "analytics"].forEach((s) => { if ($(s)) hide($(s)); }); renderWrongbook(); };
  list.insertBefore(w, list.firstChild);
  show(m);
  const t = $("tabMore"); if (t) t.setAttribute("aria-expanded", "true");
}
function bindTabbar() {
  const bar = $("tabbar");
  if (!bar) return;
  const go = (id, fn) => { const el = $(id); if (el) el.addEventListener("click", (e) => { e.preventDefault(); closeMore(); fn(); }); };
  go("tabQuiz", showHome);
  go("tabReview", () => renderReview());
  go("tabShelf", () => { const n = $("navShelf"); if (n) n.click(); });
  go("tabAnalytics", () => renderAnalytics());
  if ($("tabMore")) $("tabMore").onclick = () => { if ($("moreSheet").classList.contains("hidden")) openMore(); else closeMore(); };
  if ($("moreSheet")) $("moreSheet").addEventListener("click", (e) => { if (e.target === $("moreSheet")) closeMore(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMore(); });
}

/* ---------- 영상 확대(핀치·드래그·더블탭) ---------- */
const ZOOM = { scale: 1, x: 0, y: 0, pointers: new Map(), startDist: 0, startScale: 1, last: null, lastTap: 0 };
function zoomEl() {
  let z = $("zoom");
  if (z) return z;
  z = document.createElement("div");
  z.id = "zoom";
  z.className = "zoom hidden";
  z.innerHTML = '<img alt="" draggable="false" /><button class="zclose" aria-label="닫기">✕</button>'
    + '<div class="zhint">두 손가락으로 확대 · 드래그로 이동 · 두 번 탭 = 2배/원래대로</div>';
  document.body.appendChild(z);
  const img = z.querySelector("img");
  z.querySelector(".zclose").onclick = closeZoom;
  z.addEventListener("click", (e) => { if (e.target === z) closeZoom(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeZoom(); });
  z.addEventListener("wheel", (e) => {
    e.preventDefault();
    setZoomScale(ZOOM.scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
  }, { passive: false });
  z.addEventListener("pointerdown", (e) => {
    z.setPointerCapture(e.pointerId);
    ZOOM.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ZOOM.pointers.size === 2) {
      const [a, b] = [...ZOOM.pointers.values()];
      ZOOM.startDist = Math.hypot(a.x - b.x, a.y - b.y);
      ZOOM.startScale = ZOOM.scale;
    } else if (ZOOM.pointers.size === 1) {
      ZOOM.last = { x: e.clientX, y: e.clientY };
      const now = Date.now();
      if (now - ZOOM.lastTap < 300 && e.target === img) {
        setZoomScale(ZOOM.scale > 1.5 ? 1 : 2.2);
      }
      ZOOM.lastTap = now;
    }
  });
  z.addEventListener("pointermove", (e) => {
    if (!ZOOM.pointers.has(e.pointerId)) return;
    ZOOM.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ZOOM.pointers.size === 2) {
      const [a, b] = [...ZOOM.pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (ZOOM.startDist) setZoomScale(ZOOM.startScale * (d / ZOOM.startDist));
    } else if (ZOOM.pointers.size === 1 && ZOOM.last) {
      ZOOM.x += e.clientX - ZOOM.last.x;
      ZOOM.y += e.clientY - ZOOM.last.y;
      ZOOM.last = { x: e.clientX, y: e.clientY };
      applyZoom();
    }
  });
  const up = (e) => { ZOOM.pointers.delete(e.pointerId); if (ZOOM.pointers.size < 2) ZOOM.startDist = 0; if (!ZOOM.pointers.size) ZOOM.last = null; };
  z.addEventListener("pointerup", up);
  z.addEventListener("pointercancel", up);
  return z;
}
function setZoomScale(s) { ZOOM.scale = Math.min(8, Math.max(1, s)); applyZoom(); }
function applyZoom() {
  const img = zoomEl().querySelector("img");
  if (ZOOM.scale === 1) { ZOOM.x = 0; ZOOM.y = 0; }
  img.style.transform = `translate(${ZOOM.x}px, ${ZOOM.y}px) scale(${ZOOM.scale})`;
}
function openZoom(src, alt, opts) {
  if (window.MedkosZoom && typeof window.MedkosZoom.open === "function") {
    window.MedkosZoom.open(src, alt, opts);
    return;
  }
  const z = zoomEl();
  const img = z.querySelector("img");
  img.src = src; img.alt = alt || "";
  ZOOM.scale = 1; ZOOM.x = 0; ZOOM.y = 0; applyZoom();
  show(z);
  document.body.classList.add("noscroll");
}
function closeZoom() {
  if (window.MedkosZoom && typeof window.MedkosZoom.close === "function") {
    window.MedkosZoom.close();
  }
  const z = $("zoom");
  if (!z) return;
  hide(z);
  document.body.classList.remove("noscroll");
}

// ── 진행 저장/복원(localStorage) ─────────────────────────────
function saveProgress() {
  if (deck.retest) return; // 복습 카드 한 문항은 진행 중인 시험·짧은 복습과 별개다.
  try {
    if (deck.shortReview) {
      sessionStorage.setItem(SHORT_KEY,JSON.stringify({day:todayStr(),ids:deck.map(q => q.id),
        versions:deck.map(shortVersion),answers,pos}));
      return;
    }
    const progress = {
      bridge: deck.bridge && deck.bridge.anchor, bridgeSignature: deck.signature,
      exam: exam(), decks: SEL.slice(), mode: $("mode").value, subject: $("subject").value,
      step: $("step").value, style: $("style").value, ids: deck.map((q) => q.id), tracks: deck.map((q) => deckTrack[q.id] || ""), answers, pos,
    };
    MEDKOS_SESSIONS.put(MEDKOS_SESSIONS.slot(progress),progress);
  } catch (e) { /* 저장 실패는 무시 */ }
}
function loadProgress() {
  return Object.values(MEDKOS_SESSIONS.all()).filter(r => r.value?.ids)
    .sort((a,b) => b.at.localeCompare(a.at))[0]?.value;
}
function clearProgress() {
  if (deck.retest) return;
  if (deck.shortReview) {
    try { sessionStorage.removeItem(SHORT_KEY); } catch (_) {}
    refreshQuickReview();
    return;
  }
  MEDKOS_SESSIONS.put(MEDKOS_SESSIONS.slot({bridge:deck.bridge,exam:exam()}),null);
  refreshResume();
}

function refreshResume() {
  if (drawSessions) drawSessions();
  const p = loadProgress();
  const btn = $("resumeBtn");
  if (!btn) return;
  if (p && (!p.bridge || bridgeEnabled()) && p.ids && p.ids.length && (p.pos || 0) < p.ids.length) {
    btn.classList.remove("hidden");
    const names = Array.isArray(p.decks) && p.decks.length ? p.decks.map((d) => examName(d)).join("+") : examName(p.exam);
    btn.textContent = (p.bridge ? "성좌 통합 · " : "") + `이어서 풀기 (${(p.pos || 0) + 1}/${p.ids.length} · ${names})`;
  } else {
    btn.classList.add("hidden");
  }
}

function resumeQuiz() { resumeSession(loadProgress()); }
function resumeSession(p) {
  if (!p || !p.ids) return;
  if (p.bridge) { startBridgeQuiz(p.bridge,p); return; }
  if (Array.isArray(p.decks) && p.decks.length) setSel(p.decks);
  else if (p.exam) setSel([p.exam]);
  onExamChange();
  if (p.step) $("step").value = p.step;
  if (p.style) $("style").value = p.style;
  if (p.mode) $("mode").value = p.mode;
  onModeChange();
  if (p.subject && [...$("subject").options].some((o) => o.value === p.subject)) {
    $("subject").value = p.subject;
  }
  const byId = {};
  DECK_ORDER.forEach((d) => DECKS[d].forEach((q) => { if (!byId[q.id]) byId[q.id] = q; }));
  deckTrack = {};
  (p.ids || []).forEach((id, i) => { const t = (p.tracks || [])[i]; if (t) deckTrack[id] = t; });
  const resumed = p.ids.map((id,i) => ({q:byId[id],a:p.answers[i],i})).filter(x => x.q);
  deck = resumed.map(x => x.q);
  if (!deck.length) { clearProgress(); return; }
  p.answers = resumed.map(x => x.a);
  p.pos = resumed.filter(x => x.i < p.pos).length;
  restoreDeck(p);
}
function restoreDeck(p) {
  answers = (p.answers || []).slice(0, deck.length);
  pos = Math.min(p.pos || 0, deck.length - 1);
  correctCnt = 0; sessionWrong = [];
  answers.forEach((a, i) => {
    if (a == null) return;
    if (a === deck[i].answer - 1) correctCnt++; else sessionWrong.push(deck[i]);
  });
  hide($("setup")); hide($("result")); hide($("wrongbook"));
  if ($("analytics")) hide($("analytics"));
  show($("quiz"));
  renderQuestion();
}

function finish() {
  syncSoon();                   // 덱 끝 — 모아 둔 오답 · 학습 기록을 곧 보낸다
  clearProgress();
  hide($("quiz"));
  show($("result"));
  $("quickAgain").hidden = !(deck.shortReview || deck.retest);
  $("todayAgainBtn").hidden = !$("quickAgain").hidden;
  renderSummary();
  window.scrollTo(0, 0);
}

/* 덱 끝 요약(2026-12-11 UI-A) — 집계는 <deck-summary> 덩이. 사실만 적는다(칭찬 · 훈계 문구 · 이모지 없음). */
function renderSummary() {
  const items = deck.map((q, i) => ({ qid: q.id, objective: q.objective || null, answered: answers[i] != null, ok: answers[i] === q.answer - 1 }));
  let events = [], sched = {};
  try { if (typeof LEARN === "object") { events = LEARN.load() || []; sched = LEARN.schedule() || {}; } } catch (e) { events = []; sched = {}; }
  const S = deckSummary(items, events, sched, todayStr());
  const byId = {};
  deck.forEach((q) => { byId[q.id] = q; });
  const rate = S.n ? Math.round((S.ok / S.n) * 100) : 0;
  const time = S.msN ? ` · 걸린 시간 ${fmtDur(S.msSum)}${S.msN < S.n ? ` (시간 기록 ${S.msN}문항)` : ""}` : "";
  const skipped = deck.length - S.n;
  $("score").textContent = `정답 ${S.ok} / ${S.n} (${rate}%)${time}` + (skipped > 0 ? ` · 안 푼 문항 ${skipped}` : "");
  const qLine = (q) => `<div class="sum-q"><span class="muted">[${escapeHtml(subjKo(subjCanon(q)))}] #${escapeHtml(q.id)}</span> ${escapeHtml(String(q.question || "").trim().slice(0, 110))}`
    + `<div class="ans">정답 ${label(q.answer - 1, q)} ${escapeHtml((q.options || [])[q.answer - 1] || "")}</div></div>`;
  let h = `<p class="sum-sched">복습 예정: 내일까지 <b>${S.tomorrow}</b>개 · 이번 주(7일 안) <b>${S.week}</b>개</p>`;
  if (deck.bridge) {
    const session = deck.bridge;
    h += '<h3>공통 기전 · ' + escapeHtml(session.mechanism) + '</h3><ul>' +
      session.contrasts.map(row => '<li><b>' + escapeHtml(row.title) + '</b> · ' + escapeHtml(row.focus) + '</li>').join("") +
      '</ul><a href="constellation.html#scope=study&node=' + encodeURIComponent(session.anchor) + '">성좌 약점 지도 확인</a>';
  }
  if (S.confWrong.length) {
    h += `<p class="sum-conf"><b>확신하고 틀린 문항 ${S.confWrong.length}</b> — `
      + S.confWrong.map((id) => { const q = byId[id]; return `#${escapeHtml(id)}${q ? ` ${escapeHtml(subjKo(subjCanon(q)))}` : ""}`; }).join(" · ") + `</p>`;
  }
  if (!S.wrong) {
    h += `<p class="muted">이번 덱 오답 없음</p>`;
  } else {
    h += deck.bridge ? "<h3>틀린 문항 · 학습 목표별</h3>" : `<h3>틀린 문항 — 학습 목표별 (오답노트에 저장됨)</h3>`;
    h += S.groups.map((g) => {
      const c = g.objective && typeof LEARN === "object" && LEARN.concept ? LEARN.concept(g.objective) : null;
      const title = c ? c.title : g.objective ? `정리본 작성 대기 · ${g.objective}` : "학습 목표(정리본) 없음";
      const btn = c ? `<button type="button" class="small" data-sum-concept="${escapeHtml(g.objective)}">바로 복습</button>` : "";
      return `<div class="w sum-g"><div class="sum-gh"><span class="whead">${escapeHtml(title)}</span>`
        + `<span class="muted small">${g.qids.length}문항</span>${btn}</div>`
        + g.qids.map((id) => byId[id]).filter(Boolean).map(qLine).join("") + `</div>`;
    }).join("");
  }
  const wl = $("wrongList");
  wl.innerHTML = h;
  wl.querySelectorAll("button[data-sum-concept]").forEach((b) => {
    b.onclick = () => { hide($("result")); renderReview(b.getAttribute("data-sum-concept")); };   // 개념 복습 화면의 그 정리본(기존 길)
  });
}

/* ---------- 단일 문항(학습서 링크 ?q=<id> · 복습 목록) ---------- */
// 원래 덱과 진행 위치를 유지하는 짧은 후속 학습
async function openCauseStudy(route,q) {
  if (route === "clinical_sim" && window.MEDKOS_FEATURES?.ENABLE_CLINICAL_SIMULATOR) {
    window.open("constellation.html?resume=clinical&from=workup_order#scope=research","_blank","noopener");
    return;
  }
  const dlg = document.createElement("dialog");
  dlg.className = "mk-dialog";
  dlg.setAttribute("aria-label","오답 맞춤 복습");
  dlg.innerHTML = '<form method="dialog"><button>원래 문제로</button></form><div>불러오는 중…</div>';
  document.body.append(dlg);
  let clock;
  dlg.onclose = () => { clearInterval(clock); dlg.remove(); };
  dlg.showModal();
  const host = dlg.lastElementChild;
  const line = (tag,text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    host.append(node);
    return node;
  };
  try {
    const cid = q.objective;
    if (cid) await MEDKOS_LAZY.ensureConcept(cid);
    const c = LEARN.concept(cid);
    host.replaceChildren();
    if (route === "concept" || route === "clinical_sim") {
      if (route === "clinical_sim") line("p","시뮬레이터가 꺼져 있습니다.");
      if (c) LEARN.renderConcept(line("div",""),cid,null,null);
      else {
        line("p","연결된 정리본이 없습니다. 해설에서 근거를 다시 확인하세요.");
        line("a","관련 자료 검색").href = "search.html?q=" + encodeURIComponent(q.subject || "");
      }
      return;
    }
    if (route === "highlight_clues") {
      line("h3","발문의 핵심 소견 다시 보기");
      const stem = [q.vignette || q.stem,q.question].filter(Boolean).join("\n");
      const clues = (q.explanationItems || []).map(x => x.v).join(" ");
      const p = line("p","");
      for (const token of stem.split(/([\p{L}\p{N}.%/+-]+)/u)) {
        if (/\d/.test(token) || (token.length >= 3 && clues.includes(token))) {
          const m = document.createElement("mark"); m.textContent = token; p.append(m);
        } else p.append(token);
      }
      line("small","수치와 해설에 반복된 단어를 표시했습니다. 빠뜨린 조건을 짚어 보세요.");
      return;
    }
    const variants = (c?.variants || []).filter(v => !v.needs_human_review && v.id !== q.id && v.options)
      .sort((a,b) => Number(!!b.flip)-Number(!!a.flip))
      .map(v => fillVariant({id:v.id,objective:cid,isVariant:true,answer:v.answer},v));
    const checks = (c?.checks || []).map((_,i)=>LEARN.quizQuestion(c,i)).filter(v => v && v.id !== q.id);
    const bank = cid ? [...KMLE,...USMLE,...IMAGING].filter(v=>v.objective === cid && v.id !== q.id) : [];
    const timed = route === "timed_drill";
    const pool = timed ? [q,...bank] : route === "differential_quiz" ? [...checks,...variants] : variants;
    const drill = (pool.length ? pool : [...bank,...checks,q]).filter(v => v.id).slice(0,3);
    if (!pool.length) line("p","해당 유형의 검토된 문항이 없어 같은 목표를 다시 확인합니다.");
    if (!drill.length) { line("p","사용 가능한 문항이 없습니다."); return; }
    let i = 0;
    async function next() {
      const item = drill[i++];
      if (!item) { line("strong","집중 복습 완료"); return; }
      await MEDKOS_LAZY.ensureQ(item);
      if (!dlg.open) return;
      line("h3",i + "/" + drill.length + " · " + (timed ? "제한 시간 60초" : "조건을 비교하세요"));
      line("p",[item.vignette,item.question || item.stem].filter(Boolean).join("\n"));
      if (item.figureImg) line("div","").innerHTML = figureHtml(item);
      const area = line("div",""), counter = line("p","");
      const start = ANSWER_CLOCK.now();
      function finish(choice) {
        clearInterval(clock);
        for (const b of area.children) b.disabled = true;
        const ok = choice === item.answer-1;
        if (choice != null) {
          const sig = ANSWER_CLOCK.fields(start);
          if (item.isVariant) LEARN.onVariantAnswer(item,choice,ok,sig);
          else LEARN.onAnswer(item,choice,ok,"",sig);
        }
        counter.textContent = (choice == null ? "시간 종료" : ok ? "정답" : "다시 확인") + " · " + item.options[item.answer-1];
        for (const x of item.explanationItems || []) line("p",x.v);
        const button = line("button",i < drill.length ? "다음 문제" : "복습 마치기");
        button.onclick = () => { button.disabled = true; if (i === drill.length) dlg.close(); else next().catch(unavailable); };
        button.scrollIntoView({block:"nearest"});
      }
      item.options.forEach((value,j) => {
        const b = document.createElement("button"); b.textContent = value;
        b.className = "opt"; b.onclick = () => finish(j); area.append(b);
      });
      if (timed) clock = setInterval(() => {
        const left = 60 - Math.floor((ANSWER_CLOCK.now()-start)/1000);
        counter.textContent = left + "초";
        if (left <= 0) finish(null);
      },250);
    }
    await next();
  } catch (_) { unavailable(); }
  function unavailable() { line("p","문항 본문을 불러올 수 없습니다. 연결을 확인하세요."); }
}

function openSingleQuestion(id, retest = false) {
  // 고른 종목에서 먼저 찾는다 — 목록에서 연 문항 때문에 고른 종목이 바뀌지 않게
  const order = SEL.concat(DECK_ORDER.filter((d) => !has(d)));
  for (const e of order) {
    const q = DECKS[e].find((x) => x.id === id);
    if (!q) continue;
    if (!retest && !has(e)) { setSel([e]); onExamChange(); }
    deck = [q]; deck.retest = retest; pos = 0; correctCnt = 0; sessionWrong = []; answers = [];
    ["setup", "result", "wrongbook", "review", "analytics"].forEach((s) => { if ($(s)) hide($(s)); });
    show($("quiz"));
    renderQuestion();
    window.scrollTo(0, 0);
    return true;
  }
  alert(`문항 ${id} 을 찾지 못했습니다.`);
  return false;
}

/* ---------- 개념 복습 화면(복습 필요 · 복습 중 · 재확인 완료) ---------- */
// 첫 화면 버튼에 「오늘 다시 풀 것」 수를 붙인다(learn.js schedule — 2026-09-23)
function updateReviewBadge() {
  const b = $("reviewOpenBtn");
  if (!b || typeof LEARN !== "object" || !LEARN.dueKeys) return;
  let n = 0;
  try { n = LEARN.dueKeys().length; } catch (e) { n = 0; }
  b.textContent = n ? `개념 복습 · 오늘 다시 풀 것 ${n}` : "개념 복습";
  const tb = $("tabReviewN");                       // 좁은 화면 아래 탭의 배지
  if (tb) { tb.textContent = n > 99 ? "99+" : String(n); tb.classList.toggle("hidden", !n); }
  // 첫 화면 맨 위의 「오늘 다시 풀 것 N개 풀기」 — 예정일이 된 것이 있을 때만 보인다
  const d = $("dueStartBtn"), questions = new Map();
  if (d) {
    let m = 0;
    try { if (n) m = dueList(questions).length; } catch (e) { m = 0; }
    d.textContent = `복습만 풀기 (${m})`;
    d.classList.toggle("hidden", !m);
  }
  refreshQuickReview(d ? questions : null);
}
function conceptTransferHtml(c) {
  const basic = c.layer === "basic", rows = (basic ? c.supportsByTopic : c.crossTransfer) || [];
  if (!rows.length) return "";
  const note = (x) => `<a href="?concept=${encodeURIComponent(x.id)}">${escapeHtml(x.title)}</a>`;
  const href = "constellation.html#scope=research&mode=struct&node=" + encodeURIComponent(c.id);
  let body;
  if (basic) {
    body = rows.map((g) => `<div class="cn-transfer-item"><b>${escapeHtml(g.topic)} · ${g.items.length}개</b>`
      + g.items.map(note).join("") + "</div>").join("") +
      `<a class="cn-transfer-map" href="${href}">성좌에서 허브 보기 →</a>`;
  } else {
    body = rows.map((r) => {
      const chips = r.viaRoots.map((root) => "공통 기초 " + root.title);
      if (r.seeAlso) chips.push("관련 단원 직접 연결");
      if (r.sharedPapers) chips.push("공유 논문 " + r.sharedPapers + "편");
      if (r.sharedLenses.length) chips.push("공유 렌즈 " + r.sharedLenses.length + "개");
      chips.push(r.hops + "걸음");
      return `<div class="cn-transfer-item"><b>${escapeHtml(r.topic)} · 관련도 ${r.score.toFixed(2)}</b>` + note(r) +
        `<div>${chips.map((s) => `<span>${escapeHtml(s)}</span>`).join("")}</div>` +
        `<a class="cn-transfer-map" href="${href}&transfer=${encodeURIComponent(r.id)}">성좌에서 전달 경로 보기 →</a></div>`;
    }).join("");
  }
  return `<section class="cn-transfer"><h3>관련도·기초 기전으로 이어지는 다른 과목</h3>` + body + "</section>";
}

/* <short-review> — 예정일이 된 목표만 쓴다. 서로 다른 이유를 한 번씩 고르고 나머지는 원래 우선순위로 채운다. */
function shortReview(rows, questions) {
  const picks = [], seen = new Set();
  function add(match) {
    if (picks.length >= 3) return;
    const row = rows.find(r => r.due && match(r) && questions.has(r.s.key) && !seen.has(questions.get(r.s.key).id));
    if (!row) return;
    const q = questions.get(row.s.key);
    seen.add(q.id);
    picks.push({row,q});
  }
  add(r => r.s.reReviewReason);
  add(r => r.s.confWrong && r.s.status !== "done");
  add(r => r.days >= 30);
  add(r => r.repeat);
  for (let i=0; i<3; i++) add(() => true);
  return picks;
}
function shortVersion(q) {
  return q.qversion || (q.isVariant && q.created) || 1;
}
function validShortReview(saved, day, byId) {
  if (!saved || saved.day !== day || !Array.isArray(saved.ids) || !saved.ids.length || saved.ids.length > 3 ||
      new Set(saved.ids).size !== saved.ids.length || !Number.isInteger(saved.pos) || saved.pos < 0 || saved.pos >= saved.ids.length ||
      !Array.isArray(saved.versions) || !Array.isArray(saved.answers) || saved.answers.length > saved.ids.length) return false;
  return saved.ids.every((id,i) => {
    const q = byId.get(id), a = saved.answers[i];
    return q && shortVersion(q) === saved.versions[i] &&
      (a == null || (Number.isInteger(a) && a >= 0 && a < (q.options?.length || 5)));
  });
}
/* </short-review> */

// 짧은 복습은 같은 탭에서만 이어 풀고, 종목별로 동기화하는 긴 세션을 덮어쓰지 않는다.
const SHORT_KEY = "medkos_short_review";
function shortPlan(questions) {
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem(SHORT_KEY)); } catch (_) {}
  if (saved) {
    const byId = new Map([...KMLE,...USMLE,...IMAGING,...VARIANT].map(q => [q.id,q]));
    if (validShortReview(saved,todayStr(),byId)) return {saved, list:saved.ids.map(id => byId.get(id))};
    try { sessionStorage.removeItem(SHORT_KEY); } catch (_) {}
  }
  const rows = LEARN.recallList();
  if (!rows.some(r => r.due)) return {list:[]};
  if (!questions) { questions = new Map(); dueList(questions); }
  const picks = shortReview(rows,questions);
  return {list:picks.map(p => p.q), picks};
}
function refreshQuickReview(questions) {
  const home = $("quickHome"), panel = $("quickPlan");
  if (!home || !panel) return;
  const plan = shortPlan(questions), count = plan.list.length;
  const rows = LEARN.recallList(), due = rows.filter(r => r.due).length;
  const pending = rows.filter(r => r.s.status !== "done" && (r.marked || r.repeat)).length;
  home.hidden = !count && !pending && !due;
  panel.hidden = !count;
  $("quickList").textContent = due ? "오늘 복습 " + due + "개" : pending ? "다시 볼 개념 " + pending + "개" : "개념 복습";
  const label = plan.saved ? "이어서 풀기 " + (plan.saved.pos+1) + "/" + count : count + "문항 먼저 풀기";
  for (const b of document.querySelectorAll("[data-short-review]")) {
    b.textContent = label;
    b.hidden = !count;
    b.onclick = beginShortReview;
  }
  if (count) {
    const reasons = (plan.picks || []).map(({row:r}) => r.s.reReviewReason ? "내용 변경" :
      r.s.confWrong && r.s.status !== "done" ? "확신한 오답" : r.days >= 30 ? "30일 이상 밀림" :
      r.repeat ? "다시 확인" : "복습일 도래");
    panel.querySelector("p").textContent = plan.saved ? "이 탭에서 풀던 문항이 있습니다." :
      "선정 이유 · " + [...new Set(reasons)].join(" · ");
  }
}
function beginShortReview() {
  const {saved,list} = shortPlan();
  if (!list.length) { renderReview(); return; }
  deck = list;
  deck.shortReview = true;
  deckTrack = {};
  hide($("review"));
  if (saved) { restoreDeck(saved); window.scrollTo(0,0); }
  else beginDeck();
}

function renderReview(openConcept) {
  ["setup", "quiz", "result", "wrongbook", "analytics"].forEach((s) => { if ($(s)) hide($(s)); });
  show($("review"));
  if (typeof LEARN !== "object") { $("rvList").textContent = "학습 흐름 스크립트를 불러오지 못했습니다."; return; }
  $("rvConcept").hidden = !openConcept;
  if (!openConcept) $("rvConcept").replaceChildren();
  LEARN.renderReviewList($("rvList"));
  if (openConcept) {
    const box = $("rvConcept");
    LEARN.renderConcept(box, openConcept, null, null);
    box.hidden = false;
  }
  window.scrollTo(0, 0);
}

/* ---------- 학습·약점 분석 대시보드 ---------- */
function matchSubjectOption(subj) {
  const sel = $("subject");
  if (!sel || !subj) return "";
  const opts = [...sel.options].map((o) => o.value);
  if (opts.includes(subj)) return subj;
  const key = subjCanonRaw(subj, "");            // 옛 링크의 한글 과목 이름(「순환기」)도 받는다
  return opts.includes(key) ? key : "";
}
function renderAnalytics() {
  ["setup", "quiz", "result", "wrongbook", "review"].forEach((s) => { if ($(s)) hide($(s)); });
  show($("analytics"));
  if (window.MEDKOS_WEEKLY) MEDKOS_WEEKLY.mount();   // 주간 리포트(weekly.js) — 맨 위 한 구역
  const body = $("anBody");
  if (!body) return;
  if (typeof MEDKOS_ANALYTICS !== "object" || !MEDKOS_ANALYTICS.render) {
    body.innerHTML = '<p class="muted">분석 모듈(analytics.js)을 불러오지 못했습니다.</p>';
    return;
  }
  // 소화율 카드용 문항 목록(글 · 영상 한 번씩, 과목 열쇠 = subjCanon)
  const seenQ = new Set(), questions = [];
  [KMLE, USMLE, IMAGING].forEach((arr) => arr.forEach((q) => {
    if (q && q.id && !seenQ.has(q.id)) { seenQ.add(q.id); questions.push({ id: q.id, subj: subjCanon(q), created: q.created || "" }); }
  }));
  MEDKOS_ANALYTICS.render(body, {
    weights: currentWeights(),
    qmeta: kmleMeta(),
    questions,
    subjName: subjBoth,
    onPickSubject: (subj) => {
      setSel(["kmle"]);
      $("mode").value = "unsolved";
      onExamChange();
      let matched = matchSubjectOption(subj);
      if (matched) $("subject").value = matched;
      updateQList();
      if (!currentList().length) {
        $("mode").value = "all";
        onModeChange();
        matched = matchSubjectOption(subj);
        if (matched) $("subject").value = matched;
        updateQList();
      }
      if (currentList().length) startQuiz();
      else { hide($("analytics")); show($("setup")); onModeChange(); }
    },
  });
  window.scrollTo(0, 0);
}

/* ---------- 오답노트 화면 ---------- */
function renderWrongbook() {
  hide($("setup")); hide($("quiz")); hide($("result"));
  if ($("analytics")) hide($("analytics"));
  show($("wrongbook"));
  const map = deckWrong();
  const items = Object.values(map);
  $("wbCount").textContent = `(${examName()} · ${items.length}개)`;
  const list = $("wbList");
  if (items.length === 0) { list.innerHTML = `<p class="muted">저장된 오답이 없습니다.</p>`; return; }
  // 과목 열쇠로 묶는다 — 저장된 오답에는 kmleTopic 이 없어 문항에서 찾고, 번들에서 빠진 옛 문항은 이름만 옮긴다
  const qById = {};
  [].concat(KMLE, USMLE, IMAGING).forEach((q) => { if (q && q.id && !qById[q.id]) qById[q.id] = q; });
  const bySub = {};
  items.forEach((w) => {
    const k = subjKo(qById[w.id] ? subjCanon(qById[w.id]) : subjCanonRaw(w.subject, ""));
    (bySub[k] = bySub[k] || []).push(w);
  });
  list.innerHTML = Object.keys(bySub).sort((a, b) => a.localeCompare(b, "ko")).map((sub) => {
    const rows = bySub[sub].map((w) => `<div class="w">
      <div class="whead">#${escapeHtml(w.id)} <span class="muted">${SEL.length > 1 ? escapeHtml(examName(w.exam)) + " · " : ""}${w.step ? w.step + " · " : ""}${w.style === "usmle_style" ? "USMLE형 · " : w.style === "kmle_style" ? "국시형 · " : ""}${escapeHtml(w.type || "")} · ${w.date}${w.device && w.device !== SYNC.device ? " · " + escapeHtml(w.device) : ""}</span></div>
      <div class="wmeta">${escapeHtml(w.question)}</div>
      <div class="mine">내 선택 ${label(w.chosen, w)} ${escapeHtml(w.chosenText)}</div>
      <div class="ans">정답 ${label(w.answer, w)} ${escapeHtml(w.answerText)}</div>
      ${w.coreNote ? `<div class="wmeta">핵심: ${escapeHtml(w.coreNote)}</div>` : ""}
      ${w.note ? `<div class="wnote">✍ ${escapeHtml(w.note)}</div>` : ""}
      <button data-note="${escapeHtml(w.id)}" data-ex="${escapeHtml(w.exam || storeExam())}">${w.note ? "메모 수정" : "틀린 이유 메모"}</button>
      <button data-del="${escapeHtml(w.id)}" data-ex="${escapeHtml(w.exam || storeExam())}">이 오답 삭제</button>
    </div>`).join("");
    return `<h3>${escapeHtml(sub)} (${bySub[sub].length})</h3>` + rows;
  }).join("");
  list.querySelectorAll("button[data-del]").forEach((b) => {
    b.onclick = () => { removeWrong(b.getAttribute("data-del"), b.getAttribute("data-ex")); renderWrongbook(); updateWrongCount(); };
  });
  list.querySelectorAll("button[data-note]").forEach((b) => {
    b.onclick = () => {
      const id = b.getAttribute("data-note"), ex = b.getAttribute("data-ex");
      const cur = (loadWrong(ex)[id] || {}).note || "";
      const v = prompt("틀린 이유 / 기억할 것 (비우면 삭제)", cur);
      if (v === null) return;
      setWrongNote(id, v.trim(), ex);
      renderWrongbook();
    };
  });
  // 오답마다 「✍ 필기」 — 펜슬로 쓰는 필기장(ink.js). 없으면(옛 캐시) 단추만 안 보인다.
  if (typeof MEDKOS_INK === "object" && MEDKOS_INK.decorate) MEDKOS_INK.decorate(list);
}

/* ---------- 내보내기 ---------- */
function download(filename, text, mime) {
  const blob = new Blob([text], { type: (mime || "text/plain") + ";charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

function exportMarkdown() {
  const items = Object.values(deckWrong());
  if (items.length === 0) { alert("저장된 오답이 없습니다."); return; }
  const bySub = {};
  items.forEach((w) => { (bySub[w.subject] = bySub[w.subject] || []).push(w); });
  let md = `# ${examName()} 오답노트 (웹 퀴즈 내보내기 · ${todayStr()})\n\n총 ${items.length}개\n`;
  Object.keys(bySub).forEach((sub) => {
    md += `\n## ${sub} (${bySub[sub].length})\n`;
    bySub[sub].forEach((w, i) => {
      md += `\n### ${i + 1}. #${w.id} ${w.step ? w.step + " · " : ""}${w.type || ""}\n\n`;
      md += `| 항목 | 내용 |\n|------|------|\n`;
      md += `| 기록일 | ${w.date} |\n`;
      md += `| 문항 | ${w.question} |\n`;
      md += `| 내가 고른 답 | ${label(w.chosen, w)} ${w.chosenText} |\n`;
      md += `| 정답 | ${label(w.answer, w)} ${w.answerText} |\n`;
      if (w.coreNote) md += `| 핵심 정리 | ${w.coreNote} |\n`;
      md += `| 출처 | ${w.source} |\n`;
      md += `| 틀린 이유(직접 작성) | ${w.note || ""} |\n`;
      md += `| 복습 예정일(직접 작성) |  |\n`;
    });
  });
  download(`오답노트_${SEL.join("+")}_${todayStr()}.md`, md, "text/markdown");
}

function exportCsv() {
  const items = Object.values(deckWrong());
  if (items.length === 0) { alert("저장된 오답이 없습니다."); return; }
  const esc = (s) => `"${String(s == null ? "" : s).replace(/"/g, '""')}"`;
  const head = ["id", "시험", "step", "과목", "유형", "기록일", "문항", "내가고른답", "정답", "출처", "메모"];
  const rows = items.map((w) => [
    w.id, examName(w.exam || exam()), w.step || "", w.subject, w.type, w.date, w.question,
    label(w.chosen, w) + " " + w.chosenText,
    label(w.answer, w) + " " + w.answerText,
    w.source, w.note || "",
  ].map(esc).join(","));
  download(`오답노트_${SEL.join("+")}_${todayStr()}.csv`, "﻿" + head.join(",") + "\n" + rows.join("\n"), "text/csv");
}

/* ---------- 유틸 ---------- */
function escapeHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function updateWrongCount() {
  const n = Object.keys(deckWrong()).length;
  $("wrongCount").textContent = n ? `현재 ${examName()} 오답노트에 ${n}개 저장됨` : "";
}

function populateSubjects(list) {
  const sel = $("subject");
  sel.innerHTML = "";
  const optAll = document.createElement("option");
  optAll.value = "__ALL__";
  optAll.textContent = `전체 (${list.length})`;
  sel.appendChild(optAll);
  // 과목 열쇠(영어)로 묶어 한 과가 한 줄만 나오게 — 순서는 한글 이름 가나다순(날마다 자리가 바뀌지 않게)
  const cnt = {};
  list.forEach((q) => { const k = subjCanon(q); cnt[k] = (cnt[k] || 0) + 1; });
  Object.keys(cnt).sort((a, b) => subjKo(a).localeCompare(subjKo(b), "ko")).forEach((k) => {
    const o = document.createElement("option");
    o.value = k; o.textContent = `${subjBoth(k)} (${cnt[k]})`;
    sel.appendChild(o);
  });
}

// 기간 입력의 선택 가능 범위(min/max)를 갱신하고, 비어있거나 force면 전체범위로 채운다.
function setRangeDefaults(base, force) {
  const f = $("rangeFrom"), t = $("rangeTo");
  if (!f || !t) return;
  const lo = minCreated(base), hi = latestCreated(base);
  f.min = lo; f.max = hi; t.min = lo; t.max = hi;
  if (force || !f.value) f.value = lo;
  if (force || !t.value) t.value = hi;
}

// 종목 칩 — 눌림 상태, 그리고 (mode 가 주어지면) 그 학습 구역에서 각 종목만 골랐을 때 풀 문항 수
function renderChips(mode, ctx) {
  const box = $("deckChips");
  if (!box) return;
  box.querySelectorAll("button[data-deck]").forEach((b) => {
    const d = b.getAttribute("data-deck");
    b.setAttribute("aria-pressed", has(d) ? "true" : "false");
    const c = b.querySelector(".cnt");
    if (c && mode && ctx) c.textContent = String(modeListOf(deckList(d), mode, ctx).length);
  });
  const all = box.querySelector("button[data-deck-all]");
  if (all) all.setAttribute("aria-pressed", SEL.length === DECK_ORDER.length ? "true" : "false");
}
function datesLabel(list) {
  const dates = [...new Set(list.map((q) => q.created).filter(Boolean))].sort();
  return dates.length > 1 ? `${dates[0]}~${dates[dates.length - 1]}` : (dates[0] || "");
}

function onModeChange() {
  const mode = $("mode").value;
  const base = baseList();
  $("rangeRow").style.display = mode === "range" ? "" : "none";
  if (mode === "range") setRangeDefaults(base, false);
  const ctx = modeCtx(mode);
  const list = modeList(mode, ctx);
  const prevSubj = $("subject").value;
  populateSubjects(list);
  if (prevSubj && [...$("subject").options].some((o) => o.value === prevSubj)) $("subject").value = prevSubj;
  renderChips(mode, ctx);

  const n = list.length;
  const stepTxt = has("usmle") && $("step").value !== "__ALL__" ? ` [USMLE ${$("step").value}]` : "";
  const names = examName() + stepTxt;
  let hint = "";
  if (mode === "latest") {
    const fd = datesLabel(list);
    const label = isEcg() ? `오늘의 심전도(${fd})` : isImaging() ? `오늘의 영상 세트(${fd})` : `최신 세트(${fd})`;
    const u = list.filter((q) => !ctx.solved.has(q.id)).length;
    const latestImg = !has("imaging") && !has("ecg") ? list.filter((q) => q.exam === "imaging").length : 0;
    const imgNote = latestImg ? ` 이 중 ${latestImg}개는 그날 영상 세트에서 온 문항입니다.` : "";
    hint = `${isImaging() ? "" : names + " "}${label} ${n}개 — 안 푼 ${u}개 · 푼 ${n - u}개.${imgNote}`
      + (n && !u ? " 이 세트는 다 풀었습니다. 「안 푼 문항」으로 이어서 풀 수 있습니다."
                 : " 새 세트가 나오면 자동으로 그 세트로 바뀝니다.");
  } else if (mode === "range") {
    hint = `${ctx.lo} ~ ${ctx.hi} 사이에 만든 ${names} ${n}개를 풉니다.`;
  } else if (mode === "all") {
    hint = `${names} 누적 ${n}개 전체(또는 선택 과목)를 풉니다.`;
  } else if (mode === "due") {
    hint = `복습 예정일이 된 학습 목표 ${n}개 — 목표마다 한 문항(안 푼 변형 → 같은 목표의 다른 문항 → 틀린 문항 순)을 오래 밀린 것부터 풉니다. `
      + "종목 선택과 무관하게 전부 모읍니다(칩 숫자는 그 종목에 속한 수). 예정일 뒤에 맞히면 다음 간격으로 넘어가고, 틀리면 내일 다시 나옵니다.";
  } else if (mode === "review") {
    hint = `${names} 오답노트에 쌓인 ${n}개만 다시 풉니다.`
      + (has("variant") ? " 변형 문제는 마지막으로 풀었을 때 틀린 것이 들어갑니다." : "");
  } else if (mode === "unsolved") {
    hint = `${names} 누적 ${base.length}개 중 아직 안 푼 ${n}개를 풉니다. 칩의 숫자는 종목별 안 푼 수입니다.`;
  } else if (mode === "solved") {
    hint = `${names}에서 이미 푼 ${n}개(맞힌 것 포함)를 다시 풉니다.`;
  } else if (mode === "today") {
    let plan = [];
    try { plan = todayDeck(currentList(ctx), ctx.solved); } catch (e) { plan = []; }
    const c = todayCounts(plan);
    hint = `오늘의 학습 ${plan.length}문항(약 ${todayMinutes()}분) — 복습 ${c.due}` + (c.keep ? ` · 다시 확인 ${c.keep}` : "")
      + (c.focus ? ` · 집중 ${c.focus}` : "") + ` · 🎯 약점 ${c.weak} · ⚖️ 기본 ${c.base}. `
      + `복습은 예정일이 된 것을 오래 밀린 순으로 덱의 40 % 까지, 나머지는 ${names} 안 푼 ${n}개에서 두 칸으로 엮습니다`
      + (c.focus ? "(새 문항 자리의 절반은 지금 집중하는 과목에서)" : "") + ". "
      + "분량은 위 카드의 10 · 20 · 30분으로 바꿉니다. 순서가 설계라 「문항 순서 섞기」는 적용하지 않습니다.";
  } else if (TRACK_MODES.includes(mode)) {
    const W = window.MEDKOS_WEIGHTS;
    hint = (mode === "mix"
      ? `${names} 안 푼 ${n}개를 🎯 약점 칸 4 : ⚖️ 기본 칸 6 으로 섞어 풉니다. 약점 칸은 약한 과목 · 판단 단계(치료 · 다음 처치)를 더 자주, 기본 칸은 과목을 고르게 냅니다.`
      : `${names} 안 푼 ${n}개를 약한 과목 · 판단 단계부터(가중 무작위) 풉니다.`)
      + (W && W.source ? ` 가중치 근거: ${W.source}.` : " 가중치 파일이 없어 고르게 냅니다.")
      + " 순서가 설계라 「문항 순서 섞기」는 적용하지 않습니다.";
  }
  // 영상 세트 문항은 그 형식(국시형·USMLE형)의 KMLE·USMLE 덱에도 들어 있어 칩 숫자의 합이 총수보다 클 수 있다
  if (SEL.length > 1 && mode !== "due") {
    const sum = SEL.reduce((a, d) => a + modeListOf(deckList(d), mode, ctx).length, 0);
    if (sum > n) hint += " (영상 세트 문항은 KMLE·USMLE 칩에도 함께 세어지지만, 풀 때는 한 번만 나옵니다.)";
  }
  $("modeHint").textContent = hint;
  const ts = $("trackStats");
  if (ts) {
    const txt = trackStatsText();
    ts.textContent = txt;
    ts.classList.toggle("hidden", !(txt && (mode === "today" || TRACK_MODES.includes(mode) || BALANCED_MODES.includes(mode))));
  }
  renderToday();
  const basis = $("solvedBasis");
  if (basis) basis.classList.toggle("hidden", !(mode === "unsolved" || mode === "solved" || mode === "latest"));
  updateQList();
}

/* 지금 설정으로 풀 문항 목록(접어 둠) — 열 때만 그린다. 상태 표시: 안 품 · 푼 것 · 오답 */
const QLIST_MAX = 200;
function updateQList() {
  const box = $("qlist");
  if (!box) return;
  const ctx = { wrong: wrongIds(), solved: solvedIds() };
  const list = orderedList(ctx.solved);          // 섞기를 끄고 풀 때의 순서 그대로
  $("qlistSum").textContent = `문항 목록 보기 (${list.length})`;
  if (box.open) renderQList(list, ctx);
}
function deckLabelOf(q) {
  if (q.isVariant) return "변형";
  if (q.src === "imaging") return String(q.modality || "").toUpperCase() === "ECG" ? "심전도" : "영상";
  return EXAM_NAME[q.src] || "";
}
function renderQList(list, ctx) {
  const body = $("qlistBody");
  body.innerHTML = "";
  if (!list.length) { body.innerHTML = '<p class="muted">문항이 없습니다.</p>'; return; }
  const ol = document.createElement("ol");
  ol.className = "qlist";
  list.slice(0, QLIST_MAX).forEach((q) => {
    const st = ctx.wrong.has(q.id) ? ["w", "오답"] : ctx.solved.has(q.id) ? ["s", "푼 것"] : ["u", "안 품"];
    const text = String(q.vignette || q.question || q.conceptTitle || "").replace(/\s+/g, " ").trim();   // 본문 조각 전에는 발문(question)
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ql-item";
    b.innerHTML = `<span class="ql-st ${st[0]}">${st[1]}</span>`
      + `<span class="ql-meta">${escapeHtml(deckLabelOf(q))} · ${escapeHtml(subjKo(subjCanon(q)))}${q.created ? " · " + escapeHtml(q.created) : ""}</span>`
      + `<span class="ql-q">${escapeHtml(text.length > 70 ? text.slice(0, 70) + "…" : text)}</span>`;
    b.onclick = () => openSingleQuestion(q.id);
    li.appendChild(b);
    ol.appendChild(li);
  });
  body.appendChild(ol);
  if (list.length > QLIST_MAX) {
    body.insertAdjacentHTML("beforeend", `<p class="muted small">앞 ${QLIST_MAX}개만 보입니다 — 과목을 고르면 좁혀집니다.</p>`);
  }
}

function onExamChange() {
  $("stepRow").style.display = has("usmle") ? "" : "none";
  $("styleRow").style.display = has("imaging") || has("ecg") ? "" : "none";
  // 시험이 바뀌면 사용 가능한 날짜 범위도 달라지므로 기간 입력을 새 전체범위로 리셋한다.
  setRangeDefaults(baseList(), true);
  onModeChange();
  updateWrongCount();
  if (SYNC.available !== false) syncAll(true);
}

// 홈 화면 바로가기(manifest shortcuts)·링크의 ?exam=imaging&mode=latest 를 초기 상태에 반영.
function applyQueryParams() {
  const p = new URLSearchParams(location.search);
  const e = p.get("exam");
  if (e && DECKS[e]) setSel([e]);
  const m = p.get("mode");
  if (m && [...$("mode").options].some((o) => o.value === m)) $("mode").value = m;
  return { bridge: p.get("bridge_quiz"), cluster: p.get("cluster_review"), start: p.get("start") === "1", q: p.get("q") || "", concept: p.get("concept") || "", view: p.get("view") || "", subject: p.get("subject") || "" };
}

/* ---------- 초기화 ---------- */
function init() {
  if (KMLE.length === 0 && USMLE.length === 0 && IMAGING.length === 0) {
    document.body.insertAdjacentHTML("beforeend",
      '<p style="max-width:820px;margin:16px auto;color:var(--bad-ink)">문항 데이터를 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침하세요(문항 조각 q/*.js).</p>');
    return;
  }
  const qp = applyQueryParams();
  renderChips();
  if (!$("deckChips")) throw new Error("index.html 이 옛 버전입니다(종목 칩 없음)");
  $("deckChips").querySelectorAll("button[data-deck]").forEach((b) => {
    b.onclick = () => {
      const d = b.getAttribute("data-deck");
      const next = has(d) ? SEL.filter((x) => x !== d) : SEL.concat([d]);
      if (!next.length) return;              // 하나는 남긴다
      setSel(next); onExamChange();
    };
  });
  const allChip = $("deckChips").querySelector("button[data-deck-all]");
  if (allChip) allChip.onclick = () => { setSel(DECK_ORDER); onExamChange(); };
  if ($("qlist")) $("qlist").addEventListener("toggle", updateQList);
  $("subject").onchange = updateQList;
  $("step").onchange = onModeChange;
  $("style").onchange = onModeChange;
  if ($("imgOnly")) $("imgOnly").onchange = onModeChange;
  $("mode").onchange = onModeChange;
  if ($("rangeFrom")) $("rangeFrom").onchange = onModeChange;
  if ($("rangeTo")) $("rangeTo").onchange = onModeChange;
  onExamChange();
  if (qp.subject) {
    const matched = matchSubjectOption(qp.subject);
    if (matched) { $("subject").value = matched; updateQList(); }
  }

  $("startBtn").onclick = startQuiz;
  drawSessions = MEDKOS_SESSIONS.home(resumeSession);
  $("resumeBtn").onclick = resumeQuiz;
  $("viewWrongBtn").onclick = renderWrongbook;
  $("nextBtn").onclick = nextQuestion;
  $("prevBtn").onclick = prevQuestion;
  $("quitBtn").onclick = pauseQuiz;
  $("restartBtn").onclick = () => { hide($("result")); show($("setup")); onModeChange(); updateWrongCount(); refreshResume(); };
  refreshResume();
  if ($("reviewBtn")) $("reviewBtn").onclick = () => { $("mode").value = "review"; hide($("result")); startQuiz(); };
  if ($("todayAgainBtn")) $("todayAgainBtn").onclick = startToday;   // 같은 분량(고른 시간)의 새 덱
  document.addEventListener("keydown", onQuickKey);
  bindTabbar();
  if ($("dueStartBtn")) $("dueStartBtn").onclick = () => { $("mode").value = "due"; onModeChange(); startQuiz(); };
  document.querySelectorAll("[data-backlog]").forEach(b => b.onclick = () => {
    backlogMode = b.dataset.backlog;
    try { localStorage.setItem(BACKLOG_KEY,backlogMode); } catch (e) { /* 이 세션에만 적용 */ }
    onModeChange();
  });
  if ($("todayStartBtn")) $("todayStartBtn").onclick = startToday;
  if ($("todayBox")) $("todayBox").querySelectorAll("button[data-min]").forEach((b) => {
    b.onclick = () => {
      try { localStorage.setItem(TODAY_KEY, b.getAttribute("data-min")); } catch (e) { /* 저장 불가 — 이번 화면만 */ }
      onModeChange();
    };
  });
  if ($("todayKeep")) $("todayKeep").onchange = () => {
    try {
      if ($("todayKeep").checked) localStorage.setItem(KEEP_KEY, "1"); else localStorage.removeItem(KEEP_KEY);
    } catch (e) { /* 저장 불가 — 이번 화면만 */ }
    onModeChange();
  };
  $("backBtn").onclick = () => { hide($("wrongbook")); show($("setup")); onModeChange(); updateWrongCount(); };
  $("exportMdBtn").onclick = exportMarkdown;
  $("exportCsvBtn").onclick = exportCsv;
  $("clearBtn").onclick = () => {
    if (confirm(`${examName()} 오답노트를 모두 비웁니다. 계속할까요?`)) {
      const t = nowIso();
      SEL.forEach((d) => {                     // 심전도만 골랐으면 다른 영상 오답은 남긴다
        const gone = Object.keys(deckWrongOf(d));
        if (!gone.length) return;
        const rm = loadRemoved(d); gone.forEach((id) => { rm[id] = t; }); saveRemoved(rm, d);
        const m = loadWrong(d); gone.forEach((id) => delete m[id]); saveWrong(m, d);
      });
      renderWrongbook(); updateWrongCount(); scheduleSync();
    }
  };
  if ($("syncBtn")) $("syncBtn").onclick = async () => {
    if (typeof LEARN === "object") await LEARN.syncLearning(false);   // 학습 기록(정리본 큐의 원천)도 함께 보낸다
    if (typeof MEDKOS_TRACKS_SYNC === "object") MEDKOS_TRACKS_SYNC.sync(true);
    syncAll(false);
  };
  document.addEventListener("medkos:tracks-sync", (e) => {
    if (e && e.detail && e.detail.changed) renderExtTracks();
  });
  if ($("syncKey")) {
    $("syncKey").value = syncKey();
    $("syncKey").onchange = () => onSyncKeyChange($("syncKey").value);
  }
  if ($("syncLinkBtn")) $("syncLinkBtn").onclick = shareSyncLink;
  if ($("syncNeedKeyBtn")) $("syncNeedKeyBtn").onclick = () => {
    const d = document.querySelector(".syncopts"); if (d) d.open = true;
    if ($("syncKey")) $("syncKey").focus();
  };
  if (typeof MEDKOS_SYNC === "object" && MEDKOS_SYNC.captured) setSyncStatus("☁ 연결 링크의 동기화 키를 이 기기에 저장했습니다 — 기록을 올립니다…", "ok");
  describeAuth();
  checkSyncAuth();
  updateWrongCount();
  window.addEventListener("online", () => { if (SYNC.available !== false) syncAll(true); });
  // 핸드폰 앱은 닫히지 않고 백그라운드에서 돌아온다 — 돌아올 때마다 한 번 맞춘다(2026-09-22)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { flushOnHide(); return; }                // 가려지면 모아 둔 오답만 바로
    if (SYNC.available !== false) syncAll(true);
  });
  // 학습 기록 저장소(learn-store.js)가 늦게 열리거나(첫 그림 뒤) 저장에 실패하면 — 수를 다시 세고 경고를 띄운다
  document.addEventListener("medkos:learn-store", (ev) => {
    renderStoreWarn();
    const w = ev && ev.detail && ev.detail.what;
    if ((w === "loaded" || w === "merge") && $("setup") && !$("setup").classList.contains("hidden")) {
      clearTimeout(SYNC.redraw);
      SYNC.redraw = setTimeout(() => { onModeChange(); updateReviewBadge(); window.MEDKOS_BRIEFING?.refresh(); }, 200);
    }
  });
  renderStoreWarn();
  $("quickList").onclick = $("quickAgain").onclick = () => renderReview();
  if ($("reviewOpenBtn")) $("reviewOpenBtn").onclick = () => renderReview();
  if ($("rvBackBtn")) $("rvBackBtn").onclick = showHome;
  if ($("analyticsOpenBtn")) $("analyticsOpenBtn").onclick = () => renderAnalytics();
  if ($("anBackBtn")) $("anBackBtn").onclick = () => { hide($("analytics")); show($("setup")); onModeChange(); };
  updateReviewBadge();
  if ($("rvExportBtn")) $("rvExportBtn").onclick = () => LEARN.exportJson();
  if ($("rvImportFile")) $("rvImportFile").onchange = (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    LEARN.importJson(f, (n) => { alert(n < 0 ? "읽을 수 없는 파일입니다." : `기록 ${n}건을 합쳤습니다(기존 기록은 그대로).`); renderReview(); });
    ev.target.value = "";
  };
  // 다른 기기의 풀이 기록이 들어오면 「안 푼 문항」 수를 다시 센다
  if (typeof LEARN === "object") Promise.resolve(LEARN.syncLearning(true)).then(() => {
    if (!$("setup").classList.contains("hidden")) onModeChange();
  }).catch(() => {});
  if (qp.bridge && bridgeEnabled()) startBridgeQuiz(qp.bridge);
  else if (qp.cluster) startClusterReview(qp.cluster);
  else if (qp.q) openSingleQuestion(qp.q, qp.view === "review");
  else if (qp.concept) renderReview(qp.concept);
  else if (qp.view === "wrong") renderWrongbook();      // 홈 화면 바로가기 「오답노트 필기」
  else if (qp.view === "analytics") renderAnalytics();
  else if (qp.view === "review") renderReview();
  else if (qp.start) startQuiz();
}

/* 시작이 실패하면(주로 브라우저 캐시 때문에 index.html 과 스크립트 버전이 어긋날 때 — 2026-11-02 칩·과목이 멈춘 화면)
   캐시를 비우고 스크립트를 서버에서 다시 받아 한 번만 새로 연다. 그래도 안 되면 멈춘 화면 대신 안내를 띄운다. */
const RELOAD_ONCE = "medkos_reload_once";
function recoverFromBrokenStart(err) {
  try { console.error(err); } catch (e) { /* 무시 */ }
  let tried = false;
  try { tried = sessionStorage.getItem(RELOAD_ONCE) === "1"; sessionStorage.setItem(RELOAD_ONCE, "1"); } catch (e) { tried = true; }
  if (!tried) {
    const urls = [...document.scripts].map((s) => s.src)
      .concat([...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href))
      .filter((u) => u && u.indexOf(location.origin) === 0 && !/questions|concepts|\/q\//.test(u));
    const clear = window.caches && caches.keys
      ? caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))) : Promise.resolve();
    clear.catch(() => {})
      .then(() => Promise.all(urls.map((u) => fetch(u, { cache: "reload" }).catch(() => null))))
      .then(() => location.reload(), () => location.reload());
    return;
  }
  const box = document.createElement("div");
  box.className = "syncwarn";
  box.setAttribute("role", "alert");
  box.innerHTML = "<p>화면을 불러오지 못했습니다. 잠시 뒤 새로고침하거나, PC 는 Ctrl+Shift+R(맥은 Cmd+Shift+R)로 다시 여세요.</p>"
    + `<p class="muted small">${escapeHtml(String((err && err.message) || err))}</p>`;
  const b = document.createElement("button");
  b.className = "small";
  b.textContent = "새로고침";
  b.onclick = () => { try { sessionStorage.removeItem(RELOAD_ONCE); } catch (e) { /* 무시 */ } location.reload(); };
  box.appendChild(b);
  const at = $("setup") || document.body;
  at.insertBefore(box, at.firstChild);
}
/* 부팅 순서(2026-12-11): 학습 기록이 IndexedDB 로 옮겨 가서(learn-store.js) 첫 그림 전에 그것을 기다린다 —
   안 기다리면 「안 푼 문항」 · 복습 예정 수가 빈 기록으로 한 번 그려진다. 저장소가 늦으면 BOOT_WAIT 뒤 있는 것으로 그리고,
   열리면 medkos:learn-store 사건으로 다시 센다(init 의 듣기). */
const BOOT_WAIT = 4000;
function whenLearnReady() {
  const r = typeof LEARN === "object" && LEARN.ready && typeof LEARN.ready.then === "function" ? LEARN.ready : null;
  if (!r) return Promise.resolve();
  return Promise.race([r, new Promise((res) => setTimeout(res, BOOT_WAIT))]).catch(() => {});
}
document.addEventListener("DOMContentLoaded", () => {
  whenLearnReady().then(() => {
    try {
      init();
      try { sessionStorage.removeItem(RELOAD_ONCE); } catch (e) { /* 무시 */ }
    } catch (err) {
      recoverFromBrokenStart(err);
    }
  });
});
if (window.MEDKOS_BRIEFING) MEDKOS_BRIEFING.init();
