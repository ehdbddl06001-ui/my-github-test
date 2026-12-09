/* ailab-basics-app.js — 「AI 기초 실험실」: 단계 지도 → 카드(개념 · 실험 · 연결과 검증 · 퀴즈) + 연구 워크벤치 (2026-12-09)

   자료: window.AILAB_BASICS (docs/ailab_basics.js ← content/ailab/basics/*.md, export_ailab_basics_web.py)
   실험: window.AILAB_LABS (ailab-labs.js · ailab-labs-2.js · ailab-labs-3.js · ailab-labs-4.js)
   진도: localStorage "medkos_ailab_basics" = { cards: { <id>: { read, mission, quiz(가장 잘한 점수), n(문항 수), wrong[], at } }, last, meta }
         — 이 기기에만 남는다(백업/복원 JSON 으로 기기 간 이동 가능).
   별: 카드 하나에 셋 — 끝까지 읽음 · 실험 미션 달성 · 퀴즈 전부 정답. 카드 「끝냄」 = 퀴즈를 2/3 이상 맞힘.
   틀린 문항: 카드마다 가장 최근에 틀린 문항 번호(wrong[])를 적어 두고 「틀린 문항만 다시」로 푼다.
   메모 · 체크 · 가지: "medkos_ailab_ideas" · "medkos_ailab_checks" · "medkos_ailab_branches".
   주소: ailab-basics.html#<카드 id> 는 그 카드를, #wrong=<id> 는 틀린 문항 재도전, #checks 는 검증 체크 모음, #research 는 연구 워크벤치를 연다. */
