/* genomics-app.js — 「유전체학」 창: 장 지도 → 장(깊이 읽기) · 열린 문제 스레드 (2026-12-09)

   자료: window.GENOMICS (docs/genomics.js ← content/genomics/ 의 장 · 스레드 md, export_genomics_web.py)
   실험: window.AILAB_LABS (ailab-labs.js · ailab-labs-4.js 의 위젯을 그대로 쓴다)
   기록: localStorage "medkos_genomics" = { ch: { <장 id>: { read, ask: { <번호>: "y" | "n" } } }, labs: { <열쇠>: true },
         draft: { <id>: 내가 쓰던 글 }, copied: { <id>: 복사한 날 } } — 이 기기에만 남는다.
   스레드는 앱 안에서 자라지 않는다. 내 차례 글을 「Claude 에게 보낼 글 복사」로 세션에 가져가면,
   Claude 가 저장소의 스레드 파일(content/genomics/problems/ 아래)에 내 글과 답을 덧붙인다(.claude/skills/genomics/SKILL.md).
   주소: genomics.html#genomics-chNN 은 그 장을, #genomics-pNN 은 그 스레드를 연다. */
(function () {
  "use strict";
  var DATA = window.GENOMICS || { book: {}, parts: [], chapters: [], problems: [] };
  var LABS = window.AILAB_LABS;
  var KEY = "medkos_genomics";
  var root = document.getElementById("gxRoot");
  var LAB_NAME = {
    dnatopo: "DNA 고리 — 연결수 = 꼬임 + 뒤틀림", debruijn: "k글자 조각 그래프와 갈림길", coverage: "읽기 깊이와 빈 곳",
    barcode: "바코드 사이의 거리", capsid: "캡시드의 T 수", luria: "요동 시험 — 잭팟 분포", pooling: "묶음 검사", rnafold: "RNA 접기"
  };
  var LAB_CARD = {   // 같은 실험을 쓰는 3분 카드(AI 기초 실험실 7단계)
    dnatopo: "ailab-basics-40", debruijn: "ailab-basics-41", coverage: "ailab-basics-42", barcode: "ailab-basics-43",
    capsid: "ailab-basics-44", luria: "ailab-basics-45", pooling: "ailab-basics-46", rnafold: "ailab-basics-47"
  };
  var STARTERS = ["내 생각은 ", "이 부분이 이해가 안 된다: ", "이런 실험을 해 보면 어떨까: ", "조금 벗어난 질문인데 "];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load() {
    var p;
    try { p = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { p = {}; }
    ["ch", "labs", "draft", "copied"].forEach(function (k) { if (!p[k] || typeof p[k] !== "object") p[k] = {}; });
    return p;
  }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* 저장 못 해도 화면은 돈다 */ } }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function chapterOf(id) { return DATA.chapters.filter(function (c) { return c.id === id; })[0]; }
  function problemOf(id) { return DATA.problems.filter(function (p) { return p.id === id; })[0]; }

  /* <genomics-rules> — DOM 없이 도는 규칙(test_genomics.py 가 떼어 돌린다) */
  function threadState(p, draft) {
    var t = p.thread || [], last = t[t.length - 1] || null;
    return { turns: t.length, last: last ? last.who + " · " + last.date : "", mine: !last || last.who === "Claude", draft: !!(draft && draft.trim()) };
  }
  function mapSummary(chapters, prog) {
    var out = { total: chapters.length, full: 0, read: 0, next: null };
    chapters.forEach(function (c) {
      var r = (prog || {})[c.id] || {};
      if (c.status === "full") { out.full++; if (!r.read && !out.next) out.next = c.id; }
      if (r.read) out.read++;
    });
    return out;
  }
  function askCount(c, r) {
    var a = (r && r.ask) || {}, y = 0, n = 0;
    (c.ask || []).forEach(function (_, i) { if (a[i] === "y") y++; else if (a[i] === "n") n++; });
    return { total: (c.ask || []).length, yes: y, no: n };
  }
  function refLink(line) {
    var m;
    if ((m = /PMID[:\s]*(\d+)/i.exec(line))) return "https://pubmed.ncbi.nlm.nih.gov/" + m[1] + "/";
    if ((m = /arXiv:\s*(\d{4}\.\d{4,5}|[a-z-]+(?:\.[A-Z]{2})?\/\d{7})/i.exec(line))) return "https://arxiv.org/abs/" + m[1];
    if ((m = /doi:\s*(10\.\d{4,}\/[^\s,;]+)/i.exec(line))) return "https://doi.org/" + m[1].replace(/[.)]+$/, "");
    return "";
  }
  var RULES = "규칙: .claude/skills/genomics/SKILL.md";
  function promptFor(kind, item, text, day) {
    text = String(text || "").trim();
    var head, body;
    if (kind === "thread") {
      var st = threadState(item, text);
      head = "[MedKOS 유전체학 · 열린 문제 스레드 이어 가기]\n스레드: " + item.id + " 「" + item.title + "」\n파일: content/genomics/problems/" + item.id + ".md\n" +
        "지금까지: 차례 " + st.turns + "개" + (st.last ? " · 마지막 차례 " + st.last : "") + "\n" + RULES + "\n\n";
      if (text) {
        body = "내 차례(" + day + "):\n" + text + "\n\n부탁:\n" +
          "1. 위 글을 「## 스레드」 끝에 `### 나 · " + day + "` 차례로, 고치지 말고 그대로 붙인다.\n" +
          "2. 그 아래 `### Claude · <오늘 날짜>` 차례를 쓴다. 내 글에 답하고, 되묻는 질문으로 끝낸다.\n";
      } else {
        body = "내 글은 없다. 부탁:\n" +
          "1. `### Claude · <오늘 날짜>` 차례를 하나 더 쓴다. 지난 차례의 질문 가운데 하나를 골라 논문이나 작은 계산 실험으로 한 걸음 더 나아가고, 되묻는 질문으로 끝낸다.\n" +
          "2. 새 계산 실험을 했다면 「## 작은 실험」에 코드와 실제로 돌린 결과를 덧붙인다.\n";
      }
      return head + body +
        "3. 근거는 도구로 실제 찾아 확인한 문헌만 쓴다. 못 찾았으면 「찾지 못했다」, 답이 없으면 「모른다」고 쓴다. 추측은 「내 추측:」.\n" +
        "4. 새로 확인한 문헌은 「## 문헌」에 번호를 이어 붙이고, 바뀐 만큼 「알려진 것」 · 「아직 모르는 것」과 frontmatter 의 updated 를 고친다.\n" +
        "5. `python pipelines/export_genomics_web.py` 로 다시 내보내고 claude/<작업> 가지 + PR 로 올린다.";
    }
    if (kind === "chapter") {
      head = "[MedKOS 유전체학 · " + item.chapter + "장 " + item.title + "(" + item.en + ")]\n파일: content/genomics/chapters/" + item.id + ".md\n" + RULES + "\n\n";
      if (item.status !== "full") {
        return head + "이 장은 아직 뼈대(status: outline)다. 깊이 읽기(status: full)로 써 줘.\n" +
          (text ? "특히 알고 싶은 것:\n" + text + "\n" : "") +
          "교과서(Brown, Genomes 5)의 장 순서 · 주제 범위만 따르고 본문은 새로 쓴다. 「더 읽을 것」은 도구로 확인한 문헌만.\n" +
          "다 쓰면 `python pipelines/export_genomics_web.py` 로 내보내고 claude/<작업> 가지 + PR 로 올린다.";
      }
      return head + "이 장을 읽다가 생긴 내 물음(" + day + "):\n" + (text || "(물음을 적지 않았다 — 이 장의 「열린 물음」 가운데 하나를 골라 더 깊이 설명해 줘)") + "\n\n부탁:\n" +
        "1. 먼저 이 세션에서 답한다. 근거는 도구로 확인한 문헌만, 모르면 모른다고.\n" +
        "2. 교과서 수준에서 답이 끝나는 물음이면 이 장의 「## 스스로 묻기」에 질문과 답을 한 쌍 더한다.\n" +
        "3. 답이 아직 없는 물음이면 맞는 열린 문제 스레드에 `### 나 · " + day + "` 차례로 붙이고 Claude 차례를 잇는다. 맞는 스레드가 없으면 새 스레드를 제안한다.";
    }
    return "[MedKOS 유전체학 · 새 열린 문제 열기]\n" + RULES + "\n\n내가 붙잡고 싶은 물음(" + day + "):\n" + text + "\n\n부탁:\n" +
      "1. 이미 있는 스레드와 겹치는지 먼저 본다(content/genomics/problems/). 겹치면 그 스레드에 내 차례로 붙인다.\n" +
      "2. 겹치지 않으면 다음 번호의 스레드 파일을 만든다 — 물음 · 알려진 것 · 아직 모르는 것 · 스레드(내 글을 `### 나 · " + day + "` 로, 이어서 Claude 차례) · 작은 실험 · 문헌.\n" +
      "3. 문헌은 도구로 실제 확인한 것만 싣는다. 닿는 장의 problems 에도 이 스레드를 건다.\n" +
      "4. `python pipelines/export_genomics_web.py` 로 내보내고 claude/<작업> 가지 + PR 로 올린다.";
  }
  /* </genomics-rules> */

  /* 본문 — 작은 마크다운: ### · #### 소제목, 목록(- · 1.), 표, ``` 코드 덩이, **굵게**, `코드`, [글](주소), [n] 인용 */
  function inline(s) {
    return String(s).split("`").map(function (seg, i) {
      if (i % 2) return "<code>" + esc(seg) + "</code>";
      return esc(seg)
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
        .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
        .replace(/\[(\d+(?:\s*[,–-]\s*\d+)*)\]/g, '<span class="gx-cite" data-cite="$1">[$1]</span>');
    }).join("");
  }
  function md(text, heads) {
    var lines = String(text || "").split("\n"), out = "", i = 0, m;
    function isList(l) { return /^\s*([-*]|\d+\.)\s+/.test(l); }
    function isBlock(l) { return /^\s*\|/.test(l) || /^#{3,4}\s/.test(l) || /^\s*```/.test(l) || isList(l); }
    while (i < lines.length) {
      var ln = lines[i];
      if (!ln.trim()) { i++; continue; }
      if (/^\s*```/.test(ln)) {
        var code = []; i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) { code.push(lines[i]); i++; }
        i++;
        out += '<pre class="gx-code"><code>' + esc(code.join("\n")) + "</code></pre>";
        continue;
      }
      if ((m = /^(#{3,4})\s+(.*)$/.exec(ln))) {
        if (m[1].length === 3 && heads) { heads.push(m[2]); out += '<h4 class="gx-h" id="gx-h-' + heads.length + '">' + inline(m[2]) + "</h4>"; }
        else out += (m[1].length === 3 ? '<h4 class="gx-h">' : "<h5>") + inline(m[2]) + (m[1].length === 3 ? "</h4>" : "</h5>");
        i++; continue;
      }
      if (/^\s*\|/.test(ln)) {
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(lines[i].trim().replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); })); i++; }
        var sep = function (r) { return r.every(function (c) { return /^:?-{2,}:?$/.test(c); }); };
        var hasHead = rows.length > 1 && sep(rows[1]);
        out += "<table>" + rows.filter(function (r) { return !sep(r); }).map(function (r, k) {
          var tag = hasHead && k === 0 ? "th" : "td";
          return "<tr>" + r.map(function (c) { return "<" + tag + ">" + inline(c) + "</" + tag + ">"; }).join("") + "</tr>";
        }).join("") + "</table>";
        continue;
      }
      if (isList(ln)) {
        var ordered = /^\s*\d+\.\s+/.test(ln), re = ordered ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*]\s+(.*)$/;
        out += ordered ? "<ol>" : "<ul>";
        while (i < lines.length && (m = re.exec(lines[i]))) {
          var item = inline(m[1]), stop = /^\*\*멈추고 생각하기\*\*/.test(m[1]); i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !isBlock(lines[i])) { item += "<br />" + inline(lines[i].trim()); i++; }
          out += (stop ? '<li class="gx-stop">' : "<li>") + item + "</li>";
          var j = i;   // 항목 사이의 빈 줄은 목록을 끊지 않는다(번호가 1 로 돌아가지 않게)
          while (j < lines.length && !lines[j].trim()) j++;
          if (j > i && j < lines.length && re.test(lines[j])) i = j;
        }
        out += ordered ? "</ol>" : "</ul>";
        continue;
      }
      var para = [];
      while (i < lines.length && lines[i].trim() && !isBlock(lines[i])) { para.push(inline(lines[i].trim())); i++; }
      out += "<p>" + para.join("<br />") + "</p>";
    }
    return out;
  }
  function refsHtml(text) {
    var out = "", rest = [];
    String(text || "").split("\n").forEach(function (ln) {
      var m = /^\s*(\d+)\.\s+(.*)$/.exec(ln);
      if (!m) { if (ln.trim()) rest.push(ln); return; }
      var url = refLink(m[2]);
      out += '<li id="gx-ref-' + m[1] + '" value="' + m[1] + '">' + inline(m[2]) + (url ? ' <a href="' + esc(url) + '" target="_blank" rel="noopener">원문 →</a>' : "") + "</li>";
    });
    return (out ? '<ol class="gx-refs">' + out + "</ol>" : "") + (rest.length ? md(rest.join("\n")) : "");
  }

  function pill(t, cls) { return '<span class="gx-pill' + (cls ? " " + cls : "") + '">' + t + "</span>"; }
  function labsHtml(keys) {
    if (!keys || !keys.length) return "";
    return '<section class="gx-sec"><h3>화면의 실험</h3>' + keys.map(function (k) {
      return '<details class="gx-lab" data-lab-key="' + esc(k) + '"><summary>' + esc(LAB_NAME[k] || k) + '</summary><div class="gx-lab-box"></div>' +
        (LAB_CARD[k] ? '<p class="muted gx-small"><a href="ailab-basics.html#' + LAB_CARD[k] + '">같은 실험의 3분 카드 →</a></p>' : "") + "</details>";
    }).join("") + "</section>";
  }
  function composeHtml(id, kind, title, hint, button, extra) {
    var p = load(), copied = p.copied[id];
    return '<section class="gx-sec gx-compose"><h3>' + title + '</h3><p class="muted">' + hint + "</p>" +
      '<div class="gx-starters">' + STARTERS.map(function (s) { return '<button type="button" class="gx-chip" data-starter="' + esc(s) + '">' + esc(s.trim()) + "</button>"; }).join("") + "</div>" +
      '<textarea rows="6" data-draft="' + esc(id) + '" placeholder="틀려도 된다. 추측이면 추측이라고 적으면 된다.">' + esc(p.draft[id] || "") + "</textarea>" +
      '<div class="gx-row"><button type="button" class="primary" data-copy="' + esc(id) + '" data-kind="' + kind + '">' + button + "</button>" + (extra || "") +
      '<span class="gx-copied muted" data-copied="' + esc(id) + '">' + (copied ? copied + " 에 복사함" : "") + "</span></div>" +
      '<p class="muted gx-small">복사한 글을 Claude 세션(MedKOS 저장소)에 붙여 넣으면 Claude 가 논문을 찾아 답하고 저장소의 글에 덧붙인다. 여기 적은 글은 이 기기에만 저장된다.</p></section>';
  }

  function renderMap() {
    var p = load(), sum = mapSummary(DATA.chapters, p.ch), mine = DATA.problems.filter(function (x) { return threadState(x).mine; });
    var html = '<section class="gx-hero"><div class="gx-hero-t"><h2>유전체학 — 깊이 읽고, 아직 모르는 것을 붙잡는다</h2>' +
      "<p>교과서의 장 순서를 뼈대로 한 장씩 깊이 읽는다. 읽다가 답이 없는 자리에 닿으면 열린 문제 스레드로 넘어가, 나와 Claude 가 서로 질문을 던지며 이어 간다.</p>" +
      '<div class="gx-pills">' + pill("장 <b>" + sum.total + "</b>") + pill("깊이 읽기 <b>" + sum.full + "</b>") + pill("읽은 장 <b>" + sum.read + "</b>") + pill("열린 문제 <b>" + DATA.problems.length + "</b>") + "</div></div>" +
      '<div class="gx-hero-a">' + (sum.next ? '<button type="button" class="primary" data-go="' + sum.next + '">이어 읽기</button>' : "") +
      (mine.length ? '<button type="button" data-go="' + mine[0].id + '">내 차례인 스레드 ' + mine.length + "</button>" : "") + "</div></section>";

    html += '<section class="gx-block"><div class="gx-block-h"><h3>열린 문제 — 서로 묻고 답하는 스레드</h3>' +
      "<p>알려진 것(확인한 논문) · 아직 모르는 것 · Claude 의 질문 · 내 질문이 한 파일에 쌓인다. 답이 없으면 없다고 적는다.</p></div>";
    DATA.problems.forEach(function (x) {
      var st = threadState(x, p.draft[x.id]);
      html += '<button type="button" class="gx-thread" data-go="' + x.id + '"><span class="gx-thread-t">' + esc(x.title) + "</span>" +
        '<span class="gx-thread-m">' + x.area.map(function (a) { return pill(esc(a)); }).join("") +
        pill("차례 " + st.turns) + pill("문헌 " + x.nrefs) + (st.mine ? pill(st.draft ? "내 차례 — 쓰던 글 있음" : "내 차례", "on") : pill("Claude 차례")) + "</span></button>";
    });
    html += '<details class="gx-new"><summary>새 열린 문제 열기</summary>' +
      composeHtml("new", "new", "내가 붙잡고 싶은 물음", "아직 스레드가 없는 물음을 적는다. 한 줄이어도 된다.", "Claude 에게 보낼 글 복사") + "</details></section>";

    DATA.parts.forEach(function (part) {
      var list = DATA.chapters.filter(function (c) { return c.part === part.n; });
      html += '<section class="gx-block"><div class="gx-block-h"><h3><span class="gx-part">' + part.n + "부</span> " + esc(part.title) + ' <span class="gx-en">' + esc(part.en) + "</span></h3><p>" + esc(part.blurb) + "</p></div>";
      list.forEach(function (c) {
        var r = p.ch[c.id] || {}, a = askCount(c, r);
        html += '<button type="button" class="gx-ch' + (r.read ? " done" : "") + '" data-go="' + c.id + '"><span class="gx-ch-n">' + c.chapter + '</span><span class="gx-ch-t"><b>' + esc(c.title) + '</b><span class="gx-en">' + esc(c.en) + "</span></span>" +
          '<span class="gx-ch-m">' + (c.status === "full" ? pill("깊이 읽기 " + c.minutes + "분", "on") : pill("뼈대")) +
          (c.labs.length ? pill("실험 " + c.labs.length) : "") + (c.problems.length ? pill("열린 문제 " + c.problems.length) : "") +
          (a.total && (a.yes || a.no) ? pill("스스로 묻기 " + a.yes + "/" + a.total) : "") + (r.read ? pill("읽음", "ok") : "") + "</span></button>";
      });
      if (!list.length) html += '<p class="muted">아직 장이 없다.</p>';
      html += "</section>";
    });
    html += '<p class="muted gx-small gx-foot">장 순서: ' + esc(DATA.book.author || "") + ", <i>" + esc(DATA.book.title || "") + "</i> (" + esc(DATA.book.publisher || "") + ", " + esc(DATA.book.year || "") + "). " + esc(DATA.book.note || "") + "</p>";
    root.innerHTML = html;
  }

  function topHtml(crumb) { return '<div class="gx-top"><button type="button" data-go="">← 장 지도</button><span class="gx-crumb">' + crumb + "</span></div>"; }
  function threadLinks(ids, title) {
    var list = (ids || []).map(problemOf).filter(Boolean);
    if (!list.length) return "";
    return '<div class="gx-links"><span class="muted">' + title + "</span>" + list.map(function (x) { return '<button type="button" class="gx-link" data-go="' + x.id + '">' + esc(x.title) + " →</button>"; }).join("") + "</div>";
  }

  function renderChapter(c) {
    var p = load(), r = p.ch[c.id] || {}, part = DATA.parts.filter(function (x) { return x.n === c.part; })[0] || {}, full = c.status === "full", heads = [];
    var deep = full ? md(c.deep, heads) : "";
    var html = '<article class="gx-card">' + topHtml(esc(part.n + "부 " + (part.title || ""))) +
      "<h2>" + c.chapter + "장 · " + esc(c.title) + '</h2><p class="gx-en">' + esc(c.en) + "</p>" +
      '<div class="gx-pills">' + (full ? pill("깊이 읽기 " + c.minutes + "분", "on") : pill("뼈대 — 깊이 읽기 전")) + pill("신뢰도 " + esc(c.confidence)) + (r.read ? pill("읽음 " + esc(r.read), "ok") : "") + "</div>" +
      '<section class="gx-sec"><h3>한눈에 — 이 장이 답하는 물음</h3><div class="ab-md">' + md(c.glance) + "</div></section>" +
      '<details class="gx-terms"' + (full ? "" : " open") + '><summary>열쇠 낱말</summary><div class="ab-md">' + md(c.terms) + "</div></details>";
    if (full) {
      html += '<section class="gx-sec"><h3>깊이 읽기</h3>' +
        (heads.length ? '<nav class="gx-toc">' + heads.map(function (h, i) { return '<button type="button" class="gx-chip" data-jump="gx-h-' + (i + 1) + '">' + (i + 1) + ". " + inline(h) + "</button>"; }).join("") + "</nav>" : "") +
        '<div class="ab-md gx-deep">' + deep + "</div></section>";
    }
    html += labsHtml(c.labs);
    if (full && c.ask.length) {
      html += '<section class="gx-sec"><h3>스스로 묻기</h3><p class="muted">답을 보기 전에 먼저 말해 본다. 외운 것이 아니라 따져서 답하는 물음이다.</p>' + c.ask.map(function (q, i) {
        var v = (r.ask || {})[i];
        return '<div class="gx-ask' + (v ? " " + (v === "y" ? "yes" : "no") : "") + '" data-ask="' + i + '"><p class="gx-ask-q"><b>' + (i + 1) + ".</b> " + inline(q.q) + "</p>" +
          '<button type="button" class="gx-show" data-show="' + i + '">답 보기</button><div class="gx-ask-a ab-md" hidden>' + md(q.a) +
          '<div class="gx-row"><button type="button" data-rate="y" data-i="' + i + '">스스로 답했다</button><button type="button" data-rate="n" data-i="' + i + '">막혔다</button></div></div></div>';
      }).join("") + "</section>";
    }
    if (full) html += '<section class="gx-sec"><h3>의학과 닿는 자리</h3><div class="ab-md">' + md(c.bridge) + "</div></section>";
    html += '<section class="gx-sec gx-open"><h3>열린 물음 — 아직 답이 얇은 자리</h3><div class="ab-md">' + md(c.open) + "</div>" + threadLinks(c.problems, "이 장에서 갈라지는 스레드") + "</section>";
    html += full
      ? composeHtml(c.id, "chapter", "읽다가 생긴 내 물음", "이 장을 읽다가 걸린 곳, 더 알고 싶은 것을 적는다.", "Claude 에게 보낼 글 복사")
      : composeHtml(c.id, "chapter", "이 장을 깊이 읽기로", "이 장은 아직 뼈대다. 특히 알고 싶은 것을 적어 두면 그쪽을 더 깊게 쓴다(비워 두어도 된다).", "Claude 에게 「이 장을 써 줘」 복사");
    if (full) html += '<section class="gx-sec"><h3>더 읽을 것</h3><div class="ab-md">' + refsHtml(c.refs) + "</div></section>";
    var idx = DATA.chapters.indexOf(c), prev = DATA.chapters[idx - 1], next = DATA.chapters[idx + 1];
    html += '<div class="gx-nav">' + (prev ? '<button type="button" data-go="' + prev.id + '">← ' + prev.chapter + "장</button>" : "<span></span>") +
      (full ? '<button type="button" class="primary" data-read="' + c.id + '">' + (r.read ? "읽음 표시 지우기" : "이 장을 읽었다") + "</button>" : "") +
      (next ? '<button type="button" data-go="' + next.id + '">' + next.chapter + "장 →</button>" : "<span></span>") + "</div>";
    html += '<p class="muted gx-small gx-foot">' + esc(c.source) + "</p></article>";
    root.innerHTML = html;
  }

  function renderThread(x) {
    var p = load(), st = threadState(x, p.draft[x.id]);
    var chs = x.chapters.map(chapterOf).filter(Boolean);
    var html = '<article class="gx-card">' + topHtml("열린 문제 스레드") + "<h2>" + esc(x.title) + "</h2>" +
      '<div class="gx-pills">' + x.area.map(function (a) { return pill(esc(a)); }).join("") + pill("차례 " + st.turns) + pill("문헌 " + x.nrefs) + pill("고친 날 " + esc(x.updated)) +
      (st.mine ? pill("내 차례", "on") : pill("Claude 차례")) + "</div>" +
      (chs.length ? '<div class="gx-links"><span class="muted">닿는 장</span>' + chs.map(function (c) { return '<button type="button" class="gx-link" data-go="' + c.id + '">' + c.chapter + "장 " + esc(c.title) + "</button>"; }).join("") + "</div>" : "") +
      '<section class="gx-sec"><h3>물음</h3><div class="ab-md gx-question">' + md(x.question) + "</div></section>" +
      '<details class="gx-fold" open><summary>알려진 것 — 확인한 문헌으로</summary><div class="ab-md gx-deep">' + md(x.known) + "</div></details>" +
      '<details class="gx-fold" open><summary>아직 모르는 것</summary><div class="ab-md gx-deep">' + md(x.unknown) + "</div></details>" +
      labsHtml(x.labs) +
      '<section class="gx-sec"><h3>스레드</h3>' + x.thread.map(function (t) {
        return '<div class="gx-turn ' + (t.who === "Claude" ? "claude" : "me") + '"><div class="gx-turn-h"><b>' + esc(t.who) + "</b><span>" + esc(t.date) + '</span></div><div class="ab-md">' + md(t.md) + "</div></div>";
      }).join("") + "</section>" +
      composeHtml(x.id, "thread", st.mine ? "내 차례" : "덧붙일 글", "Claude 의 질문에 답하거나, 내가 궁금한 것을 적는다.", "Claude 에게 보낼 글 복사",
        '<button type="button" data-copy="' + esc(x.id) + '" data-kind="thread" data-empty="1">글 없이 — Claude 가 한 걸음 더</button>') +
      '<details class="gx-fold"><summary>작은 실험 — 직접 돌려 볼 계산</summary><div class="ab-md gx-deep">' + md(x.experiment) + "</div></details>" +
      '<section class="gx-sec" id="gxRefs"><h3>문헌</h3><div class="ab-md">' + refsHtml(x.refs) + '</div><p class="muted gx-small">번호(PMID · DOI · arXiv)로 실제 대조한 것만 싣는다. 요약은 내가 다시 쓴 것이라 원문을 확인하고 인용한다.</p></section>' +
      '<p class="muted gx-small gx-foot">' + esc(x.source) + "</p></article>";
    root.innerHTML = html;
  }

  function route() {
    var id = decodeURIComponent((location.hash || "").replace(/^#/, "")), c = chapterOf(id), x = problemOf(id);
    if (c) renderChapter(c); else if (x) renderThread(x); else renderMap();
    window.scrollTo(0, 0);
  }
  function go(id) { if ((location.hash || "").replace(/^#/, "") === id) route(); else location.hash = id; }

  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.className = "gx-offscreen";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    else fallback();
  }

  root.addEventListener("click", function (e) {
    var t = e.target.closest("[data-go],[data-jump],[data-show],[data-rate],[data-read],[data-copy],[data-starter],[data-cite]");
    if (!t || !root.contains(t)) return;
    var id = decodeURIComponent((location.hash || "").replace(/^#/, "")), p, el;
    if (t.dataset.go != null) { go(t.dataset.go); return; }
    if (t.dataset.jump) { el = document.getElementById(t.dataset.jump); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (t.dataset.cite) { el = document.getElementById("gx-ref-" + parseInt(t.dataset.cite, 10)); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("gx-flash"); setTimeout(function () { el.classList.remove("gx-flash"); }, 1600); } return; }
    if (t.dataset.show != null) { el = t.parentNode.querySelector(".gx-ask-a"); el.hidden = !el.hidden; t.textContent = el.hidden ? "답 보기" : "답 접기"; return; }
    if (t.dataset.rate) {
      p = load(); var r = p.ch[id] || (p.ch[id] = {}); if (!r.ask) r.ask = {};
      r.ask[t.dataset.i] = t.dataset.rate; save(p);
      el = t.closest(".gx-ask"); el.classList.toggle("yes", t.dataset.rate === "y"); el.classList.toggle("no", t.dataset.rate === "n");
      return;
    }
    if (t.dataset.read) {
      p = load(); var rc = p.ch[t.dataset.read] || (p.ch[t.dataset.read] = {});
      if (rc.read) delete rc.read; else rc.read = today();
      save(p); route(); return;
    }
    if (t.dataset.starter) {
      el = t.closest(".gx-compose").querySelector("textarea");
      el.value = (el.value ? el.value.replace(/\s*$/, "\n") : "") + t.dataset.starter; el.focus();
      el.dispatchEvent(new Event("input", { bubbles: true })); return;
    }
    if (t.dataset.copy) {
      var key = t.dataset.copy, kind = t.dataset.kind, box = t.closest(".gx-compose"), text = t.dataset.empty ? "" : box.querySelector("textarea").value;
      var note = box.querySelector("[data-copied]");
      if (kind === "new" && !text.trim()) { note.textContent = "물음을 먼저 적는다."; return; }
      var item = kind === "thread" ? problemOf(key) : kind === "chapter" ? chapterOf(key) : null;
      copyText(promptFor(kind, item, text, today()), function (ok) {
        if (!ok) { note.textContent = "복사하지 못했다 — 글을 길게 눌러 직접 복사한다."; return; }
        p = load(); p.copied[key] = today(); save(p);
        note.textContent = "복사했다 — Claude 세션에 붙여 넣는다.";
      });
    }
  });
  root.addEventListener("input", function (e) {
    var t = e.target;
    if (!t.dataset || !t.dataset.draft) return;
    var p = load();
    if (t.value.trim()) p.draft[t.dataset.draft] = t.value; else delete p.draft[t.dataset.draft];
    save(p);
  });
  root.addEventListener("toggle", function (e) {   // 실험은 펼칠 때 한 번만 올린다
    var d = e.target;
    if (!d.dataset || !d.dataset.labKey || !d.open || d.dataset.mounted || !LABS) return;
    d.dataset.mounted = "1";
    var key = d.dataset.labKey, p = load();
    LABS.mount(d.querySelector(".gx-lab-box"), key, {
      done: !!p.labs[key], ctx: {},
      onDone: function () { var q = load(); q.labs[key] = true; save(q); }
    });
  }, true);
  window.addEventListener("hashchange", route);
  route();
})();
