/* tracks-sync.js — AI 기초 실험실 · 유전체학 · 논문 메모 · 3D 아틀라스 진도 · 지식 성좌의 내 추론 가지 암호화 자동 동기화 (2026-12-09 · 12-11)

   왜: 시험 오답(/api/wrong)·학습 이력(/api/learning)·필기(/api/ink)는 기기 간 동기화가 되지만,
       AI 기초 실험실 · 유전체학 · 논문 메모 · 3D 아틀라스 진도는 각 브라우저(localStorage)에만 남았다.
   어떻게:
     - 새 서버 함수를 늘리지 않고 기존 `functions/api/ink.js` 의 `exam="meta"`, `id="tracks-state"` 경로
       (`ink-data` 브랜치 `state/ink_sync/meta/tracks-state.json`) 를 그대로 쓴다.
     - 동기화 키(`MEDKOS_SYNC.get()`)에서 PBKDF2(SHA-256, 15만 회)로 AES-256-GCM 키를 파생해 본문을 잠근 뒤
       암호문 봉투(`{v:1, alg:"A256GCM", z, iv, ct, n, updated}`)만 서버에 올린다(공개 저장소에 평문 노출 없음).
     - 충돌(409)이나 오프라인 병합은 결정론적 타임스탬프·묘비 기반 `mergeTracks(a, b)`(교환·멱등)가 처리한다.
   의존: `synckey.js` 다음, 각 화면 앱 스크립트 앞에 둔다. */
