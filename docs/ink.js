/* MedKOS 오답노트 필기 — 펜슬로 쓰고, 기기끼리 맞춘다 (2026-11-15)

   왜: 오답노트는 자동으로 쌓이지만 「왜 틀렸나」를 손으로 풀어 쓰는 자리가 없었다(글 메모 한 줄뿐).
   문항 하나마다 필기장을 연다 — 위에 문항 · 내 답 · 정답 · 해설(접힘), 아래에 줄 여백. 그 위 어디에든 쓴다.
   여는 곳 넷(2판 — 「오답만이 아니라 전부 · 푸는 것도 패드로 · 학습서도」):
     ① 오답노트의 「✍ 필기」  ② 문항 화면의 「✍ 펜으로 풀기」 — 필기장 안에서 보기를 톡 쳐 채점하고 다음 문항으로 넘어간다
        (채점 · 학습 기록 · 오답노트 저장은 앱이 그대로 한다. 전에 쓴 필기는 채점 뒤에 보인다 — 답을 미리 알려 주지 않게)
     ③ 개념 정리본(학습서의 단위)의 「✍ 이 정리본에 필기」  ④ 메뉴 줄의 「📖 학습서 필기」 → 그 안의 「✍ 필기 모음」 — 필기가 있는 것 전부.
   3판(써 본 뒤 — 「펜 해상도 · 색 여러 개 · 촉감 · 직선 · 문제 전체가 한 화면에」): 획을 곡선으로 잇고 잘게 나눠 굵기를 바꿔 가며
   그린다(압력 · 빠르기) · 펜 색 12 + 형광펜 색 5 + 굵기 5 · 직선(단추를 켜거나, 긋다가 멈추면 펴진다 · 수평 · 수직에 맞춘다) ·
   가로 화면에서는 문항 옆에 여백을 나란히 놓고 문항 + 보기가 한 화면에 담기게 줄인다 · 🔑 로그인(아이디 · 비밀번호로 키를 만든다).
   맞힌 문항도 「★ 정리본에 넣기」를 누르면 표시(want_note)가 남아 개념 복습 · 정리본 큐에 들어간다(learn.js).

   5판(「PDF 를 필기 앱으로 연 것만큼 선명하게 · 한 내용이 한 쪽에 · 확대 축소」): 필기 캔버스를 종이(transform) 밖에 두어 글자가
   흐려지지 않게 하고(Safari 는 캔버스를 품은 transform 층을 저해상도 그림으로 굳혀 늘린다), 조각을 화면 512 px 격자로 바꿔 확대해도
   선명하다 · 정리본은 두 단으로 한 화면에(▥ 두 단) · 두 손가락 확대 축소(Ctrl + 휠) · 가는 펜(0.5 부터) · 정리본은 늘 최신판 위에 필기.

   6판 = 필기 엔진 2(2026-11-23 「느리다 · 굿노트 · 노타빌리티만큼」): 쓰는 동안 DOM 을 재지 않고(자리 값은 획 시작 때 한 번), 덧층은 앞에 그린
   네모만 지우고, 볼펜은 마디마다 곡선 하나 · 만년필은 띠 한 번 채우기로 그린다 · 떨림 보정(1-Euro) · 예측 점 · 형광펜은 곱하기로 섞는 따로 된 층
   (덧칠해도 글자가 검다) + 자동 수평 직선 + 형광펜만 지우기 · 도구 도크(볼펜 / 만년필 / 형광펜 / 지우개 / 레이저) · 빠른 색 6 · 펜 24색 · 형광펜 10색 ·
   굵기 3칸 + 슬라이더 · 지우개 크기 · 다시실행(두 손가락 톡 = 되돌리기 · 세 손가락 톡 = 다시실행) · 코넬 여백(정리본 오른쪽 덩이 "m").
   저장 형식(doc.s)은 그대로다 — 「색 · 굵기 ▸ 필기 엔진 ▸ 이전 엔진」으로 3판 그리기로 되돌릴 수 있다(기기에서 확인되면 없앤다).

   - 펜슬 = 쓰기 · 손가락 = 화면 넘기기(「손가락 쓰기」를 켜면 손가락도 쓴다 — 그때는 두 손가락으로 넘긴다).
   - 필기는 획(벡터)으로 저장한다. 종이 폭을 820 으로 고정해 놓고 화면에 맞춰 통째로 늘이므로 기기가 달라도 같은 자리에 보인다.
     획의 세로 위치는 「문항 / 선지 / 해설 / 여백」 가운데 시작한 덩이의 윗변에서 잰다 — 글꼴이 달라 문항이 한 줄 길어져도
     선지 · 여백에 쓴 필기가 밀리지 않는다(문항 덩이 안의 밑줄만 조금 어긋날 수 있다).
   - 저장: 기기 안(IndexedDB)에 바로. 동기화 키가 있으면 `/api/ink` 로 올린다 — **동기화 키로 잠근 암호문만** 나간다
     (저장소가 공개라서. functions/api/ink.js). 서버는 열지 못하므로 합치기는 기기가 한다: 획 id 의 합집합, 지운 획은 묘비.
   - 키가 없거나 서버가 없는 주소면 이 기기에만 남고, 키가 생기면 그때 올라간다.

   7판 = 곁 화면의 글(2026-12-09 「유전체학 글도 오답노트 · 정리본처럼 쓰게」): 엔진은 그대로 두고 종이만 그 화면이 그린다 —
   `MEDKOS_INK.sources.<종류>`(공급자)와 종류 표 DOCS. 덩이 · 코넬 여백 · 저장 · 동기화는 정리본과 같은 길이고, 판 뜨기 · 서가 · 가림막은 없다.
   그 화면(genomics.html)은 스크립트 태그에 `data-ink-host` 를 달아 읽는다 — 거기서는 로그인 화면을 스스로 띄우지 않고 메뉴 줄도 건드리지 않는다.

   순수 함수(pack · unpack · mergeDocs · seal · unseal)는 pipelines/test_ink.py 가 node 로 시험한다. */
