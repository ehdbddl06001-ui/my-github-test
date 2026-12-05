/* MedKOS 공용 임상 영상 확대 · 판독 툴킷 (docs/zoom.js)
   퀴즈(app.js) · 정리본(learn.js) · 3D 아틀라스 병변 뷰어(atlas3d-app.js) 공용.
   핀치/드래그/더블탭/휠 확대 + 밝기 · 대비 · 흑백 반전(X선 골절선 판독) · 배율 프리셋. */
(function () {
  "use strict";

  const Z = {
    scale: 1, x: 0, y: 0,
    bright: 100, contrast: 100, invert: false,
    pointers: new Map(), startDist: 0, startScale: 1, last: null, lastTap: 0,
    el: null, img: null, cap: null, bar: null,
  };

  function isOpen() {
    return !!(Z.el && !Z.el.classList.contains("hidden"));
  }

  function applyTransform() {
    if (!Z.img) return;
    if (Z.scale <= 1.001) { Z.scale = 1; Z.x = 0; Z.y = 0; }
    Z.img.style.transform = `translate(${Z.x}px, ${Z.y}px) scale(${Z.scale})`;
    const badge = Z.bar && Z.bar.querySelector("[data-zscale]");
    if (badge) badge.textContent = `${Z.scale.toFixed(1)}×`;
    if (Z.bar) {
      Z.bar.querySelectorAll("[data-zs]").forEach((b) => {
        const s = Number(b.getAttribute("data-zs"));
        b.setAttribute("aria-pressed", String(Math.abs(Z.scale - s) < 0.15));
      });
    }
  }

  function applyFilter() {
    if (!Z.img) return;
    Z.img.style.filter = `brightness(${Z.bright}%) contrast(${Z.contrast}%)${Z.invert ? " invert(1)" : ""}`;
    if (Z.bar) {
      const bEl = Z.bar.querySelector("[data-zbright]");
      const cEl = Z.bar.querySelector("[data-zcontrast]");
      const iEl = Z.bar.querySelector("[data-zinvert]");
      const bv = Z.bar.querySelector("[data-zbval]");
      const cv = Z.bar.querySelector("[data-zcval]");
      if (bEl) bEl.value = String(Z.bright);
      if (cEl) cEl.value = String(Z.contrast);
      if (bv) bv.textContent = `${Z.bright}%`;
      if (cv) cv.textContent = `${Z.contrast}%`;
      if (iEl) iEl.setAttribute("aria-pressed", String(Z.invert));
    }
  }

  function setScale(s) {
    Z.scale = Math.min(8, Math.max(1, Number(s) || 1));
    applyTransform();
  }

  function resetAll() {
    Z.scale = 1; Z.x = 0; Z.y = 0;
    Z.bright = 100; Z.contrast = 100; Z.invert = false;
    applyTransform();
    applyFilter();
  }

  function ensureEl() {
    if (Z.el) return Z.el;
    const z = document.createElement("div");
    z.id = "zoom";
    z.className = "zoom hidden";
    z.hidden = true;
    z.setAttribute("role", "dialog");
    z.setAttribute("aria-modal", "true");
    z.setAttribute("aria-label", "임상 영상 확대 판독");
    z.innerHTML =
      '<div class="zoom-cap" hidden></div>'
      + '<img alt="" draggable="false" />'
      + '<button type="button" class="zclose" aria-label="닫기">✕</button>'
      + '<div class="zoom-bar" role="toolbar" aria-label="영상 판독 도구">'
      + '  <span class="zoom-scale" data-zscale>1.0×</span>'
      + '  <button type="button" class="small" data-zs="1">1×</button>'
      + '  <button type="button" class="small" data-zs="2">2×</button>'
      + '  <button type="button" class="small" data-zs="4">4×</button>'
      + '  <label class="zoom-ctl">밝기 <input type="range" data-zbright min="40" max="200" value="100" /><span data-zbval>100%</span></label>'
      + '  <label class="zoom-ctl">대비 <input type="range" data-zcontrast min="50" max="250" value="100" /><span data-zcval>100%</span></label>'
      + '  <button type="button" class="small" data-zinvert aria-pressed="false" title="X선 미세 골절선 확인용 흑백 반전 (단축키 I)">◐ 반전</button>'
      + '  <button type="button" class="small" data-zreset title="배율·밝기·대비·반전 초기화 (단축키 R)">↺ 초기화</button>'
      + '</div>'
      + '<div class="zhint">두 손가락으로 확대 · 드래그로 이동 · 두 번 탭 = 2.2배 · I 반전 · R 초기화</div>';
    document.body.appendChild(z);

    Z.el = z;
    Z.img = z.querySelector("img");
    Z.cap = z.querySelector(".zoom-cap");
    Z.bar = z.querySelector(".zoom-bar");

    z.querySelector(".zclose").addEventListener("click", close);
    z.addEventListener("click", (e) => { if (e.target === z) close(); });

    // 도구줄 · 캡션 조작이 이미지 드래그나 배경 닫힘으로 번지지 않게 차단
    [Z.bar, Z.cap, z.querySelector(".zclose")].forEach((node) => {
      ["pointerdown", "pointermove", "pointerup", "click", "wheel"].forEach((ev) => {
        node.addEventListener(ev, (e) => e.stopPropagation());
      });
    });

    Z.bar.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-zs")) { setScale(Number(b.getAttribute("data-zs"))); return; }
      if (b.hasAttribute("data-zinvert")) { Z.invert = !Z.invert; applyFilter(); return; }
      if (b.hasAttribute("data-zreset")) { resetAll(); }
    });
    Z.bar.querySelector("[data-zbright]").addEventListener("input", (e) => {
      Z.bright = Number(e.target.value) || 100;
      applyFilter();
    });
    Z.bar.querySelector("[data-zcontrast]").addEventListener("input", (e) => {
      Z.contrast = Number(e.target.value) || 100;
      applyFilter();
    });

    z.addEventListener("wheel", (e) => {
      e.preventDefault();
      setScale(Z.scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
    }, { passive: false });

    z.addEventListener("pointerdown", (e) => {
      if (e.target !== z && e.target !== Z.img) return;
      try { z.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
      Z.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (Z.pointers.size === 2) {
        const [a, b] = [...Z.pointers.values()];
        Z.startDist = Math.hypot(a.x - b.x, a.y - b.y);
        Z.startScale = Z.scale;
      } else if (Z.pointers.size === 1) {
        Z.last = { x: e.clientX, y: e.clientY };
        const now = Date.now();
        if (now - Z.lastTap < 300 && e.target === Z.img) {
          setScale(Z.scale > 1.5 ? 1 : 2.2);
        }
        Z.lastTap = now;
      }
    });

    z.addEventListener("pointermove", (e) => {
      if (!Z.pointers.has(e.pointerId)) return;
      Z.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (Z.pointers.size === 2) {
        const [a, b] = [...Z.pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (Z.startDist) setScale(Z.startScale * (d / Z.startDist));
      } else if (Z.pointers.size === 1 && Z.last) {
        Z.x += e.clientX - Z.last.x;
        Z.y += e.clientY - Z.last.y;
        Z.last = { x: e.clientX, y: e.clientY };
        applyTransform();
      }
    });

    const up = (e) => {
      Z.pointers.delete(e.pointerId);
      if (Z.pointers.size < 2) Z.startDist = 0;
      if (!Z.pointers.size) Z.last = null;
    };
    z.addEventListener("pointerup", up);
    z.addEventListener("pointercancel", up);

    document.addEventListener("keydown", (e) => {
      if (!isOpen()) return;
      if (e.key === "Escape") { close(); return; }
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== "range") return;
      if (e.key === "i" || e.key === "I") { Z.invert = !Z.invert; applyFilter(); }
      else if (e.key === "r" || e.key === "R" || e.key === "0") { resetAll(); }
      else if (e.key === "+" || e.key === "=") { setScale(Z.scale * 1.25); }
      else if (e.key === "-" || e.key === "_") { setScale(Z.scale / 1.25); }
    });

    return z;
  }

  function open(src, alt, opts) {
    if (!src) return;
    const z = ensureEl();
    Z.img.src = src;
    Z.img.alt = alt || "";
    const o = opts && typeof opts === "object" ? opts : {};
    const parts = [];
    if (o.modality) parts.push(`[${String(o.modality)}]`);
    if (o.caption) parts.push(String(o.caption));
    else if (alt && alt !== "임상 영상") parts.push(String(alt));
    const capText = parts.join(" ").trim();
    if (capText) {
      Z.cap.textContent = capText;
      Z.cap.hidden = false;
    } else {
      Z.cap.textContent = "";
      Z.cap.hidden = true;
    }
    resetAll();
    z.hidden = false;
    z.classList.remove("hidden");
    document.body.classList.add("noscroll");
  }

  function close() {
    if (!Z.el) return;
    Z.el.hidden = true;
    Z.el.classList.add("hidden");
    document.body.classList.remove("noscroll");
    Z.pointers.clear();
    Z.last = null;
  }

  window.MedkosZoom = { open, close };
  window.openZoom = open;
  window.closeZoom = close;
})();