(function () {
  "use strict";
  var DATA = window.AILAB_BASICS || { stages: [], cards: [] };
  var LABS = window.AILAB_LABS;
  var SYNC = typeof MEDKOS_TRACKS_SYNC === "object" ? MEDKOS_TRACKS_SYNC : null;
  function touchSync(dom, det) { if (SYNC && SYNC.touch) SYNC.touch(dom, det); }
  function syncPillText() { return SYNC ? SYNC.status().text : ""; }
  var KEY = "medkos_ailab_basics";
  var IDEAS = "medkos_ailab_ideas";          // { <카드 id>: 내 메모 } — 이 기기에만
  var BRANCH = "medkos_ailab_branches";      // 「가지 만들기」 실험 + 연구 워크벤치가 담아 둔 짝
  var CHECKS = "medkos_ailab_checks";        // { "<카드 id>:<번호>": true } — 검증 체크 완료 상태
  var root = document.getElementById("abRoot");
  var STEPS = [["concept", "개념"], ["lab", "실험"], ["bridge", "연결 · 검증"], ["quiz", "퀴즈"]];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load() { try { var p = JSON.parse(localStorage.getItem(KEY) || "{}"); if (!p || typeof p !== "object") p = {}; if (!p.cards || typeof p.cards !== "object") p.cards = {}; return p; } catch (e) { return { cards: {} }; } }
  function syncMeta(p) {
    if (!DATA || !DATA.cards || !DATA.cards.length) return p;
    var sum = summary(DATA.cards, p.cards || {});
    var nc = sum.next ? cardOf(sum.next) : DATA.cards[0];
    p.meta = {
      done: sum.done, total: sum.total, stars: sum.stars,
      nextId: nc ? nc.id : "", nextTitle: nc ? nc.title : "",
      wrong: sum.wrong, wrongAt: sum.wrongAt || "", updated: today()
    };
    return p;
  }
  function save(p, quiet) { syncMeta(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* 저장 못 해도 화면은 돈다 */ } if (!quiet) touchSync("basics"); }
  function rec(p, id) { return p.cards[id] || (p.cards[id] = {}); }
  function memos() { try { return JSON.parse(localStorage.getItem(IDEAS) || "{}") || {}; } catch (e) { return {}; } }
  function saveMemo(id, text) { var m = memos(); if (text.trim()) m[id] = text; else delete m[id]; try { localStorage.setItem(IDEAS, JSON.stringify(m)); } catch (e) { /* 저장 못 해도 화면은 돈다 */ } touchSync("ideas", { id: id }); }
  function branches() { try { return JSON.parse(localStorage.getItem(BRANCH) || "[]") || []; } catch (e) { return []; } }
  function saveBranches(arr, det) { try { localStorage.setItem(BRANCH, JSON.stringify(arr || [])); } catch (e) { /* 저장 못 해도 화면은 돈다 */ } touchSync("branches", det); }
  function loadChecks() { try { return JSON.parse(localStorage.getItem(CHECKS) || "{}") || {}; } catch (e) { return {}; } }
  function saveChecks(obj, det) { try { localStorage.setItem(CHECKS, JSON.stringify(obj || {})); } catch (e) { /* 저장 못 해도 화면은 돈다 */ } touchSync("checks", det); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  /* <basics-progress> — DOM 없이 도는 규칙(test_ailab_basics.py 가 떼어 돌린다) */
  function starsOf(r, nq) { r = r || {}; return (r.read ? 1 : 0) + (r.mission ? 1 : 0) + (nq && r.quiz >= nq ? 1 : 0); }
  function passed(r, nq) { r = r || {}; return r.quiz != null && r.quiz >= Math.ceil(nq * 2 / 3); }
  function summary(cards, prog) {
    var out = { total: cards.length, done: 0, stars: 0, next: null, stage: {}, wrong: 0, wrongAt: null };
    cards.forEach(function (c) {
      var r = prog[c.id], nq = c.quiz.length, ok = passed(r, nq), st = out.stage[c.stage] || (out.stage[c.stage] = { total: 0, done: 0 });
      st.total++; out.stars += starsOf(r, nq);
      if (r && r.wrong && r.wrong.length) { out.wrong += r.wrong.length; if (!out.wrongAt) out.wrongAt = c.id; }
      if (ok) { out.done++; st.done++; } else if (!out.next) out.next = c.id;
    });
    return out;
  }
  function shuffled(n, rnd) { var a = [], i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* </basics-progress> */

  /* 카드 본문 — 작은 마크다운(문단 · 목록(들여쓴 이어지는 줄 포함) · 표 · **굵게** · `코드`) */
  function inline(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>"); }
  function md(text) {
    var lines = String(text || "").split("\n"), out = "", i = 0, m;
    while (i < lines.length) {
      var ln = lines[i];
      if (!ln.trim()) { i++; continue; }
      if (/^\s*\|/.test(ln)) {
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(lines[i].trim().replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); })); i++; }
        var body = rows.filter(function (r) { return !r.every(function (c) { return /^:?-{2,}:?$/.test(c) || c === ""; }) || r.join("") === ""; });
        var sepAt = rows.findIndex(function (r) { return r.every(function (c) { return /^:?-{2,}:?$/.test(c); }); });
        out += "<table>" + body.map(function (r, k) { var tag = sepAt === 1 && k === 0 ? "th" : "td"; return "<tr>" + r.map(function (c) { return "<" + tag + ">" + inline(c) + "</" + tag + ">"; }).join("") + "</tr>"; }).join("") + "</table>";
        continue;
      }
      if ((m = /^\s*[-*]\s+(.*)$/.exec(ln))) {
        out += "<ul>";
        while (i < lines.length && (m = /^\s*[-*]\s+(.*)$/.exec(lines[i]))) {
          var raw = m[1], isDef = /^\*\*[^*]+\*\*(?:\([^)]+\))?\s*[:—]/.test(raw);
          var item = inline(raw); i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\|/.test(lines[i])) { item += "<br />" + inline(lines[i].trim()); i++; }
          out += '<li' + (isDef ? ' class="ab-def"' : "") + ">" + item + "</li>";
        }
        out += "</ul>";
        continue;
      }
      var para = [];
      while (i < lines.length && lines[i].trim() && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\|/.test(lines[i])) { para.push(inline(lines[i].trim())); i++; }
      out += "<p>" + para.join("<br />") + "</p>";
    }
    return out;
  }

  /* 불릿 목록만 추출(검증 체크 · 연구로 잇기 구조화용) */
  function parseBullets(text) {
    var lines = String(text || "").split("\n"), items = [], i = 0, m;
    while (i < lines.length) {
      if ((m = /^\s*[-*]\s+(.*)$/.exec(lines[i]))) {
        var buf = [m[1].trim()]; i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\|/.test(lines[i])) {
          buf.push(lines[i].trim()); i++;
        }
        items.push(buf.join("\n"));
      } else { i++; }
    }
    return items;
  }

  function renderCheckBlock(cardId, text, filterMode) {
    var items = parseBullets(text);
    if (!items.length) return '<div class="ab-md ab-check">' + md(text) + "</div>";
    var chks = loadChecks(), done = 0;
    items.forEach(function (_, idx) { if (chks[cardId + ":" + idx]) done++; });
    var rows = [];
    items.forEach(function (raw, idx) {
      var k = cardId + ":" + idx, on = !!chks[k];
      if (filterMode === "on" && !on) return;
      if (filterMode === "off" && on) return;
      rows.push('<button type="button" class="ab-chk-row' + (on ? " on" : "") + '" data-chk="' + esc(k) + '">' +
        '<span class="ab-chk-box">' + (on ? "✓" : "") + '</span><span>' + inline(raw.replace(/\n/g, " ")) + "</span></button>");
    });
    if (!rows.length) return '<p class="muted">조건에 맞는 체크 항목이 없습니다.</p>';
    return '<div class="ab-chk-bar"><span>확인 <b>' + done + " / " + items.length + "</b></span>" +
      (done ? '<button type="button" class="ab-chk-reset" data-chk-clear="' + esc(cardId) + '">체크 비우기</button>' : "") +
      '</div><div class="ab-chk-list">' + rows.join("") + "</div>";
  }

  function resTagClass(head) {
    if (head.indexOf("이미 이어진 곳") >= 0) return "ab-res-ok";
    if (head.indexOf("아직 빈 곳") >= 0) return "ab-res-warn";
    if (head.indexOf("연구 질문") >= 0) return "ab-res-acc";
    if (head.indexOf("필요한 자료") >= 0) return "ab-res-tagc";
    if (head.indexOf("내 첫 걸음") >= 0) return "ab-res-step";
    if (head.indexOf("내 생각거리") >= 0) return "ab-res-guess";
    return "";
  }
  function renderResearchBlock(text) {
    var items = parseBullets(text);
    if (!items.length) return '<div class="ab-md ab-res">' + md(text) + "</div>";
    var cards = items.map(function (raw) {
      var m = /^\*\*([^*]+)\*\*\s*:\s*([\s\S]*)$/.exec(raw);
      if (!m) return '<div class="ab-res-item"><div class="ab-res-body">' + md(raw) + "</div></div>";
      var head = m[1].trim(), body = m[2].trim();
      var bodyHtml = body.split("\n").map(function (ln) { return "<p>" + inline(ln) + "</p>"; }).join("");
      return '<div class="ab-res-item"><span class="ab-res-tag ' + resTagClass(head) + '">' + esc(head) + '</span>' +
        '<div class="ab-res-body ab-md">' + (bodyHtml || '<p class="muted">—</p>') + "</div></div>";
    }).join("");
    return '<div class="ab-res-grid">' + cards + "</div>";
  }

  function stageOf(n) { return DATA.stages.filter(function (s) { return s.n === n; })[0] || { title: "" }; }
  function cardOf(id) { return DATA.cards.filter(function (c) { return c.id === id; })[0]; }
  function starHtml(n) { var h = ""; for (var i = 0; i < 3; i++) h += '<i class="' + (i < n ? "on" : "") + '">★</i>'; return h; }
  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.className = "ab-offscreen";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    else fallback();
  }

  /* ── 지도 ── */
  var mapQuery = "", mapFilter = "all", backupOpen = false;
  function cardMatchesMap(c, p, m) {
    var r = p.cards[c.id], nq = c.quiz.length, ok = passed(r, nq);
    if (mapFilter === "todo" && ok) return false;
    if (mapFilter === "done" && !ok) return false;
    if (mapFilter === "wrong" && !(r && r.wrong && r.wrong.length)) return false;
    if (mapFilter === "research" && !c.research) return false;
    if (mapFilter === "deep" && !c.deep) return false;
    if (mapQuery) {
      var q = mapQuery.toLowerCase();
      var hay = [c.title, c.one, c.group, (c.bridgeTags || []).join(" "), (c.tags || []).join(" "), m[c.id] || "", c.id].join(" ").toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  }
  function backupPayload() {
    return JSON.stringify({
      v: 1, exported: today(),
      basics: load(), ideas: memos(), branches: branches(), checks: loadChecks()
    }, null, 2);
  }
  function applyBackup(raw, mode) {
    var obj;
    try { obj = JSON.parse(raw); } catch (e) { return "JSON 형식을 읽지 못했다."; }
    if (!obj || typeof obj !== "object") return "올바른 백업 객체가 아니다.";
    var inB = obj.basics && typeof obj.basics === "object" ? obj.basics : (obj.cards ? obj : null);
    var inIdeas = obj.ideas && typeof obj.ideas === "object" ? obj.ideas : {};
    var inBr = Array.isArray(obj.branches) ? obj.branches : [];
    var inChk = obj.checks && typeof obj.checks === "object" ? obj.checks : {};
    if (mode === "replace") {
      var nextP = inB && inB.cards ? inB : { cards: {} };
      save(nextP, true);
      try { localStorage.setItem(IDEAS, JSON.stringify(inIdeas)); } catch (e) {}
      saveBranches(inBr);
      saveChecks(inChk, { all: true });
      touchSync("ideas", { all: true });
      return "이 기기 기록을 백업으로 덮어썼다.";
    }
    var curP = load();
    if (inB && inB.cards) {
      Object.keys(inB.cards).forEach(function (cid) {
        var a = curP.cards[cid] || {}, b = inB.cards[cid] || {};
        curP.cards[cid] = {
          read: !!(a.read || b.read),
          mission: !!(a.mission || b.mission),
          quiz: a.quiz == null ? b.quiz : (b.quiz == null ? a.quiz : Math.max(a.quiz, b.quiz)),
          n: b.n || a.n,
          wrong: (b.at || "") >= (a.at || "") ? (b.wrong || a.wrong) : (a.wrong || b.wrong),
          at: (b.at || "") >= (a.at || "") ? (b.at || a.at) : (a.at || b.at)
        };
      });
    }
    save(curP, true);
    var m = memos();
    Object.keys(inIdeas).forEach(function (cid) { if (inIdeas[cid] && !m[cid]) m[cid] = inIdeas[cid]; });
    try { localStorage.setItem(IDEAS, JSON.stringify(m)); } catch (e) {}
    var br = branches().slice();
    inBr.forEach(function (t) { if (t && br.indexOf(t) < 0) br.push(t); });
    saveBranches(br);
    var chk = loadChecks();
    Object.keys(inChk).forEach(function (k) { if (inChk[k]) chk[k] = true; });
    saveChecks(chk, { all: true });
    touchSync("ideas", { all: true });
    return "기존 기록과 백업을 합쳤다.";
  }
  function renderMapStages() {
    var host = document.getElementById("abStages");
    if (!host) return;
    var p = load(), m = memos(), sum = summary(DATA.cards, p.cards), html = "";
    DATA.stages.forEach(function (st) {
      var allCards = DATA.cards.filter(function (c) { return c.stage === st.n; });
      var cards = allCards.filter(function (c) { return cardMatchesMap(c, p, m); });
      var ss = sum.stage[st.n] || { total: 0, done: 0 };
      if (!cards.length) return;
      var stStars = 0, stMax = allCards.length * 3;
      allCards.forEach(function (c) { stStars += starsOf(p.cards[c.id], c.quiz.length); });
      var pct = ss.total ? Math.round(ss.done / ss.total * 100) : 0;
      html += '<section id="ab-stage-' + st.n + '" class="ab-stage' + (ss.total && ss.done === ss.total ? " done" : "") + '"><div class="ab-stage-h"><div class="ab-stage-n">' + st.n + "</div><div><h3>" + esc(st.title) + "</h3><p>" + esc(st.blurb) + '</p><span class="ab-bridge">' + esc(st.bridge) + '</span></div><div class="ab-stage-m">' + ss.done + " / " + ss.total + "<br />★ " + stStars + "/" + stMax + '</div></div>' +
        '<div class="ab-stage-bar"><i style="width:' + pct + '%"></i></div><div class="ab-path">';
      cards.forEach(function (c) {
        var r = p.cards[c.id], nq = c.quiz.length;
        var badges = [];
        if (r && r.wrong && r.wrong.length) badges.push('<span class="ab-badge-w">오답 ' + r.wrong.length + "</span>");
        if (c.deep) badges.push('<span class="ab-badge-g">' + (/-p\d+$/.test(c.deep) ? "🔬 스레드" : "🔬 유전체학") + "</span>");
        if (m[c.id]) badges.push('<span class="ab-badge-m">메모</span>');
        html += '<button class="ab-node' + (passed(r, nq) ? " done" : "") + (c.id === sum.next ? " next" : "") + '" data-go="' + c.id + '"><span class="ab-no">' + st.n + "-" + c.order + " · " + c.minutes + '분</span><span class="ab-ti">' + esc(c.title) + "</span>" +
          (c.group ? '<span class="ab-grp">' + esc(c.group) + "</span>" : "") +
          (badges.length ? '<div class="ab-node-meta">' + badges.join("") + "</div>" : "") +
          '<span class="ab-st">' + starHtml(starsOf(r, nq)) + "</span></button>";
      });
      html += "</div></section>";
    });
    if (!DATA.cards.length) html += '<section class="ab-card"><p class="muted">카드가 아직 없습니다. <code>python pipelines/export_ailab_basics_web.py</code> 로 번들을 만드세요.</p></section>';
    else if (!html) html += '<section class="ab-card"><p class="muted">검색어나 필터 조건에 맞는 카드가 없습니다.</p></section>';
    host.innerHTML = html;
  }
  function renderMap() {
    var p = load();
    if (DATA.cards.length && (!p.meta || p.meta.total !== DATA.cards.length)) save(p, true);
    var sum = summary(DATA.cards, p.cards), frac = sum.total ? sum.done / sum.total : 0, C = 2 * Math.PI * 34;
    var nextCard = sum.next ? cardOf(sum.next) : null;
    var chkCount = Object.keys(loadChecks()).length;
    var FILTERS = [
      ["all", "전체"], ["todo", "남은 카드"], ["done", "끝냄"],
      ["wrong", "틀린 문항 (" + sum.wrong + ")"], ["research", "연구 챕터(6–7)"], ["deep", "유전체학 연결"]
    ];
    var html = '<section class="ab-hero"><div class="ab-ring"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="34"/><circle class="fg" cx="42" cy="42" r="34" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - frac)).toFixed(1) + '"/></svg><b>' + sum.done + "/" + sum.total + "</b></div>" +
      '<div class="ab-hero-t"><h2>AI 기초 실험실</h2><p>카드 한 장 5분. 읽고, 손으로 움직여 보고, 의학통계 · 예방의학과 잇고, 세 문제로 확인한다.</p>' +
      '<div class="ab-hero-n"><span class="ab-pill">끝낸 카드 <b>' + sum.done + '</b></span><span class="ab-pill">모은 별 <b>' + sum.stars + "</b> / " + sum.total * 3 + "</span>" +
      (chkCount ? '<span class="ab-pill">검증 체크 <b>' + chkCount + "</b></span>" : "") +
      (SYNC ? '<span class="ab-pill" id="abSyncStatus">' + esc(syncPillText()) + "</span>" : "") + "</div></div>" +
      '<div class="ab-hero-a">' + (nextCard ? '<button class="primary" data-go="' + nextCard.id + '">' + (sum.done ? "이어서 하기" : "시작하기") + "</button>" : '<button class="primary" data-go="' + (DATA.cards[0] ? DATA.cards[0].id : "") + '">다시 보기</button>') +
      '<button data-go="checks">검증 체크 모아 보기</button><button data-go="research">연구 지도 모아 보기</button>' +
      (sum.wrong ? '<button data-wrong="' + sum.wrongAt + '">틀린 문항 다시 풀기 (' + sum.wrong + ")</button>" : "") +
      '<button type="button" data-backup-toggle="1">백업 · 동기화</button></div></section>';

    if (backupOpen) {
      html += '<section class="ab-backup-panel" id="abBackupPanel"><h3>진도 · 메모 · 체크 클라우드 동기화 및 JSON 백업</h3>' +
        '<p class="muted">동기화 키가 연결된 기기끼리는 <code>/api/ink</code> 로 암호화(AES-GCM)되어 자동 합쳐집니다. 수동 백업 JSON 도 함께 쓸 수 있습니다.</p>' +
        (SYNC ? '<div class="ab-backup-row"><button type="button" class="primary" data-sync-now="1">☁ 지금 동기화</button><span class="ab-pill" id="abSyncPanelMsg">' + esc(syncPillText()) + "</span></div>" : "") +
        '<div class="ab-backup-row"><button type="button" data-backup-copy="1">JSON 복사</button><button type="button" data-backup-dl="1">파일 저장 (.json)</button>' +
        '<label class="ab-fchip"><input type="file" id="abBackupFile" accept=".json,application/json" hidden />파일 불러오기</label></div>' +
        '<textarea class="ab-backup-ta" id="abBackupInput" rows="4" placeholder="여기에 백업 JSON 을 붙여 넣은 뒤 아래 복원 방식을 고르세요."></textarea>' +
        '<div class="ab-backup-row"><button type="button" data-backup-apply="merge">기존 기록과 합치기</button><button type="button" data-backup-apply="replace">이 기기 기록 덮어쓰기</button>' +
        '<span class="ab-backup-msg" id="abBackupMsg"></span></div></section>';
    }

    html += '<section class="ab-toolbar"><div class="ab-toolbar-top">' +
      '<input type="search" id="abSearch" class="ab-search" value="' + esc(mapQuery) + '" placeholder="카드 제목 · 개념 · 태그 · 내 메모 검색…" />' +
      '<div class="ab-jumps"><span>단계 바로가기</span>' + DATA.stages.map(function (st) {
        var ss = sum.stage[st.n] || { total: 0, done: 0 };
        var ok = ss.total && ss.done === ss.total;
        return '<button type="button" class="ab-jump' + (ok ? " done" : "") + '" data-jump-stage="' + st.n + '">' + st.n + "</button>";
      }).join("") + '</div></div><div class="ab-filters">' +
      FILTERS.map(function (f) {
        return '<button type="button" class="ab-fchip' + (mapFilter === f[0] ? " on" : "") + '" data-map-filter="' + f[0] + '">' + f[1] + "</button>";
      }).join("") + '</div></section><div id="abStages"></div>';

    root.innerHTML = html;
    renderMapStages();
  }

  /* ── 검증 체크 모음 ── */
  var chkQuery = "", chkStage = 0, chkMode = "all";
  function renderChecksList() {
    var host = document.getElementById("abChkList");
    if (!host) return;
    var q = chkQuery.trim().toLowerCase(), html = "";
    DATA.stages.forEach(function (st) {
      if (chkStage && st.n !== chkStage) return;
      var cards = DATA.cards.filter(function (c) {
        if (c.stage !== st.n) return false;
        if (q && (c.title + " " + c.check).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      if (!cards.length) return;
      var secHtml = "";
      cards.forEach(function (c) {
        var block = renderCheckBlock(c.id, c.check, chkMode === "all" ? null : chkMode);
        if (chkMode !== "all" && block.indexOf("ab-chk-row") < 0) return;
        secHtml += '<h5><a href="#' + c.id + '">' + c.stage + "-" + c.order + ". " + esc(c.title) + '</a></h5>' + block;
      });
      if (secHtml) html += "<h3>" + st.n + ". " + esc(st.title) + "</h3>" + secHtml;
    });
    host.innerHTML = html || '<p class="muted">조건에 맞는 검증 체크 항목이 없습니다.</p>';
  }
  function checkedSummaryText() {
    var chks = loadChecks(), out = [];
    DATA.cards.forEach(function (c) {
      var items = parseBullets(c.check), picked = [];
      items.forEach(function (raw, idx) { if (chks[c.id + ":" + idx]) picked.push("- [x] " + raw.replace(/\n/g, " ")); });
      if (picked.length) out.push("■ " + c.title + "\n" + picked.join("\n"));
    });
    return out.length ? out.join("\n\n") : "체크한 항목이 아직 없습니다.";
  }
  function checksCounts() {
    var chks = loadChecks(), total = 0, done = 0;
    DATA.cards.forEach(function (c) {
      var items = parseBullets(c.check);
      total += items.length;
      items.forEach(function (_, idx) { if (chks[c.id + ":" + idx]) done++; });
    });
    return { done: done, total: total };
  }
  function refreshChecksView() {
    var cnt = checksCounts();
    var crumb = document.getElementById("abChkCrumb");
    if (crumb) crumb.textContent = "논문이나 내 모델을 볼 때 꺼내 보는 목록 · 확인 " + cnt.done + " / " + cnt.total;
    var clr = document.getElementById("abChkClearAll");
    if (clr) clr.hidden = !cnt.done;
    renderChecksList();
  }
  function renderChecks() {
    var cnt = checksCounts();
    var html = '<section class="ab-card ab-all"><div class="ab-top"><button class="ab-back" data-go="">← 지도</button>' +
      '<span class="ab-crumb" id="abChkCrumb">논문이나 내 모델을 볼 때 꺼내 보는 목록 · 확인 ' + cnt.done + " / " + cnt.total + "</span>" +
      '<div class="ab-top-nav"><button type="button" data-chk-copy="1">체크한 항목 복사</button>' +
      '<button type="button" id="abChkClearAll" data-chk-clear-all="1"' + (cnt.done ? "" : " hidden") + '>전체 비우기</button></div></div>' +
      "<h2>검증 체크 모음</h2>" +
      '<div class="ab-wb-bar"><input type="search" id="chkSearch" class="ab-search" value="' + esc(chkQuery) + '" placeholder="체크 항목 · 카드 제목 검색…" />' +
      '<div class="ab-filters">' +
      '<button type="button" class="ab-fchip' + (chkStage === 0 ? " on" : "") + '" data-chk-stage="0">전체 단계</button>' +
      DATA.stages.map(function (st) {
        return '<button type="button" class="ab-fchip' + (chkStage === st.n ? " on" : "") + '" data-chk-stage="' + st.n + '">' + st.n + "단계</button>";
      }).join("") +
      '<button type="button" class="ab-fchip' + (chkMode === "on" ? " on" : "") + '" data-chk-mode="on">체크됨만</button>' +
      '<button type="button" class="ab-fchip' + (chkMode === "off" ? " on" : "") + '" data-chk-mode="off">미체크만</button>' +
      '</div></div><div id="abChkList"></div></section>';
    root.innerHTML = html;
    renderChecksList();
  }

  /* ── 연구 워크벤치(#research) — 카드의 「연구로 잇기」 + 내 메모 + 담아 둔 가지 + 유전체학 연결 ── */
  var resQuery = "", resFilter = "all";
  function researchText(asMd) {
    var m = memos(), out = [];
    DATA.cards.forEach(function (c) {
      if (!c.research) return;
      if (asMd) out.push("### " + c.title + (c.group ? " (" + c.group + ")" : "") + "\n" + c.research + (m[c.id] ? "\n- **내 메모**: " + m[c.id] : ""));
      else out.push("■ " + c.title + "\n" + c.research + (m[c.id] ? "\n[내 메모] " + m[c.id] : ""));
    });
    var b = branches();
    if (b.length) out.push((asMd ? "### 담아 둔 가지\n" : "■ 담아 둔 가지\n") + b.map(function (t) { return "- " + t; }).join("\n"));
    return out.join("\n\n");
  }
  function genomicsPromptForCard(c, memoText) {
    var body = (memoText || "").trim() || c.research;
    return "[MedKOS 유전체학 · 새 열린 문제 열기]\n규칙: .claude/skills/genomics/SKILL.md\n\n" +
      "출발 카드: " + c.id + " 「" + c.title + "」" + (c.group ? " (" + c.group + ")" : "") + "\n" +
      "내가 붙잡고 싶은 물음(" + today() + "):\n" + body + "\n\n부탁:\n" +
      "1. 이미 있는 스레드와 겹치는지 먼저 본다(content/genomics/problems/). 겹치면 그 스레드에 내 차례로 붙인다.\n" +
      "2. 겹치지 않으면 다음 번호의 스레드 파일을 만든다 — 물음 · 알려진 것 · 아직 모르는 것 · 스레드(내 글을 `### 나 · " + today() + "` 로, 이어서 Claude 차례) · 작은 실험 · 문헌.\n" +
      "3. 문헌은 도구로 실제 확인한 것만 싣는다. 닿는 장의 problems 에도 이 스레드를 건다.\n" +
      "4. `python pipelines/export_genomics_web.py` 로 내보내고 claude/<작업> 가지 + PR 로 올린다.";
  }
  function genomicsPromptForBranch(text) {
    return "[MedKOS 유전체학 · 새 열린 문제 열기]\n규칙: .claude/skills/genomics/SKILL.md\n\n" +
      "엉뚱한 짝(가지)에서 온 물음(" + today() + "):\n" + text + "\n\n부탁:\n" +
      "1. 이미 있는 스레드와 겹치는지 먼저 본다(content/genomics/problems/). 겹치면 그 스레드에 내 차례로 붙인다.\n" +
      "2. 겹치지 않으면 다음 번호의 스레드 파일을 만든다 — 물음 · 알려진 것 · 아직 모르는 것 · 스레드(내 글을 `### 나 · " + today() + "` 로, 이어서 Claude 차례) · 작은 실험 · 문헌.\n" +
      "3. 문헌은 도구로 실제 확인한 것만 싣는다. 닿는 장의 problems 에도 이 스레드를 건다.\n" +
      "4. `python pipelines/export_genomics_web.py` 로 내보내고 claude/<작업> 가지 + PR 로 올린다.";
  }
  function renderResearchList() {
    var host = document.getElementById("abResList");
    if (!host) return;
    var m = memos(), b = branches(), q = resQuery.trim().toLowerCase(), html = "";
    DATA.stages.forEach(function (st) {
      var cards = DATA.cards.filter(function (c) {
        if (c.stage !== st.n || !c.research) return false;
        if (resFilter === "memo" && !m[c.id]) return false;
        if (resFilter === "deep" && !c.deep) return false;
        if (resFilter === "s7" && c.stage !== 7) return false;
        if (resFilter.indexOf("grp:") === 0 && c.group !== resFilter.slice(4)) return false;
        if (q && (c.title + " " + c.research + " " + (m[c.id] || "") + " " + (c.group || "")).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      if (!cards.length) return;
      html += "<h3>" + st.n + ". " + esc(st.title) + "</h3>";
      cards.forEach(function (c) {
        html += '<div class="ab-wb-card"><h5><a href="#' + c.id + '">' + esc(c.title) + "</a>" +
          (c.group ? '<span class="ab-grp">' + esc(c.group) + "</span>" : "") +
          (c.deep ? '<a class="ab-meta-chip link" href="genomics.html#' + esc(c.deep) + '">🔬 유전체학 이어 읽기 →</a>' : "") +
          "</h5>" + renderResearchBlock(c.research) + memoHtml(c.id) +
          '<div class="ab-wb-actions"><button type="button" data-gx-prompt="' + esc(c.id) + '">🔬 유전체학 새 열린 문제로 복사</button>' +
          '<span class="ab-wb-msg" data-wb-msg="' + esc(c.id) + '"></span></div></div>';
      });
    });
    if (!html) html += '<p class="muted">조건에 맞는 연구 카드가 없습니다.</p>';

    html += '<h3>담아 둔 가지 (' + b.length + ')</h3>' +
      '<div class="ab-branch-add"><input type="text" id="abBranchNew" placeholder="직접 떠올린 짝 · 연구 씨앗 적기…" />' +
      '<button type="button" class="primary" data-branch-add="1">가지 추가</button></div>';
    if (b.length) {
      html += b.map(function (t, i) {
        if (q && t.toLowerCase().indexOf(q) < 0) return "";
        return '<div class="ab-branch-row"><span>' + esc(t) + '</span>' +
          '<button type="button" data-branch-prompt="' + i + '">🔬 유전체학 물음으로 복사</button>' +
          '<button type="button" class="ab-branch-del" data-branch-del="' + i + '">삭제</button></div>';
      }).join("");
    } else {
      html += '<p class="muted">아직 담아 둔 가지가 없습니다. 7단계 마지막 카드 「가지 만들기」 또는 위 입력 칸에서 추가하세요.</p>';
    }
    host.innerHTML = html;
  }
  function renderResearch() {
    var groups = [], m = memos();
    DATA.cards.forEach(function (c) { if (c.research && c.group && c.stage === 6 && groups.indexOf(c.group) < 0) groups.push(c.group); });
    var memoCount = Object.keys(m).length;
    var chips = [
      ["all", "전체"],
      ["memo", "내 메모 (" + memoCount + ")"],
      ["deep", "유전체학 연결"],
      ["s7", "7단계 수학×의학"]
    ].concat(groups.map(function (g) { return ["grp:" + g, g]; }));
    var html = '<section class="ab-card ab-all"><div class="ab-top"><button class="ab-back" data-go="">← 지도</button><span class="ab-crumb">나중에 연구할 때 꺼내 보는 워크벤치</span>' +
      '<div class="ab-top-nav"><button data-copy="1">글로 복사</button><button data-copy-md="1">Markdown 복사</button></div></div><h2>연구 지도</h2>' +
      '<p class="muted">카드마다 적어 둔 「연구로 잇기」와 내 메모를 한곳에 모았다. 메모를 바로 고치고, 유전체학 열린 문제 스레드로 넘길 프롬프트를 복사할 수 있다. 「아직 빈 곳」은 2026년에 정리한 것이라, 시작하기 전에 최근 문헌부터 찾아본다.</p>' +
      '<div class="ab-wb-bar"><input type="search" id="resSearch" class="ab-search" value="' + esc(resQuery) + '" placeholder="연구 질문 · 도구 · 내 메모 · 가지 검색…" />' +
      '<div class="ab-filters">' + chips.map(function (ch) {
        return '<button type="button" class="ab-fchip' + (resFilter === ch[0] ? " on" : "") + '" data-res-filter="' + esc(ch[0]) + '">' + esc(ch[1]) + "</button>";
      }).join("") + '</div></div><div id="abResList"></div></section>';
    root.innerHTML = html;
    renderResearchList();
  }
  function memoHtml(id) {
    return '<div class="ab-memo"><label>내 아이디어 메모 — 자동 저장(동기화 키 설정 시 암호화 동기화)<textarea data-memo="' + id + '" rows="3" placeholder="떠오른 물음 · 해 볼 것 · 찾아볼 낱말">' + esc(memos()[id] || "") + "</textarea></label></div>";
  }

  /* ── 카드 ── */
  var cur = null;       // { card, step, quiz: { idx[], orders[], at, picked, score, miss[], sub } }
  var pendingWrong = null;
  function newQuiz(c, only) {
    var idx = only && only.length ? only.slice() : c.quiz.map(function (q, i) { return i; });
    return { at: 0, score: 0, picked: null, miss: [], sub: !!(only && only.length), idx: idx, orders: idx.map(function (i) { return shuffled(c.quiz[i].options.length, Math.random); }) };
  }
  function nextWrongCard(prog, curId) {
    var idx = DATA.cards.findIndex(function (x) { return x.id === curId; });
    for (var off = 1; off <= DATA.cards.length; off++) {
      var cand = DATA.cards[(idx + off) % DATA.cards.length];
      var r = prog[cand.id];
      if (cand.id !== curId && r && r.wrong && r.wrong.length) return cand;
    }
    return null;
  }
  function renderCard(id, step) {
    var c = cardOf(id);
    if (!c) { location.hash = ""; return; }
    if (!cur || cur.card.id !== id) cur = { card: c, step: 0, quiz: null };
    if (step != null) cur.step = step;
    if (pendingWrong === id) { pendingWrong = null; var w = (load().cards[id] || {}).wrong; if (w && w.length) { cur.step = 3; cur.quiz = newQuiz(c, w); } }
    var p = load(), r = rec(p, id), st = stageOf(c.stage), nq = c.quiz.length;
    p.last = id; save(p);
    var idx = DATA.cards.indexOf(c), prevC = DATA.cards[idx - 1], nextC = DATA.cards[idx + 1];
    var metaChips = ['<span class="ab-meta-chip">약 ' + c.minutes + "분</span>"];
    if (c.group) metaChips.push('<span class="ab-meta-chip">' + esc(c.group) + "</span>");
    (c.bridgeTags || []).forEach(function (b) { metaChips.push('<span class="ab-meta-chip">' + esc(b) + "</span>"); });
    if (c.deep) metaChips.push('<a class="ab-meta-chip link" href="genomics.html#' + esc(c.deep) + '">' + (/-p\d+$/.test(c.deep) ? "🔬 유전체학 스레드 →" : "🔬 유전체학 깊이 읽기 →") + "</a>");

    var html = '<section class="ab-card"><div class="ab-top"><button class="ab-back" data-go="">← 지도</button>' +
      '<span class="ab-crumb">' + c.stage + "단계 " + esc(st.title) + " · " + c.stage + "-" + c.order + "</span>" +
      '<div class="ab-top-nav">' +
      (prevC ? '<button type="button" data-go="' + prevC.id + '" title="' + esc(prevC.title) + '">← 이전</button>' : "") +
      (nextC ? '<button type="button" data-go="' + nextC.id + '" title="' + esc(nextC.title) + '">다음 →</button>' : "") +
      '<span class="ab-st ab-pill">' + starHtml(starsOf(r, nq)) + "</span></div></div>" +
      "<h2>" + esc(c.title) + '</h2><div class="ab-meta-row">' + metaChips.join("") + '</div><p class="ab-one">' + inline(c.one) + '</p><div class="ab-steps">';
    STEPS.forEach(function (s, i) {
      var ok = (i === 0 && r.read) || (i === 1 && r.mission) || (i === 3 && passed(r, nq));
      html += '<button data-step="' + i + '" class="' + (i === cur.step ? "on" : "") + (ok ? " ok" : "") + '">' + (i + 1) + ". " + s[1] + "</button>";
    });
    html += '</div><div class="ab-body" id="abBody"></div></section>';
    root.innerHTML = html;
    var body = document.getElementById("abBody"), key = STEPS[cur.step][0];
    if (key === "concept") {
      body.innerHTML = '<div class="ab-md">' + md(c.concept) + "</div>" + navHtml(null, "실험하러 가기");
    } else if (key === "lab") {
      body.innerHTML = '<div class="ab-lab-split"><div id="abLab"></div><div class="ab-lab-guide"><h4>무엇을 볼 것인가</h4><div class="ab-md">' + md(c.labNote) + "</div></div></div>" + navHtml("개념", "연결 · 검증");
      if (LABS) LABS.mount(document.getElementById("abLab"), c.lab, {
        done: !!r.mission, ctx: { cards: DATA.cards },
        onDone: function () { var q = load(); rec(q, id).mission = true; rec(q, id).at = today(); save(q); markStep(1); },
      });
    } else if (key === "bridge") {
      body.innerHTML = "<h4>" + (c.stage >= 7 ? "의학과 닿는 자리" : "통계 · 예방의학 연결") + "</h4>" + '<div class="ab-md">' + md(c.bridge) + "</div>" +
        '<h4>검증 체크 — 논문이나 내 모델을 볼 때 물을 것</h4><div id="abCardChk">' + renderCheckBlock(c.id, c.check) + "</div>" +
        (c.research ? "<h4>연구로 잇기</h4>" + renderResearchBlock(c.research) + memoHtml(c.id) : "") +
        (c.deep ? '<p class="ab-deep"><a href="genomics.html#' + esc(c.deep) + '">' + (/-p\d+$/.test(c.deep) ? "3분으로 끝내지 않기 — 이 주제의 열린 문제 스레드로 →" : "3분으로 끝내지 않기 — 유전체학 창에서 깊이 읽기 →") + "</a></p>" : "") + navHtml("실험", "퀴즈 풀기");
      if (!r.read) { r.read = true; r.at = today(); save(p); markStep(0); }
    } else {
      renderQuiz(body, c);
    }
    window.scrollTo(0, 0);
  }
  function navHtml(prev, next) {
    return '<div class="ab-nav">' + (prev ? '<button data-step="' + (cur.step - 1) + '">← ' + prev + "</button>" : "<span></span>") + (next ? '<button class="primary" data-step="' + (cur.step + 1) + '">' + next + " →</button>" : "") + "</div>";
  }
  function markStep(i) { var b = root.querySelector('.ab-steps [data-step="' + i + '"]'); if (b) b.classList.add("ok"); var s = root.querySelector(".ab-top .ab-st"); if (s && cur) s.innerHTML = starHtml(starsOf(load().cards[cur.card.id], cur.card.quiz.length)); }

  function renderQuiz(body, c) {
    if (!cur.quiz) cur.quiz = newQuiz(c, null);
    var Q = cur.quiz, nq = Q.idx.length;
    if (Q.at >= nq) { renderResult(body, c); return; }
    var q = c.quiz[Q.idx[Q.at]], ord = Q.orders[Q.at];
    var html = '<div class="ab-q-n">문항 ' + (Q.at + 1) + " / " + nq + (Q.sub ? " · 틀린 문항만" : "") + ' · <span class="muted">키보드 1–4 · Enter</span></div>' +
      '<div class="ab-q-stem">' + inline(q.stem) + '</div><div class="ab-opts">';
    ord.forEach(function (oi, k) {
      var cls = "";
      if (Q.picked != null) { if (oi === q.answer - 1) cls = " right"; else if (k === Q.picked) cls = " wrong"; }
      html += '<button class="ab-opt' + cls + '" data-pick="' + k + '"' + (Q.picked != null ? " disabled" : "") + ">" + (k + 1) + ". " + inline(q.options[oi]) + "</button>";
    });
    html += "</div>";
    if (Q.picked != null) {
      var right = ord[Q.picked] === q.answer - 1;
      html += '<div class="ab-exp"><b class="' + (right ? "r" : "w") + '">' + (right ? "맞았다." : "틀렸다.") + "</b> " + inline(q.explain) + '</div><div class="ab-nav"><span></span><button class="primary" data-qnext="1">' + (Q.at + 1 < nq ? "다음 문항 →" : "결과 보기 →") + "</button></div>";
    }
    body.innerHTML = html;
  }
  function renderResult(body, c) {
    var Q = cur.quiz, nq = c.quiz.length, p = load(), r = rec(p, c.id);
    if (!Q.saved) {                              // 틀린 문항만 다시 풀었으면: 남은 오답을 뺀 만큼을 점수로 친다
      var got = Q.sub ? nq - Q.miss.length : Q.score;
      if (r.quiz == null || got > r.quiz) r.quiz = got;
      r.wrong = Q.miss.slice(); r.n = nq; r.at = today(); save(p); Q.saved = true;
    }
    var sum = summary(DATA.cards, p.cards), ok = passed(r, nq), idx = DATA.cards.indexOf(c), nxt = DATA.cards[idx + 1];
    var nxtWrong = nextWrongCard(p.cards, c.id);
    var stageDone = (sum.stage[c.stage] || {}).done === (sum.stage[c.stage] || {}).total;
    var html = '<div class="ab-result"><div class="ab-stars">' + starHtml(starsOf(r, nq)) + "</div><h3>" + Q.score + " / " + Q.idx.length + (Q.sub ? "(틀린 문항만)" : "") + (ok ? " — 이 카드를 끝냈다" : " — 한 번 더") + "</h3><ul>" +
      "<li>" + (r.read ? "★" : "☆") + " 연결 · 검증까지 읽음</li><li>" + (r.mission ? "★" : "☆") + " 실험 미션 달성</li><li>" + (r.quiz >= nq ? "★" : "☆") + " 퀴즈 전부 정답(가장 잘한 점수 " + r.quiz + ")</li></ul>" +
      (stageDone && ok ? "<p><b>" + c.stage + "단계 「" + esc(stageOf(c.stage).title) + "」를 모두 끝냈다.</b></p>" : "") +
      (sum.done === sum.total ? "<p><b>" + sum.total + "장을 모두 끝냈다. 이제 실습과 내 연구로 돌아갈 차례다.</b></p>" : "") +
      '<div class="ab-nav"><button data-retry="1">퀴즈 다시</button>' +
      (r.wrong && r.wrong.length ? '<button data-retry="wrong">틀린 문항만 다시 (' + r.wrong.length + ")</button>" : "") +
      (nxtWrong ? '<button data-wrong="' + nxtWrong.id + '">다음 오답 카드 (' + esc(nxtWrong.title.split(" — ")[0]) + ") →</button>" : "") +
      (nxt ? '<button class="primary" data-go="' + nxt.id + '">다음 카드: ' + esc(nxt.title.split(" — ")[0]) + " →</button>" : '<button class="primary" data-go="">지도로</button>') + "</div></div>";
    body.innerHTML = html;
    markStep(3);
  }

  root.addEventListener("click", function (e) {
    var t = e.target.closest("[data-go],[data-step],[data-pick],[data-qnext],[data-retry],[data-wrong],[data-copy],[data-copy-md],[data-map-filter],[data-jump-stage],[data-chk],[data-chk-clear],[data-chk-stage],[data-chk-mode],[data-chk-copy],[data-chk-clear-all],[data-res-filter],[data-gx-prompt],[data-branch-add],[data-branch-del],[data-branch-prompt],[data-backup-toggle],[data-backup-copy],[data-backup-dl],[data-backup-apply],[data-sync-now]");
    if (!t) return;
    if (t.dataset.syncNow) {
      if (SYNC && SYNC.sync) {
        t.disabled = true;
        SYNC.sync(true).then(function () { t.disabled = false; renderMap(); });
      }
      return;
    }
    if (t.dataset.backupToggle) { backupOpen = !backupOpen; renderMap(); return; }
    if (t.dataset.backupCopy) {
      copyText(backupPayload(), function (ok) {
        var msg = document.getElementById("abBackupMsg");
        if (msg) msg.textContent = ok ? "백업 JSON 을 복사했다." : "복사하지 못했다.";
      });
      return;
    }
    if (t.dataset.backupDl) {
      var blob = new Blob([backupPayload()], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "medkos-ailab-basics-" + today() + ".json";
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
      return;
    }
    if (t.dataset.backupApply) {
      var ta = document.getElementById("abBackupInput"), msgEl = document.getElementById("abBackupMsg");
      var resMsg = applyBackup(ta ? ta.value : "", t.dataset.backupApply);
      if (msgEl) msgEl.textContent = resMsg;
      if (resMsg.indexOf("덮어") >= 0 || resMsg.indexOf("합쳤") >= 0) { renderMap(); var m2 = document.getElementById("abBackupMsg"); if (m2) m2.textContent = resMsg; }
      return;
    }
    if (t.dataset.mapFilter) { mapFilter = t.dataset.mapFilter; renderMap(); return; }
    if (t.dataset.jumpStage) {
      var target = document.getElementById("ab-stage-" + t.dataset.jumpStage);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (t.dataset.chk) {
      var chks = loadChecks();
      if (chks[t.dataset.chk]) delete chks[t.dataset.chk]; else chks[t.dataset.chk] = true;
      saveChecks(chks, { key: t.dataset.chk });
      if (cur && cur.step === 2) { var cardChk = document.getElementById("abCardChk"); if (cardChk) cardChk.innerHTML = renderCheckBlock(cur.card.id, cur.card.check); }
      else refreshChecksView();
      return;
    }
    if (t.dataset.chkClear) {
      var chks2 = loadChecks(), prefix = t.dataset.chkClear + ":";
      Object.keys(chks2).forEach(function (k) { if (k.indexOf(prefix) === 0) delete chks2[k]; });
      saveChecks(chks2, { prefix: prefix });
      if (cur && cur.step === 2) { var cChk = document.getElementById("abCardChk"); if (cChk) cChk.innerHTML = renderCheckBlock(cur.card.id, cur.card.check); }
      else refreshChecksView();
      return;
    }
    if (t.dataset.chkStage != null) { chkStage = +t.dataset.chkStage; renderChecks(); return; }
    if (t.dataset.chkMode) { chkMode = chkMode === t.dataset.chkMode ? "all" : t.dataset.chkMode; renderChecks(); return; }
    if (t.dataset.chkCopy) { copyText(checkedSummaryText(), function (ok) { t.textContent = ok ? "복사했다" : "복사 실패"; }); return; }
    if (t.dataset.chkClearAll) { saveChecks({}, { clearAll: true }); refreshChecksView(); return; }
    if (t.dataset.resFilter) { resFilter = t.dataset.resFilter; renderResearch(); return; }
    if (t.dataset.gxPrompt) {
      var cid = t.dataset.gxPrompt, rc = cardOf(cid), mm = memos()[cid] || "";
      if (!rc) return;
      copyText(genomicsPromptForCard(rc, mm), function (ok) {
        var elMsg = root.querySelector('[data-wb-msg="' + cid + '"]');
        if (elMsg) elMsg.textContent = ok ? "프롬프트 복사됨 — Claude 세션에 붙여 넣으세요." : "복사하지 못했다.";
      });
      return;
    }
    if (t.dataset.branchAdd) {
      var inp = document.getElementById("abBranchNew"), val = inp ? inp.value.trim() : "";
      if (!val) return;
      var br = branches().slice();
      if (br.indexOf(val) < 0) br.unshift(val);
      saveBranches(br, { added: val });
      renderResearch();
      return;
    }
    if (t.dataset.branchDel != null) {
      var br2 = branches().slice(), rem = br2[+t.dataset.branchDel];
      br2.splice(+t.dataset.branchDel, 1);
      saveBranches(br2, { removed: rem });
      renderResearch();
      return;
    }
    if (t.dataset.branchPrompt != null) {
      var br3 = branches()[+t.dataset.branchPrompt];
      if (!br3) return;
      copyText(genomicsPromptForBranch(br3), function (ok) { t.textContent = ok ? "복사됨" : "복사 실패"; });
      return;
    }
    if (t.dataset.wrong) { pendingWrong = t.dataset.wrong; cur = null; location.hash = t.dataset.wrong; return; }
    if (t.dataset.copy || t.dataset.copyMd) {
      var txt = researchText(!!t.dataset.copyMd);
      copyText(txt, function (ok) { t.textContent = ok ? "복사했다" : "복사하지 못했다"; });
      return;
    }
    if (t.dataset.go != null) { location.hash = t.dataset.go; if (!t.dataset.go) route(); return; }
    if (t.dataset.step != null && cur) { renderCard(cur.card.id, +t.dataset.step); return; }
    if (!cur) return;
    var body = document.getElementById("abBody"), c = cur.card, Q = cur.quiz;
    if (t.dataset.pick != null && Q && Q.picked == null) {
      Q.picked = +t.dataset.pick;
      if (Q.orders[Q.at][Q.picked] === c.quiz[Q.idx[Q.at]].answer - 1) Q.score++; else Q.miss.push(Q.idx[Q.at]);
      renderQuiz(body, c);
    } else if (t.dataset.qnext && Q) { Q.at++; Q.picked = null; renderQuiz(body, c); }
    else if (t.dataset.retry) { cur.quiz = t.dataset.retry === "wrong" ? newQuiz(c, (load().cards[c.id] || {}).wrong) : null; renderQuiz(body, c); }
  });
  root.addEventListener("input", function (e) {
    var t = e.target;
    if (!t.dataset) return;
    if (t.dataset.memo) { saveMemo(t.dataset.memo, t.value); return; }
    if (t.id === "abSearch") { mapQuery = t.value; renderMapStages(); return; }
    if (t.id === "chkSearch") { chkQuery = t.value; renderChecksList(); return; }
    if (t.id === "resSearch") { resQuery = t.value; renderResearchList(); return; }
  });
  root.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.id === "abBackupFile" && t.files && t.files[0]) {
      var reader = new FileReader();
      reader.onload = function () {
        var ta = document.getElementById("abBackupInput"), msgEl = document.getElementById("abBackupMsg");
        if (ta) ta.value = String(reader.result || "");
        if (msgEl) msgEl.textContent = "파일을 읽었다 — 합치기 또는 덮어쓰기를 누르세요.";
      };
      reader.readAsText(t.files[0], "utf-8");
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.target && e.target.id === "abBranchNew" && e.key === "Enter") {
      e.preventDefault();
      var bAdd = root.querySelector('[data-branch-add="1"]');
      if (bAdd) bAdd.click();
      return;
    }
    if (!cur || cur.step !== 3 || !cur.quiz) return;
    var ae = document.activeElement;
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
    var Q = cur.quiz;
    if (Q.at >= Q.idx.length) return;
    if (Q.picked == null && e.key >= "1" && e.key <= "4") {
      var btn = root.querySelector('[data-pick="' + (parseInt(e.key, 10) - 1) + '"]');
      if (btn) btn.click();
    } else if (Q.picked != null && e.key === "Enter") {
      var nxt = root.querySelector('[data-qnext="1"]');
      if (nxt) nxt.click();
    }
  });

  function route() {
    var h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (h === "checks") { cur = null; renderChecks(); window.scrollTo(0, 0); }
    else if (h === "research") { cur = null; renderResearch(); window.scrollTo(0, 0); }
    else if (h.indexOf("wrong=") === 0 && cardOf(h.slice(6))) {
      pendingWrong = h.slice(6); cur = null;
      try { history.replaceState(null, "", "#" + pendingWrong); } catch (e) {}
      renderCard(pendingWrong, 3);
    }
    else if (h && cardOf(h)) renderCard(h, cur && cur.card.id === h ? cur.step : 0);
    else { cur = null; renderMap(); }
  }
  document.addEventListener("medkos:tracks-sync", function (e) {
    var stEl = document.getElementById("abSyncStatus"), pEl = document.getElementById("abSyncPanelMsg");
    if (stEl) stEl.textContent = syncPillText();
    if (pEl) pEl.textContent = syncPillText();
    var ae = document.activeElement;
    if (e && e.detail && e.detail.changed && !(ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName))) route();
  });
  window.addEventListener("hashchange", route);
  route();
})();