var MEDKOS_TRACKS_SYNC = (function () {
  "use strict";

  var KEYS = {
    basics: "medkos_ailab_basics",
    ideas: "medkos_ailab_ideas",
    branches: "medkos_ailab_branches",
    checks: "medkos_ailab_checks",
    genomics: "medkos_genomics",
    papers: "medkos_paper_notes",
    atlas: "medkos_atlas3d_progress",
    atlasMeta: "medkos_atlas3d_meta",
    research: "medkos_research",
    constellation: "medkos_constellation",
    structbio: "medkos_structbio",
    ts: "medkos_tracks_ts",
    sha: "medkos_tracks_sha"
  };

  /* <tracks-sync-core> — DOM/네트워크 없이 도는 순수 병합 · 암호화 규칙(test_tracks_sync.py 가 떼어 시험한다) */
  var TRACK_SALT = "medkos-tracks-v1";
  var _crypto = typeof globalThis !== "undefined" && globalThis.crypto ? globalThis.crypto : null;
  var _subtle = _crypto && _crypto.subtle ? _crypto.subtle : null;
  var _keyCache = {};

  function emptyState() {
    return {
      v: 1, u: "", portable: {},
      basics: { cards: {}, last: "", meta: null },
      ideas: {}, ideasT: {},
      branches: [], branchAdd: {}, branchDel: {},
      checks: {}, checksT: {},
      genomics: { ch: {}, chT: {}, labs: {}, draft: {}, draftT: {}, copied: {}, meta: null },
      papers: {}, paperDel: {},
      atlas: { prog: {}, progT: {}, meta: null },
      research: { checks: {}, checksT: {}, draft: {}, draftT: {}, papers: {}, paperDel: {}, active: "", meta: null },
      constellation: { br: {}, brDel: {} },
      structbio: { read: {}, marks: {}, notes: {}, notesT: {}, last: "", meta: null }
    };
  }
  function isObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function sStr(x) { return typeof x === "string" ? x : x == null ? "" : String(x); }
  function maxStr(a, b) { a = sStr(a); b = sStr(b); return a >= b ? a : b; }
  function pickByTime(va, ta, vb, tb, tieFn) {
    ta = sStr(ta); tb = sStr(tb);
    if (ta > tb) return { v: va, t: ta };
    if (tb > ta) return { v: vb, t: tb };
    return { v: tieFn(va, vb), t: ta };
  }
  function cloneArrInt(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [], seen = {};
    for (var i = 0; i < arr.length; i++) {
      var n = parseInt(arr[i], 10);
      if (isFinite(n) && n >= 0 && !seen[n]) { seen[n] = 1; out.push(n); }
    }
    out.sort(function (x, y) { return x - y; });
    return out;
  }

  function sortBranches(arr, bAdd) {
    return arr.slice().sort(function (x, y) {
      var ax = (bAdd && bAdd[x]) || "", ay = (bAdd && bAdd[y]) || "";
      if (ax !== ay) return ay > ax ? 1 : -1;
      return x < y ? -1 : x > y ? 1 : 0;
    });
  }

  // 같은 항목끼리만 비교한다. value:null 도 남겨 다른 기기에서 삭제를 되돌리지 않는다.
  function mergePortable(a,b) {
    var result = {};
    [a,b].forEach(function (data) {
      if (!isObj(data)) return;
      Object.keys(data).forEach(function (id) {
        if (!/^(?:sessions\/(?:kmle|usmle|imaging|constellation_bridge|clinical_sim|reading)|subscriptions\/list|(?:paper_reading|research_gaps)\/[a-z0-9][a-z0-9._-]*)$/i.test(id)) return;
        var row = data[id], old = result[id];
        if (!isObj(row) || typeof row.at !== "string" || !Number.isFinite(Date.parse(row.at)) || row.value === undefined) return;
        if (!old || old.at < row.at || (old.at === row.at && old.value !== null &&
            (row.value === null || JSON.stringify(canon(row)) > JSON.stringify(canon(old))))) result[id] = row;
      });
    });
    return result;
  }
  function normState(raw) {
    var st = emptyState();
    if (!isObj(raw)) return st;
    st.u = sStr(raw.u);
    st.portable = mergePortable(raw.portable);

    if (isObj(raw.basics)) {
      var bc = isObj(raw.basics.cards) ? raw.basics.cards : {};
      Object.keys(bc).forEach(function (cid) {
        var r = bc[cid];
        if (!isObj(r)) return;
        var out = { read: !!r.read, mission: !!r.mission };
        if (r.quiz != null && isFinite(+r.quiz)) out.quiz = +r.quiz;
        if (r.n != null && isFinite(+r.n)) out.n = +r.n;
        out.wrong = cloneArrInt(r.wrong);
        if (r.at) out.at = sStr(r.at);
        st.basics.cards[cid] = out;
      });
      st.basics.last = sStr(raw.basics.last);
      if (isObj(raw.basics.meta)) st.basics.meta = Object.assign({}, raw.basics.meta);
    }

    var idIn = isObj(raw.ideas) ? raw.ideas : {}, idT = isObj(raw.ideasT) ? raw.ideasT : {};
    Object.keys(idIn).concat(Object.keys(idT)).forEach(function (k) {
      if (st.ideasT[k] !== undefined || st.ideas[k] !== undefined) return;
      var txt = sStr(idIn[k]), ts = sStr(idT[k]);
      if (txt || ts) {
        if (txt) st.ideas[k] = txt;
        if (ts) st.ideasT[k] = ts;
      }
    });

    var bAdd = isObj(raw.branchAdd) ? raw.branchAdd : {}, bDel = isObj(raw.branchDel) ? raw.branchDel : {};
    Object.keys(bAdd).forEach(function (k) { if (sStr(bAdd[k])) st.branchAdd[k] = sStr(bAdd[k]); });
    Object.keys(bDel).forEach(function (k) { if (sStr(bDel[k])) st.branchDel[k] = sStr(bDel[k]); });
    var bSeen = {};
    (Array.isArray(raw.branches) ? raw.branches : []).forEach(function (t) {
      t = sStr(t).trim();
      if (!t || bSeen[t]) return;
      bSeen[t] = 1;
      if (!(st.branchDel[t] && st.branchDel[t] > (st.branchAdd[t] || ""))) st.branches.push(t);
    });
    st.branches = sortBranches(st.branches, st.branchAdd);

    var ckIn = isObj(raw.checks) ? raw.checks : {}, ckT = isObj(raw.checksT) ? raw.checksT : {};
    Object.keys(ckIn).concat(Object.keys(ckT)).forEach(function (k) {
      if (st.checksT[k] !== undefined || st.checks[k] !== undefined) return;
      var val = !!ckIn[k], ts = sStr(ckT[k]);
      if (val) st.checks[k] = true;
      if (ts) st.checksT[k] = ts;
    });

    if (isObj(raw.genomics)) {
      var g = raw.genomics, gCh = isObj(g.ch) ? g.ch : {}, gChT = isObj(g.chT) ? g.chT : {};
      Object.keys(gCh).concat(Object.keys(gChT)).forEach(function (cid) {
        if (st.genomics.ch[cid] !== undefined || st.genomics.chT[cid] !== undefined) return;
        var cr = isObj(gCh[cid]) ? gCh[cid] : {}, ct = isObj(gChT[cid]) ? gChT[cid] : {};
        var rec = {};
        if (sStr(cr.read)) rec.read = sStr(cr.read);
        if (isObj(cr.ask)) {
          rec.ask = {};
          Object.keys(cr.ask).forEach(function (qi) {
            if (cr.ask[qi] === "y" || cr.ask[qi] === "n") rec.ask[qi] = cr.ask[qi];
          });
        }
        var tRec = {};
        if (sStr(ct.read)) tRec.read = sStr(ct.read);
        if (isObj(ct.ask)) {
          tRec.ask = {};
          Object.keys(ct.ask).forEach(function (qi) { if (sStr(ct.ask[qi])) tRec.ask[qi] = sStr(ct.ask[qi]); });
        }
        if (rec.read || (rec.ask && Object.keys(rec.ask).length)) st.genomics.ch[cid] = rec;
        if (tRec.read || (tRec.ask && Object.keys(tRec.ask).length)) st.genomics.chT[cid] = tRec;
      });
      if (isObj(g.labs)) Object.keys(g.labs).forEach(function (k) { if (g.labs[k]) st.genomics.labs[k] = true; });
      var drIn = isObj(g.draft) ? g.draft : {}, drT = isObj(g.draftT) ? g.draftT : {};
      Object.keys(drIn).concat(Object.keys(drT)).forEach(function (k) {
        if (st.genomics.draft[k] !== undefined || st.genomics.draftT[k] !== undefined) return;
        var v = sStr(drIn[k]), t = sStr(drT[k]);
        if (v) st.genomics.draft[k] = v;
        if (t) st.genomics.draftT[k] = t;
      });
      if (isObj(g.copied)) Object.keys(g.copied).forEach(function (k) { if (sStr(g.copied[k])) st.genomics.copied[k] = sStr(g.copied[k]); });
      if (isObj(g.meta)) st.genomics.meta = Object.assign({}, g.meta);
    }

    var pIn = isObj(raw.papers) ? raw.papers : {}, pDel = isObj(raw.paperDel) ? raw.paperDel : {};
    Object.keys(pDel).forEach(function (k) { if (sStr(pDel[k])) st.paperDel[k] = sStr(pDel[k]); });
    Object.keys(pIn).forEach(function (k) {
      var n = pIn[k];
      if (!isObj(n) || !sStr(n.text).trim()) return;
      var u = sStr(n.updated);
      if (st.paperDel[k] && st.paperDel[k] > u) return;
      st.papers[k] = { text: sStr(n.text), updated: u };
    });

    if (isObj(raw.atlas)) {
      var ap = isObj(raw.atlas.prog) ? raw.atlas.prog : {}, apT = isObj(raw.atlas.progT) ? raw.atlas.progT : {};
      Object.keys(ap).concat(Object.keys(apT)).forEach(function (lid) {
        if (st.atlas.prog[lid] !== undefined || st.atlas.progT[lid] !== undefined) return;
        var p = isObj(ap[lid]) ? ap[lid] : {}, t = sStr(apT[lid]);
        if (p.star || p.done) st.atlas.prog[lid] = { star: !!p.star, done: !!p.done };
        if (t) st.atlas.progT[lid] = t;
      });
      if (isObj(raw.atlas.meta)) st.atlas.meta = Object.assign({}, raw.atlas.meta);
    }

    if (isObj(raw.research)) {
      var rs = raw.research;
      var rCk = isObj(rs.checks) ? rs.checks : {}, rCkT = isObj(rs.checksT) ? rs.checksT : {};
      Object.keys(rCk).concat(Object.keys(rCkT)).forEach(function (k) {
        if (st.research.checks[k] !== undefined || st.research.checksT[k] !== undefined) return;
        if (rCk[k]) st.research.checks[k] = true;
        if (sStr(rCkT[k])) st.research.checksT[k] = sStr(rCkT[k]);
      });
      var rDr = isObj(rs.draft) ? rs.draft : {}, rDrT = isObj(rs.draftT) ? rs.draftT : {};
      Object.keys(rDr).concat(Object.keys(rDrT)).forEach(function (k) {
        if (st.research.draft[k] !== undefined || st.research.draftT[k] !== undefined) return;
        var v = sStr(rDr[k]), t = sStr(rDrT[k]);
        if (v) st.research.draft[k] = v;
        if (t) st.research.draftT[k] = t;
      });
      var rP = isObj(rs.papers) ? rs.papers : {}, rPD = isObj(rs.paperDel) ? rs.paperDel : {};
      Object.keys(rPD).forEach(function (tid) {
        if (!isObj(rPD[tid])) return;
        var dst = {};
        Object.keys(rPD[tid]).forEach(function (pid) { if (sStr(rPD[tid][pid])) dst[pid] = sStr(rPD[tid][pid]); });
        if (Object.keys(dst).length) st.research.paperDel[tid] = dst;
      });
      Object.keys(rP).forEach(function (tid) {
        if (!isObj(rP[tid])) return;
        var delMap = st.research.paperDel[tid] || {}, dst = {};
        Object.keys(rP[tid]).forEach(function (pid) {
          var it = rP[tid][pid];
          if (!isObj(it)) return;
          var addT = sStr(it.added);
          if (delMap[pid] && delMap[pid] > addT) return;
          dst[pid] = {
            id: sStr(it.id || pid),
            title: sStr(it.title || pid),
            date: sStr(it.date),
            note: sStr(it.note),
            added: addT
          };
        });
        if (Object.keys(dst).length) st.research.papers[tid] = dst;
      });
      st.research.active = sStr(rs.active);
      if (isObj(rs.meta)) st.research.meta = Object.assign({}, rs.meta);
    }

    // 지식 성좌 — 내 추론 가지 { n: 노드 id, l: 렌즈, t: 한 줄 가설, at: 적은 때 } + 지운 때(묘비)
    if (isObj(raw.constellation)) {
      var czBr = isObj(raw.constellation.br) ? raw.constellation.br : {}, czDel = isObj(raw.constellation.brDel) ? raw.constellation.brDel : {};
      Object.keys(czDel).forEach(function (k) { if (sStr(czDel[k])) st.constellation.brDel[k] = sStr(czDel[k]); });
      Object.keys(czBr).forEach(function (k) {
        var b = czBr[k];
        if (!isObj(b) || !sStr(b.t).trim() || !sStr(b.n)) return;
        var at = sStr(b.at);
        if (st.constellation.brDel[k] && st.constellation.brDel[k] > at) return;
        st.constellation.br[k] = { n: sStr(b.n), l: sStr(b.l), t: sStr(b.t), at: at };
      });
    }

    // 구조화학 — 읽음 · 북매(값이 표시한 날짜다) + 메모(글마다 하나, 적은 때로 늦은 쪽을 고른다)
    if (isObj(raw.structbio)) {
      ["read", "marks"].forEach(function (f) {
        var src = isObj(raw.structbio[f]) ? raw.structbio[f] : {};
        Object.keys(src).forEach(function (k) { if (sStr(src[k])) st.structbio[f][k] = sStr(src[k]); });
      });
      var sbN = isObj(raw.structbio.notes) ? raw.structbio.notes : {}, sbT = isObj(raw.structbio.notesT) ? raw.structbio.notesT : {};
      Object.keys(sbN).forEach(function (k) {
        if (!sStr(sbN[k]).trim()) return;
        st.structbio.notes[k] = sStr(sbN[k]);
        st.structbio.notesT[k] = sStr(sbT[k]);
      });
      st.structbio.last = sStr(raw.structbio.last);
      if (isObj(raw.structbio.meta)) st.structbio.meta = Object.assign({}, raw.structbio.meta);
    }
    return st;
  }

  function mergeMeta(a, b, scoreKeys) {
    if (!a) return b ? Object.assign({}, b) : null;
    if (!b) return Object.assign({}, a);
    var ua = sStr(a.updated), ub = sStr(b.updated);
    if (ua !== ub) return Object.assign({}, ua > ub ? a : b);
    var sa = 0, sb = 0;
    scoreKeys.forEach(function (k) { sa += Number(a[k] || 0); sb += Number(b[k] || 0); });
    if (sa !== sb) return Object.assign({}, sa > sb ? a : b);
    return Object.assign({}, JSON.stringify(a) >= JSON.stringify(b) ? a : b);
  }

  function mergeTracks(rawA, rawB) {
    var A = normState(rawA), B = normState(rawB), out = emptyState();
    out.u = maxStr(A.u, B.u);
    out.portable = mergePortable(A.portable,B.portable);

    // 1. basics cards + meta + last
    var bIds = {};
    Object.keys(A.basics.cards).forEach(function (k) { bIds[k] = 1; });
    Object.keys(B.basics.cards).forEach(function (k) { bIds[k] = 1; });
    Object.keys(bIds).forEach(function (id) {
      var ca = A.basics.cards[id], cb = B.basics.cards[id];
      if (!ca) { out.basics.cards[id] = Object.assign({}, cb, { wrong: (cb.wrong || []).slice() }); return; }
      if (!cb) { out.basics.cards[id] = Object.assign({}, ca, { wrong: (ca.wrong || []).slice() }); return; }
      var ta = sStr(ca.at), tb = sStr(cb.at), w;
      if (ta > tb) w = ca.wrong;
      else if (tb > ta) w = cb.wrong;
      else {
        var wa = JSON.stringify(ca.wrong || []), wb = JSON.stringify(cb.wrong || []);
        w = wa <= wb ? ca.wrong : cb.wrong;
      }
      var nPick = pickByTime(ca.n, ta, cb.n, tb, function (x, y) { return Math.max(x || 0, y || 0) || undefined; });
      var rec = { read: !!(ca.read || cb.read), mission: !!(ca.mission || cb.mission), wrong: (w || []).slice() };
      if (ca.quiz != null || cb.quiz != null) rec.quiz = ca.quiz == null ? cb.quiz : (cb.quiz == null ? ca.quiz : Math.max(ca.quiz, cb.quiz));
      if (nPick.v) rec.n = nPick.v;
      var at = maxStr(ta, tb);
      if (at) rec.at = at;
      out.basics.cards[id] = rec;
    });
    out.basics.meta = mergeMeta(A.basics.meta, B.basics.meta, ["done", "stars"]);
    if (out.basics.meta && out.basics.meta.updated) {
      var uA = sStr(A.basics.meta && A.basics.meta.updated), uB = sStr(B.basics.meta && B.basics.meta.updated);
      out.basics.last = uA > uB ? A.basics.last : uB > uA ? B.basics.last : maxStr(A.basics.last, B.basics.last);
    } else {
      out.basics.last = maxStr(A.basics.last, B.basics.last);
    }

    // 2. ideas (메모 + 삭제 타임스탬프)
    var iIds = {};
    Object.keys(A.ideas).concat(Object.keys(A.ideasT), Object.keys(B.ideas), Object.keys(B.ideasT)).forEach(function (k) { iIds[k] = 1; });
    Object.keys(iIds).forEach(function (id) {
      var p = pickByTime(A.ideas[id] || "", A.ideasT[id], B.ideas[id] || "", B.ideasT[id], maxStr);
      if (p.v) out.ideas[id] = p.v;
      if (p.t) out.ideasT[id] = p.t;
    });

    // 3. branches (추가/삭제 타임스탬프 + 결정론 정렬)
    var bSet = {};
    A.branches.concat(B.branches, Object.keys(A.branchAdd), Object.keys(B.branchAdd)).forEach(function (t) { if (t) bSet[t] = 1; });
    Object.keys(A.branchDel).concat(Object.keys(B.branchDel)).forEach(function (t) {
      var dt = maxStr(A.branchDel[t], B.branchDel[t]);
      if (dt) out.branchDel[t] = dt;
    });
    Object.keys(A.branchAdd).concat(Object.keys(B.branchAdd)).forEach(function (t) {
      var at = maxStr(A.branchAdd[t], B.branchAdd[t]);
      if (at) out.branchAdd[t] = at;
    });
    var surv = [];
    Object.keys(bSet).forEach(function (t) {
      var inList = A.branches.indexOf(t) >= 0 || B.branches.indexOf(t) >= 0;
      if (!inList) return;
      var delT = out.branchDel[t] || "", addT = out.branchAdd[t] || "";
      if (delT && delT > addT) return;
      surv.push(t);
    });
    out.branches = sortBranches(surv, out.branchAdd);

    // 4. checks (체크/해제 타임스탬프)
    var cKeys = {};
    Object.keys(A.checks).concat(Object.keys(A.checksT), Object.keys(B.checks), Object.keys(B.checksT)).forEach(function (k) { cKeys[k] = 1; });
    Object.keys(cKeys).forEach(function (k) {
      var p = pickByTime(!!A.checks[k], A.checksT[k], !!B.checks[k], B.checksT[k], function (x, y) { return !!(x || y); });
      if (p.v) out.checks[k] = true;
      if (p.t) out.checksT[k] = p.t;
    });

    // 5. genomics
    var gIds = {};
    Object.keys(A.genomics.ch).concat(Object.keys(A.genomics.chT), Object.keys(B.genomics.ch), Object.keys(B.genomics.chT)).forEach(function (k) { gIds[k] = 1; });
    Object.keys(gIds).forEach(function (cid) {
      var ca = A.genomics.ch[cid] || {}, cb = B.genomics.ch[cid] || {};
      var ta = A.genomics.chT[cid] || {}, tb = B.genomics.chT[cid] || {};
      var rd = pickByTime(ca.read || "", ta.read, cb.read || "", tb.read, maxStr);
      var askKeys = {}, askOut = {}, askTOut = {};
      Object.keys(ca.ask || {}).concat(Object.keys(ta.ask || {}), Object.keys(cb.ask || {}), Object.keys(tb.ask || {})).forEach(function (qi) { askKeys[qi] = 1; });
      Object.keys(askKeys).forEach(function (qi) {
        var ap = pickByTime((ca.ask || {})[qi] || "", (ta.ask || {})[qi], (cb.ask || {})[qi] || "", (tb.ask || {})[qi], maxStr);
        if (ap.v === "y" || ap.v === "n") askOut[qi] = ap.v;
        if (ap.t) askTOut[qi] = ap.t;
      });
      var rec = {}, tRec = {};
      if (rd.v) rec.read = rd.v;
      if (rd.t) tRec.read = rd.t;
      if (Object.keys(askOut).length) rec.ask = askOut;
      if (Object.keys(askTOut).length) tRec.ask = askTOut;
      if (rec.read || rec.ask) out.genomics.ch[cid] = rec;
      if (tRec.read || tRec.ask) out.genomics.chT[cid] = tRec;
    });
    Object.keys(A.genomics.labs).concat(Object.keys(B.genomics.labs)).forEach(function (k) {
      if (A.genomics.labs[k] || B.genomics.labs[k]) out.genomics.labs[k] = true;
    });
    var dKeys = {};
    Object.keys(A.genomics.draft).concat(Object.keys(A.genomics.draftT), Object.keys(B.genomics.draft), Object.keys(B.genomics.draftT)).forEach(function (k) { dKeys[k] = 1; });
    Object.keys(dKeys).forEach(function (k) {
      var p = pickByTime(A.genomics.draft[k] || "", A.genomics.draftT[k], B.genomics.draft[k] || "", B.genomics.draftT[k], maxStr);
      if (p.v) out.genomics.draft[k] = p.v;
      if (p.t) out.genomics.draftT[k] = p.t;
    });
    Object.keys(A.genomics.copied).concat(Object.keys(B.genomics.copied)).forEach(function (k) {
      var d = maxStr(A.genomics.copied[k], B.genomics.copied[k]);
      if (d) out.genomics.copied[k] = d;
    });
    out.genomics.meta = mergeMeta(A.genomics.meta, B.genomics.meta, ["read"]);

    // 6. papers (updated + paperDel)
    var pIds = {};
    Object.keys(A.papers).concat(Object.keys(A.paperDel), Object.keys(B.papers), Object.keys(B.paperDel)).forEach(function (k) { pIds[k] = 1; });
    Object.keys(pIds).forEach(function (id) {
      var dt = maxStr(A.paperDel[id], B.paperDel[id]);
      if (dt) out.paperDel[id] = dt;
      var na = A.papers[id], nb = B.papers[id], picked = null;
      if (na && nb) {
        var ua = sStr(na.updated), ub = sStr(nb.updated);
        picked = ua > ub ? na : ub > ua ? nb : (sStr(na.text) >= sStr(nb.text) ? na : nb);
      } else {
        picked = na || nb || null;
      }
      if (picked && sStr(picked.text).trim() && !(dt && dt > sStr(picked.updated))) {
        out.papers[id] = { text: sStr(picked.text), updated: sStr(picked.updated) };
      }
    });

    // 7. atlas
    var aIds = {};
    Object.keys(A.atlas.prog).concat(Object.keys(A.atlas.progT), Object.keys(B.atlas.prog), Object.keys(B.atlas.progT)).forEach(function (k) { aIds[k] = 1; });
    Object.keys(aIds).forEach(function (lid) {
      var pa = A.atlas.prog[lid] || {}, pb = B.atlas.prog[lid] || {};
      var p = pickByTime(pa, A.atlas.progT[lid], pb, B.atlas.progT[lid], function (x, y) {
        return { star: !!(x.star || y.star), done: !!(x.done || y.done) };
      });
      if (p.v && (p.v.star || p.v.done)) out.atlas.prog[lid] = { star: !!p.v.star, done: !!p.v.done };
      if (p.t) out.atlas.progT[lid] = p.t;
    });
    out.atlas.meta = mergeMeta(A.atlas.meta, B.atlas.meta, ["quizTotal", "done", "star"]);

    // 8. research ([도전! 논문 준비])
    var rsCkKeys = {};
    Object.keys(A.research.checks).concat(Object.keys(A.research.checksT), Object.keys(B.research.checks), Object.keys(B.research.checksT)).forEach(function (k) { rsCkKeys[k] = 1; });
    Object.keys(rsCkKeys).forEach(function (k) {
      var p = pickByTime(!!A.research.checks[k], A.research.checksT[k], !!B.research.checks[k], B.research.checksT[k], function (x, y) { return !!(x || y); });
      if (p.v) out.research.checks[k] = true;
      if (p.t) out.research.checksT[k] = p.t;
    });
    var rsDrKeys = {};
    Object.keys(A.research.draft).concat(Object.keys(A.research.draftT), Object.keys(B.research.draft), Object.keys(B.research.draftT)).forEach(function (k) { rsDrKeys[k] = 1; });
    Object.keys(rsDrKeys).forEach(function (k) {
      var p = pickByTime(A.research.draft[k] || "", A.research.draftT[k], B.research.draft[k] || "", B.research.draftT[k], maxStr);
      if (p.v) out.research.draft[k] = p.v;
      if (p.t) out.research.draftT[k] = p.t;
    });
    var rsTids = {};
    Object.keys(A.research.papers).concat(Object.keys(A.research.paperDel), Object.keys(B.research.papers), Object.keys(B.research.paperDel)).forEach(function (tid) { rsTids[tid] = 1; });
    Object.keys(rsTids).forEach(function (tid) {
      var paMap = A.research.papers[tid] || {}, pbMap = B.research.papers[tid] || {};
      var daMap = A.research.paperDel[tid] || {}, dbMap = B.research.paperDel[tid] || {};
      var pids = {}, pOut = {}, dOut = {};
      Object.keys(paMap).concat(Object.keys(daMap), Object.keys(pbMap), Object.keys(dbMap)).forEach(function (pid) { pids[pid] = 1; });
      Object.keys(pids).forEach(function (pid) {
        var dt = maxStr(daMap[pid], dbMap[pid]);
        if (dt) dOut[pid] = dt;
        var ia = paMap[pid], ib = pbMap[pid], picked = null;
        if (ia && ib) {
          var aa = sStr(ia.added), ab = sStr(ib.added);
          picked = aa > ab ? ia : ab > aa ? ib : (JSON.stringify(ia) >= JSON.stringify(ib) ? ia : ib);
        } else {
          picked = ia || ib || null;
        }
        if (picked && !(dt && dt > sStr(picked.added))) {
          pOut[pid] = { id: sStr(picked.id || pid), title: sStr(picked.title || pid), date: sStr(picked.date), note: sStr(picked.note), added: sStr(picked.added) };
        }
      });
      if (Object.keys(pOut).length) out.research.papers[tid] = pOut;
      if (Object.keys(dOut).length) out.research.paperDel[tid] = dOut;
    });
    out.research.meta = mergeMeta(A.research.meta, B.research.meta, ["done", "missionDone", "paperCount"]);
    if (out.research.meta && out.research.meta.updated) {
      var ruA = sStr(A.research.meta && A.research.meta.updated), ruB = sStr(B.research.meta && B.research.meta.updated);
      out.research.active = ruA > ruB ? A.research.active : ruB > ruA ? B.research.active : maxStr(A.research.active, B.research.active);
    } else {
      out.research.active = maxStr(A.research.active, B.research.active);
    }

    // 9. constellation (내 추론 가지 — 늦게 적은 쪽 + 묘비)
    var czIds = {};
    Object.keys(A.constellation.br).concat(Object.keys(A.constellation.brDel), Object.keys(B.constellation.br), Object.keys(B.constellation.brDel)).forEach(function (k) { czIds[k] = 1; });
    Object.keys(czIds).forEach(function (id) {
      var dt = maxStr(A.constellation.brDel[id], B.constellation.brDel[id]);
      if (dt) out.constellation.brDel[id] = dt;
      var ba = A.constellation.br[id], bb = B.constellation.br[id], picked = null;
      if (ba && bb) {
        var ta = sStr(ba.at), tb = sStr(bb.at);
        picked = ta > tb ? ba : tb > ta ? bb : (JSON.stringify(ba) >= JSON.stringify(bb) ? ba : bb);
      } else {
        picked = ba || bb || null;
      }
      if (picked && !(dt && dt > sStr(picked.at))) {
        out.constellation.br[id] = { n: sStr(picked.n), l: sStr(picked.l), t: sStr(picked.t), at: sStr(picked.at) };
      }
    });

    // 10. structbio (읽음 · 북매는 늦은 날짜로 합친다 — 켠 것만 번진다 · 메모는 늦게 적은 쪽)
    ["read", "marks"].forEach(function (f) {
      var ids = {};
      Object.keys(A.structbio[f]).concat(Object.keys(B.structbio[f])).forEach(function (k) { ids[k] = 1; });
      Object.keys(ids).forEach(function (k) { out.structbio[f][k] = maxStr(A.structbio[f][k], B.structbio[f][k]); });
    });
    var sbIds = {};
    Object.keys(A.structbio.notes).concat(Object.keys(B.structbio.notes)).forEach(function (k) { sbIds[k] = 1; });
    Object.keys(sbIds).forEach(function (k) {
      var pick = pickByTime(A.structbio.notes[k], A.structbio.notesT[k], B.structbio.notes[k], B.structbio.notesT[k],
                            function (x, y) { return sStr(x) >= sStr(y) ? x : y; });
      if (sStr(pick.v).trim()) { out.structbio.notes[k] = sStr(pick.v); out.structbio.notesT[k] = sStr(pick.t); }
    });
    out.structbio.last = maxStr(A.structbio.last, B.structbio.last);
    out.structbio.meta = mergeMeta(A.structbio.meta, B.structbio.meta, ["read"]);
    return out;
  }

  function canon(x) {
    if (Array.isArray(x)) return x.map(canon);
    if (x && typeof x === "object") {
      var o = {};
      Object.keys(x).sort().forEach(function (k) { if (x[k] !== undefined) o[k] = canon(x[k]); });
      return o;
    }
    return x;
  }
  function sameState(a, b) { return JSON.stringify(canon(normState(a))) === JSON.stringify(canon(normState(b))); }

  function countItems(st) {
    st = normState(st);
    var rsPapers = Object.keys(st.research.papers).reduce(function (acc, tid) {
      return acc + Object.keys(st.research.papers[tid] || {}).length;
    }, 0);
    return Object.keys(st.portable).length + Object.keys(st.basics.cards).length + Object.keys(st.ideas).length + st.branches.length +
      Object.keys(st.checks).length + Object.keys(st.genomics.ch).length +
      Object.keys(st.papers).length + Object.keys(st.atlas.prog).length +
      Object.keys(st.research.checks).length + Object.keys(st.research.draft).length + rsPapers +
      Object.keys(st.constellation.br).length +
      Object.keys(st.structbio.read).length + Object.keys(st.structbio.notes).length;
  }

  function b64(bytes) {
    var bin = "";
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function unb64(str) {
    var bin = atob(str), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function keyFor(pass) {
    if (_keyCache[pass]) return _keyCache[pass];
    var enc = new TextEncoder();
    var base = await _subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]);
    var key = await _subtle.deriveKey({ name: "PBKDF2", salt: enc.encode(TRACK_SALT), iterations: 150000, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    _keyCache[pass] = key;
    return key;
  }
  async function pipeBytes(bytes, stream) {
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  }
  async function seal(state, pass) {
    var st = normState(state);
    var bytes = new TextEncoder().encode(JSON.stringify(st)), z = 0;
    if (typeof CompressionStream === "function" && typeof Response === "function") {
      bytes = await pipeBytes(bytes, new CompressionStream("gzip"));
      z = 1;
    }
    var iv = _crypto.getRandomValues(new Uint8Array(12));
    var ct = new Uint8Array(await _subtle.encrypt({ name: "AES-GCM", iv: iv }, await keyFor(pass), bytes));
    return { v: 1, alg: "A256GCM", z: z, iv: b64(iv), ct: b64(ct), n: countItems(st), updated: st.u || new Date().toISOString() };
  }
  async function unseal(env, pass) {
    var bytes = new Uint8Array(await _subtle.decrypt({ name: "AES-GCM", iv: unb64(env.iv) }, await keyFor(pass), unb64(env.ct)));
    if (env.z) {
      if (typeof DecompressionStream !== "function" || typeof Response !== "function") {
        throw new Error("이 브라우저는 압축된 동기화 자료를 풀지 못합니다");
      }
      bytes = await pipeBytes(bytes, new DecompressionStream("gzip"));
    }
    return normState(JSON.parse(new TextDecoder().decode(bytes)));
  }
  /* </tracks-sync-core> */

  /* ── 브라우저 localStorage 읽기 · 쓰기 · /api/ink 동기화 ── */
  function rJson(k, fb) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? fb : v; } catch (e) { return fb; } }
  function wJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 못 해도 동작 유지 */ } }
  function loadTs() {
    var t = rJson(KEYS.ts, {});
    if (!isObj(t)) t = {};
    if (!isObj(t.ideasT)) t.ideasT = {};
    if (!isObj(t.branchAdd)) t.branchAdd = {};
    if (!isObj(t.branchDel)) t.branchDel = {};
    if (!isObj(t.checksT)) t.checksT = {};
    if (!isObj(t.chT)) t.chT = {};
    if (!isObj(t.draftT)) t.draftT = {};
    if (!isObj(t.paperDel)) t.paperDel = {};
    if (!isObj(t.progT)) t.progT = {};
    if (!isObj(t.rsChecksT)) t.rsChecksT = {};
    if (!isObj(t.rsDraftT)) t.rsDraftT = {};
    if (!isObj(t.rsPaperDel)) t.rsPaperDel = {};
    if (typeof t.u !== "string") t.u = "";
    return t;
  }
  function saveTs(t) { wJson(KEYS.ts, t); }

  function readLocal() {
    var ts = loadTs();
    var ab = rJson(KEYS.basics, {}), gx = rJson(KEYS.genomics, {}), rs = rJson(KEYS.research, {}), cz = rJson(KEYS.constellation, {});
    var sb = rJson(KEYS.structbio, {});
    return normState({
      v: 1, u: ts.u, portable: window.MEDKOS_SESSIONS?.portable(),
      basics: { cards: isObj(ab.cards) ? ab.cards : {}, last: sStr(ab.last), meta: isObj(ab.meta) ? ab.meta : null },
      ideas: rJson(KEYS.ideas, {}),
      ideasT: ts.ideasT,
      branches: rJson(KEYS.branches, []),
      branchAdd: ts.branchAdd,
      branchDel: ts.branchDel,
      checks: rJson(KEYS.checks, {}),
      checksT: ts.checksT,
      genomics: {
        ch: isObj(gx.ch) ? gx.ch : {}, chT: ts.chT,
        labs: isObj(gx.labs) ? gx.labs : {},
        draft: isObj(gx.draft) ? gx.draft : {}, draftT: ts.draftT,
        copied: isObj(gx.copied) ? gx.copied : {},
        meta: isObj(gx.meta) ? gx.meta : null
      },
      papers: rJson(KEYS.papers, {}),
      paperDel: ts.paperDel,
      atlas: { prog: rJson(KEYS.atlas, {}), progT: ts.progT, meta: rJson(KEYS.atlasMeta, null) },
      research: {
        checks: isObj(rs.checks) ? rs.checks : {}, checksT: ts.rsChecksT,
        draft: isObj(rs.draft) ? rs.draft : {}, draftT: ts.rsDraftT,
        papers: isObj(rs.papers) ? rs.papers : {}, paperDel: ts.rsPaperDel,
        active: sStr(rs.active),
        meta: isObj(rs.meta) ? rs.meta : null
      },
      constellation: { br: isObj(cz.br) ? cz.br : {}, brDel: isObj(cz.del) ? cz.del : {} },
      structbio: { read: isObj(sb.read) ? sb.read : {}, marks: isObj(sb.marks) ? sb.marks : {},
                   notes: isObj(sb.notes) ? sb.notes : {}, notesT: isObj(sb.notesT) ? sb.notesT : {}, last: sStr(sb.last),
                   meta: isObj(sb.meta) ? sb.meta : null }
    });
  }

  function writeLocal(st) {
    st = normState(st);
    if (window.MEDKOS_SESSIONS) MEDKOS_SESSIONS.apply(mergePortable(st.portable, MEDKOS_SESSIONS.portable()));
    var abOut = { cards: st.basics.cards };
    if (st.basics.last) abOut.last = st.basics.last;
    if (st.basics.meta) abOut.meta = st.basics.meta;
    wJson(KEYS.basics, abOut);
    wJson(KEYS.ideas, st.ideas);
    wJson(KEYS.branches, st.branches);
    wJson(KEYS.checks, st.checks);

    var gxOut = { ch: st.genomics.ch, labs: st.genomics.labs, draft: st.genomics.draft, copied: st.genomics.copied };
    if (st.genomics.meta) gxOut.meta = st.genomics.meta;
    wJson(KEYS.genomics, gxOut);
    wJson(KEYS.papers, st.papers);
    wJson(KEYS.atlas, st.atlas.prog);
    if (st.atlas.meta) wJson(KEYS.atlasMeta, st.atlas.meta);

    var rsOut = {
      checks: st.research.checks,
      draft: st.research.draft,
      papers: st.research.papers,
      active: st.research.active
    };
    if (st.research.meta) rsOut.meta = st.research.meta;
    wJson(KEYS.research, rsOut);
    if (Object.keys(st.constellation.br).length || Object.keys(st.constellation.brDel).length || rJson(KEYS.constellation, null)) {
      wJson(KEYS.constellation, { v: 1, br: st.constellation.br, del: st.constellation.brDel });
    }
    if (Object.keys(st.structbio.read).length || Object.keys(st.structbio.notes).length || Object.keys(st.structbio.marks).length || rJson(KEYS.structbio, null)) {
      var sbOut = { v: 1, read: st.structbio.read, marks: st.structbio.marks,
                    notes: st.structbio.notes, notesT: st.structbio.notesT, last: st.structbio.last };
      if (st.structbio.meta) sbOut.meta = st.structbio.meta;
      wJson(KEYS.structbio, sbOut);
    }

    wJson(KEYS.ts, {
      u: st.u,
      ideasT: st.ideasT,
      branchAdd: st.branchAdd,
      branchDel: st.branchDel,
      checksT: st.checksT,
      chT: st.genomics.chT,
      draftT: st.genomics.draftT,
      paperDel: st.paperDel,
      progT: st.atlas.progT,
      rsChecksT: st.research.checksT,
      rsDraftT: st.research.draftT,
      rsPaperDel: st.research.paperDel
    });
  }

  var NET = { url: (window.MEDKOS_API_BASE || "") + "api/ink", available: null, state: "idle", error: "", timer: null, pending: "", running: false };
  function pass() {
    if (typeof MEDKOS_SYNC === "object" && MEDKOS_SYNC.get) return MEDKOS_SYNC.get();
    try { return (localStorage.getItem("medkos_sync_key") || "").trim(); } catch (e) { return ""; }
  }
  function deviceName() { try { return localStorage.getItem("medkos_device") || "web"; } catch (e) { return "web"; } }
  function canSync() { return !!_subtle && !!pass() && NET.available !== false && location.protocol !== "file:" && navigator.onLine !== false; }
  function noServer(s) { return s === 404 || s === 405 || s === 501; }
  function getSha() { try { return localStorage.getItem(KEYS.sha) || null; } catch (e) { return null; } }
  function setSha(s) { try { if (s) localStorage.setItem(KEYS.sha, s); else localStorage.removeItem(KEYS.sha); } catch (e) {} }
  function hdrs() { var h = { "content-type": "application/json" }, k = pass(); if (k) h["x-sync-key"] = k; return h; }

  function emit(changed) {
    try { document.dispatchEvent(new CustomEvent("medkos:tracks-sync", { detail: { changed: !!changed, status: NET.state, error: NET.error } })); } catch (e) {}
  }

  function touch(domain, detail) {
    var ts = loadTs(), now = new Date().toISOString();
    ts.u = now;
    detail = detail || {};
    if (domain === "ideas") {
      if (detail.all) {
        var ideas = rJson(KEYS.ideas, {});
        Object.keys(ideas).forEach(function (k) { ts.ideasT[k] = now; });
      } else if (detail.id) { ts.ideasT[detail.id] = now; }
    } else if (domain === "branches") {
      var br = rJson(KEYS.branches, []);
      var inSet = {};
      br.forEach(function (b) { inSet[b] = 1; ts.branchAdd[b] = maxStr(ts.branchAdd[b], detail.added === b || !ts.branchAdd[b] ? now : ts.branchAdd[b]); });
      Object.keys(ts.branchAdd).forEach(function (b) { if (!inSet[b] && (!ts.branchDel[b] || ts.branchDel[b] < ts.branchAdd[b])) ts.branchDel[b] = now; });
      if (detail.removed) ts.branchDel[detail.removed] = now;
      if (detail.added) ts.branchAdd[detail.added] = now;
    } else if (domain === "checks") {
      var chk = rJson(KEYS.checks, {});
      if (detail.key) ts.checksT[detail.key] = now;
      else if (detail.prefix) {
        Object.keys(chk).concat(Object.keys(ts.checksT)).forEach(function (k) {
          if (k.indexOf(detail.prefix) === 0) ts.checksT[k] = now;
        });
      } else if (detail.clearAll) {
        Object.keys(ts.checksT).forEach(function (k) { ts.checksT[k] = now; });
      } else {
        Object.keys(chk).forEach(function (k) { ts.checksT[k] = now; });
      }
    } else if (domain === "genomics") {
      var gx = rJson(KEYS.genomics, {});
      if (detail.readId) {
        var c = ts.chT[detail.readId] || (ts.chT[detail.readId] = {});
        c.read = now;
      }
      if (detail.askId && detail.askIdx != null) {
        var c2 = ts.chT[detail.askId] || (ts.chT[detail.askId] = {});
        if (!isObj(c2.ask)) c2.ask = {};
        c2.ask[String(detail.askIdx)] = now;
      }
      if (detail.draftKey) ts.draftT[detail.draftKey] = now;
      if (detail.all) {
        Object.keys(isObj(gx.ch) ? gx.ch : {}).forEach(function (cid) {
          var ce = ts.chT[cid] || (ts.chT[cid] = {});
          ce.read = now;
          if (isObj(gx.ch[cid].ask)) {
            if (!isObj(ce.ask)) ce.ask = {};
            Object.keys(gx.ch[cid].ask).forEach(function (qi) { ce.ask[qi] = now; });
          }
        });
        Object.keys(isObj(gx.draft) ? gx.draft : {}).forEach(function (dk) { ts.draftT[dk] = now; });
      }
    } else if (domain === "papers" && detail.id) {
      if (detail.deleted) ts.paperDel[detail.id] = now;
      else if (ts.paperDel[detail.id] && ts.paperDel[detail.id] >= now) delete ts.paperDel[detail.id];
    } else if (domain === "atlas" && detail.id) {
      ts.progT[detail.id] = now;
    }
    saveTs(ts);
    scheduleSync(!!detail.lazy);
  }

  /* <sync-pace> */
  // 느린 동기화 — 퀴즈 진행 · 읽던 자리처럼 자주 바뀌고 급하지 않은 값(sessions.js put).
  // 한 번 올릴 때마다 tracks 암호문 전체가 ink-data 가지에 커밋 하나로 남는다. 문항마다 · 스크롤이 멈출 때마다
  // 2.2초 뒤에 올리면 하루에 수백 커밋이 쌓인다(2026-12-18). 그래서 느린 변경은 5분에 한 번으로 모으고,
  // 화면을 떠날 때(다른 기기로 옮길 때) 바로 올린다. 손으로 고친 것(메모 · 체크 · 구독)은 전처럼 2.2초다.
  var FAST_MS = 2200, LAZY_MS = 300000;
  function nextSyncPlan(pending, lazy) {
    // pending: 지금 잡혀 있는 예약("" | "fast" | "lazy"). 돌려주는 값: 새로 잡을 예약(null 이면 그대로 둔다).
    if (lazy) return pending ? null : { kind: "lazy", ms: LAZY_MS };   // 느린 변경은 잡힌 예약에 얹힌다 — 미루지도 당기지도 않는다
    return { kind: "fast", ms: FAST_MS };                              // 빠른 변경은 예약을 2.2초 뒤로 다시 잡는다
  }
  /* </sync-pace> */

  function scheduleSync(lazy) {
    if (!canSync()) return;
    var plan = nextSyncPlan(NET.timer ? NET.pending : "", lazy);
    if (!plan) return;
    if (NET.timer) clearTimeout(NET.timer);
    NET.pending = plan.kind;
    NET.timer = setTimeout(function () { NET.timer = null; NET.pending = ""; sync(false); }, plan.ms);
  }

  // 화면을 떠날 때 기다리던 느린 변경을 바로 올린다(끝까지 못 가도 기기에는 남아 있어 다음에 열 때 올라간다).
  function flushPending() {
    if (!NET.timer || !canSync()) return;
    clearTimeout(NET.timer);
    NET.timer = null; NET.pending = "";
    sync(false);
  }

  async function pullRemote() {
    var r = await fetch(NET.url + "?exam=meta&id=tracks-state", { headers: hdrs() });
    var ct = r.headers.get("content-type") || "";
    if (r.status === 404 && ct.indexOf("json") >= 0) { NET.available = true; return null; }
    if (noServer(r.status)) { NET.available = false; return undefined; }
    if (r.status === 401) { NET.state = "auth"; NET.error = "동기화 키 불일치"; throw new Error(NET.error); }
    if (!r.ok) throw new Error("받기 실패 " + r.status);
    NET.available = true;
    return r.json();
  }

  async function sync(force) {
    if (NET.running) return NET.state;
    if (!pass()) { NET.state = "nokey"; NET.error = ""; emit(false); return "nokey"; }
    if (location.protocol === "file:" || navigator.onLine === false) { NET.state = "offline"; NET.error = ""; emit(false); return "offline"; }
    if (NET.available === false && !force) return "local";
    if (force && NET.available === false) NET.available = null;
    if (!_subtle) { NET.state = "local"; return "local"; }

    NET.running = true;
    NET.state = "syncing";
    NET.error = "";
    emit(false);
    var changed = false;
    try {
      for (var attempt = 0; attempt < 3; attempt++) {
        var local = readLocal();
        var remote = await pullRemote();
        if (NET.available === false) { NET.state = "local"; emit(false); return "local"; }
        var rSha = remote ? remote.sha : null, rState = null;
        if (remote) {
          try { rState = await unseal(remote.env, pass()); }
          catch (e) { NET.state = "locked"; NET.error = "동기화 키가 이 기기와 다릅니다"; emit(false); return "locked"; }
        }
        var merged = rState ? mergeTracks(local, rState) : local;
        if (rState && !sameState(merged, local)) {
          writeLocal(merged);
          changed = true;
        }
        var needsPush = countItems(merged) > 0 && (!rState || !sameState(merged, rState) || !rSha);
        if (!needsPush) {
          if (rSha) setSha(rSha);
          NET.state = "ok";
          emit(changed);
          return "ok";
        }
        var latest = readLocal();
        var toSend = rState ? mergeTracks(latest, rState) : latest;
        if (!toSend.u) toSend.u = new Date().toISOString();
        var res = await fetch(NET.url, {
          method: "POST", headers: hdrs(),
          body: JSON.stringify({ exam: "meta", id: "tracks-state", sha: rSha || getSha(), env: await seal(toSend, pass()), device: deviceName() })
        });
        if (noServer(res.status)) { NET.available = false; NET.state = "local"; emit(changed); return "local"; }
        if (res.status === 409) continue;
        if (res.status === 401) { NET.state = "auth"; NET.error = "동기화 키 불일치"; emit(changed); return "auth"; }
        if (!res.ok) throw new Error("올리기 실패 " + res.status);
        var out = await res.json();
        setSha((out && out.sha) || rSha);
        if (!sameState(readLocal(), toSend)) { writeLocal(toSend); changed = true; }
        NET.state = "ok";
        emit(changed);
        return "ok";
      }
      NET.state = "error"; NET.error = "충돌 재시도 초과"; emit(changed); return "error";
    } catch (e) {
      NET.state = NET.state === "auth" ? "auth" : "error";
      NET.error = String((e && e.message) || e);
      emit(changed);
      return NET.state;
    } finally {
      NET.running = false;
    }
  }

  function statusText() {
    if (!pass()) return "🔑 동기화 키 없음 (로컬만)";
    if (NET.available === false) return "☁ 로컬 모드 (서버 없음)";
    if (NET.state === "syncing") return "☁ 동기화 중…";
    if (NET.state === "ok") return "☁ 암호화 동기화됨";
    if (NET.state === "locked" || NET.state === "auth") return "⚠ " + (NET.error || "동기화 키 확인");
    if (NET.state === "error") return "⚠ 동기화 오류";
    if (NET.state === "offline") return "☁ 오프라인 (로컬 저장)";
    return "☁ 암호화 대기 중";
  }

  if (typeof document !== "undefined" && typeof window !== "undefined") {
    window.addEventListener("online", function () { if (canSync()) sync(false); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) flushPending();
      else if (canSync()) sync(false);
    });
    window.addEventListener("pagehide", flushPending);
    setTimeout(function () { if (pass() && canSync()) sync(false); }, 120);
  }

  return {
    KEYS: KEYS,
    sync: sync,
    touch: touch,
    status: function () { return { state: NET.state, error: NET.error, text: statusText(), hasKey: !!pass() }; },
    readLocal: readLocal,
    _core: { emptyState: emptyState, normState: normState, mergeTracks: mergeTracks, sameState: sameState, seal: seal, unseal: unseal, countItems: countItems, nextSyncPlan: nextSyncPlan }
  };
})();
