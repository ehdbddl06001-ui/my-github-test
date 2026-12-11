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
    };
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
    `;

    if (typeof opts.onPickSubject === "function") {
      container.querySelectorAll("[data-an-subj]").forEach((b) => {
        b.addEventListener("click", () => opts.onPickSubject(b.getAttribute("data-an-subj")));
      });
    }
  }

  window.MEDKOS_ANALYTICS = { render, compute, TOPIC_KO };
})();
