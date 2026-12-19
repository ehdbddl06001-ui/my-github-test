/* MedKOS PWA service worker
   - 앱 껍데기(html/css/js)는 network-first: 새 배포가 바로 반영되고, 오프라인이면 캐시.
   - 문항 번들(questions*.js, search-index.js 등 큰 데이터)도 network-first(시간 제한 있음):
     v3 까지는 stale-while-revalidate 라 「이번 방문」은 지난 방문 때 캐시한 번들을 보여 주고 새 번들은
     다음 방문에야 나왔다(2026-09-15 실측: 핸드폰은 하루 두 번 열어 보이고, 노트북은 하루 한 번 열어
     늘 하루 전 세트가 보임). 지금은 네트워크가 되면 최신 번들을 바로 쓰고, 느리거나 오프라인이면 캐시.
     서버가 ETag/304 로 답하므로 바뀌지 않은 번들은 실제로 다시 받지 않는다.
   - 영상·아이콘(assets/, icons/)은 cache-first: 내용이 바뀌지 않는 파일이다.
   - 문항 · 정리본 조각(q/<이름>.js?h=<내용 해시>)도 cache-first. 2026-12-11 부터 머리(<kind>-h-*.js — 첫 화면)와
     몸(<kind>-b-*.js — 그 문항을 열 때 bundles.js 가 받는다, 첫 화면이 뜬 뒤 한가할 때 bundles.js 가 파싱 없이 미리 채운다)로 나뉜다.
     조각 캐시 — 내용이 바뀌면 목록(q/manifest.js)의 해시가 바뀌어
     주소가 달라진다. 앱 버전을 올려도 지우지 않는 따로 된 캐시(CHUNKS)에 두어, 배포 때마다 43 MB 를 다시 받지 않는다.
     목록은 데이터 번들처럼 network-first — 새 문항이 생기면 목록이 바뀌고 「새 자료」 토스트가 뜬다.
   - /api/ (Cloudflare Pages Functions, 오답 동기화)는 캐시하지 않는다.
   경로는 전부 상대경로라 GitHub Pages(/my-github-test/)와 Cloudflare Pages(/) 어디서든 같다. */
"use strict";

const VERSION = "medkos-v112";   // 올리면 index.html 의 ?v= 도 같은 번호로(test_sync_key 가 본다)
const CHUNKS = "medkos-chunks-v1";   // 문항 · 정리본 조각 — VERSION 과 따로 산다
const DATA_TIMEOUT_MS = 8000;   // 이 시간 안에 네트워크 응답이 없으면 캐시로 먼저 보여 준다
const SHELL = [
  "./", "./index.html", "./style.css", "./theme.js", "./design.css", "./design.js", "./assets/atlas3d/heart-study.webp", "./assets/fonts/PretendardVariable.woff2", "./app.js", "./bundles.js", "./ink.js", "./bookshelf.js", "./bookshelf.css", "./learn.js", "./learn-store.js", "./synckey.js", "./tracks-sync.js", "./pwa.js", "./manifest.webmanifest",
  "./zoom.js", "./analytics.js", "./weekly.js",
  "./papers.html", "./papers-app.js", "./ailab.html", "./ailab-app.js",
  "./research.html", "./research.css", "./research-app.js", "./research-basket.js",
  "./ailab-basics.html", "./ailab-basics.css", "./ailab-basics-app.js", "./ailab-labs.js", "./ailab-labs-2.js", "./ailab-labs-3.js", "./ailab-labs-4.js",
  "./atlas3d.html", "./atlas3d.css", "./atlas3d-app.js", "./atlas-vessels.js",
  "./genomics.html", "./genomics.css", "./genomics-app.js", "./genomics-ink.js",
  "./genomics-figs.js", "./genomics-figs-ch01.js", "./genomics-figs-ch04.js", "./genomics-figs-ch07.js", "./genomics-figs-p12.js", "./genomics-figs-p34.js", "./genomics-3d.js",
  "./studio-motion.js", "./constellation.html", "./constellation.css", "./constellation-3d.js", "./constellation-research.js", "./constellation-layout.js", "./constellation-bayes.js", "./constellation-app.js",
  "./structbio.html", "./structbio.css", "./structbio-3d.js", "./structbio-app.js", "./structbio-ink.js",
  "./twin-pkpd.js", "./twin-timeline.js", "./twin-imaging.js", "./features.js", "./evidence.html", "./evidence-app.js",
  "./search.html", "./search-app.js", "./whatsnew.html", "./whatsnew-app.js", "./briefing.js", "./inbox-drawer.js", "./sessions.js", "./clerkship.js",
  "./icons/icon-192.png", "./icons/icon-512.png",
];
const DATA_RE = /\/(q\/manifest\.js|questions[^/]*\.js|search-index\.js|whatsnew-index\.js|papers\.js|ailab\.js|ailab_basics\.js|research\.js|genomics\.js|atlas3d-data\.js|atlas3d-lesions\.js|concepts\.js|related\.js|evidence-audit\.js|knowledge-changes\.js|twin-cases\.js|constellation\.js|structbio\.js|weights\.js)$/;
const IMMUTABLE_RE = /\/(assets|icons)\//;
const CHUNK_RE = /\/q\/[^/]+\.js$/;
const MANIFEST_RE = /\/q\/manifest\.js$/;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))   // 하나 실패해도 설치는 진행
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== CHUNKS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

