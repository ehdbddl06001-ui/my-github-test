/* research-app.js — 「도전! 논문 준비」(docs/research.js ← content/ailab/paper-prep/*.md)
   설계: 1 Main(ECG) + 3 Sub 연구 트랙 · 확정/쟁점 2단 보드 · 나↔Claude 왕복 스레드 · 주간 15분 미션 ·
         papers.html 논문 연동 · MEDKOS_TRACKS_SYNC 암호화 자동 동기화. 색 값은 style.css 변수만 사용. */
(function () {
  "use strict";

  var DATA = window.MEDKOS_RESEARCH || { tracks: [], stages: {}, stageOrder: [] };
  var SYNC = typeof MEDKOS_TRACKS_SYNC === "object" ? MEDKOS_TRACKS_SYNC : null;
  var KEY = "medkos_research";
  var root = document.getElementById("rsRoot");
  var backupOpen = false;
  var backupMsg = "";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function trackOf(id) {
    return (DATA.tracks || []).find(function (t) { return t.id === id; }) || null;
  }

  /* <research-rules> — DOM 없이 도는 순수 집계 · 스레드 · 프롬프트 규칙(test_research.py 가 떼어 시험한다) */
  function calcTrackStats(track, checks) {
    checks = checks && typeof checks === "object" ? checks : {};
    var mileTotal = 0, mileDone = 0, stepCounts = [];
    (track.milestones || []).forEach(function (ms) {
      var stTot = (ms.items || []).length, stDone = 0;
      (ms.items || []).forEach(function (_, idx) {
        if (checks[track.id + ":m" + ms.step + ":" + idx]) stDone++;
      });
      mileTotal += stTot;
      mileDone += stDone;
      stepCounts.push({ step: ms.step, done: stDone, total: stTot });
    });
    var missTotal = (track.missions || []).length, missDone = 0;
    (track.missions || []).forEach(function (_, idx) {
      if (checks[track.id + ":w:" + idx]) missDone++;
    });
    var allTotal = mileTotal + missTotal;
    var allDone = mileDone + missDone;
    var pct = allTotal ? Math.round(allDone / allTotal * 100) : 0;
    return {
      mileDone: mileDone, mileTotal: mileTotal,
      missDone: missDone, missTotal: missTotal,
      done: allDone, total: allTotal, pct: pct,
      steps: stepCounts
    };
  }

  function nextTurnWho(thread) {
    var arr = Array.isArray(thread) ? thread : [];
    if (!arr.length) return "나";
    return arr[arr.length - 1].who === "Claude" ? "나" : "Claude";
  }

  function buildClaudePrompt(track, draft, savedPapersObj, checks, todayStr, includePapers) {
    var st = calcTrackStats(track, checks);
    var saved = [];
    if (includePapers && savedPapersObj && typeof savedPapersObj === "object") {
      Object.keys(savedPapersObj).forEach(function (pid) {
        var it = savedPapersObj[pid];
        if (it && (it.title || pid)) saved.push(it);
      });
      saved.sort(function (a, b) { return String(b.added || "") < String(a.added || "") ? -1 : 1; });
    }
    var lastClaude = null;
    (track.thread || []).forEach(function (t) { if (t.who === "Claude") lastClaude = t; });
    var lines = [
      "[MedKOS 도전! 논문 준비 · " + track.id + "]",
      "규칙: .claude/skills/paper-prep/SKILL.md",
      "원본 파일: " + track.path,
      "트랙: " + track.subtopic + " (" + (track.priority === "main" ? "Main 1순위" : "Sub") + " · 단계: " + (track.stageLabel || track.stage) + " · " + (track.pkRotation || "") + ")",
      "진척(" + todayStr + "): 마일스톤 " + st.mileDone + "/" + st.mileTotal + " · 이번 주 15분 미션 " + st.missDone + "/" + st.missTotal
    ];
    if (track.repoTarget === "ecg-lab") {
      lines.push("저장소 경계(필수): 실제 ECG 실험 코드/수치는 " + (track.externalRepoUrl || "ehdbddl06001-ui/ecg-lab") + " 에 두고, 이 파일엔 설계·결정·대화·URL만 남긴다.");
    }
    if ((track.decisions || []).length) {
      lines.push("", "현재 확정된 결정:");
      track.decisions.forEach(function (d) { lines.push("- " + (d.title ? d.title + ": " : "") + d.body); });
    }
    if ((track.issues || []).length) {
      lines.push("", "아직 고민 중인 쟁점:");
      track.issues.forEach(function (d) { lines.push("- " + (d.title ? d.title + ": " : "") + d.body); });
    }
    if (lastClaude) {
      lines.push("", "직전 Claude 차례(" + lastClaude.date + ") 요약:", lastClaude.md);
    }
    lines.push("", "내 생각 / 답변(" + todayStr + "):", (draft || "").trim() || "(이번엔 글 없이 — 직전 질문/쟁점을 바탕으로 다음 단계 제안을 부탁)");
    if (saved.length) {
      lines.push("", "papers.html 에서 이 트랙에 담아 둔 참고 논문(" + saved.length + "편):");
      saved.slice(0, 8).forEach(function (p) {
        lines.push("- " + (p.title || p.id) + (p.date ? " (" + p.date + ")" : "") + (p.note ? " — 메모: " + p.note : ""));
      });
    }
    lines.push(
      "",
      "부탁:",
      "1. `" + track.path + "` 를 읽고 내 글을 `## 연구 대화 스레드` 끝에 `### 나 · " + todayStr + "` 로 그대로 붙인다(글이 비었으면 생략).",
      "2. 합의된 내용은 `## 확정된 결정`으로 올리고 `## 아직 고민 중인 쟁점`과 `## 이번 주 15분 미션`을 3학년 PK 리듬에 맞게 다듬는다.",
      "3. 이어서 `### Claude · " + todayStr + "` 로 답하며 근거 문헌(도구로 확인한 PMID/DOI/arXiv만)과 예상 반론을 정리하고, 마지막엔 5분 안에 답할 질문 1~2개로 끝낸다.",
      "4. `python pipelines/export_research_web.py --check && python pipelines/export_research_web.py` 로 번들을 갱신하고 `publish.py` 절차대로 반영한다."
    );
    return lines.join("\n");
  }
  function ideaTokens(s) {
    return new Set((String(s || "").normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || [])
      .filter(t => !["the","of","for","and","with","in","to","on","or","an","is","from","연구"].includes(t)));
  }
  function checkIdeaOverlap(query,papers) {
    const terms = ideaTokens(query), q = encodeURIComponent(query.trim());
    const rows = [];
    if (terms.size) for (const p of papers) {
      const tokens = p.tokens || ideaTokens([p.title,p.abstract,...(p.tags || [])].join(" "));
      const overlap = [...terms].filter(t=>tokens.has(t));
      if (overlap.length) rows.push({id:p.id,title:p.title,overlap,score:overlap.length/terms.size});
    }
    rows.sort((a,b)=>b.score-a.score || a.id.localeCompare(b.id));
    const best = rows[0];
    return {top:rows.slice(0,5),risk:!terms.size ? "입력 대기" : terms.size < 2 ? "키워드 추가 필요" :
        best && best.score >= .75 ? "높음" : best && best.score >= .4 ? "중간" : "낮음",
      links:{PubMed:"https://pubmed.ncbi.nlm.nih.gov/?term="+q,OpenAlex:"https://openalex.org/works?search="+q,
        "ClinicalTrials.gov":"https://clinicaltrials.gov/search?term="+q}};
  }

  /* </research-rules> */

  function defaultLocal() {
    return { checks: {}, draft: {}, papers: {}, active: "", meta: null };
  }
  function loadLocal() {
    try {
      var st = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!st || typeof st !== "object") st = defaultLocal();
      if (!st.checks || typeof st.checks !== "object") st.checks = {};
      if (!st.draft || typeof st.draft !== "object") st.draft = {};
      if (!st.papers || typeof st.papers !== "object") st.papers = {};
      if (typeof st.active !== "string") st.active = "";
      return st;
    } catch (e) {
      return defaultLocal();
    }
  }
  function computeMeta(st) {
    var tracks = DATA.tracks || [];
    var tot = 0, done = 0, mTot = 0, mDone = 0, paperCount = 0;
    var mainId = "", mainPct = 0;
    tracks.forEach(function (tr) {
      var s = calcTrackStats(tr, st.checks);
      tot += s.total; done += s.done;
      mTot += s.missTotal; mDone += s.missDone;
      var tp = st.papers[tr.id] && typeof st.papers[tr.id] === "object" ? Object.keys(st.papers[tr.id]).length : 0;
      paperCount += tp;
      if (tr.priority === "main") { mainId = tr.id; mainPct = s.pct; }
    });
    return {
      total: tot, done: done,
      missionTotal: mTot, missionDone: mDone,
      paperCount: paperCount,
      active: st.active || mainId || (tracks[0] ? tracks[0].id : ""),
      mainId: mainId, mainPct: mainPct,
      updated: new Date().toISOString()
    };
  }
  function saveLocal(st, touchDetail) {
    st.meta = computeMeta(st);
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { return null; }
    if (SYNC && SYNC.touch && touchDetail !== false) SYNC.touch("research", touchDetail || {});
    return st;
  }

  function syncPillText() {
    if (!SYNC) return "";
    var st = SYNC.status();
    return (st && st.text) || "클라우드 동기화 준비";
  }
  function updateSyncUi() {
    var st = syncPillText();
    var p = document.getElementById("rsSyncStatus");
    if (p) p.textContent = st;
    var m = document.getElementById("rsSyncPanelMsg");
    if (m) m.textContent = st;
  }

  function inlineMd(s) {
    var h = esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
        var u = String(url).replace(/&amp;/g, "&");
        var ext = /^https?:\/\//i.test(u);
        return '<a href="' + esc(u) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + label + "</a>";
      });
    return h;
  }
  function mdBlock(text) {
    var lines = String(text || "").split("\n"), out = "", i = 0, m;
    while (i < lines.length) {
      var ln = lines[i];
      if (!ln.trim()) { i++; continue; }
      if (/^\s*[-*]\s+/.test(ln)) {
        out += "<ul>";
        while (i < lines.length && (m = /^\s*[-*]\s+(.*)$/.exec(lines[i]))) {
          out += "<li>" + inlineMd(m[1].trim()) + "</li>";
          i++;
        }
        out += "</ul>";
        continue;
      }
      if (/^\s*\d+\.\s+/.test(ln)) {
        out += "<ol>";
        while (i < lines.length && (m = /^\s*\d+\.\s+(.*)$/.exec(lines[i]))) {
          out += "<li>" + inlineMd(m[1].trim()) + "</li>";
          i++;
        }
        out += "</ol>";
        continue;
      }
      var buf = [];
      while (i < lines.length && lines[i].trim() && !/^\s*(?:[-*]|\d+\.)\s+/.test(lines[i])) {
        buf.push(inlineMd(lines[i].trim()));
        i++;
      }
      out += "<p>" + buf.join("<br />") + "</p>";
    }
    return out;
  }

  function copyText(text, done) {
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        if (done) done();
      } catch (e) {}
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { if (done) done(); }, fallback);
    } else {
      fallback();
    }
  }

  function backupPayload(st) {
    return JSON.stringify({ kind: "medkos-research-backup", v: 1, exportedAt: new Date().toISOString(), state: st }, null, 2);
  }
  function applyBackup(raw, mode) {
    var parsed;
    try { parsed = JSON.parse(raw); } catch (e) { return "JSON 형식이 올바르지 않습니다."; }
    var src = parsed && parsed.state && typeof parsed.state === "object" ? parsed.state : parsed;
    if (!src || typeof src !== "object") return "백업 안에 유효한 데이터가 없습니다.";
    if (mode === "replace") {
      var clean = {
        checks: src.checks && typeof src.checks === "object" ? src.checks : {},
        draft: src.draft && typeof src.draft === "object" ? src.draft : {},
        papers: src.papers && typeof src.papers === "object" ? src.papers : {},
        active: typeof src.active === "string" ? src.active : ""
      };
      saveLocal(clean, { all: true });
      return "이 기기의 논문 준비 기록을 백업으로 덮어썼습니다.";
    }
    var cur = loadLocal();
    Object.keys(src.checks || {}).forEach(function (k) { if (src.checks[k]) cur.checks[k] = true; });
    Object.keys(src.draft || {}).forEach(function (k) { if (src.draft[k] && !cur.draft[k]) cur.draft[k] = src.draft[k]; });
    Object.keys(src.papers || {}).forEach(function (tid) {
      if (!src.papers[tid] || typeof src.papers[tid] !== "object") return;
      cur.papers[tid] = cur.papers[tid] || {};
      Object.keys(src.papers[tid]).forEach(function (pid) {
        if (!cur.papers[tid][pid]) cur.papers[tid][pid] = src.papers[tid][pid];
      });
    });
    saveLocal(cur, { all: true });
    return "기존 기록과 백업을 합쳤습니다.";
  }

  function renderOverview() {
    var st = loadLocal();
    saveLocal(st, false);
    var tracks = DATA.tracks || [];
    var mainTrack = tracks.find(function (t) { return t.priority === "main"; }) || tracks[0];
    var html = '<section class="rs-hero"><div class="rs-hero-main">' +
      '<h1>🏆 도전! 논문 준비</h1>' +
      '<p class="rs-hero-sub">본과 3학년 PK · 시험 리듬을 해치지 않으면서, 공개 데이터셋과 MedKOS 연구 대화를 <b>실제 SCI 투고 원고</b>까지 끌어올리는 4트랙 워크스페이스입니다.</p>' +
      '<div class="rs-rhythm">' +
        '<span class="rs-rchip">⏱ 평일 15분: 논문 1편 저장 + 스레드 3줄 답</span>' +
        '<span class="rs-rchip">💬 주 1회 30분: Claude 왕복(/paper-prep)</span>' +
        '<span class="rs-rchip">🧪 주말 2시간: Main(ECG) 실험 1스텝</span>' +
      '</div></div>' +
      '<div class="rs-hero-act">' +
        (mainTrack ? '<button type="button" class="primary" data-rs-go="' + esc(mainTrack.id) + '">⭐ Main 트랙 이어가기</button>' : "") +
        '<button type="button" data-rs-backup="1">백업 · 동기화</button>' +
        (SYNC ? '<button type="button" class="rs-sync-pill" id="rsSyncStatus" data-rs-sync="1">' + esc(syncPillText()) + "</button>" : "") +
      "</div></section>";

    if (backupOpen) {
      html += '<section class="rs-backup"><h3>논문 준비 진도 · 초안 · 담은 논문 백업</h3>' +
        '<p class="muted" style="margin:0">마일스톤 체크 · 15분 미션 · 내 초안 · papers.html에서 담은 논문 목록을 JSON으로 옮깁니다.</p>' +
        (SYNC ? '<div class="rs-backup-row"><button type="button" class="primary" data-rs-sync="1">☁ 지금 클라우드 동기화</button><span class="rs-sync-pill" id="rsSyncPanelMsg">' + esc(syncPillText()) + "</span></div>" : "") +
        '<div class="rs-backup-row"><button type="button" data-rs-bcopy="1">JSON 복사</button>' +
        '<button type="button" data-rs-bdl="1">파일 저장 (.json)</button>' +
        '<label class="rs-fchip"><input type="file" id="rsBackupFile" accept=".json,application/json" hidden />파일 불러오기</label></div>' +
        '<textarea class="rs-backup-ta" id="rsBackupTa" rows="3" placeholder="백업 JSON을 붙여 넣은 뒤 아래 복원 방식을 고르세요."></textarea>' +
        '<div class="rs-backup-row"><button type="button" data-rs-bapply="merge">합치기 (기존 유지)</button>' +
        '<button type="button" data-rs-bapply="replace">덮어쓰기 (이 기기 교체)</button>' +
        (backupMsg ? '<span class="muted">' + esc(backupMsg) + "</span>" : "") +
        "</div></section>";
    }

    html += '<section class="rs-grid">';
    tracks.forEach(function (tr) {
      var s = calcTrackStats(tr, st.checks);
      var turn = nextTurnWho(tr.thread);
      var paperN = st.papers[tr.id] ? Object.keys(st.papers[tr.id]).length : 0;
      html += '<article class="rs-tcard' + (tr.priority === "main" ? " is-main" : "") + '">' +
        '<div class="rs-tcard-top">' +
          '<span class="rs-pill ' + (tr.priority === "main" ? "main" : "sub") + '">' + (tr.priority === "main" ? "⭐ Main 1순위" : "Sub 트랙 " + tr.track) + "</span>" +
          '<span class="rs-pill stage">' + esc(tr.stageLabel || tr.stage) + "</span>" +
          (tr.pkRotation ? '<span class="rs-pill">' + esc(tr.pkRotation) + "</span>" : "") +
          '<span class="rs-pill ' + (turn === "나" ? "ok" : "warn") + '">' + (turn === "나" ? "💬 내 차례" : "Claude 차례 대기") + "</span>" +
        "</div>" +
        "<h2>" + esc(tr.subtopic) + "</h2>" +
        '<p class="rs-tcard-hyp">' + inlineMd(tr.hypothesis) + "</p>" +
        '<div class="rs-prog"><div class="rs-prog-row"><span>마일스톤 ' + s.mileDone + "/" + s.mileTotal + " · 이번 주 미션 " + s.missDone + "/" + s.missTotal + "</span><b>" + s.pct + "%</b></div>" +
        '<div class="rs-bar"><i style="width:' + s.pct + '%"></i></div></div>' +
        '<div class="rs-tcard-meta"><div class="rs-chips">' +
          '<span class="rs-pill">쟁점 ' + (tr.issues || []).length + "</span>" +
          '<span class="rs-pill">논문 ' + paperN + "</span>" +
          '<span class="rs-pill">대화 ' + (tr.thread || []).length + "턴</span>" +
        '</div><button type="button" class="primary" data-rs-go="' + esc(tr.id) + '">워크스페이스 열기 →</button></div>' +
      "</article>";
    });
    html += "</section>";
    root.innerHTML = html;
  }

  // 공백 화면과 바구니가 같은 성좌 번들을 한 번만 읽는다. 오프라인에서 논문 피드 캐시도 활용한다.
  var gapDesk = document.getElementById("gapDesk"), gapReady = false;
  var basketLoading = false, basketIndex;
  function basketPapers() {
    return MEDKOS_BASKET.ids().map(function (pid) { return basketIndex && basketIndex.get(pid); }).filter(Boolean);
  }
  function showImport() {
    var button = document.getElementById("rsImport");
    if (button) button.hidden = true;
    const evidence = document.getElementById("evidenceDesk");
    if (evidence.open && window.MEDKOS_CONSTELLATION) MEDKOS_EVIDENCE_DESK.mount(window.MEDKOS_CONSTELLATION);
    const needsEvidence = evidence.open && !evidence.dataset.ready;
    var needsGaps = gapDesk.open && !gapReady;
    if (needsGaps && window.MEDKOS_CONSTELLATION) {
      gapReady = true;
      setupGaps(window.MEDKOS_CONSTELLATION);
      needsGaps = false;
    }
    if (!needsEvidence && !needsGaps && (!button || !MEDKOS_BASKET.ids().some(function (pid) { return /^paper-\d/.test(pid); }))) return;
    if (basketIndex && !needsEvidence && !needsGaps) {
      var n = basketPapers().length;
      button.hidden = !n;
      button.textContent = "🧺 성좌 바구니 논문 " + n + "편 가져오기";
    } else if (!basketLoading) {
      basketLoading = true;
      function fetchCards(file) {
        var script = document.createElement("script");
        script.src = file;
        script.onload = function () {
          var nodes = window.MEDKOS_CONSTELLATION ? window.MEDKOS_CONSTELLATION.nodes :
            window.PAPERS.map(function (p) { return { id:p.id, title:p.title, date:p.date, kind:"paper" }; });
          basketIndex = new Map(nodes.filter(function (p) { return p.kind === "paper"; }).map(function (p) { return [p.id, p]; }));
          basketLoading = false;
          if (file === "constellation.js" || (!gapDesk.open && !evidence.open)) showImport();
        };
        script.onerror = function () {
          if (file === "constellation.js") {
            if (evidence.open) evidence.querySelector("div").textContent = "성좌 자료를 받을 수 없습니다. 연결 후 다시 열어 주세요.";
            if (gapDesk.open) document.getElementById("gapStatus").textContent = "성좌 자료를 불러오지 못했습니다. 연결 후 다시 열어 주세요.";
            if (!button || basketIndex) { basketLoading = false; return; }
            fetchCards("papers.js"); return;
          }
          basketLoading = false;
          var status = document.getElementById("rsImportStatus");
          if (status) status.textContent = "바구니의 논문 정보를 불러올 수 없습니다. 연결되면 다시 시도합니다.";
        };
        document.head.appendChild(script);
      }
      fetchCards("constellation.js");
    }
  }
  function importPapers(id,cards,feedback) {
    var msg = feedback || document.getElementById("rsImportStatus");
    var change;
    try {
      var state = JSON.parse(localStorage.getItem(KEY) || "{}");
      change = MEDKOS_CZ_RESEARCH.transfer(state, { kind:"prep", id:id }, cards || basketPapers(), new Date().toISOString());
      if (!change || (change.added.length && !saveLocal(change.state, false))) throw new Error();
    } catch (e) {
      msg.textContent = "트랙을 읽거나 저장하지 못했습니다.";
      return;
    }
    if (SYNC && SYNC.touch) change.added.forEach(function (pid) {
      SYNC.touch("research", { trackId:id, paperId:pid, deleted:false });
    });
    if (change.added.length && (!feedback || location.hash === "#" + id)) renderDetail(id);
    (feedback || document.getElementById("rsImportStatus")).textContent = change.added.length ?
      "논문 " + change.added.length + "편을 추가했습니다." : "새로 가져올 논문이 없습니다. 기존 메모를 유지합니다.";
  }
  function renderDetail(id) {
    var tr = trackOf(id);
    if (!tr) { location.hash = ""; return; }
    var st = loadLocal();
    if (st.active !== id) { st.active = id; saveLocal(st, false); }
    var stats = calcTrackStats(tr, st.checks);
    var savedMap = st.papers[id] && typeof st.papers[id] === "object" ? st.papers[id] : {};
    var savedIds = Object.keys(savedMap).sort(function (a, b) {
      return String(savedMap[b].added || "") < String(savedMap[a].added || "") ? -1 : 1;
    });
    var draftVal = st.draft[id] || "";
    var turn = nextTurnWho(tr.thread);

    var topBar = '<div class="rs-topbar">' +
      '<div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center">' +
        '<button type="button" data-rs-go="">← 4트랙 보드</button>' +
        '<a class="rs-pill" href="constellation.html#node=' + encodeURIComponent(id) + '">🌌 성좌에서 연구 지형 보기</a>' +
        '<div class="rs-tabs">' + (DATA.tracks || []).map(function (x) {
          return '<button type="button" class="rs-tab' + (x.id === id ? " on" : "") + '" data-rs-go="' + esc(x.id) + '">트랙 ' + x.track + (x.priority === "main" ? " ⭐" : "") + "</button>";
        }).join("") + "</div>" +
      "</div>" +
      (SYNC ? '<button type="button" class="rs-sync-pill" id="rsSyncStatus" data-rs-sync="1">' + esc(syncPillText()) + "</button>" : "") +
    "</div>";

    var dsChips = (tr.datasetMeta || []).map(function (dm) {
      var accIcon = dm.access === "open" ? "🟢 open" : dm.access === "registration" ? "🟡 등록" : "🔴 CITI심사";
      return '<a class="rs-ds-chip" href="' + esc(dm.url) + '" target="_blank" rel="noopener"><b>' + esc(dm.name) + "</b><small>" + accIcon + (dm.colabReady ? " · Colab OK" : "") + (dm.records ? " · " + esc(dm.records) : "") + "</small></a>";
    }).join("");
    var gxChips = (tr.genomicsLinks || []).map(function (gid) {
      return '<a class="rs-ds-chip" href="genomics.html#' + esc(gid) + '"><b>🔬 ' + esc(gid) + "</b><small>유전체학 창 바로 열기 ↗</small></a>";
    }).join("");

    var boundaryHtml = tr.repoTarget === "ecg-lab"
      ? '<div class="rs-boundary">⚠ <b>저장소 경계(AGENTS.md)</b>: 실제 ECG 모델·학습 코드·결과 수치는 별도 실험 저장소 <a href="' + esc(tr.externalRepoUrl) + '" target="_blank" rel="noopener">' + esc(tr.externalRepoUrl) + "</a> 에서 실행·관리하고, MedKOS에는 가설 · 마일스톤 · 나↔Claude 대화 · URL만 기록합니다.</div>"
      : "";

    var headCard = '<section class="rs-box">' +
      '<div class="rs-tcard-top" style="margin-bottom:8px">' +
        '<span class="rs-pill ' + (tr.priority === "main" ? "main" : "sub") + '">' + (tr.priority === "main" ? "⭐ Main 투고 1순위" : "Sub 트랙 " + tr.track) + "</span>" +
        '<span class="rs-pill stage">' + esc(tr.stageLabel || tr.stage) + "</span>" +
        (tr.pkRotation ? '<span class="rs-pill">' + esc(tr.pkRotation) + "</span>" : "") +
        '<span class="rs-pill">' + esc(tr.repoLabel || tr.repoTarget) + "</span>" +
      "</div>" +
      '<h1 style="margin:0 0 8px; font-size:1.28rem">' + esc(tr.subtopic) + "</h1>" +
      '<p style="margin:0; font-size:.95rem; line-height:1.65">' + inlineMd(tr.hypothesis) + "</p>" +
      ((tr.targetJournals || []).length ? '<p class="muted" style="margin:8px 0 0; font-size:.84rem"><b>타겟 저널 후보</b>: ' + esc(tr.targetJournals.join(" · ")) + "</p>" : "") +
      ((dsChips || gxChips) ? '<div class="rs-ds-row">' + dsChips + gxChips + "</div>" : "") +
      boundaryHtml +
    "</section>";

    var boardCard = '<section class="rs-box"><div class="rs-board">' +
      '<div class="rs-col decided"><h3>⚖️ 확정된 결정 (' + (tr.decisions || []).length + ')</h3><ul class="rs-kv-list">' +
      (tr.decisions || []).map(function (d) {
        return "<li>" + (d.title ? "<b>" + esc(d.title) + ":</b> " : "") + inlineMd(d.body) + "</li>";
      }).join("") +
      '</ul></div>' +
      '<div class="rs-col issues"><h3>❓ 아직 고민 중인 쟁점 (' + (tr.issues || []).length + ')</h3><ul class="rs-kv-list">' +
      (tr.issues || []).map(function (d) {
        return "<li>" + (d.title ? "<b>" + esc(d.title) + ":</b> " : "") + inlineMd(d.body) + "</li>";
      }).join("") +
      "</ul></div></div></section>";

    var threadHtml = '<section class="rs-box"><div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:10px">' +
      '<h3 style="margin:0">💬 나 ↔ Claude 연구 대화 스레드</h3>' +
      '<span class="rs-pill ' + (turn === "나" ? "ok" : "warn") + '">' + (turn === "나" ? "내 차례 — 아래에 답하고 복사해 주세요" : "Claude 차례 대기") + "</span></div>" +
      '<div class="rs-thread">' +
      (tr.thread || []).map(function (t) {
        var cls = t.who === "Claude" ? "claude" : "me";
        return '<article class="rs-turn ' + cls + '"><div class="rs-turn-h"><span>' + (t.who === "Claude" ? "🤖 Claude" : "🧑 나") + "</span><span>" + esc(t.date) + '</span></div><div class="rs-turn-b">' + mdBlock(t.md) + "</div></article>";
      }).join("") +
      "</div>" +
      '<div class="rs-compose">' +
        '<label>✍ 내 생각 · 반론 · PK 실습 중 떠오른 질문 (자동 저장 · 클라우드 동기화)<textarea class="rs-ta" id="rsDraftTa" data-rs-draft="' + esc(id) + '" rows="4" placeholder="Claude가 남긴 질문에 대한 내 생각이나, 실습 중 발견한 아이디어를 3~5줄 적어 두고 아래 버튼으로 복사해 이어가세요…">' + esc(draftVal) + "</textarea></label>" +
        '<div class="rs-compose-bar">' +
          '<label class="rs-compose-opts"><input type="checkbox" id="rsIncPapers" checked /> 담은 논문(' + savedIds.length + "편) 함께 첨부</label>" +
          '<div class="rs-compose-btns">' +
            '<span class="muted" id="rsCopyMsg" style="font-size:.82rem"></span>' +
            '<button type="button" data-rs-clear-draft="' + esc(id) + '">초안 비우기</button>' +
            '<button type="button" class="primary" data-rs-copy="' + esc(id) + '">📋 Claude에게 이어서 논의할 글 복사</button>' +
          "</div>" +
        "</div>" +
      "</div></section>";

    var missionsHtml = '<section class="rs-box"><h3>⚡ 이번 주 15분 미션 (' + stats.missDone + "/" + stats.missTotal + ')</h3>' +
      '<div class="rs-chk-list">' +
      (tr.missions || []).map(function (mi, idx) {
        var k = id + ":w:" + idx, on = !!st.checks[k];
        return '<label class="rs-chk' + (on ? " done" : "") + '"><input type="checkbox" data-rs-chk="' + esc(k) + '"' + (on ? " checked" : "") + ' /><span><em class="rs-mtag">' + esc(mi.tag) + "</em>" + inlineMd(mi.text) + "</span></label>";
      }).join("") +
      "</div></section>";

    var firstTodoStep = -1;
    stats.steps.forEach(function (sc) { if (firstTodoStep < 0 && sc.done < sc.total) firstTodoStep = sc.step; });
    var msHtml = '<section class="rs-box"><h3>🪜 6단계 마일스톤 (' + stats.mileDone + "/" + stats.mileTotal + ')</h3>' +
      '<div class="rs-bar" style="margin-bottom:8px"><i style="width:' + stats.pct + '%"></i></div>' +
      (tr.milestones || []).map(function (ms) {
        var sc = stats.steps.find(function (x) { return x.step === ms.step; }) || { done: 0, total: (ms.items || []).length };
        var isOpen = ms.step === firstTodoStep || (firstTodoStep < 0 && ms.step === 1);
        return '<details class="rs-ms"' + (isOpen ? " open" : "") + '><summary><span>' + esc(ms.title) + '</span><span class="rs-ms-cnt">' + sc.done + "/" + sc.total + "</span></summary>" +
          '<div class="rs-chk-list">' +
          (ms.items || []).map(function (txt, idx) {
            var k = id + ":m" + ms.step + ":" + idx, on = !!st.checks[k];
            return '<label class="rs-chk' + (on ? " done" : "") + '"><input type="checkbox" data-rs-chk="' + esc(k) + '"' + (on ? " checked" : "") + ' /><span>' + inlineMd(txt) + "</span></label>";
          }).join("") +
          "</div></details>";
      }).join("") +
      "</section>";

    var savedHtml = '<section class="rs-box"><div style="display:flex; justify-content:space-between; align-items:center; gap:6px">' +
      '<h3 style="margin:0">📎 담은 논문 (' + savedIds.length + ')</h3><a class="rs-pill" href="papers.html" style="text-decoration:none">📄 논문 피드에서 추가 →</a></div>' +
      '<button type="button" id="rsImport" data-track="' + esc(id) + '" hidden></button><div id="rsImportStatus" class="muted" role="status"></div>' +
      (savedIds.length
        ? '<div class="rs-saved-list">' + savedIds.map(function (pid) {
            var it = savedMap[pid];
            return '<div class="rs-saved-item"><div class="rs-saved-top">' +
              '<a href="papers.html?id=' + esc(pid) + '">' + esc(it.title || pid) + "</a>" +
              '<button type="button" data-rs-del-paper="' + esc(pid) + '" data-rs-track="' + esc(id) + '" style="font-size:.75rem; padding:2px 7px">삭제</button>' +
              "</div>" +
              '<div data-reading="' + esc(pid) + '"></div>' +
              (it.date ? '<span class="muted" style="font-size:.76rem">' + esc(it.date) + "</span>" : "") +
              (it.note ? '<p class="rs-saved-note">' + esc(it.note) + "</p>" : "") +
              "</div>";
          }).join("") + "</div>"
        : '<p class="muted" style="margin:8px 0 0; font-size:.84rem">아직 담은 논문이 없습니다. <a href="papers.html">📄 논문</a> 카드 아래에서 이 트랙을 골라 담을 수 있습니다.</p>') +
      '<h3 style="margin:14px 0 6px; font-size:.94rem">🔗 연결된 자료</h3><div class="rs-res-links">' + mdBlock(tr.resources) + "</div></section>";

    root.innerHTML = topBar + headCard + '<div class="rs-detail"><div class="rs-main">' + boardCard + threadHtml + '</div><aside class="rs-side">' + missionsHtml + msHtml + savedHtml + "</aside></div>";
    MEDKOS_READING.bind(root,pid => ({id:pid,title:savedMap[pid].title}));
    showImport();
  }

  let paperIndex, loadingIndex, ideaTimer;
  function showIdeas() {
    const output = document.getElementById("ideaResults"), query = document.getElementById("ideaText").value.trim();
    if (!query) { output.replaceChildren(); return; }
    if (!window.PAPERS) {
      if (loadingIndex) return;
      loadingIndex = true;
      output.textContent = "기기 내 논문 목록 준비 중…";
      const script = document.createElement("script");
      script.src = "papers.js";
      script.onload = () => { loadingIndex = false; showIdeas(); };
      script.onerror = () => { loadingIndex = false; output.textContent = "논문 목록을 받지 못했습니다. 연결 후 다시 시도하세요."; };
      document.head.append(script);
      return;
    }
    if (!paperIndex) paperIndex = window.PAPERS.map(p=>({id:p.id,title:p.title,
      tokens:ideaTokens([p.title,p.abstract,...(p.tags || [])].join(" "))}));
    const result = checkIdeaOverlap(query,paperIndex);
    output.textContent = paperIndex.length + "편 비교 · 중복 가능성 " + result.risk +
      " · 입력 단어 일치율이며 연구의 신규성을 판정할 수 없습니다.";
    const list = document.createElement("ol");
    for (const item of result.top) {
      const li = document.createElement("li"), link = document.createElement("a");
      link.href = "papers.html?id=" + encodeURIComponent(item.id);
      link.textContent = Math.round(item.score*100) + "% · " + item.title;
      li.append(link,item.overlap.join(" · "));
      list.append(li);
    }
    output.append(list,"외부 검색을 열면 입력한 문구가 해당 사이트에 전달됩니다.");
    for (const [name,url] of Object.entries(result.links)) {
      const link = document.createElement("a");
      link.textContent = name + " 검색 ↗";
      link.href = url;
      link.target = "_blank"; link.rel = "noopener noreferrer";
      output.append(link);
    }
  }

  function setupGaps(graph) {
    var store = MEDKOS_GAPS, rules = MEDKOS_CZ_RESEARCH, index = rules.factIndex(graph);
    var desk = document.getElementById("gapDesk"), body = document.getElementById("gapList");
    var status = document.getElementById("gapStatus"), filter = document.getElementById("gapFilter");
    var cross = document.getElementById("gapCross"), start = 0, saved = {};
    var warning = "이 기기의 연구 공백 기록을 읽거나 저장하지 못했습니다. 기존 기록은 그대로 둡니다.";
    try { saved = store.read(); } catch (e) { status.textContent = warning; }
    var d = graph.discoveries || {}, alerts = new Map(), gaps = new Map();
    var onlyAlerts = document.getElementById("gapOnlyAlerts");
    (d.researchGaps || []).forEach(function (g) { gaps.set(g.gapId,g); });
    (d.gapResolutions || []).forEach(function (r) {
      if (!index.by.has(r.paperId)) return;
      if (!alerts.has(r.gapId)) alerts.set(r.gapId,[]);
      alerts.get(r.gapId).push(r);
      if (!gaps.has(r.gapId)) gaps.set(r.gapId,r.gap);
    });
    document.getElementById("gapAlertCount").textContent = alerts.size;
    var choices = document.getElementById("gapGenomes");
    graph.nodes.filter(function (n) { return n.kind === "genomics"; }).forEach(function (n) {
      choices.appendChild(new Option(n.title,n.id));
    });
    var rows = store.merge(Array.from(gaps.values()).map(function (gap) {
      return rules.buildGapSourcePack(index,gap);
    }),saved);
    var byId = new Map(rows.map(function (p) { return [p.gapId,p]; }));
    function options(current) {
      return Object.keys(store.labels).map(function (s) {
        return '<option value="' + s + '"' + (s === current ? " selected" : "") + '>' + store.labels[s] + '</option>';
      }).join("");
    }
    function exportsHtml() {
      return ["md","json"].map(function (fmt) {
        var label = fmt === "md" ? "Markdown" : "JSON";
        return '<button type="button" data-copy="' + fmt + '">' + label + ' 복사</button>' +
          '<button type="button" data-file="' + fmt + '">' + label + ' 저장</button>';
      }).join("");
    }
    var fields = {pdbIds:"PDB",uniprotIds:"UniProt",genomicsIds:"유전체학 단원",reactomePathways:"Reactome"};
    function molecularHtml(p) {
      return '<details class="rs-molecules"><summary>구조·유전체·경로 자료 연결</summary>' +
        '<p><a href="structbio.html">구조화학</a> · <a href="genomics.html">유전체학</a> · 직접 확인한 ID를 공백으로 구분해 입력하세요.</p>' +
        Object.keys(fields).map(function (key) {
          var ids = (p.molecularLinks || {})[key] || [];
          return '<label>' + fields[key] + '<input data-mol="' + key + '" value="' + esc(ids.join(" ")) + '"' +
            (key === "genomicsIds" ? ' list="gapGenomes"' : "") + '></label>';
        }).join("") + '<div class="rs-backup-row" data-links>' + molecularUrls(p.molecularLinks) + '</div></details>';
    }
    function molecularUrls(slots) {
      return Object.keys(fields).map(function (key) {
        return ((slots || {})[key] || []).map(function (id) {
          var url = store.molecularUrl(key,id,index.by);
          return url ? '<a target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">' + esc(id) + ' ↗</a>' : "";
        }).join(" ");
      }).join(" ");
    }
    function saveMolecules(card) {
      var links = {};
      for (var input of card.querySelectorAll("[data-mol]")) {
        var key = input.dataset.mol;
        var ids = Array.from(new Set(input.value.split(/[\s,]+/).filter(Boolean)));
        var invalid = ids.some(function (id) { return !store.molecularUrl(key,id,index.by); });
        input.setAttribute("aria-invalid",String(invalid));
        if (invalid) {
          card.querySelector('[role="status"]').textContent = fields[key] + " ID를 확인하세요. 이전 연결을 유지합니다.";
          return false;
        }
        links[key] = ids;
      }
      if (!update(card,{molecularLinks:links})) return false;
      card.querySelector("[data-links]").innerHTML = molecularUrls(links);
      return true;
    }
    function candidates(p) {
      return (alerts.get(p.gapId) || []).map(function (r) {
        var paper = index.by.get(r.paperId);
        return '<p class="rs-detection"><strong>신규 논문 연결 후보 · 원문 대조 대기</strong><br>' +
          '<a href="constellation.html#node=' + encodeURIComponent(paper.id) + '">' + esc(paper.title) + '</a> · ' +
          esc(r.signals.join(" · ")) + '</p>';
      }).join("");
    }


    function renderCard(p) {
      return '<article data-gap="' + p.gapId + '" class="rs-backup"><div class="rs-backup-row">' +
        '<strong>우선순위 ' + p.gap_priority_score + (p.archived ? " · 저장본" : "") + '</strong>' +
        (p.crossTopic ? '<span class="rs-pill main">타과목</span>' : "") + p.disconnectReasons.map(function (r) {
          return '<span class="rs-pill">' + esc(r) + '</span>';
        }).join("") + '</div><h3>' + esc(p.question) + '</h3><button type="button" data-idea>중복 검사</button><ol>' + p.anchors.map(function (n) {
          return '<li><a href="constellation.html#node=' + encodeURIComponent(n.id) + '">' + esc(n.title) + '</a> ' +
            '<div data-reading="' + esc(n.id) + '"></div>' + esc([n.year,n.doi && "DOI " + n.doi,n.pmid && "PMID " + n.pmid].filter(Boolean).join(" · ")) + '</li>';
        }).join("") + '</ol><p>연관 정리본 · ' + (p.relatedNotes.map(function (n) {
          return '<a href="constellation.html#node=' + encodeURIComponent(n.id) + '">' + esc(n.title) + '</a>';
        }).join(" · ") || "직접 연결 없음") + '</p><div class="rs-backup-row">' +
        '<a target="_blank" rel="noopener noreferrer" href="https://pubmed.ncbi.nlm.nih.gov/?term=' + encodeURIComponent(p.pubmedQuery) + '">PubMed 검색 ↗</a>' +
        '<a target="_blank" rel="noopener noreferrer" href="https://openalex.org/works?search=' + encodeURIComponent(p.openalexQuery) + '">OpenAlex 검색 ↗</a>' +
        '<select aria-label="논문 준비 트랙" data-destination>' + DATA.tracks.map(function (t) {
          return '<option value="' + esc(t.id) + '">' + esc(t.subtopic) + '</option>';
        }).join("") + '</select><button type="button" data-send>선택 논문 전달</button></div>' +
        candidates(p) + molecularHtml(p) +
        '<label>진행 상태 <select data-progress>' + options(p.status) + '</select></label>' +
        '<label> 연구 메모<textarea class="rs-backup-ta" rows="2" data-note>' + esc(p.userNote) + '</textarea></label>' +
        '<div class="rs-backup-row"><button type="button" data-save>이 기기에 저장</button>' + exportsHtml() +
        '</div><span role="status"></span></article>';
    }
    function render() {
      var list = rows.filter(function (p) {
        return (!filter.value || p.status === filter.value) && (!cross.checked || p.crossTopic) &&
          (!onlyAlerts.checked || alerts.has(p.gapId));
      });
      if (start >= list.length) start = 0;
      body.innerHTML = '<div class="rs-backup-row"><strong>' + list.length + '개 중 ' +
        (list.length ? start+1 : 0) + '–' + Math.min(list.length,start+4) + '</strong>' +
        (start ? '<button type="button" data-page="-4">이전</button>' : "") +
        (list.length > start+4 ? '<button type="button" data-page="4">다음</button>' : "") +
        '</div>' + list.slice(start,start+4).map(renderCard).join("");
      MEDKOS_READING.bind(body,id=>index.by.get(id));
    }
    filter.innerHTML += options("");
    document.getElementById("gapExports").innerHTML = "연구 진행 중 전체 " + exportsHtml();
    onlyAlerts.onchange = filter.onchange = cross.onchange = function () { start = 0; render(); };
    function update(article,changes) {
      var ok = store.save(byId.get(article.dataset.gap),changes);
      article.querySelector('[role="status"]').textContent = ok ? "이 기기에 저장했습니다." : warning;
      return ok;
    }
    body.addEventListener("input",function (e) {
      var article = e.target.closest("article");
      if (e.target.hasAttribute("data-mol")) saveMolecules(article);
      if (e.target.hasAttribute("data-note")) update(article,{userNote:e.target.value});
      if (e.target.hasAttribute("data-progress")) update(article,{status:e.target.value});
    });
    desk.addEventListener("click",function (e) {
      var t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.page) { start += Number(t.dataset.page); render(); return; }
      var card = t.closest("article"), p = card && byId.get(card.dataset.gap);
      var msg = card ? card.querySelector('[role="status"]') : status;
      if (t.hasAttribute("data-idea")) {
        document.getElementById("ideaDesk").open = true;
        const input = document.getElementById("ideaText");
        input.value = p.question || p.pubmedQuery || "";
        input.focus(); showIdeas(); return;
      }
      if (t.hasAttribute("data-save")) {
        if (!saveMolecules(card)) return;
        update(card,{userNote:card.querySelector("[data-note]").value,status:card.querySelector("[data-progress]").value});
        return;
      }
      if (t.hasAttribute("data-send")) {
        var papers = p.anchors.map(function (n) { return index.by.get(n.id); });
        if (!papers.every(function (n) { return n && n.kind === "paper"; })) { msg.textContent = "기존 자료가 목록에 없습니다."; return; }
        importPapers(card.querySelector("[data-destination]").value,papers,msg);
        return;
      }
      var fmt = t.dataset.copy || t.dataset.file;
      if (!fmt) return;
      var selected = p ? [p] : rows.filter(function (x) { return x.status === "active_research"; });
      if (!selected.length) { msg.textContent = "연구 진행 중인 항목이 없습니다."; return; }
      var text = fmt === "md" ? selected.map(rules.gapPackToMarkdown).join("\n---\n\n") : JSON.stringify(p || selected,null,2);
      if (t.dataset.copy) { copyText(text,function () { msg.textContent = "복사했습니다."; }); return; }
      var a = document.createElement("a");
      a.download = (p ? p.gapId : "active-research") + "." + fmt;
      a.href = URL.createObjectURL(new Blob([text],{type:fmt === "md" ? "text/markdown;charset=utf-8" : "application/json"}));
      a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); },1000);
    });
    var focus = byId.get(new URLSearchParams(location.search).get("gap"));
    if (focus) {
      start = Math.floor(rows.indexOf(focus)/4)*4;
      status.textContent = store.save(focus) ? "연구 공백을 이 기기에 저장했습니다." : warning;
      desk.open = true;
    }
    render();
    if (focus) {
      var selected = body.querySelector('[data-gap="' + focus.gapId + '"]');
      selected.classList.add("rs-focused");
      if (location.hash === "#gapDesk") requestAnimationFrame(function () { selected.scrollIntoView({block:"nearest"}); });
    }
  }


  function route() {
    var h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (h && trackOf(h)) renderDetail(h);
    else renderOverview();
  }

  if (root) {
    root.addEventListener("click", function (e) {
      if (e.target.id === "rsImport") { importPapers(e.target.dataset.track); return; }
      var go = e.target.closest("[data-rs-go]");
      if (go) {
        var target = go.getAttribute("data-rs-go") || "";
        location.hash = target ? "#" + target : "";
        if (!target && location.hash === "") route();
        window.scrollTo(0, 0);
        return;
      }
      var syncBtn = e.target.closest("[data-rs-sync]");
      if (syncBtn && SYNC) {
        if (!SYNC.status().hasKey) {
          var mEl = document.getElementById("rsSyncPanelMsg") || document.getElementById("rsSyncStatus");
          if (mEl) mEl.textContent = "홈(⚙ 설정)에서 동기화 키를 먼저 입력하세요";
          return;
        }
        syncBtn.disabled = true;
        SYNC.sync(true).then(function () { syncBtn.disabled = false; updateSyncUi(); });
        return;
      }
      if (e.target.closest("[data-rs-backup]")) {
        backupOpen = !backupOpen;
        route();
        return;
      }
      if (e.target.closest("[data-rs-bcopy]")) {
        copyText(backupPayload(loadLocal()), function () {
          backupMsg = "백업 JSON을 클립보드에 복사했습니다.";
          route();
        });
        return;
      }
      if (e.target.closest("[data-rs-bdl]")) {
        var blob = new Blob([backupPayload(loadLocal())], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "medkos-research-" + today() + ".json";
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
        return;
      }
      var appBtn = e.target.closest("[data-rs-bapply]");
      if (appBtn) {
        var ta = document.getElementById("rsBackupTa");
        backupMsg = applyBackup(ta ? ta.value : "", appBtn.getAttribute("data-rs-bapply"));
        route();
        return;
      }
      var clrBtn = e.target.closest("[data-rs-clear-draft]");
      if (clrBtn) {
        var cid = clrBtn.getAttribute("data-rs-clear-draft");
        var stC = loadLocal();
        delete stC.draft[cid];
        saveLocal(stC, { draftId: cid });
        var dTa = document.getElementById("rsDraftTa");
        if (dTa) dTa.value = "";
        return;
      }
      var copyBtn = e.target.closest("[data-rs-copy]");
      if (copyBtn) {
        var tid = copyBtn.getAttribute("data-rs-copy");
        var tr = trackOf(tid);
        if (!tr) return;
        var stK = loadLocal();
        var curTa = document.getElementById("rsDraftTa");
        var draftTxt = curTa ? curTa.value : (stK.draft[tid] || "");
        var incEl = document.getElementById("rsIncPapers");
        var incP = !incEl || incEl.checked;
        var prompt = buildClaudePrompt(tr, draftTxt, stK.papers[tid] || {}, stK.checks, today(), incP);
        copyText(prompt, function () {
          var msg = document.getElementById("rsCopyMsg");
          if (msg) msg.textContent = "📋 복사됨 — Claude 세션(/paper-prep)에 붙여넣기!";
        });
        return;
      }
      var delBtn = e.target.closest("[data-rs-del-paper]");
      if (delBtn) {
        var pid = delBtn.getAttribute("data-rs-del-paper");
        var pTid = delBtn.getAttribute("data-rs-track");
        var stP = loadLocal();
        if (stP.papers[pTid] && stP.papers[pTid][pid]) {
          delete stP.papers[pTid][pid];
          if (!Object.keys(stP.papers[pTid]).length) delete stP.papers[pTid];
          saveLocal(stP, { trackId: pTid, paperId: pid, deleted: true });
          route();
        }
      }
    });

    root.addEventListener("change", function (e) {
      if (e.target.id === "rsBackupFile" && e.target.files && e.target.files[0]) {
        var reader = new FileReader();
        reader.onload = function () {
          var bTa = document.getElementById("rsBackupTa");
          if (bTa) bTa.value = String(reader.result || "");
        };
        reader.readAsText(e.target.files[0]);
        return;
      }
      var chk = e.target.closest("[data-rs-chk]");
      if (chk) {
        var key = chk.getAttribute("data-rs-chk");
        var st = loadLocal();
        if (chk.checked) st.checks[key] = true;
        else delete st.checks[key];
        saveLocal(st, { checkKey: key });
        route();
      }
    });

    root.addEventListener("input", function (e) {
      var dTa = e.target.closest("[data-rs-draft]");
      if (!dTa) return;
      var id = dTa.getAttribute("data-rs-draft");
      var st = loadLocal();
      if (dTa.value.trim()) st.draft[id] = dTa.value;
      else delete st.draft[id];
      saveLocal(st, { draftId: id });
    });
  }

  document.addEventListener("medkos:tracks-sync", function (e) {
    updateSyncUi();
    var ae = document.activeElement;
    if (e && e.detail && e.detail.changed && !(ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName))) {
      route();
    }
  });

  function mountTimeline(panel) {
    const api = window.MEDKOS_TIMELINE;
    const cases = (window.MEDKOS_TWIN_CASES?.cases || []).filter(c=>c.phenopacket_timeline.length &&
      (!c.anatomical_geometry || window.MEDKOS_FEATURES?.ENABLE_IMAGING_TWIN_BRIDGE));
    if (!api || !panel || !cases.length) return;
    const picker = panel.querySelector("#cardioCase"), body = panel.querySelector("#cardioTimeline");
    const query = new URLSearchParams(location.search);
    panel.hidden = false;
    cases.forEach(c=>picker.add(new Option(c.title || c.case_id,c.case_id)));
    if (cases.some(c=>c.case_id===query.get("twin"))) {
      picker.value = query.get("twin");
      panel.open = true;
    }
    function add(parent,tag,text,klass) {
      const el = document.createElement(tag);
      el.textContent = text;
      if (klass) el.className = klass;
      parent.appendChild(el);
      return el;
    }
    function showRisk(parent,prior,ecg) {
      const variants = prior.variants;
      const scores = name => variants.find(v=>v.l1_scores.tool.includes(name))?.l1_scores;
      const coding = scores("AlphaMissense"), noncoding = scores("AlphaGenome");
      if (!coding || ecg.ai_risk_score==null) {
        add(parent,"p","코딩 및 ECG 점수와 신뢰구간 대기");
        return;
      }
      const risk = api.computeLateFusionRisk({coding,noncoding,ecg});
      // 가중치가 임의라서 이 수는 발생 확률이 아니고, 범위도 신뢰구간이 아니다 — 퍼센트 · CI 로 적지 않는다.
      const idx = x=>x.toFixed(2);
      add(parent,"h3","합성 결합 지수 "+idx(risk.score)+" · 입력 구간 끝값 범위 "+idx(risk.ci_low)+"–"+idx(risk.ci_high));
      add(parent,"small","발생 확률이 아닙니다. 코딩 0.35, 비코딩 0.15(선택), ECG 0.50 은 계산 흐름을 보이려고 임의로 정한 가중치이고, 자료로 추정하거나 검증한 값이 아닙니다. 범위는 신뢰구간이 아니라 입력 구간의 양 끝을 넣어 본 값입니다(0~1, QTc 보정 포함).");
      for (const layer of risk.contributions) {
        const bar = add(parent,"div","","twin-contribution");
        add(bar,"span",layer.name+" "+(layer.effect<0?"↓":layer.effect>0?"↑":"·")+" "+layer.percent.toFixed(1)+"%");
        const meter = add(bar,"meter","");
        meter.min=0; meter.max=100; meter.value=layer.percent;
        meter.setAttribute("aria-label",layer.name+" 절대 기여도");
        add(bar,"small","입력 "+layer.score+" · CI "+layer.ci_low+"–"+layer.ci_high);
      }
      add(parent,"small","막대는 각 항의 절대 기여 비율입니다. 화살표는 방향을 뜻합니다. " +
        (noncoding ? "" : "비코딩 입력 없음. ") + "AlphaGenome은 개인 유전체·임상용으로 검증되지 않았습니다.");
    }

    function showValidation(item) {
      const box = add(body,"details","");
      add(box,"summary","한국인 집단 보정 · 시간 분할 VVUQ와 단계별 기준");
      const data = window.MEDKOS_TWIN_CASES;
      const audit = data.review || {};
      const metric = n=>Number.isFinite(n) ? String(n) : "측정 대기";
      function compare(name,s) {
        const flag = api.frequencyFlag(s);
        const line = add(box,"p",name+" · gnomAD v4.1 "+metric(s.gnomad_af)+" / KOVA 2 "+metric(s.kova2_af));
        if (flag==="review") add(line,"strong"," · 한국인 빈도가 더 높음. VUS 오분류 가능성 검토","twin-alert");
        if (flag==="pending") add(line,"small"," · 비교 대기");
      }
      item.genomic_prior.variants.forEach(v=>compare(v.gene+" "+(v.hgvs_p || v.hgvs_c),v.l1_scores));
      (data.phase0?.rows || []).forEach(r=>compare("공개 집계 "+r.gene+" "+r.mechanism,r));
      for (const c of data.cases.filter(c=>c.privacy_tier==="public_benchmark")) {
        c.genomic_prior.variants.forEach(v=>compare(v.gene+" "+(v.hgvs_p || v.hgvs_c),v.l1_scores));
      }
      add(box,"small","유럽계 중심 라벨의 한계가 있습니다. 전 세계 집계와 한국인 빈도 차이만으로 병원성을 판정할 수 없습니다. Korea4K 보정과 향후 BIKO 연계 검토는 별도입니다.");
      const t = audit.temporal || {};
      add(box,"h4","시간 분할 평가 · "+(t.cutoff || "분할 기준일 대기"));
      add(box,"p","Brier (낮을수록 양호) · 유전 "+metric(t.genomic)+" / ECG "+metric(t.ecg)+
        " / 결합 "+metric(t.combined)+" · 결합 ECE "+metric(t.ece));
      add(box,"p","한국인 보정 점검 "+(audit.korean_review?"완료":"대기")+" · 사례 Brier "+
        metric(item.vvuq.brier_score)+" / ECE "+metric(item.vvuq.ece));
      add(box,"small","시간순으로 분리한 평가 집계만 사용합니다. 합성 시연은 통과 근거에서 제외합니다.");
      for (const gate of api.stageGates(audit)) {
        const line = add(box,"p","");
        add(line,"strong","Phase "+gate.phase+(gate.go?" · Go ":" · No-Go "));
        add(line,"span",gate.label);
      }
    }

    function paintTimeline() {
      const item = cases.find(c=>c.case_id===picker.value);
      const {prior,events} = api.timeline(item);
      body.replaceChildren();
      add(body,"p",item.privacy_tier==="synthetic_educational" ?
        "합성 교육 사례 · 유전 점수와 관측값 모두 가상이며 진료에 사용할 수 없습니다." :
        "공개 벤치마크 · 연구 교육 전용","twin-alert");
      add(body,"h3","고정 유전 정보 · "+prior.reference_build);
      prior.variants.forEach(v=>{
        const s = v.l1_scores;
        add(body,"p",[v.gene,v.hgvs_p || v.hgvs_c,s.tool,s.score+" (CI "+s.ci_low+"–"+s.ci_high+")"].join(" · "));
      });
      add(body,"h3","시변 표현형 · Phenopackets 시간축");
      const controls = add(body,"div","","twin-actions");
      const view = add(body,"div","");
      view.setAttribute("aria-live","polite");
      function selectTime(row) {
        Array.from(controls.children).forEach(b=>b.setAttribute("aria-pressed",String(b.value===row.label)));
        view.replaceChildren();
        add(view,"b",row.label+" · "+row.timestamp);
        const grid = add(view,"div","","twin-grid");
        for (const [name,data] of api.describe(row)) {
          const cell = add(grid,"div","");
          add(cell,"small",name);
          add(cell,"span",data);
        }
        showRisk(view,prior,row.ecg);
        if (item.case_id==="twin-vt") {
          const m=item.anatomical_geometry.quantitative_metrics;
          add(view,"p","합성 MRI · 흉터 "+m.scar_burden_pct+"% · "+item.vvuq.limitations.join(" · "));
          const links=add(view,"div","","twin-actions");
          api.twinLinks(item,row.label,"research").forEach(l=>{add(links,"a",l.label).href=l.href;});
        }
      }
      events.forEach(row=>{
        const b = add(controls,"button",row.label + (row.ecg.qtc_ms==null ? "" : " · "+row.ecg.qtc_ms+" ms"));
        b.type = "button"; b.value = row.label; b.onclick = ()=>selectTime(row);
      });
      selectTime(events.find(e=>e.label===query.get('time')) || events[0]);
      showValidation(item);
    }
    picker.onchange = paintTimeline;
    paintTimeline();
  }

  function mountPkpd(panel) {
    const api = window.MEDKOS_PKPD;
    if (!panel || !api || !window.MEDKOS_FEATURES?.ENABLE_PKPD_MINITWIN) return;
    panel.hidden = false;
    const get = id => panel.querySelector("#pk"+id);
    const canvas = get("Chart"), hour = get("Hour"), value = get("Value"), form = get("Observe");
    let prior, state;
    function draw() {
      if (!panel.open || !state || !canvas.clientWidth) return;
      const width = canvas.clientWidth, height = 248, dpr = Math.min(devicePixelRatio || 1,2);
      canvas.width = width*dpr; canvas.height = height*dpr;
      const ctx = canvas.getContext("2d"), css = getComputedStyle(panel);
      const color = name => css.getPropertyValue("--"+name).trim();
      ctx.scale(dpr,dpr);
      const max = Math.ceil(Math.max(...prior.simulations.map(s=>s.pi_95_high),
        ...state.simulations.map(s=>s.pi_95_high), ...state.observations.map(o=>o.value)));
      const end = prior.hours.at(-1), x = h => 34 + (width-56)*h/end, y = v => height-30-(height-58)*v/max;
      ctx.font = "12px sans-serif";
      ctx.fillStyle = color("muted"); ctx.strokeStyle = color("border");
      ctx.fillText(prior.simulations[0].unit,3,14);
      for (let i=0; i<=4; i++) {
        const v = max*i/4, h = end*i/4;
        ctx.fillText(String(+v.toFixed(1)),2,y(v)+4);
        ctx.fillText(h+"h",x(h)-10,height-8);
        ctx.beginPath(); ctx.moveTo(x(0),y(v)); ctx.lineTo(x(end),y(v)); ctx.stroke();
      }
      function plot(series,token,dashed,start) {
        const points = series.simulations.slice(start);
        ctx.beginPath();
        points.forEach((p,i)=>ctx.lineTo(x(prior.hours[start+i]),y(p.pi_95_high)));
        for (let i=points.length-1;i>=0;i--) ctx.lineTo(x(prior.hours[start+i]),y(points[i].pi_95_low));
        ctx.fillStyle = ctx.strokeStyle = color(token);
        ctx.globalAlpha = .14; ctx.fill(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.setLineDash(dashed ? [5,4] : []); ctx.lineWidth = 2;
        points.forEach((p,i)=>ctx.lineTo(x(prior.hours[start+i]),y(p.predicted_mean)));
        ctx.stroke();
      }
      plot(prior,"muted",true,0);
      if (state.observations.length) plot(state,"accent",false,prior.hours.indexOf(state.observations[0].hour)+1);
      ctx.fillStyle = color("ink");
      state.observations.forEach(o=>{ctx.beginPath();ctx.arc(x(o.hour),y(o.value),4,0,Math.PI*2);ctx.fill();});
    }
    const interval = s => s.predicted_mean.toFixed(2)+" ["+s.pi_95_low.toFixed(2)+"–"+s.pi_95_high.toFixed(2)+"]";
    function paint() {
      const war = state.inputs.drug === "warfarin", last = state.observations.at(-1)?.hour || 0;
      const times = (war ? state.hours : state.troughHours).filter(h=>h>last && h<state.hours.at(-1));
      hour.replaceChildren(...times.map(h=>new Option(war ? "Day "+h/24 : h+" h · trough",h)));
      if (!last) hour.value = war ? "72" : 3*state.inputs.interval;
      form.querySelector("[type=submit]").disabled = !times.length;
      const v = state.vvuq;
      get("Result").textContent = (v.has_observed_update ? "MAE "+v.mae.toFixed(2)+" · 95% PI 적중률 "+
        (v.pi95_coverage*100).toFixed(1)+"% · " : "") + state.calibration_note;
      get("Table").innerHTML = "<table><tr><th>시각</th><th>사전</th><th>갱신 반영</th></tr>"+
        state.hours.map((h,i)=>"<tr><td>"+h+" h"+(state.troughHours.includes(h)?" · trough":"")+
          "</td><td>"+interval(prior.simulations[i])+"</td><td>"+
          (h>state.observations[0]?.hour ? interval(state.simulations[i]) : "—")+"</td></tr>").join("")+"</table>";
      draw();
    }
    function reset() {
      const values = {};
      for (const f of get("Inputs").querySelectorAll("[name]")) {
        if (!f.reportValidity()) { state = null; form.querySelector("[type=submit]").disabled = true; return; }
        values[f.name] = f.name==="interaction" ? f.value==="yes" :
          ["weight","age","egfr","interval"].includes(f.name) ? Number(f.value) : f.value;
      }
      panel.querySelectorAll("[data-drug]").forEach(l=>{ l.hidden = l.dataset.drug!==values.drug; });
      prior = state = api.simulate(values);
      const war = values.drug==="warfarin";
      get("Unit").textContent = "합성 관측 ("+state.simulations[0].unit+")";
      value.min = war ? 1 : 0; value.max = war ? 10 : 100; value.value = war ? 3.1 : 18.4;
      paint();
    }
    form.onsubmit = e => {
      e.preventDefault();
      if (!state || !hour.value) return;
      try { state = api.updateWithObservation(state,{hour:Number(hour.value),value:value.valueAsNumber}); paint(); }
      catch (err) { get("Result").textContent = err.message; }
    };
    get("Inputs").onchange = get("Reset").onclick = reset;
    panel.addEventListener("toggle",draw);
    new ResizeObserver(draw).observe(canvas);
    new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    reset();
    if (location.hash === "#pkpdDesk") { panel.open = true; panel.scrollIntoView(); }
  }

  if (root) {
    mountTimeline(document.getElementById("cardioDesk"));
    mountPkpd(document.getElementById("pkpdDesk"));
    document.getElementById("ideaText").oninput = () => { clearTimeout(ideaTimer); ideaTimer = setTimeout(showIdeas,180); };
    document.getElementById("evidenceDesk").addEventListener("toggle",showImport);
    gapDesk.addEventListener("toggle",showImport);
    if (new URLSearchParams(location.search).has("gap")) gapDesk.open = true;
    MEDKOS_BASKET.observe(showImport);
    window.addEventListener("online", showImport);
    window.addEventListener("hashchange", route);
    route();
  }
})();
