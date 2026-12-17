/* MedKOS 주간 학습 리포트 (docs/weekly.js, 2026-12-11)
   한 주(KST 월~일)를 한 장으로 — 「이번 주에 무엇을 했고 다음 주에 무엇이 걸려 있나」를 사실로만 보인다(권유 · 칭찬 · 목표 문구 없음).
   자리: 「📊 학습·약점 분석」 화면 맨 위 한 구역(#wkBox — 이 파일이 만든다) + 첫 화면 「오늘의 학습」 카드 맨 아래 한 줄(#wkLine).
   app.js 는 두 줄만 부른다(renderAnalytics → MEDKOS_WEEKLY.mount() · renderToday → MEDKOS_WEEKLY.homeLine()).
   문항 목록 · 과목 이름 · 집중 기간은 app.js 의 전역(KMLE · USMLE · IMAGING · subjCanon · subjBoth · loadFocus · todayStr)을
   그대로 읽고, 기록은 LEARN.load()(고치지 않는다), 간격은 LEARN.reviewSteps()(기기 설정 medkos_review_steps).
   같은 계산 = pipelines/weekly_report.py(test_weekly_report.py 가 같은 픽스처로 JS = Python 을 맞춰 본다). */
(function () {
  "use strict";

  // 소화율 카드의 남은 기간 식(analytics.js) — 새 식을 만들지 않는다
  const digestEta = (window.MEDKOS_ANALYTICS && window.MEDKOS_ANALYTICS.digestEta) || null;

  /* <weekly-stats> 주간 집계(2026-12-11). 이 덩이는 DOM 을 쓰지 않는다 — test_weekly_report 가 analytics.js 의
     answer-signals-stats 덩이(digestEta)와 함께 떼어 node 로 돌리고 weekly_report.py 와 맞춰 본다.
     입력: events = 학습 기록((t, eid) 순 — LEARN.load() 가 이미 그 순서다. 순서가 어긋나 있으면 사본을 정렬한다)
           weekStart = 그 주의 아무 날(월요일로 내린다) · questions = [{id, subj(과목 열쇠), created, obj(학습 목표)}]
           opt = {steps: 복습 간격(learn.js reviewSteps — 이미 고른 값), today: 오늘(KST), focus: 집중 기간 [{subject, from, to, label}]}
     규칙:
     - 날 = 사건의 day(앱이 KST 로 적는다), 없으면 t 를 KST 로. 주 = 월~일.
     - 한 일: 답 사건(qid 있는 것) — 처음(그 문항을 변형이 아닌 풀이로 처음 푼 답) · 다시(전에 푼 문항) · 변형(mode variant).
       정답률(%)은 분모가 WK_MIN(20) 이상일 때만 — 아니면 「맞힌 수/푼 수」만(item_stats.py · analytics 와 같은 20문항 규칙).
       걸린 시간 = ms 가 있는 답만 더한다(상한 msCapped 답은 상한값으로 들어간다) — 몇 문항 기준인지 같이 낸다.
     - 비교: 수는 차이 그대로, 정답률 차이는 두 주 모두 분모 20 이상일 때만(아니면 hold).
     - 복습: learn.js schedule() 과 같은 규칙(틀리면 그날 + 간격[0], 예정일 이후 맞히면 다음 단계)을 기록을 한 번 훑으며 다시 짚어
       주 시작 · 끝의 모습을 뜬다(지난 주도 그 주 끝의 모습으로 보이게). 끝난 목표 = learn.js states() 의 status "done"(applied)과 같은 규칙.
       「예정일이 된 목표」 = 예정일이 그 주 안(오늘까지)에 왔던 목표. 「다시 푼」 = 예정일 뒤 그 주 안에 그 목표 문항(변형 포함)을 푼 것(맞힘 · 틀림 모두).
     - 소화: 문항 목록에 있는 문항만. 안 푼 수 = 그날까지 만들어진(created 없음 = 늘 있던 것) 문항 중 그날까지 처음 풀지 않은 것.
       남은 기간은 digestEta(analytics.js 소화율 카드와 같은 식) — 기간 D = 그 주에서 지난 날 수(이번 주면 오늘까지).
     - 확신도 · 속도: 그 주의 답에서. 종목별 중앙 풀이 시간은 상한 답을 빼고 20문항 이상일 때만. */
  const WK_MIN = 20;
  const WK_EXAMS = [["kmle", "KMLE"], ["usmle", "USMLE"], ["imaging", "영상"]];
  const WK_DOW = ["월", "화", "수", "목", "금", "토", "일"];
  function wkAdd(day, n) {
    const d = new Date(String(day) + "T00:00:00Z");
    if (isNaN(d.getTime())) return "";
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function wkDiff(a, b) { return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5); }
  function wkMonday(day) {
    const d = new Date(String(day) + "T00:00:00Z");
    if (isNaN(d.getTime())) return "";
    return wkAdd(day, -((d.getUTCDay() + 6) % 7));
  }
  function wkKst(t) {
    const x = Date.parse(t);
    return isNaN(x) ? "" : new Date(x + 9 * 3600 * 1000).toISOString().slice(0, 10);
  }
  function wkDayOf(e) { return e.day || (e.t ? wkKst(e.t) : ""); }
  function wkConf(e) { return Number.isInteger(e.conf) && e.conf >= 1 && e.conf <= 3 ? e.conf : 0; }
  function wkMs(e) { return typeof e.ms === "number" && e.ms >= 0 ? e.ms : null; }
  function wkRate(ok, n) { return n >= WK_MIN ? Math.round((ok * 1000) / n) / 1000 : null; }
  function wkMedian(xs) {
    if (!xs.length) return null;
    const s = xs.slice().sort((a, b) => a - b), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function wkCmpEv(a, b) {
    const ta = typeof a.t === "string" ? a.t : String(a.t || ""), tb = typeof b.t === "string" ? b.t : String(b.t || "");
    if (ta !== tb) return ta < tb ? -1 : 1;
    const ea = String(a.eid || ""), eb = String(b.eid || "");
    return ea < eb ? -1 : ea > eb ? 1 : 0;
  }
  // (t, eid) 순인지 한 번 보고, 어긋났을 때만 사본을 정렬한다(받은 배열은 고치지 않는다 · 순서가 맞으면 복사도 하지 않는다)
  function wkOrdered(events) {
    const a = events || [];
    let prev = null;
    for (let i = 0; i < a.length; i++) {
      const e = a[i];
      if (!e || typeof e !== "object") continue;
      if (prev && wkCmpEv(prev, e) > 0) return a.filter((x) => x && typeof x === "object").sort(wkCmpEv);
      prev = e;
    }
    return a;
  }
  function wkBucket(from) {
    const days = [];
    for (let i = 0; i < 7; i++) days.push({ day: wkAdd(from, i), n: 0, ok: 0 });
    return { from, to: wkAdd(from, 6), days, n: 0, ok: 0, first: { n: 0, ok: 0 }, retry: { n: 0, ok: 0 }, variant: { n: 0, ok: 0 },
      msN: 0, msSum: 0, studyDays: 0 };
  }
  function wkAccCmp(c, p) {
    const hold = c.n < WK_MIN || p.n < WK_MIN;
    return { cur: wkRate(c.ok, c.n), prev: wkRate(p.ok, p.n), hold,
      diff: hold ? null : Math.round((c.ok / c.n - p.ok / p.n) * 1000) / 10 };
  }
  function weekStats(events, weekStart, questions, opt) {
    const o = opt || {};
    const steps = Array.isArray(o.steps) && o.steps.length ? o.steps : [1, 7];
    const ws = wkMonday(weekStart), we = wkAdd(ws, 6), ps = wkAdd(ws, -7), pe = wkAdd(ws, -1);
    const today = o.today || we;
    const current = today >= ws && today <= we;
    const refEnd = today < we ? (today < ws ? pe : today) : we;      // 그 주에서 지금까지 온 마지막 날
    const Q = {}, objOf = Object.assign(Object.create(null), o.qidMap), subjByObj = {};
    (questions || []).forEach((q) => {
      if (!q || !q.id || Q[q.id]) return;
      Q[q.id] = q;
      const obj = q.obj || q.objective || objOf[q.id];
      if (obj) { objOf[q.id] = obj; if (!(obj in subjByObj)) subjByObj[obj] = q.subj || "Other"; }
    });
    const cur = wkBucket(ws), prev = wkBucket(ps);
    const seen = new Set(), firstDay = {};
    const rec = new Map();      // 목표 열쇠 → {due, stage(다시 풀 날) · wrongs, wq, lwd, applied(재확인 완료)}. due "" = 예정 없음
    let snap0 = null;
    const arrived = new Set(), redone = new Set(), carried = new Set();
    const subj = {}, confWrong = [], cwSeen = new Set();
    let confN = 0, guessOk = 0;
    const pace = {};
    WK_EXAMS.forEach(([ex]) => { pace[ex] = { all: [], capped: 0 }; });
    const snapshot = () => {
      let done = 0, overdue = 0;
      rec.forEach((r) => { if (r.applied) done++; if (r.due && r.due < ws) overdue++; });
      return { done, overdue };
    };
    // 사건 12만 건에서 100 ms 안 — 날짜 더하기 · 목표 열쇠는 한 번 계산한 값을 다시 쓴다(값은 같다)
    const addMemo = steps.map(() => new Map()), keyMemo = new Map();
    const addC = (day, i) => { const m = addMemo[i]; let v = m.get(day); if (v === undefined) { v = wkAdd(day, steps[i]); m.set(day, v); } return v; };
    const list = wkOrdered(events);
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      if (!e || typeof e !== "object" || e.kind !== "answer") continue;
      const day = wkDayOf(e);
      if (!day) continue;
      if (day > we) break;
      if (!snap0 && day >= ws) snap0 = snapshot();
      const qid = e.qid || "";
      let key = e.objective;
      if (!key && qid) { key = keyMemo.get(qid); if (key === undefined) { key = objOf[qid] || "q:" + qid; keyMemo.set(qid, key); } }
      if (key) {
        let r = rec.get(key);
        if (!r) { r = { due: "", stage: 0, wrongs: 0, wq: null, lwd: "", applied: false }; rec.set(key, r); }
        if (r.due && r.due <= day && day >= ws) {               // 예정일 뒤 그 주 안에 그 목표를 풀었다
          if (r.due >= ws) { arrived.add(key); redone.add(key); } else carried.add(key);
        }
        if (!e.ok) {                                             // 다시 풀 날: 틀리면 0단계 · 그날 + 간격[0]
          r.stage = 0; r.due = addC(day, 0);
          r.wrongs++; (r.wq || (r.wq = new Set())).add(qid); r.lwd = day; r.applied = false;
        } else {
          if (r.due && day >= r.due) { r.stage++; r.due = r.stage < steps.length ? addC(day, r.stage) : ""; }
          if (r.wrongs && day > r.lwd && (e.mode === "variant" || !r.wq.has(qid))) r.applied = true;
        }
      }
      if (!qid) continue;
      let kind;
      if (e.mode === "variant") kind = "variant";
      else if (seen.has(qid)) kind = "retry";
      else { kind = "first"; seen.add(qid); if (Q[qid]) firstDay[qid] = day; }
      const b = day >= ws ? cur : day >= ps ? prev : null;
      if (!b) continue;
      const ok = !!e.ok;
      const d = b.days[wkDiff(b.from, day)];
      d.n++; if (ok) d.ok++;
      b.n++; if (ok) b.ok++;
      b[kind].n++; if (ok) b[kind].ok++;
      const ms = wkMs(e);
      if (ms != null) { b.msN++; b.msSum += ms; }
      if (b !== cur) continue;
      const obj = e.objective || objOf[qid] || "";
      const s = (Q[qid] && Q[qid].subj) || (obj && subjByObj[obj]) || "Other";
      const sr = subj[s] || (subj[s] = { subj: s, n: 0, ok: 0 });
      sr.n++; if (ok) sr.ok++;
      const cf = wkConf(e);
      if (cf) {
        confN++;
        if (cf === 3 && !ok && !cwSeen.has(qid)) { cwSeen.add(qid); confWrong.push({ qid, obj: e.objective || objOf[qid] || "", exam: e.exam || "" }); }
        if (cf === 1 && ok) guessOk++;
      }
      const pb = pace[e.exam];
      if (pb && ms != null) { if (e.msCapped) pb.capped++; else pb.all.push(ms); }
    }
    if (!snap0) snap0 = snapshot();
    let doneEnd = 0, overdueEnd = 0, restWeek = 0, nextWeek = 0;
    const nx0 = wkAdd(we, 1), nx1 = wkAdd(we, 7);
    rec.forEach((r, k) => {
      if (r.applied) doneEnd++;
      const due = r.due;
      if (!due) return;
      if (due <= refEnd) { overdueEnd++; if (due >= ws) arrived.add(k); }
      else if (due <= we) restWeek++;
      else if (due >= nx0 && due <= nx1) nextWeek++;
    });
    [cur, prev].forEach((b) => { b.studyDays = b.days.filter((x) => x.n).length; });
    // 소화
    const unsolvedAt = (d) => {
      let n = 0;
      Object.keys(Q).forEach((id) => {
        const c = Q[id].created;
        if (c && c > d) return;
        const f = firstDay[id];
        if (!(f && f <= d)) n++;
      });
      return n;
    };
    let newQ = 0, firstSolved = 0;
    Object.keys(Q).forEach((id) => { const c = Q[id].created; if (c && c >= ws && c <= we) newQ++; });
    Object.keys(firstDay).forEach((id) => { const f = firstDay[id]; if (f >= ws && f <= we) firstSolved++; });
    const unsolvedStart = unsolvedAt(pe), unsolvedEnd = unsolvedAt(we);
    const D = Math.max(1, wkDiff(ws, refEnd < ws ? ws : refEnd) + 1);
    const eta = typeof digestEta === "function" ? digestEta(unsolvedEnd, firstSolved, newQ, D) : null;
    // 과목 — 집중 기간이 그 주에 걸친 과목을 맨 위에
    const periods = Array.isArray(o.focus) ? o.focus : [];
    const focusSubs = {};
    periods.forEach((p) => { if (p && p.subject && p.from <= we && p.to >= ws) focusSubs[p.subject] = true; });
    const subjects = Object.keys(subj).map((k) => {
      const r = subj[k];
      return { subj: r.subj, n: r.n, ok: r.ok, acc: wkRate(r.ok, r.n), focus: !!focusSubs[r.subj] };
    }).sort((a, b) => (a.focus !== b.focus ? (a.focus ? -1 : 1) : b.n - a.n || (a.subj < b.subj ? -1 : a.subj > b.subj ? 1 : 0)));
    Object.keys(focusSubs).sort().forEach((s) => {
      if (!subj[s]) subjects.splice(subjects.filter((r) => r.focus).length, 0, { subj: s, n: 0, ok: 0, acc: null, focus: true });
    });
    // 확신도 · 속도
    const paceRows = WK_EXAMS.map(([ex, label]) => {
      const pb = pace[ex], n = pb.all.length, med = wkMedian(pb.all);
      return { exam: ex, label, n, capped: pb.capped, medianSec: n >= WK_MIN ? Math.round(med / 100) / 10 : null };
    });
    const hasSig = confN > 0 || paceRows.some((r) => r.n || r.capped);
    // 다음 주에 걸린 것 — 집중 기간(다음 주 끝까지 시작하고 아직 안 끝난 것)
    const ref = current ? today : nx0;
    const focusNext = periods.filter((p) => p && p.subject && p.to >= ref && p.from <= nx1).map((p) => {
      const start = p.from > ref ? p.from : ref;
      let un = 0;
      Object.keys(Q).forEach((id) => {
        const q = Q[id];
        if (q.subj !== p.subject || (q.created && q.created > we)) return;
        const f = firstDay[id];
        if (!(f && f <= we)) un++;
      });
      return { subject: p.subject, label: p.label || "", from: p.from, to: p.to, daysLeft: wkDiff(start, p.to) + 1, unsolved: un };
    });
    return {
      week: { from: ws, to: we }, prev: { from: ps, to: pe }, today, current, refEnd, min: WK_MIN, steps: steps.slice(),
      act: cur, prevAct: prev,
      cmp: {
        n: cur.n - prev.n, first: cur.first.n - prev.first.n, retry: cur.retry.n - prev.retry.n, variant: cur.variant.n - prev.variant.n,
        studyDays: cur.studyDays - prev.studyDays, msSum: cur.msSum - prev.msSum,
        acc: wkAccCmp(cur, prev), firstAcc: wkAccCmp(cur.first, prev.first),
      },
      digest: { newQ, firstSolved, unsolvedStart, unsolvedEnd, change: unsolvedEnd - unsolvedStart, days: D, eta },
      review: { arrived: arrived.size, redone: redone.size, overdueStart: snap0.overdue, carriedRedone: carried.size,
        overdueEnd, restWeek, nextWeek, doneStart: snap0.done, doneEnd, doneChange: doneEnd - snap0.done },
      subjects,
      signals: { has: hasSig, confN, guessOk, confWrong, pace: paceRows },
      next: { overdue: overdueEnd, restWeek, nextWeek, focus: focusNext },
    };
  }
  // 마크다운(「이 주 리포트 복사」) — names: {과목 열쇠: 보일 이름}. weekly_report.py 의 markdown() 과 글자까지 같다.
  function wkPct(ok, n) { return n ? (n >= WK_MIN ? `${ok}/${n} (${Math.round((ok * 100) / n)}%)` : `${ok}/${n}`) : "-"; }
  function wkSigned(d, unit) { return d > 0 ? `▲${d}${unit || ""}` : d < 0 ? `▼${-d}${unit || ""}` : "0"; }
  function wkMin(ms) { return Math.round(ms / 60000); }
  function wkMd(d) { const p = String(d).split("-"); return `${+p[1]}/${+p[2]}`; }
  function weekLines(st, names) {
    const nm = (s) => (names && names[s]) || s;
    const A = st.act, C = st.cmp, G = st.digest, R = st.review, S = st.signals;
    const L = [];
    L.push(`# MedKOS 주간 리포트 ${st.week.from} ~ ${st.week.to}`);
    if (st.current) L.push(`(이번 주 · ${st.today}까지 ${wkDiff(st.week.from, st.today) + 1}일)`);
    L.push("", "## 한 일");
    L.push(`- 푼 문항 ${A.n} (처음 ${A.first.n} · 다시 ${A.retry.n} · 변형 ${A.variant.n})`);
    L.push(`- 정답: 전체 ${wkPct(A.ok, A.n)} · 첫 풀이 ${wkPct(A.first.ok, A.first.n)}`);
    L.push(`- 공부한 날 ${A.studyDays}일`);
    L.push(A.msN ? `- 걸린 시간 합 ${wkMin(A.msSum)}분 (시간이 기록된 ${A.msN}문항 기준)` : "- 걸린 시간: 시간이 기록된 답 없음");
    L.push(`- 요일별: ${A.days.map((d, i) => `${WK_DOW[i]} ${d.n}`).join(" · ")}`);
    L.push("", `## 지난주와 비교 (${st.prev.from} ~ ${st.prev.to})`);
    L.push(`- 푼 문항 ${wkSigned(C.n)} · 처음 ${wkSigned(C.first)} · 다시 ${wkSigned(C.retry)} · 변형 ${wkSigned(C.variant)} · 공부한 날 ${wkSigned(C.studyDays, "일")}`);
    L.push(`- 걸린 시간 합 ${wkSigned(wkMin(A.msSum) - wkMin(st.prevAct.msSum), "분")}`);
    const accLine = (label, c) => `- ${label} ` + (c.hold ? `판정 보류 (두 주 모두 ${st.min}문항 이상일 때만)` : `${wkSigned(c.diff, "%p")}`);
    L.push(accLine("전체 정답률", C.acc));
    L.push(accLine("첫 풀이 정답률", C.firstAcc));
    L.push("", "## 소화");
    L.push(`- 새로 생긴 문항 ${G.newQ} · 처음 푼 문항 ${G.firstSolved}`);
    L.push(`- 안 푼 문항 ${G.unsolvedStart} → ${G.unsolvedEnd} (${wkSigned(G.change)})`);
    const E = G.eta;
    if (E) {
      L.push(E.weeks == null ? `- 이 주에 처음 푼 문항이 없어 남은 기간은 계산하지 않음`
        : E.stuck ? `- 하루 새로 쌓인 ${E.newPerDay} ≥ 하루 처음 푼 ${E.perDay} — 이 속도면 안 푼 문항이 줄지 않음`
          : `- 이 속도(하루 처음 푼 ${E.perDay} · 새로 쌓인 ${E.newPerDay})면 안 푼 ${G.unsolvedEnd}문항에 약 ${E.weeks}주 (그동안 약 ${E.more}문항 더 쌓임)`);
    }
    L.push("", `## 복습 (간격 ${st.steps.join(" · ")}일)`);
    L.push(`- 이 주에 예정일이 된 목표 ${R.arrived} · 그중 다시 푼 것 ${R.redone}`);
    L.push(`- 주 시작에 이미 밀려 있던 목표 ${R.overdueStart} · 그중 이 주에 푼 것 ${R.carriedRedone}`);
    L.push(`- 밀린 목표 ${R.overdueEnd} (${st.current ? "오늘" : "주말"} 기준)` + (R.restWeek ? ` · 이번 주 남은 예정 ${R.restWeek}` : ""));
    L.push(`- 다음 주 예정 ${R.nextWeek}`);
    L.push(`- 재확인 완료 목표 ${R.doneStart} → ${R.doneEnd} (${wkSigned(R.doneChange)})`);
    L.push("", "## 과목");
    if (st.subjects.length) {
      L.push("| 과목 | 푼 수 | 정답 |", "|---|---:|---:|");
      st.subjects.forEach((r) => L.push(`| ${nm(r.subj)}${r.focus ? " (집중)" : ""} | ${r.n} | ${wkPct(r.ok, r.n)} |`));
    } else L.push("- 푼 문항 없음");
    if (S.has) {
      L.push("", "## 확신도 · 속도");
      L.push(`- 확신한 오답 ${S.confWrong.length}` + (S.confWrong.length ? `: ${S.confWrong.map((x) => x.qid).join(", ")}` : ""));
      L.push(`- 찍어서 맞힘 ${S.guessOk} (확신도를 고른 답 ${S.confN}개 중)`);
      L.push(`- 중앙 풀이 시간: ` + S.pace.filter((p) => p.n || p.capped).map((p) => `${p.label} ` + (p.medianSec == null ? `판정 보류 (${p.n}문항)` : `${p.medianSec}초 (${p.n}문항)`)).join(" · "));
    }
    L.push("", "## 다음 주에 걸린 것");
    weekNext(st, nm).forEach((x) => L.push(`- ${x}`));
    return L;
  }
  // 사실 목록 최대 3줄
  function weekNext(st, nm) {
    const N = st.next, out = [];
    out.push(`밀린 복습 ${N.overdue}개` + (N.restWeek ? ` · 이번 주 남은 예정 ${N.restWeek}개` : ""));
    out.push(`다음 주(${wkMd(wkAdd(st.week.to, 1))}~${wkMd(wkAdd(st.week.to, 7))}) 예정 ${N.nextWeek}개`);
    if (N.focus.length) {
      out.push(N.focus.map((f) => `집중 ${f.label || nm(f.subject)}` + (f.label ? ` (${nm(f.subject)})` : "")
        + ` ${wkMd(f.from)}~${wkMd(f.to)} · 남은 ${f.daysLeft}일 · 안 푼 문항 ${f.unsolved}개`).join(" / "));
    }
    return out.slice(0, 3);
  }
  function weeklyMarkdown(st, names) { return weekLines(st, names).join("\n") + "\n"; }
  /* </weekly-stats> */

  /* ---------- 화면 ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function today() { return typeof todayStr === "function" ? todayStr() : wkKst(new Date().toISOString()); }
  function events() { return typeof LEARN === "object" && LEARN.load ? LEARN.load() : []; }
  function steps() { try { return typeof LEARN === "object" && LEARN.reviewSteps ? LEARN.reviewSteps() : [1, 7]; } catch (e) { return [1, 7]; } }
  function focus() { try { return typeof loadFocus === "function" ? loadFocus() : []; } catch (e) { return []; } }
  let QCACHE = null;
  function questions() {
    if (QCACHE) return QCACHE;
    const seenQ = new Set(), out = [];
    // app.js 의 전역 덱(최상위 const — 이 파일이 먼저 읽히므로 부를 때 찾는다)
    let decks = [];
    try { decks = [KMLE, USMLE, IMAGING]; } catch (e) { decks = []; }
    const canon = typeof subjCanon === "function" ? subjCanon : (q) => q.subject || "Other";
    decks.forEach((arr) => (arr || []).forEach((q) => {
      if (q && q.id && !seenQ.has(q.id)) { seenQ.add(q.id); out.push({ id: q.id, subj: canon(q), created: q.created || "", obj: q.objective || "" }); }
    }));
    if (out.length) QCACHE = out;
    return out;
  }
  function names() {
    const out = {};
    const f = typeof subjBoth === "function" ? subjBoth : null;
    if (!f) return out;
    questions().forEach((q) => { if (!(q.subj in out)) out[q.subj] = f(q.subj); });
    focus().forEach((p) => { if (!(p.subject in out)) out[p.subject] = f(p.subject); });
    return out;
  }
  let CACHE = { k: "", st: null };
  function stats(ws) {
    const ev = events(), t = today();
    const k = `${ws}|${t}|${ev.length}|${ev.length ? ev[ev.length - 1].eid : ""}|${questions().length}|${steps().join(",")}|${JSON.stringify(focus())}`;
    if (CACHE.k === k) return CACHE.st;
    const st = weekStats(ev, ws, questions(), { steps: steps(), today: t, focus: focus() });
    CACHE = { k, st };
    return st;
  }

  let WEEK = "";              // 보고 있는 주(월요일) — 비면 이번 주
  function thisMonday() { return wkMonday(today()); }

  function bars(A) {
    const max = Math.max(1, ...A.days.map((d) => d.n));
    return `<div class="an-days wk-days">` + A.days.map((d, i) => {
      const h = d.n ? Math.max(12, Math.round((d.n / max) * 100)) : 4;
      const okPct = d.n ? Math.round((d.ok / d.n) * 100) : 0;
      return `<div class="an-day" title="${esc(`${d.day} (${WK_DOW[i]}): ${d.n}문항 · 정답 ${d.ok}`)}">`
        + `<div class="an-dbar-wrap"><div class="an-dbar${d.n ? "" : " empty"}" style="height:${h}%"><div class="an-dbar-ok" style="height:${okPct}%"></div></div></div>`
        + `<div class="an-dcnt">${d.n || ""}</div><div class="an-dlbl">${WK_DOW[i]} ${+d.day.slice(8)}</div></div>`;
    }).join("") + `</div>`;
  }
  function kpi(k, v, sub) { return `<div class="an-kpi"><div class="an-k">${k}</div><div class="an-v">${v}</div>${sub ? `<div class="muted small">${sub}</div>` : ""}</div>`; }
  function html(st) {
    const nm = names(), N = (s) => esc(nm[s] || s);
    const A = st.act, C = st.cmp, G = st.digest, R = st.review, S = st.signals;
    const tm = thisMonday();
    const label = st.week.from === tm ? "이번 주" : st.week.from === wkAdd(tm, -7) ? "지난주" : "그 전";
    const head = `<div class="wk-head"><h3>주간 리포트 <span class="muted small">${label} · ${esc(st.week.from)} ~ ${esc(st.week.to)}</span></h3>`
      + `<div class="wk-nav" role="group" aria-label="주 고르기">`
      + `<button type="button" class="small" data-wk="-7">◀ 앞 주</button>`
      + `<button type="button" class="small" data-wk="+7"${st.week.from >= tm ? " disabled" : ""}>다음 주 ▶</button>`
      + `<button type="button" class="small" data-wk="0"${st.week.from === tm ? " disabled" : ""}>이번 주</button>`
      + `<button type="button" class="small" data-wk="copy">이 주 리포트 복사</button>`
      + `<span class="muted small wk-msg" aria-live="polite"></span></div></div>`;
    if (!A.n && !R.arrived && !R.overdueStart && !R.overdueEnd && !R.nextWeek && !R.doneStart && !G.newQ) {
      return head + `<p class="muted small">이 주에는 학습 기록이 없습니다.</p>`;
    }
    const ms = A.msN ? `${Math.round(A.msSum / 60000)}분` : "-";
    let h = head + `<div class="an-kpis">`
      + kpi("푼 문항", `${A.n}`, `처음 ${A.first.n} · 다시 ${A.retry.n} · 변형 ${A.variant.n}`)
      + kpi("정답 (전체 · 첫 풀이)", `${esc(wkPct(A.ok, A.n))}`, `첫 풀이 ${esc(wkPct(A.first.ok, A.first.n))} · %는 ${st.min}문항 이상일 때만`)
      + kpi("공부한 날", `${A.studyDays}일`, st.current ? `오늘(${esc(st.today)})까지` : "7일 중")
      + kpi("걸린 시간 합", ms, A.msN ? `시간이 기록된 ${A.msN}문항 기준` : "시간이 기록된 답 없음")
      + `</div>` + bars(A);
    const accTxt = (c) => (c.hold ? `<span class="muted">판정 보류</span>` : esc(wkSigned(c.diff, "%p")));
    const P = st.prevAct, mn = (x) => Math.round(x / 60000);
    const row = (k, p, c, d) => `<tr><th>${k}</th><td>${p} → ${c}</td><td>${d}</td></tr>`;
    h += `<div class="wk-grid">`
      + `<div class="an-sec wk-wide"><h3>지난주와 비교 <span class="muted small">${esc(st.prev.from)} ~ ${esc(st.prev.to)}</span></h3>`
      + `<table class="an-sig"><thead><tr><th></th><th>지난주 → 이 주</th><th>차이</th></tr></thead><tbody>`
      + row("푼 문항", P.n, A.n, wkSigned(C.n))
      + row("처음 푼 문항", P.first.n, A.first.n, wkSigned(C.first))
      + row("다시 푼 문항", P.retry.n, A.retry.n, wkSigned(C.retry))
      + row("변형", P.variant.n, A.variant.n, wkSigned(C.variant))
      + row("공부한 날", P.studyDays, A.studyDays, wkSigned(C.studyDays, "일"))
      + row("걸린 시간 합(분)", mn(P.msSum), mn(A.msSum), wkSigned(mn(A.msSum) - mn(P.msSum), "분"))
      + row("전체 정답률", esc(wkPct(P.ok, P.n)), esc(wkPct(A.ok, A.n)), accTxt(C.acc))
      + row("첫 풀이 정답률", esc(wkPct(P.first.ok, P.first.n)), esc(wkPct(A.first.ok, A.first.n)), accTxt(C.firstAcc))
      + `</tbody></table><p class="muted small">정답률 차이는 두 주 모두 ${st.min}문항 이상일 때만 냅니다. 걸린 시간은 시간이 기록된 답만(지난주 ${P.msN} · 이 주 ${A.msN}문항).</p></div>`;
    const E = G.eta;
    const etaTxt = !E ? "" : E.weeks == null ? "이 주에 처음 푼 문항이 없어 남은 기간은 계산하지 않습니다."
      : E.stuck ? `하루 새로 쌓인 ${E.newPerDay}문항 ≥ 하루 처음 푼 ${E.perDay}문항 — 이 속도면 안 푼 문항이 줄지 않습니다.`
        : `이 속도(하루 처음 푼 ${E.perDay} · 새로 쌓인 ${E.newPerDay})면 안 푼 ${G.unsolvedEnd}문항에 약 ${E.weeks}주(그동안 약 ${E.more}문항 더 쌓임).`;
    h += `<div class="an-sec"><h3>소화</h3><table class="an-sig"><tbody>`
      + `<tr><th>새로 생긴 문항</th><td>${G.newQ}</td></tr><tr><th>처음 푼 문항</th><td>${G.firstSolved}</td></tr>`
      + `<tr><th>안 푼 문항</th><td>${G.unsolvedStart} → ${G.unsolvedEnd} (${wkSigned(G.change)})</td></tr></tbody></table>`
      + `<p class="small">${esc(etaTxt)}</p><p class="muted small">문항 목록(${esc(st.week.to)}까지 만든 것) 기준 · 속도는 이 주의 ${G.days}일로 셉니다.</p></div>`;
    h += `<div class="an-sec"><h3>복습 <span class="muted small">간격 ${esc(st.steps.join(" · "))}일</span></h3><table class="an-sig"><tbody>`
      + `<tr><th>이 주에 예정일이 된 목표</th><td>${R.arrived}</td></tr><tr><th>그중 다시 푼 것</th><td>${R.redone}</td></tr>`
      + `<tr><th>주 시작에 밀려 있던 목표 · 이 주에 푼 것</th><td>${R.overdueStart} · ${R.carriedRedone}</td></tr>`
      + `<tr><th>밀린 목표(${st.current ? "오늘" : "주말"} 기준)</th><td>${R.overdueEnd}</td></tr>`
      + (R.restWeek ? `<tr><th>이번 주 남은 예정</th><td>${R.restWeek}</td></tr>` : "")
      + `<tr><th>다음 주 예정</th><td>${R.nextWeek}</td></tr>`
      + `<tr><th>재확인 완료 목표</th><td>${R.doneStart} → ${R.doneEnd} (${wkSigned(R.doneChange)})</td></tr></tbody></table>`
      + `<p class="muted small">「다시 푼 것」= 예정일 뒤 이 주 안에 그 목표 문항(변형 포함)을 푼 것(맞힘 · 틀림 모두).</p></div>`;
    h += `</div>`;
    h += `<div class="an-sec"><h3>과목</h3>` + (st.subjects.length
      ? `<table class="an-sig"><thead><tr><th>과목</th><th>푼 수</th><th>정답</th></tr></thead><tbody>`
        + st.subjects.map((r) => `<tr><th>${N(r.subj)}${r.focus ? ` <span class="wk-focus">집중</span>` : ""}</th><td>${r.n}</td><td>${esc(wkPct(r.ok, r.n))}</td></tr>`).join("")
        + `</tbody></table><p class="muted small">정답률(%)은 과목마다 ${st.min}문항 이상일 때만 냅니다. 다시 풀기 · 변형 포함.</p>`
      : `<p class="muted small">이 주에 푼 문항이 없습니다.</p>`) + `</div>`;
    if (S.has) {
      const cw = S.confWrong.map((x) => `<li><a href="index.html?q=${encodeURIComponent(x.qid)}" data-wk-q="${esc(x.qid)}">${esc(x.qid)}</a>`
        + (x.obj && x.obj.indexOf("cn.") === 0 ? ` · <a href="index.html?concept=${encodeURIComponent(x.obj)}" data-wk-c="${esc(x.obj)}">정리본</a>` : "") + `</li>`).join("");
      const pc = S.pace.filter((p) => p.n || p.capped).map((p) => `<tr><th>${esc(p.label)}</th><td>${p.n}</td><td>${p.medianSec == null ? `<span class="muted">판정 보류</span>` : p.medianSec + "초"}</td></tr>`).join("");
      h += `<div class="an-sec"><h3>확신도 · 속도</h3>`
        + `<p class="small">확신한 오답 ${S.confWrong.length} · 찍어서 맞힘 ${S.guessOk} <span class="muted">(확신도를 고른 답 ${S.confN}개 중)</span></p>`
        + (cw ? `<ul class="wk-list">${cw}</ul>` : "")
        + (pc ? `<table class="an-sig"><thead><tr><th>종목</th><th>답</th><th>중앙 풀이 시간</th></tr></thead><tbody>${pc}</tbody></table>`
          + `<p class="muted small">중앙값은 종목마다 ${st.min}문항 이상일 때만 · 10분 상한으로 기록된 답은 뺍니다.</p>` : "")
        + `</div>`;
    }
    h += `<div class="an-sec"><h3>다음 주에 걸린 것</h3><ul class="wk-list">`
      + weekNext(st, (s) => nm[s] || s).map((x) => `<li>${esc(x)}</li>`).join("") + `</ul></div>`;
    return h;
  }

  function copyText(text, done) {
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.top = "-1000px";
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
  }

  function draw(box) {
    const ws = WEEK || thisMonday();
    let st;
    try { st = stats(ws); } catch (e) { box.innerHTML = `<p class="muted small">주간 리포트를 계산하지 못했습니다.</p>`; return; }
    box.innerHTML = html(st);
    box.querySelectorAll("button[data-wk]").forEach((b) => {
      b.onclick = () => {
        const v = b.getAttribute("data-wk");
        if (v === "copy") {
          const msg = box.querySelector(".wk-msg");
          copyText(weeklyMarkdown(st, names()), (ok) => { if (msg) msg.textContent = ok ? "복사했습니다." : "복사하지 못했습니다."; });
          return;
        }
        const tm = thisMonday();
        WEEK = v === "0" ? "" : wkAdd(ws, +v);
        if (WEEK >= tm) WEEK = "";
        draw(box);
      };
    });
    box.querySelectorAll("a[data-wk-q]").forEach((a) => {
      a.onclick = (e) => { if (typeof openSingleQuestion === "function") { e.preventDefault(); openSingleQuestion(a.getAttribute("data-wk-q")); } };
    });
    box.querySelectorAll("a[data-wk-c]").forEach((a) => {
      a.onclick = (e) => { if (typeof renderReview === "function") { e.preventDefault(); renderReview(a.getAttribute("data-wk-c")); } };
    });
  }

  // 「📊 학습·약점 분석」 화면 맨 위(제목 줄 바로 아래)에 구역을 두고 그린다
  function mount() {
    const sec = document.getElementById("analytics");
    if (!sec) return;
    let box = document.getElementById("wkBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "wkBox";
      box.className = "wk";
      const row = sec.querySelector(".row");
      if (row && row.parentNode === sec) row.insertAdjacentElement("afterend", box);
      else sec.insertBefore(box, document.getElementById("anBody"));
    }
    draw(box);
  }

  // 첫 화면 「오늘의 학습」 카드 맨 아래 한 줄 — 이번 주 숫자 + 리포트 열기
  function homeLine(card) {
    if (!card) return;
    let p = document.getElementById("wkLine");
    if (!p) {
      p = document.createElement("p");
      p.id = "wkLine";
      p.className = "wk-line small muted";
      card.appendChild(p);
    }
    let st;
    try { st = stats(thisMonday()); } catch (e) { p.textContent = ""; return; }
    p.innerHTML = `이번 주(${esc(wkMd(st.week.from))}~) ${st.act.n}문항 · ${st.act.studyDays}일 · 밀린 복습 ${st.review.overdueEnd} `
      + `<a href="index.html?view=analytics" id="wkOpen">주간 리포트 →</a>`;
    const a = document.getElementById("wkOpen");
    a.onclick = (e) => { if (typeof renderAnalytics === "function") { e.preventDefault(); WEEK = ""; renderAnalytics(); } };
  }

  window.MEDKOS_WEEKLY = { mount, homeLine, weekStats, weeklyMarkdown, wkMonday };
})();
