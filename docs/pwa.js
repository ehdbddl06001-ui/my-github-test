/* MedKOS PWA 부트스트랩 — 모든 페이지에서 로드.
   - service worker 등록(오프라인·캐시)
   - 「📲 앱으로 설치」 버튼. Android Chrome 은 beforeinstallprompt 로 바로 설치하고,
     그 신호가 없는 브라우저(아이폰·아이패드 Safari, 카카오톡 등 앱 안 브라우저)는 그 기기의 설치 방법을 안내한다
     — 크롬 말고는 설치 프롬프트 자체가 없어서 「설치가 안 뜬다」로 보이기 때문이다(2026-09-20).
   - 서비스워커가 새 문항 번들을 받아오면 「새 자료 · 새로고침」 토스트
   - 설치한 앱은 새로고침 버튼이 없고, 닫지 않으면 며칠 전 화면이 그대로 다시 열린다 → 화면에 돌아올 때마다
     새 배포를 확인하고, 막 연 참이면 바로 새로 연다(2026-11-03 「앱에서 눌러도 제대로 안 눌린다」)
   file:// 로 열었을 때는 아무것도 하지 않는다(로컬 미리보기 호환). */
(function () {
  "use strict";
  if (location.protocol === "file:" || !("serviceWorker" in navigator)) return;

  var deferredPrompt = null;

  function toast(text, actionLabel, onAction) {
    var old = document.getElementById("pwaToast");
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = "pwaToast";
    el.className = "pwa-toast";
    el.innerHTML = '<span></span>';
    el.firstChild.textContent = text;
    if (actionLabel) {
      var b = document.createElement("button");
      b.textContent = actionLabel;
      b.onclick = function () { el.remove(); onAction && onAction(); };
      el.appendChild(b);
    }
    var x = document.createElement("button");
    x.className = "x"; x.textContent = "✕"; x.setAttribute("aria-label", "닫기");
    x.onclick = function () { el.remove(); };
    el.appendChild(x);
    document.body.appendChild(el);
  }

  function standalone() {
    return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  }
  // 이 기기에서 설치가 어떻게 되는지 — 브라우저마다 다르고, 크롬 밖에는 자동 프롬프트가 없다.
  function howToInstall() {
    var ua = navigator.userAgent || "";
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (/KAKAOTALK|NAVER|Instagram|FBAV|FBAN|Line\/|DaumApps|everytimeApp/i.test(ua))
      return "지금은 다른 앱 안의 브라우저로 열려 있어 설치할 수 없습니다. 오른쪽 위 메뉴에서 「다른 브라우저로 열기」(사파리·크롬)를 고른 뒤 다시 눌러 주세요.";
    if (isIOS)
      return /CriOS|FxiOS|EdgiOS/.test(ua)
        ? "아이폰·아이패드는 Safari 에서만 설치됩니다. 이 주소를 Safari 로 연 뒤 공유 버튼 ▸ 「홈 화면에 추가」를 누르세요."
        : "공유 버튼(⬆) ▸ 「홈 화면에 추가」를 누르면 앱처럼 설치됩니다.";
    if (/Android/i.test(ua))
      return "오른쪽 위 메뉴(⋮) ▸ 「앱 설치」 또는 「홈 화면에 추가」를 누르세요. 항목이 없으면 크롬으로 이 주소를 열어 주세요.";
    return "주소창 오른쪽의 설치 아이콘(⊕), 또는 메뉴 ▸ 「앱으로 설치」를 누르세요.";
  }
  function hideForever() {
    try { localStorage.setItem("medkos_install_hint", "1"); } catch (e) { /* ignore */ }
    var b = document.getElementById("pwaInstall");
    if (b) b.remove();
  }
  function showInstallButton() {
    if (document.getElementById("pwaInstall") || standalone()) return;
    try { if (localStorage.getItem("medkos_install_hint") === "1" && !deferredPrompt) return; } catch (e) { /* ignore */ }
    var b = document.createElement("button");
    b.id = "pwaInstall";
    b.className = "pwa-install";
    b.textContent = "앱으로 설치";
    b.onclick = function () {
      if (deferredPrompt) {                       // Android Chrome — 바로 설치 창
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () { deferredPrompt = null; b.remove(); });
        return;
      }
      toast(howToInstall(), "다시 보지 않기", hideForever);   // 그 밖의 브라우저 — 방법을 알려 준다
    };
    (document.getElementById("mkMenu") || document.body).appendChild(b);
  }

  var reloading = false;
  navigator.serviceWorker.addEventListener("message", function (e) {
    if (e.data && e.data.type === "DATA_UPDATED") {
      toast("새 문항 자료가 도착했습니다.", "새로고침", function () { location.reload(); });
    }
  });
  // 새 서비스워커가 이 페이지를 넘겨받으면(sw.js 배포) 한 번만 새로고침해 새 캐시 전략으로 번들을 다시 받는다.
  // 첫 설치(이전 컨트롤러가 없던 경우)는 새로고침하지 않는다 — 이미 네트워크에서 받은 최신 페이지다.
  // 다만 이미 누르며 쓰는 중이면 손가락 밑에서 화면이 바뀌지 않게 토스트로 묻는다(열거나 돌아온 지 5초 안이면 바로).
  var hadController = !!navigator.serviceWorker.controller;
  var shownAt = Date.now();
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (reloading || !hadController) { hadController = true; return; }
    if (Date.now() - shownAt < 5000) { reloading = true; location.reload(); return; }
    toast("새 버전이 준비됐습니다.", "새로고침", function () { reloading = true; location.reload(); });
  });

  // 화면에 돌아올 때(앱 전환·잠금 해제·iOS 뒤로 가기 캐시) 새 sw.js 가 있는지 확인 — 1분에 한 번까지
  var checkedAt = 0;
  function checkUpdate() {
    shownAt = Date.now();
    if (shownAt - checkedAt < 60000) return;
    checkedAt = shownAt;
    navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) return reg.update(); })
      .catch(function () { /* 오프라인 — 무시 */ });
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) checkUpdate(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) checkUpdate(); });

  window.addEventListener("load", function () {
    navigator.serviceWorker.register("./sw.js").catch(function (err) {
      console.warn("[pwa] service worker 등록 실패:", err);
    });
    // beforeinstallprompt 는 크롬에서만, 그것도 잠시 뒤에 온다. 안 오면 안내 버튼으로 대신한다.
    setTimeout(showInstallButton, 1500);
  });
})();

