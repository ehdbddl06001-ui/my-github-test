/* genomics-app.js — 「유전체학」 창: 장 지도 → 장(깊이 읽기) · 열린 문제 스레드 · 용어 사전 · 시각자료 (2026-12-09)

   자료: window.GENOMICS (docs/genomics.js ← content/genomics/ 의 장 · 스레드 md, export_genomics_web.py)
   실험: window.AILAB_LABS (ailab-labs.js · ailab-labs-4.js 의 위젯을 그대로 쓴다)
   기록: localStorage "medkos_genomics" = { ch: { <장 id>: { read, ask: { <번호>: "y" | "n" } } }, labs: { <열쇠>: true },
         draft: { <id>: 내가 쓰던 글 }, copied: { <id>: 복사한 날 }, meta } — 이 기기에만 남는다(백업 JSON 으로 이동 가능).
   스레드는 앱 안에서 자라지 않는다. 내 차례 글을 「Claude 에게 보낼 글 복사」로 세션에 가져가면,
   Claude 가 저장소의 스레드 파일(content/genomics/problems/ 아래)에 내 글과 답을 덧붙인다(.claude/skills/genomics/SKILL.md).
   주소: genomics.html#genomics-chNN 은 그 장을, #genomics-pNN 은 그 스레드를, #glossary 는 통합 용어 사전, #figs 는 시각자료 갤러리를 연다. */
