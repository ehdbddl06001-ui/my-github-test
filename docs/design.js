/* MedKOS 공통 메뉴와 본문 읽기 설정. 기존 링크 노드와 필기장의 클릭 처리를 그대로 쓴다. */
(function () {
  "use strict";
  const paths = {
    brand:"M3 12h5l2.5-6.5L14 18l2.5-6H21 M12 2v2m0 16v2",
    search:"M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
    menu:"M3 5h18M3 12h18M3 19h18",
    moon:"M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z",
    sun:"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19",
    jump:"M6 18 18 6M7 6h11v11",
    cube:"M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5",
    stack:"M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5",
    tune:"M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0Zm7 10a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0Z",
    book:"M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15",
    chart:"M4 20V10m8 10V4m8 16v-7",
    quiz:"M17 3h2v18H5V3h2m2-1h6v4H9ZM9 13l2 2 4-5",
    history:"M3 5v5h5M3.3 10A9 9 0 1 1 5 18M12 7v5l3 2",
  };
  function node(tag, cls, title) {
    const el = document.createElement(tag);
    el.className = cls;
    if (title) el.textContent = title;
    return el;
  }
  function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "mk-icon mk-" + name);
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", paths[name]);
    svg.append(path);
    return svg;
  }

  const settings = [
    ["size", "글자 크기", ["16", "18", "20", "22"], ["1rem", "1.125rem", "1.25rem", "1.375rem"]],
    ["leading", "줄 간격", ["좁게", "보통", "넓게"], ["1.55", "1.8", "2.05"]],
    ["measure", "본문 너비", ["좁게", "보통", "넓게"], ["38rem", "47rem", "62rem"]],
  ];
  const key = "medkos_reading_v1";
  function read() {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (_) { return {}; }
  }
  function apply(prefs) {
    for (const [id, , , options] of settings) {
      const n = Number.isInteger(prefs[id]) && options[prefs[id]] ? prefs[id] : 1;
      document.documentElement.style.setProperty("--read-" + id, options[n]);
      document.querySelectorAll("#mkRead [data-setting=" + id + "]").forEach((b, i) => {
        b.setAttribute("aria-pressed", String(i === n));
      });
    }
  }
  function reading(panel) {
    const reset = node("button", "mk-reset", "기본값");
    const head = node("div", "mk-top");
    head.append(node("strong", "", "읽기 설정"), reset);
    panel.append(head);
    let values = read();
    function save(value) {
      values = value;
      apply(values);
      try { localStorage.setItem(key, JSON.stringify(values)); } catch (_) {}
    }
    reset.onclick = () => save({});
    for (const [id, title, choices] of settings) {
      const group = node("fieldset", "mk-field");
      group.append(node("legend", "", title));
      const row = node("div", "mk-steps");
      choices.forEach((label, i) => {
        const b = node("button", "", label);
        b.dataset.setting = id;
        b.onclick = () => save({...values, [id]: i});
        row.append(b);
      });
      group.append(row);
      panel.append(group);
    }
    panel.append(node("p", "mk-sample", "문항과 해설, 논문과 학습 글에 적용합니다. 필기 용지의 크기는 유지됩니다."));
    apply(values);
    window.addEventListener("storage", e => {
      if (e.key === key) apply(values = read());
    });
  }
  apply(read());

  function mount() {
    const nav = document.querySelector("nav.nav");
    if (!nav) return;
    const links = Array.from(nav.querySelectorAll("a"));
    const search = links.find(a => a.getAttribute("href") === "search.html");
    const theme = document.getElementById("themeToggle");
    nav.classList.add("mk-nav");
    nav.setAttribute("aria-label", "주 메뉴");
    for (const a of links) {
      a.textContent = a.textContent.replace(/^[^가-힣A-Za-z0-9]+/u, "");
      if (a.matches(".active")) a.setAttribute("aria-current", "page");
    }
    const brand = node("a", "mk-brand", "MedKOS");
    brand.href = "index.html";
    brand.prepend(icon("brand"));
    const primary = node("div", "mk-links");
    const tools = node("div", "mk-tools");
    nav.replaceChildren(brand, primary, tools);

    let current;
    function close(restore) {
      if (!current) return;
      const {panel, button} = current;
      current = null;
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
      if (restore) button.focus();
    }
    function disclosure(id, label) {
      const wrap = node("div", "mk-wrap");
      const button = node("button", "mk-control");
      button.title = label;
      button.setAttribute("aria-label", label);
      button.setAttribute("aria-controls", id);
      button.setAttribute("aria-expanded", "false");
      const panel = node("div", "mk-pop");
      panel.hidden = true;
      panel.id = id;
      button.onclick = () => {
        const open = panel.hidden;
        close(false);
        if (open) {
          current = {wrap, button, panel};
          button.setAttribute("aria-expanded", "true");
          panel.hidden = false;
          panel.querySelector("a,button")?.focus({preventScroll: true});
        }
      };
      wrap.append(button, panel);
      tools.append(wrap);
      return {button, panel};
    }
    document.addEventListener("keydown", e => {
      if (current && e.key === "Escape") { close(true); e.preventDefault(); }
    });
    function outside(e) {
      if (current && !current.wrap.contains(e.target)) close(false);
    }
    document.addEventListener("click", outside);
    document.addEventListener("focusin", outside);

    if (search) {
      search.classList.add("mk-control");
      search.setAttribute("aria-label", "검색");
      search.title = "검색";
      search.prepend(icon("search"));
      tools.append(search);
    }
    const type = disclosure("mkRead", "읽기 설정");
    type.button.append(node("span", "mk-type", "가"), node("span", "mk-type-small", "가"));
    reading(type.panel);
    if (theme) {
      const wrap = node("span", "mk-theme");
      theme.classList.add("mk-control");
      wrap.append(theme, icon("moon"), icon("sun"));
      tools.append(wrap);
    }
    const menu = disclosure("mkMenu", "전체 메뉴");
    menu.button.append(icon("menu"));
    menu.panel.addEventListener("click", e => { if (e.target.closest("a,button")) close(false); });
    const wide = matchMedia("(min-width: 960px)");
    function arrange() {
      const main = ["index.html", "index.html?view=shelf", "index.html?view=basic",
        "papers.html", "atlas3d.html", "whatsnew.html"];
      const active = links.find(a => a !== search && a.matches(".active"));
      if (active && !main.includes(active.getAttribute("href"))) main[main.length-1] = active.getAttribute("href");
      close(false);
      for (const a of links) {
        if (a === search) continue;
        (wide.matches && main.includes(a.getAttribute("href")) ? primary : menu.panel).append(a);
      }
      menu.button.title = wide.matches ? "더 많은 메뉴" : "전체 메뉴";
      menu.button.setAttribute("aria-label", menu.button.title);
    }
    arrange();
    wide.addEventListener("change", arrange);
    document.querySelectorAll("[data-mk-icon]").forEach(el => el.replaceWith(icon(el.dataset.mkIcon)));
    document.querySelectorAll(".tabbar .tb-i").forEach((el, i) => {
      el.replaceChildren(icon(["quiz", "stack", "book", "chart", "menu"][i]));
    });
  }
  document.addEventListener("DOMContentLoaded", mount);
})();
