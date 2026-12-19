/* 학습서와 기초의학. 차례에는 머리 정보만 쓰고 선택한 단원의 본문만 받는다. */
const MEDKOS_BOOKS = (() => {
  "use strict";
  function catalog(rows, disciplines, basic, events, due = new Set()) {
    const reads = new Map();
    for (const e of events) {
      if (e?.kind === "view" && e.what === "read") reads.set(e.objective, (reads.get(e.objective) || 0) + 1);
    }
    const by = new Map();
    if (basic) disciplines.forEach(name => by.set(name, []));  // 빈 학문도 차례에 남긴다.
    for (const row of rows) {
      const name = basic ? row.disc : row.book;
      if (!name) continue;
      if (!by.has(name)) by.set(name, []);
      const c = row.c;
      by.get(name).push({...row, due:due.has(row.id), reads: reads.get(row.id) || 0,
        search: [c.title, c.condition, c.objective, c.objectiveKind, c.topic, row.book, row.disc].join(" ").normalize().toLowerCase()});
    }
    const ord = (r) => (Number.isInteger(r.c.order) ? r.c.order : 1e9);
    const groups = Array.from(by, ([name, items]) => {
      items.sort((a,b) => ord(a) - ord(b) || String(a.c.title).localeCompare(String(b.c.title), "ko"));
      return {name, items, done: items.filter(r => r.reads).length};
    });
    return basic ? groups : groups.sort((a,b) => a.name.localeCompare(b.name, "ko"));
  }
  function matches(groups, book, query, filter) {
    const terms = query.trim().normalize().toLowerCase().split(/\s+/).filter(Boolean);
    return groups.filter(g => terms.length || filter === "due" || g.name === book).map(g => {
      const items = g.items.filter(r => terms.every(term => r.search.includes(term)) &&
        (filter !== "due" || r.due) && (filter !== "new" || !r.reads) && (filter !== "ink" || r.n || r.cloud));
      return {name:g.name, items};
    }).filter(g => g.items.length);
  }
  const paths = {
    back: "M20 12H4m7-7-7 7 7 7", next: "M4 12h16m-7-7 7 7-7 7",
    search: "M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5",
    pen: "m4 16 12-12q2-2 4 0t0 4L8 20l-5 1 1-5ZM14 6l4 4M4 16l4 4",
    book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14",
    bookmark: "M6 3h12v18l-6-4-6 4Z",
    check: "m4 12 5 5L20 6", list: "M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13",
    down: "m6 9 6 6 6-6",
    생리학: "M2 12h5l3-9 4 18 3-9h5",
    병리학: "M4 20h16M6 16h8M8 3l4 2-4 8-4-2zM10 9a6 6 0 0 1 4 11M7 13l-1 2",
    약리학: "M4 20a5 5 0 0 1 0-7L13 4a5 5 0 0 1 7 7l-9 9a5 5 0 0 1-7 0ZM8 9l7 7",
    "생화학·유전": "M5 2c0 10 14 10 14 20M19 2c0 10-14 10-14 20M6 5h12M9 9h6M9 15h6M6 19h12",
    미생물학: "M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M9 10h1m4 3h1m-5 2h.1",
    면역학: "m12 2 8 3v6q0 7-8 11-8-4-8-11V5Zm-4 9 3 3 5-5",
    "해부·조직·발생": "M7 6a3 3 0 1 1 5 2l4 5a3 3 0 1 1 3 5 3 3 0 1 1-5-2l-5-5a3 3 0 1 1-2-5Z",
  };
  function icon(name) {
    return `<svg class="bk-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name] || paths.book}"/></svg>`;
  }

  function create({rows, disciplines, esc, write, showAll}) {
    const el = document.createElement("div");
    el.id = "inkShelf";
    el.className = "ink-list bk hidden";
    el.setAttribute("role", "dialog");
    el.tabIndex = -1;
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "학습서와 기초의학");
    el.innerHTML = `<div class="bk-bar"><div class="bk-wide">
      <button data-act="back" id="bkBack" aria-label="돌아가기">${icon("back")}</button>
      <div class="bk-modes"><button data-mode="shelf">학습서</button><button data-mode="basic">기초의학</button></div>
      <button class="bk-all" data-a="all" title="필기가 있는 문항 · 정리본 전부">${icon("pen")}필기 모음</button>
      <button class="bk-where" data-act="back" hidden><span>목록</span><b></b></button>
      <label class="bk-jump" hidden>${icon("list")}목차<select id="bkJump" aria-label="이 글의 목차"></select></label>
      <div class="bk-tools mk-nav"></div>
      <button class="bk-write" data-act="write" hidden>${icon("pen")}필기</button>
    </div><div class="bk-track" hidden><i></i></div></div>
    <div class="bk-wide" id="bkLibrary">
      <header class="bk-head">
        <div><h1 id="inkShelfTitle"></h1><p id="inkShelfCount"></p></div>
        <label class="bk-find">${icon("search")}<input id="inkShelfQ" aria-label="전체 단원 검색" type="search" placeholder="단원명, 과목, 질환 검색" autocomplete="off"></label>
      </header>
      <div class="bk-split">
        <aside class="bk-books" aria-label="과목 선택">
          <h2></h2><div id="bkSubjects"></div>
          <label class="bk-select"><span></span><select aria-label="과목 선택"></select>${icon("down")}</label>
        </aside>
        <section class="bk-units" aria-label="단원 목록">
          <button id="bkResume" hidden></button>
          <div class="bk-current"><h2></h2><span></span></div>
          <div class="bk-filters" role="group" aria-label="단원 필터">
            <button data-filter="all">전체</button><button data-filter="due" hidden>오늘 복습</button><button data-filter="new">정독 전</button><button data-filter="ink">필기 있음</button>
            <span id="bkTotal" role="status"></span>
          </div>
          <div id="inkShelfBody"></div>
        </section>
      </div>
    </div>
    <div id="bkReader" hidden>
      <aside class="bk-toc"><h2>이 글의 목차</h2><div></div></aside>
      <div class="bk-column">
        <div class="bk-article"></div>
        <footer class="bk-end" hidden><div class="bk-mark"><button data-act="mark"></button><span role="status"></span></div>
          <a class="bk-retest" hidden>이 단원 다시 풀기 →</a>
          <div class="bk-neighbors"></div></footer>
      </div>
    </div>`;
    document.body.appendChild(el);
    window.MEDKOS_LAZY?.keepShelf?.();
    const $ = sel => el.querySelector(sel);
    const input = $("#inkShelfQ"), select = $(".bk-select select"), body = $("#inkShelfBody");
    const article = $(".bk-article"), toc = $(".bk-toc div"), jump = $("#bkJump");
    const chosen = {};
    let groups = [], shown = [], mode, book, filter = "all", opener, listTop = 0, lastId;
    let current, sections = [], timer, frame, active = -1;
    const session = () => window.MEDKOS_SESSIONS?.get("reading");
    const find = id => groups.find(g => g.items.some(r => r.id === id));
    const size = n => String(n).padStart(2, "0");
    const isSearching = () => !!input.value.trim();

    function refresh() {
      if (el.classList.contains("hidden")) return;
      const basic = mode === "basic";
      groups = catalog(rows(), disciplines, basic, LEARN.load(), new Set(LEARN.dueKeys()));
      const all = groups.flatMap(g => g.items);
      const saved = session();
      const hasDue = all.some(r => r.due);
      $('[data-filter="due"]').hidden = !hasDue;
      if (!hasDue && filter === "due") filter = "all";
      const recent = saved?.type === "concept" && find(saved.id);
      book = groups.find(g => g.name === chosen[mode]) || recent || groups.find(g => g.items.length) || groups[0];
      if (book) chosen[mode] = book.name;
      const foundations = all.filter(r => r.basic).length;
      $("#inkShelfTitle").textContent = basic ? "기초의학" : "학습서";
      $("#inkShelfCount").textContent = basic
        ? `${groups.length}개 학문 · 기초 정리본 ${foundations}개 · 임상 연결 ${all.length - foundations}개`
        : `${groups.length}개 과목 · 정리본 ${all.length}개 · 정독 ${all.filter(r => r.reads).length}개`;
      el.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
      $(".bk-books h2").textContent = basic ? "학문별 차례" : "과목별 차례";
      const side = $("#bkSubjects"), top = side.scrollTop;
      side.innerHTML = groups.map((g,i) => `<button data-book="${i}">${icon(basic ? g.name : "book")}<span>${esc(g.name)}</span><small>${g.items.length}</small></button>`).join("");
      side.scrollTop = top;
      select.innerHTML = groups.map((g,i) => `<option value="${i}">${esc(g.name)} (${g.items.length})</option>`).join("");
      const resume = $("#bkResume");
      delete resume.dataset.resume;
      if (recent) {
        const r = recent.items.find(x => x.id === saved.id);
        resume.dataset.resume = r.id;
        resume.innerHTML = `${icon("bookmark")}<b>이어 읽기</b><span>${esc(r.c.title)}</span>${icon("next")}`;
      }
      renderList();
    }

    function renderList() {
      const search = isSearching() || filter === "due";
      const scope = filter === "due" ? "오늘 복습" : "";
      const selected = groups.indexOf(book);
      el.querySelectorAll("[data-book]").forEach((b,i) => b.setAttribute("aria-pressed",String(!search && i === selected)));
      select.value = search ? "" : String(selected);
      $(".bk-select span").textContent = search ? scope || "전체 검색" : book ? book.name + "　·　정독 " + book.done + " / " + book.items.length : "과목 선택";
      $(".bk-select").hidden = !book;
      el.querySelectorAll("[data-filter]").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.filter === filter)));
      $("#bkResume").hidden = search || !$("#bkResume").dataset.resume;
      $(".bk-current h2").textContent = search ? scope || "검색 결과" : book?.name || "단원 목록";
      $(".bk-current span").textContent = !search && book?.items.length ? `정독 ${book.done} / ${book.items.length}` : "";
      shown = matches(groups,book?.name,input.value,filter);
      const n = shown.reduce((s,g) => s + g.items.length, 0);
      $("#bkTotal").textContent = `${n}개 단원`;
      body.innerHTML = shown.map(g => (search ? `<h3>${esc(g.name)} · ${g.items.length}</h3>` : "") +
        g.items.map((r,i) => {
          const label = mode === "basic" && !r.basic ? r.book : r.basic ? "기초" : "";
          const meta = [label,r.c.objectiveKind,r.c.updated].filter(Boolean).join(" · ");
          const hasInk = r.n || r.cloud;
          return `<div class="bk-unit">
            <button class="bk-open" data-read="${esc(r.id)}" title="읽기">
              <span class="bk-num">${r.reads ? icon("check") : size(i + 1)}</span>
              <span class="bk-name">${esc(r.c.title)}</span>
              <span class="bk-meta">${r.due && !scope ? "<b>오늘 복습</b>" : ""}${r.reads ? `<b>정독 ${r.reads}회</b> ` : ""}${esc(meta)}${r.stale ? " <strong>필기 후 고쳐짐</strong>" : ""}</span>
            </button>
            <button class="bk-pen" data-open="${esc(r.id)}" aria-label="${esc(r.c.title)} 필기" data-ink="${!!hasInk}">
              ${icon("pen")}<span>${r.n ? `${Number(r.n)}획` : r.cloud ? "동기화" : "필기"}</span>
            </button>
          </div>`;
        }).join("")
      ).join("");
      if (!n) {
        const canReset = search || filter !== "all";
        const msg = !groups.length ? "정리본을 불러오지 못했습니다." : !search && !book?.items.length
          ? "아직 이 학문에 등록된 단원이 없습니다." : search ? "검색 조건에 맞는 단원이 없습니다." :
            filter === "ink" ? "이 과목에 필기한 단원이 없습니다." : "이 과목의 모든 단원을 정독했습니다.";
        body.innerHTML = `<div class="bk-empty">${msg}${canReset ? '<button data-act="clear">전체 보기</button>' : ""}</div>`;
      }
    }

    function choose(i) {
      if (!groups[i]) return;
      book = groups[i]; chosen[mode] = book.name;
      input.value = ""; filter = "all"; el.scrollTop = 0;
      renderList();
    }

    // 선택한 단원을 기준으로 과목 안에서만 앞뒤로 넘긴다. 결과 목록에서 들어온 때에는 그 순서를 따른다.
    function groupFor(id) {
      return shown.find(g => g.items.some(r => r.id === id)) || find(id);
    }
    function pen(id) {
      const g = groupFor(id);
      if (g) write(id, g.items.map(r => r.id));
    }
    function switchPage(reading) {
      $("#bkLibrary").hidden = $(".bk-modes").hidden = $(".bk-all").hidden = reading;
      $("#bkReader").hidden = $(".bk-where").hidden = $(".bk-track").hidden = !reading;
      $(".bk-write").hidden = $(".bk-jump").hidden = $(".bk-end").hidden = true;
      $("#bkBack").setAttribute("aria-label",reading ? "단원 목록으로" : "돌아가기");
      el.classList.toggle("bk-reading",reading);
      el.scrollTop = 0;
    }
    function sectionTop(node) {
      return node.getBoundingClientRect().top - $(".bk-bar").getBoundingClientRect().bottom + el.scrollTop - 16;
    }
    function goTo(i) {
      const section = sections[i];
      if (!section) return;
      if (section.node.tagName === "DETAILS") section.node.open = true;
      el.scrollTop = i ? sectionTop(section.node) : 0;
      section.node.focus({preventScroll:true});
      updateProgress();
    }
    function updateProgress() {
      if (!current || !sections.length) return;
      const max = el.scrollHeight - el.clientHeight;
      $(".bk-track i").style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0,el.scrollTop/max)) : 1})`;
      const line = $(".bk-bar").getBoundingClientRect().bottom + 30;
      let i = 0;
      while (i+1 < sections.length && sections[i+1].node.getBoundingClientRect().top <= line) i++;
      if (active === i) return;
      toc.children[active]?.removeAttribute("aria-current");
      active = i;
      const selected = toc.children[i];
      selected.setAttribute("aria-current","location");
      jump.value = String(i);
      if (selected.offsetTop < toc.scrollTop || selected.offsetTop + selected.offsetHeight > toc.scrollTop + toc.clientHeight)
        toc.scrollTop = selected.offsetTop - toc.clientHeight / 3;
    }
    function save() {
      clearTimeout(timer);
      if (!current || !sections.length) return;
      updateProgress();
      const scroll = Math.max(0, Math.round(el.scrollTop));
      const index = Math.max(0, active);
      const node = sections[index].node;
      const fraction = (scroll - sectionTop(node)) / Math.max(1,node.offsetHeight);
      window.MEDKOS_SESSIONS?.put("reading", {type:"concept",id:current.id,scroll,
        shelf:mode, version:current.c.version, section:index, fraction});
    }
    function resetArticle() {
      save();
      current = null; sections = []; active = -1;
      toc.replaceChildren(); jump.replaceChildren(); article.replaceChildren();
      $(".bk-track i").style.transform = "scaleX(0)";
    }
    function outline() {
      const art = article.querySelector("article");
      // 번들에서 검증한 글·출처·30초 퀴즈를 그대로 쓰고, 일반 본문만 기본으로 펼친다.
      art.querySelectorAll(":scope > details.cn-part").forEach(d => { d.open = true; });
      const title = art.querySelector(".cn-title");
      title.setAttribute("role","heading"); title.setAttribute("aria-level","1");
      for (const node of art.children) {
        const heading = node.querySelector(":scope > summary, :scope > .cn-sec, :scope > h3");
        const label = node.matches(".cn-h") ? "학습 목표" : node.matches(".cn-checks") ? "30초 복습" :
          node.dataset.bk || heading?.textContent.trim();
        if (!label) continue;
        const i = sections.length;
        node.tabIndex = -1;
        sections.push({node});
        const b = document.createElement("button");
        b.dataset.part = i; b.textContent = label;
        toc.append(b);
        jump.add(new Option(label, String(i)));
      }
      // 기초 뿌리와 연결 단원도 읽기 화면으로 이동한다. 새 탭과 브라우저 뒤로 가기를 지원한다.
      art.querySelectorAll('a[data-goto],a[data-root],.cn-transfer a[href^="?concept="]').forEach(a => {
        const id = a.dataset.goto || a.dataset.root || new URL(a.href).searchParams.get("concept");
        const target = LEARN.concept(id);
        if (target) a.href = "?view=" + (target.layer === "basic" && target.discipline ? "basic" : "shelf") +
          "&read=" + encodeURIComponent(id);
        else a.removeAttribute("href");
      });
      article.querySelectorAll(".cn-body table").forEach(table => {
        table.tabIndex = 0;
        table.setAttribute("aria-label",table.closest("details")?.querySelector("summary")?.textContent || "표");
      });
      $(".bk-jump").hidden = false;
      title.tabIndex = -1;
      title.focus({preventScroll:true});
    }

    async function readUnit(id, resume = false) {
      const group = groupFor(id);
      if (!group) return;
      if (!current) listTop = el.scrollTop;
      const saved = resume && session();
      resetArticle();
      const item = group.items.find(r => r.id === id);
      current = item;
      lastId = id;
      switchPage(true);
      const index = group.items.indexOf(item);
      $(".bk-where b").textContent = `${group.name} · ${index+1} / ${group.items.length}`;
      article.innerHTML = '<p role="status">본문을 불러오는 중…</p>';
      try {
        await Promise.all([LEARN.ready,window.MEDKOS_LAZY?.ensureConcept(id)]);
      } catch (_) {
        if (current === item) article.innerHTML = '<p role="status">본문을 불러오지 못했습니다. 연결 상태를 확인해 주세요.</p><button data-act="retry">다시 시도</button>';
        return;
      }
      if (current !== item) return;  // 기다리는 동안 목록으로 돌아갔거나 다른 단원을 골랐다.
      window.MEDKOS_SESSIONS?.watchReading(null);
      LEARN.renderConcept(article,id,null,null,null,{reader:true,cases:LEARN.wrongCases(id)});
      outline();
      const retry = $(".bk-retest");
      const pick = LEARN.dueKeys().includes(id) && LEARN.pickRetest(id);
      const question = pick?.type === "variant" ? pick.v.id : pick?.id;
      retry.hidden = !question;
      if (question) retry.href = "?view=review&q=" + encodeURIComponent(question);
      else retry.removeAttribute("href");
      const mark = $(".bk-mark button");
      mark.textContent = "정독 확인"; mark.disabled = false;
      $(".bk-mark span").textContent = item.reads ? `지금까지 정독 ${item.reads}회` : "끝까지 읽었다면 정독 기록을 남길 수 있어요.";
      $(".bk-neighbors").innerHTML = [-1,1].map(dir => {
        const next = group.items[index+dir];
        if (!next) return "";
        return `<button data-neighbor="${esc(next.id)}"><b>${dir < 0 ? "← 이전 단원" : "다음 단원 →"}</b>${esc(next.c.title)}</button>`;
      }).join("");
      $(".bk-end").hidden = $(".bk-write").hidden = false;
      if (saved?.id === id && saved.shelf && saved.version === item.c.version) {
        await document.fonts?.ready;
        if (current !== item) return;
        const part = sections[saved.section]?.node;
        el.scrollTop = !saved.scroll ? 0 : part && Number.isFinite(saved.fraction)
          ? sectionTop(part) + part.offsetHeight * saved.fraction : saved.scroll;
      }
      updateProgress();
      save();
    }
    el.addEventListener("scroll", () => {
      if (!current || !sections.length) return;
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; updateProgress(); });
      clearTimeout(timer); timer = setTimeout(save,450);
    },{passive:true});
    window.addEventListener("pagehide",save);
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(updateProgress).observe(article);

    function route(id, replace) {
      const url = new URL("index.html",location.href);
      url.searchParams.set("view",mode);
      if (id) url.searchParams.set("read",id);
      // 외부 링크에서 시작하면 이전 기록에 목록이 없다. 단원을 넘겨도 이 구분을 유지한다.
      const fromList = !replace || !!history.state?.fromList;
      history[replace ? "replaceState" : "pushState"]({library:mode, read:id, fromList}, "", url);
    }
    function list() {
      resetArticle(); switchPage(false);
      refresh();
      el.scrollTop = listTop;
      const target = Array.from(body.querySelectorAll("[data-read]")).find(b => b.dataset.read === lastId);
      (target || $("#bkBack")).focus({preventScroll:true});
    }
    function hide() {
      if (el.classList.contains("hidden")) return;
      resetArticle();
      el.classList.add("hidden");
      window.MEDKOS_DESIGN?.moveTools(null);
      if (lastId) window.refreshResume?.();  // 홈을 새로 고치지 않아도 방금 읽은 단원을 이어 간다.
      opener?.focus({preventScroll:true});
    }
    function back() {
      if (history.state?.library && (current ? history.state.fromList : history.state.fromHome)) {
        history.back();
      } else if (current) {
        route("",true); list();
      } else {
        history.replaceState(null,"",new URL("index.html",location.href));
        hide();
      }
    }
    function show(which, initial = false) {
      if (el.classList.contains("hidden")) opener = document.activeElement;
      mode = which === "basic" ? "basic" : "shelf";
      input.value = ""; filter = "all"; listTop = 0;
      el.classList.remove("hidden");
      window.MEDKOS_DESIGN?.moveTools($(".bk-tools"));
      resetArticle(); switchPage(false); refresh();
      if (!initial) history.pushState({library:mode,fromHome:true},"","?view="+mode);
      const here = new URLSearchParams(location.search);
      const id = here.get("read");
      if (id && find(id)) {
        choose(groups.indexOf(find(id)));
        readUnit(id,here.has("resume"));
      } else el.focus({preventScroll:true});
    }
    window.addEventListener("popstate", () => {
      const url = new URLSearchParams(location.search);
      const which = url.get("view"), id = url.get("read");
      if (!["shelf","basic","ink"].includes(which)) hide();
      else if (el.classList.contains("hidden")) show(which,true);
      else if (id) readUnit(id,true);
      else list();
    });

    input.addEventListener("input",renderList);
    select.onchange = () => choose(Number(select.value));
    jump.onchange = () => goTo(Number(jump.value));
    el.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      const d = b.dataset;
      if (d.act === "back") return back();
      if (d.a === "all") return showAll();
      if (d.mode && d.mode !== mode) {
        mode = d.mode; filter = "all"; input.value = "";
        el.scrollTop = 0; refresh();
        history.replaceState({...history.state,library:mode},"","?view="+mode);
      }
      if (d.book != null) choose(Number(d.book));
      if (d.filter) { filter = d.filter; renderList(); }
      if (d.act === "clear") { input.value = ""; filter = "all"; renderList(); input.focus(); }
      if (d.open) pen(d.open);
      if (d.act === "write" && current) pen(current.id);
      if (d.read || d.resume || d.neighbor) {
        const id = d.read || d.resume || d.neighbor;
        route(id,!!current);
        readUnit(id,!!d.resume);
      }
      if (d.act === "retry") readUnit(lastId,true);
      if (d.part != null) goTo(Number(d.part));
      if (d.act === "mark" && current) {
        const n = LEARN.markRead(current.id);
        b.disabled = true; b.textContent = "정독 완료";
        $(".bk-mark span").textContent = `정독 ${n}회를 기록했습니다.`;
      }
    });
    el.addEventListener("keydown", e => {
      if (document.body.matches(".ink-open,.noscroll") || document.querySelector("#inkList:not(.hidden),.ink-login:not(.hidden)")) return;
      if (e.key === "Escape" && !e.defaultPrevented) {
        if ($(".bk-tools [aria-expanded=true]")) return;
        if (e.target === input && input.value) { input.value = ""; renderList(); }
        else back();
        e.preventDefault();
      }
      if (["Enter"," "].includes(e.key) && e.target.matches(".qz-opt, .dia-case")) {
        e.preventDefault(); e.target.click();
      }
      if (e.key === "Tab") {
        const nodes = Array.from(el.querySelectorAll("button:not(:disabled),input,textarea,select,a[href],summary,[tabindex='0']"))
          .filter(n => n.getClientRects().length);
        const first = nodes[0], last = nodes[nodes.length-1];
        if (e.shiftKey && e.target === first || !e.shiftKey && e.target === last) {
          e.preventDefault(); (e.shiftKey ? last : first).focus();
        }
      }
    });
    LEARN.ready?.then(refresh);
    return {show,refresh};
  }
  return {catalog,matches,create};
})();
if (typeof module !== "undefined" && module.exports) module.exports = MEDKOS_BOOKS;