(function () {
  "use strict";
  var DATA = window.GENOMICS || { book: {}, parts: [], chapters: [], problems: [] };
  var LABS = window.AILAB_LABS;
  var FIGS = window.GENOMICS_FIGS || { reg: {}, html: function () { return ""; } };
  var V3D = window.GENOMICS_3D || null;
  var KEY = "medkos_genomics";
  var SYNC = typeof MEDKOS_TRACKS_SYNC === "object" ? MEDKOS_TRACKS_SYNC : null;
  function touchSync(domain, detail) { if (SYNC && domain !== false) SYNC.touch(domain || "genomics", detail || {}); }
  function syncPillText() {
    if (!SYNC) return "";
    var st = SYNC.status();
    if (st && st.text) return st.text;
    if (!st.hasKey) return "동기화 키 미설정";
    if (st.state === "syncing") return "클라우드 동기화 중…";
    if (st.error) return "동기화 주의: " + st.error;
    if (st.state === "ok") return "클라우드 동기화됨";
    return "클라우드 동기화 준비";
  }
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
  function syncMeta(p) {
    if (!DATA || !DATA.chapters || !DATA.chapters.length) return p;
    var sum = mapSummary(DATA.chapters, p.ch || {});
    var mine = (DATA.problems || []).filter(function (x) { return threadState(x, (p.draft || {})[x.id]).mine; });
    var nextCh = sum.next ? chapterOf(sum.next) : DATA.chapters[0];
    p.meta = {
      read: sum.read, full: sum.full, total: sum.total,
      nextId: nextCh ? nextCh.id : "", nextTitle: nextCh ? (nextCh.chapter + "장 · " + nextCh.title) : "",
      mineCount: mine.length, mineId: mine[0] ? mine[0].id : "", mineTitle: mine[0] ? mine[0].title : "",
      updated: today()
    };
    return p;
  }
  function save(p, syncDom, syncDet) {
    syncMeta(p);
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* 저장 못 해도 화면은 돈다 */ }
    if (syncDom !== false) touchSync(syncDom || "genomics", syncDet);
  }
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
  /* 문단 머리말 꼬리표 — 「무엇이 문제였나. …」 처럼 시작하는 문단 · 항목은 머리말을 꼬리표로 바꿔 글의 뼈대가 눈에 들어오게 한다 */
  var LEADS = [["무엇이 문제였나", "q"], ["왜 궁금한가", "q"], ["숫자를 넣어 본다", "num"], ["무엇이 나오면 답인가", "how"], ["내 추측", "guess"], ["검색어", "find"]];
  var LEAD_TAIL = "(\\([^)]{1,12}\\))?((?:\\s\\[\\d+\\])*)(?:\\*\\*)?[.:](?:\\*\\*)?\\s*";
  var LEAD_ASK = new RegExp("^(?:\\*\\*)?((?:어떻게|왜|어디서|언제|무엇을)\\s[가-힣 ]{1,10}[가나까])" + LEAD_TAIL);
  function lead(raw) {
    var m = null, kind = "how", k;
    for (k = 0; k < LEADS.length && !m; k++) {
      m = new RegExp("^(?:\\*\\*)?(" + LEADS[k][0] + ")" + LEAD_TAIL).exec(raw);
      if (m) kind = LEADS[k][1];
    }
    if (!m) m = LEAD_ASK.exec(raw);
    if (!m) return null;
    return { k: kind, html: '<span class="gx-tag gx-tag-' + kind + '">' + esc(m[1]) + (m[2] ? " " + esc(m[2]) : "") + "</span> " + (m[3] ? inline(m[3].trim()) + " " : "") + inline(raw.slice(m[0].length)) };
  }
  /* 지시줄 — ::fig 그림 · ::3d 돌려 보는 모형 · ::lab 화면의 실험 · ::video 영상(유튜브 id | 제목 | 만든 곳) */
  function directive(kind, arg) {
    var parts = arg.split("|").map(function (x) { return x.trim(); }), key = parts[0];
    if (kind === "fig") {
      var fh = FIGS.html(key);
      if (!PAPER && FIGS.reg[key]) {
        fh = fh.replace("</figcaption>", ' <button type="button" class="gx-fig-zoom" data-zoom-fig="' + esc(key) + '">크게 보기</button></figcaption>');
      }
      return fh;
    }
    if (PAPER) return '<p class="gx-pnote">' + (kind === "3d" ? "돌려 보는 모형" : kind === "lab" ? "만져 보는 실험(" + esc(LAB_NAME[key] || key) + ")" : "영상(" + esc(parts[1] || "") + ")") + "은 화면에서 본다.</p>";
    if (kind === "3d") return '<figure class="gx-fig gx-3d" data-3d="' + esc(key) + '"></figure>';
    if (kind === "lab") return '<details class="gx-lab gx-lab-in" data-lab-key="' + esc(key) + '"><summary>직접 만져 보기 — ' + esc(LAB_NAME[key] || key) + '</summary><div class="gx-lab-box"></div></details>';
    if (kind === "video") return '<div class="gx-video" data-video="' + esc(key) + '"><button type="button" class="gx-video-b" data-play="' + esc(key) + '"><span class="gx-video-i">▶</span><span><b>' + esc(parts[1] || "영상") + "</b><small>" + esc(parts[2] || "") + " · YouTube 에서 불러온다(누르면 재생)</small></span></button></div>";
    return "";
  }
  var PAPER = false;   // 필기장 종이에 올릴 때(paper) — 움직이는 것은 빼고 그림은 남긴다
  /* 「### 소절」 마다 한 덩이로 싼다 — 화면에서는 번호 달린 카드, 필기장에서는 필기가 붙는 덩이(data-bk)가 된다 */
  function mdSections(text, heads, prefix) {
    var parts = [], cur = { title: null, lines: [] }, fence = false;
    String(text || "").split("\n").forEach(function (l) {
      if (/^\s*```/.test(l)) fence = !fence;
      var m = !fence && /^###\s+(.*)$/.exec(l);
      if (m) { parts.push(cur); cur = { title: m[1], lines: [] }; } else cur.lines.push(l);
    });
    parts.push(cur);
    return parts.map(function (p) {
      var body = md(p.lines.join("\n"));
      if (p.title == null) return body ? '<div class="gx-pre" data-bk="' + prefix + ':0">' + body + "</div>" : "";
      var title = p.title.replace(/^\d+\.\s*/, "");
      heads.push(title);
      return '<section class="gx-sub" id="' + prefix + "-" + heads.length + '" data-bk="' + esc(prefix + ":" + title.slice(0, 24)) + '"><h4 class="gx-h" data-sub="1"><span class="gx-num">' + heads.length + "</span>" + inline(title) + '</h4><div class="gx-sub-body">' + body + "</div></section>";
    }).join("");
  }
  function tocHtml(heads, prefix) {
    if (!heads.length) return "";
    return '<div class="gx-toc-wrap"><nav class="gx-toc">' + heads.map(function (h, i) { return '<button type="button" class="gx-chip" data-jump="' + prefix + "-" + (i + 1) + '">' + (i + 1) + ". " + inline(h) + "</button>"; }).join("") +
      '<button type="button" class="gx-chip gx-skim-b" data-skim="1">요점 · 그림만 보기</button></nav>' +
      '<div class="gx-prog"><i data-prog-bar="1"></i></div></div>';
  }
  function md(text, heads) {
    var lines = String(text || "").split("\n"), out = "", i = 0, m;
    function isList(l) { return /^\s*([-*]|\d+\.)\s+/.test(l); }
    function isBlock(l) { return /^\s*\|/.test(l) || /^#{3,4}\s/.test(l) || /^\s*```/.test(l) || /^::[a-z0-9]+\s/.test(l) || /^>\s?/.test(l) || isList(l); }
    while (i < lines.length) {
      var ln = lines[i];
      if (!ln.trim()) { i++; continue; }
      if (/^\s*```/.test(ln)) {
        var lang = ln.replace(/^\s*```/, "").trim();
        var code = []; i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) { code.push(lines[i]); i++; }
        i++;
        var pre = '<pre class="gx-code"><code>' + esc(code.join("\n")) + "</code></pre>";
        out += PAPER ? pre : '<div class="gx-code-wrap"><div class="gx-code-head"><span>' + esc(lang || "코드") + '</span><button type="button" class="gx-code-copy" data-code-copy="1">복사</button></div>' + pre + "</div>";
        continue;
      }
      if ((m = /^::(fig|3d|lab|video)\s+(.+)$/.exec(ln))) { out += directive(m[1], m[2]); i++; continue; }
      if (/^>\s?/.test(ln)) {   // 따옴 줄 = 강조 상자(「> **요점**: …」)
        var quote = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { quote.push(inline(lines[i].replace(/^>\s?/, ""))); i++; }
        out += '<blockquote class="gx-call">' + quote.join("<br />") + "</blockquote>";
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
          var stop = /^\*\*멈추고 생각하기\*\*\s*[:—]?\s*/.test(m[1]);
          var bodyTxt = stop ? m[1].replace(/^\*\*멈추고 생각하기\*\*\s*[:—]?\s*/, "") : m[1];
          var ld = stop ? null : lead(bodyTxt);
          var item = stop ? '<span class="gx-stop-tag">멈추고 생각하기</span>' + inline(bodyTxt) : (ld ? ld.html : inline(bodyTxt));
          i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !isBlock(lines[i])) { item += "<br />" + inline(lines[i].trim()); i++; }
          out += (stop ? '<li class="gx-stop">' : "<li>") + item + "</li>";
          var j = i;   // 항목 사이의 빈 줄은 목록을 끊지 않는다(번호가 1 로 돌아가지 않게)
          while (j < lines.length && !lines[j].trim()) j++;
          if (j > i && j < lines.length && re.test(lines[j])) i = j;
        }
        out += ordered ? "</ol>" : "</ul>";
        continue;
      }
      var para = [], pl = lead(ln.trim());
      if (pl) { para.push(pl.html); i++; }
      while (i < lines.length && lines[i].trim() && !isBlock(lines[i])) { para.push(inline(lines[i].trim())); i++; }
      out += (pl ? '<p class="gx-p-' + pl.k + '">' : "<p>") + para.join("<br />") + "</p>";
    }
    return out;
  }

  /* ── 참고문헌 목록 + 인라인 인용 팝오버 ── */
  function parseRefsList(text) {
    var map = {};
    String(text || "").split("\n").forEach(function (ln) {
      var m = /^\s*(\d+)\.\s+(.*)$/.exec(ln);
      if (m) map[m[1]] = m[2].trim();
    });
    return map;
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

  /* ── 열쇠 낱말 파싱 · 카드 그리드 ── */
  function parseTerms(text) {
    var items = [];
    String(text || "").split("\n").forEach(function (ln) {
      var m = /^\s*[-*]\s+\*\*([^*]+)\*\*\s*[:—]\s*(.*)$/.exec(ln);
      if (!m) return;
      var head = m[1].trim(), def = m[2].trim(), en = "", term = head;
      var pm = /^(.+?)\(([^)]+)\)$/.exec(head);
      if (pm) { term = pm[1].trim(); en = pm[2].trim(); }
      items.push({ term: term, en: en, def: def });
    });
    return items;
  }
  function termsHtml(text) {
    if (PAPER) return md(text);
    var items = parseTerms(text);
    if (!items.length) return md(text);
    return '<div class="gx-term-bar"><input type="search" class="gx-search" data-term-filter="1" placeholder="이 장의 열쇠 낱말 거르기…" />' +
      '<span class="gx-pill" data-term-count="1">' + items.length + '개</span></div><div class="gx-term-grid">' +
      items.map(function (it) {
        var hay = (it.term + " " + it.en + " " + it.def).toLowerCase();
        return '<div class="gx-term-card" data-term-hay="' + esc(hay) + '">' +
          '<span class="gx-term-k">' + esc(it.term) + "</span>" +
          (it.en ? '<span class="gx-term-en">' + esc(it.en) + "</span>" : "") +
          '<span class="gx-term-d">' + inline(it.def) + "</span></div>";
      }).join("") + "</div>";
  }

  function pill(t, cls) { return '<span class="gx-pill' + (cls ? " " + cls : "") + '">' + t + "</span>"; }
  function labsHtml(keys) {
    if (!keys || !keys.length) return "";
    return '<section class="gx-sec"><h3>화면의 실험</h3>' + keys.map(function (k) {
      return '<details class="gx-lab" data-lab-key="' + esc(k) + '"><summary>' + esc(LAB_NAME[k] || k) + '</summary><div class="gx-lab-box"></div>' +
        (LAB_CARD[k] ? '<p class="muted gx-small"><a href="ailab-basics.html#' + LAB_CARD[k] + '">같은 실험의 3분 카드 →</a></p>' : "") + "</details>";
    }).join("") + "</section>";
  }
  function lastClaudeQuestions(x) {
    if (!x || !x.thread || !x.thread.length) return "";
    var cl = x.thread.filter(function (t) { return t.who === "Claude"; });
    var last = cl[cl.length - 1];
    if (!last) return "";
    var qs = last.md.split("\n").filter(function (ln) { return ln.indexOf("?") >= 0; });
    var body = qs.length ? qs.join("\n") : last.md.split("\n").slice(-4).join("\n");
    return '<details class="gx-lastq" open><summary>Claude 의 마지막 질문 (' + esc(last.date) + ')</summary><div class="ab-md">' + md(body) + "</div></details>";
  }
  function composeHtml(id, kind, title, hint, button, extra, item) {
    var p = load(), copied = p.copied[id], draftVal = p.draft[id] || "";
    var refBox = kind === "thread" ? lastClaudeQuestions(item) : "";
    var preview = promptFor(kind, item || null, draftVal, today());
    return '<section class="gx-sec gx-compose"><h3>' + title + '</h3><p class="muted">' + hint + "</p>" + refBox +
      '<div class="gx-starters">' + STARTERS.map(function (s) { return '<button type="button" class="gx-chip" data-starter="' + esc(s) + '">' + esc(s.trim()) + "</button>"; }).join("") + "</div>" +
      '<textarea rows="6" data-draft="' + esc(id) + '" placeholder="틀려도 된다. 추측이면 추측이라고 적으면 된다.">' + esc(draftVal) + "</textarea>" +
      '<div class="gx-row"><button type="button" class="primary" data-copy="' + esc(id) + '" data-kind="' + kind + '">' + button + "</button>" + (extra || "") +
      (draftVal ? '<button type="button" data-clear-draft="' + esc(id) + '">초안 비우기</button>' : '<button type="button" data-clear-draft="' + esc(id) + '" hidden>초안 비우기</button>') +
      '<span class="gx-copied muted" data-copied="' + esc(id) + '">' + (copied ? copied + " 에 복사함" : "") + "</span></div>" +
      '<details class="gx-preview"><summary>복사될 프롬프트 미리보기</summary><pre data-preview-for="' + esc(id) + '">' + esc(preview) + "</pre></details>" +
      '<p class="muted gx-small">복사한 글을 Claude 세션(MedKOS 저장소)에 붙여 넣으면 Claude 가 논문을 찾아 답하고 저장소의 글에 덧붙인다. 여기 적은 글은 이 기기에만 저장된다.</p></section>';
  }

  /* ── 백업 / 복원 (medkos_genomics) ── */
  var gxBackupOpen = false;
  function gxBackupPayload() { return JSON.stringify({ v: 1, exported: today(), genomics: load() }, null, 2); }
  function applyGxBackup(raw, mode) {
    var obj;
    try { obj = JSON.parse(raw); } catch (e) { return "JSON 형식을 읽지 못했다."; }
    if (!obj || typeof obj !== "object") return "올바른 백업 객체가 아니다.";
    var src = obj.genomics && typeof obj.genomics === "object" ? obj.genomics : obj;
    if (!src.ch && !src.draft && !src.labs) return "유전체학 기록 형식이 아니다.";
    if (mode === "replace") {
      var clean = { ch: src.ch || {}, labs: src.labs || {}, draft: src.draft || {}, copied: src.copied || {} };
      save(clean, "genomics", { all: true });
      return "이 기기 기록을 백업으로 덮어썼다.";
    }
    var cur = load();
    Object.keys(src.ch || {}).forEach(function (cid) {
      var a = cur.ch[cid] || {}, b = src.ch[cid] || {};
      var ask = Object.assign({}, b.ask || {}, a.ask || {});
      cur.ch[cid] = { read: a.read || b.read || undefined, ask: Object.keys(ask).length ? ask : undefined };
      if (!cur.ch[cid].read) delete cur.ch[cid].read;
      if (!cur.ch[cid].ask) delete cur.ch[cid].ask;
    });
    Object.keys(src.labs || {}).forEach(function (k) { if (src.labs[k]) cur.labs[k] = true; });
    Object.keys(src.draft || {}).forEach(function (k) { if (src.draft[k] && !cur.draft[k]) cur.draft[k] = src.draft[k]; });
    Object.keys(src.copied || {}).forEach(function (k) {
      if (src.copied[k] && (!cur.copied[k] || src.copied[k] > cur.copied[k])) cur.copied[k] = src.copied[k];
    });
    save(cur, "genomics", { all: true });
    return "기존 기록과 백업을 합쳤다.";
  }

  /* ── 장 지도 ── */
  var mapQuery = "", mapFilter = "all";
  function threadPreview(x) {
    var cl = (x.thread || []).filter(function (t) { return t.who === "Claude"; });
    var last = cl[cl.length - 1];
    if (last) {
      var qs = last.md.split("\n").map(function (s) { return s.replace(/^[-*]\s+/, "").trim(); }).filter(function (s) { return s.indexOf("?") >= 0; });
      if (qs.length) return qs[qs.length - 1];
    }
    return String(x.question || "").split("\n")[0] || "";
  }
  function renderMapBody() {
    var host = document.getElementById("gxMapBody");
    if (!host) return;
    var p = load(), q = mapQuery.trim().toLowerCase(), html = "";
    var threads = DATA.problems.filter(function (x) {
      if (mapFilter === "full" || mapFilter === "outline" || mapFilter === "read") return false;
      if (!q) return true;
      return (x.title + " " + x.area.join(" ") + " " + x.question + " " + x.id).toLowerCase().indexOf(q) >= 0;
    });
    if (threads.length || mapFilter === "all") {
      html += '<section class="gx-block"><div class="gx-block-h"><h3>열린 문제 — 서로 묻고 답하는 스레드</h3>' +
        "<p>알려진 것(확인한 논문) · 아직 모르는 것 · Claude 의 질문 · 내 질문이 한 파일에 쌓인다. 답이 없으면 없다고 적는다.</p></div>";
      if (threads.length) html += '<div class="gx-threads-grid">';
      threads.forEach(function (x) {
        var st = threadState(x, p.draft[x.id]);
        var prev = threadPreview(x);
        html += '<button type="button" class="gx-thread" data-go="' + x.id + '"><span class="gx-thread-t">' + esc(x.title) + "</span>" +
          (prev ? '<span class="gx-thread-q">' + esc(prev) + "</span>" : "") +
          '<span class="gx-thread-m">' + x.area.map(function (a) { return pill(esc(a)); }).join("") +
          pill("차례 " + st.turns) + pill("문헌 " + x.nrefs) + (st.mine ? pill(st.draft ? "내 차례 — 쓰던 글 있음" : "내 차례", "on") : pill("Claude 차례")) + "</span></button>";
      });
      if (threads.length) html += "</div>";
      if (!threads.length && q) html += '<p class="muted">검색어에 맞는 열린 문제가 없다.</p>';
      html += '<details class="gx-new"><summary>새 열린 문제 열기</summary>' +
        composeHtml("new", "new", "내가 붙잡고 싶은 물음", "아직 스레드가 없는 물음을 적는다. 한 줄이어도 된다.", "Claude 에게 보낼 글 복사") + "</details></section>";
    }

    var anyCh = 0;
    html += '<div class="gx-parts-grid">';
    DATA.parts.forEach(function (part) {
      var allList = DATA.chapters.filter(function (c) { return c.part === part.n; });
      var readN = allList.filter(function (c) { return (p.ch[c.id] || {}).read; }).length;
      var fullN = allList.filter(function (c) { return c.status === "full"; }).length;
      var pct = allList.length ? Math.round(readN / allList.length * 100) : 0;
      var list = allList.filter(function (c) {
        var r = p.ch[c.id] || {};
        if (mapFilter === "full" && c.status !== "full") return false;
        if (mapFilter === "outline" && c.status !== "outline") return false;
        if (mapFilter === "read" && !r.read) return false;
        if (mapFilter === "active" && !c.labs.length && !c.problems.length) return false;
        if (q) {
          var hay = (c.title + " " + c.en + " " + c.tags.join(" ") + " " + c.terms + " " + c.glance + " " + c.id).toLowerCase();
          if (hay.indexOf(q) < 0) return false;
        }
        return true;
      });
      if ((q || mapFilter !== "all") && !list.length) return;
      anyCh += list.length;
      html += '<section class="gx-block"><div class="gx-block-h"><h3><span class="gx-part">' + part.n + "부</span> " + esc(part.title) + ' <span class="gx-en">' + esc(part.en) + "</span></h3>" +
        "<p>" + esc(part.blurb) + ' <span class="muted">· 깊이 읽기 ' + fullN + " · 읽음 " + readN + "/" + allList.length + "</span></p>" +
        '<div class="gx-part-bar"><i style="width:' + pct + '%"></i></div></div>';
      list.forEach(function (c) {
        var r = p.ch[c.id] || {}, a = askCount(c, r);
        html += '<button type="button" class="gx-ch' + (r.read ? " done" : "") + '" data-go="' + c.id + '"><span class="gx-ch-n">' + c.chapter + '</span><span class="gx-ch-t"><b>' + esc(c.title) + '</b><span class="gx-en">' + esc(c.en) + "</span></span>" +
          '<span class="gx-ch-m">' + (c.status === "full" ? pill("깊이 읽기 " + c.minutes + "분", "on") : pill("뼈대")) +
          (c.labs.length ? pill("실험 " + c.labs.length) : "") + (c.problems.length ? pill("열린 문제 " + c.problems.length) : "") +
          (a.total && (a.yes || a.no) ? pill("스스로 묻기 " + a.yes + "/" + a.total) : "") + (r.read ? pill("읽음", "ok") : "") + "</span></button>";
      });
      if (!allList.length) html += '<p class="muted">아직 장이 없다.</p>';
      html += "</section>";
    });
    html += "</div>";
    if ((q || mapFilter !== "all") && !anyCh && !threads.length) {
      html += '<section class="gx-block"><p class="muted">조건에 맞는 장이나 스레드가 없습니다.</p></section>';
    }
    host.innerHTML = html;
  }
  function renderMap() {
    var p = load();
    if (DATA.chapters.length && (!p.meta || p.meta.total !== DATA.chapters.length)) save(p);
    var sum = mapSummary(DATA.chapters, p.ch), mine = DATA.problems.filter(function (x) { return threadState(x).mine; });
    var FILTERS = [["all", "전체"], ["full", "깊이 읽기"], ["outline", "뼈대"], ["active", "실험 · 스레드"], ["read", "읽음"]];
    var html = '<section class="gx-hero"><div class="gx-hero-t"><h2>유전체학 — 깊이 읽고, 아직 모르는 것을 붙잡는다</h2>' +
      "<p>교과서의 장 순서를 뼈대로 한 장씩 깊이 읽는다. 읽다가 답이 없는 자리에 닿으면 열린 문제 스레드로 넘어가, 나와 Claude 가 서로 질문을 던지며 이어 간다.</p>" +
      '<div class="gx-pills">' + pill("장 <b>" + sum.total + "</b>") + pill("깊이 읽기 <b>" + sum.full + "</b>") + pill("읽은 장 <b>" + sum.read + "</b>") + pill("열린 문제 <b>" + DATA.problems.length + "</b>") + "</div></div>" +
      '<div class="gx-hero-a">' + (sum.next ? '<button type="button" class="primary" data-go="' + sum.next + '">이어 읽기</button>' : "") +
      (mine.length ? '<button type="button" data-go="' + mine[0].id + '">내 차례인 스레드 ' + mine.length + "</button>" : "") +
      '<button type="button" data-go="glossary">🧭 용어 사전</button>' +
      '<button type="button" data-go="figs">🎨 그림 · 3D · 실험</button>' +
      '<button type="button" data-gx-backup="1">진도 백업</button>' +
      (SYNC ? '<button type="button" class="gx-sync-pill" id="gxSyncStatus" data-gx-sync-now="1">' + esc(syncPillText()) + "</button>" : "") +
      "</div></section>";

    if (gxBackupOpen) {
      html += '<section class="gx-backup-panel" id="gxBackupPanel"><h3>유전체학 진도 · 초안 백업 및 복원</h3>' +
        '<p class="muted">이 기기에 저장된 읽은 장 · 스스로 묻기 결과 · 실험 달성 · 스레드 초안을 JSON 으로 옮깁니다.</p>' +
        (SYNC ? '<div class="gx-sync-row"><span class="muted" id="gxSyncPanelMsg">' + esc(syncPillText()) + '</span> <button type="button" data-gx-sync-now="1">지금 클라우드 동기화</button></div>' : "") +
        '<div class="gx-backup-row"><button type="button" data-gx-bcopy="1">JSON 복사</button><button type="button" data-gx-bdl="1">파일 저장 (.json)</button>' +
        '<label class="gx-fchip"><input type="file" id="gxBackupFile" accept=".json,application/json" hidden />파일 불러오기</label></div>' +
        '<textarea class="gx-backup-ta" id="gxBackupInput" rows="4" placeholder="여기에 백업 JSON 을 붙여 넣은 뒤 아래 복원 방식을 고르세요."></textarea>' +
        '<div class="gx-backup-row"><button type="button" data-gx-bapply="merge">기존 기록과 합치기</button><button type="button" data-gx-bapply="replace">이 기기 기록 덮어쓰기</button>' +
        '<span class="gx-backup-msg" id="gxBackupMsg"></span></div></section>';
    }

    html += '<section class="gx-toolbar"><input type="search" id="gxSearch" class="gx-search" value="' + esc(mapQuery) + '" placeholder="장 · 스레드 · 열쇠 낱말 · 태그 검색…" />' +
      '<div class="gx-filters">' + FILTERS.map(function (f) {
        return '<button type="button" class="gx-fchip' + (mapFilter === f[0] ? " on" : "") + '" data-gx-filter="' + f[0] + '">' + f[1] + "</button>";
      }).join("") + '</div></section><div id="gxMapBody"></div>';

    html += '<p class="muted gx-small gx-foot">장 순서: ' + esc(DATA.book.author || "") + ", <i>" + esc(DATA.book.title || "") + "</i> (" + esc(DATA.book.publisher || "") + ", " + esc(DATA.book.year || "") + "). " + esc(DATA.book.note || "") + "</p>";
    root.innerHTML = html;
    renderMapBody();
  }

  function topHtml(crumb, inkId) {
    return '<div class="gx-top"><button type="button" data-go="">← 장 지도</button><span class="gx-crumb">' + crumb + "</span>" +
      (inkId ? '<button type="button" class="gx-ink-b" data-ink="' + esc(inkId) + '" hidden>✍ 이 글에 필기</button>' : "") + "</div>";   // 단추는 genomics-ink.js 가 켠다
  }
  function threadLinks(ids, title) {
    var list = (ids || []).map(problemOf).filter(Boolean);
    if (!list.length) return "";
    return '<div class="gx-links"><span class="muted">' + title + "</span>" + list.map(function (x) { return '<button type="button" class="gx-link" data-go="' + x.id + '">' + esc(x.title) + " →</button>"; }).join("") + "</div>";
  }

  var activeRefs = {}, askFilterOnly = false, askAllOpen = false, citeReturnY = null;
  function askBarHtml(c, r) {
    var cnt = askCount(c, r);
    return '<div class="gx-ask-bar" id="gxAskBar">' +
      '<span>확인 <b>' + (cnt.yes + cnt.no) + " / " + cnt.total + '</b> · 스스로 답함 <b class="t-ok">' + cnt.yes + '</b> · 막힘 <b>' + cnt.no + "</b></span>" +
      '<div class="gx-filters">' +
      '<button type="button" class="gx-fchip gx-ask-btn' + (askFilterOnly ? " on" : "") + '" data-ask-only="1">막힌 것만 (' + cnt.no + ")</button>" +
      '<button type="button" class="gx-fchip gx-ask-btn' + (askAllOpen ? " on" : "") + '" data-ask-all="1">' + (askAllOpen ? "답 모두 접기" : "답 모두 펼치기") + "</button>" +
      "</div></div>";
  }
  function renderChapter(c) {
    activeRefs = parseRefsList(c.refs);
    askFilterOnly = false; askAllOpen = false;
    var p = load(), r = p.ch[c.id] || {}, part = DATA.parts.filter(function (x) { return x.n === c.part; })[0] || {}, full = c.status === "full", heads = [];
    var deep = full ? mdSections(c.deep, heads, "gx-h") : "";
    var html = '<article class="gx-card">' + topHtml(esc(part.n + "부 " + (part.title || "")), c.id) +
      "<h2>" + c.chapter + "장 · " + esc(c.title) + '</h2><p class="gx-en">' + esc(c.en) + "</p>" +
      '<div class="gx-pills">' + (full ? pill("깊이 읽기 " + c.minutes + "분", "on") : pill("뼈대 — 깊이 읽기 전")) + pill("신뢰도 " + esc(c.confidence)) + (r.read ? pill("읽음 " + esc(r.read), "ok") : "") + "</div>" +
      '<section class="gx-sec"><h3>한눈에 — 이 장이 답하는 물음</h3><div class="ab-md">' + md(c.glance) + "</div></section>" +
      '<details class="gx-terms"' + (full ? "" : " open") + '><summary>열쇠 낱말</summary><div class="ab-md">' + termsHtml(c.terms) + "</div></details>";
    if (full) {
      html += '<section class="gx-sec"><h3>깊이 읽기</h3><div class="gx-study">' +
        '<aside class="gx-aside">' + tocHtml(heads, "gx-h") + "</aside>" +
        '<div class="gx-main ab-md gx-deep">' + deep + "</div></div></section>";
    }
    html += labsHtml(c.labs);
    if (full && c.ask.length) {
      html += '<section class="gx-sec"><h3>스스로 묻기</h3><p class="muted">답을 보기 전에 먼저 말해 본다. 외운 것이 아니라 따져서 답하는 물음이다.</p>' +
        askBarHtml(c, r) + c.ask.map(function (q, i) {
          var v = (r.ask || {})[i];
          return '<div class="gx-ask' + (v ? " " + (v === "y" ? "yes" : "no") : "") + '" data-ask="' + i + '"><p class="gx-ask-q"><b>' + (i + 1) + ".</b> " + inline(q.q) + "</p>" +
            '<button type="button" class="gx-show" data-show="' + i + '">답 보기</button><div class="gx-ask-a ab-md" hidden>' + md(q.a) +
            '<div class="gx-row"><button type="button" data-rate="y" data-i="' + i + '">스스로 답했다</button><button type="button" data-rate="n" data-i="' + i + '">막혔다</button></div></div></div>';
        }).join("") + "</section>";
    }
    if (full) html += '<section class="gx-sec"><h3>의학과 닿는 자리</h3><div class="ab-md">' + md(c.bridge) + "</div></section>";
    html += '<section class="gx-sec gx-open"><h3>열린 물음 — 아직 답이 얇은 자리</h3><div class="ab-md">' + md(c.open) + "</div>" + threadLinks(c.problems, "이 장에서 갈라지는 스레드") + "</section>";
    html += full
      ? composeHtml(c.id, "chapter", "읽다가 생긴 내 물음", "이 장을 읽다가 걸린 곳, 더 알고 싶은 것을 적는다.", "Claude 에게 보낼 글 복사", "", c)
      : composeHtml(c.id, "chapter", "이 장을 깊이 읽기로", "이 장은 아직 뼈대다. 특히 알고 싶은 것을 적어 두면 그쪽을 더 깊게 쓴다(비워 두어도 된다).", "Claude 에게 「이 장을 써 줘」 복사", "", c);
    if (full) html += '<section class="gx-sec" id="gxRefs"><h3>더 읽을 것</h3><div class="ab-md">' + refsHtml(c.refs) + "</div></section>";
    var idx = DATA.chapters.indexOf(c), prev = DATA.chapters[idx - 1], next = DATA.chapters[idx + 1];
    html += '<div class="gx-nav">' + (prev ? '<button type="button" data-go="' + prev.id + '">← ' + prev.chapter + "장</button>" : "<span></span>") +
      (full ? '<button type="button" class="primary" data-read="' + c.id + '">' + (r.read ? "읽음 표시 지우기" : "이 장을 읽었다") + "</button>" : "") +
      (next ? '<button type="button" data-go="' + next.id + '">' + next.chapter + "장 →</button>" : "<span></span>") + "</div>";
    html += '<p class="muted gx-small gx-foot">' + esc(c.source) + "</p></article>";
    root.innerHTML = html;
  }

  function renderThread(x) {
    activeRefs = parseRefsList(x.refs);
    var p = load(), st = threadState(x, p.draft[x.id]);
    var chs = x.chapters.map(chapterOf).filter(Boolean), kh = [], known = mdSections(x.known, kh, "gx-k");
    var html = '<article class="gx-card">' + topHtml("열린 문제 스레드", x.id) + "<h2>" + esc(x.title) + "</h2>" +
      '<div class="gx-pills">' + x.area.map(function (a) { return pill(esc(a)); }).join("") + pill("차례 " + st.turns) + pill("문헌 " + x.nrefs) + pill("고친 날 " + esc(x.updated)) +
      (st.mine ? pill("내 차례", "on") : pill("Claude 차례")) + "</div>" +
      (chs.length ? '<div class="gx-links"><span class="muted">닿는 장</span>' + chs.map(function (c) { return '<button type="button" class="gx-link" data-go="' + c.id + '">' + c.chapter + "장 " + esc(c.title) + "</button>"; }).join("") + "</div>" : "") +
      '<section class="gx-sec"><h3>물음</h3><div class="ab-md gx-question">' + md(x.question) + "</div></section>" +
      '<details class="gx-fold" open><summary>알려진 것 — 확인한 문헌으로</summary><div class="gx-study"><aside class="gx-aside">' + tocHtml(kh, "gx-k") + '</aside><div class="gx-main ab-md gx-deep">' + known + "</div></div></details>" +
      '<details class="gx-fold" open><summary>아직 모르는 것</summary><div class="ab-md gx-deep">' + md(x.unknown) + "</div></details>" +
      labsHtml(x.labs) +
      '<section class="gx-sec"><h3>스레드</h3>' + x.thread.map(function (t) {
        return '<div class="gx-turn ' + (t.who === "Claude" ? "claude" : "me") + '"><div class="gx-turn-h"><b>' + esc(t.who) + "</b><span>" + esc(t.date) + '</span></div><div class="ab-md">' + md(t.md) + "</div></div>";
      }).join("") + "</section>" +
      composeHtml(x.id, "thread", st.mine ? "내 차례" : "덧붙일 글", "Claude 의 질문에 답하거나, 내가 궁금한 것을 적는다.", "Claude 에게 보낼 글 복사",
        '<button type="button" data-copy="' + esc(x.id) + '" data-kind="thread" data-empty="1">글 없이 — Claude 가 한 걸음 더</button>', x) +
      '<details class="gx-fold"><summary>작은 실험 — 직접 돌려 볼 계산</summary><div class="ab-md gx-deep">' + md(x.experiment) + "</div></details>" +
      '<section class="gx-sec" id="gxRefs"><h3>문헌</h3><div class="ab-md">' + refsHtml(x.refs) + '</div><p class="muted gx-small">번호(PMID · DOI · arXiv)로 실제 대조한 것만 싣는다. 요약은 내가 다시 쓴 것이라 원문을 확인하고 인용한다.</p></section>' +
      '<p class="muted gx-small gx-foot">' + esc(x.source) + "</p></article>";
    root.innerHTML = html;
  }

  /* ── 추가 기능 2-A: 통합 용어 사전(#glossary) ── */
  var glQuery = "", glPart = 0, glBlind = false;
  function parseGlossary() {
    var list = [];
    DATA.chapters.forEach(function (c) {
      parseTerms(c.terms).forEach(function (it) {
        list.push({ term: it.term, en: it.en, def: it.def, ch: c.chapter, chId: c.id, chTitle: c.title, part: c.part });
      });
    });
    return list;
  }
  function renderGlossaryList() {
    var host = document.getElementById("gxGlList"), cntEl = document.getElementById("gxGlCount");
    if (!host) return;
    var q = glQuery.trim().toLowerCase(), all = parseGlossary();
    var rows = all.filter(function (it) {
      if (glPart && it.part !== glPart) return false;
      if (q && (it.term + " " + it.en + " " + it.def + " " + it.chTitle).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if (cntEl) cntEl.textContent = rows.length + " / " + all.length + "개";
    host.innerHTML = rows.length ? '<div class="gx-gl-grid">' + rows.map(function (it) {
      return '<div class="gx-gl-card' + (glBlind ? " hide-def" : "") + '"' + (glBlind ? ' data-gl-flip="1"' : "") + ">" +
        '<span class="gx-term-k">' + esc(it.term) + "</span>" +
        (it.en ? '<span class="gx-term-en">' + esc(it.en) + "</span>" : "") +
        '<span class="gx-term-d gx-gl-def">' + inline(it.def) + "</span>" +
        '<div class="gx-gl-ch"><span>' + it.ch + "장 · " + esc(it.chTitle) + '</span><button type="button" data-go="' + esc(it.chId) + '">장으로 →</button></div></div>';
    }).join("") + "</div>" : '<p class="muted">조건에 맞는 용어가 없습니다.</p>';
  }
  function renderGlossary() {
    var html = '<article class="gx-card">' + topHtml("통합 용어 사전") +
      "<h2>유전체학 용어 사전</h2>" +
      '<p class="muted">18개 장의 열쇠 낱말을 한곳에 모았다. 한/영 이름으로 찾고, 암기 모드를 켜면 카드를 눌러 뜻을 확인한다.</p>' +
      '<div class="gx-toolbar"><input type="search" id="glSearch" class="gx-search" value="' + esc(glQuery) + '" placeholder="한글 용어 · 영문 · 설명 · 장 검색…" />' +
      '<div class="gx-filters">' +
      '<button type="button" class="gx-fchip' + (glPart === 0 ? " on" : "") + '" data-gl-part="0">전체</button>' +
      DATA.parts.map(function (p) {
        return '<button type="button" class="gx-fchip' + (glPart === p.n ? " on" : "") + '" data-gl-part="' + p.n + '">' + p.n + "부</button>";
      }).join("") +
      '<button type="button" class="gx-fchip' + (glBlind ? " on" : "") + '" data-gl-blind="1">뜻 가리기 (암기)</button>' +
      '<span class="gx-pill" id="gxGlCount"></span></div></div><div id="gxGlList"></div></article>';
    root.innerHTML = html;
    renderGlossaryList();
  }

  /* ── 추가 기능 2-B: 시각자료 · 3D · 실험 갤러리(#figs, #figs/<prefix> 하위 호환) ── */
  var galTab = "all", galQuery = "", galPre = "";
  function buildVisualIndex() {
    var idx = {};
    function add(kind, key, item, label) {
      var id = kind + ":" + key;
      (idx[id] = idx[id] || []).push({ id: item.id, label: label });
    }
    DATA.chapters.forEach(function (c) {
      var body = (c.glance || "") + "\n" + (c.deep || "") + "\n" + (c.open || "");
      body.split("\n").forEach(function (ln) {
        var m = /^::(fig|3d|lab)\s+(.+)$/.exec(ln);
        if (m) add(m[1], m[2].split("|")[0].trim(), c, c.chapter + "장");
      });
      (c.labs || []).forEach(function (k) { add("lab", k, c, c.chapter + "장"); });
    });
    DATA.problems.forEach(function (x) {
      var body = (x.known || "") + "\n" + (x.unknown || "") + "\n" + (x.question || "");
      body.split("\n").forEach(function (ln) {
        var m = /^::(fig|3d|lab)\s+(.+)$/.exec(ln);
        if (m) add(m[1], m[2].split("|")[0].trim(), x, x.id.replace("genomics-", ""));
      });
      (x.labs || []).forEach(function (k) { add("lab", k, x, x.id.replace("genomics-", "")); });
    });
    return idx;
  }
  function srcLinksHtml(list) {
    if (!list || !list.length) return "";
    var seen = {}, uniq = [];
    list.forEach(function (it) { if (!seen[it.id]) { seen[it.id] = 1; uniq.push(it); } });
    return uniq.map(function (it) {
      return '<button type="button" class="gx-chip" data-go="' + esc(it.id) + '">' + esc(it.label) + " →</button>";
    }).join("");
  }
  function renderFigsBody() {
    var host = document.getElementById("gxGalList");
    if (!host) return;
    var idx = buildVisualIndex(), q = galQuery.trim().toLowerCase(), html = "";
    function hit(k, title) {
      if (galPre && k.indexOf(galPre) !== 0) return false;
      if (q && (k + " " + (title || "")).toLowerCase().indexOf(q) < 0) return false;
      return true;
    }
    if (galTab === "all" || galTab === "3d") {
      if (V3D) Object.keys(V3D.reg).forEach(function (k) {
        if (!hit(k, V3D.reg[k].title)) return;
        html += '<div class="gx-gal-item"><div class="gx-gal-src"><code>::3d ' + esc(k) + "</code>" + srcLinksHtml(idx["3d:" + k]) + "</div>" + directive("3d", k) + "</div>";
      });
    }
    if (galTab === "all" || galTab === "fig") {
      Object.keys(FIGS.reg).forEach(function (k) {
        if (!hit(k, FIGS.reg[k].title)) return;
        html += '<div class="gx-gal-item"><div class="gx-gal-src"><code>::fig ' + esc(k) + "</code>" + srcLinksHtml(idx["fig:" + k]) + "</div>" + directive("fig", k) + "</div>";
      });
    }
    if (galTab === "all" || galTab === "lab") {
      Object.keys(LAB_NAME).forEach(function (k) {
        if (!hit(k, LAB_NAME[k])) return;
        html += '<div class="gx-gal-item"><div class="gx-gal-src"><code>::lab ' + esc(k) + "</code>" + srcLinksHtml(idx["lab:" + k]) + "</div>" +
          '<details class="gx-lab" data-lab-key="' + esc(k) + '"><summary>' + esc(LAB_NAME[k]) + '</summary><div class="gx-lab-box"></div></details></div>';
      });
    }
    host.innerHTML = html || '<p class="muted">조건에 맞는 시각자료가 없습니다.</p>';
    if (V3D) [].forEach.call(host.querySelectorAll("[data-3d]"), function (el) { V3D.mount(el, el.getAttribute("data-3d")); });
  }
  function renderFigs(pre) {   // #figs — 그림 · 3D · 실험 갤러리. #figs/ch04 처럼 쓰면 그 열쇠로 시작하는 것만
    galPre = pre || "";
    var nFig = Object.keys(FIGS.reg).length, n3d = V3D ? Object.keys(V3D.reg).length : 0, nLab = Object.keys(LAB_NAME).length;
    var TABS = [["all", "전체 (" + (nFig + n3d + nLab) + ")"], ["3d", "3D 모형 (" + n3d + ")"], ["fig", "도해 (" + nFig + ")"], ["lab", "실험 (" + nLab + ")"]];
    var html = '<article class="gx-card">' + topHtml("그림 · 3D · 실험 갤러리") +
      "<h2>그림 · 3D 모형 · 실험</h2>" +
      (galPre ? '<p class="muted">열쇠 머리말 <code>' + esc(galPre) + '</code> 필터 적용 중 · <button type="button" class="gx-chip" data-go="figs">전체 보기</button></p>' : "") +
      '<div class="gx-toolbar"><input type="search" id="galSearch" class="gx-search" value="' + esc(galQuery) + '" placeholder="열쇠 · 제목 검색…" />' +
      '<div class="gx-gal-tabs">' + TABS.map(function (t) {
        return '<button type="button" class="gx-fchip' + (galTab === t[0] ? " on" : "") + '" data-gal-tab="' + t[0] + '">' + t[1] + "</button>";
      }).join("") + '</div></div><div id="gxGalList"></div></article>';
    root.innerHTML = html;
    renderFigsBody();
  }

  /* 필기장에 올릴 종이 — box 안에 <article class="gx-paper"> 를 그린다. 바로 아래 자식마다 data-bk(필기가 붙는 덩이의 이름표)가 있다.
     화면과 같은 글 · 그림이되 단추 · 실험 · 모형 · 영상은 없고, 「스스로 묻기」 는 답 대신 쓸 자리를 둔다. */
  function paper(box, id) {
    var c = chapterOf(id), x = problemOf(id), h = "", heads = [];
    if (!c && !x) return false;
    function blk(key, title, body) { return '<section class="gx-pblk" data-bk="' + key + '"><h3>' + title + "</h3>" + body + "</section>"; }
    function bar(key, title) { return '<h3 class="gx-pbar" data-bk="' + key + '">' + title + "</h3>"; }
    PAPER = true;
    try {
      if (c) {
        h += '<header class="gx-phead" data-bk="head"><h2>' + c.chapter + "장 · " + esc(c.title) + '</h2><p class="gx-en">' + esc(c.en) + "</p></header>" +
          blk("glance", "한눈에 — 이 장이 답하는 물음", md(c.glance)) + blk("terms", "열쇠 낱말", md(c.terms));
        if (c.status === "full") {
          h += bar("deep", "깊이 읽기") + mdSections(c.deep, heads, "deep") + bar("ask", "스스로 묻기 — 답을 써 본다") +
            c.ask.map(function (q, i) { return '<section class="gx-pask" data-bk="ask:' + i + '"><p><b>' + (i + 1) + ".</b> " + inline(q.q) + '</p><div class="gx-pspace"></div></section>'; }).join("") +
            blk("bridge", "의학과 닿는 자리", md(c.bridge));
        }
        h += blk("open", "열린 물음 — 아직 답이 얇은 자리", md(c.open));
      } else {
        h += '<header class="gx-phead" data-bk="head"><h2>' + esc(x.title) + '</h2><p class="gx-en">열린 문제 스레드 · ' + esc(x.updated) + "</p></header>" +
          blk("question", "물음", md(x.question)) + bar("known", "알려진 것") + mdSections(x.known, heads, "known") + blk("unknown", "아직 모르는 것", md(x.unknown)) + bar("thread", "스레드") +
          x.thread.map(function (t, i) { return '<section class="gx-pblk gx-pturn" data-bk="turn:' + i + '"><h3>' + esc(t.who) + " · " + esc(t.date) + "</h3>" + md(t.md) + "</section>"; }).join("") +
          '<section class="gx-pask" data-bk="mine"><p><b>내 차례</b> — 답 · 반론 · 새 물음을 써 본다</p><div class="gx-pspace gx-pspace-l"></div></section>';
      }
    } finally { PAPER = false; }
    box.innerHTML = '<article class="gx-paper ab-md gx-deep">' + h + "</article>";
    return true;
  }
  function titleOf(id) { var c = chapterOf(id), x = problemOf(id); return c ? c.chapter + "장 · " + c.title : x ? x.title : ""; }
  window.GENOMICS_APP = { paper: paper, title: titleOf, has: function (id) { return !!(chapterOf(id) || problemOf(id)); },
    ids: function () { return DATA.chapters.concat(DATA.problems).map(function (it) { return it.id; }); } };

  /* ── 인라인 인용 팝오버 · 도해 확대 모달 · 읽기 진도 바 ── */
  var popEl = null, backBtn = null, modalEl = null, spy = null, progHandler = null;
  function ensurePop() {
    if (!popEl) {
      popEl = document.createElement("div");
      popEl.className = "gx-cite-pop";
      popEl.hidden = true;
      document.body.appendChild(popEl);
      popEl.addEventListener("click", function (e) {
        var b = e.target.closest("[data-pop-act]");
        if (!b) return;
        if (b.dataset.popAct === "close") { popEl.hidden = true; return; }
        if (b.dataset.popAct === "jump") {
          citeReturnY = window.scrollY;
          var target = document.getElementById("gx-ref-" + b.dataset.n);
          popEl.hidden = true;
          if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "center" });
            target.classList.add("gx-flash");
            setTimeout(function () { target.classList.remove("gx-flash"); }, 1800);
            showBackBtn();
          }
        }
      });
    }
    return popEl;
  }
  function showBackBtn() {
    if (!backBtn) {
      backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "gx-cite-back primary";
      backBtn.textContent = "↩ 원래 자리로";
      backBtn.addEventListener("click", function () {
        if (citeReturnY != null) window.scrollTo({ top: citeReturnY, behavior: "smooth" });
        citeReturnY = null;
        backBtn.hidden = true;
      });
      document.body.appendChild(backBtn);
    }
    backBtn.hidden = false;
  }
  function hideOverlays() {
    if (popEl) popEl.hidden = true;
    if (backBtn) backBtn.hidden = true;
    if (modalEl) modalEl.hidden = true;
    citeReturnY = null;
  }
  function openZoomFig(key) {
    var f = FIGS.reg[key];
    if (!f) return;
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.className = "gx-modal";
      modalEl.hidden = true;
      modalEl.innerHTML = '<div class="gx-modal-box" role="dialog" aria-modal="true"><div class="gx-modal-head"><b id="gxModalTitle"></b><button type="button" data-modal-close="1">닫기</button></div><div class="gx-modal-body" id="gxModalBody"></div></div>';
      document.body.appendChild(modalEl);
      modalEl.addEventListener("click", function (e) {
        if (e.target === modalEl || e.target.closest("[data-modal-close]")) modalEl.hidden = true;
      });
    }
    var titleEl = modalEl.querySelector("#gxModalTitle"), bodyEl = modalEl.querySelector("#gxModalBody");
    titleEl.textContent = f.title || key;
    bodyEl.innerHTML = FIGS.html(key);
    modalEl.hidden = false;
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (modalEl && !modalEl.hidden) modalEl.hidden = true;
      else if (popEl && !popEl.hidden) popEl.hidden = true;
    }
  });

  function afterRender() {
    if (V3D) [].forEach.call(root.querySelectorAll("[data-3d]"), function (el) { V3D.mount(el, el.getAttribute("data-3d")); });
    if (spy) { spy.disconnect(); spy = null; }
    if (progHandler) { window.removeEventListener("scroll", progHandler); progHandler = null; }
    var subs = root.querySelectorAll(".gx-sub[id]");   // 지금 읽는 소절의 목차 칩에 표시
    if (subs.length && window.IntersectionObserver) {
      spy = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var chip = root.querySelector('.gx-chip[data-jump="' + e.target.id + '"]');
          if (!chip) return;
          [].forEach.call(chip.parentNode.querySelectorAll(".gx-chip.cur"), function (b) { b.classList.remove("cur"); });
          chip.classList.add("cur");
          if (chip.parentNode.scrollWidth > chip.parentNode.clientWidth) chip.parentNode.scrollLeft = chip.offsetLeft - 40;
        });
      }, { rootMargin: "-20% 0px -65% 0px" });
      [].forEach.call(subs, function (s) { spy.observe(s); });
    }
    var bar = root.querySelector("[data-prog-bar]"), deepEl = root.querySelector(".gx-deep");
    if (bar && deepEl) {
      var rafPending = false;
      var updateProg = function () {
        rafPending = false;
        var rect = deepEl.getBoundingClientRect(), h = Math.max(1, deepEl.offsetHeight - window.innerHeight * 0.6);
        var pct = Math.max(0, Math.min(100, Math.round((-rect.top + window.innerHeight * 0.2) / h * 100)));
        bar.style.width = pct + "%";
      };
      progHandler = function () { if (!rafPending) { rafPending = true; requestAnimationFrame(updateProg); } };
      window.addEventListener("scroll", progHandler, { passive: true });
      updateProg();
    }
    try { document.dispatchEvent(new CustomEvent("gx:render")); } catch (e) { /* 옛 브라우저 — 필기 단추만 안 켜진다 */ }
  }
  function route() {
    hideOverlays();
    var id = decodeURIComponent((location.hash || "").replace(/^#/, "")), c = chapterOf(id), x = problemOf(id);
    if (V3D) V3D.stop();
    if (c) renderChapter(c); else if (x) renderThread(x); else if (id === "glossary") renderGlossary(); else if (id.indexOf("figs") === 0) renderFigs(id.slice(5)); else renderMap();
    afterRender();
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
    var t = e.target.closest("[data-go],[data-jump],[data-show],[data-rate],[data-read],[data-copy],[data-starter],[data-cite],[data-play],[data-skim],[data-sub],[data-code-copy],[data-zoom-fig],[data-clear-draft],[data-ask-only],[data-ask-all],[data-gx-filter],[data-gx-backup],[data-gx-bcopy],[data-gx-bdl],[data-gx-bapply],[data-gl-part],[data-gl-blind],[data-gl-flip],[data-gal-tab]");
    if (!t || !root.contains(t)) return;
    var id = decodeURIComponent((location.hash || "").replace(/^#/, "")), p, el;
    if (t.dataset.go != null) { go(t.dataset.go); return; }
    if (t.dataset.play) {   // 영상은 눌렀을 때만 불러온다(그 전에는 유튜브에 아무것도 보내지 않는다)
      if (!/^[A-Za-z0-9_-]{11}$/.test(t.dataset.play)) return;
      t.parentNode.innerHTML = '<iframe class="gx-video-f" src="https://www.youtube-nocookie.com/embed/' + t.dataset.play + '?autoplay=1&rel=0" title="영상" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>';
      return;
    }
    if (t.dataset.codeCopy) {
      var wrap = t.closest(".gx-code-wrap"), code = wrap ? wrap.querySelector("code") : null;
      copyText(code ? code.textContent : "", function (ok) {
        t.textContent = ok ? "복사됨" : "복사 실패";
        t.classList.toggle("ok", !!ok);
        setTimeout(function () { t.textContent = "복사"; t.classList.remove("ok"); }, 1400);
      });
      return;
    }
    if (t.dataset.zoomFig) { openZoomFig(t.dataset.zoomFig); return; }
    if (t.dataset.gxFilter) { mapFilter = t.dataset.gxFilter; renderMap(); return; }
    if (t.dataset.gxBackup) { gxBackupOpen = !gxBackupOpen; renderMap(); return; }
    if (t.dataset.gxBcopy) {
      copyText(gxBackupPayload(), function (ok) {
        var msg = document.getElementById("gxBackupMsg");
        if (msg) msg.textContent = ok ? "백업 JSON 을 복사했다." : "복사하지 못했다.";
      });
      return;
    }
    if (t.dataset.gxBdl) {
      var blob = new Blob([gxBackupPayload()], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "medkos-genomics-" + today() + ".json";
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
      return;
    }
    if (t.dataset.gxBapply) {
      var ta = document.getElementById("gxBackupInput"), msgEl = document.getElementById("gxBackupMsg");
      var res = applyGxBackup(ta ? ta.value : "", t.dataset.gxBapply);
      if (msgEl) msgEl.textContent = res;
      if (res.indexOf("덮어") >= 0 || res.indexOf("합쳤") >= 0) { renderMap(); var m2 = document.getElementById("gxBackupMsg"); if (m2) m2.textContent = res; }
      return;
    }
    if (t.dataset.glPart != null) { glPart = +t.dataset.glPart; renderGlossary(); return; }
    if (t.dataset.glBlind) { glBlind = !glBlind; renderGlossary(); return; }
    if (t.dataset.glFlip) { t.classList.toggle("open"); return; }
    if (t.dataset.galTab) {
      galTab = t.dataset.galTab;
      if (V3D) V3D.stop();
      renderFigs(galPre);
      return;
    }
    if (t.dataset.jump) { el = document.getElementById(t.dataset.jump); if (el) { el.classList.add("open"); el.scrollIntoView({ behavior: "smooth", block: "start" }); } return; }
    if (t.dataset.skim) {   // 요점 · 그림만 — 소절 제목을 누르면 그 소절만 펼친다
      el = t.closest(".gx-study, .gx-sec, .gx-fold").querySelector(".gx-deep");
      var on = el.classList.toggle("gx-skim");
      [].forEach.call(el.querySelectorAll(".gx-sub.open"), function (s) { s.classList.remove("open"); });
      t.textContent = on ? "전부 펼쳐 읽기" : "요점 · 그림만 보기"; t.classList.toggle("on", on); return;
    }
    if (t.dataset.sub) { if (t.closest(".gx-skim")) t.parentNode.classList.toggle("open"); return; }
    if (t.dataset.cite) {
      var nums = (t.dataset.cite.match(/\d+/g) || [parseInt(t.dataset.cite, 10)]), n = String(nums[0]);
      var refTxt = activeRefs[n];
      if (refTxt) {
        var pop = ensurePop(), url = refLink(refTxt);
        pop.innerHTML = '<div class="gx-cite-pop-t"><b>[' + esc(n) + "]</b> " + inline(refTxt) + "</div>" +
          '<div class="gx-cite-pop-a">' + (url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">원문 ↗</a>' : "") +
          '<button type="button" data-pop-act="jump" data-n="' + esc(n) + '">문헌 목록으로</button>' +
          '<button type="button" data-pop-act="close">닫기</button></div>';
        pop.hidden = false;
      } else {
        el = document.getElementById("gx-ref-" + n);
        if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("gx-flash"); setTimeout(function () { el.classList.remove("gx-flash"); }, 1600); }
      }
      return;
    }
    if (t.dataset.show != null) { el = t.parentNode.querySelector(".gx-ask-a"); el.hidden = !el.hidden; t.textContent = el.hidden ? "답 보기" : "답 접기"; return; }
    if (t.dataset.rate) {
      p = load(); var r = p.ch[id] || (p.ch[id] = {}); if (!r.ask) r.ask = {};
      r.ask[t.dataset.i] = t.dataset.rate; save(p, "genomics", { askId: id, askIdx: t.dataset.i });
      el = t.closest(".gx-ask"); el.classList.toggle("yes", t.dataset.rate === "y"); el.classList.toggle("no", t.dataset.rate === "n");
      if (askFilterOnly) el.hidden = !el.classList.contains("no");
      var chObj = chapterOf(id), barHost = document.getElementById("gxAskBar");
      if (chObj && barHost) barHost.outerHTML = askBarHtml(chObj, r);
      return;
    }
    if (t.dataset.askOnly) {
      askFilterOnly = !askFilterOnly; t.classList.toggle("on", askFilterOnly);
      [].forEach.call(root.querySelectorAll(".gx-ask"), function (a) { a.hidden = askFilterOnly && !a.classList.contains("no"); });
      return;
    }
    if (t.dataset.askAll) {
      askAllOpen = !askAllOpen; t.classList.toggle("on", askAllOpen);
      t.textContent = askAllOpen ? "답 모두 접기" : "답 모두 펼치기";
      [].forEach.call(root.querySelectorAll(".gx-ask"), function (a) {
        var ans = a.querySelector(".gx-ask-a"), sb = a.querySelector(".gx-show");
        if (ans) ans.hidden = !askAllOpen;
        if (sb) sb.textContent = askAllOpen ? "답 접기" : "답 보기";
      });
      return;
    }
    if (t.dataset.read) {
      p = load(); var rc = p.ch[t.dataset.read] || (p.ch[t.dataset.read] = {});
      if (rc.read) delete rc.read; else rc.read = today();
      save(p, "genomics", { readId: t.dataset.read }); route(); return;
    }
    if (t.dataset.clearDraft) {
      var dkey = t.dataset.clearDraft, boxC = t.closest(".gx-compose"), taC = boxC ? boxC.querySelector("textarea") : null;
      if (taC) { taC.value = ""; taC.dispatchEvent(new Event("input", { bubbles: true })); }
      return;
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
    if (!t) return;
    if (t.id === "gxSearch") { mapQuery = t.value; renderMapBody(); return; }
    if (t.id === "glSearch") { glQuery = t.value; renderGlossaryList(); return; }
    if (t.id === "galSearch") { galQuery = t.value; if (V3D) V3D.stop(); renderFigsBody(); return; }
    if (t.dataset && t.dataset.termFilter) {
      var q = t.value.trim().toLowerCase(), sec = t.closest(".gx-terms"), shown = 0;
      if (!sec) return;
      [].forEach.call(sec.querySelectorAll(".gx-term-card"), function (card) {
        var hit = !q || card.dataset.termHay.indexOf(q) >= 0;
        card.hidden = !hit;
        if (hit) shown++;
      });
      var cnt = sec.querySelector("[data-term-count]");
      if (cnt) cnt.textContent = shown + "개";
      return;
    }
    if (!t.dataset || !t.dataset.draft) return;
    var dk = t.dataset.draft, p = load();
    if (t.value.trim()) p.draft[dk] = t.value; else delete p.draft[dk];
    save(p, "genomics", { draftKey: dk });
    var comp = t.closest(".gx-compose");
    if (comp) {
      var clr = comp.querySelector("[data-clear-draft]"); if (clr) clr.hidden = !t.value.trim();
      var prev = comp.querySelector("[data-preview-for]");
      if (prev) {
        var cBtn = comp.querySelector("[data-copy]"), kind = cBtn ? cBtn.dataset.kind : "new";
        var item = kind === "thread" ? problemOf(dk) : kind === "chapter" ? chapterOf(dk) : null;
        prev.textContent = promptFor(kind, item, t.value, today());
      }
    }
  });
  root.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.id === "gxBackupFile" && t.files && t.files[0]) {
      var reader = new FileReader();
      reader.onload = function () {
        var ta = document.getElementById("gxBackupInput"), msgEl = document.getElementById("gxBackupMsg");
        if (ta) ta.value = String(reader.result || "");
        if (msgEl) msgEl.textContent = "파일을 읽었다 — 합치기 또는 덮어쓰기를 누르세요.";
      };
      reader.readAsText(t.files[0], "utf-8");
    }
  });
  root.addEventListener("toggle", function (e) {   // 실험은 펼칠 때 한 번만 올린다
    var d = e.target;
    if (!d.dataset || !d.dataset.labKey || !d.open || d.dataset.mounted || !LABS) return;
    d.dataset.mounted = "1";
    var key = d.dataset.labKey, p = load();
    LABS.mount(d.querySelector(".gx-lab-box"), key, {
      done: !!p.labs[key], ctx: {},
      onDone: function () { var q = load(); q.labs[key] = true; save(q, "genomics", {}); }
    });
  }, true);
  function updateGxSyncUi() {
    var st = syncPillText();
    var p = document.getElementById("gxSyncStatus");
    if (p) p.textContent = st;
    var m = document.getElementById("gxSyncPanelMsg");
    if (m) m.textContent = st;
  }
  root.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-gx-sync-now]");
    if (!btn || !SYNC) return;
    if (!SYNC.status().hasKey) {
      var m = document.getElementById("gxSyncPanelMsg") || document.getElementById("gxSyncStatus");
      if (m) m.textContent = "홈(⚙ 설정)에서 동기화 키를 먼저 입력하세요";
      return;
    }
    btn.disabled = true;
    SYNC.sync(true).then(function () { btn.disabled = false; updateGxSyncUi(); });
  });
  document.addEventListener("medkos:tracks-sync", function (e) {
    updateGxSyncUi();
    var ae = document.activeElement;
    if (e && e.detail && e.detail.changed && !(ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName))) route();
  });
  window.addEventListener("hashchange", route);
  route();
})();