/* 맨 위 흐림 다시 재기(2026-11-24) — 아이패드 홈 화면 앱은 맨 위 고정 띠(.edge-band)를 보고 흐림을 끄는데, 화면을 오가거나 덮개(학습서 필기 ·
   기초의학 · 필기장)를 열고 닫은 직후에는 그 판정이 옛 상태로 남아 흐림이 잠깐 되살아났다. 그럴 때마다 띠의 높이를 한 프레임 바꿨다 되돌려
   판정을 새로 하게 한다. 띠는 아무것도 칠하지 않으므로 화면은 흔들리지 않는다(효과는 기기에서 확인 필요). */
(function () {
  var t = 0;
  function nudge() {
    var b = document.querySelector(".edge-band");
    if (!b) return;
    b.style.height = "14px";
    setTimeout(function () { b.style.height = ""; }, 50);        // rAF 는 화면이 가려져 있으면 멈춘다 — 시계로 되돌린다
  }
  function soon() { [60, 400, 1200].forEach(function (ms) { setTimeout(nudge, ms); }); }
  function lazy() { clearTimeout(t); t = setTimeout(nudge, 150); }
  window.addEventListener("pageshow", soon);
  window.addEventListener("popstate", soon);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) soon(); });
  function watch() {                                             // 덮개는 body 바로 아래에 붙고 hidden 클래스로 여닫는다
    if (!window.MutationObserver || !document.body) return;
    new MutationObserver(lazy).observe(document.body, { childList: true, attributes: true, attributeFilter: ["class"], subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
