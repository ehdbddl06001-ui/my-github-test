/* ailab-basics-app.js — 「AI 기초 실험실」: 단계 지도 → 카드(개념 · 실험 · 연결과 검증 · 퀴즈) (2026-12-09)

   자료: window.AILAB_BASICS (docs/ailab_basics.js ← content/ailab/basics/*.md, export_ailab_basics_web.py)
   실험: window.AILAB_LABS (ailab-labs.js · ailab-labs-2.js)
   진도: localStorage "medkos_ailab_basics" = { cards: { <id>: { read, mission, quiz(가장 잘한 점수), n(문항 수), at } }, last }
         — 이 기기에만 남는다(문항 채점 기록처럼 기기 사이에 합치지 않는다).
   별: 카드 하나에 셋 — 끝까지 읽음 · 실험 미션 달성 · 퀴즈 전부 정답. 카드 「끝냄」 = 퀴즈를 2/3 이상 맞힘.
   주소: ailab-basics.html#<카드 id> 는 그 카드를, #checks 는 검증 체크 모음을 연다. */
(function () {
  "use strict";
  var DATA = window.AILAB_BASICS || { stages: [], cards: [] };
  var LABS = window.AILAB_LABS;
  var KEY = "medkos_ailab_basics";
  var root = document.getElementById("abRoot");
  var STEPS = [["concept", "개념"], ["lab", "실험"], ["bridge", "연결 · 검증"], ["quiz", "퀴즈"]];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load() { try { var p = JSON.parse(localStorage.getItem(KEY) || "{}"); if (!p.cards) p.cards = {}; return p; } catch (e) { return { cards: {} }; } }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* 저장 못 해도 화면은 돈다 */ } }
  function rec(p, id) { return p.cards[id] || (p.cards[id] = {}); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  /* <basics-progress> — DOM 없이 도는 규칙(test_ailab_basics.py 가 떼어 돌린다) */
  function starsOf(r, nq) { r = r || {}; return (r.read ? 1 : 0) + (r.mission ? 1 : 0) + (nq && r.quiz >= nq ? 1 : 0); }
  function passed(r, nq) { r = r || {}; return r.quiz != null && r.quiz >= Math.ceil(nq * 2 / 3); }
  function summary(cards, prog) {
    var out = { total: cards.length, done: 0, stars: 0, next: null, stage: {} };
    cards.forEach(function (c) {
      var r = prog[c.id], nq = c.quiz.length, ok = passed(r, nq), st = out.stage[c.stage] || (out.stage[c.stage] = { total: 0, done: 0 });
      st.total++; out.stars += starsOf(r, nq);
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
          var item = inline(m[1]); i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\|/.test(lines[i])) { item += "<br />" + inline(lines[i].trim()); i++; }
          out += "<li>" + item + "</li>";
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

  function stageOf(n) { return DATA.stages.filter(function (s) { return s.n === n; })[0] || { title: "" }; }
  function cardOf(id) { return DATA.cards.filter(function (c) { return c.id === id; })[0]; }
  function starHtml(n) { var h = ""; for (var i = 0; i < 3; i++) h += '<i class="' + (i < n ? "on" : "") + '">★</i>'; return h; }

  /* ── 지도 ── */
  function renderMap() {
    var p = load(), sum = summary(DATA.cards, p.cards), frac = sum.total ? sum.done / sum.total : 0, C = 2 * Math.PI * 34;
    var nextCard = sum.next ? cardOf(sum.next) : null;
    var html = '<section class="ab-hero"><div class="ab-ring"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="34"/><circle class="fg" cx="42" cy="42" r="34" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - frac)).toFixed(1) + '"/></svg><b>' + sum.done + "/" + sum.total + "</b></div>" +
      '<div class="ab-hero-t"><h2>AI 기초 실험실</h2><p>카드 한 장 5분. 읽고, 손으로 움직여 보고, 의학통계 · 예방의학과 잇고, 세 문제로 확인한다.</p>' +
      '<div class="ab-hero-n"><span class="ab-pill">끝낸 카드 <b>' + sum.done + '</b></span><span class="ab-pill">모은 별 <b>' + sum.stars + "</b> / " + sum.total * 3 + "</span></div></div>" +
      '<div class="ab-hero-a">' + (nextCard ? '<button class="primary" data-go="' + nextCard.id + '">' + (sum.done ? "이어서 하기" : "시작하기") + "</button>" : '<button class="primary" data-go="' + (DATA.cards[0] ? DATA.cards[0].id : "") + '">다시 보기</button>') +
      '<button data-go="checks">검증 체크 모아 보기</button></div></section>';
    DATA.stages.forEach(function (st) {
      var cards = DATA.cards.filter(function (c) { return c.stage === st.n; }), ss = sum.stage[st.n] || { total: 0, done: 0 };
      if (!cards.length) return;
      html += '<section class="ab-stage' + (ss.total && ss.done === ss.total ? " done" : "") + '"><div class="ab-stage-h"><div class="ab-stage-n">' + st.n + "</div><div><h3>" + esc(st.title) + "</h3><p>" + esc(st.blurb) + '</p><span class="ab-bridge">' + esc(st.bridge) + '</span></div><div class="ab-stage-m">' + ss.done + " / " + ss.total + '</div></div><div class="ab-path">';
      cards.forEach(function (c) {
        var r = p.cards[c.id], nq = c.quiz.length;
        html += '<button class="ab-node' + (passed(r, nq) ? " done" : "") + (c.id === sum.next ? " next" : "") + '" data-go="' + c.id + '"><span class="ab-no">' + st.n + "-" + c.order + " · " + c.minutes + '분</span><span class="ab-ti">' + esc(c.title) + '</span><span class="ab-st">' + starHtml(starsOf(r, nq)) + "</span></button>";
      });
      html += "</div></section>";
    });
    if (!DATA.cards.length) html += '<section class="ab-card"><p class="muted">카드가 아직 없습니다. <code>python pipelines/export_ailab_basics_web.py</code> 로 번들을 만드세요.</p></section>';
    root.innerHTML = html;
  }

  /* ── 검증 체크 모음 ── */
  function renderChecks() {
    var html = '<section class="ab-card ab-all"><div class="ab-top"><button class="ab-back" data-go="">← 지도</button><span class="ab-crumb">논문이나 내 모델을 볼 때 꺼내 보는 목록</span></div><h2>검증 체크 모음</h2>';
    DATA.stages.forEach(function (st) {
      var cards = DATA.cards.filter(function (c) { return c.stage === st.n; });
      if (!cards.length) return;
      html += "<h3>" + st.n + ". " + esc(st.title) + "</h3>";
      cards.forEach(function (c) { html += '<h5><a href="#' + c.id + '">' + esc(c.title) + '</a></h5><div class="ab-md ab-check">' + md(c.check) + "</div>"; });
    });
    root.innerHTML = html + "</section>";
  }

  /* ── 카드 ── */
  var cur = null;       // { card, step, quiz: { order[], at, picks[], score } }
  function renderCard(id, step) {
    var c = cardOf(id);
    if (!c) { location.hash = ""; return; }
    if (!cur || cur.card.id !== id) cur = { card: c, step: 0, quiz: null };
    if (step != null) cur.step = step;
    var p = load(), r = rec(p, id), st = stageOf(c.stage), nq = c.quiz.length;
    p.last = id; save(p);
    var html = '<section class="ab-card"><div class="ab-top"><button class="ab-back" data-go="">← 지도</button><span class="ab-crumb">' + c.stage + "단계 " + esc(st.title) + " · " + c.stage + "-" + c.order + '</span><span class="ab-st ab-pill">' + starHtml(starsOf(r, nq)) + "</span></div>" +
      "<h2>" + esc(c.title) + '</h2><p class="ab-one">' + inline(c.one) + '</p><div class="ab-steps">';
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
      body.innerHTML = '<div id="abLab"></div><h4>무엇을 볼 것인가</h4><div class="ab-md">' + md(c.labNote) + "</div>" + navHtml("개념", "연결 · 검증");
      if (LABS) LABS.mount(document.getElementById("abLab"), c.lab, {
        done: !!r.mission, ctx: { cards: DATA.cards },
        onDone: function () { var q = load(); rec(q, id).mission = true; rec(q, id).at = today(); save(q); markStep(1); },
      });
    } else if (key === "bridge") {
      body.innerHTML = "<h4>통계 · 예방의학 연결</h4>" + '<div class="ab-md">' + md(c.bridge) + "</div><h4>검증 체크 — 논문이나 내 모델을 볼 때 물을 것</h4>" + '<div class="ab-md ab-check">' + md(c.check) + "</div>" + navHtml("실험", "퀴즈 풀기");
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
    if (!cur.quiz) cur.quiz = { at: 0, score: 0, picked: null, orders: c.quiz.map(function (q) { return shuffled(q.options.length, Math.random); }) };
    var Q = cur.quiz, nq = c.quiz.length;
    if (Q.at >= nq) { renderResult(body, c); return; }
    var q = c.quiz[Q.at], ord = Q.orders[Q.at];
    var html = '<div class="ab-q-n">문항 ' + (Q.at + 1) + " / " + nq + '</div><div class="ab-q-stem">' + inline(q.stem) + '</div><div class="ab-opts">';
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
    if (r.quiz == null || Q.score > r.quiz) r.quiz = Q.score;
    r.n = nq; r.at = today(); save(p);
    var sum = summary(DATA.cards, p.cards), ok = passed(r, nq), idx = DATA.cards.indexOf(c), nxt = DATA.cards[idx + 1];
    var stageDone = (sum.stage[c.stage] || {}).done === (sum.stage[c.stage] || {}).total;
    var html = '<div class="ab-result"><div class="ab-stars">' + starHtml(starsOf(r, nq)) + "</div><h3>" + Q.score + " / " + nq + (ok ? " — 이 카드를 끝냈다" : " — 한 번 더") + "</h3><ul>" +
      "<li>" + (r.read ? "★" : "☆") + " 연결 · 검증까지 읽음</li><li>" + (r.mission ? "★" : "☆") + " 실험 미션 달성</li><li>" + (r.quiz >= nq ? "★" : "☆") + " 퀴즈 전부 정답(가장 잘한 점수 " + r.quiz + ")</li></ul>" +
      (stageDone && ok ? "<p><b>" + c.stage + "단계 「" + esc(stageOf(c.stage).title) + "」를 모두 끝냈다.</b></p>" : "") +
      (sum.done === sum.total ? "<p><b>26장을 모두 끝냈다. 이제 2주차 실습으로 돌아갈 차례다.</b></p>" : "") +
      '<div class="ab-nav"><button data-retry="1">퀴즈 다시</button>' + (nxt ? '<button class="primary" data-go="' + nxt.id + '">다음 카드: ' + esc(nxt.title.split(" — ")[0]) + " →</button>" : '<button class="primary" data-go="">지도로</button>') + "</div></div>";
    body.innerHTML = html;
    markStep(3);
  }

  root.addEventListener("click", function (e) {
    var t = e.target.closest("[data-go],[data-step],[data-pick],[data-qnext],[data-retry]");
    if (!t) return;
    if (t.dataset.go != null) { location.hash = t.dataset.go; if (!t.dataset.go) route(); return; }
    if (t.dataset.step != null && cur) { renderCard(cur.card.id, +t.dataset.step); return; }
    if (!cur) return;
    var body = document.getElementById("abBody"), c = cur.card, Q = cur.quiz;
    if (t.dataset.pick != null && Q && Q.picked == null) {
      Q.picked = +t.dataset.pick;
      if (Q.orders[Q.at][Q.picked] === c.quiz[Q.at].answer - 1) Q.score++;
      renderQuiz(body, c);
    } else if (t.dataset.qnext && Q) { Q.at++; Q.picked = null; renderQuiz(body, c); }
    else if (t.dataset.retry) { cur.quiz = null; renderQuiz(body, c); }
  });

  function route() {
    var h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (h === "checks") { cur = null; renderChecks(); window.scrollTo(0, 0); }
    else if (h && cardOf(h)) renderCard(h, cur && cur.card.id === h ? cur.step : 0);
    else { cur = null; renderMap(); }
  }
  window.addEventListener("hashchange", route);
  route();
})();