var MEDKOS_INK = (function () {
  "use strict";

  const W = 820;                 // 종이 폭(논리 px) — 모든 기기 공통
  const TPX = 512;               // 필기 층을 화면 512 px 정사각 캔버스 조각의 격자로 나눈다(확대해도 조각 화소 수가 같다 — iOS 캔버스 한도)
  const PAPER0 = 900, PAPER_STEP = 600;
  const SALT = "medkos-ink-v1";
  // 펜 색 24(필기 엔진 2 · 2026-11-23) — 무채색 4 · 갈색 2 · 빨강~노랑 5 · 초록~청록 4 · 파랑~남색 4 · 보라~분홍 5. 밝은 종이 위에서 읽히는 진하기만 골랐다.
  const COLORS = ["#1b2430", "#4b5563", "#6b7280", "#9ca3af", "#7c4a2d", "#a16207", "#be123c", "#d92d20", "#e8710a", "#b7791f", "#ca8a04", "#4d7c0f",
                  "#0f8a4f", "#0d9488", "#0e7490", "#0284c7", "#1d4ed8", "#1e3a8a", "#4338ca", "#7c3aed", "#a21caf", "#db2777", "#f43f5e", "#0f766e"];
  const HLS = ["#f5c518", "#ffe066", "#ffb347", "#ff8fb3", "#fda4af", "#d8b4fe", "#a5b4fc", "#7cc4ff", "#7ddc6f", "#a7f3d0"];      // 형광펜 10
  const WIDTHS = [0.5, 0.8, 1.2, 1.8, 2.6, 4.0];                // 종이 px — 두 단 보기(종이를 줄여 본다)에서도 가는 선이 나오게 0.5 부터
  const W_MIN = 0.3, W_MAX = 6;                                 // 굵기 미세 조절(슬라이더)의 범위
  const QUICK = ["#1b2430", "#d92d20", "#1d4ed8", "#0f8a4f", "#7c3aed", "#e8710a"];             // 막대에 늘 보이는 빠른 색 6칸(쓴 색이 앞으로 온다)
  const NQUICK = 6;
  const ERASE_SIZES = [8, 16, 30], ERASE_MIN = 6, ERASE_MAX = 44;      // 지우개 지름(종이 px) — 소 · 중 · 대 + 미세 조절
  // 형광펜 굵기(2026-11-23) — 형광펜을 고르면 막대의 색 · 굵기 칸이 형광펜 것으로 바뀐다(전에는 볼펜 칸만 보여 조절할 수 없었다)
  const HL_WIDTHS = [10, 16, 24], HLW_MIN = 6, HLW_MAX = 40, HL_QUICK = 6;
  /* 손바닥 거르기 · 위치 안정(2026-11-23 「손이 닿으면 확대해 둔 것이 갑자기 축소된다」) — 펜슬을 쓴 적이 있는 기기에서는(펜 모드) 한 손가락 ·
     손바닥 터치로 화면을 넘기지 않고, 넘기기 · 확대는 두 손가락으로만 한다. 두 접촉도 손바닥일 수 있다 — 접촉이 넓거나(PALM_R) · 따로따로
     닿았거나(PAIR_MS) · 펜을 뗀 직후이거나(PALM_AFTER_PEN) · 사이 거리가 한 번에 튀면(PALM_JUMP — 눌린 손바닥은 접촉이 합쳐지고 갈라진다) 버린다.
     손가락 사이가 ZOOM_DEAD 넘게 벌어지거나 좁아지기 전에는 넘기기로만 본다(넘기다가 배율이 조금씩 바뀌지 않게). */
  /* 2차(같은 날 「위아래 드래그가 아예 안 된다 — 필기를 안 하는 동안에는 넘기고 확대할 수 있어야」): ① 접촉 넓이(반지름)로 손바닥을 가르던 것을 뺐다
     (기기마다 값이 달라 손가락까지 걸렀을 수 있고, 기기에서 확인하지 못한 채 넣었다). ② 펜을 쓰지 않을 때(뗀 지 PALM_AFTER_PEN 뒤)는 **한 손가락으로
     넘긴다**. 그 손이 얹은 손바닥이었으면 펜을 대는 순간 넘긴 것을 되돌린다(UI.dropGesture). PAN_SLOP 넘게 움직여야 넘기기가 시작되고,
     PAN_UNDO = 펜을 대기 직전에 끝난 작은 넘김도 되돌리는 범위 [px, ms]. */
  const PAIR_MS = 350, PALM_AFTER_PEN = 900, PALM_JUMP = 1.35, PALM_HOP = 90, ZOOM_DEAD = 0.12, PAN_SLOP = 6, PAN_UNDO = [120, 700];
  /* 필기감(2026-11-23 · v55 원좌표 직결 · 0프레임 점 출력 · 26px 곡선 예측)
     PT_GAP          받는 점 사이의 최소 간격을 **화면 px** 로 — 배율과 무관하게 같은 촘촘함
     PRED_*          방향 정합성을 만족하는 하드웨어 예측 점을 최대 PRED_CHAIN_MAX(26 px)까지 곡선으로 잇는다
     TAPER_*         획의 들머리 · 꼬리를 가늘게(닿고 떨어지는 모양) — 「색 · 굵기 ▸ 획 끝 가늘게」로 끈다 */
  const PT_GAP = 0.55, TIP_AHEAD_MS = 22, TIP_AHEAD_MAX = 7, PRED_MAX = 3.5, PRED_CHAIN_MAX = 26, TAPER_MIN = 0.55;
  // 끌린 꼬리 다듬기(2026-11-24) — 압력이 획 중앙값의 HOOK_PR 배 아래인 양 끝 구간을 화면 HOOK_MAX px 까지 잘라 낸다. BAR_LAZY ms = 도구줄 갱신 미루기
  const HOOK_PR = 0.3, HOOK_MAX = 14, HOOK_MIN = 2, BAR_LAZY = 250, RC_KEEP = 1500;
  const MARGIN_W = 352;                                         // 코넬 여백(정리본 오른쪽 줄노트) — 종이 820 + 352 ≈ 전체의 30 %
  const LASER_MS = 2500;                                        // 레이저 포인터가 사라지는 시간
  const EURO = [4, 0.06, 10];                                   // 기본 1-Euro 파라미터(기존 시험 호환)
  const EURO_PEN = [30, 0.8, 45];                               // 애플 펜슬 초저지연 1-Euro(v54: <0.25 px 지연 · 미세 떨림만 감쇠)

  /* ───────── 순수 함수: 획 압축 · 병합 ───────── */
  // pts = [x, y, p, x, y, p, …] (논리 px · 압력 0~1) → 정수 차분 배열(좌표 ×10 · 압력 ×31)
  function pack(pts) {
    const out = [];
    let px = 0, py = 0;
    for (let i = 0; i + 2 < pts.length + 0.5 && i < pts.length; i += 3) {
      const X = Math.round(pts[i] * 10), Y = Math.round(pts[i + 1] * 10);
      out.push(X - px, Y - py, Math.max(0, Math.min(31, Math.round((pts[i + 2] == null ? 0.5 : pts[i + 2]) * 31))));
      px = X; py = Y;
    }
    return out;
  }
  function unpack(d) {
    const out = [];
    let px = 0, py = 0;
    for (let i = 0; i + 2 < (d || []).length + 0.5 && i < (d || []).length; i += 3) {
      px += d[i]; py += d[i + 1];
      out.push(px / 10, py / 10, d[i + 2] / 31);
    }
    return out;
  }
  // c = 내가 고른 보기(맞힌 문항도 다시 열면 보이게)
  // n = 정리본에 필기할 때의 판 { at, ver, updated, hash, c: 정리본 } — 조용히 떠 둔다. 종이는 늘 최신 정리본을 그리지만(「항상 최신판 위에
  //     필기」), 정리본이 고쳐지면 이 판과 견줘 바뀐 곳을 알리고 「전에 쓴 판 보기」로 필기가 맞던 글을 다시 볼 수 있게 한다.
  // r = 정리본 필기를 쓴 판형(2 = 판형 12 · 2026-11-23). 필기가 있는데 r 이 없으면 그 전 모양일 때 쓴 것 — 종이를 옛 모양으로 그려 필기가 글자와 맞게 한다.
  function emptyDoc() { return { v: 1, ph: PAPER0, c: null, n: null, s: {}, g: {}, u: "", r: 0 }; }
  const sigOf = (c) => String((c && c.hash) || ((c && c.version) || 1) + "|" + ((c && c.updated) || ""));
  function snapOf(c, at) {
    return { at: at || new Date().toISOString(), ver: c.version || 1, updated: String(c.updated || ""), hash: sigOf(c), c: JSON.parse(JSON.stringify(c)) };
  }
  function normSnap(n) { return n && typeof n === "object" && n.c && typeof n.c === "object" && typeof n.at === "string" ? n : null; }
  const snapStale = (n, live) => !!(n && live && sigOf(live) !== n.hash);
  // 필기본(o)과 원본 새 판(n)에서 달라진 곳의 이름 — 필기본 머리에 「바뀐 곳」으로 보인다.
  function changedParts(o, n) {
    const j = (x) => JSON.stringify(x == null ? null : x), out = [];
    const add = (name, x, y) => { if (j(x) !== j(y)) out.push(name); };
    add("제목 · 학습 목표", [o.title, o.objective], [n.title, n.objective]);
    add("빠른 요약", o.summary, n.summary);
    add("그림", o.figures, n.figures);
    add("임상 판단 도식", [o.geo, o.steps, o.diagramNotes], [n.geo, n.steps, n.diagramNotes]);
    const sec = (c) => {
      const m = {};
      (c.sections || []).forEach((s) => { m[s.title] = j(s.html); });
      (c.tables || []).forEach((t) => { m[t.title] = j(t); });
      return m;
    };
    const so = sec(o), sn = sec(n);
    Object.keys(sn).forEach((k) => { if (!(k in so)) out.push(k + "(새 절)"); else if (so[k] !== sn[k]) out.push(k); });
    Object.keys(so).forEach((k) => { if (!(k in sn)) out.push(k + "(빠짐)"); });
    add("혼동하기 쉬운 점", o.pitfalls, n.pitfalls);
    add("기준·권고", o.criteria, n.criteria);
    add("인출 확인", o.checks, n.checks);
    add("근거", o.sources, n.sources);
    return out;
  }
  function normDoc(d) {
    const o = d && typeof d === "object" ? d : {};
    return {
      v: 1, ph: Math.max(PAPER0, Math.min(60000, Number(o.ph) || PAPER0)), c: Number.isInteger(o.c) ? o.c : null, n: normSnap(o.n),
      s: o.s && typeof o.s === "object" ? o.s : {}, g: o.g && typeof o.g === "object" ? o.g : {}, u: String(o.u || ""), r: o.r === 2 ? 2 : 0,
    };
  }
  // 합집합. 지운 획(g = 묘비)은 어느 쪽에 남아 있든 사라진다. 같은 id 의 획은 내용이 같다(id 는 한 번만 쓴다).
  function mergeDocs(a, b) {
    a = normDoc(a); b = normDoc(b);
    const g = Object.assign({}, a.g);
    Object.keys(b.g).forEach((k) => { if (!g[k] || g[k] < b.g[k]) g[k] = b.g[k]; });
    const s = {};
    [a.s, b.s].forEach((m) => Object.keys(m).forEach((k) => { if (!g[k] && !s[k]) s[k] = m[k]; }));
    const nw = a.u > b.u ? a : b, od = nw === a ? b : a;
    const n = a.n && b.n ? (a.n.at >= b.n.at ? a.n : b.n) : (a.n || b.n);      // 필기본의 판 — 나중에 뜬(새 판으로 옮긴) 쪽
    return { v: 1, ph: Math.max(a.ph, b.ph), c: nw.c != null ? nw.c : od.c, n, s, g, u: nw.u, r: a.r === 2 || b.r === 2 ? 2 : 0 };
  }
  function sameDoc(a, b) {
    const ka = Object.keys(a.s).sort().join(","), kb = Object.keys(b.s).sort().join(",");
    const ga = Object.keys(a.g).sort().join(","), gb = Object.keys(b.g).sort().join(",");
    return ka === kb && ga === gb && a.ph === b.ph && ((a.n && a.n.at) || "") === ((b.n && b.n.at) || "") && (a.r || 0) === (b.r || 0);
  }
  function countStrokes(doc) { return Object.keys((doc && doc.s) || {}).length; }

  /* ───────── 잠그기(AES-GCM · 키 = 동기화 키에서 PBKDF2) ───────── */
  const subtle = typeof crypto !== "undefined" && crypto.subtle ? crypto.subtle : null;
  const keyCache = {};
  function b64(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function unb64(str) {
    const bin = atob(str), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function keyFor(pass) {
    if (keyCache[pass]) return keyCache[pass];
    const base = await subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
    const key = await subtle.deriveKey({ name: "PBKDF2", salt: new TextEncoder().encode(SALT), iterations: 150000, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    keyCache[pass] = key;
    return key;
  }
  async function pipe(bytes, stream) {
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  }
  async function seal(doc, pass) {
    let bytes = new TextEncoder().encode(JSON.stringify(normDoc(doc)));
    let z = 0;
    if (typeof CompressionStream === "function") { bytes = await pipe(bytes, new CompressionStream("gzip")); z = 1; }
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, await keyFor(pass), bytes));
    return { v: 1, alg: "A256GCM", z, iv: b64(iv), ct: b64(ct), n: countStrokes(doc), updated: doc.u || new Date().toISOString() };
  }
  // 키가 다르면 여기서 던진다(OperationError) — 부르는 쪽은 서버 것을 덮어쓰지 않는다.
  async function unseal(env, pass) {
    let bytes = new Uint8Array(await subtle.decrypt({ name: "AES-GCM", iv: unb64(env.iv) }, await keyFor(pass), unb64(env.ct)));
    if (env.z) {
      if (typeof DecompressionStream !== "function") throw new Error("이 브라우저는 압축된 필기를 풀지 못합니다");
      bytes = await pipe(bytes, new DecompressionStream("gzip"));
    }
    return normDoc(JSON.parse(new TextDecoder().decode(bytes)));
  }

  // 아이디 · 비밀번호 → 동기화 키. 아이디는 앞뒤 공백 · 대소문자를 가리지 않는다. 같은 입력이면 어느 기기에서나 같은 키.
  async function loginKey(id, pw) {
    const enc = new TextEncoder(), salt = enc.encode("medkos-login-v1:" + String(id).trim().toLowerCase());
    const base = await subtle.importKey("raw", enc.encode(String(pw)), "PBKDF2", false, ["deriveBits"]);
    const bits = await subtle.deriveBits({ name: "PBKDF2", salt, iterations: 300000, hash: "SHA-256" }, base, 256);
    return "lk1-" + b64(new Uint8Array(bits)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  /* ───────── 순수 함수: 필기감(2026-11-23 필기 엔진 2 — vNext Phase 2) ─────────
     화면 · 캔버스를 쓰지 않는다 — pipelines/test_ink.py 가 node 로 시험한다. */

  // 1-Euro 필터(Casiez 2012) — 느리게 쓸 때는 떨림을 누르고(차단 주파수 minCut), 빠를수록 차단 주파수를 올려 따라붙는다(+ beta × 빠르기).
  // 두 축에 같은 빠르기(벡터 크기)를 쓴다 — 한글의 꺾임(ㄱ · ㄴ · ㅁ)에서 한 축만 느려져 모서리가 둥글어지지 않게.
  // 좌표는 화면 px, 시간은 ms. 돌려주는 값 [x, y].
  function euroNew(minCut, beta, dCut) { return { minCut: minCut, beta: beta, dCut: dCut || 1, x: null, y: 0, vx: 0, vy: 0, t: 0 }; }
  function euroAlpha(cut, dt) { return 1 / (1 + 1 / (2 * Math.PI * cut * dt)); }
  function euroStep(f, x, y, t) {
    if (f.x == null) { f.x = x; f.y = y; f.vx = f.vy = 0; f.t = t; return [x, y]; }
    let dt = (t - f.t) / 1000;
    if (!(dt > 1 / 480)) dt = 1 / 480;                            // 같은 시각이거나 WebKit 0/역전 타임스탬프 — 점을 잃지 않게 하한
    else if (dt > 0.05) dt = 0.05;                                // 긴 정지 뒤 속도 스파이크 억제
    if (t > f.t) f.t = t;
    const ad = euroAlpha(f.dCut, dt);
    f.vx += ad * ((x - f.x) / dt - f.vx);
    f.vy += ad * ((y - f.y) / dt - f.vy);
    const a = euroAlpha(f.minCut + f.beta * Math.hypot(f.vx, f.vy), dt);
    f.x += a * (x - f.x);
    f.y += a * (y - f.y);
    return [f.x, f.y];
  }

  // 획의 가운데 길을 잘게 나눈 표본 [x, y, w, …] — 이웃한 두 점의 가운데에서 가운데로, 그 사이 점을 당김점으로 하는 곡선(3판과 같은 길).
  // 한 마디(ax,ay → bx,by · 당김점 cx,cy · 굵기 wa → wb)를 step 길이로 나눈다. 첫 점(ax,ay)은 넣지 않는다(앞 마디의 끝과 같다).
  function curveSamples(out, ax, ay, cx, cy, bx, by, wa, wb, step) {
    const len = Math.hypot(cx - ax, cy - ay) + Math.hypot(bx - cx, by - cy);
    const k = Math.max(1, Math.min(64, Math.ceil(len / step)));
    for (let j = 1; j <= k; j++) {
      const t = j / k, u = 1 - t;
      out.push(u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by, wa + (wb - wa) * t);
    }
    return out;
  }
  // 획 전체의 표본. pts = [x, y, p, …], ws = 점마다의 굵기. 쓰는 동안 마디마다 그린 것을 이어 붙인 것과 같은 점들이 나온다.
  function strokeSamples(pts, ws, step, dx, dy) {
    const n = pts.length / 3, out = [];
    dx = dx || 0; dy = dy || 0;
    if (n < 1) return out;
    let ax = pts[0] + dx, ay = pts[1] + dy, wa = ws[0];
    out.push(ax, ay, wa);
    if (n === 1) return out;
    for (let i = 1; i < n - 1; i++) {
      const mx = (pts[i * 3] + pts[i * 3 + 3]) / 2 + dx, my = (pts[i * 3 + 1] + pts[i * 3 + 4]) / 2 + dy, wm = (ws[i] + ws[i + 1]) / 2;
      curveSamples(out, ax, ay, pts[i * 3] + dx, pts[i * 3 + 1] + dy, mx, my, wa, wm, step);
      ax = mx; ay = my; wa = wm;
    }
    const lx = pts[(n - 1) * 3] + dx, ly = pts[(n - 1) * 3 + 1] + dy;
    curveSamples(out, ax, ay, (ax + lx) / 2, (ay + ly) / 2, lx, ly, wa, n === 2 ? ws[1] : ws[n - 1], step);
    return out;
  }
  // 만년필 — 굵기가 변하는 획을 **띠**(왼쪽 가장자리를 따라갔다가 오른쪽 가장자리로 돌아오는 닫힌 도형)와 원으로 바꾼다.
  // 캔버스에서는 이것을 한 길(path)에 담아 **한 번만 채운다**(3판은 마디를 96 조각으로 나눠 조각마다 stroke 를 불렀다).
  //   [0, x, y, r] = 원(획의 양 끝 · 급하게 꺾인 곳)     [2, x0, y0, x1, y1, …] = 띠
  // 마디마다 사다리꼴을 따로 두지 않는 까닭: 맞닿은 변에 가는 실금이 보인다(GPU 가 도형마다 가장자리를 흐리게 그린다).
  // 60도 넘게 꺾이는 곳에서는 띠를 끊고 원으로 잇는다 — 한 띠 안에서 왼쪽 · 오른쪽이 뒤집히면(되짚어 긋는 획) 겹친 곳이 비기 때문이다.
  // 띠와 원은 모두 같은 방향(화면에서 시계 방향)으로 감는다 — nonzero 채우기에서 겹쳐도 구멍이 나지 않는다.
  // 표본 s = [x, y, w, …] (w = 굵기 · 반지름은 w/2).
  function ribbon(s, capStart, capEnd) {
    const n = s.length / 3, out = [];
    if (!n) return out;
    const R = (i) => Math.max(0.2, s[i * 3 + 2] / 2);
    if (capStart !== false) out.push([0, s[0], s[1], R(0)]);
    // 마디의 방향(길이 0 인 마디는 앞 방향을 물려받는다)
    const dx = new Array(n), dy = new Array(n);
    let px = 1, py = 0, any = false;
    for (let i = 1; i < n; i++) {
      let x = s[i * 3] - s[i * 3 - 3], y = s[i * 3 + 1] - s[i * 3 - 2];
      const L = Math.hypot(x, y);
      if (L > 1e-6) { px = x / L; py = y / L; any = true; }
      dx[i] = px; dy[i] = py;
    }
    if (!any) return out;                                          // 점 하나짜리 — 원만
    dx[0] = dx[1]; dy[0] = dy[1];
    let left = [], right = [];
    const edge = (i, ux, uy) => {                                  // 방향 (ux, uy) 의 왼쪽 법선 = (-uy, ux). 띠는 (p - n·r) 쪽으로 갔다가 (p + n·r) 쪽으로 돌아온다
      const r = R(i), x = s[i * 3], y = s[i * 3 + 1];
      left.push(x + uy * r, y - ux * r);
      right.push(x - uy * r, y + ux * r);
    };
    const flush = () => {
      if (left.length >= 4) {
        const poly = [2].concat(left);
        for (let k = right.length - 2; k >= 0; k -= 2) poly.push(right[k], right[k + 1]);
        out.push(poly);
      }
      left = []; right = [];
    };
    edge(0, dx[1], dy[1]);
    for (let i = 1; i < n; i++) {
      const last = i === n - 1;
      const ox = last ? dx[i] : dx[i + 1], oy = last ? dy[i] : dy[i + 1];      // 나가는 방향
      const dot = dx[i] * ox + dy[i] * oy;
      if (!last && dot < 0.5) {                                    // 급한 꺾임 — 들어온 방향으로 띠를 닫고, 원으로 덮고, 나가는 방향으로 새 띠
        edge(i, dx[i], dy[i]); flush();
        out.push([0, s[i * 3], s[i * 3 + 1], R(i)]);
        edge(i, ox, oy);
      } else {                                                     // 완만한 굽이 — 두 방향의 가운데(틈 없이 이어진다)
        let mx = dx[i] + ox, my = dy[i] + oy;
        const L = Math.hypot(mx, my) || 1;
        edge(i, mx / L, my / L);
      }
    }
    flush();
    if (capEnd !== false) out.push([0, s[(n - 1) * 3], s[(n - 1) * 3 + 1], R(n - 1)]);
    return out;
  }
  // 띠의 감는 방향(신발끈 공식) — 화면 좌표(y 가 아래로)에서 시계 방향이면 양수. 시험이 「모두 같은 방향」을 본다.
  function polyTurn(q) {
    let a = 0;
    const m = (q.length - 1) / 2;
    for (let i = 0; i < m; i++) { const j = (i + 1) % m; a += q[1 + i * 2] * q[2 + j * 2] - q[1 + j * 2] * q[2 + i * 2]; }
    return a;
  }
  // 굵기가 한결같은 획인가(볼펜 · 직선) — 그러면 길 하나를 한 번에 긋는다.
  function evenStroke(pts) {
    for (let i = 5; i < pts.length; i += 3) if (pts[i] !== pts[2]) return false;
    return true;
  }
  /* 획 끝 가늘게(2026-11-23) — 펜이 닿는 들머리와 떨어지는 꼬리에서 굵기를 TAPER_MIN 배까지 줄인다. 줄이는 길이는 굵기에 비례하고(3 + 굵기 × 2.5),
     짧은 획(점 · 짧은 삐침)은 길이의 30 % 까지만 — 통째로 가늘어지지 않게. 닫힌 고리(원으로 다듬은 것)와 두 점짜리 직선은 그대로 둔다.
     f(d) = 끝에서 d 만큼 들어온 곳의 배율. 쓰는 동안에는 들머리만 같은 식으로 그리고(taperAt), 펜을 떼면 이 함수로 다시 그린다. */
  const taperLen = (w0) => 3 + w0 * 2.5;
  const taperAt = (d, L) => TAPER_MIN + (1 - TAPER_MIN) * Math.pow(Math.max(0, Math.min(1, d / L)), 0.6);
  function taperWs(pts, ws) {
    const n = pts.length / 3;
    if (n < 3 || !ws || ws.length !== n) return ws;
    if (Math.hypot(pts[(n - 1) * 3] - pts[0], pts[(n - 1) * 3 + 1] - pts[1]) < 0.05) return ws;      // 닫힌 고리
    const len = new Array(n);
    len[0] = 0;
    for (let i = 1; i < n; i++) len[i] = len[i - 1] + Math.hypot(pts[i * 3] - pts[i * 3 - 3], pts[i * 3 + 1] - pts[i * 3 - 2]);
    const total = len[n - 1], L = Math.min(taperLen(ws[0]), total * 0.3);
    if (L < 0.8) return ws;
    return ws.map((w, i) => w * Math.min(taperAt(len[i], L), taperAt(total - len[i], L)));
  }
  /* 끌린 꼬리 · 들머리(2026-11-24 「받침에서 다음 글자로 살짝 이어진다」) — 빨리 쓰면 펜을 떼며(대며) 다음 글자 쪽으로 끌린 구간이 생긴다.
     압력으로 그리면 실처럼 가늘어 안 보이지만 고른 굵기에서는 굵게 남아 글자가 이어져 보인다. 그 구간은 압력이 획의 중앙값보다 훨씬 낮다 —
     양 끝의 압력 낮은 구간이 maxLen(종이 px) · 획 길이의 1/4 안일 때만 잘라 낸다(더 길면 일부러 약하게 그은 선). 멈춘 채 뗀 획은 움직인 거리가 없어 잘리지 않는다.
     rp = 점마다 펜이 준 진짜 압력(펜이 아니면 -1). 돌려주는 값 [남길 첫 점, 남길 끝 점] 또는 null(자를 것 없음). */
  function hookTrim(pts, rp, maxLen, minLen) {
    const n = pts.length / 3;
    if (n < 6 || !rp || rp.length !== n) return null;
    const pos = rp.filter((v) => v > 0).sort((x, y) => x - y);
    if (pos.length < n * 0.6) return null;                        // 압력을 주지 않는 입력(손가락 · 마우스)
    const cut = pos[pos.length >> 1] * HOOK_PR;
    const seg = (i) => Math.hypot(pts[i * 3] - pts[i * 3 - 3], pts[i * 3 + 1] - pts[i * 3 - 2]);   // 점 i-1 → i
    let total = 0;
    for (let i = 1; i < n; i++) total += seg(i);
    const lim = Math.min(maxLen, total * 0.25);
    let e = n - 1, tail = 0;
    while (e > 2 && rp[e] < cut) { tail += seg(e); e--; }
    if (tail < (minLen || 0) || tail > lim) e = n - 1;             // 너무 짧으면 그대로(획이 만나는 자리가 벌어지지 않게) · 길면 일부러 약하게 그은 선이다
    let b = 0, head = 0;
    while (b < e - 2 && rp[b] < cut) { head += seg(b + 1); b++; }
    if (head < (minLen || 0) || head > lim) b = 0;
    return b === 0 && e === n - 1 ? null : [b, e];
  }
  // 형광펜 자동 직선 — 거의 가로로 그은 획이면 평균 높이의 수평선 두 점으로 편다(아니면 null). 글줄에 밑줄 · 칠하기를 반듯하게.
  function straightenH(pts) {
    const n = pts.length / 3;
    if (n < 2) return null;
    const x0 = pts[0], x1 = pts[(n - 1) * 3], dx = Math.abs(x1 - x0);
    if (dx < 24) return null;
    let sum = 0, lo = 1e9, hi = -1e9, back = 0;
    for (let i = 0; i < n; i++) {
      const y = pts[i * 3 + 1];
      sum += y; lo = Math.min(lo, y); hi = Math.max(hi, y);
      if (i && (pts[i * 3] - pts[i * 3 - 3]) * (x1 - x0) < 0) back += Math.abs(pts[i * 3] - pts[i * 3 - 3]);
    }
    if (hi - lo > Math.max(7, dx * 0.07) || back > dx * 0.2) return null;      // 위아래로 흔들렸거나 되돌아간 획은 그대로 둔다
    const y = Math.round(sum / n * 10) / 10;
    return [x0, y, 0.5, x1, y, 0.5];
  }
  // 애플 펜슬 실사용 필압(0.08~0.65)을 자연스러운 굵기 범위(0.12~0.96)로 펴고, 만년필에서는 빠를수록 조금 가늘어지게 한다.
  function penPressure(rawP, prevP, speed, fountain) {
    let target = 0.5;
    if (rawP > 0) {
      const norm = Math.min(1, rawP / 0.62);
      target = Math.min(1, Math.max(0.12, 0.08 + 0.88 * Math.pow(norm, 0.82)));
    }
    if (fountain && speed > 0) target *= Math.max(0.84, 1 - Math.min(0.16, speed * 0.09));
    target = Math.max(0.1, Math.min(1, target));
    return prevP != null ? prevP * 0.35 + target * 0.65 : target;
  }
  function ptSegDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    if (!L2) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
  // Ramer-Douglas-Peucker 폴리라인 단순화 — 꼭짓점 인덱스 배열 반환(스마트 도형 판별용)
  function rdp(pts, eps) {
    const n = pts.length / 3;
    if (n <= 1) return n ? [0] : [];
    if (n === 2) return [0, 1];
    const keep = new Uint8Array(n);
    keep[0] = 1; keep[n - 1] = 1;
    const stack = [[0, n - 1]];
    while (stack.length) {
      const seg = stack.pop(), i0 = seg[0], i1 = seg[1];
      if (i1 - i0 < 2) continue;
      let maxD = -1, idx = -1;
      const ax = pts[i0 * 3], ay = pts[i0 * 3 + 1], bx = pts[i1 * 3], by = pts[i1 * 3 + 1];
      for (let i = i0 + 1; i < i1; i++) {
        const d = ptSegDist(pts[i * 3], pts[i * 3 + 1], ax, ay, bx, by);
        if (d > maxD) { maxD = d; idx = i; }
      }
      if (maxD > eps && idx > i0 && idx < i1) {
        keep[idx] = 1;
        stack.push([i0, idx], [idx, i1]);
      }
    }
    const out = [];
    for (let i = 0; i < n; i++) if (keep[i]) out.push(i);
    return out;
  }
  const r2 = (v) => Math.round(v * 100) / 100;
  // 스마트 도형 인식(원/타원 · 사각형 · 삼각형 · 화살표) — 맞으면 { kind, pts }, 아니면 null.
  function detectShape(pts, travel) {
    const loop = loopShape(pts, travel);
    if (loop) return { kind: "circle", pts: loop };
    const n = pts.length / 3;
    if (n < 4) return null;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const x = pts[i * 3], y = pts[i * 3 + 1];
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const w = x1 - x0, h = y1 - y0, big = Math.max(w, h);
    const gap = Math.hypot(pts[(n - 1) * 3] - pts[0], pts[(n - 1) * 3 + 1] - pts[1]);
    if (n >= 6 && big >= 18 && Math.min(w, h) >= big * 0.2 && gap <= big * 0.38 && travel >= big * 2.2 && travel <= big * 5.2) {
      const idx = rdp(pts, big * 0.085);
      let vs = idx.map((i) => [pts[i * 3], pts[i * 3 + 1]]);
      if (vs.length > 1 && Math.hypot(vs[vs.length - 1][0] - vs[0][0], vs[vs.length - 1][1] - vs[0][1]) <= Math.max(big * 0.38, 12)) vs.pop();
      let changed = true;
      while (changed && vs.length > 3) {
        changed = false;
        for (let i = 0; i < vs.length; i++) {
          const j = (i + 1) % vs.length;
          if (Math.hypot(vs[j][0] - vs[i][0], vs[j][1] - vs[i][1]) < big * 0.14) {
            vs.splice(j, 1); changed = true; break;
          }
        }
        if (changed) continue;
        for (let i = 0; i < vs.length; i++) {
          const p = vs[(i - 1 + vs.length) % vs.length], c = vs[i], q = vs[(i + 1) % vs.length];
          if (ptSegDist(c[0], c[1], p[0], p[1], q[0], q[1]) < big * 0.07) {
            vs.splice(i, 1); changed = true; break;
          }
        }
      }
      if (vs.length === 4) {
        const edges = [], lens = [];
        for (let i = 0; i < 4; i++) {
          const a = vs[i], b = vs[(i + 1) % 4], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
          if (L < big * 0.18) { lens.length = 0; break; }
          edges.push([dx / L, dy / L]); lens.push(L);
        }
        if (lens.length === 4) {
          const right = edges.every((e, i) => {
            const p = edges[(i + 3) % 4];
            return Math.abs(e[0] * p[0] + e[1] * p[1]) < 0.45;
          });
          const opp = Math.min(lens[0], lens[2]) / Math.max(lens[0], lens[2]) > 0.65 && Math.min(lens[1], lens[3]) / Math.max(lens[1], lens[3]) > 0.65;
          if (right && opp) {
            let ang = Math.atan2(edges[0][1] - edges[2][1], edges[0][0] - edges[2][0]);
            const snap = Math.round(ang / (Math.PI / 2)) * (Math.PI / 2);
            if (Math.abs(ang - snap) < 0.21) {
              return { kind: "rect", pts: [r2(x0), r2(y0), 0.5, r2(x1), r2(y0), 0.5, r2(x1), r2(y1), 0.5, r2(x0), r2(y1), 0.5, r2(x0), r2(y0), 0.5] };
            }
            const ux = Math.cos(ang), uy = Math.sin(ang);
            let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
            for (let i = 0; i < n; i++) {
              const x = pts[i * 3], y = pts[i * 3 + 1], u = x * ux + y * uy, v = -x * uy + y * ux;
              u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
            }
            const P = (u, v) => [r2(u * ux - v * uy), r2(u * uy + v * ux)];
            const c0 = P(u0, v0), c1 = P(u1, v0), c2 = P(u1, v1), c3 = P(u0, v1);
            return { kind: "rect", pts: [c0[0], c0[1], 0.5, c1[0], c1[1], 0.5, c2[0], c2[1], 0.5, c3[0], c3[1], 0.5, c0[0], c0[1], 0.5] };
          }
        }
      } else if (vs.length === 3) {
        const edges = [], lens = [];
        for (let i = 0; i < 3; i++) {
          const a = vs[i], b = vs[(i + 1) % 3], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
          if (L < big * 0.22) { lens.length = 0; break; }
          edges.push([dx / L, dy / L]); lens.push(L);
        }
        if (lens.length === 3) {
          const ok = edges.every((e, i) => {
            const p = edges[(i + 2) % 3], dot = -(p[0] * e[0] + p[1] * e[1]);
            return dot > -0.77 && dot < 0.94;
          });
          if (ok) {
            return { kind: "tri", pts: [r2(vs[0][0]), r2(vs[0][1]), 0.5, r2(vs[1][0]), r2(vs[1][1]), 0.5, r2(vs[2][0]), r2(vs[2][1]), 0.5, r2(vs[0][0]), r2(vs[0][1]), 0.5] };
          }
        }
      }
    }
    // 화살표: 긴 직선 축(A → B) 뒤 촉 날개(B → C)가 되돌아오는 한 획
    if (travel >= 32) {
      const idx = rdp(pts, Math.max(3, travel * 0.04));
      if (idx.length >= 3 && idx.length <= 5) {
        const i0 = idx[0], i1 = idx[1], i2 = idx[2];
        const ax = pts[i0 * 3], ay = pts[i0 * 3 + 1], bx = pts[i1 * 3], by = pts[i1 * 3 + 1], cx = pts[i2 * 3], cy = pts[i2 * 3 + 1];
        const sdx = bx - ax, sdy = by - ay, sLen = Math.hypot(sdx, sdy);
        const wdx = cx - bx, wdy = cy - by, wLen = Math.hypot(wdx, wdy);
        if (sLen >= 24 && wLen >= Math.max(6, sLen * 0.1) && wLen <= sLen * 0.48 && sLen >= wLen * 2.0) {
          let maxDev = 0;
          for (let i = i0; i <= i1; i++) maxDev = Math.max(maxDev, ptSegDist(pts[i * 3], pts[i * 3 + 1], ax, ay, bx, by));
          const dot = (sdx / sLen) * (wdx / wLen) + (sdy / sLen) * (wdy / wLen);
          let tipFar = 0;
          for (let k = 2; k < idx.length; k++) {
            const p = idx[k];
            tipFar = Math.max(tipFar, Math.hypot(pts[p * 3] - bx, pts[p * 3 + 1] - by));
          }
          if (maxDev <= sLen * 0.12 && dot >= -0.96 && dot <= -0.3 && tipFar <= sLen * 0.52) {
            let ang = Math.atan2(sdy, sdx);
            const snap45 = Math.round(ang / (Math.PI / 4)) * (Math.PI / 4);
            if (Math.abs(ang - snap45) < 0.105) ang = snap45;
            const tx = ax + Math.cos(ang) * sLen, ty = ay + Math.sin(ang) * sLen;
            const hl = Math.max(8, Math.min(24, wLen, sLen * 0.25)), ha = 0.49;
            const b1x = tx - Math.cos(ang - ha) * hl, b1y = ty - Math.sin(ang - ha) * hl;
            const b2x = tx - Math.cos(ang + ha) * hl, b2y = ty - Math.sin(ang + ha) * hl;
            return { kind: "arrow", pts: [r2(ax), r2(ay), 0.5, r2(tx), r2(ty), 0.5, r2(b1x), r2(b1y), 0.5, r2(tx), r2(ty), 0.5, r2(b2x), r2(b2y), 0.5] };
          }
        }
      }
    }
    return null;
  }
  // 부분 지우개 — 획을 원(cx, cy, r)과 겹치는 구간만 도려내어 남은 조각 배열([pts1, …])을 돌려준다. 안 닿으면 null.
  function splitStrokeByCircle(pts, cx, cy, r) {
    const n = (pts || []).length / 3;
    if (!n) return null;
    if (n === 1) return Math.hypot(pts[0] - cx, pts[1] - cy) <= r ? [] : null;
    let hit = false;
    for (let i = 0; i < n - 1; i++) {
      if (ptSegDist(cx, cy, pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 3], pts[i * 3 + 4]) <= r) { hit = true; break; }
    }
    if (!hit) return null;
    const out = [];
    let cur = null;
    const addPt = (x, y, p) => {
      const rx = r2(x), ry = r2(y);
      if (!cur) cur = [rx, ry, p];
      else {
        const lx = cur[cur.length - 3], ly = cur[cur.length - 2];
        if (Math.hypot(rx - lx, ry - ly) >= 0.05) cur.push(rx, ry, p);
      }
    };
    const flush = () => {
      if (!cur || cur.length < 6) { cur = null; return; }
      let len = 0;
      for (let i = 3; i < cur.length; i += 3) len += Math.hypot(cur[i] - cur[i - 3], cur[i + 1] - cur[i - 2]);
      if (len >= 0.8) out.push(cur);
      cur = null;
    };
    for (let i = 0; i < n - 1; i++) {
      const ax = pts[i * 3], ay = pts[i * 3 + 1], pa = pts[i * 3 + 2];
      const bx = pts[i * 3 + 3], by = pts[i * 3 + 4], pb = pts[i * 3 + 5];
      const fx = ax - cx, fy = ay - cy, dx = bx - ax, dy = by - ay, a = dx * dx + dy * dy;
      if (a < 1e-9) {
        if (fx * fx + fy * fy <= r * r) flush(); else addPt(ax, ay, pa);
        continue;
      }
      const b = 2 * (fx * dx + fy * dy), c = fx * fx + fy * fy - r * r, disc = b * b - 4 * a * c;
      if (disc <= 0) {
        addPt(ax, ay, pa); addPt(bx, by, pb);
        continue;
      }
      const sd = Math.sqrt(disc), t0 = (-b - sd) / (2 * a), t1 = (-b + sd) / (2 * a);
      if (t0 >= 1 || t1 <= 0) { addPt(ax, ay, pa); addPt(bx, by, pb); continue; }
      if (t0 > 1e-4) {
        addPt(ax, ay, pa);
        addPt(ax + dx * t0, ay + dy * t0, pa + (pb - pa) * t0);
      }
      flush();
      if (t1 < 1 - 1e-4) {
        addPt(ax + dx * t1, ay + dy * t1, pa + (pb - pa) * t1);
        addPt(bx, by, pb);
      }
    }
    flush();
    return out;
  }
  function segsNear(ax, ay, bx, by, cx, cy, dx, dy, tol) {
    if (ptSegDist(ax, ay, cx, cy, dx, dy) <= tol || ptSegDist(bx, by, cx, cy, dx, dy) <= tol
        || ptSegDist(cx, cy, ax, ay, bx, by) <= tol || ptSegDist(dx, dy, ax, ay, bx, by) <= tol) return true;
    const cross = (p1x, p1y, p2x, p2y, p3x, p3y) => (p2x - p1x) * (p3y - p1y) - (p2y - p1y) * (p3x - p1x);
    const d1 = cross(ax, ay, bx, by, cx, cy), d2 = cross(ax, ay, bx, by, dx, dy);
    const d3 = cross(cx, cy, dx, dy, ax, ay), d4 = cross(cx, cy, dx, dy, bx, by);
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
  }
  // 선분 (ax, ay) → (bx, by) 경로로 지우개가 훑은 획을 한 번에 분할한다 — 닿지 않으면 null(DOM/할당 없음).
  function splitStrokeByCapsule(pts, ax, ay, bx, by, r) {
    const n = (pts || []).length / 3;
    if (!n) return null;
    if (ax === bx && ay === by) return splitStrokeByCircle(pts, bx, by, r);
    if (n === 1) return ptSegDist(pts[0], pts[1], ax, ay, bx, by) <= r ? [] : null;
    let hit = false;
    for (let i = 0; i < n - 1; i++) {
      if (segsNear(ax, ay, bx, by, pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 3], pts[i * 3 + 4], r)) { hit = true; break; }
    }
    if (!hit) return null;
    const dist = Math.hypot(bx - ax, by - ay), steps = Math.max(1, Math.min(256, Math.ceil(dist / Math.max(1, r * 0.55))));
    let cur = [pts], changed = false;
    for (let k = 1; k <= steps && cur.length; k++) {
      const ex = ax + (bx - ax) * k / steps, ey = ay + (by - ay) * k / steps;
      const next = [];
      for (let j = 0; j < cur.length; j++) {
        const res = splitStrokeByCircle(cur[j], ex, ey, r);
        if (res === null) next.push(cur[j]);
        else { changed = true; for (let m = 0; m < res.length; m++) next.push(res[m]); }
      }
      cur = next;
    }
    return changed ? cur : null;
  }
  // 예측 점 필터 — 마지막 획 방향에서 크게 벗어나면(꺾임/원호 바깥) 예측 꼬리를 그리지 않고, 상한 거리 안에서만 1점만 취한다.
  function pickPrediction(pts, tip, cand, ox, oy, maxDist) {
    if (!tip || !cand || !(maxDist > 0)) return null;
    const dx = cand[0] - tip[0], dy = cand[1] - tip[1], dist = Math.hypot(dx, dy);
    if (!(dist > 0.25)) return null;
    const n = pts ? pts.length : 0;
    if (n >= 3) {
      const k = n >= 6 ? n - 6 : 0;
      const vx = tip[0] - (pts[k] + (ox || 0)), vy = tip[1] - (pts[k + 1] + (oy || 0)), vLen = Math.hypot(vx, vy);
      if (vLen > 0.5 && (vx * dx + vy * dy) / (vLen * dist) < 0.75) return null;
    }
    return dist > maxDist ? [tip[0] + dx * maxDist / dist, tip[1] + dy * maxDist / dist] : [cand[0], cand[1]];
  }
  // 곡선형 하드웨어 예측 체인(v55) — Apple Pencil getPredictedEvents() 최대 4점을 누적 길이(maxTotal)와
  // 방향 정합성 안에서 이어 펜촉 추종 지연을 상쇄한다. 저필압 리프트오프(lastPress < minPress)에서는 즉시 끈다.
  function pickPredictedChain(pts, tip, cands, ox, oy, maxTotal, minPress, lastPress) {
    if (!tip || !Array.isArray(cands) || !cands.length || !(maxTotal > 0)) return [];
    if (lastPress != null && lastPress >= 0 && lastPress < (minPress || 0)) return [];
    let vx = 0, vy = 0, hasDir = false;
    const n = pts ? pts.length : 0;
    if (n >= 3) {
      const k = n >= 6 ? n - 6 : 0;
      vx = tip[0] - (pts[k] + (ox || 0)); vy = tip[1] - (pts[k + 1] + (oy || 0));
      const L = Math.hypot(vx, vy);
      if (L > 0.4) { vx /= L; vy /= L; hasDir = true; }
    }
    const out = [];
    let px = tip[0], py = tip[1], used = 0;
    for (let i = 0; i < cands.length && out.length < 4; i++) {
      const c = cands[i];
      if (!c) continue;
      const dx = c[0] - px, dy = c[1] - py, dist = Math.hypot(dx, dy);
      if (!(dist > 0.3)) continue;
      const ux = dx / dist, uy = dy / dist;
      if (hasDir && vx * ux + vy * uy < (out.length ? 0.75 : 0.72)) break;
      const rem = maxTotal - used;
      if (rem <= 0.25) break;
      if (dist >= rem) {
        out.push([px + ux * rem, py + uy * rem]);
        break;
      }
      out.push([c[0], c[1]]);
      px = c[0]; py = c[1]; vx = ux; vy = uy; hasDir = true; used += dist;
    }
    return out;
  }
  // pointerup 끝점 스냅 가드 — 저필압 리프트오프 · 급꺾임 · 과대 점프(당겨져 뭉개짐)를 차단한다.
  function shouldSnapEnd(pts, rp, nx, ny, maxSnap, minDist) {
    const n = (pts || []).length / 3;
    if (n < 1) return false;
    const lx = pts[(n - 1) * 3], ly = pts[(n - 1) * 3 + 1];
    const dx = nx - lx, dy = ny - ly, dist = Math.hypot(dx, dy);
    if (!(dist >= minDist && dist <= maxSnap)) return false;
    const pos = (rp || []).filter((v) => v > 0).sort((a, b) => a - b);
    if (pos.length >= 2) {
      const lastP = rp[rp.length - 1], med = pos[pos.length >> 1];
      if (lastP >= 0 && (lastP < 0.09 || lastP < med * 0.45)) return false;
    }
    if (n >= 2) {
      const px = lx - pts[(n - 2) * 3], py = ly - pts[(n - 2) * 3 + 1], pLen = Math.hypot(px, py);
      if (pLen > 0.4 && (px * dx + py * dy) / (pLen * dist) < 0.5) return false;
    }
    return true;
  }
  function pointInPoly(x, y, poly) {
    const m = (poly || []).length / 2;
    if (m < 3) return false;
    let inside = false;
    for (let i = 0, j = m - 1; i < m; j = i++) {
      const xi = poly[i * 2], yi = poly[i * 2 + 1], xj = poly[j * 2], yj = poly[j * 2 + 1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-12) + xi)) inside = !inside;
    }
    return inside;
  }
  // 올가미 다각형(poly = [x0, y0, …]) 안에 들어온 획 id 목록
  function strokesInLasso(items, poly) {
    if (!poly || poly.length < 6) return [];
    let px0 = 1e9, py0 = 1e9, px1 = -1e9, py1 = -1e9;
    for (let i = 0; i < poly.length; i += 2) {
      px0 = Math.min(px0, poly[i]); px1 = Math.max(px1, poly[i]);
      py0 = Math.min(py0, poly[i + 1]); py1 = Math.max(py1, poly[i + 1]);
    }
    const out = [];
    for (let k = 0; k < items.length; k++) {
      const it = items[k], ox = it.ox || 0, oy = it.oy || 0;
      if (it.x1 + ox < px0 || it.x0 + ox > px1 || it.y1 + oy < py0 || it.y0 + oy > py1) continue;
      const pts = it.pts, n = pts.length / 3;
      let hits = 0;
      for (let i = 0; i < n; i++) if (pointInPoly(pts[i * 3] + ox, pts[i * 3 + 1] + oy, poly)) hits++;
      if ((n <= 3 && hits >= 1) || (n > 3 && hits / n >= 0.4)) out.push(it.id);
    }
    return out;
  }
  function transformPts(pts, dx, dy, sx, sy, cx, cy) {
    sx = sx == null ? 1 : sx; sy = sy == null ? 1 : sy; cx = cx || 0; cy = cy || 0; dx = dx || 0; dy = dy || 0;
    const out = [];
    for (let i = 0; i < pts.length; i += 3) {
      out.push(r2(cx + (pts[i] - cx) * sx + dx), r2(cy + (pts[i + 1] - cy) * sy + dy), pts[i + 2]);
    }
    return out;
  }
  // 쓱쓱 문질러 지우기 감지(v57) — 5획(급반전 ≥ 4회) 이상 조밀하게 왕복 문질렀을 때만 지운다. 흘려 쓴 한글(ㄹ·ㅁ·ㅂ) · 원 · 직선은 제외.
  function isScribble(pts, travel) {
    const n = (pts || []).length / 3;
    if (n < 10 || !travel || travel < 120) return false;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const sm = [pts[0], pts[1]];
    for (let i = 0; i < n; i++) {
      const x = pts[i * 3], y = pts[i * 3 + 1];
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      if (Math.hypot(x - sm[sm.length - 2], y - sm[sm.length - 1]) >= 5) sm.push(x, y);
    }
    const w = x1 - x0, h = y1 - y0, big = Math.max(w, h), diag = Math.hypot(w, h);
    if (big < 20 || travel < Math.max(120, diag * 3.9)) return false;
    let pvx = 0, pvy = 0, hasPrev = false, rev = 0, leg = 0;
    for (let i = 2; i < sm.length; i += 2) {
      const dx = sm[i] - sm[i - 2], dy = sm[i + 1] - sm[i - 1], L = Math.hypot(dx, dy);
      if (L < 1) continue;
      leg += L;
      const ux = dx / L, uy = dy / L;
      if (hasPrev && ux * pvx + uy * pvy < -0.72) {
        if (leg >= 10 && leg <= 180) rev++;
        leg = 0;
      }
      pvx = ux; pvy = uy; hasPrev = true;
    }
    return rev >= 4;
  }
  // 획 매끄럽게(v57) — 시작·끝점과 급한 꺾임(자음·모음 각진 모서리)은 고정한 채 중간 미세 떨림(울퉁불퉁)만 다듬는다.
  function smoothStroke(pts, level) {
    const passes = level === 2 ? 5 : (level === 1 ? 2 : 0), n = (pts || []).length / 3;
    if (!passes || n < 4) return pts;
    const arc = new Array(n);
    arc[0] = 0;
    for (let i = 1; i < n; i++) arc[i] = arc[i - 1] + Math.hypot(pts[i * 3] - pts[i * 3 - 3], pts[i * 3 + 1] - pts[i * 3 - 2]);
    const total = arc[n - 1];
    if (!(total > 2)) return pts;
    const win = Math.max(3.5, Math.min(8, total * 0.12)), cosLim = level === 2 ? 0.25 : 0.42;
    const pin = new Uint8Array(n);
    pin[0] = 1; pin[n - 1] = 1;
    for (let i = 1; i < n - 1; i++) {
      let a = i - 1, b = i + 1;
      while (a > 0 && arc[i] - arc[a] < win) a--;
      while (b < n - 1 && arc[b] - arc[i] < win) b++;
      const vx1 = pts[i * 3] - pts[a * 3], vy1 = pts[i * 3 + 1] - pts[a * 3 + 1], L1 = Math.hypot(vx1, vy1);
      const vx2 = pts[b * 3] - pts[i * 3], vy2 = pts[b * 3 + 1] - pts[i * 3 + 1], L2 = Math.hypot(vx2, vy2);
      if (L1 > 0.5 && L2 > 0.5 && (vx1 * vx2 + vy1 * vy2) / (L1 * L2) < cosLim) pin[i] = 1;
    }
    let cur = pts.slice(), nxt = pts.slice();
    for (let p = 0; p < passes; p++) {
      for (let i = 1; i < n - 1; i++) {
        if (pin[i]) continue;
        nxt[i * 3] = cur[i * 3 - 3] * 0.25 + cur[i * 3] * 0.5 + cur[i * 3 + 3] * 0.25;
        nxt[i * 3 + 1] = cur[i * 3 - 2] * 0.25 + cur[i * 3 + 1] * 0.5 + cur[i * 3 + 4] * 0.25;
      }
      const tmp = cur; cur = nxt; nxt = tmp;
    }
    return cur;
  }
  // 되돌리기 · 다시실행의 한 걸음 — doc 을 고치고 **그 반대 걸음**을 돌려준다(되돌리기 더미 ↔ 다시실행 더미가 서로 주고받는다).
  //   { add: sid } = 그 획을 뺀다(묘비를 남긴다) → { put: 획 }      { put: 획 } = 그 획을 새 id 로 넣는다 → { add: 새 sid }
  //   { batch: […] } = 부분 지우기 · 올가미 · 쓱쓱 지우기를 한 걸음으로 묶어 되돌린다.
  // 지운 획을 되살릴 때 새 id 를 쓰는 것은 옛 id 에 묘비가 있어서다(다른 기기와 합칠 때 되살아난 획이 다시 지워지지 않게).
  function histApply(doc, op, newId, now) {
    if (op && Array.isArray(op.batch)) {
      const inv = [];
      for (let i = 0; i < op.batch.length; i++) {
        const r = histApply(doc, op.batch[i], newId, now);
        if (r) inv.push(r);
      }
      return inv.length ? { batch: inv.reverse() } : null;
    }
    if (op && op.add) {
      const s = doc.s[op.add];
      if (!s) return null;
      delete doc.s[op.add];
      doc.g[op.add] = now || new Date().toISOString();
      return { put: s, was: op.add };
    }
    if (op && op.put) {
      const sid = newId();
      doc.s[sid] = op.put;
      return { add: sid };
    }
    return null;
  }

  const core = { W, pack, unpack, mergeDocs, sameDoc, emptyDoc, normDoc, countStrokes, seal, unseal, loginKey, snapOf, snapStale, changedParts, sigOf,
                 euroNew, euroStep, curveSamples, strokeSamples, ribbon, polyTurn, evenStroke, straightenH, hookTrim, loopShape, taperWs, histApply,
                 penPressure, rdp, detectShape, splitStrokeByCircle, splitStrokeByCapsule, segsNear, pickPrediction, pickPredictedChain, shouldSnapEnd,
                 pointInPoly, strokesInLasso, transformPts, isScribble, smoothStroke, COLORS, HLS, EURO, EURO_PEN, PT_GAP, TIP_AHEAD_MS, PRED_MAX, PRED_CHAIN_MAX };
  if (typeof document === "undefined") return core;          // node 시험 — 아래는 화면이 있을 때만
  // 곁 화면(유전체학)에서 읽혔다 — <script src="ink.js" data-ink-host="genomics">. 앱(index.html)에서는 빈 값이다.
  const HOST = (document.currentScript && document.currentScript.getAttribute("data-ink-host")) || "";

  /* ───────── 기기 저장소(IndexedDB · 없으면 메모리) ───────── */
  const SNAP_KEY = "medkos_ink_snap";                         // { 정리본 id: 필기본이 뜬 판의 지문 } — 목록에서 「원본 갱신됨」을 바로 보인다
  const IDX_KEY = "medkos_ink_idx";                           // { "exam:id": 획 수 } — 오답노트 목록의 단추에 바로 쓴다
  const mem = {};
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res) => {
      try {
        const rq = indexedDB.open("medkos_ink", 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore("docs", { keyPath: "k" });
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => res(null);
      } catch (e) { res(null); }
    });
    return dbp;
  }
  function tx(mode, fn) {
    return db().then((d) => new Promise((res) => {
      if (!d) return res(null);
      try {
        const t = d.transaction("docs", mode), rq = fn(t.objectStore("docs"));
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => res(null);
      } catch (e) { res(null); }
    }));
  }
  const keyOf = (exam, id) => exam + ":" + id;
  const EXAMS = ["kmle", "usmle", "imaging", "variant", "concept"];      // 문항 넷 + 개념 정리본
  /* 곁 화면의 글(2026-12-09 유전체학의 장 · 열린 문제 스레드) — 문항 · 정리본과 달리 엔진이 글을 갖고 있지 않다. 그 화면이 공급자를 건다:
       MEDKOS_INK.sources.genomics = { paper(box, id) → box 안에 <article>(바로 아래 자식마다 data-bk = 덩이 이름표) · title(id) · has(id) }
       같은 자리에 2026-12-11 구조화학(structbio)이 붙었다 — 공급자는 docs/structbio-ink.js
     종류와 id 꼴은 여기와 functions/api/ink.js 두 곳에 같이 적는다(서버는 모르는 종류 · 꼴을 400 으로 돌려보낸다).
     정리본과 다른 점: 판을 떠 두지 않는다(doc.n 없음) — 늘 지금 글 위에 쓰고, 덩이 이름표가 자리를 지킨다(스레드는 차례가 뒤에 붙어 자란다). */
  const DOCS = {
    genomics: { re: /^genomics-(ch|p)\d{2}$/, name: "유전체학", href: (id) => "genomics.html?ink=1#" + id,
                label: (id) => (/-ch\d/.test(id) ? Number(id.slice(-2)) + "장" : "열린 문제 스레드 " + Number(id.slice(-2))) },
    structbio: { re: /^sb-(mod|case)-\d{2}$|^sb-run-\d{4}-\d{4}$/, name: "구조화학", href: (id) => "structbio.html?ink=1#" + id,
                 label: (id) => (/^sb-mod/.test(id) ? Number(id.slice(-2)) + "단계 학습 모듈" : /^sb-case/.test(id) ? "임상 케이스 " + Number(id.slice(-2)) : "실행 로그 " + id.slice(7)) },
  };
  const DOC_EXAMS = Object.keys(DOCS), SOURCES = {};
  const docSrc = (exam, id) => (DOCS[exam] && DOCS[exam].re.test(String(id)) && SOURCES[exam]) || null;
  function docTitle(exam, id) {
    const s = SOURCES[exam];
    try { if (s && typeof s.title === "function" && s.title(id)) return String(s.title(id)); } catch (e) { /* 아래 이름으로 */ }
    return DOCS[exam].re.test(String(id)) ? DOCS[exam].label(id) : String(id);
  }
  const fid = (id) => String(id).replace(/#/g, "--");                     // 서버 파일 이름(변형 문항 id 의 # → --)
  const unfid = (exam, f) => (exam === "variant" ? String(f).replace(/--(v\d+)$/, "#$1") : f);
  async function loadRec(exam, id) {
    const k = keyOf(exam, id);
    const r = (await tx("readonly", (s) => s.get(k))) || mem[k];
    return r ? Object.assign(r, { doc: normDoc(r.doc) }) : { k, exam, id, doc: emptyDoc(), sha: null, dirty: false };
  }
  async function saveRec(rec) {
    mem[rec.k] = rec;
    await tx("readwrite", (s) => s.put({ k: rec.k, exam: rec.exam, id: rec.id, doc: rec.doc, sha: rec.sha || null, dirty: !!rec.dirty, locked: !!rec.locked }));
    const idx = loadIdx(), n = countStrokes(rec.doc);
    if (n) idx[rec.k] = n; else delete idx[rec.k];
    try { localStorage.setItem(IDX_KEY, JSON.stringify(idx)); } catch (e) { /* 꽉 참 — 단추의 획 수만 못 쓴다 */ }
    if (rec.exam === "concept") {
      const sx = loadSnapIdx();
      if (rec.doc.n) sx[rec.id] = rec.doc.n.hash; else delete sx[rec.id];
      try { localStorage.setItem(SNAP_KEY, JSON.stringify(sx)); } catch (e) { /* 위와 같다 */ }
    }
  }
  function loadSnapIdx() { try { return JSON.parse(localStorage.getItem(SNAP_KEY) || "{}") || {}; } catch (e) { return {}; } }
  async function allRecs() { return (await tx("readonly", (s) => s.getAll())) || Object.keys(mem).map((k) => mem[k]); }
  function loadIdx() { try { return JSON.parse(localStorage.getItem(IDX_KEY) || "{}") || {}; } catch (e) { return {}; } }

  /* ───────── 동기화(/api/ink) ───────── */
  const NET = { url: (window.MEDKOS_API_BASE || "") + "api/ink", available: null, remote: {}, remoteAt: {}, old: {} };
  // 서버 함수가 아직 옛 판이라 이 종류(곁 화면의 글)를 모른다(400) — 그 종류만 기기에 두고 10분 뒤 다시 묻는다. 다른 필기의 동기화는 그대로 돈다.
  const serverOld = (exam) => Date.now() - (NET.old[exam] || 0) < 600000;
  function pass() {
    if (typeof MEDKOS_SYNC === "object") return MEDKOS_SYNC.get();
    try { return (localStorage.getItem("medkos_sync_key") || "").trim(); } catch (e) { return ""; }
  }
  function headers() { const h = { "content-type": "application/json" }; const k = pass(); if (k) h["x-sync-key"] = k; return h; }
  function device() { try { return localStorage.getItem("medkos_device") || "web"; } catch (e) { return "web"; } }
  function canSync() { return !!subtle && !!pass() && NET.available !== false && location.protocol !== "file:" && navigator.onLine !== false; }
  function noServer(status) { return status === 404 || status === 405 || status === 501; }

  async function pull(exam, id) {
    const r = await fetch(`${NET.url}?exam=${encodeURIComponent(exam)}&id=${encodeURIComponent(fid(id))}`, { headers: headers() });
    const ct = r.headers.get("content-type") || "";
    if (r.status === 404 && ct.indexOf("json") >= 0) { NET.available = true; return null; }     // 서버는 있고 이 문항 필기가 없다
    if (noServer(r.status)) { NET.available = false; return null; }
    if (r.status === 400 && DOCS[exam]) { NET.old[exam] = Date.now(); return null; }
    if (!r.ok) throw new Error(r.status === 401 ? "동기화 키가 맞지 않습니다" : "받기 실패 " + r.status);
    NET.available = true;
    return r.json();
  }
  // 서버 것을 받아 합치고, 달라진 것이 있으면 올린다. 반환: "ok" | "local"(올릴 수 없음) | "locked"(다른 키) | "error"
  async function syncRec(rec, onMerged) {
    if (!canSync()) return "local";
    if (serverOld(rec.exam)) return "local";
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const remote = await pull(rec.exam, rec.id);
        if (NET.available === false || serverOld(rec.exam)) return "local";
        if (remote && remote.sha !== rec.sha) {
          let theirs;
          try { theirs = await unseal(remote.env, pass()); }
          catch (e) { rec.locked = true; await saveRec(rec); return "locked"; }
          const merged = mergeDocs(rec.doc, theirs);
          const changed = !sameDoc(merged, rec.doc);
          rec.dirty = !sameDoc(merged, theirs);
          rec.doc = merged; rec.sha = remote.sha; rec.locked = false;
          await saveRec(rec);
          if (changed && onMerged) onMerged();
        } else if (!remote) { rec.sha = null; rec.dirty = countStrokes(rec.doc) > 0 || Object.keys(rec.doc.g).length > 0; }
        if (!rec.dirty) return "ok";
        const sent = JSON.stringify(rec.doc);
        const r = await fetch(NET.url, {
          method: "POST", headers: headers(),
          body: JSON.stringify({ exam: rec.exam, id: fid(rec.id), sha: rec.sha, env: await seal(rec.doc, pass()), device: device() }),
        });
        if (noServer(r.status)) { NET.available = false; return "local"; }
        if (r.status === 409) continue;                                   // 다른 기기가 먼저 올렸다 → 다시 받아 합친다
        if (!r.ok) throw new Error(r.status === 401 ? "동기화 키가 맞지 않습니다" : "올리기 실패 " + r.status);
        const out = await r.json();
        rec.sha = out.sha || rec.sha;
        rec.dirty = JSON.stringify(rec.doc) !== sent;                     // 올리는 사이에 더 썼으면 아직 남았다
        await saveRec(rec);
        (NET.remote[rec.exam] = NET.remote[rec.exam] || {})[fid(rec.id)] = rec.sha;
        return "ok";
      }
      return "error";
    } catch (e) { NET.lastError = String((e && e.message) || e); return "error"; }
  }
  // 올리지 못한 필기를 모두 올린다(앱을 열 때 · 다시 연결됐을 때).
  let flushing = false;
  async function flushAll() {
    if (flushing || !canSync()) return;
    flushing = true;
    try {
      const recs = await allRecs();
      for (const r of recs) {
        if (!r || !r.dirty || r.locked || (UI.rec && UI.rec.k === r.k)) continue;
        r.doc = normDoc(r.doc);
        await syncRec(r);
        if (NET.available === false) break;
      }
    } finally { flushing = false; }
  }
  // 다른 기기에서 쓴 필기가 있는 문항(목록의 ☁ 표시). 1분에 한 번만 묻는다.
  async function refreshRemote(exam) {
    if (!canSync() || Date.now() - (NET.remoteAt[exam] || 0) < 60000) return NET.remote[exam] || {};
    NET.remoteAt[exam] = Date.now();
    try {
      const r = await fetch(`${NET.url}?exam=${encodeURIComponent(exam)}`, { headers: headers() });
      if (noServer(r.status)) { NET.available = false; return {}; }
      if (r.ok) { NET.available = true; NET.remote[exam] = (await r.json()).files || {}; }
    } catch (e) { /* 오프라인 — 목록 표시만 못 한다 */ }
    return NET.remote[exam] || {};
  }

  /* ───────── 화면 ───────── */
  const UI = {
    el: null, rec: null, rt: {}, geo: {}, tiles: new Map(), s: 1, q: 1, zoom: 1, TL: TPX, pinch: null, sheetH: 0, SW: W, step: 1,
    tool: loadTool(), undo: [], redo: [], mine: {}, st: null, saveT: null, pushT: null, raf: 0, lastPen: 0, act: null, dirtyTiles: null,
    htiles: new Map(),          // 형광펜 조각(펜 조각 아래 · 곱하기 섞기) — 엔진 2 에서만
    rc: null,                   // 쓰는 동안 쓰는 자리 값(필기 층 · 화면의 위치와 배율) — 한 번 재서 스크롤 · 배치가 바뀔 때까지 쓴다
    tip: null,                  // 덧층에 그려 둔 잠깐 것(펜 끝 · 지우개 원 · 직선 미리보기)의 자리 — 다음에 그 네모만 지운다
    active: null, actBox: null, actCtx: null, liveCtx2d: null, // 쓰는 중 현재 획 전용 덧층 — 기존 타일을 다시 그리지 않게 분리
    sel: null, selHide: null, selBar: null,
    eraseOrig: {}, eraseAdded: new Set(), eraseRaf: 0,
    laser: [], laserRaf: 0, hasHl: false, hasM: false,
  };
  function hexColor(c) { return typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c); }
  function clampW(w) { return Math.max(W_MIN, Math.min(W_MAX, Math.round(Number(w) * 10) / 10)); }
  function loadTool() {
    let t = {};
    try { t = JSON.parse(localStorage.getItem("medkos_ink_tool") || "{}") || {}; } catch (e) { t = {}; }
    const hex = hexColor;
    const recent = (Array.isArray(t.recent) ? t.recent.filter(hex) : []).concat(QUICK).filter((c, i, l) => l.indexOf(c) === i).slice(0, NQUICK);
    const wslots = Array.isArray(t.wslots) && t.wslots.length === 3 && t.wslots.every((w) => w >= W_MIN && w <= W_MAX) ? t.wslots.map(clampW) : [0.8, 1.2, 2.6];
    const hlSlots = Array.isArray(t.hlSlots) && t.hlSlots.length === 3 && t.hlSlots.every((w) => w >= HLW_MIN && w <= HLW_MAX) ? t.hlSlots.map(Math.round) : HL_WIDTHS.slice();
    return { kind: ["hl", "erase", "laser", "lasso", "hand"].indexOf(t.kind) >= 0 ? t.kind : "pen", color: hex(t.color) ? t.color : COLORS[0],
             hlW: t.hlW >= HLW_MIN && t.hlW <= HLW_MAX ? Math.round(t.hlW) : HL_WIDTHS[1], hlSlots, hlSel: t.hlSel >= 0 && t.hlSel < 3 ? t.hlSel : 1,
             hlColor: hex(t.hlColor) ? t.hlColor : HLS[0], width: t.width >= W_MIN && t.width <= W_MAX ? clampW(t.width) : WIDTHS[2], wslots,
             line: !!t.line, side: t.side !== false, cols: t.cols !== false, even: t.even !== false, finger: !!t.finger, recent,
             eraseD: t.eraseD >= ERASE_MIN && t.eraseD <= ERASE_MAX ? Math.round(t.eraseD) : ERASE_SIZES[1],
             eraseMode: t.eraseMode === "stroke" ? "stroke" : "part", // 지우개 방식 — part(부분 지우기) · stroke(획 전체)
             scribble: t.scribble !== false,     // 쓱쓱 문질러 지우기
             paper: ["ruled", "grid", "dot", "blank"].indexOf(t.paper) >= 0 ? t.paper : "ruled",
             hlOnly: !!t.hlOnly,                 // 지우개 — 형광펜만 지운다
             hlStraight: t.hlStraight !== false, // 형광펜 — 거의 가로로 그으면 수평선으로 편다
             margin: !!t.margin,                 // 정리본 오른쪽 코넬 여백
             palm: t.palm !== false,             // 손바닥 무시 — 펜슬로 쓰는 동안과 쓴 직후에는 손 터치로 넘기거나 확대하지 않는다
             pencil: !!t.pencil,                 // 이 기기에서 펜슬을 쓴 적이 있다(한 번 쓰면 켜진다)
             rawPen: t.rawPen !== false,         // 펜슬 원좌표 직결(v55) — 필터 보정 없이 펜촉 좌표 그대로 바로 그린다(기본 켬)
             perf: !!t.perf,                     // 지연 진단 HUD — 상태 줄에 입력 Hz · coalesced · 예측 길이 · 프레임 시간 표시
             taper: t.taper !== false,           // 획의 들머리 · 꼬리를 가늘게
             smooth: t.smooth === 0 || t.smooth === 2 ? t.smooth : 1, // 선 매끄럽게 — 0=원본 · 1=보통(기본) · 2=부드럽게
             engine: t.engine === 1 ? 1 : 2 };   // 2 = 새 필기 엔진(기본) · 1 = 이전 엔진(기기에서 문제가 보이면 되돌리는 스위치)
  }
  const eng2 = () => UI.tool.engine !== 1;
  // 펜 모드 — 펜슬을 쓰는 기기 + 「손바닥 무시」 켬 + 손가락 쓰기 끔. 넘기기는 브라우저가 아니라 bindZoom 이 한다(되돌릴 수 있게)
  const penMode = () => UI.tool.palm && UI.tool.pencil && !UI.tool.finger;
  function saveTool() { try { localStorage.setItem("medkos_ink_tool", JSON.stringify(UI.tool)); } catch (e) { /* 무시 */ } }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const g = (name) => { try { return (0, eval)("typeof " + name + " !== 'undefined' ? " + name + " : undefined"); } catch (e) { return undefined; } };
  function findQuestion(id) {
    const lists = ["KMLE", "USMLE", "IMAGING", "VARIANT"].map(g).filter(Array.isArray);
    for (const l of lists) for (const q of l) if (q && q.id === id) return q;
    return null;
  }
  function wrongEntry(exam, id) {
    const f = g("loadWrong");
    try { return (typeof f === "function" ? f(exam) : JSON.parse(localStorage.getItem("wrong_" + exam) || "{}"))[id] || null; } catch (e) { return null; }
  }
  function labels(q, w) {
    const f = g("labelsFor");
    if (typeof f === "function") { try { return f(q || w || {}); } catch (e) { /* 아래 기본값 */ } }
    return ["①", "②", "③", "④", "⑤"];
  }
  function explHtml(q) {
    const items = g("renderExplItems"), fmt = g("fmtExplValue");
    try {
      if (q.explanationItems && q.explanationItems.length && typeof items === "function") return items(q.explanationItems);
      if (q.explanationText) return `<pre class="expl-text">${esc(q.explanationText)}</pre>`;
      const ex = q.explanation || {};
      return ["진단", "정답근거", "오답감별", "임상핵심"].filter((k) => ex[k])
        .map((k) => `<div class="expl-item"><span class="k">${k}</span>${typeof fmt === "function" ? fmt(ex[k]) : esc(ex[k])}</div>`).join("");
    } catch (e) { return ""; }
  }
  function examOf(q) {
    if (!q || !q.id) return "";
    if (q.isVariant) return "variant";
    const f = g("wrongExamOf");
    let e = q.src || "";
    try { if (typeof f === "function") e = f(q); } catch (_) { /* 아래 검사 */ }
    return EXAMS.indexOf(e) >= 0 && e !== "concept" ? e : "";
  }
  // 문항 종이. solve = 푸는 중(정답 · 해설 · 옛 메모를 싣지 않고, 보기는 톡 쳐서 고르는 단추)
  function questionHtml(st) {
    const id = st.id, q = st.q, w = st.w, solve = st.solve;
    const lab = labels(q, w);
    const mineIdx = Number.isInteger(st.chosen) ? st.chosen : null;
    const head = `<div class="ink-h">#${esc(id)}<span>${esc((q && q.subject) || (w && w.subject) || "")}${!solve && w && w.date ? " · 틀린 날 " + esc(w.date) : ""}</span></div>`;
    let qb = head, ob = "", eb = "";
    if (q) {
      const fig = g("figureHtml"), data = g("dataBox");
      qb += (q.vignette || "").trim() ? `<div class="ink-vig">${esc(q.vignette.trim())}</div>` : "";
      try { qb += (typeof fig === "function" ? fig(q) : "") + (typeof data === "function" ? data(q) : ""); } catch (e) { /* 그림 없이 */ }
      qb += (q.question || "").trim() ? `<div class="ink-q">Q. ${esc(q.question.trim())}</div>` : "";
      ob = (q.options || []).map((o, i) => {
        const body = `<span class="num">${lab[i] || i + 1}</span><span class="t">${esc(o)}</span>`;
        if (solve) return `<button type="button" class="ink-opt ink-pick" data-pick="${i}">${body}</button>`;
        const mine = mineIdx === i, ans = q.answer - 1 === i;
        return `<div class="ink-opt${ans ? " ans" : ""}${mine && !ans ? " mine" : ""}">${body}`
          + `${ans ? '<span class="tg">정답</span>' : ""}${mine ? '<span class="tg">내 선택</span>' : ""}</div>`;
      }).join("");
      if (solve) ob += `<div class="ink-hint">보기를 톡 치면 채점됩니다 · 보기 위에 긋는 것은 필기로 남습니다</div>`;
      else eb = explHtml(q);
    } else if (w) {                                   // 문항 은행에서 빠진 옛 오답 — 오답노트에 남은 것만 보인다
      qb += `<div class="ink-q">Q. ${esc(w.question || "")}</div>`;
      ob = `<div class="ink-opt mine"><span class="num">${lab[w.chosen] || ""}</span><span class="t">${esc(w.chosenText || "")}</span><span class="tg">내 선택</span></div>`
        + `<div class="ink-opt ans"><span class="num">${lab[w.answer] || ""}</span><span class="t">${esc(w.answerText || "")}</span><span class="tg">정답</span></div>`;
      eb = w.coreNote ? `<div class="expl-item"><span class="k">핵심</span>${esc(w.coreNote)}</div>` : "";
    } else qb += `<div class="ink-q">문항을 찾지 못했습니다 — 필기만 보입니다.</div>`;
    if (!solve && w && w.note) ob += `<div class="ink-memo">✍ ${esc(w.note)}</div>`;
    return `<div class="ink-block" data-b="q">${qb}</div><div class="ink-block" data-b="o">${ob}</div>`
      + (eb ? `<details class="ink-block ink-ex" data-b="e"><summary>해설 펼치기</summary><div class="ink-exb explanation">${eb}</div></details>` : "")
      + PAPER_HTML;
  }
  const PAPER_HTML = `<div class="ink-block ink-paper" data-b="p"><span class="ink-ph">여기부터 내 필기 — 왜 틀렸나 · 헷갈린 점 · 다음에 볼 단서</span></div>`;
  // 코넬 여백 — 정리본 오른쪽의 줄노트 칸(덩이 "m"). 종이 맨 위에서 맨 아래까지 한 칸이고, 여기에 쓴 필기는 이 칸의 왼쪽 위에서 잰다.
  const MARGIN_HTML = `<div class="ink-block ink-margin" data-b="m"><span class="ink-ph">코넬 여백 — 질문 · 핵심어 · 내 말로 요약</span></div>`;
  // 개념 정리본 종이 — 앱의 정리본 그리기(learn.js)를 그대로 쓰고, 접힌 절을 모두 편다. 절마다 덩이 이름을 붙여
  // 정리본이 고쳐져 절이 늘거나 줄어도 다른 절의 필기가 밀리지 않게 한다(이름이 사라진 절의 필기는 맨 위 덩이로 간다).
  // 정리본 필기(2026-11-15 2차 — 「항상 최신판 위에 필기」) — 종이는 늘 **최신 정리본**이고 필기는 절 제목을 따라 그 위에 남는다.
  // 「내 필기본」이라는 구분은 없다. 다만 필기한 뒤 정리본이 고쳐지면 밑줄이 글자와 어긋날 수 있으므로, 필기할 때의 판(doc.n)을 조용히
  // 떠 두었다가 ① 무엇이 바뀌었는지 머리띠로 알리고 ② 「전에 쓴 판 보기」(읽기만)로 필기가 맞던 글을 다시 볼 수 있게 한다.
  // 「확인」을 누르면 떠 둔 판을 지금 판으로 바꾼다(머리띠가 사라진다). 정리본이 목록에서 빠지면 떠 둔 판을 그린다.
  const liveConcept = (id) => { const L = g("LEARN"); return (L && typeof L.concept === "function" && L.concept(id)) || null; };
  const verText = (ver, upd) => "v" + ver + (upd ? " · " + upd : "");
  function noteBarHtml(st, n) {
    const live = st.live, stale = snapStale(n, live);
    let msg = "", btn = "";
    if (st.old && n) {
      msg = `<b>전에 쓴 판</b> ${esc(verText(n.ver, n.updated))} — 읽기만`;
      btn = `<button type="button" data-note-act="live">← 최신판으로</button>`;
    } else if (n && !live) {
      msg = `정리본 목록에서 빠진 정리본입니다 — 필기할 때의 판(${esc(verText(n.ver, n.updated))})을 보여 줍니다.`;
    } else if (stale) {
      const ch = changedParts(n.c, live);
      msg = `<b>정리본이 고쳐졌습니다</b>(${esc(verText(n.ver, n.updated))} → ${esc(verText(live.version || 1, live.updated))})`
        + (ch.length ? `<br>바뀐 곳: ${esc(ch.join(" / "))}` : "") + `<br>글이 바뀐 절에서는 필기가 글자와 어긋날 수 있습니다.`;
      btn = `<button type="button" data-note-act="ack">확인</button><button type="button" data-note-act="old">전에 쓴 판 보기</button>`;
    }
    // 옛 모양으로 그린 종이 — 필기가 그 모양에 맞춰져 있다. 새 모양으로 바꾸는 것은 사용자가 고른다(바꾸면 그 절의 필기가 어긋날 수 있다).
    if (!msg && st.form === 1 && !st.old) {
      msg = `전에 쓴 필기에 맞춰 <b>옛 모양</b>으로 보입니다 — 새 모양(한눈에 칸 · 혼동 카드 · 시험 쟁점 카드)으로 바꾸면 요약 · 혼동 절의 필기가 글자와 어긋날 수 있습니다.`;
      btn = `<button type="button" data-note-act="form2">새 모양으로 보기</button>`;
    }
    return msg ? `<div class="ink-note${stale && !st.old ? " stale" : ""}"><span>${msg}</span>${btn ? `<span class="ink-note-b">${btn}</span>` : ""}</div>` : "";
  }
  // 필기가 생겼는데 떠 둔 판이 아직 없으면 지금 정리본을 떠 둔다(첫 획 · 예전에 쓴 필기 · 다른 기기에서 받은 필기).
  function ensureSnap() {
    const st = UI.st, rec = UI.rec;
    if (!st || !rec || st.kind !== "concept" || st.old || rec.doc.n || !st.live || !countStrokes(rec.doc)) return false;
    rec.doc.n = snapOf(st.live); rec.dirty = true;
    st.snapAt = rec.doc.n.at;
    return true;
  }
  function noteAct(a) {
    const st = UI.st;
    if (!st || st.kind !== "concept" || !UI.rec) return;
    if (a === "form2") {                                           // 옛 모양 → 새 모양(되돌리지 않는다 — 다른 기기와 합칠 때도 2 가 이긴다)
      if (!confirm("새 모양으로 바꾸면 요약 · 혼동 · 시험 쟁점 절에 써 둔 필기가 글자와 어긋날 수 있습니다. 바꿀까요?")) return;
      UI.rec.doc.r = 2; touched();
    }
    else if (a === "old" || a === "live") st.old = a === "old" && !!UI.rec.doc.n;
    else if (a === "ack") {                                       // 바뀐 것을 봤다 — 떠 둔 판을 지금 판으로
      if (!st.live) return;
      UI.rec.doc.n = snapOf(st.live); st.old = false; touched();
    } else return;
    closePalette();
    renderSheet(false);
    UI.scroll.scrollTop = 0;
  }
  // 곁 화면의 글(유전체학) — 종이는 공급자가 그린다. 정리본과 같은 자리(.ink-cn > article)에 올리고 덩이 이름은 글이 단 이름표(data-bk)를 쓴다.
  // 판을 뜨지 않고(snapAt "" · form 0) 머리띠 · 가림막도 없다.
  const DOC_PAPER_HTML = PAPER_HTML.replace(/<span class="ink-ph">[^<]*<\/span>/, `<span class="ink-ph">여기부터 내 필기 — 내 말로 요약 · 떠오른 물음 · 더 찾아볼 것</span>`);
  function docInto(st) {
    st.old = false; st.snapAt = ""; st.form = 0;
    UI.content.innerHTML = `<div class="ink-cn ink-doc"></div>` + DOC_PAPER_HTML + (UI.tool.margin || UI.hasM ? MARGIN_HTML : "");
    UI.content.classList.remove("cloze");
    const box = UI.content.querySelector(".ink-cn");
    let ok = false;
    try { ok = st.src.paper(box, st.id) !== false; } catch (e) { ok = false; }
    const art = ok ? box.querySelector("article") : null;
    if (!art) { box.innerHTML = `<div class="ink-q" data-b="g:none">글을 찾지 못했습니다(${esc(st.id)}) — 필기만 보입니다.</div>`; return; }
    const seen = {};
    [].forEach.call(art.children, (el, i) => {
      const bk = el.getAttribute("data-bk");
      let k = "g:" + (bk != null && bk !== "" ? bk : "x" + i);
      while (seen[k]) k += "_";
      seen[k] = 1;
      el.setAttribute("data-b", k);
    });
  }
  function conceptInto(st) {
    if (st.src) return docInto(st);
    const L = g("LEARN"), n = UI.rec && UI.rec.doc.n;
    if (st.old && !n) st.old = false;
    const use = st.old ? n.c : (st.live || (n && n.c));
    st.snapAt = n ? n.at : "";
    // 판형(2026-11-23) — 필기가 없거나 판형 12 에서 쓴 필기면 새 모양(2), 그 전에 쓴 필기가 있으면 옛 모양(1)으로 그린다.
    // 새 모양은 요약 · 혼동 · 시험 쟁점의 줄 배치가 달라, 옛 모양 위에 그은 밑줄 · 동그라미가 글자와 어긋나기 때문이다.
    st.form = UI.rec && UI.rec.doc.r !== 2 && countStrokes(UI.rec.doc) ? 1 : 2;
    const changes = L && L.changeHtml ? L.changeHtml(st.id) : "";
    UI.content.innerHTML = changes + noteBarHtml(st, n) + `<div class="ink-cn"></div>` + PAPER_HTML + (UI.tool.margin || UI.hasM ? MARGIN_HTML : "");
    UI.content.classList.toggle("cloze", !!UI.cloze);
    const box = UI.content.querySelector(".ink-cn");
    // 도식에는 내가 이 정리본에서 틀린 문항의 경로를 진하게 그린다(2026-11-23) — 필기장에는 「이 사례」가 없어 아무것도 강조되지 않았다
    let cases = [];
    try { if (L && typeof L.wrongCases === "function") cases = L.wrongCases(st.id); } catch (e) { cases = []; }
    try {
      if (use && L && typeof L.renderConcept === "function") {
        if (st.old || !st.live) L.renderConcept(box, st.id, null, null, use, { form: st.form, cases, snapshot: true });
        else L.renderConcept(box, st.id, null, null, use, { form: st.form, cases });
      }
    } catch (e) { /* 아래 안내 */ }
    const art = box.querySelector("article");
    if (!art) { box.innerHTML = `<div class="ink-q" data-b="c:none">정리본을 찾지 못했습니다(${esc(st.id)}) — 필기만 보입니다.</div>`; return; }
    art.querySelectorAll("details").forEach((d) => { d.open = true; });
    const seen = {};
    [].forEach.call(art.children, (el) => {
      const src = el.querySelector(":scope > summary") || el.querySelector(".cn-title, .cn-sec") || el;
      // 절이 제 이름표(data-bk)를 달고 있으면 그것을 쓴다 — 제목의 글을 바꾸거나 제목 줄에 칩을 넣어도 전에 쓴 필기가 그 절에 남는다
      const bk = el.getAttribute("data-bk");
      let k = "c:" + (bk != null ? bk : (src.textContent || el.className || "x").replace(/\s*\(\d+\)\s*$/, "").replace(/\s+/g, " ").trim().slice(0, 24));
      while (seen[k]) k += "_";
      seen[k] = 1;
      el.setAttribute("data-b", k);
    });
  }
  function renderSheet(openExpl) {
    const st = UI.st;
    UI.el.classList.toggle("old", st.kind === "concept" && !!st.old);
    if (st.kind === "concept") conceptInto(st); else UI.content.innerHTML = questionHtml(st);
    UI.content.querySelectorAll("img").forEach((im) => im.addEventListener("load", () => layout(false)));
    const d = UI.content.querySelector("details.ink-ex");
    if (d) {
      d.addEventListener("toggle", () => { d.querySelector("summary").textContent = d.open ? "해설 접기" : "해설 펼치기"; layout(false); allTiles((t) => { t.stale = true; }); ensureTiles(); });
      if (openExpl) d.open = true;
    }
    paintBar();
    layout(false);
    allTiles((t) => { t.stale = true; });
    ensureTiles();
  }
  // 푸는 중에 보기를 골랐다 — 채점은 앱의 문항 화면이 한다(학습 기록 · 오답노트 저장이 한 곳에서만 일어나게).
  function pick(i) {
    const st = UI.st;
    if (!st || !st.solve || !UI.rec) return;
    const deck = g("deck"), pos = g("pos");
    const cur = Array.isArray(deck) ? deck[pos] : null, btn = document.querySelectorAll("#options .opt")[i];
    if (!cur || cur.id !== UI.rec.id || !btn) return status("문항 화면과 어긋났습니다 — 닫고 다시 여세요", "bad");
    btn.click();
    st.solve = false; st.chosen = i; st.w = wrongEntry(st.exam, st.id);
    UI.rec.doc.c = i;
    UI.hideOld = false;
    if (countStrokes(UI.rec.doc)) touched();
    renderSheet(true);
    const ob = UI.content.querySelector('[data-b="o"]');
    if (ob && !UI.content.classList.contains("side")) UI.scroll.scrollTop = Math.max(0, org("o").y * UI.s - 60);
    status(i === cur.answer - 1 ? "정답 — 헷갈렸으면 ★ 정리본에 넣기" : "오답 — 오답노트에 저장됨", i === cur.answer - 1 ? "ok" : "bad");
  }

  function ico(body) {
    return `<svg class="ink-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }
  const ICONS = {
    ball: ico(`<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/>`),
    fountain: ico(`<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="M15 5l4 4"/>`),
    hl: ico(`<path d="M9 11l-6 6v3h9l3-3"/><path d="M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>`),
    erase: ico(`<path d="M20 20H7L3 16a2 2 0 0 1 0-2.8L13.2 3a2 2 0 0 1 2.8 0l5 5a2 2 0 0 1 0 2.8L11.8 20"/>`),
    lasso: ico(`<path d="M7 22a5 5 0 0 1-2-4"/><path d="M3.3 14A6.8 6.8 0 0 1 2 10c0-4.4 4.5-8 10-8s10 3.6 10 8-4.5 8-10 8a12 12 0 0 1-5-1" stroke-dasharray="3 2.5"/><circle cx="7" cy="18" r="2"/>`),
    laser: ico(`<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10l2.1 2.1M4.9 19.1l2.1-2.1m10-10l2.1-2.1"/>`),
    line: ico(`<line x1="4" y1="20" x2="20" y2="4"/><circle cx="4" cy="20" r="1.5"/><circle cx="20" cy="4" r="1.5"/>`),
    hand: ico(`<path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-5.9-2.7L3.3 15a2 2 0 0 1 3.1-2.5L6 12"/>`),
  };

  function build() {
    if (UI.el) return;
    const el = document.createElement("div");
    el.id = "inkOverlay"; el.className = "ink-ov hidden";
    el.innerHTML = `<div class="ink-bar">
        <button data-a="close" class="ink-x">← 닫기</button>
        <span class="ink-tools">
          <span class="ink-dock" role="toolbar" aria-label="필기 도구">
            <button data-a="tool" data-k="ball" title="볼펜(1) — 고른 굵기(직선으로 그을 때와 같은 선)">${ICONS.ball}<span class="ink-lbl">볼펜</span></button>
            <button data-a="tool" data-k="fountain" title="만년필(2) — 힘 · 빠르기에 따라 굵기가 변한다">${ICONS.fountain}<span class="ink-lbl">만년필</span></button>
            <button data-a="hl" title="형광펜(3) — 덧칠해도 아래 글자가 가려지지 않는다"><i class="ink-sw"></i>${ICONS.hl}<span class="ink-lbl">형광펜</span></button>
            <button data-a="erase" title="지우개(4) — 부분/획 지우개 · 크기와 「형광펜만 지우기」">${ICONS.erase}<span class="ink-lbl">지우개</span></button>
            <button data-a="tool" data-k="lasso" title="올가미(5) — 둘러싸서 이동 · 크기 · 색 바꾸기 · 복제 · 삭제">${ICONS.lasso}<span class="ink-lbl">올가미</span></button>
            <button data-a="tool" data-k="laser" title="레이저 포인터(6) — 저장되지 않고 2.5초 뒤 사라진다">${ICONS.laser}<span class="ink-lbl">레이저</span></button>
            <button data-a="line" title="직선(L) — 켜 두면 긋는 대로 직선. 꺼 두어도 긋다가 멈추면 직선 · 원 · 사각형 · 삼각형 · 화살표로 다듬어진다">${ICONS.line}<span class="ink-lbl">직선</span></button>
            <button data-a="tool" data-k="hand" title="손/읽기(7) — 필기하지 않고 넘기기 · 가림막 · 해설 누르기">${ICONS.hand}<span class="ink-lbl">읽기</span></button>
          </span>
          <span class="ink-quick"></span>
          <span class="ink-wq"></span>
          <button data-a="pal" title="펜 색 24 · 굵기 · 형광펜 색 10 · 지우개 · 쓱쓱 지우기">색 · 굵기</button>
          <span class="ink-dock"><button data-a="undo" title="되돌리기(Ctrl+Z) — 두 손가락으로 톡" aria-label="되돌리기">↶</button><button data-a="redo" title="다시실행(Ctrl+Shift+Z) — 세 손가락으로 톡" aria-label="다시실행">↷</button></span>
          <button data-a="zreset" class="ink-zbadge" title="눌러서 100% 맞춤 보기로" hidden>100%</button>
          <button data-a="menu" class="ink-nav" title="확대 · 배치 · 종이 · 손바닥 무시 · 코넬 여백">보기</button>
          <button data-a="read" class="ink-nav" title="이 정리본을 끝까지 읽었다 — 회독 수를 학습 기록에 남긴다(내용 검토 표시와는 다른 것)">정독 확인</button>
          <button data-a="flag" title="맞혔어도 헷갈린 문항 — 개념 복습 · 정리본 큐에 넣는다">★ 정리본에 넣기</button>
          <button data-a="next" class="primary">다음 문항 →</button>
          <button data-a="cprev" class="ink-nav" title="학습서 목록의 앞 정리본">← 앞 정리본</button>
          <button data-a="cnext" class="ink-nav primary" title="학습서 목록의 다음 정리본">다음 정리본 →</button>
        </span>
        <span class="ink-st" id="inkStatus"></span>
        <div class="ink-hint" hidden>✋ 펜슬로 쓰는 동안에는 손이 닿아도 화면이 움직이거나 배율이 바뀌지 않습니다 — <b>쓰지 않을 때는 손가락으로 넘기고, 두 손가락으로 확대</b>합니다.
          「보기 ▸ 손바닥 무시」에서 끌 수 있습니다. <button data-a="hintok">확인</button></div>
        <div class="ink-pal" data-pop="pal" hidden>
          <div class="ink-pal-h">펜 색</div>
          <div class="ink-pal-r ink-grid">${COLORS.map((c) => `<button data-a="color" data-c="${c}" class="ink-dot" style="--c:${c}" aria-label="펜 색"></button>`).join("")}
            <label class="ink-custom" title="직접 고른 색">직접<input type="color" data-in="custom" aria-label="직접 고른 펜 색" /></label></div>
          <div class="ink-pal-h">굵기 — 막대의 세 칸 가운데 고른 칸을 조절한다</div>
          <div class="ink-pal-r">${WIDTHS.map((w) => `<button data-a="w" data-w="${w}" class="ink-wd" aria-label="굵기"><i style="height:${Math.max(1.5, w * 1.6)}px"></i></button>`).join("")}</div>
          <div class="ink-pal-r"><input type="range" data-in="width" min="${W_MIN}" max="${W_MAX}" step="0.1" aria-label="굵기 미세 조절" /><span class="ink-val" data-val="width"></span></div>
          <div class="ink-pal-r"><button data-a="taper" data-v="0" title="처음부터 끝까지 같은 굵기 — 완전 균일 볼펜 선">균일 굵기</button>
            <button data-a="taper" data-v="1" title="획의 들머리와 꼬리를 자연스럽게 가늘게">끝 가늘게</button>
            <button data-a="scribble" title="펜으로 같은 곳을 5번 이상 빠르게 왕복 문지르면 밑에 있는 획을 지운다">쓱쓱 지우기</button></div>
          <div class="ink-pal-h">선 매끄럽게 — 시작 · 끝점과 꺾임은 고정하고 울퉁불퉁한 떨림만 다듬는다</div>
          <div class="ink-pal-r"><button data-a="smooth" data-v="0" title="손 움직임 원좌표 그대로(보정 없음)">원본</button>
            <button data-a="smooth" data-v="1" title="자음 · 모음 꺾임은 살리고 잔떨림만 정리(기본)">보통</button>
            <button data-a="smooth" data-v="2" title="곡선과 직선을 더 매끄럽게 다듬는다">부드럽게</button></div>
          <div class="ink-pal-h">형광펜 색</div>
          <div class="ink-pal-r ink-grid">${HLS.map((c) => `<button data-a="hlc" data-c="${c}" class="ink-dot" style="--c:${c}" aria-label="형광펜 색"></button>`).join("")}</div>
          <div class="ink-pal-h">형광펜 굵기 — 막대의 세 칸 가운데 고른 칸을 조절한다</div>
          <div class="ink-pal-r"><input type="range" data-in="hlwidth" min="${HLW_MIN}" max="${HLW_MAX}" step="1" aria-label="형광펜 굵기" /><span class="ink-val" data-val="hlwidth"></span></div>
          <div class="ink-pal-r"><button data-a="hlstraight" title="거의 가로로 그으면 수평선으로 편다 — 글줄에 반듯하게 칠해진다">자동 수평 직선</button></div>
          <div class="ink-pal-h">지우개</div>
          <div class="ink-pal-r">${ERASE_SIZES.map((d, i) => `<button data-a="esize" data-d="${d}">${["소", "중", "대"][i]}</button>`).join("")}
            <input type="range" data-in="erase" min="${ERASE_MIN}" max="${ERASE_MAX}" step="1" aria-label="지우개 크기 미세 조절" /><span class="ink-val" data-val="erase"></span></div>
          <div class="ink-pal-r"><button data-a="emode" data-m="part" title="지우개가 닿은 부분만 정확히 지운다(굿노트 기본)">부분 지우개</button>
            <button data-a="emode" data-m="stroke" title="닿은 획을 통째로 한 번에 지운다">획 지우개</button>
            <button data-a="hlonly" title="펜으로 쓴 글씨는 두고 형광펜만 지운다">형광펜만 지우기</button></div>
          <div class="ink-pal-h">필기 엔진</div>
          <div class="ink-pal-r"><button data-a="engine" data-v="2">새 엔진</button><button data-a="engine" data-v="1" title="새 엔진에서 선이 이상하거나 글자가 흐리면 이쪽으로 — 저장된 필기는 두 엔진에서 똑같이 열린다">이전 엔진</button></div>
        </div>
        <div class="ink-pal ink-menu" data-pop="menu" hidden>
          <details class="ink-transfer" hidden><summary>🌉 과목 간 학습 전달</summary><div></div></details>
          <div class="ink-pal-h">확대</div>
          <div class="ink-pal-r"><button data-a="zout" aria-label="작게">−</button><button data-a="zin" aria-label="크게">＋</button>
            <button data-a="zfit" title="화면 폭에 맞춤 — 두 손가락을 벌리고 오므려 확대 · 축소한다">⤢ 맞춤</button></div>
          <div class="ink-pal-h">종이</div>
          <div class="ink-pal-r"><button data-a="paper" data-p="ruled">줄노트</button><button data-a="paper" data-p="grid">모눈</button>
            <button data-a="paper" data-p="dot">점모눈</button><button data-a="paper" data-p="blank">무지</button></div>
          <div class="ink-pal-h">배치</div>
          <div class="ink-pal-r"><button data-a="side" title="가로 화면 — 문항 옆에 여백을 나란히">⇆ 나란히</button>
            <button data-a="cols" title="정리본을 책처럼 두 단으로 — 한 정리본이 한 화면에 들어온다">▥ 두 단</button>
            <button data-a="margin" title="정리본 오른쪽에 줄노트 여백(코넬 필기) — 질문 · 핵심어 · 내 말로 요약을 적는 칸">코넬 여백</button>
            <button data-a="more">여백 ＋</button></div>
          <div class="ink-pal-h">쓰기</div>
          <div class="ink-pal-r"><button data-a="palm" title="펜슬로 쓰는 동안과 쓴 직후에는 손이 닿아도 화면이 움직이거나 배율이 바뀌지 않는다. 쓰지 않을 때는 손가락으로 넘기고 두 손가락으로 확대한다 — 그 손이 얹은 손바닥이었으면 펜을 대는 순간 되돌린다">손바닥 무시</button>
            <button data-a="finger" title="손가락으로도 쓰기 — 켜면 두 손가락으로 넘긴다">손가락 쓰기</button>
            <button data-a="rawpen" title="애플 펜슬 원좌표를 필터 지연 없이 펜촉 위치 그대로 바로 그린다(기본 켬). 미세 손떨림이 거슬리면 끄세요">펜슬 원좌표 직결</button>
            <button data-a="perf" title="입력 Hz · coalesced · 예측 길이 · 프레임 시간을 상태 줄에 표시">지연 진단</button>
            <button data-a="cloze" title="정리본의 답 쪽(한눈에 칸 · 혼동의 기준 · 표의 내용 · 굵은 글자)을 가린다 — 떠올려 보고 톡 쳐서 하나씩 연다">암기 가림막</button>
            <button data-a="key" title="아이디 · 비밀번호로 이 기기의 동기화 키를 만든다 — 다른 기기에서도 같은 것을 넣으면 필기가 맞춰진다">로그인(필기 맞추기)</button></div>
        </div>
      </div>
      <div class="ink-scroll"><div class="ink-fit"><div class="ink-sheet"><div class="ink-content"></div></div><div class="ink-layer"></div></div></div>
      <canvas class="ink-active"></canvas>
      <canvas class="ink-live"></canvas>
      <div class="ink-selbar" hidden>${QUICK.slice(0, 4).map((c) => `<button type="button" data-sel="color" data-c="${c}" class="ink-dot" style="--c:${c}" aria-label="선택 색 바꾸기"></button>`).join("")}
        <button type="button" data-sel="dup" title="선택한 필기 복제">복제</button>
        <button type="button" data-sel="del" class="danger" title="선택한 필기 삭제">삭제</button>
        <button type="button" data-sel="clear" title="선택 해제">✕</button></div>
      <aside class="ink-drawer" hidden><div class="ink-drawer-h"><b>기초 뿌리</b><span class="muted small">필기는 그대로 둔 채 기전을 본다</span>
        <button type="button" data-drawer="open">이 정리본 열기</button><button type="button" data-drawer="close">닫기</button></div><div class="ink-drawer-b"></div></aside>`;
    document.body.appendChild(el);
    UI.el = el;
    UI.scroll = el.querySelector(".ink-scroll"); UI.fit = el.querySelector(".ink-fit"); UI.sheet = el.querySelector(".ink-sheet");
    UI.content = el.querySelector(".ink-content"); UI.layer = el.querySelector(".ink-layer");
    UI.active = el.querySelector(".ink-active"); UI.live = el.querySelector(".ink-live"); UI.selBar = el.querySelector(".ink-selbar");
    const get2d = (c) => (c && (c.getContext("2d", { desynchronized: true }) || c.getContext("2d"))) || null;
    UI.actCtx = get2d(UI.active); UI.liveCtx2d = get2d(UI.live);
    UI.pal = el.querySelector('[data-pop="pal"]'); UI.menu = el.querySelector('[data-pop="menu"]');
    // 형광펜 조각은 펜 조각 아래의 따로 된 층에 두고 곱하기로 섞는다(CSS mix-blend-mode) — 진하게 덧칠해도 아래 검은 글자가 그대로 보인다
    UI.hlLayer = document.createElement("div");
    UI.hlLayer.className = "ink-hl";
    UI.layer.appendChild(UI.hlLayer);
    el.querySelector(".ink-bar").addEventListener("click", onBar);
    el.querySelector(".ink-bar").addEventListener("input", onBarInput);
    UI.selBar.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-sel]");
      if (b) selAction(b.getAttribute("data-sel"), b.getAttribute("data-c"));
    });
    UI.drawer = el.querySelector(".ink-drawer");
    UI.drawer.addEventListener("click", (e) => {
      const b = e.target.closest("[data-drawer]");
      if (!b) return;
      const id = UI.drawer.getAttribute("data-id");
      closeDrawer();
      if (b.getAttribute("data-drawer") === "open" && id) open("concept", id, { list: UI.st && UI.st.list });
    });
    UI.content.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pick]"), nb = e.target.closest("[data-note-act]");
      const go = e.target.closest("a[data-goto]"), root = e.target.closest("a[data-root]"), tape = e.target.closest("[data-tape]");
      const cz = UI.cloze && e.target.closest(".ink-cn") ? e.target.closest(CLOZE_SEL) : null;
      if (go || root) e.preventDefault();
      if (b) pick(Number(b.getAttribute("data-pick")));
      else if (nb) noteAct(nb.getAttribute("data-note-act"));
      else if (go) { if (liveConcept(go.getAttribute("data-goto"))) open("concept", go.getAttribute("data-goto"), { list: UI.st && UI.st.list }); }
      else if (root) openDrawer(root.getAttribute("data-root"));
      else if (tape) tape.classList.toggle("open");               // 30초 구술 체크의 답 — 톡 쳐서 열고 닫는다
      else if (cz) cz.classList.toggle("cz-open");                // 암기 가림막 — 가린 칸을 하나씩 연다
    });
    UI.scroll.addEventListener("scroll", () => { UI.rc = null; schedule(ensureTiles); if (UI.sel && !UI.act) showSelBar(); }, { passive: true });
    // 도구줄이 줄바꿈되거나 안내 띠가 생겨 필기 창이 밀리면 자리 값을 버린다 — 이어 쓰는 동안에는 획마다 다시 재지 않으므로(RC_KEEP) 여기서 알아챈다
    if (window.ResizeObserver) {
      const dropRc = () => { UI.rc = null; };
      new ResizeObserver(dropRc).observe(UI.scroll);
      const bar = el.querySelector(".ink-bar");
      if (bar) new ResizeObserver(dropRc).observe(bar);
    }
    // 화면 폭이 바뀌면(돌리기 · 창 크기) 종이를 다시 맞춘다. 스크롤의 조각 그리기와 예약 칸을 따로 쓴다(서로 취소하지 않게).
    const refit = () => {
      if (!UI.rec || (UI.scroll.clientWidth === UI.fitW && UI.scroll.clientHeight === UI.fitH)) return;
      cancelAnimationFrame(UI.rafL); UI.rafL = requestAnimationFrame(() => layout(true));
    };
    window.addEventListener("resize", refit);
    if (typeof ResizeObserver === "function") new ResizeObserver(refit).observe(UI.scroll);
    document.addEventListener("keydown", (e) => {
      if (!UI.rec) return;
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") { if (e.key === "Escape") close(); return; }
      if (e.key === "Escape") { if (UI.sel) clearSelection(); else close(); return; }
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
      if (mod || e.altKey) return;
      const k = e.key.toLowerCase(), t = UI.tool;
      if (k === "1") { t.kind = "pen"; t.even = true; }
      else if (k === "2") { t.kind = "pen"; t.even = false; }
      else if (k === "3") t.kind = "hl";
      else if (k === "4") t.kind = "erase";
      else if (k === "5") t.kind = "lasso";
      else if (k === "6") t.kind = "laser";
      else if (k === "7") t.kind = "hand";
      else if (k === "l") t.line = !t.line;
      else return;
      clearLive(); if (t.kind !== "lasso") clearSelection(); saveTool(); paintBar();
    });
    document.addEventListener("visibilitychange", () => { if (document.hidden && UI.rec) { flushLocal(); pushNow(); } });
    bindInput();
    bindZoom();
  }
  // 기초 뿌리 서랍(2026-11-23) — 임상 정리본을 읽다가 그 밑의 기전(기초 정리본)을 옆에 펼친다. 종이와 필기는 그대로다.
  function openDrawer(id) {
    const L = g("LEARN"), body = UI.drawer.querySelector(".ink-drawer-b");
    if (!L || !liveConcept(id)) return status("기초 정리본을 찾지 못했습니다", "bad");
    if (typeof MEDKOS_LAZY === "object" && !MEDKOS_LAZY.conceptReady(id)) { status("기초 정리본 불러오는 중…"); MEDKOS_LAZY.ensureConcept(id).then(() => { status(""); openDrawer(id); }, () => status("기초 정리본을 불러오지 못했습니다 — 온라인에서 다시 시도하세요", "bad")); return; }
    UI.drawer.setAttribute("data-id", id);
    L.renderConcept(body, id, null, null, null);
    body.querySelectorAll("details").forEach((d) => { d.open = true; });
    UI.drawer.hidden = false;
    body.scrollTop = 0;
  }
  function closeDrawer() { if (UI.drawer) { UI.drawer.hidden = true; UI.drawer.querySelector(".ink-drawer-b").innerHTML = ""; } }
  function schedule(fn) { cancelAnimationFrame(UI.raf); UI.raf = requestAnimationFrame(fn); }
  function status(text, cls) {                                    // 같은 글이면 건드리지 않는다 — 획마다 불려도 배치를 다시 계산시키지 않게
    const el = document.getElementById("inkStatus"), c = "ink-st " + (cls || "");
    if (el && (UI.stTxt !== text || el.className !== c)) { UI.stTxt = text; el.textContent = text; el.className = c; }
  }
  // 도구줄 갱신 미루기 — 획을 굳힐 때마다 도구줄을 통째로 다시 그리면 바로 다음 획의 시작이 그만큼 늦는다(빨리 쓸 때 펜이 못 따라온다).
  // 쓰기를 잠깐 멈췄을 때 한 번만 그린다. 처음 한 획(되돌리기 단추가 켜져야 한다)은 바로 그린다.
  function barSoon() { clearTimeout(UI.barT); UI.barT = setTimeout(paintBar, BAR_LAZY); }
  function closePalette() { if (UI.pal) UI.pal.hidden = true; if (UI.menu) UI.menu.hidden = true; }
  const wSel = (t) => (t.wsel >= 0 && t.wsel < 3 ? t.wsel : 1);
  function paintBar() {
    const t = UI.tool, on = (sel, v) => UI.el.querySelectorAll(sel).forEach((el) => el.classList.toggle("on", !!v));
    const hl = t.kind === "hl";
    // 막대의 색 여섯 칸 · 굵기 세 칸은 **지금 고른 도구의 것**이다 — 형광펜이면 형광펜 색 · 굵기, 아니면 도구 문맥에 맞춘다(2026-11-23 · v52)
    if (hl) {
      const cs = HLS.slice(0, HL_QUICK);
      if (cs.indexOf(t.hlColor) < 0) cs[HL_QUICK - 1] = t.hlColor;       // 팔레트에서 고른 색이 여섯 칸에 없으면 끝 칸에 보인다
      UI.el.querySelector(".ink-quick").innerHTML = cs.map((c) =>
        `<button data-a="hlc" data-c="${c}" class="ink-dot${c === t.hlColor ? " on" : ""}" style="--c:${c}" aria-label="형광펜 색"></button>`).join("");
      UI.el.querySelector(".ink-wq").innerHTML = t.hlSlots.map((w, i) =>
        `<button data-a="hlslot" data-i="${i}" class="ink-wd${i === t.hlSel && w === t.hlW ? " on" : ""}" title="형광펜 굵기 ${w}" aria-label="형광펜 굵기 ${w}"><i style="height:${Math.max(4, Math.min(22, w * 0.6))}px; background:${t.hlColor}"></i></button>`).join("");
    } else if (t.kind === "erase") {
      UI.el.querySelector(".ink-quick").innerHTML =
        `<button data-a="emode" data-m="part" class="ink-em${t.eraseMode === "part" ? " on" : ""}" title="닿은 부분만 지운다">부분</button>`
        + `<button data-a="emode" data-m="stroke" class="ink-em${t.eraseMode === "stroke" ? " on" : ""}" title="닿은 획 통째로 지운다">획</button>`
        + `<button data-a="hlonly" class="ink-em${t.hlOnly ? " on" : ""}" title="형광펜만 지운다">형광펜만</button>`;
      UI.el.querySelector(".ink-wq").innerHTML = ERASE_SIZES.map((d, i) =>
        `<button data-a="esize" data-d="${d}" class="ink-wd${d === t.eraseD ? " on" : ""}" title="지우개 크기 ${["소", "중", "대"][i]}" aria-label="지우개 크기"><span class="ink-edot" style="width:${Math.round(6 + i * 5)}px; height:${Math.round(6 + i * 5)}px"></span></button>`).join("");
    } else if (t.kind === "lasso") {
      UI.el.querySelector(".ink-quick").innerHTML = `<span class="ink-mode-tip">올가미 · 둘러싸서 이동 · 크기 · 색 바꾸기</span>`;
      UI.el.querySelector(".ink-wq").innerHTML = "";
    } else if (t.kind === "hand") {
      UI.el.querySelector(".ink-quick").innerHTML = `<span class="ink-mode-tip">읽기 모드 · 넘기기 · 가림막/해설 누르기</span>`;
      UI.el.querySelector(".ink-wq").innerHTML = "";
    } else {
      UI.el.querySelector(".ink-quick").innerHTML = t.recent.map((c) =>
        `<button data-a="color" data-c="${c}" class="ink-dot${t.kind === "pen" && c === t.color ? " on" : ""}" style="--c:${c}" aria-label="펜 색"></button>`).join("");
      // 굵기 세 칸 — 톡 치면 그 굵기로 쓰고, 고른 칸은 「색 · 굵기」의 슬라이더로 다듬는다
      UI.el.querySelector(".ink-wq").innerHTML = t.wslots.map((w, i) =>
        `<button data-a="wslot" data-i="${i}" class="ink-wd${t.kind === "pen" && i === wSel(t) && w === t.width ? " on" : ""}" title="굵기 ${w}" aria-label="굵기 ${w}"><i style="height:${Math.max(1.5, w * 1.6)}px"></i></button>`).join("");
    }
    UI.pal.querySelector("[data-in=hlwidth]").value = String(t.hlW);
    UI.pal.querySelector("[data-val=hlwidth]").textContent = t.hlW + " px";
    UI.pal.querySelectorAll("[data-a=color]").forEach((b) => b.classList.toggle("on", b.getAttribute("data-c") === t.color));
    UI.pal.querySelectorAll("[data-a=hlc]").forEach((b) => b.classList.toggle("on", b.getAttribute("data-c") === t.hlColor));
    UI.pal.querySelectorAll("[data-a=w]").forEach((b) => b.classList.toggle("on", Number(b.getAttribute("data-w")) === t.width));
    UI.pal.querySelectorAll("[data-a=esize]").forEach((b) => b.classList.toggle("on", Number(b.getAttribute("data-d")) === t.eraseD));
    UI.pal.querySelectorAll("[data-a=emode]").forEach((b) => b.classList.toggle("on", b.getAttribute("data-m") === t.eraseMode));
    UI.pal.querySelectorAll("[data-a=engine]").forEach((b) => b.classList.toggle("on", Number(b.getAttribute("data-v")) === (eng2() ? 2 : 1)));
    UI.menu.querySelectorAll("[data-a=paper]").forEach((b) => b.classList.toggle("on", b.getAttribute("data-p") === t.paper));
    ["grid", "dot", "blank"].forEach((p) => UI.content.classList.toggle("paper-" + p, t.paper === p));
    UI.pal.querySelector("[data-in=custom]").value = t.color;
    UI.pal.querySelector("[data-in=width]").value = String(t.width);
    UI.pal.querySelector("[data-val=width]").textContent = t.width.toFixed(1);
    UI.pal.querySelector("[data-in=erase]").value = String(t.eraseD);
    UI.pal.querySelector("[data-val=erase]").textContent = t.eraseD + " px";
    UI.el.querySelectorAll("[data-a=tool]").forEach((b) => {
      const k = b.getAttribute("data-k");
      const active = k === "laser" || k === "lasso" || k === "hand" ? t.kind === k : t.kind === "pen" && (k === "ball") === t.even;
      b.classList.toggle("on", active);
    });
    on("[data-a=hl]", t.kind === "hl"); on("[data-a=erase]", t.kind === "erase"); on("[data-a=line]", t.line);
    on("[data-a=finger]", t.finger); on("[data-a=side]", t.side); on("[data-a=cols]", t.cols);
    on("[data-a=hlstraight]", t.hlStraight); on("[data-a=hlonly]", t.hlOnly); on("[data-a=margin]", t.margin);
    on("[data-a=scribble]", t.scribble);
    UI.el.querySelector(".ink-sw").style.background = t.hlColor;
    UI.el.querySelector("[data-a=undo]").disabled = !UI.undo.length;
    UI.el.querySelector("[data-a=redo]").disabled = !UI.redo.length;
    const zb = UI.el.querySelector("[data-a=zreset]");
    if (zb) { const pct = Math.round((UI.zoom || 1) * 100); zb.hidden = Math.abs(pct - 100) < 2; zb.textContent = pct + "%"; }
    const isC = !!(UI.st && UI.st.kind === "concept");
    UI.el.querySelector("[data-a=margin]").hidden = !isC;
    UI.el.querySelector("[data-a=cloze]").hidden = !isC;
    on("[data-a=cloze]", UI.cloze);
    const rb = UI.el.querySelector("[data-a=read]"), LR = g("LEARN");
    rb.hidden = !(isC && LR && typeof LR.markRead === "function" && !(UI.st && UI.st.old));
    if (isC && UI.st.src) { UI.el.querySelector("[data-a=cloze]").hidden = true; rb.hidden = true; }      // 곁 화면의 글 — 가림막 · 정독 기록은 정리본의 것
    if (!rb.hidden) { const n = LR.readCount(UI.st.id); rb.textContent = n ? `정독 ${n}회 · 확인` : "정독 확인"; }
    UI.el.classList.toggle("eng1", !eng2());                        // 이전 엔진 — 형광펜 층을 쓰지 않는다
    // 펜 모드에서는 브라우저가 한 손가락 · 손바닥으로 화면을 넘기지 못하게 한다(넘기기는 bindZoom 의 두 손가락 제스처가 한다)
    UI.layer.style.touchAction = t.finger || penMode() ? "none" : "pan-x pan-y";
    on("[data-a=palm]", t.palm); on("[data-a=rawpen]", t.rawPen); on("[data-a=perf]", t.perf);
    UI.pal.querySelectorAll("[data-a=taper]").forEach((b) => b.classList.toggle("on", (b.getAttribute("data-v") === "1") === !!t.taper));
    UI.pal.querySelectorAll("[data-a=smooth]").forEach((b) => b.classList.toggle("on", Number(b.getAttribute("data-v")) === t.smooth));
    const st = UI.st || {}, L = g("LEARN"), fb = UI.el.querySelector("[data-a=flag]"), nb = UI.el.querySelector("[data-a=next]");
    const canFlag = st.kind === "q" && !st.solve && st.q && !st.q.isVariant && L && typeof L.setFlag === "function";
    fb.hidden = !canFlag; nb.hidden = !(st.quiz && !st.solve);
    if (canFlag) fb.classList.toggle("on", !!L.flagsOf(st.q).want_note);
    UI.el.querySelector("[data-a=side]").hidden = !UI.wide;
    UI.el.querySelector("[data-a=key]").hidden = !!pass() || !subtle;
    const li = st.list ? st.list.indexOf(st.id) : -1;
    UI.el.querySelector("[data-a=cprev]").hidden = !(li > 0);
    UI.el.querySelector("[data-a=cnext]").hidden = !(li >= 0 && li < st.list.length - 1);
  }
  function onBar(e) {
    const b = e.target.closest("button[data-a]");
    if (!b) return;
    const a = b.getAttribute("data-a"), t = UI.tool;
    if (a === "close") return close();
    if (a === "hintok") { b.parentNode.hidden = true; return; }
    if (a === "pal" || a === "menu") {
      const me = a === "pal" ? UI.pal : UI.menu, other = a === "pal" ? UI.menu : UI.pal;
      other.hidden = true; me.hidden = !me.hidden;
      // 종이 블록을 늘리거나 필기 좌표를 바꾸지 않고 최신 정리본의 연결을 별도 메뉴로 제공한다.
      if (a === "menu" && !me.hidden) {
        const panel = me.querySelector(".ink-transfer");
        const card = UI.st.kind === "concept" && !UI.st.old && liveConcept(UI.st.id);
        const html = card && typeof conceptTransferHtml === "function" ? conceptTransferHtml(card) : "";
        panel.open = false;
        panel.hidden = !html;
        panel.querySelector("div").innerHTML = html;
        panel.querySelectorAll("a").forEach((link) => { link.target = "_blank"; link.rel = "noopener"; });
      }
      return;
    }
    const keepOpen = ["color", "w", "hlc", "hlstraight", "hlonly", "esize", "emode", "scribble", "smooth", "paper", "zin", "zout"].indexOf(a) >= 0;
    if (a === "color") pickColor(b.getAttribute("data-c"));
    else if (a === "tool") {                                       // 볼펜 · 만년필 · 올가미 · 레이저 · 읽기
      const k = b.getAttribute("data-k");
      if (k === "laser" || k === "lasso" || k === "hand") t.kind = t.kind === k ? "pen" : k;
      else { t.kind = "pen"; t.even = k === "ball"; }
      clearLive();
    }
    else if (a === "w") setWidth(Number(b.getAttribute("data-w")));
    else if (a === "wslot") { t.wsel = Number(b.getAttribute("data-i")); t.width = t.wslots[wSel(t)]; if (t.kind !== "pen") t.kind = "pen"; }
    else if (a === "hlc") { t.hlColor = b.getAttribute("data-c"); t.kind = "hl"; }
    else if (a === "hlslot") { t.hlSel = Number(b.getAttribute("data-i")); t.hlW = t.hlSlots[t.hlSel]; t.kind = "hl"; }
    else if (a === "hl") t.kind = t.kind === "hl" ? "pen" : "hl";
    else if (a === "hlstraight") t.hlStraight = !t.hlStraight;
    else if (a === "erase") { t.kind = t.kind === "erase" ? "pen" : "erase"; clearLive(); }
    else if (a === "esize") t.eraseD = Number(b.getAttribute("data-d"));
    else if (a === "emode") t.eraseMode = b.getAttribute("data-m") === "stroke" ? "stroke" : "part";
    else if (a === "scribble") t.scribble = !t.scribble;
    else if (a === "smooth") { const v = Number(b.getAttribute("data-v")); t.smooth = v === 0 || v === 2 ? v : 1; }
    else if (a === "paper") { const p = b.getAttribute("data-p"); if (["ruled", "grid", "dot", "blank"].indexOf(p) >= 0) t.paper = p; }
    else if (a === "hlonly") t.hlOnly = !t.hlOnly;
    else if (a === "engine") {                                     // 엔진을 바꾸면 조각을 전부 다시 그린다(형광펜 층을 쓰는지가 달라진다)
      t.engine = b.getAttribute("data-v") === "1" ? 1 : 2;
      saveTool(); paintBar(); closePalette();
      if (UI.rec) { rebuildRuntime(); layout(true); }
      return status(eng2() ? "새 필기 엔진" : "이전 필기 엔진");
    }
    else if (a === "line") t.line = !t.line;
    else if (a === "finger") t.finger = !t.finger;
    else if (a === "palm") { t.palm = !t.palm; status(t.palm ? "손바닥 무시 — 쓰는 동안에는 손이 닿아도 화면이 움직이지 않습니다" : "손바닥 무시 끔"); }
    else if (a === "rawpen") { t.rawPen = !t.rawPen; status(t.rawPen ? "펜슬 원좌표 직결 — 필터 지연 없이 펜촉 위치 그대로 그립니다" : "펜슬 떨림 보정 켬"); }
    else if (a === "perf") { t.perf = !t.perf; status(t.perf ? "지연 진단 켬 — 한 획 쓰면 Hz · 예측 · ms가 보입니다" : ""); }
    else if (a === "taper") {                                      // 획의 모양이 바뀐다 — 있는 획을 전부 다시 그린다
      t.taper = b.hasAttribute("data-v") ? b.getAttribute("data-v") === "1" : !t.taper;
      saveTool(); paintBar();
      if (UI.rec) { rebuildRuntime(); layout(true); }
      return;
    }
    else if (a === "undo") undo();
    else if (a === "redo") redo();
    else if (a === "margin") { t.margin = !t.margin; UI.zoom = 1; saveTool(); closePalette(); renderSheet(false); layout(true); return; }
    else if (a === "cloze") { UI.cloze = !UI.cloze; UI.content.classList.toggle("cloze", UI.cloze); UI.content.querySelectorAll(".cz-open").forEach((x) => x.classList.remove("cz-open")); }
    else if (a === "read") { const L = g("LEARN"); status(`정독 ${L.markRead(UI.st.id)}회째를 기록했습니다`, "ok"); }
    else if (a === "zin" || a === "zout" || a === "zfit" || a === "zreset") {
      const sr = UI.scroll.getBoundingClientRect(), fr = UI.fit.getBoundingClientRect(), cx = sr.left + sr.width / 2, cy = sr.top + sr.height / 3;
      zoomTo(a === "zfit" || a === "zreset" ? 1 : UI.zoom * (a === "zin" ? 1.25 : 0.8), (cx - fr.left) / UI.s, (cy - fr.top) / UI.s, cx, cy);
    }
    else if (a === "side") { t.side = !t.side; UI.zoom = 1; layout(true); }
    else if (a === "cols") { t.cols = !t.cols; UI.zoom = 1; layout(true); UI.scroll.scrollTop = 0; }
    else if (a === "more") { UI.rec.doc.ph = Math.max(UI.rec.doc.ph, Math.round((UI.geo.p || { h: 0 }).h)) + PAPER_STEP; touched(); layout(false); }
    else if (a === "next") return next();
    else if (a === "cprev" || a === "cnext") {
      const st = UI.st, to = st.list && st.list[st.list.indexOf(st.id) + (a === "cnext" ? 1 : -1)];
      return to ? open("concept", to, { list: st.list }) : undefined;
    }
    else if (a === "key") return openLogin(false);
    else if (a === "flag") { const L = g("LEARN"); L.setFlag(UI.st.q, "want_note", !L.flagsOf(UI.st.q).want_note); }
    if (UI.sel && t.kind !== "lasso") clearSelection();
    if (!keepOpen) closePalette();
    saveTool(); paintBar();
  }
  function pickColor(c) {
    const t = UI.tool;
    if (!hexColor(c)) return;
    t.kind = "pen"; t.color = c.toLowerCase();
    if (t.recent.indexOf(t.color) < 0) t.recent = [t.color].concat(t.recent).slice(0, NQUICK);
  }
  // 굵기를 바꾸면 막대에서 고른 칸(세 칸 중 하나)에 그 값이 들어간다 — 자주 쓰는 굵기 셋을 손에 맞게 둔다
  function setWidth(w) {
    const t = UI.tool;
    t.width = clampW(w); t.wslots[wSel(t)] = t.width;
    if (t.kind !== "pen") t.kind = "pen";
  }
  // 슬라이더 · 색 고르개(막대 안의 input) — 끄는 동안에는 값만 바꾸고, 팔레트는 열어 둔다
  function onBarInput(e) {
    const el = e.target, k = el && el.getAttribute && el.getAttribute("data-in"), t = UI.tool;
    if (!k) return;
    if (k === "custom") pickColor(el.value);
    else if (k === "width") setWidth(Number(el.value));
    else if (k === "hlwidth") { t.hlW = Math.max(HLW_MIN, Math.min(HLW_MAX, Math.round(Number(el.value)))); t.hlSlots[t.hlSel] = t.hlW; t.kind = "hl"; }
    else if (k === "erase") { t.eraseD = Math.max(ERASE_MIN, Math.min(ERASE_MAX, Math.round(Number(el.value)))); t.kind = "erase"; }
    saveTool(); paintBar();
  }
  /* 로그인 — 아이디 · 비밀번호로 이 기기의 동기화 키를 만든다(2026-11-15 사용자 「아이디 · 비밀번호가 맞으면 키가 자동으로 들어가게」).
     키는 기기에서 계산한다(loginKey) — 비밀번호도 키도 서버로 가지 않는다. 「맞는지」는 서버에 둔 확인용 암호문(meta/login-check)이
     그 키로 열리는지로 판정한다. 확인용 암호문이 아직 없으면 처음 만드는 로그인이다(비밀번호를 한 번 더 받는다).
     어느 기기에서든 같은 아이디 · 비밀번호를 넣으면 같은 키가 나온다 → 연결 링크가 필요 없다. */
  async function loginTry(id, pw, pw2) {
    if (!subtle) return { msg: "이 주소에서는 잠그기를 쓸 수 없습니다(https 주소에서 여세요)." };
    const key = await loginKey(id, pw), h = { "content-type": "application/json" };
    let r;
    try { r = await fetch(`${NET.url}?exam=meta&id=login-check`, { headers: h }); }
    catch (e) { return { msg: "서버에 닿지 않아 확인하지 못했습니다 — 연결된 뒤 다시 하세요." }; }
    const isJson = (r.headers.get("content-type") || "").indexOf("json") >= 0;
    if (r.ok) {
      try { await unseal((await r.json()).env, key); } catch (e) { return { msg: "아이디 또는 비밀번호가 다릅니다." }; }
      return { key };
    }
    if (r.status === 404 && isJson) {                             // 아직 로그인이 만들어진 적이 없다
      if (pw2 == null) return { first: true, msg: "처음 만드는 로그인입니다 — 비밀번호를 한 번 더 넣고 「연결」을 누르세요." };
      if (pw2 !== pw) return { first: true, msg: "두 비밀번호가 다릅니다." };
      const w = await fetch(NET.url, { method: "POST", headers: h,
        body: JSON.stringify({ exam: "meta", id: "login-check", sha: null, env: await seal(emptyDoc(), key), device: device() }) });
      if (w.status === 409) return { msg: "방금 다른 기기에서 로그인이 만들어졌습니다 — 다시 「연결」을 누르세요." };
      if (!w.ok) return { msg: "로그인을 저장하지 못했습니다(" + w.status + ")." };
      return { key, created: true };
    }
    if (noServer(r.status)) return { msg: "이 주소에는 동기화 서버가 없습니다 — my-github-test.pages.dev 에서 여세요." };
    return { msg: "확인하지 못했습니다(" + r.status + ")." };
  }
  async function applyKey(key) {
    const f = g("onSyncKeyChange"), inp = document.getElementById("syncKey");
    if (inp) inp.value = key;
    if (typeof MEDKOS_SYNC === "object") MEDKOS_SYNC.set(key);
    else try { localStorage.setItem("medkos_sync_key", key); } catch (e) { /* 저장 못 함 — 아래 pass() 가 빈 값 */ }
    NET.available = null;
    if (UI.el) paintBar();
    if (UI.rec) pushNow(); else flushAll();
    try { if (typeof f === "function") await f(key); } catch (e) { /* 오답 · 학습 기록 동기화는 앱이 다시 시도한다 */ }
  }
  // gate = 앱을 열 때 띄우는 로그인 화면(뒤가 보이지 않는다). 아니면 필기장 · 동기화 설정에서 연 작은 창.
  const SKIP = "medkos_login_skip";                              // 이번에 연 동안은 로그인 화면을 다시 띄우지 않는다
  /* 앱을 열 때 로그인(2026-11-15 사용자 「필기에만 걸지 말고 MedKOS 들어갈 때」) — 이 기기에 키가 없으면 첫 화면 위에 로그인 화면을 띄운다.
     한 번 로그인하면 키가 기기에 남아 다시 묻지 않는다. 이것은 **기록을 맞추는 문**이지 잠금장치가 아니다 — 문항과 앱은 공개 저장소에 있어
     화면을 가려도 막지 못한다. 그래서 「로그인 없이 쓰기」를 둔다(연결이 없을 때 · 비밀번호를 잊었을 때 앱에 갇히지 않게). */
  function gateIfNeeded() {
    if (HOST) return;                                             // 곁 화면(유전체학)에서는 들어오자마자 로그인 화면을 띄우지 않는다 — 로그인은 필기장의 「보기 ▸ 로그인」
    let skipped = false;
    try { skipped = sessionStorage.getItem(SKIP) === "1"; } catch (e) { /* 저장소 없음 — 띄운다 */ }
    if (pass() || skipped || !subtle || location.protocol === "file:") return;
    openLogin(true);
  }
  function logout() {
    if (!pass()) return alert("이 기기는 로그인돼 있지 않습니다.");
    if (!confirm("이 기기에서 로그아웃합니다(동기화 키를 지웁니다).\n기기에 저장된 오답 · 필기는 남고, 다시 로그인하면 이어서 맞춰집니다.")) return;
    applyKey("").then(() => { try { sessionStorage.removeItem(SKIP); } catch (e) { /* 무시 */ } gateIfNeeded(); });
  }
  function openLogin(gate) {
    gate = gate === true;
    closePalette();
    let el = document.getElementById("inkLogin");
    if (!el) {
      el = document.createElement("div");
      el.id = "inkLogin"; el.className = "ink-login hidden";
      el.innerHTML = `<form class="card" autocomplete="on">
        <h2>🔑 MedKOS 로그인</h2>
        <p class="muted small">아이디와 비밀번호로 이 기기의 동기화 키를 만듭니다. 다른 기기에서도 <b>같은 아이디 · 비밀번호</b>를 넣으면 같은 키가 들어가 오답 · 학습 기록 · 필기가 맞춰집니다.
          비밀번호는 서버로 보내지 않습니다 — 잊으면 되찾을 방법이 없으니 기기의 비밀번호 저장에 맡기세요.</p>
        <label>아이디<input name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required /></label>
        <label>비밀번호<input name="password" type="password" autocomplete="current-password" minlength="8" required /></label>
        <label class="ink-login-2" hidden>비밀번호 한 번 더(처음 만들 때)<input name="password2" type="password" autocomplete="new-password" /></label>
        <p class="ink-login-m" role="status"></p>
        <div class="row"><button type="submit" class="primary">연결</button><button type="button" data-a="cancel">닫기</button></div>
      </form>`;
      document.body.appendChild(el);
      const form = el.querySelector("form"), msg = el.querySelector(".ink-login-m"), two = el.querySelector(".ink-login-2");
      el.querySelector("[data-a=cancel]").onclick = () => {
        if (el.classList.contains("gate")) { try { sessionStorage.setItem(SKIP, "1"); } catch (e) { /* 다음에 또 묻는다 */ } }
        el.classList.add("hidden");
      };
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const id = form.username.value.trim(), pw = form.password.value, btn = form.querySelector("[type=submit]");
        if (!id || pw.length < 8) { msg.textContent = "아이디와 8자 이상의 비밀번호를 넣으세요."; return; }
        btn.disabled = true; msg.textContent = "확인하는 중…";
        let out;
        try { out = await loginTry(id, pw, two.hidden ? null : form.password2.value); }
        catch (err) { out = { msg: "확인하지 못했습니다(" + String((err && err.message) || err) + ")." }; }
        btn.disabled = false;
        if (out.first) { two.hidden = false; form.password2.focus(); }
        if (!out.key) { msg.textContent = out.msg; return; }
        const old = pass();
        if (old && old !== out.key && !confirm("이 기기에는 이미 다른 동기화 키가 들어 있습니다.\n바꾸면 예전 키로 올린 필기는 이 로그인으로 열리지 않습니다. 바꿀까요?")) { msg.textContent = "바꾸지 않았습니다."; return; }
        msg.textContent = out.created ? "로그인을 만들었습니다 — 이 기기의 필기를 올립니다." : "맞습니다 — 이 기기에 키를 넣고 필기를 맞춥니다.";
        await applyKey(out.key);
        form.password.value = ""; form.password2.value = ""; two.hidden = true;
        setTimeout(() => el.classList.add("hidden"), 1200);
      });
    }
    el.querySelector(".ink-login-m").textContent = pass() ? "이 기기에는 이미 키가 들어 있습니다. 다른 로그인으로 바꿀 때만 넣으세요." : "";
    el.classList.toggle("gate", gate);
    el.querySelector("[data-a=cancel]").textContent = gate ? "로그인 없이 쓰기(이 기기에만 저장)" : "닫기";
    el.classList.remove("hidden");
    if (!gate) el.querySelector("input[name=username]").focus();
  }

  /* 배치 — 종이를 화면에 맞춘다. 덩이의 자리(왼쪽 · 위)를 다시 재고, 보이는 조각만 다시 그린다.
     가로로 넓은 화면(아이패드 가로)에서 문항은 「나란히」 — 왼쪽에 문항 · 보기 · 해설, 오른쪽에 여백 — 로 놓고,
     문항 + 보기가 한 화면에 담기도록 배율을 낮춘다(3판 — 「문제 전체가 화면에 담겨야」).
     획은 덩이 왼쪽 위에서 잰 좌표라, 세로로 쌓든 나란히 놓든 같은 덩이의 같은 자리에 그려진다. */
  const GAP = 20, MIN_S = 0.62;
  function layout(resetTiles) {
    const st = UI.st || {}, cw = UI.scroll.clientWidth, ch = UI.scroll.clientHeight;
    const paper = UI.content.querySelector('[data-b="p"]');
    if (paper) paper.style.minHeight = UI.rec.doc.ph + "px";
    const keepTop = UI.scroll.scrollTop / (UI.s || 1);
    UI.fitW = cw; UI.fitH = ch;
    const wide = st.kind === "q" && cw >= 900 && cw > ch * 1.15;
    const side = wide && UI.tool.side;
    UI.wide = wide;
    UI.content.classList.toggle("side", side);
    UI.el.querySelector("[data-a=side]").hidden = !wide;
    // 정리본 두 단(2026-11-15 「한 내용이 한 쪽에」) — 절(덩이)의 폭은 한 단일 때와 같고(764), 단 사이를 56 으로 띄워 둘째 단의 덩이가
    // 정확히 820 오른쪽에 온다. 덩이는 단 사이에서 쪼개지지 않는다(CSS break-inside) — 획은 덩이 왼쪽 위 기준이라 어느 쪽으로 보든 같은 자리.
    const canCols = st.kind === "concept" && !st.src && cw >= 700;      // 곁 화면의 긴 글(유전체학)은 한 단 — 두 단이면 단 하나가 화면 수십 장 길이가 된다
    const cols = canCols && UI.tool.cols;
    UI.content.classList.toggle("cols", cols);
    UI.el.querySelector("[data-a=cols]").hidden = !canCols;
    // 코넬 여백(2026-11-23) — 정리본 오른쪽에 줄노트 칸(덩이 이름 "m")을 붙인다. 절(덩이)의 자리와 폭은 그대로라 전에 쓴 필기가 밀리지 않는다.
    // 여백에 쓴 필기가 있으면 꺼 두어도 보인다(안 보이면 잃어버린 줄 안다).
    const mg = st.kind === "concept" && (UI.tool.margin || UI.hasM) ? MARGIN_W : 0;
    UI.content.classList.toggle("margin", !!mg);
    const SW = (side ? 2 * W + GAP : cols ? 2 * W : W) + mg;
    if (SW !== UI.SW) { UI.SW = SW; resetTiles = true; }
    UI.sheet.style.width = SW + "px";
    let base = Math.min((cw - 12) / SW, 1.5);
    const qb = UI.content.querySelector('[data-b="q"]'), ob = UI.content.querySelector('[data-b="o"]');
    if (st.kind === "q" && qb && ob) {                            // 문항 + 보기가 한 화면에 담기는 배율
      const sH = (ch - 16) / (qb.offsetHeight + ob.offsetHeight + 8);
      if (side) base = Math.min(base, Math.max(sH, MIN_S));
      else if (sH < base && sH >= base * 0.72) base = sH;
    }
    UI.zoom = Math.max(ZMIN, Math.min(ZMAX, UI.zoom));
    const s = Math.max(0.25, Math.min(S_MAX, base * UI.zoom));
    if (Math.abs(s - UI.s) > 1e-4) resetTiles = true;
    UI.s = s;
    // 조각은 화면 px 로 크기가 고정이라(TPX) 배율이 곧 선명도다 — 확대하면 조각이 덮는 종이 넓이가 줄고 화소 밀도는 그만큼 오른다.
    UI.q = UI.s * (window.devicePixelRatio || 1);
    UI.TL = TPX / UI.s;                                           // 조각 한 변(종이 px)
    UI.step = Math.max(0.2, 1.6 / UI.q);                          // 획을 이 길이(종이 px)로 잘게 나눠 그린다 ≈ 화면 1.6 화소
    // 종이만 transform 으로 맞춘다. 필기 층(캔버스)은 종이 **밖**(형제)에 화면 px 로 둔다 — 캔버스가 transform 안에 있으면 Safari 가
    // 종이를 통째로 한 장의 그림(저해상도)으로 굳힌 뒤 늘려서 글자가 흐려진다(2026-11-15 「PDF 를 필기 앱으로 열었을 때만큼 선명하게」).
    UI.sheet.style.transform = `scale(${UI.s})`;
    UI.geo = {}; UI.first = "";
    const c0 = UI.content.getBoundingClientRect(), art = UI.content.querySelector(".ink-cn article"), a0 = art ? art.getBoundingClientRect().left : c0.left;
    UI.content.querySelectorAll("[data-b]").forEach((b) => {
      const k = b.getAttribute("data-b"), r = b.getBoundingClientRect(), blk = b.classList.contains("ink-block"), left = (r.left - c0.left) / UI.s;
      // x = 획의 기준점 · hx = 실제 왼쪽(어느 덩이에 쓰는지 고를 때). 종이의 큰 덩이(문항 · 보기 · 해설 · 여백)는 둘이 같고,
      // 정리본의 절은 기준점이 단의 왼쪽 끝(첫 단 0 · 둘째 단 820)이다 — 한 단일 때 쓴 필기와 같은 좌표.
      UI.geo[k] = { x: blk ? left : Math.max(0, Math.round((r.left - a0) / UI.s)), hx: left, tol: blk ? 4 : 28, y: (r.top - c0.top) / UI.s, w: r.width / UI.s, h: r.height / UI.s };
      if (!UI.first) UI.first = k;
    });
    UI.sheetH = UI.content.offsetHeight;
    UI.fit.style.width = Math.ceil(SW * UI.s) + "px";
    UI.fit.style.height = Math.ceil(UI.sheetH * UI.s) + "px";
    UI.layer.style.width = SW * UI.s + "px";
    UI.layer.style.height = UI.sheetH * UI.s + "px";
    UI.rc = null;                                                 // 자리 값은 다음 입력 때 다시 잰다
    clearActive();
    const zb = UI.el.querySelector("[data-a=zreset]");
    if (zb) { const pct = Math.round((UI.zoom || 1) * 100); zb.hidden = Math.abs(pct - 100) < 2; zb.textContent = pct + "%"; }
    if (resetTiles) { dropTiles(); UI.scroll.scrollTop = keepTop * UI.s; } else allTiles((t) => { t.stale = true; });
    sizeLive();
    ensureTiles();
    if (UI.sel && !UI.act) { drawSelection(); showSelBar(); }
  }
  const ZMIN = 0.5, ZMAX = 6, S_MAX = 4;
  // 배율을 바꾸되 종이의 (lx, ly) 가 화면의 (cx, cy) 에 그대로 있게 한다(두 손가락 가운데 · 단추는 화면 위쪽 1/3).
  function zoomTo(z, lx, ly, cx, cy) {
    UI.zoom = Math.max(ZMIN, Math.min(ZMAX, z));
    layout(true);
    const fr = UI.fit.getBoundingClientRect();
    UI.scroll.scrollLeft += fr.left + lx * UI.s - cx;
    UI.scroll.scrollTop += fr.top + ly * UI.s - cy;
    ensureTiles();
    if (UI.sel && !UI.act) { drawSelection(); showSelBar(); }
  }
  function killTile(t) { t.c.width = t.c.height = 0; t.c.remove(); }
  function dropTiles() { allTiles(killTile); UI.tiles.clear(); UI.htiles.clear(); }
  function allTiles(fn) { UI.tiles.forEach(fn); UI.htiles.forEach(fn); }
  // 형광펜 층(엔진 2) — 형광펜 획이 하나라도 있을 때만 조각을 만든다(없으면 메모리를 쓰지 않는다)
  const useHl = () => eng2() && UI.hasHl;
  function makeTile(map, parent, ix, iy, hl) {
    const key = ix + "," + iy;
    let t = map.get(key);
    if (!t) {
      const c = document.createElement("canvas");
      c.className = "ink-tile";
      c.style.left = ix * TPX + "px"; c.style.top = iy * TPX + "px"; c.style.width = c.style.height = TPX + "px";
      const s = UI.s;
      c.width = c.height = Math.max(1, Math.round(TPX * UI.q / s));
      parent.appendChild(c);
      t = { c, ix, iy, k: c.width / UI.TL, stale: true, hl: hl };
      map.set(key, t);
    }
    if (t.stale) paintTile(t);
    return t;
  }
  // 보이는 곳(위아래로 한 줄 더)에만 조각을 둔다. 조각 = 화면 TPX 정사각, 화소는 TPX × 기기 배율 — 확대 배율과 무관하게 같은 메모리.
  function ensureTiles() {
    if (!UI.rec || UI.pinch) return;
    const TL = UI.TL, s = UI.s, fr = UI.fit.getBoundingClientRect(), sr = UI.scroll.getBoundingClientRect();
    const vx0 = (sr.left - fr.left) / s, vy0 = (sr.top - fr.top) / s, vx1 = vx0 + sr.width / s, vy1 = vy0 + sr.height / s;
    const x0 = Math.max(0, Math.floor(vx0 / TL)), x1 = Math.min(Math.ceil(UI.SW / TL) - 1, Math.floor(vx1 / TL));
    const y0 = Math.max(0, Math.floor(vy0 / TL) - 1), y1 = Math.min(Math.ceil(UI.sheetH / TL) - 1, Math.floor(vy1 / TL) + 1);
    const hl = useHl();
    [UI.tiles, UI.htiles].forEach((map) => map.forEach((t, k) => {
      if (t.ix < x0 || t.ix > x1 || t.iy < y0 || t.iy > y1 || (t.hl && !hl)) { killTile(t); map.delete(k); }
    }));
    for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
      makeTile(UI.tiles, UI.layer, ix, iy, false);
      if (hl) makeTile(UI.htiles, UI.hlLayer, ix, iy, true);
    }
  }
  const NOWHERE = { x: 0, y: 0, w: W, h: 0 };
  const org = (b) => UI.geo[b] || UI.geo[UI.first] || NOWHERE;                     // 이름이 사라진 덩이의 필기는 맨 위 덩이로
  const veiled = (sid) => UI.hideOld && !UI.mine[sid];                              // 푸는 중 — 전에 쓴 필기는 채점 뒤에
  function hiddenBlock(b) {
    if (b === "m") return !UI.geo.m;                                // 코넬 여백이 없는 종이(문항 등)에서는 여백 필기를 그리지 않는다
    if (b !== "e") return false;
    const d = UI.content.querySelector("details.ink-ex");
    return !d || !d.open;
  }
  // 조각의 그리기 판 — 종이 좌표로 그리면 되게 변환을 걸어 둔다(조각 밖은 저절로 잘린다)
  function tileCtx(t) {
    const ctx = t.c.getContext("2d");
    ctx.setTransform(t.k, 0, 0, t.k, -t.ix * UI.TL * t.k, -t.iy * UI.TL * t.k);
    return ctx;
  }
  function paintTile(t) {
    const ctx = tileCtx(t), TL = UI.TL, X0 = t.ix * TL, Y0 = t.iy * TL;
    t.stale = false;
    ctx.clearRect(X0 - 1, Y0 - 1, TL + 2, TL + 2);
    const split = useHl();                                        // 형광펜 층이 있으면 형광펜은 그 층에만, 펜은 펜 층에만
    Object.keys(UI.rt).forEach((sid) => {
      const st = UI.rt[sid];
      if (hiddenBlock(st.b) || veiled(sid) || (UI.selHide && UI.selHide.has(sid))) return;
      if (split ? !!st.t !== !!t.hl : t.hl) return;
      const o = org(st.b), m = st.w + 12;
      if (o.y + st.y1 + m < Y0 || o.y + st.y0 - m > Y0 + TL || o.x + st.x1 + m < X0 || o.x + st.x0 - m > X0 + TL) return;
      drawStroke(ctx, st, o.x, o.y);
    });
  }
  function staleRect(x0, y0, x1, y1) {
    const TL = UI.TL;
    allTiles((t) => { if (t.ix * TL <= x1 && (t.ix + 1) * TL >= x0 && t.iy * TL <= y1 && (t.iy + 1) * TL >= y0) t.stale = true; });
  }

  /* 획 그리기 — 「펜으로 쓴 것처럼」(3판).
     점과 점을 직선으로 잇지 않는다: 이웃한 두 점의 가운데에서 가운데로, 그 사이 점을 당김점으로 하는 곡선을 잇고(모서리가 서지 않는다),
     그 곡선을 화면 1.6 화소 길이로 잘게 나눠 굵기를 조금씩 바꿔 가며 그린다(구슬 꿴 듯한 마디가 없다).
     굵기 = 기본은 **고른 굵기**(직선으로 그을 때와 같은 선 — 써 본 뒤 「굵기가 달라지는 것보다 이게 낫다」). 「힘 · 빠르기에 따라」를 고르면
     압력(펜슬) 또는 빠르기(손가락 · 마우스 — 빠르면 가늘다)를 앞 점과 섞은 값. 쓰는 동안과 다시 그릴 때가 같은 식이다. */
  // 굵기 곡선(2026-11-23 「굵기 변화가 부자연스럽다」) — 전에는 0.4배 ~ 1.6배(네 배 차이)라 힘을 조금만 달리해도 굵기가 출렁였다.
  // 이제 0.6배 ~ 1.3배이고 약한 힘 쪽이 완만하다. 힘 0.5(볼펜 · 직선 · 손가락)는 전과 같이 정확히 1배다.
  const penW = (w, p) => w * (0.6 + 0.6964 * Math.pow(Math.max(0, p), 0.8));
  function widthsOf(pts, w) {
    const n = pts.length / 3, ws = new Array(n);
    for (let i = 0; i < n; i++) ws[i] = i ? ws[i - 1] * 0.55 + penW(w, pts[i * 3 + 2]) * 0.45 : penW(w, pts[2]);
    return ws;
  }
  function piece(ctx, ax, ay, cx, cy, bx, by, wa, wb) {
    const len = Math.hypot(cx - ax, cy - ay) + Math.hypot(bx - cx, by - cy);
    const k = Math.max(1, Math.min(96, Math.ceil(len / UI.step)));
    let px = ax, py = ay;
    for (let j = 1; j <= k; j++) {
      const t = j / k, u = 1 - t;
      const x = u * u * ax + 2 * u * t * cx + t * t * bx, y = u * u * ay + 2 * u * t * cy + t * t * by;
      ctx.lineWidth = wa + (wb - wa) * (t - 0.5 / k);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
      px = x; py = y;
    }
  }
  function hlPath(ctx, p, dx, dy) {                               // 형광펜 — 굵기가 고르니 한 번에 그려 이음매가 겹쳐 보이지 않게
    const n = p.length / 3;
    ctx.beginPath(); ctx.moveTo(p[0] + dx, p[1] + dy);
    for (let i = 1; i < n - 1; i++) ctx.quadraticCurveTo(p[i * 3] + dx, p[i * 3 + 1] + dy, (p[i * 3] + p[i * 3 + 3]) / 2 + dx, (p[i * 3 + 1] + p[i * 3 + 4]) / 2 + dy);
    ctx.lineTo(p[(n - 1) * 3] + dx, p[(n - 1) * 3 + 1] + dy);
    ctx.stroke();
  }
  // 띠 · 원(ribbon 이 만든 도형)을 한 길에 담아 **한 번만** 채운다 — 만년필 획 하나에 fill 한 번
  function fillShapes(ctx, shapes) {
    ctx.beginPath();
    for (let i = 0; i < shapes.length; i++) {
      const q = shapes[i];
      if (q[0] === 0) { ctx.moveTo(q[1] + q[3], q[2]); ctx.arc(q[1], q[2], q[3], 0, 6.2832); }
      else { ctx.moveTo(q[1], q[2]); for (let k = 3; k < q.length; k += 2) ctx.lineTo(q[k], q[k + 1]); ctx.closePath(); }
    }
    ctx.fill();
  }
  const ribbonStep = () => Math.max(0.3, UI.step * 1.5);          // 만년필 표본 간격(종이 px) ≈ 화면 2.4 화소
  function drawStroke(ctx, st, dx, dy) {
    const p = st.pts, n = p.length / 3;
    ctx.strokeStyle = ctx.fillStyle = st.c;
    ctx.lineJoin = "round";
    if (st.t === 1) {
      ctx.globalAlpha = 0.32; ctx.lineCap = "butt"; ctx.lineWidth = st.w;
      if (n === 1) { ctx.fillRect(p[0] + dx - st.w / 2, p[1] + dy - st.w / 2, st.w, st.w); } else hlPath(ctx, p, dx, dy);
      ctx.globalAlpha = 1;
      return;
    }
    ctx.globalAlpha = 1; ctx.lineCap = "round";
    const ws = st.ws;
    if (n === 1) { ctx.beginPath(); ctx.arc(p[0] + dx, p[1] + dy, Math.max(0.7, penW(st.w, p[2]) * 0.55), 0, 6.3); ctx.fill(); return; }
    if (eng2()) {
      // 엔진 2 — 볼펜(고른 굵기)은 길 하나를 한 번에 긋고, 만년필은 띠를 한 번에 채운다(모양 캐시).
      if (st.even) { ctx.lineWidth = ws[0]; hlPath(ctx, p, dx, dy); }
      else {
        const step = ribbonStep();
        if (!st._sh || st._shStep !== step) { st._sh = ribbon(strokeSamples(p, ws, step, 0, 0)); st._shStep = step; }
        ctx.save(); ctx.translate(dx, dy); fillShapes(ctx, st._sh); ctx.restore();
      }
      return;
    }
    let ax = p[0] + dx, ay = p[1] + dy, wa = ws[0];
    for (let i = 1; i < n - 1; i++) {
      const mx = (p[i * 3] + p[i * 3 + 3]) / 2 + dx, my = (p[i * 3 + 1] + p[i * 3 + 4]) / 2 + dy, wm = (ws[i] + ws[i + 1]) / 2;
      piece(ctx, ax, ay, p[i * 3] + dx, p[i * 3 + 1] + dy, mx, my, wa, wm);
      ax = mx; ay = my; wa = wm;
    }
    const lx = p[(n - 1) * 3] + dx, ly = p[(n - 1) * 3 + 1] + dy;
    piece(ctx, ax, ay, (ax + lx) / 2, (ay + ly) / 2, lx, ly, wa, n === 2 ? ws[1] : ws[n - 1]);
  }
  function runtime(sid, s) {
    const pts = unpack(s.d);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i += 3) {
      x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]);
    }
    const w = s.w || WIDTHS[2], t = s.t ? 1 : 0;
    // 「획 끝 가늘게」가 켜져 있으면 들머리 · 꼬리의 굵기가 달라지므로 고른 굵기 획도 띠로 그린다(두 점짜리 직선 · 원은 그대로 고르다)
    const ws = t ? null : (UI.tool.taper ? taperWs(pts, widthsOf(pts, w)) : widthsOf(pts, w));
    const even = !t && evenStroke(pts) && ws.every((x) => Math.abs(x - ws[0]) < 1e-6);
    return { id: sid, c: s.c || COLORS[0], w, t, b: s.b || "p", pts, x0, x1, y0, y1, ws, even };
  }
  // 획 하나를 그릴 준비 — 형광펜 층 · 코넬 여백이 필요한지도 여기서 안다
  function addRt(sid, s) {
    const r = UI.rt[sid] = runtime(sid, s);
    if (r.t) UI.hasHl = true;
    if (r.b === "m") UI.hasM = true;
    return r;
  }
  function rebuildRuntime() {
    UI.rt = {}; UI.hasHl = false; UI.hasM = false;
    Object.keys(UI.rec.doc.s).forEach((sid) => addRt(sid, UI.rec.doc.s[sid]));
  }
  function staleFor(st) {
    const o = org(st.b), m = (st.w || 16) + 12;
    staleRect(o.x + st.x0 - m, o.y + st.y0 - m, o.x + st.x1 + m, o.y + st.y1 + m);
  }

  /* 쓰는 중에만 쓰는 덧층 — 활성 획(UI.active) + 펜 끝 · 미리보기(UI.live).
     화면 크기 한 장이고, 종이 좌표로 그릴 수 있게 변환을 걸어 둔다. */
  function sizeLive() {
    const d = window.devicePixelRatio || 1;
    const w = Math.round(UI.el.clientWidth * d), h = Math.round(UI.el.clientHeight * d);
    [UI.live, UI.active].forEach((c) => { if (c && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } });
    UI.actBox = null;
  }
  /* 자리 값 — 필기 층 · 덧층 · 스크롤 창이 화면 어디에 있는지와 배율(엔진 2 · 2026-11-23 「지연 제거」).
     3판은 점 하나마다 getBoundingClientRect 를 불러(펜슬은 한 프레임에 여러 점) 그때마다 배치를 강제로 다시 계산시켰다.
     이제 획을 시작할 때 한 번 재고(pointerdown), 스크롤 · 배치 · 창 크기가 바뀔 때만 버린다 — 쓰는 동안 DOM 을 재는 일이 없다.
     이전 엔진(1)은 예전처럼 매번 잰다. */
  function measure() {
    if (UI.rc && eng2()) return UI.rc;
    const lr = UI.layer.getBoundingClientRect(), ar = UI.active ? UI.active.getBoundingClientRect() : null;
    const er = ar && ar.width > 0 ? ar : UI.el.getBoundingClientRect(), sr = UI.scroll.getBoundingClientRect();
    const d = window.devicePixelRatio || 1;
    const dx = UI.active && UI.active.width && er.width ? UI.active.width / er.width : d;
    const dy = UI.active && UI.active.height && er.height ? UI.active.height / er.height : d;
    UI.rc = { l: lr.left, t: lr.top, s: lr.width / UI.SW, d, dx, dy, ox: lr.left - er.left, oy: lr.top - er.top,
              cx: (sr.left - er.left) * d, cy: (sr.top - er.top) * d, cw: sr.width * d, ch: sr.height * d };
    return UI.rc;
  }
  function activeCtx() {
    const ctx = UI.actCtx || UI.active.getContext("2d"), m = measure();
    ctx.setTransform(m.dx * m.s, 0, 0, m.dy * m.s, m.dx * m.ox, m.dy * m.oy);
    ctx.globalAlpha = 1;
    return ctx;
  }
  function actRect(x0, y0, x1, y1, pad) {
    const m = measure(), kx = m.dx * m.s, ky = m.dy * m.s, px = (pad || 0) * kx + 6, py = (pad || 0) * ky + 6;
    const r = [Math.floor(Math.min(x0, x1) * kx + m.dx * m.ox - px), Math.floor(Math.min(y0, y1) * ky + m.dy * m.oy - py),
               Math.ceil(Math.max(x0, x1) * kx + m.dx * m.ox + px), Math.ceil(Math.max(y0, y1) * ky + m.dy * m.oy + py)];
    const u = UI.actBox;
    UI.actBox = u ? [Math.min(u[0], r[0]), Math.min(u[1], r[1]), Math.max(u[2], r[2]), Math.max(u[3], r[3])] : r;
  }
  function clearActive() {
    const c = UI.active;
    if (!c) return;
    const ctx = UI.actCtx || c.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (UI.actBox) ctx.clearRect(UI.actBox[0], UI.actBox[1], UI.actBox[2] - UI.actBox[0], UI.actBox[3] - UI.actBox[1]);
    else ctx.clearRect(0, 0, c.width, c.height);
    UI.actBox = null;
  }
  // 덧층 그리기 판. 엔진 2 는 화면 한 장을 통째로 지우지 않고 **앞에 그린 네모(UI.tip)만** 지운다.
  function liveCtx() {
    const c = UI.live, ctx = UI.liveCtx2d || c.getContext("2d"), m = measure();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (eng2() && UI.tip) ctx.clearRect(UI.tip[0], UI.tip[1], UI.tip[2] - UI.tip[0], UI.tip[3] - UI.tip[1]);
    else ctx.clearRect(0, 0, c.width, c.height);
    UI.tip = null;
    ctx.setTransform(m.dx * m.s, 0, 0, m.dy * m.s, m.dx * m.ox, m.dy * m.oy);
    ctx.globalAlpha = 1;
    return ctx;
  }
  // 덧층에 방금 그린 것의 자리(종이 좌표 네모 + 여유)를 적어 둔다 — 다음 liveCtx 가 이 네모만 지운다
  function tipRect(x0, y0, x1, y1, pad) {
    const m = measure(), kx = m.dx * m.s, ky = m.dy * m.s, px = (pad || 0) * kx + 4, py = (pad || 0) * ky + 4;
    const r = [Math.floor(Math.min(x0, x1) * kx + m.dx * m.ox - px), Math.floor(Math.min(y0, y1) * ky + m.dy * m.oy - py),
               Math.ceil(Math.max(x0, x1) * kx + m.dx * m.ox + px), Math.ceil(Math.max(y0, y1) * ky + m.dy * m.oy + py)];
    const u = UI.tip;
    UI.tip = u ? [Math.min(u[0], r[0]), Math.min(u[1], r[1]), Math.max(u[2], r[2]), Math.max(u[3], r[3])] : r;
  }
  function clearLive() {
    const c = UI.live, ctx = UI.liveCtx2d || c.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
    UI.tip = null;
    c.classList.remove("mul");
    if (UI.laser.length) drawLaser();                             // 레이저 자취는 남아 있는 동안 다시 그린다
    else if (UI.sel && !UI.act) drawSelection();
  }

  /* 입력 — 펜 · 마우스는 쓰고, 손가락은 넘긴다(손가락 쓰기를 켜면 한 손가락 = 쓰기 · 두 손가락 = 넘기기). */
  function pt(e) {
    const m = measure();
    return [(e.clientX - m.l) / m.s, (e.clientY - m.t) / m.s];
  }
  const ptXY = (x, y) => { const m = measure(); return [(x - m.l) / m.s, (y - m.t) / m.s]; };
  function blockAt(x, y) {
    let best = "", by = -1;
    Object.keys(UI.geo).forEach((b) => {
      const o = UI.geo[b];
      if (hiddenBlock(b) || y < o.y || o.y <= by || x < o.hx - o.tol || x > o.hx + o.w + o.tol) return;
      by = o.y; best = b;
    });
    return best || (UI.geo.p ? "p" : UI.first);
  }
  // 애플 펜슬 실사용 필압 곡선 + 만년필 속도 감응, 손가락 · 마우스는 빠르기로 흉내 낸다
  function pressureOf(e, a, x, y) {
    if (UI.tool.even) return 0.5;                                // 고른 굵기 — 직선으로 그을 때와 같은 선
    if ((e.pointerType === "pen" || (a && a.type === "pen")) && e.pressure > 0) {
      if (!a) return penPressure(e.pressure, null, 0, true);
      const n = a.pts.length, dt = Math.max(1, (e.timeStamp || 0) - a.lt), v = Math.hypot(x - a.pts[n - 3], y - a.pts[n - 2]) / dt;
      return penPressure(e.pressure, a.pts[n - 1], v, true);
    }
    if (!a) return 0.5;
    const n = a.pts.length, dt = Math.max(1, (e.timeStamp || 0) - a.lt), v = Math.hypot(x - a.pts[n - 3], y - a.pts[n - 2]) / dt;
    return a.pts[n - 1] * 0.7 + Math.max(0.22, Math.min(0.72, 0.72 - v * 0.35)) * 0.3;
  }
  function bindInput() {
    const L = UI.layer;
    const tapUnder = (e) => {
      L.style.pointerEvents = "none";
      const under = document.elementFromPoint(e.clientX, e.clientY);
      L.style.pointerEvents = "";
      const hit = under && under.closest && under.closest(TAPPABLE);
      if (hit && UI.content.contains(hit)) { UI.tapAt = Date.now(); hit.click(); return true; }
      return false;
    };
    // 펜슬이 화면을 끌지 않게(iPadOS 는 펜슬로도 스크롤한다) · 쓰는 동안 손바닥이 화면을 밀지 않게
    L.addEventListener("touchstart", (e) => {
      const stylus = [].some.call(e.changedTouches, (t) => t.touchType === "stylus");
      if (stylus || UI.tool.finger || UI.act || Date.now() - UI.lastPen < 500) e.preventDefault();
    }, { passive: false });
    // 쓰는 동안의 굵기 — 「획 끝 가늘게」가 켜져 있으면 들머리(a.tp 길이)에서 가늘게 시작한다. 꼬리는 펜을 뗀 뒤 다시 그릴 때 가늘어진다
    const liveW = (a, w, d) => (a.tp ? w * taperAt(d, a.tp) : w);
    L.addEventListener("pointerdown", (e) => {
      closePalette();
      // 펜을 댔다 — 손으로 넘기던 것(얹은 손바닥이었다)을 버리고 그 전 자리로 되돌린다. 손가락 · 마우스면 미끄러지던 것만 멈춘다
      if (e.pointerType === "pen" && UI.dropGesture) UI.dropGesture(); else if (UI.stopGlide) UI.stopGlide();
      if (e.pointerType === "touch" && !UI.tool.finger) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (UI.act) {                                              // 손가락 쓰기 중 둘째 손가락 → 쓰던 획을 버리고 넘기기로
        if (e.pointerType === "touch" && UI.act.type === "touch") { cancelStroke(); UI.act = { pan: true, id: e.pointerId, y: e.clientY, x: e.clientX }; }
        return;
      }
      e.preventDefault();
      try { L.setPointerCapture(e.pointerId); } catch (_) { /* 무시 */ }
      // 획을 시작할 때 자리 값을 한 번 잰다 — 쓰는 동안에는 다시 재지 않는다. 펜으로 방금(RC_KEEP ms 안)까지 쓰던 중이면 그 값을 그대로 쓴다:
      // 스크롤 · 배치 · 확대가 바뀌면 그쪽에서 이미 버리므로, 글자를 이어 쓰는 동안 획마다 배치를 강제로 다시 계산시키지 않는다(2026-11-24)
      if (!(e.pointerType === "pen" && Date.now() - UI.lastPen < RC_KEEP)) UI.rc = null;
      let p = pt(e);
      if (e.pointerType === "pen") {
        UI.lastPen = Date.now();
        if (!UI.tool.pencil) {                                     // 이 기기에서 펜슬을 처음 썼다 → 펜 모드(한 손가락 · 손바닥으로는 넘기지 않는다)
          UI.tool.pencil = true; saveTool(); paintBar();
          if (penMode()) { UI.el.querySelector(".ink-hint").hidden = false; UI.rc = null; p = pt(e); }      // 한 번만 알린다(배치가 밀린다 → 자리 값을 다시 잰다)
        }
      }
      if (UI.tool.kind === "hand") {
        UI.act = { id: e.pointerId, type: e.pointerType, pan: true, tapCheck: true, cx: e.clientX, cy: e.clientY, x: e.clientX, y: e.clientY, t0: Date.now(), moved: false };
        return;
      }
      if (UI.tool.kind === "lasso") {
        if (UI.sel) {
          const b0 = UI.sel.box, hr = 18 / measure().s;
          if (Math.hypot(p[0] - b0[2], p[1] - b0[3]) <= hr) {
            UI.act = { id: e.pointerId, type: e.pointerType, selDrag: "scale", cx: e.clientX, cy: e.clientY, x0: p[0], y0: p[1], dx: 0, dy: 0, sx: 1, sy: 1, box0: b0.slice(), moved: false, t0: Date.now() };
            return;
          }
          if (p[0] >= b0[0] - 8 && p[0] <= b0[2] + 8 && p[1] >= b0[1] - 8 && p[1] <= b0[3] + 8) {
            UI.act = { id: e.pointerId, type: e.pointerType, selDrag: "move", cx: e.clientX, cy: e.clientY, x0: p[0], y0: p[1], dx: 0, dy: 0, sx: 1, sy: 1, box0: b0.slice(), moved: false, t0: Date.now() };
            return;
          }
          clearSelection();
        }
        UI.act = { id: e.pointerId, type: e.pointerType, lasso: true, pts: [p[0], p[1]], cx: e.clientX, cy: e.clientY, moved: false, t0: Date.now() };
        return;
      }
      const b = blockAt(p[0], p[1]), o = org(b), st = liveStyle();
      const pr = !UI.tool.even && e.pointerType === "pen" && e.pressure > 0 ? penPressure(e.pressure, null, 0, true) : 0.5;
      const w0 = penW(st.w, pr), tp = UI.tool.taper && !st.t && UI.tool.kind === "pen" && !UI.tool.line ? taperLen(w0) : 0;
      const E = e.pointerType === "pen" ? EURO_PEN : EURO, raw = eng2() && UI.tool.rawPen && e.pointerType === "pen";
      UI.act = { id: e.pointerId, type: e.pointerType, raw, b, ox: o.x, oy: o.y, t0: Date.now(), lt: e.timeStamp || 0, cx: e.clientX, cy: e.clientY, moved: false,
                 st, pts: [p[0] - o.x, p[1] - o.y, pr], ws: [w0], mx: p[0], my: p[1], mw: tp ? w0 * TAPER_MIN : w0,
                 tp, tl: [0],                                    // 들머리를 가늘게 그릴 길이(0 = 안 함) · 점마다 지금까지 간 길이
                 gap: Math.max(0.12, PT_GAP / measure().s),      // 받는 점 사이의 최소 간격(종이 px) — 화면 0.55 px
                 erase: UI.tool.kind === "erase", laser: UI.tool.kind === "laser", line: !!UI.tool.line, travel: 0, hx: p[0], hy: p[1], hold: 0,
                 // 펜슬 원좌표 직결(v55) 때는 필터 지연 없이 바로 그리고, 속도 (rvx, rvy) 만 예측에 쓴다
                 f: eng2() ? euroNew(E[0], E[1], E[2]) : null, pred: null, preds: null,
                 rcx: e.clientX, rcy: e.clientY, rvt: e.timeStamp || 0, rpt: performance.now(), rvx: 0, rvy: 0,
                 perfN: 0, perfCoal: 0, perfPredMax: 0, perfHwPredMax: 0, perfDrawMs: 0, perfMaxMs: 0, perfT0: 0, perfT1: 0,
                 rp: [e.pointerType === "pen" ? e.pressure : -1] };   // 점마다 펜의 진짜 압력 — 고른 굵기에서 끌린 꼬리를 가려낼 때만 쓴다(hookTrim)
      if (UI.act.f) euroStep(UI.act.f, e.clientX, e.clientY, e.timeStamp || 0);
      if (UI.act.erase) { UI.eraseOrig = {}; UI.eraseAdded = new Set(); UI.erased = false; UI.erasePrev = null; eraseAt(p); drawEraser(p); }
      else if (UI.act.laser) { UI.act.line = false; UI.act.trail = { pts: [p[0], p[1]], end: 0 }; UI.laser.push(UI.act.trail); laserLoop(); }
      else if (eng2() && !st.t && !UI.act.line) drawActiveDot(st, p[0], p[1], UI.act.mw);
    });
    L.addEventListener("pointermove", (e) => {
      const a = UI.act;
      if (!a) { if (UI.tool.kind === "erase" && e.pointerType !== "touch") drawEraser(pt(e)); return; }   // 띄워서 움직일 때도 범위를 보인다
      if (e.pointerId !== a.id) return;
      e.preventDefault();
      const perfOn = UI.tool.perf, tPerf = perfOn ? performance.now() : 0;
      if (Math.abs(e.clientX - a.cx) + Math.abs(e.clientY - a.cy) > 4) a.moved = true;
      if (a.pan) { if (UI.pinch) return; UI.scroll.scrollTop += a.y - e.clientY; UI.scroll.scrollLeft += a.x - e.clientX; a.y = e.clientY; a.x = e.clientX; return; }
      if (a.selDrag) {
        const p = pt(e);
        if (a.moved && !UI.selHide) {
          UI.selHide = new Set(UI.sel.ids);
          UI.sel.ids.forEach((sid) => { if (UI.rt[sid]) staleFor(UI.rt[sid]); });
          ensureTiles();
          if (UI.selBar) UI.selBar.hidden = true;
        }
        if (a.selDrag === "move") { a.dx = p[0] - a.x0; a.dy = p[1] - a.y0; }
        else {
          const b0 = a.box0, bw = Math.max(10, b0[2] - b0[0]), bh = Math.max(10, b0[3] - b0[1]);
          a.sx = a.sy = Math.max(0.25, Math.min(4, Math.max((p[0] - b0[0]) / bw, (p[1] - b0[1]) / bh)));
        }
        drawSelectionPreview(a);
        return;
      }
      const stepRawVel = (dt, cx, cy) => {
        if (dt > 0.12) { a.rvx = a.rvy = 0; }
        else if (dt > 0) {
          const rdt = Math.max(1 / 480, dt);
          a.rvx = a.rvx * 0.45 + ((cx - a.rcx) / rdt) * 0.55;
          a.rvy = a.rvy * 0.45 + ((cy - a.rcy) / rdt) * 0.55;
        }
        a.rcx = cx; a.rcy = cy;
      };
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      const evList = evs.length ? evs : [e];
      const erMin = a.erase ? eraseR() * 0.35 : 0;
      const batch = eng2() && !a.st.t && !a.erase && !a.lasso && !a.laser && !a.line && !a.shape ? [] : null;
      const rvt0 = a.rvt;
      evList.forEach((ev, idx) => {
        if (a.lasso) {
          const q = pt(ev), n = a.pts.length;
          if (Math.hypot(q[0] - a.pts[n - 2], q[1] - a.pts[n - 1]) >= 3 / measure().s) a.pts.push(q[0], q[1]);
          return;
        }
        if (a.erase) {
          const q = pt(ev);
          if (idx < evList.length - 1 && UI.erasePrev && Math.hypot(q[0] - UI.erasePrev[0], q[1] - UI.erasePrev[1]) < erMin) return;
          return eraseAt(q);
        }
        if (a.laser) { const q = pt(ev); a.trail.pts.push(q[0], q[1]); return; }
        if (a.shape) return;                                       // 도형으로 다듬은 뒤에는 더 받지 않는다(펜을 떼면 그 도형이 남는다)
        const ets = ev.timeStamp || 0;
        if (ets > a.rvt) { stepRawVel((ets - a.rvt) / 1000, ev.clientX, ev.clientY); a.rvt = ets; }
        const p = a.raw || !a.f || a.line ? pt(ev) : ptXY.apply(null, euroStep(a.f, ev.clientX, ev.clientY, ev.timeStamp || 0));
        if (a.line) { a.ex = p[0] - a.ox; a.ey = p[1] - a.oy; return; }
        const n = a.pts.length, lx = a.pts[n - 3], ly = a.pts[n - 2], x = p[0] - a.ox, y = p[1] - a.oy;
        const d = Math.hypot(x - lx, y - ly);
        if (d < a.gap) return;
        const pr = pressureOf(ev, a, x, y);
        a.lt = ev.timeStamp || a.lt; a.travel += d;
        a.pts.push(x, y, pr);
        a.rp.push(a.type === "pen" ? (ev.pressure > 0 ? ev.pressure : (ev.pointerType === "pen" ? ev.pressure : e.pressure || 0)) : -1);
        a.tl.push(a.travel);
        a.ws.push(a.ws[a.ws.length - 1] * 0.55 + penW(a.st.w, pr) * 0.45);
        const k = a.pts.length / 3;
        if (!a.st.t && a.raw && k >= 2) {                          // 원좌표 직결 — 받은 점 끝까지 바로 잇는다(중점 대기 지연 없음)
          const tx = x + a.ox, ty = y + a.oy, tw = liveW(a, a.ws[k - 1], a.travel);
          if (batch) batch.push([a.mx, a.my, (a.mx + tx) / 2, (a.my + ty) / 2, tx, ty, a.mw, tw]);
          else inkPiece(a.st, a.mx, a.my, (a.mx + tx) / 2, (a.my + ty) / 2, tx, ty, a.mw, tw);
          a.mx = tx; a.my = ty; a.mw = tw;
        } else if (!a.st.t && k >= 3) {                            // 가운데 → 가운데, 앞 점이 당김점
          const mx = (lx + x) / 2 + a.ox, my = (ly + y) / 2 + a.oy, mw = liveW(a, (a.ws[k - 2] + a.ws[k - 1]) / 2, (a.tl[k - 2] + a.tl[k - 1]) / 2);
          if (batch) batch.push([a.mx, a.my, lx + a.ox, ly + a.oy, mx, my, a.mw, mw]);
          else inkPiece(a.st, a.mx, a.my, lx + a.ox, ly + a.oy, mx, my, a.mw, mw);
          a.mx = mx; a.my = my; a.mw = mw;
        }
        // 멈춰 있으면 직선 · 도형으로 — 2.5 넘게 움직일 때마다 시계를 다시 건다
        if (Math.hypot(p[0] - a.hx, p[1] - a.hy) > 2.5) {
          a.hx = p[0]; a.hy = p[1];
          clearTimeout(a.hold); a.hold = setTimeout(() => holdToLine(a), 480);
        }
      });
      if (!a.erase && !a.lasso && !a.laser && !a.shape) {
        const nowT = performance.now();
        if (a.rvt === rvt0) stepRawVel((nowT - a.rpt) / 1000, e.clientX, e.clientY);
        a.rpt = nowT;
      }
      if (batch && batch.length) drawActiveBatch(a.st, batch);
      if (a.lasso) { drawLasso(a.pts); return; }
      if (a.laser) return;                                         // 레이저는 제 그리기 고리(laserLoop)가 그린다
      // 예측 점(iPadOS Safari 등 지원하는 곳) — 커밋 점(a.pts)은 건드리지 않고, 덧층(UI.live)에만 곡선형 하드웨어 예측을 최대 26px 그려 체감 지연을 상쇄
      a.pred = null; a.preds = null;
      a.tip = a.f && !a.erase && !a.line && !a.shape ? pt(e) : null;
      if (a.tip) {
        const vx = a.raw ? a.rvx : (a.f.vx || a.rvx), vy = a.raw ? a.rvy : (a.f.vy || a.rvy);
        const v = Math.hypot(vx, vy), s = measure().s, lastP = a.rp.length ? a.rp[a.rp.length - 1] : -1;
        const predLim = v > 180 && a.travel > 4 / s ? Math.min(PRED_CHAIN_MAX, (v - 160) * 0.016) / s : 0;
        if (typeof e.getPredictedEvents === "function") {
          const pv = e.getPredictedEvents();
          if (pv && pv.length) {
            if (perfOn) a.perfHwPredMax = Math.max(a.perfHwPredMax, pv.length);
            if (predLim > 0) {
              const chain = pickPredictedChain(a.pts, a.tip, pv.slice(0, 4).map(pt), a.ox, a.oy, predLim, 0.14, lastP);
              if (chain.length) { a.preds = chain; a.pred = chain[chain.length - 1]; }
            }
          }
        }
        if (!a.pred && predLim > 0 && v > 180 && !(lastP >= 0 && lastP < 0.14)) {
          const ahead = Math.min(PRED_CHAIN_MAX * 0.65, v * TIP_AHEAD_MS / 1000);
          a.pred = pickPrediction(a.pts, a.tip, [a.tip[0] + vx / v * ahead / s, a.tip[1] + vy / v * ahead / s], a.ox, a.oy, predLim);
        }
      }
      if (a.erase) drawEraser(pt(e)); else drawLive(a);
      if (perfOn && !a.erase) {
        const tEnd = performance.now(), dMs = tEnd - tPerf;
        if (!a.perfN) a.perfT0 = tPerf;
        a.perfT1 = tEnd; a.perfN++; a.perfCoal += evList.length;
        a.perfDrawMs += dMs; a.perfMaxMs = Math.max(a.perfMaxMs, dMs);
        if (a.preds) a.perfPredMax = Math.max(a.perfPredMax, a.preds.length);
        else if (a.pred) a.perfPredMax = Math.max(a.perfPredMax, 1);
      }
      if (e.pointerType === "pen") UI.lastPen = Date.now();
    });
    const end = (e) => {
      const a = UI.act;
      if (!a || e.pointerId !== a.id) return;
      UI.act = null;
      clearTimeout(a.hold);
      if (a.laser) { a.trail.end = performance.now(); return laserLoop(); }
      clearLive();
      if (a.lasso) {
        if (!a.moved && Date.now() - a.t0 < 500) { tapUnder(e); return; }
        finishLasso(a.pts);
        return;
      }
      if (a.selDrag) { finishSelDrag(a); return; }
      if (a.pan) { UI.rc = null; if (a.tapCheck && !a.moved && Date.now() - a.t0 < 500) tapUnder(e); return; }
      if (a.erase) { flushErase(); return; }
      if (e.type === "pointercancel") { clearActive(); if (!eng2()) ensureStale(a); return; }
      if (!a.moved && Date.now() - a.t0 < 500) {                 // 톡 — 아래가 누르는 것(해설 펼치기 등)이면 그것을 누른다
        if (tapUnder(e)) { clearActive(); if (!eng2()) ensureStale(a); return; }
      }
      if (a.shape) return commitStroke(a, true);                  // 원 · 사각형 · 삼각형 · 화살표 — 다듬은 점들을 그대로 굳힌다
      if (a.line && a.ex != null) {                               // 직선 — 처음과 끝 두 점만 남긴다
        const z = snapLine(a);
        a.pts = [a.pts[0], a.pts[1], 0.5, z[0], z[1], 0.5];
        return commitStroke(a, true);
      }
      if (a.f && e.type === "pointerup") { if (!a.raw) {            // 떨림 보정 끝점 보정 — 원좌표 직결(a.raw)에서는 리프트오프 튐 방지를 위해 생략
        const q = pt(e), n = a.pts.length, x = q[0] - a.ox, y = q[1] - a.oy, lx = a.pts[n - 3], ly = a.pts[n - 2];
        const maxSnap = (a.type === "pen" ? PRED_MAX : 8) / measure().s;
        if (shouldSnapEnd(a.pts, a.rp, x, y, maxSnap, a.gap * 0.5)) {
          a.travel += Math.hypot(x - lx, y - ly);
          a.pts.push(x, y, a.pts[n - 1]);
          a.rp.push(a.rp[a.rp.length - 1]);
          a.tl.push(a.travel);
          a.ws.push(a.ws[a.ws.length - 1]);
          const kk = a.pts.length / 3;
          if (!a.st.t && kk >= 3) {
            const mx = (lx + x) / 2 + a.ox, my = (ly + y) / 2 + a.oy, mw = liveW(a, (a.ws[kk - 2] + a.ws[kk - 1]) / 2, (a.tl[kk - 2] + a.tl[kk - 1]) / 2);
            inkPiece(a.st, a.mx, a.my, lx + a.ox, ly + a.oy, mx, my, a.mw, mw);
            a.mx = mx; a.my = my; a.mw = mw;
          }
        }
      } }
      if (a.st.t && UI.tool.hlStraight && eng2()) {               // 형광펜 자동 수평 직선 — 거의 가로로 그었으면 반듯하게 편다
        const z = straightenH(a.pts);
        if (z) a.pts = z;
      }
      // 쓱쓱 문질러 지우기 — 밑에 기존 획이 겹칠 때만 지운다(빈 종이 음영 긋기는 유지)
      if (UI.tool.scribble && !a.st.t && UI.tool.kind === "pen" && eng2() && isScribble(a.pts, a.travel)) {
        const hits = findScribbleHits(a);
        if (hits.length) { clearActive(); eraseBatch(hits, "쓱쓱 지우기"); return; }
      }
      // 고른 굵기 — 필터 모드(!a.raw)에서만 끌린 끝 구간을 다듬는다(원좌표 직결에서는 자음·모음 시작/끝점이 잘려 어긋나지 않게 보존)
      const hk = UI.tool.even && !a.raw && !a.st.t && eng2() ? hookTrim(a.pts, a.rp, HOOK_MAX / measure().s, HOOK_MIN / measure().s) : null;
      if (hk) { if (!eng2()) staleOf(a); a.pts = a.pts.slice(hk[0] * 3, (hk[1] + 1) * 3); return commitStroke(a, true); }
      const k = a.pts.length / 3;
      if (a.st.t) return commitStroke(a, true);                   // 형광펜은 덧층에만 그렸다 → 조각에 옮겨 그린다
      if (k === 1) return commitStroke(a, true);
      if (!a.st.t && eng2() && UI.tool.smooth > 0 && k >= 4) a.pts = smoothStroke(a.pts, UI.tool.smooth);
      const lx = a.pts[(k - 1) * 3] + a.ox, ly = a.pts[(k - 1) * 3 + 1] + a.oy;
      if (!a.raw) inkPiece(a.st, a.mx, a.my, (a.mx + lx) / 2, (a.my + ly) / 2, lx, ly, a.mw, liveW(a, k === 2 ? a.ws[1] : a.ws[k - 1], a.travel));
      // 고른 굵기로 쓴 획은 쓰는 동안 그린 것이 곧 마지막 모양이라 다시 그리지 않는다. 「획 끝 가늘게」는 꼬리가 펜을 뗀 뒤에야 정해지므로 그 획만 다시 그린다.
      commitStroke(a, !!a.tp);
    };
    L.addEventListener("pointerleave", () => { if (!UI.act) clearLive(); });
    L.addEventListener("pointerup", end);
    L.addEventListener("pointercancel", end);
    L.addEventListener("click", (e) => {                         // 손가락으로 톡 — 층이 가로채므로 아래 것을 대신 누른다
      if (Date.now() - (UI.tapAt || 0) < 500) return;
      // 펜 모드 — 펜을 쓰는 중 · 쓴 직후의 접촉과 넓은 접촉은 손바닥이다(퀴즈 보기 · 가림막이 저절로 눌리지 않게)
      if (penMode() && (UI.act || Date.now() - UI.lastPen < 1200)) return;
      tapUnder(e);
    });
  }
  // 암기 가림막이 가리는 것 = 정리본의 「답 쪽」: 한눈에 칸의 내용 · 혼동 카드의 기준 · 시험 쟁점의 「시험에서는」 · 표의 둘째 칸부터 · 본문의 굵은 글자.
  // (굵은 글자만 가리면 가릴 것이 없는 정리본이 많다 — 판형 2 는 굵게를 거의 쓰지 않는다.) style.css 의 가림막 선택자와 같아야 한다.
  const CLOZE_SEL = ".slot-t, .pc-b, .iz-s, .cn-body td:not(:first-child), .cn-body b, .cn-body strong";
  const TAPPABLE = "[data-pick], details.ink-ex > summary, [data-note-act], a[data-paper], a[data-goto], a[data-root], [data-tape], .qz-opt, [data-case], "
    + CLOZE_SEL.split(", ").map((x) => ".ink-content.cloze .ink-cn " + x).join(", ");      // 종이에서 누를 수 있는 것은 이것뿐(정리본 안 단추는 누르지 않는다)
  function liveStyle() {
    const t = UI.tool;
    return t.kind === "hl" ? { c: t.hlColor, w: t.hlW, t: 1 } : { c: t.color, w: t.width, t: 0 };
  }
  // 펜 획의 한 마디 — 엔진 2 는 활성 획 전용 층(UI.active)에 그려 기존 타일을 건드리지 않고, 이전 엔진은 타일에 바로 그린다
  function inkPiece(st, ax, ay, cx, cy, bx, by, wa, wb) {
    const pad = Math.max(wa, wb) + 1, TL = UI.TL;
    const x0 = Math.min(ax, cx, bx) - pad, x1 = Math.max(ax, cx, bx) + pad, y0 = Math.min(ay, cy, by) - pad, y1 = Math.max(ay, cy, by) + pad;
    // 엔진 2 — 한 마디에 그리기 한 번: 볼펜(굵기가 같다)은 곡선 하나를 긋고, 만년필은 그 마디의 띠를 한 번 채운다
    const two = eng2(), flat = two && wa === wb;
    const shapes = two && !flat ? ribbon(curveSamples([ax, ay, wa], ax, ay, cx, cy, bx, by, wa, wb, ribbonStep())) : null;
    if (two) {
      const ctx = activeCtx();
      ctx.globalAlpha = 1; ctx.strokeStyle = ctx.fillStyle = st.c; ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (flat) { ctx.lineWidth = wa; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(cx, cy, bx, by); ctx.stroke(); }
      else if (shapes) fillShapes(ctx, shapes);
      actRect(x0, y0, x1, y1, 2);
      return;
    }
    UI.tiles.forEach((t) => {
      if (t.ix * TL > x1 || (t.ix + 1) * TL < x0 || t.iy * TL > y1 || (t.iy + 1) * TL < y0) return;
      const ctx = tileCtx(t);
      ctx.globalAlpha = 1; ctx.strokeStyle = ctx.fillStyle = st.c; ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (flat) { ctx.lineWidth = wa; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(cx, cy, bx, by); ctx.stroke(); }
      else if (shapes) fillShapes(ctx, shapes);
      else piece(ctx, ax, ay, cx, cy, bx, by, wa, wb);
    });
  }
  // 프레임 내 coalesced 조각들을 단 한 번의 stroke/fill 호출로 활성 층에 그린다(v54)
  function drawActiveBatch(st, batch) {
    if (!batch || !batch.length) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, maxW = 0, flat = true;
    const w0 = batch[0][6];
    for (let i = 0; i < batch.length; i++) {
      const s = batch[i];
      if (s[6] !== w0 || s[7] !== w0) flat = false;
      x0 = Math.min(x0, s[0], s[2], s[4]); y0 = Math.min(y0, s[1], s[3], s[5]);
      x1 = Math.max(x1, s[0], s[2], s[4]); y1 = Math.max(y1, s[1], s[3], s[5]);
      if (s[6] > maxW) maxW = s[6];
      if (s[7] > maxW) maxW = s[7];
    }
    const ctx = activeCtx();
    ctx.strokeStyle = ctx.fillStyle = st.c; ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (flat) {
      ctx.lineWidth = w0;
      ctx.beginPath(); ctx.moveTo(batch[0][0], batch[0][1]);
      for (let i = 0; i < batch.length; i++) ctx.quadraticCurveTo(batch[i][2], batch[i][3], batch[i][4], batch[i][5]);
      ctx.stroke();
    } else {
      const smp = [batch[0][0], batch[0][1], batch[0][6]], step = ribbonStep();
      for (let i = 0; i < batch.length; i++) {
        const s = batch[i];
        curveSamples(smp, s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], step);
      }
      fillShapes(ctx, ribbon(smp));
    }
    actRect(x0, y0, x1, y1, maxW + 3);
  }
  // 프레임 0(pointerdown) 즉시 펜촉 자리에 점 하나를 찍어 첫 프레임 지연을 없앤다(v55)
  function drawActiveDot(st, x, y, w) {
    const ctx = activeCtx(), r = Math.max(0.7, w * 0.5);
    ctx.fillStyle = st.c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.2832);
    ctx.fill();
    actRect(x, y, x, y, w + 3);
  }
  /* 두 손가락 확대 · 축소(2026-11-15 「축소 · 확대를 하면 좋겠다」). 오므리고 벌리는 동안은 종이를 통째로 늘여 보이고(빠르다),
     손을 떼면 그 배율로 다시 배치해 글자와 필기를 선명하게 그린다. 두 손가락을 같이 끌면 넘기기도 된다. 펜을 쓰는 중 · 쓴 직후에는
     무시한다(손바닥). 마우스 · 트랙패드는 Ctrl + 휠. */
  function bindZoom() {
    const sc = UI.scroll;
    let gz = null, wheelT = 0, wz = null;
    const two = (e) => {
      const a = e.touches[0], b = e.touches[1];
      return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 };
    };
    // 톡 제스처(2026-11-23) — 두 손가락으로 톡 = 되돌리기 · 세 손가락으로 톡 = 다시실행. 0.3초 안에 거의 움직이지 않고 뗐을 때만.
    // 펜을 쓰는 중 · 쓴 직후(손바닥)에는 아래 손바닥 거름에 걸려 시작도 하지 않는다.
    let tap3 = null;
    const TAP_MS = 300;
    // 제스처를 끝낸다(확대로 늘여 둔 것을 풀고, 브라우저 넘기기 잠금을 푼다)
    const unpinch = () => {
      if (gz) cancelAnimationFrame(gz.raf);
      gz = UI.pinch = null;
      UI.fit.style.transform = ""; UI.fit.style.transformOrigin = "";
      sc.classList.remove("pinching");
    };
    // 두 손가락으로 넘기다 뗐을 때 조금 더 미끄러진다(브라우저의 넘기기를 쓰지 않으므로 직접 한다). 다음 터치 · 펜에서 멈춘다.
    let first = 0, glide = 0;
    const stopGlide = () => { cancelAnimationFrame(glide); glide = 0; UI.rc = null; };
    UI.stopGlide = stopGlide;
    /* 한 손가락 넘기기(펜 모드 · 2차) — 펜 모드에서는 필기 층이 브라우저의 넘기기를 막으므로(touch-action: none) 여기서 직접 넘긴다.
       펜을 쓰지 않을 때만 시작하고, PAN_SLOP 넘게 움직여야 넘기기가 된다(얹어 둔 손의 잔떨림으로는 움직이지 않고, 톡은 그대로 누름이다). */
    let one = null, lastPan = null;
    // 손으로 하던 넘기기 · 확대를 버리고 시작할 때의 자리로 되돌린다 — 펜을 대는 순간 부른다(그 손은 얹은 손바닥이었다)
    UI.dropGesture = () => {
      stopGlide();
      if (gz) { sc.scrollLeft = gz.sl; sc.scrollTop = gz.st; unpinch(); }
      if (one) { sc.scrollLeft = one.sl; sc.scrollTop = one.st; one = null; }
      else if (lastPan && Date.now() - lastPan.t < PAN_UNDO[1] && lastPan.moved < PAN_UNDO[0]) { sc.scrollLeft = lastPan.sl; sc.scrollTop = lastPan.st; }
      lastPan = null; UI.rc = null;
    };
    const glideFrom = (vx, vy) => {
      let last = performance.now();
      const step = (now) => {
        const dt = Math.min(40, now - last), f = Math.pow(0.95, dt / 16);
        last = now;
        sc.scrollLeft -= vx * dt; sc.scrollTop -= vy * dt;
        vx *= f; vy *= f;
        glide = Math.hypot(vx, vy) > 0.03 ? requestAnimationFrame(step) : (UI.rc = null, 0);
      };
      if (Math.hypot(vx, vy) > 0.25) glide = requestAnimationFrame(step);
    };
    sc.addEventListener("touchstart", (e) => {
      if (!UI.rec) return;
      stopGlide();
      if (e.touches.length === 1) first = Date.now();
      // 손바닥인가 — 펜이 닿아 있다 · 펜을 뗀 직후다
      const pen = [].some.call(e.touches, (t) => t.touchType === "stylus") || (UI.act && UI.act.type === "pen");
      const palm = pen || Date.now() - UI.lastPen < (penMode() ? PALM_AFTER_PEN : 700);
      if ([].some.call(e.changedTouches, (t) => t.touchType === "stylus")) UI.dropGesture();      // 펜이 닿았다 — 손으로 넘기던 것은 손바닥이었다
      // 한 손가락 — 펜 모드이고 펜을 쓰지 않을 때, 필기 층 위에서만(그 밖의 책상 여백은 브라우저가 넘긴다)
      if (e.touches.length === 1 && !gz && penMode() && !palm && UI.layer.contains(e.target)) {
        const c = e.touches[0];
        one = { id: c.identifier, x: c.clientX, y: c.clientY, x0: c.clientX, y0: c.clientY, sl: sc.scrollLeft, st: sc.scrollTop,
                on: false, moved: 0, vx: 0, vy: 0, vt: e.timeStamp || 0 };
      }
      if (e.touches.length === 3 && !palm) {                      // 셋째 손가락 — 두 손가락 확대는 없던 일로 하고 세 손가락 톡을 기다린다
        if (gz) unpinch();
        tap3 = { t0: Date.now(), x: e.touches[0].clientX, y: e.touches[0].clientY };
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (e.touches.length > 3) tap3 = null;
      if (gz && e.touches.length > 2) {                           // 제스처 도중에 접촉이 더 닿았다(손바닥) — 버리고 넘긴 것도 되돌린다
        sc.scrollLeft = gz.sl; sc.scrollTop = gz.st;
        unpinch();
        return;
      }
      if (e.touches.length !== 2 || gz) return;
      if (palm) return;
      // 펜 모드 — 두 손가락은 거의 함께 닿는다. 한 접촉이 먼저 닿아 있었으면 그것은 얹어 둔 손바닥이다
      if (penMode() && e.changedTouches.length < 2 && Date.now() - first > PAIR_MS) return;
      const m = two(e), fr = UI.fit.getBoundingClientRect();
      gz = UI.pinch = { d0: m.d, pd: m.d, z0: UI.zoom, lx: (m.x - fr.left) / UI.s, ly: (m.y - fr.top) / UI.s, x0: m.x, y0: m.y, x: m.x, y: m.y, k: 1,
                        t0: Date.now(), raf: 0, zoom: false, moved: 0, vx: 0, vy: 0, vt: e.timeStamp || 0, sl: sc.scrollLeft, st: sc.scrollTop };
      UI.fit.style.transformOrigin = (m.x - fr.left) + "px " + (m.y - fr.top) + "px";
      // 버벅임 고치기(2026-11-23) — ① 두 손가락을 대는 동안 브라우저의 넘기기를 잠근다(잠그지 않으면 브라우저가 밀고 우리도 밀어 종이가 두 번 움직인다)
      // ② 종이를 한 장으로 굳혀(will-change) 늘이기만 한다 — 글자를 매 프레임 다시 그리지 않는다. 손을 떼면 풀고 선명하게 다시 그린다.
      sc.classList.add("pinching");
      one = null;                                                 // 두 손가락 제스처가 이어받는다
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    sc.addEventListener("touchmove", (e) => {
      if (one && !gz) {                                           // 한 손가락 넘기기
        const c = [].find.call(e.touches, (t) => t.identifier === one.id);
        if (!c) return;
        const dx = c.clientX - one.x, dy = c.clientY - one.y;
        if (Math.hypot(dx, dy) > PALM_HOP) { sc.scrollLeft = one.sl; sc.scrollTop = one.st; one = null; return; }      // 한 번에 튄다 — 손바닥
        if (!one.on) {
          if (Math.hypot(c.clientX - one.x0, c.clientY - one.y0) < PAN_SLOP) return;
          one.on = true; one.x = c.clientX; one.y = c.clientY; one.vt = e.timeStamp || 0;      // 여기서부터 넘긴다(문턱만큼 튀지 않게)
          return;
        }
        if (e.cancelable) e.preventDefault();
        one.x = c.clientX; one.y = c.clientY;
        sc.scrollLeft -= dx; sc.scrollTop -= dy;
        const dt = Math.max(1, (e.timeStamp || 0) - one.vt);
        one.vx = one.vx * 0.6 + (dx / dt) * 0.4; one.vy = one.vy * 0.6 + (dy / dt) * 0.4; one.vt = e.timeStamp || 0;
        one.moved += Math.hypot(dx, dy);
        return;
      }
      if (!gz || e.touches.length < 2) return;
      if (e.cancelable) e.preventDefault();
      const m = two(e);
      // 손바닥 — 두 접촉 사이의 거리나 가운데가 한 번에 튀면(눌린 손바닥은 접촉이 합쳐지고 갈라진다) 이 제스처를 버린다.
      // 배율은 손대지 않고, 넘긴 것도 시작할 때의 자리로 되돌린다 — 손이 닿았다고 화면이 달라지지 않는다.
      const jump = Math.abs(m.d - gz.pd) > 40 && (m.d / gz.pd > PALM_JUMP || gz.pd / m.d > PALM_JUMP);
      if (jump || Math.hypot(m.x - gz.x, m.y - gz.y) > PALM_HOP) {
        sc.scrollLeft = gz.sl; sc.scrollTop = gz.st;
        unpinch();
        return;
      }
      const dx = m.x - gz.x, dy = m.y - gz.y;
      gz.pd = m.d; gz.x = m.x; gz.y = m.y;
      // 넘기기인가 확대인가 — 손가락 사이가 12 % 넘게 달라지기 전에는 넘기기로만 본다(넘기다가 배율이 조금씩 바뀌지 않게).
      // 넘어서면 그 자리를 새 기준으로 삼아 확대로 넘어간다(배율이 튀지 않는다).
      if (!gz.zoom && Math.abs(m.d / gz.d0 - 1) > ZOOM_DEAD) {
        const fr = UI.fit.getBoundingClientRect();
        gz.zoom = true; gz.d0 = m.d; gz.x0 = m.x; gz.y0 = m.y; gz.lx = (m.x - fr.left) / UI.s; gz.ly = (m.y - fr.top) / UI.s;
        UI.fit.style.transformOrigin = (m.x - fr.left) + "px " + (m.y - fr.top) + "px";
      }
      if (!gz.zoom) {                                              // 넘기기 — 종이를 다시 짜지 않고 그 자리에서 바로 옮긴다
        sc.scrollLeft -= dx; sc.scrollTop -= dy;
        const dt = Math.max(1, (e.timeStamp || 0) - gz.vt);
        gz.vx = gz.vx * 0.6 + (dx / dt) * 0.4; gz.vy = gz.vy * 0.6 + (dy / dt) * 0.4; gz.vt = e.timeStamp || 0;
        gz.moved += Math.hypot(dx, dy);
        return;
      }
      gz.k = Math.max(ZMIN / gz.z0, Math.min(ZMAX / gz.z0, m.d / gz.d0));
      if (gz.raf) return;                                          // 화면 한 장에 한 번만 옮긴다(입력은 그보다 자주 온다)
      const p = gz;
      p.raf = requestAnimationFrame(() => {
        p.raf = 0;
        if (gz === p) UI.fit.style.transform = `translate3d(${p.x - p.x0}px, ${p.y - p.y0}px, 0) scale(${p.k})`;
      });
    }, { passive: false });
    const done = (e) => {
      if (tap3) {                                                 // 세 손가락을 모두 뗐을 때
        if (e.touches.length) return;
        const t = tap3, c = e.changedTouches[0];
        tap3 = null;
        if (e.type === "touchend" && Date.now() - t.t0 < TAP_MS + 100 && (!c || Math.hypot(c.clientX - t.x, c.clientY - t.y) < 60)) { redo(); status("다시실행"); }
        return;
      }
      if (one && ![].some.call(e.touches, (t) => t.identifier === one.id)) {      // 넘기던 손가락을 뗐다
        const o = one;
        one = null;
        if (o.on) {
          lastPan = { sl: o.sl, st: o.st, moved: o.moved, t: Date.now() };
          UI.rc = null;
          ensureTiles();
          if (e.type === "touchend") glideFrom(o.vx, o.vy);
        }
        if (!gz) return;
      }
      if (!gz || e.touches.length >= 2) return;
      const p = gz;
      unpinch();
      // 두 손가락으로 톡 — 벌리지도 끌지도 않고 곧 뗐으면 확대가 아니라 되돌리기
      if (e.type === "touchend" && Date.now() - p.t0 < TAP_MS && !p.zoom && p.moved < 10) { ensureTiles(); undo(); status("되돌리기"); return; }
      // 넘기기만 했다 — 이미 옮겨 두었으니 종이를 다시 짜지 않는다(전에는 넘길 때마다 조각을 전부 다시 그려 멈칫했다). 떼는 빠르기로 조금 더 미끄러진다.
      if (!p.zoom) {
        UI.rc = null;
        ensureTiles();
        if (e.type === "touchend") glideFrom(p.vx, p.vy);
        return;
      }
      // 확대로 넘어갔지만 배율이 거의 그대로면 옮긴 만큼만 넘긴다
      if (Math.abs(p.k - 1) < 0.02) {
        sc.scrollLeft -= p.x - p.x0; sc.scrollTop -= p.y - p.y0;
        UI.rc = null;
        return ensureTiles();
      }
      zoomTo(p.z0 * p.k, p.lx, p.ly, p.x, p.y);
    };
    sc.addEventListener("touchend", done);
    sc.addEventListener("touchcancel", done);
    sc.addEventListener("wheel", (e) => {
      if (!e.ctrlKey || !UI.rec) return;
      e.preventDefault();
      const fr = UI.fit.getBoundingClientRect();
      if (!wz) wz = { z: UI.zoom, lx: (e.clientX - fr.left) / UI.s, ly: (e.clientY - fr.top) / UI.s };
      wz.z = Math.max(ZMIN, Math.min(ZMAX, wz.z * Math.exp(-e.deltaY * 0.01)));
      wz.x = e.clientX; wz.y = e.clientY;
      cancelAnimationFrame(wheelT);
      wheelT = requestAnimationFrame(() => { const p = wz; wz = null; zoomTo(p.z, p.lx, p.ly, p.x, p.y); });
    }, { passive: false });
  }
  // 수평 · 수직(약 4도) · 45도 대각선(약 3.5도)에 가까우면 딱 맞춘다
  function snapLine(a) {
    let dx = a.ex - a.pts[0], dy = a.ey - a.pts[1];
    if (Math.abs(dy) < Math.abs(dx) * 0.07) dy = 0;
    else if (Math.abs(dx) < Math.abs(dy) * 0.07) dx = 0;
    else if (Math.abs(Math.abs(dx) - Math.abs(dy)) < Math.max(Math.abs(dx), Math.abs(dy)) * 0.06) {
      const m = (Math.abs(dx) + Math.abs(dy)) / 2;
      dx = dx < 0 ? -m : m; dy = dy < 0 ? -m : m;
    }
    return [a.pts[0] + dx, a.pts[1] + dy];
  }
  /* 닫힌 고리(동그라미)인가 — 맞으면 그 자리의 원 · 타원 점들을 돌려준다(2026-11-23 「동그라미 표시가 원형으로 바뀌면 좋겠다」).
     판정: 처음과 끝이 가깝고(고리 크기의 35 % 안) · 간 길이가 고리 지름의 2.2배를 넘고(직선 · ㄱ 자가 아니다) · 점들이 타원 둘레에서
     평균 16 % · 가장 먼 점도 32 % 안에 있다(네모 · 별 · 글자는 아니다). 가로세로가 20 % 안으로 같으면 정원으로 맞춘다. 순수 함수(시험이 부른다). */
  function loopShape(pts, travel) {
    const n = pts.length / 3;
    if (n < 8) return null;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) { const x = pts[i * 3], y = pts[i * 3 + 1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0, h = y1 - y0, big = Math.max(w, h);
    if (big < 14 || Math.min(w, h) < big * 0.25) return null;
    const gap = Math.hypot(pts[(n - 1) * 3] - pts[0], pts[(n - 1) * 3 + 1] - pts[1]);
    if (gap > big * 0.35 || travel < big * 2.2 || travel > big * 5) return null;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    let rx = w / 2, ry = h / 2, dev = 0, worst = 0, area = 0;
    for (let i = 0; i < n; i++) {
      const x = pts[i * 3], y = pts[i * 3 + 1], j = (i + 1) % n;
      const d = Math.abs(Math.hypot((x - cx) / rx, (y - cy) / ry) - 1);
      dev += d; worst = Math.max(worst, d);
      area += x * pts[j * 3 + 1] - pts[j * 3] * y;
    }
    if (dev / n > 0.16 || worst > 0.32) return null;              // 네모는 모서리가 41 % 벗어난다 — 글 둘레에 친 네모를 원으로 바꾸지 않는다
    if (Math.abs(rx - ry) < Math.max(rx, ry) * 0.2) rx = ry = (rx + ry) / 2;
    // 그리기 시작한 각도에서, 그린 방향으로 한 바퀴 — 마지막 점은 첫 점과 같다(닫힌다)
    const a0 = Math.atan2((pts[1] - cy) / ry, (pts[0] - cx) / rx), dir = area >= 0 ? 1 : -1;
    const m = Math.max(28, Math.min(96, Math.round((rx + ry) * Math.PI / 5)));
    const out = [];
    for (let i = 0; i <= m; i++) {
      const th = a0 + dir * 2 * Math.PI * i / m;
      out.push(Math.round((cx + rx * Math.cos(th)) * 100) / 100, Math.round((cy + ry * Math.sin(th)) * 100) / 100, 0.5);
    }
    return out;
  }
  function holdToLine(a) {
    if (UI.act !== a || a.line || a.shape || a.erase || a.lasso || a.travel < 24) return;
    const loop = loopShape(a.pts, a.travel);
    const sh = loop ? { kind: "circle", pts: loop } : detectShape(a.pts, a.travel);
    if (sh) {                                                     // 원 · 타원 · 사각형 · 삼각형 · 화살표로 다듬는다
      if (eng2()) clearActive(); else ensureStale(a);
      a.shape = true; a.pts = sh.pts;
      const w = penW(a.st.w, 0.5);
      a.ws = sh.pts.filter((_, i) => i % 3 === 0).map(() => w);
      drawLive(a);
      const msg = { circle: "원으로 다듬었습니다", rect: "사각형으로 다듬었습니다", tri: "삼각형으로 다듬었습니다", arrow: "화살표로 다듬었습니다" };
      return status(msg[sh.kind] || "도형으로 다듬었습니다");
    }
    // 처음과 끝이 가까운데 도형이 아니면(글자 등) 직선으로 펴지 않는다 — 한 점으로 쪼그라든다
    const n0 = a.pts.length;
    if (Math.hypot(a.pts[n0 - 3] - a.pts[0], a.pts[n0 - 2] - a.pts[1]) < a.travel * 0.25) return;
    const n = a.pts.length;
    a.line = true; a.ex = a.pts[n - 3]; a.ey = a.pts[n - 2];
    if (eng2()) clearActive(); else ensureStale(a);
    drawLive(a);
    status("직선으로 폈습니다");
  }
  function drawLive(a) {
    const ctx = liveCtx(), st = a.st;
    ctx.strokeStyle = st.c; ctx.lineJoin = "round";
    // 형광펜을 쓰는 동안에도 굳은 뒤와 같은 모양으로 — 덧층을 곱하기로 섞는다(엔진 2)
    UI.live.classList.toggle("mul", !!st.t && eng2());
    if (a.shape) {                                                // 다듬은 도형 — 펜을 뗄 때까지 덧층에 보인다
      const p = a.pts;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      ctx.globalAlpha = st.t ? 0.32 : 1; ctx.lineCap = st.t ? "butt" : "round"; ctx.lineWidth = st.t ? st.w : penW(st.w, 0.5);
      ctx.beginPath();
      for (let i = 0; i < p.length; i += 3) {
        const x = p[i] + a.ox, y = p[i + 1] + a.oy;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      ctx.stroke();
      tipRect(x0, y0, x1, y1, st.w);
    } else if (a.line) {
      if (a.ex == null) return;
      const z = snapLine(a);
      ctx.globalAlpha = st.t ? 0.32 : 1; ctx.lineCap = st.t ? "butt" : "round"; ctx.lineWidth = st.t ? st.w : penW(st.w, 0.5);
      ctx.beginPath(); ctx.moveTo(a.pts[0] + a.ox, a.pts[1] + a.oy); ctx.lineTo(z[0] + a.ox, z[1] + a.oy); ctx.stroke();
      tipRect(a.pts[0] + a.ox, a.pts[1] + a.oy, z[0] + a.ox, z[1] + a.oy, st.w);
    } else if (st.t) {
      ctx.globalAlpha = 0.32; ctx.lineCap = "butt"; ctx.lineWidth = st.w;
      if (a.pts.length > 3) {
        hlPath(ctx, a.pts, a.ox, a.oy);
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (let i = 0; i < a.pts.length; i += 3) { x0 = Math.min(x0, a.pts[i]); x1 = Math.max(x1, a.pts[i]); y0 = Math.min(y0, a.pts[i + 1]); y1 = Math.max(y1, a.pts[i + 1]); }
        tipRect(x0 + a.ox, y0 + a.oy, x1 + a.ox, y1 + a.oy, st.w);
      }
    } else {                                                      // 펜 끝 — 마지막 가운데 점에서 지금 점까지(다음 점이 오면 활성 층에 제대로 그려진다)
      const n = a.pts.length, tx = a.pts[n - 3] + a.ox, ty = a.pts[n - 2] + a.oy;
      const w = a.tp ? a.ws[a.ws.length - 1] * taperAt(a.travel, a.tp) : a.ws[a.ws.length - 1];
      ctx.globalAlpha = 1; ctx.lineCap = "round"; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(a.mx, a.my); ctx.lineTo(tx, ty);
      if (a.tip) ctx.lineTo(a.tip[0], a.tip[1]);                 // 거르지 않은 지금 펜 자리까지 — 선이 펜 끝에 붙어 보인다
      if (a.preds && a.preds.length) {
        if (a.preds.length === 1) ctx.lineTo(a.preds[0][0], a.preds[0][1]);
        else {
          for (let i = 0; i < a.preds.length - 1; i++) {
            const p0 = a.preds[i], p1 = a.preds[i + 1];
            ctx.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2);
          }
          const last = a.preds[a.preds.length - 1];
          ctx.lineTo(last[0], last[1]);
        }
      }
      else if (a.pred) ctx.lineTo(a.pred[0], a.pred[1]);         // 예측 점까지 미리 — 다음 입력 때 이 네모만 지우고 진짜 점으로 다시 그린다
      ctx.stroke();
      tipRect(Math.min(a.mx, tx), Math.min(a.my, ty), Math.max(a.mx, tx), Math.max(a.my, ty), w);
      if (a.tip) tipRect(tx, ty, a.tip[0], a.tip[1], w);
      if (a.preds && a.preds.length) {
        let px = a.tip ? a.tip[0] : tx, py = a.tip ? a.tip[1] : ty;
        a.preds.forEach((q) => { tipRect(px, py, q[0], q[1], w); px = q[0]; py = q[1]; });
      } else if (a.pred) tipRect(a.tip ? a.tip[0] : tx, a.tip ? a.tip[1] : ty, a.pred[0], a.pred[1], w);
    }
  }
  /* 레이저 포인터 — 저장하지 않는다. 긋는 동안 붉은 자취가 보이고, 떼면 2.5초에 걸쳐 사라진다(설명하며 짚을 때 · 화면을 같이 볼 때). */
  function drawLaser() {
    const now = performance.now();
    UI.laser = UI.laser.filter((tr) => !tr.end || now - tr.end < LASER_MS);
    const ctx = liveCtx();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    UI.laser.forEach((tr) => {
      const p = tr.pts, n = p.length / 2, fade = tr.end ? Math.max(0, 1 - (now - tr.end) / LASER_MS) : 1;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]);
      for (let i = 0; i < n; i++) { ctx.lineTo(p[i * 2], p[i * 2 + 1]); x0 = Math.min(x0, p[i * 2]); x1 = Math.max(x1, p[i * 2]); y0 = Math.min(y0, p[i * 2 + 1]); y1 = Math.max(y1, p[i * 2 + 1]); }
      ctx.globalAlpha = 0.28 * fade; ctx.strokeStyle = "#ff3b30"; ctx.lineWidth = 9; ctx.stroke();      // 번짐
      ctx.globalAlpha = 0.95 * fade; ctx.strokeStyle = "#ff3b30"; ctx.lineWidth = 3; ctx.stroke();       // 심
      tipRect(x0, y0, x1, y1, 10);
    });
    return UI.laser.length;
  }
  function laserLoop() {
    cancelAnimationFrame(UI.laserRaf);
    const tick = () => { if (drawLaser()) UI.laserRaf = requestAnimationFrame(tick); else clearLive(); };
    UI.laserRaf = requestAnimationFrame(tick);
  }
  function staleOf(a) {                                           // 쓰던 획이 지나간 자리를 「다시 그릴 곳」으로 적는다
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < a.pts.length; i += 3) {
      x0 = Math.min(x0, a.pts[i]); x1 = Math.max(x1, a.pts[i]); y0 = Math.min(y0, a.pts[i + 1]); y1 = Math.max(y1, a.pts[i + 1]);
    }
    if (a.ex != null) { x0 = Math.min(x0, a.ex); x1 = Math.max(x1, a.ex); y0 = Math.min(y0, a.ey); y1 = Math.max(y1, a.ey); }
    staleFor({ b: a.b, w: a.st.w, x0, x1, y0, y1 });
  }
  function ensureStale(a) { staleOf(a); ensureTiles(); }           // 버린 획의 흔적을 지운다
  function cancelStroke() { if (UI.act && UI.act.pts) { clearTimeout(UI.act.hold); clearLive(); clearActive(); if (!eng2() && UI.act.b) ensureStale(UI.act); } }
  function newId() { return device().slice(-8) + "-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 46656).toString(36); }
  // 방금 끝난 획 딱 하나만 교차하는 조각 캔버스에 찍는다 — 다른 획을 다시 그리지 않는다(O(1))
  function stampStroke(st) {
    if (!st || hiddenBlock(st.b) || veiled(st.id)) return;
    const map = st.t && useHl() ? UI.htiles : UI.tiles;
    if (st.t && useHl() && !UI.htiles.size) { ensureTiles(); return; }
    const o = org(st.b), m = (st.w || 16) + 12, TL = UI.TL;
    const x0 = o.x + st.x0 - m, x1 = o.x + st.x1 + m, y0 = o.y + st.y0 - m, y1 = o.y + st.y1 + m;
    map.forEach((t) => {
      if (t.ix * TL > x1 || (t.ix + 1) * TL < x0 || t.iy * TL > y1 || (t.iy + 1) * TL < y0 || t.stale) return;
      drawStroke(tileCtx(t), st, o.x, o.y);
    });
  }
  function commitStroke(a, repaint) {
    const st = a.st, sid = newId();
    if (eng2()) clearActive();
    UI.rec.doc.s[sid] = { c: st.c, w: st.w, t: st.t, b: a.b, d: pack(a.pts) };
    const rt = addRt(sid, UI.rec.doc.s[sid]);
    UI.mine[sid] = 1;
    UI.undo.push({ add: sid });
    UI.redo = [];                                                 // 새로 쓰면 다시실행 더미는 비운다
    if (UI.st && UI.st.kind === "concept" && UI.st.form === 2 && UI.rec.doc.r !== 2) UI.rec.doc.r = 2;      // 판형 12 위에 쓴 필기
    // 여백 끝 가까이까지 썼으면 종이를 늘인다
    const pg = UI.geo.p;
    if (a.b === "p" && pg && rt.y1 > pg.h - 160) { UI.rec.doc.ph = Math.max(UI.rec.doc.ph, Math.round(pg.h)) + PAPER_STEP; layout(false); }
    else if (eng2()) stampStroke(rt);
    else if (repaint) { staleFor(rt); ensureTiles(); }
    touched();
    if (UI.undo.length === 1) paintBar(); else barSoon();         // 되돌리기 단추는 첫 획에서만 바뀐다 — 그 뒤는 쓰기를 멈췄을 때
    if (UI.tool.perf && !a.shape && !a.line && a.perfN >= 2 && a.perfT1 > a.perfT0) {
      const sec = (a.perfT1 - a.perfT0) / 1000, hz = Math.round(a.perfN / sec);
      const coal = (a.perfCoal / a.perfN).toFixed(1), ms = (a.perfDrawMs / a.perfN).toFixed(2);
      status(`${hz}Hz · coal ${coal} · pred ${a.perfPredMax}/${a.perfHwPredMax || 0} · ${ms}ms · ${a.raw ? "RAW" : "EURO"}`);
    }
  }
  // 지우개 — 지나간 캡슐 경로로 한 번에 판별하고, DOM 배치 측정 없이 rAF 마다 더러운 타일만 다시 그린다.
  function findScribbleHits(a) {
    const ap = a.pts, n = ap.length / 3, sm = [ap[0] + a.ox, ap[1] + a.oy];
    let sx0 = sm[0], sx1 = sm[0], sy0 = sm[1], sy1 = sm[1];
    for (let i = 1; i < n; i++) {
      const x = ap[i * 3] + a.ox, y = ap[i * 3 + 1] + a.oy;
      sx0 = Math.min(sx0, x); sx1 = Math.max(sx1, x); sy0 = Math.min(sy0, y); sy1 = Math.max(sy1, y);
      if (Math.hypot(x - sm[sm.length - 2], y - sm[sm.length - 1]) >= 4 || i === n - 1) sm.push(x, y);
    }
    const mSeg = Math.max(0, sm.length / 2 - 1), segLeg = new Array(mSeg);
    let pvx = 0, pvy = 0, hasPrev = false, legId = 0;
    for (let i = 0; i < mSeg; i++) {
      const dx = sm[i * 2 + 2] - sm[i * 2], dy = sm[i * 2 + 3] - sm[i * 2 + 1], L = Math.hypot(dx, dy);
      if (L >= 1) {
        const ux = dx / L, uy = dy / L;
        if (hasPrev && ux * pvx + uy * pvy < -0.5) legId++;
        pvx = ux; pvy = uy; hasPrev = true;
      }
      segLeg[i] = legId;
    }
    const hits = [];
    Object.keys(UI.rt).forEach((sid) => {
      const st = UI.rt[sid];
      if (hiddenBlock(st.b) || veiled(sid)) return;
      const o = org(st.b), tol = st.w / 2 + 2;
      if (o.x + st.x1 + tol < sx0 || o.x + st.x0 - tol > sx1 || o.y + st.y1 + tol < sy0 || o.y + st.y0 - tol > sy1) return;
      const q = st.pts, m = q.length / 3, hitLegs = new Set();
      for (let i = 0; i < mSeg && hitLegs.size < 2; i++) {
        const lid = segLeg[i];
        if (hitLegs.has(lid)) continue;
        for (let j = 0; j < m; j++) {
          const j2 = j + 1 < m ? j + 1 : j;
          if (segsNear(sm[i * 2], sm[i * 2 + 1], sm[i * 2 + 2], sm[i * 2 + 3], q[j * 3] + o.x, q[j * 3 + 1] + o.y, q[j2 * 3] + o.x, q[j2 * 3 + 1] + o.y, tol)) {
            hitLegs.add(lid); break;
          }
        }
      }
      if (hitLegs.size >= 2) hits.push(sid);
    });
    return hits;
  }
  function eraseBatch(sids, msg) {
    const ops = [], now = new Date().toISOString();
    sids.forEach((sid) => {
      const s = UI.rec.doc.s[sid], st = UI.rt[sid];
      if (!s) return;
      if (st) staleFor(st);
      ops.push({ put: s, was: sid });
      delete UI.rec.doc.s[sid]; delete UI.rt[sid];
      UI.rec.doc.g[sid] = now;
    });
    if (!ops.length) return;
    UI.undo.push(ops.length === 1 ? ops[0] : { batch: ops });
    UI.redo = [];
    ensureTiles(); touched(); paintBar();
    if (msg) status(msg + " · " + ops.length + "획 지움");
  }
  // 지우개 반지름(종이 좌표) — 화면에 보이는 원과 **같은 값**이다(크기를 바꾸면 원도 같이 바뀐다). 지름은 「색 · 굵기」에서 소 8 · 중 16 · 대 30 · 6~44.
  const eraseR = () => UI.tool.eraseD / 2;
  function drawEraser(p) {
    const ctx = liveCtx(), R = eraseR();
    ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, 6.3);
    ctx.fillStyle = UI.tool.hlOnly ? "rgba(245,197,24,.22)" : "rgba(120,130,145,.18)"; ctx.fill();      // 형광펜만 지우는 중이면 노란 기
    ctx.lineWidth = 1 / (UI.s || 1); ctx.strokeStyle = "rgba(60,70,85,.8)"; ctx.stroke();
    tipRect(p[0] - R, p[1] - R, p[0] + R, p[1] + R, 1);
  }
  function paintStaleTiles() {
    UI.eraseRaf = 0;
    if (!UI.rec) return;
    allTiles((t) => { if (t.stale) paintTile(t); });
  }
  function scheduleErasePaint() {
    if (!UI.eraseRaf) UI.eraseRaf = requestAnimationFrame(paintStaleTiles);
  }
  // 드래그 중에는 타일 전체를 다시 그리지 않고 destination-out 으로 지우개 경로만 O(1) 천공 — 떼는 순간(flushErase) 벡터로 깨끗이 재그린다.
  function punchErase(ax, ay, bx, by, R, hlOnly) {
    const TL = UI.TL, pad = R + 3;
    const x0 = Math.min(ax, bx) - pad, x1 = Math.max(ax, bx) + pad, y0 = Math.min(ay, by) - pad, y1 = Math.max(ay, by) + pad;
    const tx = bx === ax && by === ay ? bx + 0.01 : bx;
    const punchMap = (map) => map.forEach((t) => {
      if (t.ix * TL > x1 || (t.ix + 1) * TL < x0 || t.iy * TL > y1 || (t.iy + 1) * TL < y0) return;
      const ctx = tileCtx(t);
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.lineWidth = R * 2;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(tx, by); ctx.stroke();
      ctx.restore();
    });
    if (useHl()) punchMap(UI.htiles);
    if (!hlOnly) punchMap(UI.tiles);
  }
  function eraseAt(p) {
    const R = eraseR(), hlOnly = UI.tool.hlOnly, from = UI.erasePrev || p;
    UI.erasePrev = p;
    const part = UI.tool.eraseMode !== "stroke";
    const sx0 = Math.min(from[0], p[0]), sy0 = Math.min(from[1], p[1]), sx1 = Math.max(from[0], p[0]), sy1 = Math.max(from[1], p[1]);
    let hit = false;
    Object.keys(UI.rt).forEach((sid) => {
      const st = UI.rt[sid];
      if (!st || hiddenBlock(st.b) || veiled(sid) || (hlOnly && !st.t)) return;      // 「형광펜만 지우기」 — 펜으로 쓴 글씨는 건드리지 않는다
      const o = org(st.b), r = R + st.w / 2;
      if (o.x + st.x1 < sx0 - r || o.x + st.x0 > sx1 + r || o.y + st.y1 < sy0 - r || o.y + st.y0 > sy1 + r) return;
      const ax = from[0] - o.x, ay = from[1] - o.y, bx = p[0] - o.x, by = p[1] - o.y;
      if (part) {
        const pieces = splitStrokeByCapsule(st.pts, ax, ay, bx, by, r);
        if (pieces === null) return;
        const orig = UI.rec.doc.s[sid];
        if (!orig) return;
        staleFor(st);
        if (UI.eraseAdded.has(sid)) { UI.eraseAdded.delete(sid); delete UI.rec.doc.s[sid]; delete UI.rt[sid]; }
        else { UI.eraseOrig[sid] = orig; delete UI.rec.doc.s[sid]; delete UI.rt[sid]; UI.rec.doc.g[sid] = new Date().toISOString(); }
        pieces.forEach((pts) => {
          const nid = newId();
          UI.rec.doc.s[nid] = { c: orig.c, w: orig.w, t: orig.t, b: orig.b, d: pack(pts) };
          const nrt = addRt(nid, UI.rec.doc.s[nid]);
          UI.mine[nid] = 1; UI.eraseAdded.add(nid); staleFor(nrt);
        });
        hit = true; UI.erased = true;
      } else {
        const q = st.pts;
        for (let i = 0; i < q.length; i += 3) {
          const j = i + 3 < q.length ? i + 3 : i;
          if (segsNear(ax, ay, bx, by, q[i], q[i + 1], q[j], q[j + 1], r)) {
            const orig = UI.rec.doc.s[sid];
            if (!orig) break;
            staleFor(st);
            UI.eraseOrig[sid] = orig;
            delete UI.rec.doc.s[sid]; delete UI.rt[sid];
            UI.rec.doc.g[sid] = new Date().toISOString();
            hit = true; UI.erased = true;
            break;
          }
        }
      }
    });
    if (hit) {
      if (part && (!hlOnly || useHl())) punchErase(from[0], from[1], p[0], p[1], R, hlOnly);
      else scheduleErasePaint();
    }
  }
  function flushErase() {
    UI.erasePrev = null;
    if (UI.eraseRaf) { cancelAnimationFrame(UI.eraseRaf); UI.eraseRaf = 0; }
    if (!UI.erased) { UI.eraseOrig = {}; UI.eraseAdded = new Set(); return; }
    paintStaleTiles();
    UI.erased = false;
    const ops = [];
    Object.keys(UI.eraseOrig).forEach((sid) => ops.push({ put: UI.eraseOrig[sid], was: sid }));
    UI.eraseAdded.forEach((nid) => { if (UI.rec.doc.s[nid]) ops.push({ add: nid }); });
    UI.eraseOrig = {}; UI.eraseAdded = new Set();
    if (ops.length) UI.undo.push(ops.length === 1 ? ops[0] : { batch: ops });
    UI.redo = [];
    touched(); paintBar();
  }
  /* ───────── 올가미 선택 · 이동 · 크기 조절 · 색 바꾸기 ───────── */
  function accentHex() { return (UI.el && getComputedStyle(UI.el).getPropertyValue("--accent").trim()) || "#1d57a8"; }
  function bboxOf(ids) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    ids.forEach((sid) => {
      const st = UI.rt[sid]; if (!st) return;
      const o = org(st.b);
      x0 = Math.min(x0, o.x + st.x0); y0 = Math.min(y0, o.y + st.y0);
      x1 = Math.max(x1, o.x + st.x1); y1 = Math.max(y1, o.y + st.y1);
    });
    return x0 < 1e8 ? [x0, y0, x1, y1] : [0, 0, 0, 0];
  }
  function drawLasso(poly) {
    if (!poly || poly.length < 4) return;
    const ctx = liveCtx(), acc = accentHex();
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    ctx.strokeStyle = acc; ctx.fillStyle = acc; ctx.lineWidth = 1.6 / (UI.s || 1);
    ctx.setLineDash([5 / (UI.s || 1), 4 / (UI.s || 1)]);
    ctx.beginPath(); ctx.moveTo(poly[0], poly[1]);
    for (let i = 0; i < poly.length; i += 2) {
      if (i) ctx.lineTo(poly[i], poly[i + 1]);
      x0 = Math.min(x0, poly[i]); x1 = Math.max(x1, poly[i]); y0 = Math.min(y0, poly[i + 1]); y1 = Math.max(y1, poly[i + 1]);
    }
    ctx.stroke();
    ctx.globalAlpha = 0.08; ctx.closePath(); ctx.fill();
    ctx.setLineDash([]);
    tipRect(x0, y0, x1, y1, 4);
  }
  function drawSelection() {
    if (!UI.sel || !UI.sel.ids.length) return;
    const b = UI.sel.box, ctx = liveCtx(), acc = accentHex(), pad = 5 / (UI.s || 1);
    ctx.strokeStyle = acc; ctx.fillStyle = acc; ctx.lineWidth = 1.5 / (UI.s || 1);
    ctx.setLineDash([5 / (UI.s || 1), 4 / (UI.s || 1)]);
    ctx.strokeRect(b[0] - pad, b[1] - pad, b[2] - b[0] + pad * 2, b[3] - b[1] + pad * 2);
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(b[2] + pad, b[3] + pad, 6 / (UI.s || 1), 0, 6.3); ctx.fill();
    tipRect(b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad, 10);
  }
  function drawSelectionPreview(a) {
    const b0 = a.box0, cx = b0[0], cy = b0[1], dx = a.dx, dy = a.dy, sx = a.sx, sy = a.sy;
    if (eng2()) {
      clearActive();
      const actx = activeCtx();
      let ax0 = 1e9, ay0 = 1e9, ax1 = -1e9, ay1 = -1e9;
      UI.sel.ids.forEach((sid) => {
        const st = UI.rt[sid]; if (!st) return;
        const o = org(st.b), pts2 = [];
        for (let i = 0; i < st.pts.length; i += 3) {
          const px = cx + (o.x + st.pts[i] - cx) * sx + dx, py = cy + (o.y + st.pts[i + 1] - cy) * sy + dy;
          pts2.push(px, py, st.pts[i + 2]);
          ax0 = Math.min(ax0, px); ax1 = Math.max(ax1, px); ay0 = Math.min(ay0, py); ay1 = Math.max(ay1, py);
        }
        const fake = { c: st.c, w: st.t ? st.w : clampW(st.w * sx), t: st.t, pts: pts2, ws: st.ws ? st.ws.map((w) => w * sx) : null, even: st.even };
        drawStroke(actx, fake, 0, 0);
      });
      if (ax0 < 1e8) actRect(ax0, ay0, ax1, ay1, 28);
    }
    const nx0 = cx + dx, ny0 = cy + dy, nx1 = cx + (b0[2] - cx) * sx + dx, ny1 = cy + (b0[3] - cy) * sy + dy;
    const ctx = liveCtx(), acc = accentHex(), pad = 5 / (UI.s || 1);
    ctx.strokeStyle = acc; ctx.lineWidth = 1.5 / (UI.s || 1);
    ctx.setLineDash([5 / (UI.s || 1), 4 / (UI.s || 1)]);
    ctx.strokeRect(nx0 - pad, ny0 - pad, nx1 - nx0 + pad * 2, ny1 - ny0 + pad * 2);
    ctx.setLineDash([]);
    tipRect(nx0 - pad, ny0 - pad, nx1 + pad, ny1 + pad, 10);
  }
  function showSelBar() {
    if (!UI.selBar || !UI.sel || !UI.sel.ids.length) return;
    const m = measure(), b = UI.sel.box, bar = UI.selBar;
    bar.hidden = false;
    const bw = bar.offsetWidth || 220, bh = bar.offsetHeight || 38;
    const minY = m.cy / m.d + 6, maxY = (m.cy + m.ch) / m.d - bh - 6;
    let top = m.oy + b[1] * m.s - bh - 10;
    if (top < minY) top = m.oy + b[3] * m.s + 10;
    top = Math.max(minY, Math.min(maxY, top));
    const left = Math.max(8, Math.min(UI.el.clientWidth - bw - 8, m.ox + ((b[0] + b[2]) / 2) * m.s - bw / 2));
    bar.style.left = Math.round(left) + "px";
    bar.style.top = Math.round(top) + "px";
  }
  function clearSelection() {
    const had = !!UI.sel;
    UI.sel = null; UI.selHide = null;
    if (UI.selBar) UI.selBar.hidden = true;
    if (had) { clearLive(); ensureTiles(); }
  }
  function finishLasso(poly) {
    const items = [];
    Object.keys(UI.rt).forEach((sid) => {
      const st = UI.rt[sid];
      if (hiddenBlock(st.b) || veiled(sid)) return;
      const o = org(st.b);
      items.push({ id: sid, pts: st.pts, ox: o.x, oy: o.y, x0: st.x0, x1: st.x1, y0: st.y0, y1: st.y1 });
    });
    const hits = strokesInLasso(items, poly);
    if (!hits.length) { clearSelection(); return status("선택된 필기가 없습니다"); }
    UI.sel = { ids: hits, box: bboxOf(hits) };
    drawSelection(); showSelBar();
    status(`${hits.length}획 선택됨`);
  }
  function finishSelDrag(a) {
    UI.selHide = null;
    clearActive(); clearLive();
    const moved = Math.hypot(a.dx, a.dy) > 1 || Math.abs(a.sx - 1) > 0.02;
    if (!moved) { drawSelection(); showSelBar(); ensureTiles(); return; }
    applySelTransform(a.dx, a.dy, a.sx, a.sy, a.box0[0], a.box0[1], false);
  }
  function applySelTransform(dx, dy, sx, sy, cx, cy, dup, newColor) {
    if (!UI.sel || !UI.sel.ids.length) return;
    const ops = [], newIds = [], now = new Date().toISOString();
    const moved = dx || dy || sx !== 1 || sy !== 1;
    UI.sel.ids.forEach((sid) => {
      const st = UI.rt[sid], orig = UI.rec.doc.s[sid];
      if (!st || !orig) return;
      let nb = orig.b, d = orig.d.slice(), nw = orig.w;
      if (moved) {
        const o = org(st.b), abs0 = [];
        for (let i = 0; i < st.pts.length; i += 3) abs0.push(st.pts[i] + o.x, st.pts[i + 1] + o.y, st.pts[i + 2]);
        const movedAbs = transformPts(abs0, dx, dy, sx, sy, cx, cy);
        nb = blockAt(movedAbs[0], movedAbs[1]);
        const no = org(nb);
        d = pack(transformPts(movedAbs, -no.x, -no.y, 1, 1, 0, 0));
        nw = orig.t ? Math.max(HLW_MIN, Math.min(HLW_MAX, Math.round(orig.w * sx))) : clampW(orig.w * sx);
      }
      const nsid = newId();
      if (!dup) {
        staleFor(st);
        ops.push({ put: orig, was: sid });
        delete UI.rec.doc.s[sid]; delete UI.rt[sid];
        UI.rec.doc.g[sid] = now;
      }
      UI.rec.doc.s[nsid] = { c: newColor || orig.c, w: nw, t: orig.t, b: nb, d };
      const nrt = addRt(nsid, UI.rec.doc.s[nsid]);
      UI.mine[nsid] = 1; staleFor(nrt);
      ops.push({ add: nsid });
      newIds.push(nsid);
    });
    if (!ops.length) return;
    UI.undo.push(ops.length === 1 ? ops[0] : { batch: ops });
    UI.redo = [];
    UI.sel = { ids: newIds, box: bboxOf(newIds) };
    ensureTiles(); touched(); paintBar();
    drawSelection(); showSelBar();
  }
  function selAction(act, color) {
    if (!UI.sel || !UI.sel.ids.length) return;
    if (act === "clear") return clearSelection();
    if (act === "del") { const ids = UI.sel.ids.slice(); clearSelection(); eraseBatch(ids, "선택 삭제"); return; }
    if (act === "dup") { applySelTransform(16, 16, 1, 1, 0, 0, true); status("선택 필기를 복제했습니다"); return; }
    if (act === "color" && hexColor(color)) applySelTransform(0, 0, 1, 1, 0, 0, false, color);
  }
  // 되돌리기 · 다시실행 — 한 더미에서 꺼낸 걸음을 하고(histApply), 그 반대 걸음을 다른 더미에 넣는다.
  function histMove(from, to) {
    if (!UI.rec) return;
    const op = from.pop();
    if (!op) return;
    clearSelection();
    const markAdd = (o) => { if (o && o.add && UI.rt[o.add]) staleFor(UI.rt[o.add]); };
    if (Array.isArray(op.batch)) op.batch.forEach(markAdd); else markAdd(op);
    const inv = histApply(UI.rec.doc, op, newId);
    if (inv) {
      to.push(inv);
      const remap = (was, nid) => [UI.undo, UI.redo].forEach((stack) => stack.forEach((o) => {
        if (o.add === was) o.add = nid;
        if (Array.isArray(o.batch)) o.batch.forEach((c) => { if (c && c.add === was) c.add = nid; });
      }));
      if (Array.isArray(op.batch) && Array.isArray(inv.batch)) {
        if (op.batch.length !== inv.batch.length) { rebuildRuntime(); allTiles((t) => { t.stale = true; }); }
        else for (let i = 0; i < op.batch.length; i++) {
          const sub = op.batch[i], rsub = inv.batch[inv.batch.length - 1 - i];
          if (sub.add) delete UI.rt[sub.add];
          else if (sub.put && rsub && rsub.add) {
            addRt(rsub.add, sub.put); UI.mine[rsub.add] = 1; staleFor(UI.rt[rsub.add]);
            if (sub.was) remap(sub.was, rsub.add);
          }
        }
      } else if (op.add) delete UI.rt[op.add];
      else {                                                      // 묘비가 있으니 새 id 로 되살린다
        addRt(inv.add, op.put); UI.mine[inv.add] = 1; staleFor(UI.rt[inv.add]);
        // 더미에 남은 걸음이 옛 id 를 가리키면 새 id 로 바꾼다 — 「썼다 → 지웠다 → 되돌리기 두 번」에서 되살린 획이 남지 않게
        if (op.was) [UI.undo, UI.redo].forEach((stack) => stack.forEach((o) => { if (o.add === op.was) o.add = inv.add; if (Array.isArray(o.batch)) o.batch.forEach((c) => { if (c && c.add === op.was) c.add = inv.add; }); }));
      }
    }
    ensureTiles(); touched(); paintBar();
  }
  function undo() { histMove(UI.undo, UI.redo); }
  function redo() { histMove(UI.redo, UI.undo); }

  /* 저장 — 기기에는 바로(0.6초 모아서), 서버에는 30초 쉬었을 때 · 닫을 때 · 앱이 가려질 때 */
  function touched() {
    UI.rec.doc.u = new Date().toISOString();
    UI.rec.dirty = true;
    ensureSnap();
    clearTimeout(UI.saveT); UI.saveT = setTimeout(flushLocal, 600);
    clearTimeout(UI.pushT); UI.pushT = setTimeout(pushNow, 30000);
    status(canSync() && !serverOld(UI.rec.exam) ? "저장됨 · 곧 올림" : localWhy());
  }
  function localWhy() {
    if (!pass()) return "이 기기에만 저장 — 동기화 키 없음";
    if (!subtle) return "이 기기에만 저장 — 이 주소는 잠그기를 못 함";
    if (NET.available === false) return "이 기기에만 저장 — 이 주소엔 동기화 서버 없음";
    if (UI.st && serverOld(UI.st.exam)) return "이 기기에 저장 — 서버가 아직 이 글의 필기를 받지 않음(새 판이 배포되면 올림)";
    return "이 기기에 저장 — 연결되면 올림";
  }
  function flushLocal() { clearTimeout(UI.saveT); return UI.rec ? saveRec(UI.rec) : Promise.resolve(); }
  let pushing = false;
  async function pushNow(given) {
    clearTimeout(UI.pushT);
    const rec = given || UI.rec;
    if (!rec || pushing) return;
    if (!canSync()) return status(localWhy());
    pushing = true;
    status("☁ 맞추는 중…");
    const res = await syncRec(rec, () => {
      if (UI.rec !== rec) return;
      rebuildRuntime();
      ensureSnap();
      // 다른 기기가 필기본을 새 판으로 옮겼으면 종이의 글부터 다시 그린다
      if (UI.st.kind === "concept" && ((rec.doc.n && rec.doc.n.at) || "") !== UI.st.snapAt) return renderSheet(false);
      layout(false); allTiles((t) => { t.stale = true; }); ensureTiles();
    });
    pushing = false;
    if (UI.rec !== rec) return;
    if (res === "ok") status("☁ 맞춰짐 " + new Date().toTimeString().slice(0, 5), "ok");
    else if (res === "locked") status("다른 동기화 키로 잠긴 필기가 서버에 있습니다 — 올리지 않음", "bad");
    else if (res === "local") status(localWhy());
    else status("올리기 실패 — 이 기기에는 저장됨" + (NET.lastError ? " (" + NET.lastError + ")" : ""), "bad");
    if (rec.dirty && res === "ok") UI.pushT = setTimeout(pushNow, 30000);
  }

  // opts: chosen(내가 고른 보기) · solve(푸는 중) · quiz(문항 화면에서 열었다 — 「다음 문항」이 보인다) · q(문항 객체)
  async function open(exam, id, opts) {
    opts = opts || {};
    const src = docSrc(exam, id);                                 // 곁 화면의 글 — 정리본처럼 덩이에 쓴다(kind "concept"), 종이는 공급자가 그린다
    if (DOCS[exam] && !src) return;                               // 공급자가 없는 화면(앱의 필기 모음) · 꼴이 다른 id — 열지 않는다
    // 문항 · 정리본 본문 조각(bundles.js)을 먼저 받는다 — 종이 배치와 정리본 판 뜨기(ensureSnap)는 본문이 다 있어야 맞다
    if (!src && typeof MEDKOS_LAZY === "object") { try { await MEDKOS_LAZY.ensureDoc(exam === "concept" ? { concept: id } : (opts.q || findQuestion(id))); } catch (e) { alert("본문을 불러오지 못해 필기장을 열 수 없습니다" + (navigator.onLine === false ? " — 오프라인이고 이 기기에 아직 받아 두지 않은 문항 · 정리본입니다." : " — 잠시 뒤 다시 시도하세요.")); return; } }
    build();
    if (UI.rec) await leave();
    const isC = exam === "concept" || !!src;
    const q = isC ? null : (opts.q || findQuestion(id)), w = isC ? null : wrongEntry(exam, id);
    UI.rec = await loadRec(exam, id);
    if (Number.isInteger(opts.chosen)) UI.rec.doc.c = opts.chosen;
    const chosen = Number.isInteger(opts.chosen) ? opts.chosen : (w && Number.isInteger(w.chosen) ? w.chosen : UI.rec.doc.c);
    UI.st = { exam, id, kind: isC ? "concept" : "q", src, q, w, solve: !!opts.solve && !!q, chosen, quiz: !!opts.quiz,
      live: isC && !src ? liveConcept(id) : null, old: false, list: isC && !src && Array.isArray(opts.list) ? opts.list : null };
    if (ensureSnap()) saveRec(UI.rec);
    UI.undo = []; UI.redo = []; UI.laser = []; UI.zoom = 1; UI.mine = {}; UI.hideOld = UI.st.solve;
    clearSelection(); clearActive(); closeDrawer();
    UI.el.classList.remove("hidden"); document.body.classList.add("ink-open");
    UI.scroll.scrollTop = 0;
    rebuildRuntime(); renderSheet(false); layout(true);
    const n = countStrokes(UI.rec.doc);
    status(UI.hideOld && n ? `전에 쓴 필기 ${n}획은 채점 뒤에 보입니다` : n ? "기기에 저장된 필기" : "");
    pushNow();                                                    // 열면서 서버 것과 맞춘다(다른 기기에서 쓴 것 받기)
  }
  // 지금 연 필기를 저장하고 손에서 놓는다(화면은 그대로) — 닫기 · 다음 문항이 함께 쓴다.
  async function leave() {
    if (!UI.rec) return;
    if (UI.eraseRaf) { cancelAnimationFrame(UI.eraseRaf); UI.eraseRaf = 0; }
    await flushLocal();
    const rec = UI.rec;
    pushNow(rec).then(() => { if (!UI.rec) refreshLists(); if (rec.dirty) flushAll(); });
    UI.rec = null; UI.act = null; UI.eraseOrig = {}; UI.eraseAdded = new Set(); UI.erasePrev = null; UI.erased = false;
  }
  function refreshLists() {
    const list = document.getElementById("wbList");
    if (list) decorate(list);
    const all = document.getElementById("inkList");
    if (all && !all.classList.contains("hidden")) renderAll();
    document.querySelectorAll("button[data-ink-concept]").forEach((b) => {
      const cid = b.getAttribute("data-ink-concept");
      b.textContent = conceptLabel(cid);
      b.classList.toggle("has", hasCopy(cid));
    });
    const sh = document.getElementById("inkShelf");
    if (sh && !sh.classList.contains("hidden")) renderShelf();
    try { document.dispatchEvent(new CustomEvent("medkos:ink")); } catch (e) { /* 곁 화면의 필기 단추만 늦게 바뀐다 */ }
  }
  async function close() {
    if (!UI.el || UI.el.classList.contains("hidden")) return;
    await leave();
    clearSelection(); clearActive(); dropTiles();
    UI.el.classList.add("hidden"); document.body.classList.remove("ink-open");
    refreshLists();
  }
  // 문항 화면에서 — 지금 문항을 필기장으로. 아직 안 풀었으면 푸는 중으로 연다.
  function openFromQuiz() {
    const deck = g("deck"), pos = g("pos"), answers = g("answers");
    const q = Array.isArray(deck) ? deck[pos] : null, ex = examOf(q);
    if (!ex) return;
    const a = Array.isArray(answers) ? answers[pos] : null;
    open(ex, q.id, { quiz: true, q, solve: a == null, chosen: a == null ? undefined : a });
  }
  async function next() {
    const nb = document.getElementById("nextBtn"), quiz = document.getElementById("quiz");
    if (!nb || nb.classList.contains("hidden")) return close();
    await leave();
    nb.click();                                                   // 앱이 다음 문항을 그리거나(끝이면) 결과 화면으로 간다
    if (!quiz || quiz.classList.contains("hidden")) return close();
    openFromQuiz();
  }

  /* 오답노트 목록 — 오답마다 「✍ 필기」 단추. 획 수는 기기 색인에서, ☁ 는 다른 기기에서 쓴 필기가 서버에 있을 때. */
  function decorate(list) {
    const idx = loadIdx(), exams = {};
    list.querySelectorAll("button[data-note]").forEach((nb) => {
      const id = nb.getAttribute("data-note"), ex = nb.getAttribute("data-ex");
      let b = nb.parentNode.querySelector("button[data-ink]");
      if (!b) {
        b = document.createElement("button");
        b.setAttribute("data-ink", id); b.setAttribute("data-ex", ex); b.className = "ink-open-btn";
        b.onclick = () => open(ex, id);
        nb.parentNode.insertBefore(b, nb);
      }
      const n = idx[keyOf(ex, id)] || 0, remote = (NET.remote[ex] || {})[fid(id)];
      b.textContent = n ? `✍ 필기 (${n}획)` : remote ? "✍ 필기 ☁" : "✍ 필기";
      b.classList.toggle("has", !!(n || remote));
      exams[ex] = true;
    });
    Object.keys(exams).forEach((ex) => {
      const before = JSON.stringify(NET.remote[ex] || {});
      refreshRemote(ex).then((files) => { if (JSON.stringify(files) !== before && document.body.contains(list)) decorate(list); });
    });
  }

  /* 필기 모음 — 필기가 있는 것 전부(이 기기 색인 + 다른 기기에서 올린 것).
     2026-11-15 2차(「한꺼번에 있으면 구분하기 힘들다」): 종류(KMLE · USMLE · 정리본 · 논문)로 먼저 나누고 그 안에서 분야별로 묶는다.
     KMLE · USMLE 는 **틀린 문항**(지금 오답노트에 있는 것)과 **맞힌 문항**(그 밖)을 따로 본다.
     논문 칸은 펜 필기가 아니라 논문 화면에서 적은 메모다(이 기기에 저장된 것 — papers-app.js 의 medkos_paper_notes).
     영상 · 변형 문항 칸은 필기가 있을 때만 보인다. */
  const KIND_NAME = { kmle: "KMLE", usmle: "USMLE", imaging: "영상", variant: "변형", concept: "정리본", paper: "논문" };
  const TABS = ["kmle", "usmle", "concept", "paper", "imaging", "variant"], ALWAYS = 4;      // 앞의 넷은 비어 있어도 보인다
  DOC_EXAMS.forEach((ex) => { KIND_NAME[ex] = DOCS[ex].name; });  // 곁 화면의 글(유전체학) — 필기가 있을 때만 칸이 보이고, 여는 것은 그 화면에서(링크)
  const ALLV = { tab: "", sub: "wrong" };
  function paperNotes() {
    try {
      const o = JSON.parse(localStorage.getItem("medkos_paper_notes") || "{}") || {};
      return Object.keys(o).filter((k) => o[k] && o[k].text).map((k) => ({ id: k, text: String(o[k].text), updated: String(o[k].updated || "") }));
    } catch (e) { return []; }
  }
  // 논문 제목 · 분야는 papers.js(2.5 MB)에 있다 — 논문 칸을 열 때만 읽는다
  function needPapers(done) {
    if (Array.isArray(window.PAPERS) || needPapers.failed) return done();
    if (needPapers.busy) return;
    needPapers.busy = true;
    const s = document.createElement("script");
    s.src = "papers.js";
    s.onload = () => { needPapers.busy = false; done(); };
    s.onerror = () => { needPapers.busy = false; needPapers.failed = true; done(); };
    document.head.appendChild(s);
  }
  const fieldName = (t) => BOOKS[t] || t || "기타";                // 분야 이름 — 학습서의 책 이름과 같게
  function allItems() {
    const idx = loadIdx(), items = {};
    Object.keys(idx).forEach((k) => { items[k] = { n: idx[k] }; });
    EXAMS.concat(DOC_EXAMS).forEach((ex) => Object.keys(NET.remote[ex] || {}).forEach((f) => {
      const k = keyOf(ex, unfid(ex, f));
      (items[k] = items[k] || { n: 0 }).remote = true;
    }));
    return Object.keys(items).map((k) => {
      const i = k.indexOf(":"), ex = k.slice(0, i), id = k.slice(i + 1);
      if (DOCS[ex]) return { ex, id, n: items[k].n, title: docTitle(ex, id), group: DOCS[ex].name, wrong: false, href: DOCS[ex].re.test(id) ? DOCS[ex].href(id) : "" };
      if (ex === "concept") {
        const c = liveConcept(id);
        return { ex, id, n: items[k].n, title: c ? c.title : id, group: fieldName(c && c.topic), wrong: false };
      }
      const q = findQuestion(id);
      return { ex, id, n: items[k].n, title: q ? (q.question || q.vignette || "").trim().slice(0, 90) : "(문항 은행에 없음)",
               group: fieldName(q && (q.subject || q.topic)), wrong: !!wrongEntry(ex, id) };
    });
  }
  function showAll() {
    let el = document.getElementById("inkList");
    if (!el) {
      el = document.createElement("div");
      el.id = "inkList"; el.className = "ink-list hidden";
      el.innerHTML = `<section class="card"><h2>필기 모음 <span id="inkListCount" class="muted"></span></h2>
        <div class="row"><button data-a="back">← 돌아가기</button><span id="inkTabs"></span></div>
        <div class="row" id="inkSubs"></div><div id="inkListBody"></div></section>`;
      document.body.appendChild(el);
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.getAttribute("data-a") === "back") return el.classList.add("hidden");
        if (b.hasAttribute("data-tab")) { ALLV.tab = b.getAttribute("data-tab"); ALLV.sub = "wrong"; ALLV.picked = false; return renderAll(); }
        if (b.hasAttribute("data-sub")) { ALLV.sub = b.getAttribute("data-sub"); ALLV.picked = true; return renderAll(); }
        if (b.hasAttribute("data-open")) open(b.getAttribute("data-ex"), b.getAttribute("data-open"));
      });
    }
    document.body.appendChild(el);                                // 학습서 목록 위에 뜨게 맨 위 층으로
    el.classList.remove("hidden");
    renderAll();
    EXAMS.concat(DOC_EXAMS).forEach((ex) => {
      const before = JSON.stringify(NET.remote[ex] || {});
      refreshRemote(ex).then((files) => { if (JSON.stringify(files) !== before && !el.classList.contains("hidden")) renderAll(); });
    });
  }
  function renderAll() {
    const el = document.getElementById("inkList");
    if (!el) return;
    const items = allItems(), notes = paperNotes();
    const count = (t) => (t === "paper" ? notes.length : items.filter((x) => x.ex === t).length);
    const tabs = TABS.concat(DOC_EXAMS).filter((t, i) => i < ALWAYS || count(t));
    if (tabs.indexOf(ALLV.tab) < 0) ALLV.tab = tabs.filter(count)[0] || tabs[0];
    const tab = ALLV.tab, chip = (attr, v, text, on) => `<button type="button" class="chip${on ? " on" : ""}" ${attr}="${v}">${esc(text)}</button>`;
    document.getElementById("inkListCount").textContent = `(${items.length + notes.length}개)`;
    document.getElementById("inkTabs").innerHTML = tabs.map((t) => chip("data-tab", t, `${KIND_NAME[t]} ${count(t)}`, t === tab)).join("");
    let rows = items.filter((x) => x.ex === tab), subs = "";
    if (tab === "kmle" || tab === "usmle") {
      const w = rows.filter((x) => x.wrong).length, r = rows.length - w;
      if (!ALLV.picked) ALLV.sub = !w && r ? "right" : "wrong";   // 고르지 않았으면 필기가 있는 쪽을 먼저
      subs = chip("data-sub", "wrong", `틀린 문항 ${w}`, ALLV.sub === "wrong") + chip("data-sub", "right", `맞힌 문항 ${r}`, ALLV.sub === "right")
        + `<span class="muted small">틀린 문항 = 지금 오답노트에 있는 문항</span>`;
      rows = rows.filter((x) => x.wrong === (ALLV.sub === "wrong"));
    }
    document.getElementById("inkSubs").innerHTML = subs;
    const body = document.getElementById("inkListBody");
    const grouped = (list, rowHtml) => {
      const by = {};
      list.forEach((x) => { (by[x.group] = by[x.group] || []).push(x); });
      return Object.keys(by).sort((a, b) => a.localeCompare(b, "ko")).map((gname) =>
        `<details open><summary>${esc(gname)} <span class="muted small">${by[gname].length}개</span></summary>${by[gname].map(rowHtml).join("")}</details>`).join("");
    };
    if (tab === "paper") {
      if (!notes.length) { body.innerHTML = `<p class="muted">논문에 적은 메모가 없습니다. 논문 화면에서 「💡 내 생각 / 아이디어」에 적으면 여기 모입니다(이 기기에 저장된 메모).</p>`; return; }
      if (!Array.isArray(window.PAPERS) && !needPapers.failed) {
        body.innerHTML = `<p class="muted">논문 목록을 불러오는 중…</p>`;
        return needPapers(() => { if (!el.classList.contains("hidden") && ALLV.tab === "paper") renderAll(); });
      }
      const byId = {};
      (window.PAPERS || []).forEach((p) => { byId[p.id] = p; });
      const list = notes.map((nt) => { const p = byId[nt.id] || {}; return Object.assign({ p, group: fieldName(p.topic) }, nt); })
        .sort((a, b) => b.updated.localeCompare(a.updated));
      body.innerHTML = grouped(list, (x) => `<div class="w"><div class="wmeta"><b>${esc(x.p.title || x.id)}</b></div>
          <div class="whead muted">${esc([x.p.journal, x.p.pubdate].filter(Boolean).join(" · "))}</div>
          <div class="ink-memo">${esc(x.text.length > 300 ? x.text.slice(0, 300) + "…" : x.text)}</div>
          <a class="ink-open-btn has" href="papers.html?id=${encodeURIComponent(x.id)}">📄 논문에서 열기</a></div>`);
      return;
    }
    rows.sort((a, b) => (a.id < b.id ? 1 : -1));
    body.innerHTML = rows.length ? grouped(rows, (x) => `<div class="w"><div class="whead">${x.ex === "concept" || DOCS[x.ex] ? "" : "#" + esc(x.id)}</div>
        <div class="wmeta">${esc(x.title)}</div>
        ${x.href ? `<a class="ink-open-btn has" href="${esc(x.href)}">✍ ${esc(DOCS[x.ex].name)}에서 열기${x.n ? ` (${x.n}획)` : " ☁"}</a>`
          : `<button data-open="${esc(x.id)}" data-ex="${esc(x.ex)}" class="ink-open-btn has">✍ 열기${x.n ? ` (${x.n}획)` : " ☁"}</button>`}</div>`)
      : `<p class="muted">${tab === "concept" ? "필기한 정리본이 없습니다. 「📖 학습서 필기」에서 정리본을 열어 쓰면 여기 모입니다."
        : (tab === "kmle" || tab === "usmle") && items.some((x) => x.ex === tab) ? "이쪽에는 필기한 문항이 없습니다."
        : "필기한 문항이 없습니다. 오답노트의 「✍ 필기」, 문항 화면의 「✍ 펜으로 풀기」에서 쓰면 여기 모입니다."}</p>`;
  }
  // 개념 정리본 머리에 필기 단추(learn.js 의 renderConcept 가 부른다 — 필기장 안에서 그릴 때는 부르지 않는다)
  function conceptButton(box, cid) {
    const head = box.querySelector(".cn-h");
    if (!head || head.querySelector("[data-ink-concept]")) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "small ink-open-btn"; b.setAttribute("data-ink-concept", cid);
    b.textContent = conceptLabel(cid);
    b.classList.toggle("has", hasCopy(cid));
    b.onclick = () => open("concept", cid);
    head.appendChild(b);
  }
  const hasCopy = (cid) => !!loadIdx()[keyOf("concept", cid)];
  function conceptLabel(cid) {
    const n = loadIdx()[keyOf("concept", cid)] || 0, sx = loadSnapIdx()[cid], live = liveConcept(cid);
    return "✍ 이 정리본에 필기" + (n ? ` (${n}획)` : "") + (n && sx != null && live && sx !== sigOf(live) ? " · 고쳐짐" : "");
  }

  /* 학습서 필기(2026-11-15) — 과별 학습서의 단위(개념 정리본)를 책처럼 과목별로 늘어놓고, 눌러서 그 위에 쓴다.
     종이는 늘 최신 정리본이고 필기는 그 위에 남는다(「내 필기본」 구분 없음 — 여러 번 볼 것이라 필기 유무로 나눌 까닭이 없다).
     필기한 뒤에 고쳐진 정리본에만 「고쳐짐」을 붙인다. PDF 에 직접 쓰지 않는 까닭: 학습서 PDF 는 매일 다시 만들어져 쪽이 밀리고,
     드라이브 쪽 파일을 고치면 「필기 보호」로 새 판이 안 올라온다. 과목 → 책 이름은 pipelines/books_config.yaml 의 books 와 같아야 한다. */
  const BOOKS = {"Internal Medicine": "내과 총론", "Cardiology": "순환기내과", "Pulmonology": "호흡기내과", "Gastroenterology": "소화기내과", "Nephrology": "신장내과", "Endocrinology": "내분비내과", "Hematology": "혈액종양내과", "Hematology-Oncology": "혈액종양내과", "Infectious Disease": "감염내과", "Rheumatology": "류마티스내과", "Allergy": "알레르기내과", "Neurology": "신경과", "Psychiatry": "정신건강의학과", "Pediatrics": "소아청소년과", "Obstetrics & Gynecology": "산부인과", "Obstetrics and Gynecology": "산부인과", "General Surgery": "외과", "Surgery": "외과", "Orthopedics": "정형외과", "Dermatology": "피부과", "Ophthalmology": "안과", "Emergency Medicine": "응급의학과", "Otorhinolaryngology": "이비인후과", "ENT": "이비인후과", "Urology": "비뇨의학과", "Preventive Medicine": "예방의학", "Epidemiology": "예방의학", "Physiology": "생리학", "Pathology": "병리학", "Pharmacology": "약리학", "Biochemistry": "생화학·유전", "Genetics": "생화학·유전", "Microbiology": "미생물학", "Immunology": "면역학", "Anatomy": "해부·조직·발생", "Histology": "해부·조직·발생", "Embryology": "해부·조직·발생"};
  /* 기초의학 학습서(2026-11-23 사용자 「위쪽에 기초의학 학습서가 안 보인다」) — 메뉴 줄 「🧬 기초의학」. 같은 서가를 학문별 책 일곱 권으로만
     묶어 보여 준다: 기초 정리본(layer: basic) + 임상 책에 실린 채 학문 꼬리표(discipline)만 단 단원. 비어 있는 책도 늘 보인다
     (기초 정리본은 새로 틀린 문항의 기초 뿌리에서 생기므로 처음에는 거의 비어 있다). 학문 → 책은 books_config.yaml 의 disciplines 와 같아야 한다. */
  const DISC = {"physiology": "생리학", "pathology": "병리학", "pharmacology": "약리학", "biochemistry": "생화학·유전", "genetics": "생화학·유전", "microbiology": "미생물학", "immunology": "면역학", "anatomy": "해부·조직·발생", "histology": "해부·조직·발생", "embryology": "해부·조직·발생"};
  const BASIC_BOOKS = Object.keys(DISC).map((k) => DISC[k]).filter((b, i, l) => l.indexOf(b) === i);
  const SHELF = { open: {}, q: "", mode: "" };
  function shelfRows() {
    const all = window.MEDKOS_CONCEPTS || {}, idx = loadIdx(), sx = loadSnapIdx(), rem = NET.remote.concept || {};
    return Object.keys(all).map((id) => {
      const c = all[id], n = idx[keyOf("concept", id)] || 0;
      return { id, c, n, cloud: !n && rem[id] != null, stale: n > 0 && sx[id] != null && sx[id] !== sigOf(c), book: BOOKS[c.topic] || c.topic || "기타",
               disc: DISC[c.discipline] || "", basic: c.layer === "basic" };
    });
  }
  function showShelf(mode) {
    SHELF.mode = mode === "basic" ? "basic" : "";
    let el = document.getElementById("inkShelf");
    if (!el) {
      el = document.createElement("div");
      el.id = "inkShelf"; el.className = "ink-list ink-shelf hidden";
      el.innerHTML = `<section class="card"><h2><span id="inkShelfTitle">학습서 필기</span> <span id="inkShelfCount" class="muted"></span></h2>
        <p class="muted small" id="inkShelfNote"></p>
        <div class="row"><button data-a="back">← 돌아가기</button>
          <button data-a="mode" id="inkShelfMode"></button>
          <button data-a="all" title="필기가 있는 문항 · 정리본 전부">✍ 필기 모음</button>
          <input id="inkShelfQ" type="search" placeholder="제목으로 찾기" autocomplete="off" /></div>
        <div id="inkShelfBody"></div></section>`;
      document.body.appendChild(el);
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.getAttribute("data-a") === "back") return el.classList.add("hidden");
        if (b.getAttribute("data-a") === "all") return showAll();
        if (b.getAttribute("data-a") === "mode") { SHELF.mode = SHELF.mode === "basic" ? "" : "basic"; return renderShelf(); }
        if (b.hasAttribute("data-open")) {
          const grp = b.closest("details");
          const list = [].map.call((grp || el).querySelectorAll("button[data-open]"), (x) => x.getAttribute("data-open"));
          open("concept", b.getAttribute("data-open"), { list });
        }
      });
      el.addEventListener("toggle", (e) => { const d = e.target; if (d && d.hasAttribute && d.hasAttribute("data-book")) SHELF.open[d.getAttribute("data-book")] = d.open; }, true);
      el.querySelector("#inkShelfQ").addEventListener("input", (e) => { SHELF.q = e.target.value.trim().toLowerCase(); renderShelf(); });
    }
    el.classList.remove("hidden");
    renderShelf();
    const before = JSON.stringify(NET.remote.concept || {});
    refreshRemote("concept").then((files) => { if (JSON.stringify(files) !== before && !el.classList.contains("hidden")) renderShelf(); });
  }
  function renderShelf() {
    const basic = SHELF.mode === "basic";
    const rows = shelfRows().filter((r) => !basic || r.disc);
    document.getElementById("inkShelfTitle").textContent = basic ? "기초의학 학습서" : "학습서 필기";
    document.getElementById("inkShelfMode").textContent = basic ? "📖 전체 학습서" : "🧬 기초의학만";
    document.getElementById("inkShelfNote").textContent = basic
      ? "학문별 책 일곱 권입니다. 기초 정리본은 새로 틀린 문항의 「기초 뿌리」에서 생겨 여기에 쌓이고, 임상 책에 실린 기초 성격 단원은 그 책 이름과 함께 보입니다."
      : "정리본은 늘 최신판으로 열리고, 필기는 그 위에 그대로 남습니다. 필기한 뒤에 고쳐진 정리본에는 「고쳐짐」이 붙고, 열면 무엇이 바뀌었는지 알려 줍니다.";
    document.getElementById("inkShelfCount").textContent = basic
      ? `(기초 정리본 ${rows.filter((r) => r.basic).length}개 · 임상 책에 실린 기초 단원 ${rows.filter((r) => !r.basic).length}개)` : `(정리본 ${rows.length}개)`;
    const show = rows.filter((r) => !SHELF.q || (r.c.title + " " + (r.c.condition || "") + " " + r.book).toLowerCase().indexOf(SHELF.q) >= 0);
    const by = {};
    show.forEach((r) => { const k = basic ? r.disc : r.book; (by[k] = by[k] || []).push(r); });
    if (basic && !SHELF.q) BASIC_BOOKS.forEach((bk) => { by[bk] = by[bk] || []; });      // 빈 책도 보인다
    const names = basic ? BASIC_BOOKS.filter((bk) => by[bk]) : Object.keys(by).sort((a, b) => a.localeCompare(b, "ko"));
    document.getElementById("inkShelfBody").innerHTML = names.length ? names.map((bk) => {
      if (!by[bk].length) return `<details data-book="${esc(bk)}"><summary>${esc(bk)} <span class="muted small">아직 없음</span></summary>`
        + `<p class="muted small">이 학문의 기초 정리본이 아직 없습니다 — 문항을 풀다 틀리면 그 밑의 기전이 여기에 쌓입니다.</p></details>`;
      // 책 안에서는 기본틀(해리슨 서술 순서 — 정리본의 order)대로. PDF 학습서의 차례와 같은 순서다. 자리가 없는 것은 뒤에 제목순.
      const ord = (r) => (Number.isInteger(r.c.order) ? r.c.order : 1e9);
      const rs = by[bk].sort((a, b) => ord(a) - ord(b) || String(a.c.title).localeCompare(String(b.c.title), "ko"));
      const s = rs.filter((r) => r.stale).length;
      return `<details data-book="${esc(bk)}"${SHELF.q || basic || SHELF.open[bk] ? " open" : ""}><summary>${esc(bk)} <span class="muted small">${rs.length}개`
        + (s ? ` · 고쳐짐 ${s}` : "") + `</span></summary>`
        + rs.map((r) => `<div class="w"><div class="wmeta"><b>${esc(r.c.title)}</b>${r.stale ? `<span class="ink-badge">고쳐짐</span>` : ""}</div>
          <div class="whead muted">${basic ? esc(r.basic ? "기초 정리본" : "임상 책: " + r.book) + " · " : ""}${esc(r.c.objectiveKind || "")} · ${esc(verText(r.c.version || 1, r.c.updated))}</div>
          <button data-open="${esc(r.id)}" class="ink-open-btn${r.n || r.cloud ? " has" : ""}">✍ 열기${r.n ? ` (${r.n}획)` : r.cloud ? " ☁" : ""}</button></div>`).join("")
        + `</details>`;
    }).join("") : `<p class="muted">${SHELF.q ? "조건에 맞는 정리본이 없습니다." : "정리본을 불러오지 못했습니다."}</p>`;
  }
  // 문항 화면의 「✍ 펜으로 풀기」 · 첫 화면의 「✍ 필기 모음」 — 앱 껍데기(index.html)를 건드리지 않고 여기서 끼운다.
  function addButtons() {
    if (HOST) return;                                             // 곁 화면(유전체학) — 문항 · 서가가 없다. 메뉴 줄의 「학습서 필기」는 앱으로 가는 링크 그대로 둔다
    const quit = document.getElementById("quitBtn"), vw = document.getElementById("viewWrongBtn");
    if (quit && !document.getElementById("inkSolveBtn")) {
      const b = document.createElement("button");
      b.id = "inkSolveBtn"; b.textContent = "✍ 펜으로 풀기"; b.onclick = openFromQuiz;
      quit.parentNode.insertBefore(b, quit);
    }
    const link = document.getElementById("syncLinkBtn");          // 첫 화면 「동기화 설정」에도 로그인 단추
    if (link && !document.getElementById("inkLoginBtn")) {
      const b = document.createElement("button");
      b.id = "inkLoginBtn"; b.type = "button"; b.className = "small"; b.textContent = "🔑 로그인"; b.onclick = () => openLogin();
      link.parentNode.insertBefore(b, link);
      const o = document.createElement("button");
      o.id = "inkLogoutBtn"; o.type = "button"; o.className = "small"; o.textContent = "로그아웃"; o.onclick = logout;
      link.parentNode.insertBefore(o, link);
    }
    // 메뉴 줄 맨 위의 「📖 학습서 필기」(2026-11-15) — 이 화면에서는 새로 읽지 않고 바로 연다. 「✍ 필기 모음」은 그 안의 단추다
    // (사용자 「학습서 필기도 맨 위로 · 들어간 다음에 필기 모음」 — 첫 화면 단추 줄에는 필기 단추를 두지 않는다).
    const nav = document.getElementById("navShelf");
    if (nav && !nav.getAttribute("data-bound")) {
      nav.setAttribute("data-bound", "1");
      nav.addEventListener("click", (e) => { e.preventDefault(); showShelf(); });
    }
    const nb = document.getElementById("navBasic");                // 메뉴 줄의 「🧬 기초의학」 — 같은 서가를 학문별 책으로
    if (nb && !nb.getAttribute("data-bound")) {
      nb.setAttribute("data-bound", "1");
      nb.addEventListener("click", (e) => { e.preventDefault(); showShelf("basic"); });
    }
  }
  addButtons();
  gateIfNeeded();
  try {                                                          // 다른 화면의 메뉴 줄에서 넘어왔다(ink = 예전 주소)
    const view = HOST ? "" : new URLSearchParams(location.search).get("view");
    const note = view === "shelf" && new URLSearchParams(location.search).get("note");
    if (note && typeof LEARN === "object" && LEARN.concept(note)) open("concept",note);
    else if (view === "shelf" || view === "ink") showShelf();
    if (view === "basic") showShelf("basic");
    if (view === "ink") showAll();
  } catch (e) { /* 주소를 못 읽으면 그냥 둔다 */ }

  window.addEventListener("online", () => { flushAll(); });
  setTimeout(flushAll, 5000);

  // sources = 곁 화면의 공급자를 거는 자리 · count = 이 기기에 있는 획 수 · remote = 다른 기기에서 올린 필기 목록(1분에 한 번) · isOpen = 필기장이 떠 있나
  return Object.assign(core, { open, close, decorate, flushAll, showAll, showShelf, conceptButton, openFromQuiz, openLogin, loginTry, _net: NET,      // _net = 시험용(서버 유무 판정을 되돌릴 때)
    sources: SOURCES, host: HOST, count: (exam, id) => loadIdx()[keyOf(exam, id)] || 0, remote: refreshRemote,
    isOpen: () => !!(UI.el && !UI.el.classList.contains("hidden")) });
})();
if (typeof module !== "undefined" && module.exports) module.exports = MEDKOS_INK;