async function notifyClients(msg) {
  const list = await self.clients.matchAll({ includeUncontrolled: true, type: "window" });
  list.forEach((c) => c.postMessage(msg));
}

async function networkFirst(req) {
  const cache = await caches.open(VERSION);
  try {
    // no-cache = 브라우저 캐시를 쓰기 전에 서버에 확인(ETag → 바뀌지 않았으면 304). GitHub Pages 의 10분 캐시 때문에
    // 껍데기 파일끼리 버전이 어긋나지 않게 한다(2026-11-02).
    const res = await fetch(req, { cache: "no-cache" });
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === "navigate") {
      const idx = await cache.match("./index.html");
      if (idx) return idx;
    }
    throw err;
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.ok && res.status === 200) cache.put(req, res.clone());
  return res;
}

/* 문항 · 정리본 조각: 해시가 붙은 주소는 내용이 바뀌지 않는다 → 캐시에 있으면 네트워크를 기다리지 않는다.
   새로 받으면 같은 파일의 옛 해시 것을 지운다. 못 받았는데 옛 것이 있으면 그것으로(오프라인에서 낡은 조각이 빈 화면보다 낫다). */
async function chunkFirst(req) {
  const cache = await caches.open(CHUNKS);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res && res.ok && res.status === 200) {
      const old = await cache.keys(req, { ignoreSearch: true });
      await cache.put(req, res.clone());
      old.forEach((k) => { if (k.url !== req.url) cache.delete(k); });
    }
    return res;
  } catch (err) {
    const stale = await cache.match(req, { ignoreSearch: true });
    if (stale) return stale;
    throw err;
  }
}

/* 문항 번들: network-first + 시간 제한.
   네트워크가 제때 답하면 그 응답(최신)을 쓰고 캐시를 갱신한다. 시간 안에 못 오거나 실패하면 캐시를 준다.
   시간 초과 뒤 늦게 도착한 응답도 캐시에 넣고, 캐시와 달라졌으면 페이지에 알려 「새 자료」 토스트를 띄운다. */
async function networkFirstData(req) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(req);
  let timer = null;
  // 목록(q/manifest.js)은 HTTP 캐시(GitHub Pages max-age 600)를 거치지 않고 서버에 확인한다 — 새 index.html 이 10분 묵은
  // 옛 목록을 만나 지운 조각을 찾지 않게(2026-12-11 머리/몸 조각 전환).
  const update = fetch(req, MANIFEST_RE.test(new URL(req.url).pathname) ? { cache: "no-cache" } : undefined).then(async (res) => {
    if (!res || !res.ok) return null;
    const fresh = res.clone();
    if (hit) {
      const a = hit.headers.get("etag") || hit.headers.get("content-length");
      const b = fresh.headers.get("etag") || fresh.headers.get("content-length");
      if (a !== b) notifyClients({ type: "DATA_UPDATED", url: req.url });
    }
    await cache.put(req, fresh);
    return res;
  }).catch(() => null);
  if (!hit) return (await update) || Response.error();
  const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve(null), DATA_TIMEOUT_MS); });
  const res = await Promise.race([update, timeout]);
  if (timer) clearTimeout(timer);
  return res || hit;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.headers.has("range")) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes("/api/")) return;              // 오답 동기화 API — 캐시 금지
  if (DATA_RE.test(url.pathname)) { e.respondWith(networkFirstData(req)); return; }
  if (CHUNK_RE.test(url.pathname) && url.searchParams.has("h")) { e.respondWith(chunkFirst(req)); return; }
  if (IMMUTABLE_RE.test(url.pathname)) { e.respondWith(cacheFirst(req)); return; }
  e.respondWith(networkFirst(req));
});
