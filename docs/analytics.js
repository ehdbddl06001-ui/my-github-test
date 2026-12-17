/* MedKOS 실시간 약점 가중치 · 학습 분석 대시보드 (docs/analytics.js)
   index.html(「📊 학습·약점 분석」 화면)과 search.html(대시보드) 공용.
   외부 라이브러리 없이 순수 JS + CSS 변수만 사용(오프라인 · 라이트/다크 테마 대응).
   데이터 원천(읽기 전용): window.MEDKOS_WEIGHTS, localStorage.medkos_learning_events, wrong_*, LEARN. */
(function () {
  "use strict";

  const TOPIC_KO = {
    "Cardiology": "순환기", "Pulmonology": "호흡기", "Gastroenterology": "소화기",
    "Nephrology": "신장", "Endocrinology": "내분비", "Hematology": "혈액",
    "Hematology-Oncology": "혈액종양", "Infectious Disease": "감염", "Rheumatology": "류마티스",
    "Allergy": "알레르기", "Neurology": "신경", "Psychiatry": "정신",
    "Pediatrics": "소아청소년", "Obstetrics & Gynecology": "산부인과",
    "General Surgery": "외과", "Orthopedics": "정형외과", "Urology": "비뇨의학",
    "Dermatology": "피부", "Ophthalmology": "안과", "Otorhinolaryngology": "이비인후과",
    "Emergency Medicine": "응급의학", "Medical Law": "보건의료법규",
    "Preventive Medicine": "예방의학", "Other": "기타",
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function kstToday() {
    return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  }

  function kstDay(t) {
    return new Date((t ? Date.parse(t) : Date.now()) + 9 * 3600 * 1000).toISOString().slice(0, 10);
  }

  function loadEvents() {
    if (typeof LEARN === "object" && typeof LEARN.load === "function") return LEARN.load();
    // learn.js 가 없는 쪽(search.html) — 같은 저장소(learn-store.js · IndexedDB)의 캐시. 옛 localStorage 는 이전 전 기기만
    if (window.MEDKOS_LEARN_STORE && typeof window.MEDKOS_LEARN_STORE.events === "function") return window.MEDKOS_LEARN_STORE.events();
    try {
      const a = JSON.parse(localStorage.getItem("medkos_learning_events") || "[]");
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }

  function loadWrongCount(exam) {
    try {
      const m = JSON.parse(localStorage.getItem("wrong_" + exam) || "{}");
      return m && typeof m === "object" ? Object.keys(m).length : 0;
    } catch (e) { return 0; }
  }

  function firstAttempts(events) {
    const seen = new Set();
    return events
      .filter((e) => e && e.kind === "answer" && e.qid)
      .slice()
      .sort((a, b) => (a.t || "") < (b.t || "") ? -1 : (a.t || "") > (b.t || "") ? 1 : 0)
      .filter((e) => (seen.has(e.qid) ? false : (seen.add(e.qid), true)));
  }

  function computeLiveWeights(W, events, qmeta, today) {
    if (!W || !W.exam) return W;
    const hl = W.halfLife || 60, m = W.m || 10;
    const lo = (W.clip || [0.5, 2])[0], hi = (W.clip || [0.5, 2])[1];
    const age = (d) => {
      const a = Math.round((Date.parse(today) - Date.parse(String(d || "").slice(0, 10))) / 864e5);
      return a > 0 ? a : 0;
    };
    const f = Math.pow(0.5, age(W.exam.date || today) / hl);
    const dims = { topics: {}, targets: {} };
    ["topics", "targets"].forEach((sec) => Object.keys(W.exam[sec] || {}).forEach((k) => {
      const c = W.exam[sec][k];
      dims[sec][k] = [f * c[0], f * c[1]];
    }));
    firstAttempts(events).forEach((e) => {
      const qm = qmeta && qmeta[e.qid];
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

  function buildFallbackQMeta() {
    const idx = window.MEDKOS_INDEX;
    if (!idx || !Array.isArray(idx.docs)) return null;
    const out = {};
    idx.docs.forEach((d) => {
      if (d && d.id && d.type === "kmle" && d.topic) out[d.id] = [d.topic, ""];
    });
    return out;
  }

  function compute(opts = {}) {
    const today = opts.today || kstToday();
    const W = opts.weights || window.MEDKOS_WEIGHTS || null;
    const local = opts.events || loadEvents();
    const server = W && Array.isArray(W.medkos)
      ? W.medkos.map((a) => ({ kind: "answer", qid: a[0], ok: !!a[1], day: a[2], t: a[3], track: a[4] || "" }))
      : [];
    const mergedFirst = firstAttempts(server.concat(local));
    const localFirst = firstAttempts(local);
    const qmeta = opts.qmeta || buildFallbackQMeta();

    let liveW = W;
    if (opts.liveWeights) liveW = opts.liveWeights;
    else if (W && qmeta) liveW = computeLiveWeights(W, server.concat(local), qmeta, today);

    // 두 칸 비교: 기기 기록 + 서버 track 기록
    const tracks = { weak: { n: 0, ok: 0 }, base: { n: 0, ok: 0 } };
    localFirst.forEach((e) => {
      if (tracks[e.track]) { tracks[e.track].n++; if (e.ok) tracks[e.track].ok++; }
    });

    // 과목별 첫 풀이 통계
    const topicAcc = {};
    if (qmeta) {
      mergedFirst.forEach((e) => {
        const m = qmeta[e.qid];
        if (!m || !m[0]) return;
        const t = topicAcc[m[0]] || (topicAcc[m[0]] = { n: 0, ok: 0 });
        t.n++;
        if (e.ok) t.ok++;
      });
    }

    // 최근 14일 풀이 활동(답안 전체 기준: 복습 포함)
    const dayMap = {};
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.parse(today + "T00:00:00Z") - i * 86400000).toISOString().slice(0, 10);
      dayMap[d] = { day: d, n: 0, ok: 0 };
    }
    const seenAnswerKey = new Set();
    server.concat(local).forEach((e) => {
      if (!e || e.kind !== "answer") return;
      const d = e.day || (e.t ? kstDay(e.t) : "");
      if (!dayMap[d]) return;
      const key = `${d}|${e.qid}|${e.t || ""}`;
      if (seenAnswerKey.has(key)) return;
      seenAnswerKey.add(key);
      dayMap[d].n++;
      if (e.ok) dayMap[d].ok++;
    });
    const days14 = Object.values(dayMap);

    // 복습 상태 (LEARN 이 있을 때)
    const review = { need: 0, doing: 0, done: 0, due: 0 };
    if (typeof LEARN === "object" && LEARN.states && LEARN.dueKeys) {
      try {
        const S = LEARN.states();
        Object.values(S).forEach((s) => { if (s && s.status && review[s.status] != null) review[s.status]++; });
        review.due = LEARN.dueKeys().length;
      } catch (e) { /* 무시 */ }
    }

    const wrong = {
      kmle: loadWrongCount("kmle"),
      usmle: loadWrongCount("usmle"),
      imaging: loadWrongCount("imaging"),
    };
    wrong.total = wrong.kmle + wrong.usmle + wrong.imaging;

    const totalFirst = mergedFirst.length;
    const okFirst = mergedFirst.filter((e) => e.ok).length;

    // 풀이 신호(2026-12-11): 보정 · 속도는 이 기기 기록(확신도 · 시간은 서버 첫 풀이 목록에 없다), 소화율은 서버 ∪ 기기
    const qlist = Array.isArray(opts.questions) ? opts.questions : questionsFallback();
    const calib = calibrationStats(local);
    const pace = paceStats(local);
    const digest = qlist ? digestStats(qlist, server.concat(local), today, 28) : null;

    return {
      today,
      weights: liveW,
      totalFirst,
      okFirst,
      accPct: totalFirst ? Math.round((okFirst * 100) / totalFirst) : 0,
      tracks,
      topicAcc,
      days14,
      review,
      wrong,
      calib,
      pace,
      digest,
    };
  }

  /* <answer-signals-stats> 풀이 신호 집계(2026-12-11) — 보정(확신도) · 속도 · 소화율. 이 덩이는 DOM 을 쓰지 않는다 —
     test_answer_signals 가 떼어 node 로 돌린다. 판정 규칙은 item_stats.py 의 [conf] · [pace] 와 같다:
     칸(확신도 하나 · 종목 하나)마다 SIG_MIN 문항 미만이면 수치 대신 「판정 보류」(학습자 1명 — 작은 묶음은 통계가 아니다).
     - 보정: 확신도를 고른 답 사건 전부(다시 풀기 · 변형 포함 — 그때마다의 판단이라서).
     - 속도: 종목(kmle · usmle · imaging)마다 ms 가 있는 답. 상한(msCapped)은 중앙값에서 빼고 따로 센다.
       빠른 오답 = 그 종목 내 중앙값의 절반 이하, 느린 오답 = 두 배 이상.
     - 소화율: 문항 목록(id · subj · created) × 첫 풀이(변형 제외). 최근 days 일의 하루 평균과 같은 기간 새로 쌓인 문항. */
  const SIG_MIN = 20;
  const SIG_EXAMS = [["kmle", "KMLE"], ["usmle", "USMLE"], ["imaging", "영상"]];
  function sigDay(e) { return (e && e.day) || (e && e.t ? new Date(Date.parse(e.t) + 9 * 3600 * 1000).toISOString().slice(0, 10) : ""); }
  function sigAddDays(day, n) {
    const d = new Date(String(day) + "T00:00:00Z");
    if (isNaN(d.getTime())) return "";
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function sigConf(e) { return Number.isInteger(e.conf) && e.conf >= 1 && e.conf <= 3 ? e.conf : 0; }
  // 답 사건만 · 같은 답(문항 + 시각 — 서버 첫 풀이 목록에는 eid 가 없다)은 한 번 · 시간순
  function sigAnswers(events) {
    const seen = new Set();
    return (events || []).filter((e) => {
      if (!e || e.kind !== "answer" || !e.qid) return false;
      const k = e.t ? `${e.qid}|${e.t}` : (e.eid ? `eid|${e.eid}` : "");
      if (k) { if (seen.has(k)) return false; seen.add(k); }
      return true;
    }).sort((a, b) => String(a.t || "").localeCompare(String(b.t || "")) || String(a.eid || "").localeCompare(String(b.eid || "")));
  }
  function sigMedian(xs) {
    if (!xs.length) return null;
    const s = xs.slice().sort((a, b) => a - b), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  const sigRate = (ok, n) => (n ? Math.round((ok * 1000) / n) / 1000 : null);
  const sigSec = (ms) => (ms == null ? null : Math.round(ms / 100) / 10);
  function calibrationStats(events) {
    const rows = [3, 2, 1].map((c) => ({ conf: c, n: 0, ok: 0 }));
    let none = 0;
    sigAnswers(events).forEach((e) => {
      const c = sigConf(e);
      if (!c) { none++; return; }
      const r = rows[3 - c];
      r.n++; if (e.ok) r.ok++;
    });
    rows.forEach((r) => { r.enough = r.n >= SIG_MIN; r.acc = r.enough ? sigRate(r.ok, r.n) : null; });
    return { rows, none, min: SIG_MIN };
  }
  function paceStats(events) {
    const by = {};
    SIG_EXAMS.forEach(([ex]) => { by[ex] = { all: [], ok: [], bad: [], capped: 0 }; });
    sigAnswers(events).forEach((e) => {
      const b = by[e.exam];
      if (!b || typeof e.ms !== "number" || !(e.ms >= 0)) return;
      if (e.msCapped) { b.capped++; return; }
      b.all.push(e.ms); (e.ok ? b.ok : b.bad).push(e.ms);
    });
    return SIG_EXAMS.map(([ex, label]) => {
      const b = by[ex], n = b.all.length, enough = n >= SIG_MIN, med = sigMedian(b.all);
      return {
        exam: ex, label, n, capped: b.capped, wrong: b.bad.length, enough,
        medianSec: enough ? sigSec(med) : null,
        okSec: enough ? sigSec(sigMedian(b.ok)) : null,
        wrongSec: enough ? sigSec(sigMedian(b.bad)) : null,
        fastWrong: enough ? b.bad.filter((x) => x <= med / 2).length : null,
        slowWrong: enough ? b.bad.filter((x) => x >= med * 2).length : null,
      };
    });
  }
  // questions: [{id, subj(영어 과목 열쇠), created}] · events: 답 사건(서버 첫 풀이 ∪ 기기 기록) · today: KST 날짜
  function digestStats(questions, events, today, days) {
    const D = days || 28;
    const from = sigAddDays(today, -(D - 1));
    const qs = {};
    (questions || []).forEach((q) => { if (q && q.id && !qs[q.id]) qs[q.id] = q; });
    const subj = {};
    const row = (s) => subj[s] || (subj[s] = { subj: s, total: 0, solved: 0, ok: 0 });
    Object.values(qs).forEach((q) => { row(q.subj || "Other").total++; });
    const first = {};
    let recentAll = 0;
    sigAnswers(events).forEach((e) => {
      if (e.mode === "variant" || !qs[e.qid]) return;
      const d = sigDay(e);
      if (d >= from && d <= today) recentAll++;
      if (!first[e.qid]) first[e.qid] = e;
    });
    let recentFirst = 0;
    Object.values(first).forEach((e) => {
      const r = row(qs[e.qid].subj || "Other");
      r.solved++; if (e.ok) r.ok++;
      const d = sigDay(e);
      if (d >= from && d <= today) recentFirst++;
    });
    const rows = Object.values(subj).map((r) => Object.assign(r, {
      unsolved: r.total - r.solved, enough: r.solved >= SIG_MIN, acc: r.solved >= SIG_MIN ? sigRate(r.ok, r.solved) : null,
    })).sort((a, b) => b.unsolved - a.unsolved || a.subj.localeCompare(b.subj));
    const total = rows.reduce((a, r) => a + r.total, 0), solved = rows.reduce((a, r) => a + r.solved, 0);
    const newQ = Object.values(qs).filter((q) => q.created && q.created >= from && q.created <= today).length;
    const allPerDay = Math.round((recentAll / D) * 10) / 10;
    const unsolved = total - solved;
    const eta = digestEta(unsolved, recentFirst, newQ, D);
    return { days: D, from, today, rows, total, solved, unsolved, recentFirst, recentAll, perDay: eta.perDay, allPerDay, newQ,
      newPerDay: eta.newPerDay, weeks: eta.weeks, more: eta.more, min: SIG_MIN };
  }
  // 남은 기간 식(소화율 카드 · 주간 리포트 weekly.js 가 같이 쓴다) — 안 푼 수 · D일 동안 처음 푼 수 · 같은 D일에 새로 쌓인 수.
  // weeks = 지금 속도로 안 푼 문항을 다 푸는 데 걸리는 주(처음 푼 것이 0 이면 null) · more = 그동안 새로 더 쌓일 수 ·
  // stuck = 새로 쌓이는 속도가 처음 푸는 속도 이상(안 푼 문항이 줄지 않는다)
  function digestEta(unsolved, recentFirst, newQ, D) {
    const perDay = Math.round((recentFirst / D) * 10) / 10, newPerDay = Math.round((newQ / D) * 10) / 10;
    const weeks = recentFirst > 0 ? Math.round((unsolved / (recentFirst / D) / 7) * 10) / 10 : null;
    const more = weeks != null ? Math.round((newQ / D) * weeks * 7) : null;
    return { perDay, newPerDay, weeks, more, stuck: newPerDay >= perDay };
  }
  /* </answer-signals-stats> */

  // 소화율에 쓸 문항 목록 — 앱(index.html)은 opts.questions 로 넘긴다(subjCanon 규칙). 대시보드(search.html)는 검색 색인에서.
  function questionsFallback() {
    const idx = window.MEDKOS_INDEX;
    if (!idx || !Array.isArray(idx.docs)) return null;
    const ko2en = {};
    Object.keys(TOPIC_KO).forEach((k) => { ko2en[TOPIC_KO[k]] = k; });
    return idx.docs.filter((d) => d && d.id && (d.type === "kmle" || d.type === "usmle" || d.type === "imaging"))
      .map((d) => ({ id: d.id, subj: (typeof subjCanonRaw === "function" ? subjCanonRaw(d.topic, "") : (ko2en[d.topic] || d.topic || "Other")), created: d.date || "" }));
  }

  function signalCardsHtml(st, subjName) {
    const pctS = (x) => (x == null ? "" : `${Math.round(x * 100)}%`);
    const hold = `<span class="muted">판정 보류</span>`;
    const C = st.calib;
    const calRows = C.rows.map((r) => `<tr><th>${["", "찍음", "반반", "확신"][r.conf]}</th><td>${r.n}</td>`
      + `<td>${r.enough ? `${r.ok}/${r.n} · ${pctS(r.acc)}` : hold}</td></tr>`).join("");
    const calHtml = `<table class="an-sig"><thead><tr><th>확신도</th><th>답</th><th>정답률</th></tr></thead><tbody>${calRows}</tbody></table>`
      + `<p class="muted small">칸마다 ${C.min}문항 이상일 때만 정답률을 냅니다. 확신도를 고르지 않은 답 ${C.none}개는 세지 않습니다.</p>`;
    const paceRows = st.pace.map((p) => `<tr><th>${esc(p.label)}</th><td>${p.n}</td>`
      + (p.enough
        ? `<td>${p.medianSec}초</td><td>${p.okSec == null ? "-" : p.okSec + "초"}</td><td>${p.wrongSec == null ? "-" : p.wrongSec + "초"}</td><td>${p.fastWrong} / ${p.slowWrong}</td>`
        : `<td colspan="4">${hold}</td>`) + `</tr>`).join("");
    const capped = st.pace.reduce((a, p) => a + p.capped, 0);
    const paceHtml = `<table class="an-sig"><thead><tr><th>종목</th><th>답</th><th>중앙값</th><th>맞힘</th><th>틀림</th><th>빠른/느린 오답</th></tr></thead><tbody>${paceRows}</tbody></table>`
      + `<p class="muted small">화면이 보이는 동안만 잰 시간입니다. 빠른 오답 = 그 종목 내 중앙값의 절반 이하, 느린 오답 = 두 배 이상. 종목마다 ${st.calib.min}문항 이상일 때만 냅니다.`
      + (capped ? ` 10분을 넘겨 상한으로 기록된 답 ${capped}개는 중앙값에서 뺐습니다.` : "") + `</p>`;
    const G = st.digest;
    let digHtml;
    if (!G) digHtml = `<p class="muted small">문항 목록을 불러오지 못해 소화율을 계산하지 않습니다.</p>`;
    else {
      const dRows = G.rows.map((r) => `<tr><th>${esc(subjName(r.subj))}</th><td>${r.solved}/${r.total}</td><td>${r.unsolved}</td>`
        + `<td>${r.enough ? `${r.ok}/${r.solved} · ${pctS(r.acc)}` : (r.solved ? `${r.ok}/${r.solved}` : "-")}</td></tr>`).join("");
      const eta = G.weeks == null
        ? `최근 ${G.days}일에 처음 푼 문항이 없어 남은 기간은 계산하지 않습니다.`
        : `지금 속도면 안 푼 ${G.unsolved}문항에 약 ${G.weeks}주(그동안 새로 약 ${G.more}문항이 더 쌓임).`
          + (G.newPerDay >= G.perDay ? " 새로 쌓이는 속도가 처음 푸는 속도 이상이라 안 푼 문항 수는 줄지 않습니다." : "");
      digHtml = `<p class="small">전체 ${G.solved}/${G.total}문항을 풀었고 안 푼 문항은 ${G.unsolved}개입니다. `
        + `최근 ${G.days}일 하루 평균 풀이 ${G.allPerDay}문항(처음 푼 문항 ${G.perDay}) · 같은 기간 새로 쌓인 문항 ${G.newQ}개(하루 ${G.newPerDay}). ${eta}</p>`
        + `<table class="an-sig"><thead><tr><th>과목</th><th>푼 수/전체</th><th>안 푼 수</th><th>첫 풀이 정답</th></tr></thead><tbody>${dRows}</tbody></table>`
        + `<p class="muted small">첫 풀이 정답률(%)은 과목마다 ${G.min}문항 이상 풀었을 때만 냅니다.</p>`;
    }
    return `<div class="an-sec"><h3>확신도별 정답률(보정)</h3>${calHtml}</div>`
      + `<div class="an-sec"><h3>풀이 속도</h3>${paceHtml}</div>`
      + `<div class="an-sec"><h3>소화율</h3>${digHtml}</div>`;
  }

  function weightTier(w) {
    if (w >= 1.12) return "high";
    if (w <= 0.90) return "low";
    return "mid";
  }

  function render(container, opts = {}) {
    if (!container) return;
    const st = compute(opts);
    const W = st.weights;
    const topics = W && W.topics
      ? Object.entries(W.topics).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      : [];
    const targets = W && W.targets
      ? Object.entries(W.targets).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      : [];
    const maxDay = Math.max(1, ...st.days14.map((d) => d.n));
    const maxTopicW = Math.max(1.5, ...topics.map((x) => x[1]));
    const maxTargetW = Math.max(1.5, ...targets.map((x) => x[1]));

    const pct = (ok, n) => (n ? `${Math.round((ok * 100) / n)}%` : "-");
    const trCompare = st.tracks.weak.n >= 20 && st.tracks.base.n >= 20
      ? `약점 ${pct(st.tracks.weak.ok, st.tracks.weak.n)} vs 기본 ${pct(st.tracks.base.ok, st.tracks.base.n)}`
      : `약점 ${st.tracks.weak.ok}/${st.tracks.weak.n} · 기본 ${st.tracks.base.ok}/${st.tracks.base.n}`;

    const daysHtml = st.days14.map((d) => {
      const h = d.n ? Math.max(12, Math.round((d.n / maxDay) * 100)) : 4;
      const okH = d.n ? Math.round((d.ok / d.n) * h) : 0;
      const tip = `${d.day}: ${d.n}문항 (정답 ${d.ok} · ${pct(d.ok, d.n)})`;
      return `<div class="an-day" title="${esc(tip)}">
        <div class="an-dbar-wrap">
          <div class="an-dbar${d.n ? "" : " empty"}" style="height:${h}%">
            <div class="an-dbar-ok" style="height:${d.n ? Math.round((okH / h) * 100) : 0}%"></div>
          </div>
        </div>
        <div class="an-dcnt">${d.n || ""}</div>
        <div class="an-dlbl">${esc(d.day.slice(8))}</div>
      </div>`;
    }).join("");

    const topicRows = topics.map(([name, w]) => {
      const ko = TOPIC_KO[name] ? `${TOPIC_KO[name]} (${name})` : name;
      const acc = st.topicAcc[name];
      const accStr = acc && acc.n ? `${acc.ok}/${acc.n} (${pct(acc.ok, acc.n)})` : "기록 없음";
      const pctW = Math.min(100, Math.round((w / maxTopicW) * 100));
      const tier = weightTier(w);
      const act = typeof opts.onPickSubject === "function"
        ? `<button type="button" class="small an-go" data-an-subj="${esc(name)}">풀기 →</button>`
        : `<a class="small an-go-link" href="index.html?mode=unsolved&subject=${encodeURIComponent(name)}">풀기 →</a>`;
      return `<div class="an-row">
        <div class="an-rname">${esc(ko)}</div>
        <div class="an-rmeter"><span class="an-rfill ${tier}" style="width:${pctW}%"></span></div>
        <div class="an-rw ${tier}">×${w.toFixed(2)}</div>
        <div class="an-racc muted small">${esc(accStr)}</div>
        <div class="an-ract">${act}</div>
      </div>`;
    }).join("");

    const targetRows = targets.map(([name, w]) => {
      const pctW = Math.min(100, Math.round((w / maxTargetW) * 100));
      const tier = weightTier(w);
      return `<div class="an-trow">
        <span class="an-tname">${esc(name)}</span>
        <span class="an-tbar"><span class="an-rfill ${tier}" style="width:${pctW}%"></span></span>
        <span class="an-rw ${tier}">×${w.toFixed(2)}</span>
      </div>`;
    }).join("");

    container.innerHTML = `
      <div class="an-kpis">
        <div class="an-kpi">
          <div class="an-k">첫 풀이 누적 (서버∪기기)</div>
          <div class="an-v">${st.totalFirst}문항 <small>${st.accPct}%</small></div>
          <div class="muted small">정답 ${st.okFirst} · 오답 ${st.totalFirst - st.okFirst}</div>
        </div>
        <div class="an-kpi">
          <div class="an-k">복습 · 개념 정착</div>
          <div class="an-v">오늘 ${st.review.due}건</div>
          <div class="muted small">필요 ${st.review.need} · 복습중 ${st.review.doing} · 완료 ${st.review.done}</div>
        </div>
        <div class="an-kpi">
          <div class="an-k">🎯 약점 vs ⚖️ 기본 (첫 풀이)</div>
          <div class="an-v">${esc(trCompare)}</div>
          <div class="muted small">${st.tracks.weak.n >= 20 && st.tracks.base.n >= 20 ? "이 기기 누적 비교" : "각 20문항 이상 시 % 비교"}</div>
        </div>
        <div class="an-kpi">
          <div class="an-k">오답노트 보관</div>
          <div class="an-v">${st.wrong.total}문항</div>
          <div class="muted small">KMLE ${st.wrong.kmle} · USMLE ${st.wrong.usmle} · 영상 ${st.wrong.imaging}</div>
        </div>
      </div>

      <div class="an-sec">
        <h3>최근 14일 풀이 활동 <span class="muted small">(전체 높이 = 풀이 수 · 진한 색 = 정답)</span></h3>
        <div class="an-days">${daysHtml}</div>
      </div>

      <div class="an-split">
        <div class="an-sec">
          <h3>과목별 실시간 약점 가중치 <span class="muted small">${W && W.source ? "· 근거: " + esc(W.source) : ""}</span></h3>
          ${topics.length ? `<div class="an-topics">${topicRows}</div>` : '<p class="muted small">가중치 자료가 없습니다.</p>'}
        </div>
        <div class="an-sec">
          <h3>판단 단계별 약점</h3>
          ${targets.length ? `<div class="an-targets">${targetRows}</div>` : '<p class="muted small">단계 가중치가 없습니다.</p>'}
          <p class="muted small" style="margin-top:8px">가중치 1.00 = 평균. 1.12↑ 는 상대적으로 취약해 약점 칸에 더 자주 배정됩니다.</p>
        </div>
      </div>
      ${signalCardsHtml(st, typeof opts.subjName === "function" ? opts.subjName : (s) => (TOPIC_KO[s] ? `${TOPIC_KO[s]} (${s})` : s))}
    `;

    if (typeof opts.onPickSubject === "function") {
      container.querySelectorAll("[data-an-subj]").forEach((b) => {
        b.addEventListener("click", () => opts.onPickSubject(b.getAttribute("data-an-subj")));
      });
    }
  }

  function renderBlankMap(host,map) {
    const table = document.createElement("table");
    table.innerHTML = "<caption>단원별 풀이 기록 · 정답률 80% 이상 중 찍음 절반 이상을 저확신, 중앙값 90초 이상을 지연으로 분류합니다.</caption>" +
      "<thead><tr><th>영역</th><th>학습 범위</th><th>이해도</th><th>추천 행동</th></tr></thead>";
    const body = table.createTBody();
    for (const r of [map,...map.rows]) {
      const row = body.insertRow(), heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = TOPIC_KO[r.topic] || r.topic;
      row.append(heading);
      row.insertCell().textContent = r.coveragePct + "% · " + (r.units.length-r.unseenCount) + "/" + r.units.length;
      row.insertCell().textContent = r.accuracyPct == null ? "미풀이" : "정답률 " + r.accuracyPct + "%";
      const actions = row.insertCell();
      for (const [label,group] of [["반복 기전",r.repeatedBasicMechanisms],["저확신",r.fragileMastery],
          ["시간 지연",r.slowUnits],["미풀이",r.unseen],["임상 미연결",r.unlinkedBasic],["근거 확인",r.unverifiedEvidence]]) {
        if (!group.length) continue;
        const detail = document.createElement("details"), summary = document.createElement("summary");
        summary.textContent = label + " " + group.length;
        detail.append(summary);
        detail.ontoggle = () => {
          if (!detail.open || detail.childElementCount > 1) return;
          for (const u of group) {
            const a = document.createElement("a");
            a.href = "index.html?concept=" + encodeURIComponent(u.id);
            a.textContent = u.title + (u.slow ? " · " + Math.round(u.medianMs/1000) + "초" : "");
            detail.append(a);
          }
        };
        actions.append(detail);
      }
      if (!actions.children.length) actions.textContent = "유지 복습";
    }
    host.replaceChildren(table);
  }
  window.MEDKOS_ANALYTICS = { renderBlankMap, render, compute, TOPIC_KO, calibrationStats, paceStats, digestStats, digestEta };
})();
