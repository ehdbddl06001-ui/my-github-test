// 논문 스크랩 피드 — content/papers 의 .md 에서 생성된 window.PAPERS 를 렌더링한다.
// 검색·주제 필터·초록 펼치기 + 논문별 '내 생각/아이디어' 메모(localStorage).
// 메모는 이 브라우저에만 남는다. .json 으로 내보내 pipelines/apply_notes.py 로 카드의
// ## My Ideas 에 반영하면 GitHub·Google Drive에 영구 저장되고 모든 기기에 뜬다.
(function () {
  "use strict";
  var PAPERS = (window.PAPERS || []).slice();
  var PAGE_SIZE = 30, visibleLimit = PAGE_SIZE;
  var NOTE_KEY = "medkos_paper_notes";
  // 정리본 ↔ 논문 연결(related.js) · 정리본에서 넘어오면 ?id= 로 그 논문만 띄운다
  var REL = window.MEDKOS_RELATED || {};
  var ONLY = "";
  try { ONLY = new URLSearchParams(location.search).get("id") || ""; } catch (e) { ONLY = ""; }

  var $ = function (id) { return document.getElementById(id); };
  var listEl = $("list"), countEl = $("count");
  var searchEl = $("search"), topicEl = $("topicFilter"), notesOnlyEl = $("notesOnly");
  var landmarkOnlyEl = $("landmarkOnly"), sortByEl = $("sortBy");
  var studyEl = $("studyFilter"), refreshBasket = MEDKOS_BASKET.bind(listEl, PAPERS);

  // ── 노트 저장소(localStorage) ────────────────────────────────
  function loadNotes() {
    try { return JSON.parse(localStorage.getItem(NOTE_KEY) || "{}"); }
    catch (e) { return {}; }
  }
  var SYNC = typeof MEDKOS_TRACKS_SYNC === "object" ? MEDKOS_TRACKS_SYNC : null;
  var BRANCH_KEY = "medkos_ailab_branches";
  function touchSync(domain, detail) { if (SYNC && domain !== false) SYNC.touch(domain, detail || {}); }
  function syncPillText() {
    if (!SYNC) return "";
    var st = SYNC.status();
    if (st && st.text) return st.text;
    if (!st.hasKey) return "동기화 키 미설정";
    if (st.state === "syncing") return "동기화 중…";
    if (st.error) return "동기화 주의: " + st.error;
    if (st.state === "ok") return "클라우드 동기화됨";
    return "클라우드 동기화 준비";
  }
  function updateSyncUi() {
    var pill = document.getElementById("papersSyncStatus");
    if (pill) pill.textContent = syncPillText();
    var btn = document.getElementById("papersSyncBtn");
    if (btn && SYNC) btn.disabled = SYNC.status().state === "syncing";
  }
  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, done) {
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
  function addPaperToBranch(id, title, memo) {
    var cleanTitle = String(title || id || "").trim();
    var cleanMemo = String(memo || "").trim().replace(/\s+/g, " ");
    var entry = "[논문] " + cleanTitle + (cleanMemo ? " — " + cleanMemo : "");
    var list = [];
    try { list = JSON.parse(localStorage.getItem(BRANCH_KEY) || "[]"); if (!Array.isArray(list)) list = []; } catch (e) { list = []; }
    if (list.indexOf(entry) < 0) {
      list.unshift(entry);
      try { localStorage.setItem(BRANCH_KEY, JSON.stringify(list)); } catch (e) {}
      touchSync("branches", { added: entry });
      return { added: true, entry: entry };
    }
    return { added: false, entry: entry };
  }
  function buildGxPrompt(id, title, date, memo) {
    var d = new Date();
    var td = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    var body = (memo || "").trim() || "(핵심 가설·의문을 보충해 주세요)";
    return "[MedKOS 유전체학 · 새 열린 문제 열기]\n규칙: .claude/skills/genomics/SKILL.md\n\n" +
      "출발 논문: " + id + " 「" + (title || id) + "」" + (date ? " (" + date + ")" : "") + "\n" +
      "내가 붙잡고 싶은 물음(" + td + "):\n" + body + "\n\n부탁:\n" +
      "1. 이미 있는 스레드와 겹치는지 먼저 본다(content/genomics/problems/). 겹치면 그 스레드에 내 차례로 붙인다.\n" +
      "2. 겹치지 않으면 다음 번호의 스레드 파일을 만든다 — 물음 · 알려진 것 · 아직 모르는 것 · 스레드(내 글을 `### 나 · " + td + "` 로, 이어서 Claude 차례) · 작은 실험 · 문헌.\n" +
      "3. 문헌은 도구로 실제 확인한 것만 싣는다. 닿는 장의 problems 에도 이 스레드를 건다.\n" +
      "4. `python pipelines/export_genomics_web.py` 로 내보내고 claude/<작업> 가지 + PR 로 올린다.";
  }

  function saveNote(id, text) {
    var all = loadNotes();
    var has = !!(text && text.trim());
    if (has) all[id] = { text: text, updated: new Date().toISOString() };
    else delete all[id];
    localStorage.setItem(NOTE_KEY, JSON.stringify(all));
    touchSync("papers", { id: id, deleted: !has });
  }

  setTimeout(function () {
    updateSyncUi();
    var sBtn = document.getElementById("papersSyncBtn");
    if (sBtn) sBtn.addEventListener("click", function () {
      if (!SYNC) return;
      if (!SYNC.status().hasKey) {
        var pill = document.getElementById("papersSyncStatus");
        if (pill) pill.textContent = "홈(⚙ 설정)에서 동기화 키를 먼저 입력하세요";
        return;
      }
      SYNC.sync(true).then(function () { updateSyncUi(); });
    });
    document.addEventListener("medkos:tracks-sync", function (e) {
      updateSyncUi();
      if (e.detail && e.detail.changed) {
        var notes = loadNotes();
        var tas = document.querySelectorAll(".noteinput[data-id]");
        for (var i = 0; i < tas.length; i++) {
          var ta = tas[i];
          if (document.activeElement === ta) continue;
          var pid = ta.getAttribute("data-id");
          ta.value = (notes[pid] && notes[pid].text) || "";
        }
      }
    });
    function addPaperToResearch(id, title, date, memo, trackId) {
      var tid = trackId || "paper-prep-01";
      var cleanTitle = String(title || id || "").trim();
      var cleanMemo = String(memo || "").trim().replace(/\s+/g, " ");
      var now = new Date().toISOString();
      var st = {};
      try { st = JSON.parse(localStorage.getItem("medkos_research") || "{}") || {}; } catch (err) { st = {}; }
      if (!st || typeof st !== "object") st = {};
      if (!st.checks || typeof st.checks !== "object") st.checks = {};
      if (!st.draft || typeof st.draft !== "object") st.draft = {};
      if (!st.papers || typeof st.papers !== "object") st.papers = {};
      if (!st.papers[tid] || typeof st.papers[tid] !== "object") st.papers[tid] = {};
      var existed = !!st.papers[tid][id];
      st.papers[tid][id] = { id: id, title: cleanTitle, date: date || "", note: cleanMemo, added: now };
      var paperCount = 0;
      Object.keys(st.papers).forEach(function (k) {
        if (st.papers[k] && typeof st.papers[k] === "object") paperCount += Object.keys(st.papers[k]).length;
      });
      var prevMeta = st.meta && typeof st.meta === "object" ? st.meta : {};
      st.meta = Object.assign({}, prevMeta, { paperCount: paperCount, updated: now });
      try { localStorage.setItem("medkos_research", JSON.stringify(st)); } catch (err) {}
      touchSync("research", { trackId: tid, paperId: id, deleted: false });
      return { existed: existed, trackId: tid };
    }
    document.addEventListener("click", function (e) {
      var bBtn = e.target.closest("[data-to-branch]");
      if (bBtn) {
        var bid = bBtn.getAttribute("data-to-branch") || "";
        var bTitle = bBtn.getAttribute("data-ptitle") || bid;
        var box = bBtn.closest(".noteedit");
        var ta = box ? box.querySelector(".noteinput") : null;
        var res = addPaperToBranch(bid, bTitle, ta ? ta.value : "");
        var st = box ? box.querySelector("[data-status]") : null;
        if (st) st.innerHTML = (res.added ? "✅ 연구 워크벤치 가지에 담음" : "이미 담긴 가지") + ' · <a href="ailab-basics.html#research">열기 ↗</a>';
        return;
      }
      var rBtn = e.target.closest("[data-to-research]");
      if (rBtn) {
        var rid = rBtn.getAttribute("data-to-research") || "";
        var rTitle = rBtn.getAttribute("data-ptitle") || rid;
        var rDate = rBtn.getAttribute("data-pdate") || "";
        var rBox = rBtn.closest(".noteedit");
        var rTa = rBox ? rBox.querySelector(".noteinput") : null;
        var rSel = rBox ? rBox.querySelector(".paper-track-sel") : null;
        var tid = rSel ? rSel.value : "paper-prep-01";
        var rRes = addPaperToResearch(rid, rTitle, rDate, rTa ? rTa.value : "", tid);
        var rSt = rBox ? rBox.querySelector("[data-status]") : null;
        if (rSt) rSt.innerHTML = (rRes.existed ? "🏆 트랙 메모 갱신됨" : "🏆 논문 준비 트랙에 담음") + ' · <a href="research.html#' + esc(rRes.trackId) + '">열기 ↗</a>';
        return;
      }
      var gBtn = e.target.closest("[data-to-gx]");
      if (gBtn) {
        var gid = gBtn.getAttribute("data-to-gx") || "";
        var gTitle = gBtn.getAttribute("data-ptitle") || gid;
        var gDate = gBtn.getAttribute("data-pdate") || "";
        var gBox = gBtn.closest(".noteedit");
        var gTa = gBox ? gBox.querySelector(".noteinput") : null;
        var msg = buildGxPrompt(gid, gTitle, gDate, gTa ? gTa.value.trim() : "");
        copyText(msg, function () {
          var st = gBox ? gBox.querySelector("[data-status]") : null;
          if (st) st.innerHTML = '📋 유전체학 물음 복사됨 · <a href="genomics.html">열린 문제 ↗</a>';
        });
      }
    });
  }, 0);
  var NOTES = loadNotes();

  // 주제 필터 채우기
  var topics = {};
  PAPERS.forEach(function (p) { if (p.topic) topics[p.topic] = (topics[p.topic] || 0) + 1; });
  Object.keys(topics).sort().forEach(function (t) {
    var o = document.createElement("option");
    o.value = t; o.textContent = t + " (" + topics[t] + ")";
    topicEl.appendChild(o);
  });

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function section(title, text) {
    if (!text) return "";
    return '<div class="sec"><h4>' + esc(title) + '</h4><p>' + esc(text) + "</p></div>";
  }

  function card(p) {
    var meta = [];
    if (p.journal) meta.push(esc(p.journal));
    if (p.pubdate) meta.push(esc(p.pubdate));
    if (p.pmid) meta.push("PMID " + esc(p.pmid));
    var conf = p.confidence
      ? '<span class="pill conf-' + esc(p.confidence) + '">' + esc(p.confidence) + "</span>" : "";
    var authors = (p.authors || []).join(", ");
    var hasNote = !!(NOTES[p.id] && NOTES[p.id].text);
    var noteBadge = hasNote ? '<span class="pill notebadge">📝 내 노트</span>' : "";
    var dateBadge = p.date ? '<span class="pill datepill">🗓 ' + esc(p.date) + "</span>" : "";
    // 랜드마크(고인용) 배지 — 인용수를 함께 보여 '왜 꼭 봐야 하는지'를 한눈에.
    var landmarkBadge = p.landmark
      ? '<span class="pill landmark">⭐ 꼭 봐야 함' + (p.citations != null ? " · 인용 " + esc(p.citations) : "") + "</span>"
      : "";

    // 초록·요약 섹션 + 카드에 이미 저장된 My Ideas
    var body = section("왜 꼭 봐야 하는가", p.whyMustRead)
      + section("Abstract", p.abstract) + section("Summary", p.summary)
      + section("Clinical Impact", p.clinicalImpact) + section("My Ideas (저장됨)", p.myIdeas);

    // 내 생각 에디터 (localStorage 초안)
    var draft = hasNote ? NOTES[p.id].text : "";
    var editor =
      '<div class="sec noteedit">'
      + '<h4>💡 내 생각 / 아이디어</h4>'
      + '<textarea class="noteinput" data-id="' + esc(p.id) + '" rows="3" '
      + 'placeholder="이 논문에 대한 생각·의문·후속 아이디어를 적어두세요…">' + esc(draft) + "</textarea>"
      + '<div class="noterow">'
      + '<span class="notestatus muted" data-status="' + esc(p.id) + '"></span>'
      + '<div class="paper-actions">'
      + '<span class="paper-track-wrap">'
      + '<select class="paper-track-sel" aria-label="논문 준비 트랙 선택">'
      + '<option value="paper-prep-01">트랙1 ECG [Main]</option>'
      + '<option value="paper-prep-02">트랙2 CT/CXR</option>'
      + '<option value="paper-prep-03">트랙3 외부보정</option>'
      + '<option value="paper-prep-04">트랙4 유전체</option>'
      + '</select>'
      + '<button type="button" data-to-research="' + esc(p.id) + '" data-ptitle="' + esc(p.title || p.id) + '" data-pdate="' + esc(p.date || "") + '">🏆 트랙에 담기</button>'
      + '</span>'
      + '<button type="button" data-to-branch="' + esc(p.id) + '" data-ptitle="' + esc(p.title || p.id) + '">🧭 연구 가지로 담기</button>'
      + '<button type="button" data-to-gx="' + esc(p.id) + '" data-ptitle="' + esc(p.title || p.id) + '" data-pdate="' + esc(p.date || "") + '">🔬 유전체학 물음으로 복사</button>'
      + '<a class="paper-cz" href="constellation.html#node=' + encodeURIComponent(p.id) + '">🌌 성좌에서 보기</a>'
      + '<button class="notecopy" data-id="' + esc(p.id) + '">📋 복사</button>'
      + "</div></div></div>";

    var details = "<details" + (ONLY ? " open" : "") + "><summary>초록·요약·내 생각</summary>" + body + editor + "</details>";
    // 이 논문의 질환을 다룬 개념 정리본(있을 때만)
    var rc = (REL.papers && REL.papers[p.id] && REL.papers[p.id].c) || [];
    var related = rc.length
      ? '<div class="prel">관련 정리본 ' + rc.map(function (cid) {
          return '<a class="pill" href="index.html?concept=' + encodeURIComponent(cid) + '">📖 ' + esc((REL.titles || {})[cid] || cid) + "</a>";
        }).join(" ") + "</div>"
      : "";
    var link = p.url
      ? '<a class="plink" href="' + esc(p.url) + '" target="_blank" rel="noopener">PubMed 원문 →</a>' : "";

    var label = studyEl.querySelector('[value="' + MEDKOS_CZ_RESEARCH.designOf(p) + '"]').textContent;
    return '<article class="paper">'
      + '<div class="ptop"><span class="pill">' + esc(p.topic || "?") + "</span>" + landmarkBadge + dateBadge + conf + noteBadge
      + '<span class="pill" title="' + esc(p.studyCue || "설계 표지 없음") + '">' + label + '</span></div>'
      + '<div class="ptitle">' + esc(p.title) + "</div>"
      + (meta.length ? '<div class="pmeta">' + meta.join(" · ") + "</div>" : "")
      + (authors ? '<div class="pauthors">' + esc(authors) + "</div>" : "")
      + related
      + '<div data-reading="' + esc(p.id) + '"></div>'
      + details
      + '<div class="paper-actions"><button type="button" data-evidence="' + esc(p.id) + '"></button><small role="status"></small>' + link + '</div>'
      + "</article>";
  }

  // 스크랩 날짜(p.date, 최신순 정렬됨)별로 그룹 헤더를 끼워 "어디까지 봤는지" 경계를 만든다.
  function groupedHTML(rows) {
    var counts = {};
    rows.forEach(function (p) { var d = p.date || ""; counts[d] = (counts[d] || 0) + 1; });
    var html = "", last = null;
    rows.forEach(function (p) {
      var d = p.date || "";
      if (d !== last) {
        if (last !== null) html += "</div>";
        html += '<div class="datehead">'
          + '<span class="dhdate">📅 ' + esc(d || "날짜 미상") + "</span>"
          + '<span class="dhcount">' + counts[d] + "편</span>"
          + '<span class="dhline"></span></div><div class="paper-grid">';
        last = d;
      }
      html += card(p);
    });
    if (last !== null) html += "</div>";
    return html;
  }

  var debounceT;
  function bindNoteEditors() {
    Array.prototype.forEach.call(document.querySelectorAll(".noteinput"), function (ta) {
      ta.addEventListener("input", function () {
        var id = ta.getAttribute("data-id");
        clearTimeout(debounceT);
        debounceT = setTimeout(function () {
          saveNote(id, ta.value);
          NOTES = loadNotes();
          var s = document.querySelector('[data-status="' + id + '"]');
          if (s) {
            var t = new Date();
            s.textContent = "저장됨 " + t.toTimeString().slice(0, 5);
          }
        }, 350);
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll(".notecopy"), function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        var ta = document.querySelector('.noteinput[data-id="' + id + '"]');
        if (ta && navigator.clipboard) {
          navigator.clipboard.writeText(ta.value).then(function () {
            btn.textContent = "복사됨 ✓";
            setTimeout(function () { btn.textContent = "📋 복사"; }, 1200);
          });
        }
      });
    });
  }

  function render() {
    var q = (searchEl.value || "").trim().toLowerCase();
    var topic = topicEl.value;
    var notesOnly = notesOnlyEl.checked;
    var landmarkOnly = landmarkOnlyEl.checked;
    var sortBy = sortByEl.value;
    var rows = PAPERS.filter(function (p) {
      if (ONLY) return p.id === ONLY;
      if (studyEl.value && MEDKOS_CZ_RESEARCH.designOf(p) !== studyEl.value) return false;
      if (topic !== "__ALL__" && p.topic !== topic) return false;
      if (landmarkOnly && !p.landmark) return false;
      if (notesOnly && !(NOTES[p.id] && NOTES[p.id].text)) return false;
      if (!q) return true;
      var hay = [p.title, p.journal, p.abstract, p.summary, (p.authors || []).join(" ")]
        .join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    // 인용순 정렬: 인용 많은 논문부터(값 없으면 뒤로). 최신순은 window.PAPERS 기본 순서.
    if (sortBy === "citations") {
      rows = rows.slice().sort(function (a, b) {
        return (b.citations || 0) - (a.citations || 0);
      });
    }

    if (!PAPERS.length) {
      listEl.innerHTML = '<div class="empty">아직 스크랩된 논문이 없습니다.<br>'
        + 'GitHub Actions의 <code>scrape-papers</code> 워크플로를 실행하면 채워집니다.</div>';
      countEl.textContent = "";
      return;
    }
    var noteN = Object.keys(NOTES).length;
    var shown = ONLY ? rows : rows.slice(0, visibleLimit);
    countEl.textContent = "총 " + PAPERS.length + "편 중 " + rows.length + "편"
      + (shown.length < rows.length ? " (현재 " + shown.length + "편 표시)" : " 표시")
      + (noteN ? " · 내 노트 " + noteN + "개" : "");
    if (ONLY) countEl.innerHTML = '정리본에서 고른 논문 1편 · <a href="papers.html">전체 논문 보기</a>';
    var bodyHtml = shown.length
      ? (sortBy === "citations" ? '<div class="paper-grid">' + shown.map(card).join("") + "</div>" : groupedHTML(shown))
      : '<div class="empty">조건에 맞는 논문이 없습니다.</div>';
    if (!ONLY && rows.length > visibleLimit) {
      var remain = rows.length - visibleLimit;
      bodyHtml += '<div class="pager-bar">'
        + '<span class="muted">' + shown.length + " / " + rows.length + "편 표시 중</span>"
        + '<button type="button" id="papersMoreBtn">더 보기 (+' + Math.min(PAGE_SIZE, remain) + "편)</button>"
        + '<button type="button" id="papersAllBtn">전체 ' + rows.length + "편 보기</button>"
        + "</div>";
    }
    listEl.innerHTML = bodyHtml;
    MEDKOS_READING.bind(listEl,paperById);
    refreshBasket();
    var moreB = $("papersMoreBtn"), allB = $("papersAllBtn");
    if (moreB) moreB.addEventListener("click", function () { visibleLimit += PAGE_SIZE; render(); });
    if (allB) allB.addEventListener("click", function () { visibleLimit = rows.length; render(); });
    bindNoteEditors();
  }

  // ── 노트 내보내기 ────────────────────────────────────────────
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || "text/plain;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  }
  function paperById(id) {
    for (var i = 0; i < PAPERS.length; i++) if (PAPERS[i].id === id) return PAPERS[i];
    return null;
  }
  $("exportNotesJson").addEventListener("click", function () {
    var n = loadNotes();
    if (!Object.keys(n).length) { alert("내보낼 노트가 없습니다."); return; }
    download("medkos-notes.json", JSON.stringify(n, null, 2), "application/json");
  });
  $("exportNotesMd").addEventListener("click", function () {
    var n = loadNotes(); var ids = Object.keys(n);
    if (!ids.length) { alert("내보낼 노트가 없습니다."); return; }
    var out = ["# 내 논문 노트 (" + new Date().toISOString().slice(0, 10) + ")\n"];
    ids.forEach(function (id) {
      var p = paperById(id) || {};
      out.push("## " + (p.title || id));
      var meta = [p.journal, p.pmid ? "PMID " + p.pmid : "", p.url].filter(Boolean).join(" · ");
      if (meta) out.push("_" + meta + "_\n");
      out.push(n[id].text + "\n");
    });
    download("medkos-notes.md", out.join("\n"), "text/markdown;charset=utf-8");
  });

  function resetAndRender() { visibleLimit = PAGE_SIZE; render(); }
  searchEl.addEventListener("input", resetAndRender);
  topicEl.addEventListener("change", resetAndRender);
  studyEl.addEventListener("change", resetAndRender);
  notesOnlyEl.addEventListener("change", resetAndRender);
  landmarkOnlyEl.addEventListener("change", resetAndRender);
  sortByEl.addEventListener("change", resetAndRender);
  render();
  if (ONLY && paperById(ONLY)) window.MEDKOS_SESSIONS?.watchReading("paper",ONLY);
})();
