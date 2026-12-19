/* structbio-3d.js — 단백질 Cα 백본 3D 뷰어 (2026-12-11 · 리본 그림 2026-12-12)

   왜 직접 그리나: 이 앱은 CDN 을 쓰지 않는다(오프라인에서도 열려야 하고, 외부 스크립트를 들이지 않는다).
   그래서 캔버스 2D 에 직접 투영해 그린다 — 라이브러리 없이, 수식은 + − × ÷ √ 와 삼각함수뿐이다.

   그리는 것
     · 리본 그림(2026-12-12): 나선은 감긴 띠, 가닥은 납작한 화살표, 고리는 가는 관. Cα 자취를 Catmull-Rom 으로 잇고
       띠의 방향은 이웃한 세 Cα 로 잡는다(<sb3d-core> 의 ribbon). 띠는 네모 조각으로 나눠 면의 기울기로 명암을 주고,
       깊이 순으로 뒤에서 앞으로 칠한다. z-버퍼가 없어 띠끼리 꿰뚫는 자리는 앞뒤가 어긋날 수 있다.
     · pLDDT 50 미만 구간은 가늘고 옅게 — 모양으로 읽지 않는 자리가 중심부를 가리지 않게. setLow(true) 로 숨길 수도 있다.
     · 색 네 가지: ① pLDDT 4단계 ② 2차 구조(나선 · 가닥 · 고리) ③ 소수성(Kyte-Doolittle [1]) ④ 부위 · 변이 핀.
     · 리간드 원자는 작은 공으로. 고른 잔기 · PAE 로 고른 두 구간은 굵게 · 핀으로.
     · 겹쳐 보기(2026-12-12): 번호가 같은 Cα 끼리 Horn 의 단위 사원수 해 [2] 로 강체 정렬한다(<sb3d-core> 의 matchResidues ·
       kabschAlign). 기준 구조는 옅은 고스트, 옮겨 온 구조는 잔기별 Cα 편차 4단계 색(< 1 · 1–2.5 · 2.5–5 · > 5 Å).
       기준 구조의 리간드는 빈 고리, 옮겨 온 구조의 리간드는 찬 공으로 그려 가른다.
   입력(화면이 주는 것) — { n, seq, ca:[[x,y,z]…], ss:"HEC…", plddt:[…]|null, res:[…], sites:[{res,aa,kind,label}], ligands:[{comp,name,atoms:[[x,y,z]…]}] }
   색은 docs/style.css 의 변수에서 읽는다(이 파일에 색 값을 적지 않는다 — test_structbio.py 가 막는다).

   순수 계산(<sb3d-core>)은 node 에서 그대로 시험한다: 투영 · 회전 · 스플라인 · 리본 기하 · 소수성 · pLDDT 구간 · 거리 · 잔기 찾기 · 강체 정렬.
   [1] Kyte J, Doolittle RF. J Mol Biol 1982. PMID 7108955
   [2] Horn BKP. Closed-form solution of absolute orientation using unit quaternions. J Opt Soc Am A 1987;4:629. doi:10.1364/JOSAA.4.000629 */
var MEDKOS_SB3D = (function () {
  "use strict";

  /* <sb3d-core> — 화면 없이 도는 순수 계산. 아래 _core 로 내보낸다. */
  // Kyte-Doolittle 소수성 지수(PMID 7108955). 양수 = 소수성, 음수 = 친수성.
  var KD = { A: 1.8, R: -4.5, N: -3.5, D: -3.5, C: 2.5, Q: -3.5, E: -3.5, G: -0.4, H: -3.2, I: 4.5,
             L: 3.8, K: -3.9, M: 1.9, F: 2.8, P: -1.6, S: -0.8, T: -0.7, W: -0.9, Y: -1.3, V: 4.2 };
  var KD_MIN = -4.5, KD_MAX = 4.5;

  function hydro(aa) { var v = KD[String(aa).toUpperCase()]; return v === undefined ? null : v; }
  function hydroNorm(aa) { var v = hydro(aa); return v === null ? null : (v - KD_MIN) / (KD_MAX - KD_MIN); }
  function hydroWindow(seq, w) {            // 창 평균 — 그래프용
    var n = seq.length, half = Math.floor((w || 9) / 2), out = [];
    for (var i = 0; i < n; i++) {
      var tot = 0, cnt = 0;
      for (var j = Math.max(0, i - half); j <= Math.min(n - 1, i + half); j++) {
        var v = hydro(seq[j]);
        if (v !== null) { tot += v; cnt++; }
      }
      out.push(cnt ? tot / cnt : 0);
    }
    return out;
  }
  function plddtBand(v) { return v == null ? -1 : v > 90 ? 0 : v > 70 ? 1 : v > 50 ? 2 : 3; }   // 0 매우 높음 … 3 매우 낮음

  function qAxis(ax, ang) {
    var l = Math.sqrt(ax[0] * ax[0] + ax[1] * ax[1] + ax[2] * ax[2]) || 1, s = Math.sin(ang / 2);
    return [ax[0] / l * s, ax[1] / l * s, ax[2] / l * s, Math.cos(ang / 2)];
  }
  function qMul(a, b) {
    return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
            a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
            a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
            a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  }
  function qNorm(q) {
    var l = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1;
    return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
  }
  function qRot(q, v) {
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
    return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
  }
  function dist(a, b) { var dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2]; return Math.sqrt(dx * dx + dy * dy + dz * dz); }

  function bbox(pts) {                       // [[x,y,z]…] → { c:중심, r:반지름 }
    if (!pts.length) return { c: [0, 0, 0], r: 1 };
    var lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    pts.forEach(function (p) { for (var k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k]; } });
    var c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r = 0;
    pts.forEach(function (p) { var d = dist(p, c); if (d > r) r = d; });
    return { c: c, r: r || 1 };
  }

  function project(p, cam, w, h) {            // 원근 투영. 카메라 뒤면 null
    var v = qRot(cam.q, [p[0] - cam.c[0], p[1] - cam.c[1], p[2] - cam.c[2]]);
    var d = v[2] + cam.dist;
    if (d <= 1) return null;
    var s = cam.f * cam.zoom / d;
    return { x: w / 2 + v[0] * s + cam.pan[0], y: h / 2 - v[1] * s + cam.pan[1], s: s, d: d };
  }

  // Catmull-Rom — 네 점을 지나는 부드러운 곡선의 한 점(t ∈ [0,1], p1 → p2 구간)
  function spline(p0, p1, p2, p3, t) {
    var t2 = t * t, t3 = t2 * t, out = [];
    for (var k = 0; k < 3; k++) {
      out.push(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
                      (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
    }
    return out;
  }
  function smoothPath(ca, per) {              // Cα 자취 → 잔기마다 per 토막. [{p, i, f}] (i = 앞 잔기 번호, f = 그 사이 비율)
    var n = ca.length, k = Math.max(1, per || 4), out = [];
    if (!n) return out;
    if (n === 1) return [{ p: ca[0], i: 0, f: 0 }];
    // 사슬이 끊긴 자리(Cα 간격이 멀면)에서는 잇지 않는다 — 번호가 빠진 구간을 억지로 꿰지 않게
    for (var i = 0; i < n - 1; i++) {
      var p0 = ca[Math.max(0, i - 1)], p1 = ca[i], p2 = ca[i + 1], p3 = ca[Math.min(n - 1, i + 2)];
      var steps = dist(p1, p2) > 6 ? 1 : k;   // 보통 이웃 Cα 는 3.8 Å
      for (var j = 0; j < steps; j++) out.push({ p: spline(p0, p1, p2, p3, j / steps), i: i, f: j / steps });
    }
    out.push({ p: ca[n - 1], i: n - 1, f: 0 });
    return out;
  }

  function nearest(items, x, y, slack) {      // 화면 좌표에 가장 가까운 것(앞의 것 우선). 없으면 -1
    var best = -1, bd = Infinity;
    for (var k = 0; k < items.length; k++) {
      var it = items[k];
      if (!it) continue;
      var dx = it.x - x, dy = it.y - y, d = Math.sqrt(dx * dx + dy * dy);
      if (d > (it.r || 3) + (slack || 0)) continue;
      var score = d + it.d * 0.004;           // 겹치면 앞의 것
      if (score < bd) { bd = score; best = k; }
    }
    return best;
  }
  function idxOfRes(res, num) { var k = res.indexOf(num); return k; }
  function minDistTo(ca, idx, atoms) {        // 잔기 하나의 Cα 와 원자 묶음 사이 최소 거리(Å)
    if (idx < 0 || idx >= ca.length || !atoms || !atoms.length) return null;
    var m = Infinity;
    for (var k = 0; k < atoms.length; k++) { var d = dist(ca[idx], atoms[k]); if (d < m) m = d; }
    return Math.round(m * 10) / 10;
  }

  function qMat(q) {                          // 사원수 → 3×3 회전 행렬(행 우선 9칸). qRot 과 같은 회전 — 점이 많을 때 쓴다
    var x = q[0], y = q[1], z = q[2], w = q[3];
    return [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
            2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
            2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
  }

  /* ── 리본 기하 ──
     Cα 만으로 띠가 누울 방향을 잡는다. 이웃한 세 Cα 가 만드는 평면의 법선(앞 토막 × 뒤 토막)이 그 방향이다.
       · 나선 — 이 법선은 원통 표면에 붙고 사슬 방향에 수직이다 → 띠가 원통에 감긴 테이프가 되고, 띠의 면은 바깥을 본다.
       · 가닥 — Cα 가 지그재그라 법선이 잔기마다 뒤집힌다 → 앞 잔기와 같은 쪽으로 맞춘다. 맞춘 법선은 병풍 면 안에 눕는다.
     카보닐 산소 · 측쇄가 캐시에 없으므로 진짜 펩타이드 평면이 아니라 어림이다. 길이는 Å. */
  var RB = { helix: 1.5, sheet: 1.35, head: 2.3, headLen: 1.2, tube: 0.34, gap: 4.6 };   // 띠 반폭 · 화살촉 · 고리 관 반지름 · 끊김 기준

  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function vdot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function vcross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function vunit(a) { var l = Math.sqrt(vdot(a, a)); return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : null; }
  function vperp(t) { return vunit(vcross(t, Math.abs(t[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])) || [0, 0, 1]; }
  function fillGaps(arr) {                    // 빈 칸을 가까운 값으로(앞 → 뒤, 뒤 → 앞). 하나도 없으면 false
    var j, last = null;
    for (j = 0; j < arr.length; j++) { if (arr[j]) last = arr[j]; else if (last) arr[j] = last; }
    for (j = arr.length - 1, last = null; j >= 0; j--) { if (arr[j]) last = arr[j]; else if (last) arr[j] = last; }
    return !!last;
  }

  // 이어 그릴 토막 [[처음, 끝]…] — 이웃 Cα 가 gap 보다 멀거나(빠진 잔기) hide[i] 가 참이면 거기서 끊는다
  function chainPieces(ca, hide) {
    var out = [], s = -1, n = ca.length;
    for (var i = 0; i < n; i++) {
      if (hide && hide[i]) { if (s >= 0) { out.push([s, i - 1]); s = -1; } continue; }
      if (s < 0) { s = i; continue; }
      if (dist(ca[i - 1], ca[i]) > RB.gap) { out.push([s, i - 1]); s = i; }
    }
    if (s >= 0) out.push([s, n - 1]);
    return out;
  }

  /* Cα + 2차 구조 → 단면의 줄 [{ p, sd, n, hw, i, o, cut }]
       p 중심 · sd 띠 방향(단위) · n 띠 면의 법선(단위) · hw 반폭(0 이면 가는 관) · i 잔기 번호(색 · 고르기)
       o 나선에서 n 이 바깥을 보면 +1, 안이면 −1(나선이 아니면 0) · cut 이 단면 뒤로는 잇지 않는다
     가닥의 끝은 화살촉이다: 밑변 자리에 같은 중심의 단면을 둘(몸통 너비 · 촉 너비) 놓아 턱을 만든다. */
  function ribbon(ca, ss, per, hide) {
    var out = [], K = Math.max(1, per || 4);
    ss = ss || "";
    chainPieces(ca, hide).forEach(function (pc) {
      var s = pc[0], m = pc[1] - pc[0] + 1, j;
      if (m < 2) return;
      function kind(k) { var c = ss[s + k]; return c === "H" || c === "E" ? c : "C"; }
      var P = [], B = [], C = [];             // 조절점 · 띠 방향 · 굽은 쪽(나선에서는 축을 향한다)
      for (j = 0; j < m; j++) {
        var a = ca[s + j], inner = j > 0 && j < m - 1, pv = inner ? ca[s + j - 1] : null, nx = inner ? ca[s + j + 1] : null;
        // 가닥은 지그재그를 편다 — 그대로 꿰면 화살표가 물결친다
        P.push(inner && kind(j) === "E" ? [(pv[0] + 2 * a[0] + nx[0]) / 4, (pv[1] + 2 * a[1] + nx[1]) / 4, (pv[2] + 2 * a[2] + nx[2]) / 4] : a);
        B.push(inner ? vunit(vcross(vsub(a, pv), vsub(nx, a))) : null);
        C.push(inner ? [pv[0] + nx[0] - 2 * a[0], pv[1] + nx[1] - 2 * a[1], pv[2] + nx[2] - 2 * a[2]] : null);
      }
      if (!fillGaps(B)) { var any = vperp(vunit(vsub(P[m - 1], P[0])) || [1, 0, 0]); B = B.map(function () { return any; }); }
      if (!fillGaps(C)) C = C.map(function () { return [0, 0, 0]; });
      for (j = 1; j < m; j++) if (vdot(B[j], B[j - 1]) < 0) B[j] = vmul(B[j], -1);      // 뒤집힘 바로잡기
      var S = B.map(function (b, k) {         // 이웃과 고르게(1 · 2 · 1)
        var p = B[Math.max(0, k - 1)], n = B[Math.min(m - 1, k + 1)];
        return vunit([p[0] + 2 * b[0] + n[0], p[1] + 2 * b[1] + n[1], p[2] + 2 * b[2] + n[2]]) || b;
      });

      // 너비 — 잔기 사이는 부드럽게 잇는다. wR = 그 잔기에서 뒤로 나가는 값, wL = 앞에서 들어오는 값(화살촉 끝에서만 다르다)
      var wR = [], wL = [], zones = [];
      for (j = 0; j < m; j++) { var w0 = kind(j) === "H" ? RB.helix : kind(j) === "E" ? RB.sheet : 0; wR.push(w0); wL.push(w0); }
      for (j = 0; j < m; j++) {
        if (kind(j) !== "E") continue;
        var a0 = j;
        while (j + 1 < m && kind(j + 1) === "E") j++;
        if (j > a0) { zones.push({ u0: Math.max(a0 + 0.25 * (j - a0), j - RB.headLen), b: j }); wR[j] = 0; }
      }
      function seg(u) { return Math.min(m - 2, Math.max(0, Math.floor(u))); }
      function posAt(u) { var k = seg(u); return spline(P[Math.max(0, k - 1)], P[k], P[k + 1], P[Math.min(m - 1, k + 2)], u - k); }
      function shaft(u) { var k = seg(u), f = u - k, g = f * f * (3 - 2 * f); return wR[k] + (wL[k + 1] - wR[k]) * g; }
      function zoneOf(u) { for (var z = 0; z < zones.length; z++) if (u >= zones[z].u0 - 1e-9 && u <= zones[z].b + 1e-9) return zones[z]; return null; }

      var us = [];                            // [자리, 표시] — 표시 1 = 화살촉 직전(몸통 너비), 2 = 화살촉 밑변
      for (j = 0; j < m - 1; j++) {
        for (var q = 0; q < K; q++) {
          var u1 = j + q / K;
          if (!zones.some(function (z) { return Math.abs(z.u0 - u1) < 1e-6; })) us.push([u1, 0]);
        }
      }
      us.push([m - 1, 0]);
      zones.forEach(function (z) { us.push([z.u0, 1], [z.u0, 2]); });
      us.sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; });

      us.forEach(function (it, idx) {
        var u = it[0], k = seg(u), f = u - k, p = posAt(u);
        var T = vunit(vsub(posAt(Math.min(m - 1, u + 0.04)), posAt(Math.max(0, u - 0.04)))) || [1, 0, 0];
        var b = [S[k][0] + (S[k + 1][0] - S[k][0]) * f, S[k][1] + (S[k + 1][1] - S[k][1]) * f, S[k][2] + (S[k + 1][2] - S[k][2]) * f];
        var d = vdot(b, T), sd = vunit([b[0] - T[0] * d, b[1] - T[1] * d, b[2] - T[2] * d]) || vperp(T);
        var nrm = vcross(T, sd), r = Math.min(m - 1, Math.round(u)), z = zoneOf(u);
        var hw = it[1] === 1 ? shaft(u) : it[1] === 2 ? RB.head : z ? RB.head * (z.b - u) / (z.b - z.u0) : shaft(u);
        out.push({ p: p, sd: sd, n: nrm, hw: hw, i: s + r, o: kind(r) === "H" ? (vdot(nrm, C[r]) < 0 ? 1 : -1) : 0,
                   cut: idx === us.length - 1 });
      });
    });
    return out;
  }

  /* ── 두 구조 겹치기 ──
     Σ|R·m + t − r|² 를 가장 작게 하는 회전 R · 이동 t 를 닫힌 꼴로 구한다(Horn 1987).
       ① 두 점 묶음의 무게중심을 뺀다  ② 교차 공분산 S(3×3) 로 대칭 행렬 N(4×4) 을 짠다
       ③ N 의 가장 큰 고윳값의 고유벡터가 곧 회전의 단위 사원수다 — 단위 사원수는 언제나 순수 회전(det = +1)이라
          거울상으로 뒤집어 맞추는 일이 없다(SVD 로 풀면 det 부호를 따로 고쳐야 한다).
     고유벡터는 Jacobi 회전으로 구한다(대칭 행렬이라 늘 수렴한다 · 라이브러리 없이 + − × ÷ √ 만). */
  function resNums(a) {
    var ca = a.ca || [];
    return a.res && a.res.length === ca.length ? a.res : ca.map(function (_, i) { return i + 1; });
  }
  // 번호가 같은 잔기끼리만 짝짓는다 — 한쪽에 빠진 잔기(풀린 고리)가 있어도 밀리지 않는다. { res, ia, ib }
  function matchResidues(A, B) {
    var ra = resNums(A), rb = resNums(B), at = {}, seen = {}, out = { res: [], ia: [], ib: [] }, i;
    for (i = 0; i < rb.length; i++) if (at[rb[i]] === undefined) at[rb[i]] = i;
    for (i = 0; i < ra.length; i++) {
      var j = at[ra[i]];
      if (j === undefined || seen[ra[i]]) continue;
      seen[ra[i]] = 1;
      out.res.push(ra[i]); out.ia.push(i); out.ib.push(j);
    }
    return out;
  }
  function jacobiEig(A) {                     // 대칭 행렬 → { val, vec } (vec 의 열이 고유벡터)
    var n = A.length, a = A.map(function (r) { return r.slice(); }), V = [], p, q, k;
    for (p = 0; p < n; p++) { V.push([]); for (q = 0; q < n; q++) V[p].push(p === q ? 1 : 0); }
    for (var sweep = 0; sweep < 60; sweep++) {
      var off = 0, tot = 0;
      for (p = 0; p < n; p++) for (q = 0; q < n; q++) { tot += a[p][q] * a[p][q]; if (p !== q) off += a[p][q] * a[p][q]; }
      if (off <= 1e-28 * tot || tot === 0) break;
      for (p = 0; p < n - 1; p++) {
        for (q = p + 1; q < n; q++) {
          if (a[p][q] === 0) continue;
          var th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
          var t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1));
          var c = 1 / Math.sqrt(t * t + 1), sn = t * c, x, y;
          for (k = 0; k < n; k++) { x = a[k][p]; y = a[k][q]; a[k][p] = c * x - sn * y; a[k][q] = sn * x + c * y; }
          for (k = 0; k < n; k++) { x = a[p][k]; y = a[q][k]; a[p][k] = c * x - sn * y; a[q][k] = sn * x + c * y; }
          for (k = 0; k < n; k++) { x = V[k][p]; y = V[k][q]; V[k][p] = c * x - sn * y; V[k][q] = sn * x + c * y; }
        }
      }
    }
    return { val: a.map(function (r, i) { return r[i]; }), vec: V };
  }
  // mov 를 ref 에 겹친다(같은 차례의 점끼리 짝). { q, t, rmsd, aligned, perRes, n } — 옮긴 점 = qRot(q, m) + t
  function kabschAlign(ref, mov) {
    var n = Math.min(ref.length, mov.length), i, k;
    if (!n) return { q: [0, 0, 0, 1], t: [0, 0, 0], rmsd: null, aligned: [], perRes: [], n: 0 };
    var cr = [0, 0, 0], cm = [0, 0, 0];
    for (i = 0; i < n; i++) for (k = 0; k < 3; k++) { cr[k] += ref[i][k] / n; cm[k] += mov[i][k] / n; }
    var S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (i = 0; i < n; i++) {
      for (k = 0; k < 3; k++) {
        var mk = mov[i][k] - cm[k];
        S[k][0] += mk * (ref[i][0] - cr[0]); S[k][1] += mk * (ref[i][1] - cr[1]); S[k][2] += mk * (ref[i][2] - cr[2]);
      }
    }
    var N = [[S[0][0] + S[1][1] + S[2][2], S[1][2] - S[2][1], S[2][0] - S[0][2], S[0][1] - S[1][0]],
             [S[1][2] - S[2][1], S[0][0] - S[1][1] - S[2][2], S[0][1] + S[1][0], S[2][0] + S[0][2]],
             [S[2][0] - S[0][2], S[0][1] + S[1][0], -S[0][0] + S[1][1] - S[2][2], S[1][2] + S[2][1]],
             [S[0][1] - S[1][0], S[2][0] + S[0][2], S[1][2] + S[2][1], -S[0][0] - S[1][1] + S[2][2]]];
    var e = jacobiEig(N), best = 0;
    for (k = 1; k < 4; k++) if (e.val[k] > e.val[best]) best = k;
    var q = qNorm([e.vec[1][best], e.vec[2][best], e.vec[3][best], e.vec[0][best]]);    // Horn 은 (w, x, y, z), 여기는 [x, y, z, w]
    if (q[3] < 0) q = [-q[0], -q[1], -q[2], -q[3]];                                     // 같은 회전의 두 부호 중 하나로 고정
    var rc = qRot(q, cm), t = [cr[0] - rc[0], cr[1] - rc[1], cr[2] - rc[2]];
    var aligned = [], perRes = [], sum = 0;
    for (i = 0; i < n; i++) {
      var v = qRot(q, mov[i]), a = [v[0] + t[0], v[1] + t[1], v[2] + t[2]], d = dist(a, ref[i]);
      aligned.push(a); perRes.push(d); sum += d * d;
    }
    return { q: q, t: t, rmsd: Math.sqrt(sum / n), aligned: aligned, perRes: perRes, n: n };
  }
  function applyFit(fit, p) { var v = qRot(fit.q, p); return [v[0] + fit.t[0], v[1] + fit.t[1], v[2] + fit.t[2]]; }
  var DIFF_CUTS = [1.0, 2.5, 5.0];             // 편차 구간(Å) — 0: < 1 · 1: 1–2.5 · 2: 2.5–5 · 3: > 5(딱 5.0 은 2)
  function diffBand(d) { return d == null ? -1 : d < DIFF_CUTS[0] ? 0 : d < DIFF_CUTS[1] ? 1 : d <= DIFF_CUTS[2] ? 2 : 3; }
  function diffStats(perRes, top) {            // { n, median, max, top: [큰 순서의 자리 번호…] }
    var n = perRes.length, idx = perRes.map(function (_, i) { return i; });
    if (!n) return { n: 0, median: null, max: null, top: [] };
    idx.sort(function (x, y) { return perRes[y] - perRes[x] || x - y; });
    var asc = perRes.slice().sort(function (x, y) { return x - y; });
    return { n: n, median: n % 2 ? asc[(n - 1) / 2] : (asc[n / 2 - 1] + asc[n / 2]) / 2, max: perRes[idx[0]], top: idx.slice(0, top || 5) };
  }
  // 좌표와 같은 순서의 인덱스로 셈한다. 경계는 반올림하기 전에 판정한다.
  function nearestLigand(point, ligands) {
    var best = null;
    (ligands || []).forEach(function (l) {
      l.atoms.forEach(function (p) {
        var d = dist(point, p);
        if (!best || d < best.distance) best = { atom: p, comp: l.comp, distance: d };
      });
    });
    return best;
  }
  function pocketIndices(ca, ligands, radius) {
    var out = [];
    ca.forEach(function (p, i) {
      var hit = nearestLigand(p, ligands);
      if (hit && hit.distance <= (radius == null ? 6.5 : radius)) out.push(i);
    });
    return out;
  }
  function measurePair(ca, a, b, ligands) {
    if (!ca[a]) return null;
    var hit = b === "ligand" ? nearestLigand(ca[a], ligands) : null;
    var end = hit ? hit.atom : ca[b];
    if (!end) return null;
    return { start: ca[a], end: end, distance: dist(ca[a], end), comp: hit && hit.comp };
  }

  // 상삼각의 서로 다른 쌍만 한 번씩 센다. 전체 n² 배열 대신 칸마다 실제 대표 쌍 하나를 보관한다.
  // i,j는 항상 화면에 그린 구조(겹칠 때 Mov)의 인덱스다. 행과 열을 바꾸면 i와 j도 바뀐다.
  function pairGrid(ca, indices, gridSize, cutoff, refCa, refIndices) {
    var n = indices.length, size = Math.min(n, Math.max(1, Math.floor(gridSize || 40)));
    var cells = new Array(size * size).fill(null), bins = [], count = 0;
    var binOf = ca.map(function () { return -1; });
    indices.forEach(function (i, k) {
      var bin = Math.floor(k * size / n);
      binOf[i] = bin;
      if (!bins[bin]) bins[bin] = [];
      bins[bin].push(i);
    });
    for (var u = 0; u < n; u++) {
      var i = indices[u];
      for (var v = u + 1; v < n; v++) {
        var j = indices[v], at = binOf[i] * size + binOf[j], d = dist(ca[i], ca[j]);
        var ref = refCa ? dist(refCa[refIndices[u]], refCa[refIndices[v]]) : null;
        var delta = refCa ? d - ref : null;
        var cell = cells[at];
        if (!cell) cell = cells[at] = { pairs:0, contacts:0 };
        cell.pairs++;
        if (d <= cutoff) { cell.contacts++; count++; }
        // 접촉 지도는 최단 거리 쌍, 차이 지도는 절대 변화가 가장 큰 쌍(부호 유지).
        if (cell.pairs === 1 || (refCa ? Math.abs(delta) > Math.abs(cell.delta) : d < cell.distance)) {
          cell.i = i; cell.j = j; cell.distance = d; cell.reference = ref; cell.delta = delta;
        }
      }
    }
    cells.forEach(function (cell, k) {
      if (!cell) return;
      var row = Math.floor(k / size), col = k % size;
      if (row > col) return;
      cell.value = refCa ? cell.delta : cell.contacts / cell.pairs;
      if (row < col) cells[col * size + row] = Object.assign({}, cell, { i:cell.j, j:cell.i });
    });
    return { size:size, bins:bins, binOf:binOf, cells:cells, contactCount:count, cutoff:cutoff, diff:!!refCa };
  }
  function contactMatrix(ca, cutoff, gridSize) {
    return pairGrid(ca, ca.map(function (_, i) { return i; }), gridSize, cutoff == null ? 8 : cutoff);
  }
  function diffContactMatrix(refCa, movCa, matchedPairs, gridSize) {
    return pairGrid(movCa, matchedPairs.ib, gridSize, 8, refCa, matchedPairs.ia);
  }
  function neighbors8A(ca, res, idx, cutoff) {
    if (!ca[idx]) return [];
    var nums = resNums({ ca:ca, res:res }), list = [];
    ca.forEach(function (point, j) {
      if (j === idx) return;
      var d = dist(ca[idx], point), gap = Math.abs(nums[j] - nums[idx]);
      if (d <= (cutoff == null ? 8 : cutoff)) list.push({ i:j, res:nums[j], distance:d, gap:gap, longRange:gap >= 4 });
    });
    return list.sort(function (a,b) { return a.distance - b.distance || a.i - b.i; });
  }

  // Zamyatnin 아미노산 부피(Å³). 같은 주사슬 항은 차에서 상쇄된다.
  var VOLUME = { A:88.6, R:173.4, N:114.1, D:111.1, C:108.5, Q:143.8, E:138.4, G:60.1, H:153.2, I:166.7,
                 L:166.7, K:168.6, M:162.9, F:189.9, P:112.7, S:89.0, T:116.1, W:227.8, Y:193.6, V:140.0 };
  // pH 7.4의 대표 이온화 상태(히스티딘 중성). 측쇄 N/O의 공여·수용 능력과 약한 티올 공여만 분류.
  function sideChain(aa) {
    return { charge:"KR".includes(aa) ? 1 : "DE".includes(aa) ? -1 : 0,
             donor:"RKNQHSTYWC".includes(aa), acceptor:"DENQHSTY".includes(aa), aromatic:"FWHY".includes(aa) };
  }
  function mutationProfile(wtAa, mutAa, neighborCount, ligandDist) {
    var wt = String(wtAa).toUpperCase(), mut = String(mutAa).toUpperCase();
    if (VOLUME[wt] == null || VOLUME[mut] == null) return null;
    var a = sideChain(wt), b = sideChain(mut), notes = [], bonds = [];
    var volume = Math.round((VOLUME[mut] - VOLUME[wt]) * 10) / 10;
    var hydroDelta = Math.round((KD[mut] - KD[wt]) * 10) / 10;
    if (a.donor !== b.donor) bonds.push("공여 " + (b.donor ? "추가" : "소실"));
    if (a.acceptor !== b.acceptor) bonds.push("수용 " + (b.acceptor ? "추가" : "소실"));
    if (Math.abs(volume) >= 40) notes.push("측쇄 부피 크게 " + (volume > 0 ? "증가" : "감소") + " (40 Å³ 이상)");
    if (a.aromatic !== b.aromatic) notes.push("방향족 고리 " + (b.aromatic ? "추가" : "소실"));
    if (wt !== mut) {
      if (wt === "C" || mut === "C") notes.push("공유결합 가능 시스테인 " + (mut === "C" ? "추가" : "소실"));
      if (wt === "P" || mut === "P") notes.push("프롤린 고리의 주사슬 회전 제약 " + (mut === "P" ? "추가" : "소실"));
      if (wt === "G" || mut === "G") notes.push("글리신의 작은 측쇄와 유연성 " + (mut === "G" ? "추가" : "소실"));
      if (wt === "H" || mut === "H") notes.push("히스티딘 전하는 주변 환경에 따라 다름");
    }
    return { deltaVolume:volume, deltaHydro:hydroDelta, deltaCharge:b.charge - a.charge,
             hbondChange:bonds.join(" · ") || "변화 없음", structuralNotes:notes,
             neighborCount:Number.isInteger(neighborCount) ? neighborCount : null,
             ligandDist:Number.isFinite(ligandDist) ? ligandDist : null };
  }

  // 평균 결합 길이(Å)와 각도(°)를 고정한 교육용 모형. 실제 구조의 좌표와 섞지 않는다.
  function dipeptide(phi, psi) {
    var rad = Math.PI / 180;
    function next(a, b, c, len, angle, torsion) {
      var u = vunit(vsub(c, b)), z = vunit(vcross(vsub(b, a), u)), y = vcross(z, u);
      var lateral = qRot(qAxis(u, torsion * rad), y);
      return c.map(function (v, i) {
        return v + len * (-Math.cos(angle * rad) * u[i] + Math.sin(angle * rad) * lateral[i]);
      });
    }
    var prev = [1.33 * Math.cos(121.7 * rad), 1.33 * Math.sin(121.7 * rad), 0];
    var n = [0, 0, 0], ca = [1.46, 0, 0];
    var carbon = next(prev, n, ca, 1.525, 111.2, phi);
    var pts = [prev, n, ca, carbon, next(n, ca, carbon, 1.33, 116.2, psi)];
    var closest = null;
    for (var i = 0; i < 2; i++) for (var j = i + 3; j < 5; j++) {
      var d = dist(pts[i], pts[j]);
      if (!closest || d < closest.distance) closest = { a: i, b: j, distance: d };
    }
    return { points: pts, closest: closest };
  }
  // 첫 모형 · 한 사슬. 예측이라는 출처를 확인하기 전에는 B 값을 pLDDT로 해석하지 않는다.
  var amino = { ALA:"A", ARG:"R", ASN:"N", ASP:"D", CYS:"C", GLN:"Q", GLU:"E", GLY:"G", HIS:"H", ILE:"I",
                LEU:"L", LYS:"K", MET:"M", PHE:"F", PRO:"P", SER:"S", THR:"T", TRP:"W", TYR:"Y", VAL:"V",
                MSE:"M", SEC:"U", PYL:"O" };

  function ssFromCa(ca) {
    var mark = ca.map(function () { return "C"; });
    for (var i = 0; i + 4 < ca.length; i++) {
      var d2 = dist(ca[i], ca[i+2]), d3 = dist(ca[i], ca[i+3]), d4 = dist(ca[i], ca[i+4]);
      if (d2 >= 4.9 && d2 <= 6.1 && d3 >= 4.3 && d3 <= 6 && d4 >= 5.4 && d4 <= 7) mark.fill("H", i, i+5);
      else if (d2 >= 6 && d2 <= 7.4 && d3 >= 8.8 && d3 <= 11 && d4 >= 11 && d4 <= 14) {
        for (var k = i; k <= i+4; k++) if (mark[k] !== "H") mark[k] = "E";
      }
    }
    return mark.join("").replace(/H+|E+/g, function (s) {
      return s.length >= (s[0] === "H" ? 4 : 3) ? s : "C".repeat(s.length);
    });
  }
  function numberOrNull(s) {
    return s != null && String(s).trim() && Number.isFinite(Number(s)) ? Number(s) : null;
  }
  function traceBuilder(chain) {
    var ca = [], res = [], insertions = [], b = [], seq = [], seen = new Set(), ranges = [], hetero = new Map();
    function atom(group, ch, alt, comp, name, num, ins, x, y, z, value, element) {
      if (alt && ![".", "?", "A", "1"].includes(alt)) return;
      var ligand = group === "HETATM" && !amino[comp];
      if (ligand) {
        if (!comp || /^(HOH|DOD|WAT)$/.test(comp) || element === "H" || element === "D") return;
      } else if (name !== "CA" || !amino[comp] || !/^-?\d+$/.test(num)) return;
      var p = [x,y,z].map(numberOrNull);
      if (p.includes(null)) return;
      if (!ligand && !chain) chain = ch;
      if (ch !== chain) return;
      if (ligand) {
        if (!hetero.has(comp)) hetero.set(comp, { comp: comp, name: comp, atoms: [] });
        hetero.get(comp).atoms.push(p);
        return;
      }
      var key = num + ":" + (ins || "");
      if (seen.has(key)) return;
      seen.add(key);
      ca.push(p); res.push(Number(num)); insertions.push(ins || ""); seq.push(amino[comp]); b.push(numberOrNull(value));
    }
    function range(ch, start, end, kind) {
      if (kind && /^-?\d+$/.test(start) && /^-?\d+$/.test(end)) ranges.push({ ch:ch, start:+start, end:+end, kind:kind });
    }
    function finish() {
      if (!ca.length) throw new Error("선택한 사슬에 읽을 수 있는 단백질 Cα가 없습니다.");
      var spans = ranges.filter(function (s) { return s.ch === chain; });
      var ss = spans.length ? res.map(function (n) {
        var span = spans.find(function (s) { return n >= s.start && n <= s.end; });
        return span ? span.kind : "C";
      }).join("") : ssFromCa(ca);
      return { n:ca.length, chain:chain, ca:ca, res:res, insertions:insertions, seq:seq.join(""), b:b, ss:ss,
               ssSource:spans.length ? "file" : "ca-geometry", ligands:Array.from(hetero.values()), sites:[] };
    }
    return { atom:atom, range:range, finish:finish };
  }
  function parsePdbLite(text, chain) {
    var trace = traceBuilder(chain);
    for (var line of text.split(/\r?\n/)) {
      var rec = line.slice(0, 6).trim();
      if (rec === "ENDMDL") break;
      if (rec === "HELIX" || rec === "SHEET") {
        var h = rec === "HELIX";
        trace.range(line[h ? 19 : 21], line.slice(h ? 21 : 22, h ? 25 : 26).trim(), line.slice(33,37).trim(), h ? "H" : "E");
      } else if ((rec === "ATOM" || rec === "HETATM") && line.length >= 54) {
        trace.atom(rec, line[21], line[16].trim(), line.slice(17,20).trim(), line.slice(12,16).trim(),
          line.slice(22,26).trim(), line[26].trim(), line.slice(30,38), line.slice(38,46), line.slice(46,54),
          line.slice(60,66), line.slice(76,78).trim());
      }
    }
    return trace.finish();
  }

  // 열 순서 · 줄 경계와 무관하게 한 행씩 읽는다. 주석과 여러 줄 텍스트는 좌표로 읽지 않는다.
  function* cifTokens(text) {
    var multiline = false;
    for (var line of text.split(/\r?\n/)) {
      if (line[0] === ";") { multiline = !multiline; if (!multiline) yield "?"; continue; }
      if (multiline) continue;
      var pattern = /'(.*?)'(?=\s|$)|"(.*?)"(?=\s|$)|\S+/g, m;
      while ((m = pattern.exec(line))) {
        if (m[0][0] === "#") break;
        yield m[0];
      }
    }
  }
  function cifValue(token) {
    if (!token || token === "." || token === "?") return "";
    return /^['"]/.test(token) ? token.slice(1, -1) : token;
  }
  function parseCifLite(text, chain) {
    var trace = traceBuilder(chain), model, refs = new Map(), alignments = [];
    function row(table, v) {
      if (table === "_atom_site") {
        if (model == null) model = v.pdbx_PDB_model_num || "1";
        if ((v.pdbx_PDB_model_num || "1") !== model) return;
        trace.atom(v.group_PDB, v.auth_asym_id || v.label_asym_id, v.label_alt_id, v.auth_comp_id || v.label_comp_id,
          v.label_atom_id || v.auth_atom_id, v.auth_seq_id || v.label_seq_id, v.pdbx_PDB_ins_code,
          v.Cartn_x, v.Cartn_y, v.Cartn_z, v.B_iso_or_equiv, v.type_symbol);
      } else if (table === "_struct_conf" || table === "_struct_sheet_range") {
        var kind = table === "_struct_sheet_range" || /^STRN/.test(v.conf_type_id) ? "E" : /^HELX/.test(v.conf_type_id) ? "H" : "";
        trace.range(v.beg_auth_asym_id || v.beg_label_asym_id, v.beg_auth_seq_id || v.beg_label_seq_id,
                    v.end_auth_seq_id || v.end_label_seq_id, kind);
      } else if (table === "_struct_ref" && v.db_name === "UNP") {
        refs.set(v.id, v.pdbx_db_accession);
      } else if (table === "_struct_ref_seq") alignments.push(v);
    }
    var iter = cifTokens(text), token = iter.next().value;
    var singles = new Map();
    while (token != null) {
      var loop = token === "loop_";
      if (loop) token = iter.next().value;
      if (!token || !token.startsWith("_")) { token = iter.next().value; continue; }
      var table = token.split(".")[0], columns = [];
      var keep = /^_(atom_site|struct_conf|struct_sheet_range|struct_ref|struct_ref_seq)$/.test(table);
      do {
        columns.push(token.split(".")[1]);
        token = iter.next().value;
      } while (loop && token && token.startsWith("_"));
      if (!loop) {
        if (!singles.has(table)) singles.set(table, Object.create(null));
        if (keep) singles.get(table)[columns[0]] = cifValue(token);
        token = iter.next().value;
        continue;
      }
      while (token != null && !/^(?:_|loop_$|stop_$|data_)/.test(token)) {
        var values = keep && Object.create(null);
        for (var col = 0; col < columns.length; col++) {
          if (token == null || token === "loop_") throw new Error("mmCIF 행이 도중에 끊겼습니다.");
          if (keep) values[columns[col]] = cifValue(token);
          token = iter.next().value;
        }
        if (keep) row(table, values);
      }
    }
    singles.forEach(function (v, table) { row(table, v); });
    var data = trace.finish(), ids = new Set();
    alignments.forEach(function (v) {
      var id = refs.get(v.ref_id);
      if (id && (v.pdbx_strand_id || "").split(/\s*,\s*/).includes(data.chain)) ids.add(id);
    });
    if (ids.size === 1) data.uniprot = Array.from(ids)[0];
    return data;
  }
  function paeGrid(obj, n) {
    if (Array.isArray(obj) && !Array.isArray(obj[0])) obj = obj[0];
    var mat = obj && (obj.predicted_aligned_error || obj.pae || obj);
    if (!Array.isArray(mat) || mat.length !== n || mat.some(function (r) { return !Array.isArray(r) || r.length !== n; }))
      throw new Error("PAE 행렬과 구조의 길이가 다릅니다.");
    var size = Math.min(32, n), values = [], max = 0, sum = 0;
    function cut(i) { return Math.floor(i * n / size); }
    for (var a = 0; a < size; a++) for (var b = 0; b < size; b++) {
      var count = 0, total = 0;
      for (var i = cut(a); i < cut(a+1); i++) for (var j = cut(b); j < cut(b+1); j++) {
        var val = mat[i][j];
        if (!Number.isFinite(val) || val < 0) throw new Error("PAE 값 오류");
        total += val; max = Math.max(max, val); count++;
      }
      values.push(total/count); sum += total;
    }
    return { n:n, size:size, max:max, mean:sum/(n*n), values:values };
  }
  // Only canonical, sequence-matched substitutions can be pinned. Scores never supply coordinates.
  function variantPins(data, gene, variants) {
    if (data.source !== "afdb" || !data.seq || !data.plddt) return [];
    return variants.flatMap(function (v) {
      var m = /^p\.([A-Z](?:[a-z]{2})?)([1-9]\d*)([A-Z](?:[a-z]{2})?)$/.exec(v.hgvs_p);
      if (!m || v.gene !== gene) return [];
      var s = v.l1_scores, aa = m[1].length === 1 ? m[1] : amino[m[1].toUpperCase()];
      var res = Number(m[2]), i = res - 1, conf = data.plddt[i];
      if (!aa || data.seq[i] !== aa || (data.res && data.res[i] !== res) ||
          !Number.isFinite(conf) || conf < 0 || conf > 100 || !s ||
          ![s.ci_low,s.score,s.ci_high].every(Number.isFinite) ||
          !(0 <= s.ci_low && s.ci_low <= s.score && s.score <= s.ci_high && s.ci_high <= 1)) return [];
      var ranges = (data.domains || []).filter(function (r) { return r.start <= res && res <= r.end; });
      var domain = ranges.map(function (d) { return d.domain; }).join("/") || s.domain || "영역 대조 대기";
      return [{ res:res, aa:aa, kind:"mutation", domain:domain, label:[v.hgvs_p, domain,
        s.tool + " " + s.score + " (CI " + s.ci_low + "–" + s.ci_high + ")", "pLDDT " + conf].join(" · ") }];
    });
  }

  /* </sb3d-core> */

  var CORE = { variantPins: variantPins, KD: KD, hydro: hydro, hydroNorm: hydroNorm, hydroWindow: hydroWindow, plddtBand: plddtBand,
               qAxis: qAxis, qMul: qMul, qNorm: qNorm, qRot: qRot, qMat: qMat, dist: dist, bbox: bbox, project: project,
               spline: spline, smoothPath: smoothPath, nearest: nearest, idxOfRes: idxOfRes, minDistTo: minDistTo,
               parsePdbLite: parsePdbLite, parseCifLite: parseCifLite, paeGrid: paeGrid,
               pocketIndices: pocketIndices, measurePair: measurePair, dipeptide: dipeptide,
               contactMatrix: contactMatrix, diffContactMatrix: diffContactMatrix, neighbors8A: neighbors8A,
               mutationProfile: mutationProfile, nearestLigand: nearestLigand,
               RB: RB, chainPieces: chainPieces, ribbon: ribbon,
               resNums: resNums, matchResidues: matchResidues, jacobiEig: jacobiEig, kabschAlign: kabschAlign, applyFit: applyFit,
               DIFF_CUTS: DIFF_CUTS, diffBand: diffBand, diffStats: diffStats };

  if (typeof document === "undefined") return { _core: CORE };     // node 시험

  /* ───────── 색: style.css 변수에서 읽는다 ───────── */
  var VARS = {
    pl0: "var(--sb-pl-vh)", pl1: "var(--sb-pl-h)", pl2: "var(--sb-pl-l)", pl3: "var(--sb-pl-vl)", plNA: "var(--muted)",
    ssH: "var(--sb-ss-helix)", ssE: "var(--sb-ss-sheet)", ssC: "var(--sb-ss-loop)",
    hydro0: "var(--sb-hydro-lo)", hydro1: "var(--sb-hydro-hi)",
    site: "var(--sb-site)", siteMut: "var(--sb-site-mut)", lig: "var(--sb-ligand)",
    df0: "var(--sb-diff-0)", df1: "var(--sb-diff-1)", df2: "var(--sb-diff-2)", df3: "var(--sb-diff-3)", ghost: "var(--muted)",
    ruler: "var(--warn)", pocket: "var(--ok)", dim: "var(--surface-2)", ink: "var(--ink)", muted: "var(--muted)", card: "var(--card)", border: "var(--border)",
    accent: "var(--accent)", onAccent: "var(--on-accent)", mark: "var(--sb-mark)", stage: "var(--surface)"
  };
  function readColors(host) {
    var probe = document.createElement("span");
    probe.style.cssText = "position:absolute;left:-9999px;width:0;height:0";
    host.appendChild(probe);
    var out = {};
    Object.keys(VARS).forEach(function (k) {
      probe.style.color = "";
      probe.style.color = VARS[k];
      var v = getComputedStyle(probe).color;
      var nums = String(v || "").match(/[\d.]+/g) || [];
      var clear = nums.length > 3 && Number(nums[3]) === 0;     // 투명하게 나오면 변수가 없는 것이다
      out[k] = v && !clear ? v : getComputedStyle(document.documentElement).color;
    });
    probe.remove();
    return out;
  }
  // 명암 · 그러데이션: 색 셈을 이 파일에서 하지 않고 CSS 의 color-mix 로 섞어 탐침으로 읽는다(색 값을 적지 않기 위해).
  // color-mix 를 모르는 브라우저에서는 섞지 않고 밑색만 쓴다(명암이 사라질 뿐, 색은 늘 변수에서 온다).
  var RAMP_N = 16;                            // 소수성 색 단계
  var SHADES = 8;                             // 밝기 단계 — 0 가장 어두움(가장자리 선에도 쓴다) … 7 가장 밝음
  function mix(a, b, pct) { return "color-mix(in srgb, " + b + " " + pct + "%, " + a + ")"; }
  function baseExpr(key) {                    // 밑색 키 → CSS 식. hy0 … hy15 는 소수성 두 끝 사이
    if (key.slice(0, 2) === "hy") return mix(VARS.hydro0, VARS.hydro1, Math.round(Number(key.slice(2)) / (RAMP_N - 1) * 100));
    return VARS[key];
  }
  // 밑색 하나의 표: [밝기 0 … SHADES−1, 옅은 색]. 어두운 쪽은 --sb-shade, 밝은 끝은 --sb-light, 옅은 색은 무대 바탕과 섞는다.
  function shadeTable(key, probe, flat) {
    var base = baseExpr(key), out = [];
    function read(expr) {
      probe.style.color = "";
      probe.style.color = expr;
      return probe.style.color ? getComputedStyle(probe).color : null;
    }
    for (var l = 0; l <= SHADES; l++) {
      var t = l / (SHADES - 1), expr;
      if (l === SHADES) expr = mix(base, VARS.stage, 52);
      else if (t < 0.7) expr = mix(base, "var(--sb-shade)", Math.round((0.7 - t) / 0.7 * 50));
      else expr = mix(base, "var(--sb-light)", Math.round((t - 0.7) / 0.3 * 30));
      out.push(read(expr) || flat);
    }
    return out;
  }

  function create(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext("2d");
    var host = canvas.parentElement, COL = readColors(host);
    var speed = MEDKOS_VIEW_CONTROLS;
    var spin = studioMotion(function (x, y) {
      moving();
      cam.q = qNorm(qMul(qMul(qAxis([0, 1, 0], x), qAxis([1, 0, 0], y)), cam.q));
    }, draw, 65);
    var tween = null, ruler = null, pocket = new Set();
    var TBL = {};                               // 밑색 키 → 명암 표(처음 쓸 때 만든다 · 테마가 바뀌면 비운다)
    var probe = document.createElement("span");
    probe.style.cssText = "position:absolute;left:-9999px;width:0;height:0";
    host.appendChild(probe);
    var D = { n: 0, seq: "", ca: [], ss: "", plddt: null, res: [], sites: [], ligands: [], dev: null, ghost: null };
    var mode = "plddt";                         // plddt | ss | hydro | sites | diff(겹쳐 보기의 잔기별 편차)
    var cam = { q: qNorm([0.08, 0.22, 0, 0.97]), c: [0, 0, 0], dist: 300, f: 520, zoom: 1, pan: [0, 0] };
    var fit = { c: [0, 0, 0], r: 60 };
    var sel = -1, hover = -1, marks = [], picks = [], raf = 0, W = 0, H = 0, DPR = 1;
    var lowHide = false, hidden = null, lowN = 0;   // pLDDT 50 미만 구간: 늘 가늘고 옅게, 숨기면 아예 뺀다
    // 그릴 것 — 단면(NV)마다 중심 · 띠 방향 · 반폭 · 잔기, 조각(NP)마다 앞 단면 · 종류 · 면 법선 · 나선 안팎
    var NV = 0, VP, VSD, VH, VI, VX, VY, VS, VD, VOK, LX, LY, RX, RY;
    var NP = 0, PA, PT, PN, PO, PD, PG, VG, ord = [], keys = [], thin = null, wide = null;
    var GHOST_A = 0.36;                         // 기준 구조(고스트)의 투명도

    function setData(d) {
      D = { n: d.n || (d.ca || []).length, seq: d.seq || "", ca: d.ca || [], ss: d.ss || "", plddt: d.plddt || null,
            res: d.res && d.res.length === (d.ca || []).length ? d.res : (d.ca || []).map(function (_, i) { return i + 1; }),
            insertions: d.insertions || [], sites: d.sites || [], ligands: d.ligands || [],
            // 겹쳐 보기 — dev = 잔기별 Cα 편차(Å, 짝이 없으면 null), ghost = 기준 구조 { ca, ss, hide, ligands }
            dev: d.dev && d.dev.length === (d.ca || []).length ? d.dev : null,
            ghost: d.ghost && d.ghost.ca && d.ghost.ca.length ? d.ghost : null };
      sel = -1; hover = -1; marks = []; ruler = null; pocket.clear(); lowHide = false;
      rebuild();
      reset();
    }
    var full, preview, activeShape;
    function useShape(shape) {
      if (shape === activeShape) return;
      activeShape = shape;
      ({NV,VP,VSD,VH,VI,VX,VY,VS,VD,VOK,LX,LY,RX,RY,NP,PA,PT,PN,PO,PD,PG,VG,ord} = shape);
    }
    function rebuild() {                        // 단면 · 조각 · 맞춤 크기를 다시 만든다(자료나 숨김이 바뀔 때만)
      var n = D.n, i;
      thin = new Uint8Array(n); wide = new Uint8Array(n); lowN = 0;
      if (D.plddt) for (i = 0; i < n; i++) if (D.plddt[i] != null && D.plddt[i] < 50) { thin[i] = 1; lowN++; }
      hidden = lowHide && lowN && n - lowN >= 2 ? thin : null;
      var per = n > 900 ? 4 : n > 400 ? 6 : 8;  // 잔기당 토막 — 큰 단백질은 줄인다
      // 같은 Cα, 가려진 잔기, 끊어진 사슬과 비교 구조를 유지하고 이동 중 보간 횟수만 줄인다.
      full = buildShape(per);
      preview = full.NP > 1200 ? buildShape(n > 800 ? 1 : 2) : full;
      activeShape = null;
      useShape(full);
      var all = [];
      for (i = 0; i < n; i++) if (!hidden || !hidden[i]) all.push(D.ca[i]);
      D.ligands.forEach(function (l) { all = all.concat(l.atoms || []); });
      if (D.ghost) {
        D.ghost.ca.forEach(function (p, gi) { if (!D.ghost.hide || !D.ghost.hide[gi]) all.push(p); });
        (D.ghost.ligands || []).forEach(function (l) { all = all.concat(l.atoms || []); });
      }
      fit = bbox(all.length ? all : D.ca);
      resKeys();
    }
    function buildShape(per) {
      var k, NV,VP,VSD,VH,VI,VX,VY,VS,VD,VOK,LX,LY,RX,RY,NP,PA,PT,PN,PO,PD,PG,VG,ord;
      var secs = ribbon(D.ca, D.ss, per, hidden), nMain = secs.length;
      if (D.ghost) secs = secs.concat(ribbon(D.ghost.ca, D.ghost.ss || "", per, D.ghost.hide || null));   // 끝 단면마다 cut 이라 서로 이어지지 않는다
      NV = secs.length;
      VP = new Float32Array(NV * 3); VSD = new Float32Array(NV * 3); VH = new Float32Array(NV); VI = new Int32Array(NV);
      VX = new Float32Array(NV); VY = new Float32Array(NV); VS = new Float32Array(NV); VD = new Float32Array(NV); VOK = new Uint8Array(NV);
      LX = new Float32Array(NV); LY = new Float32Array(NV); RX = new Float32Array(NV); RY = new Float32Array(NV);
      VG = new Uint8Array(NV);
      for (k = 0; k < NV; k++) {
        var sc = secs[k];
        VG[k] = k >= nMain ? 1 : 0;
        VP[k * 3] = sc.p[0]; VP[k * 3 + 1] = sc.p[1]; VP[k * 3 + 2] = sc.p[2];
        VSD[k * 3] = sc.sd[0]; VSD[k * 3 + 1] = sc.sd[1]; VSD[k * 3 + 2] = sc.sd[2];
        VH[k] = sc.hw; VI[k] = sc.i;
      }
      var pa = [], pt = [], pn = [], po = [], pg = [];
      for (k = 0; k + 1 < NV; k++) {
        var a = secs[k], b = secs[k + 1];
        if (a.cut) continue;
        var flat = a.hw > 0.02 || b.hw > 0.02;
        // 띠는 면의 법선, 관은 관이 뻗는 방향 — 둘 다 그릴 때 빛과의 각도로 밝기를 정한다
        var nn = flat ? vunit([a.n[0] + b.n[0], a.n[1] + b.n[1], a.n[2] + b.n[2]]) || a.n : vunit(vsub(b.p, a.p)) || a.n;
        pa.push(k); pt.push(flat ? 1 : 0); pn.push(nn[0], nn[1], nn[2]); po.push(a.o || b.o); pg.push(VG[k]);
      }
      NP = pa.length;
      PA = Int32Array.from(pa); PT = Uint8Array.from(pt); PN = Float32Array.from(pn); PO = Int8Array.from(po); PD = new Float32Array(NP);
      PG = Uint8Array.from(pg);
      ord = pa.map(function (_, j) { return j; });
      return {NV,VP,VSD,VH,VI,VX,VY,VS,VD,VOK,LX,LY,RX,RY,NP,PA,PT,PN,PO,PD,PG,VG,ord};
    }
    function resKeys() {                        // 잔기마다 밑색 키(색 방식 · 자료가 바뀔 때)
      keys = [];
      for (var i = 0; i < D.n; i++) keys.push(keyAt(i));
    }
    function table(key) {
      if (!TBL[key]) {
        var flat = COL[key] || (key.slice(0, 2) === "hy" ? (Number(key.slice(2)) * 2 >= RAMP_N ? COL.hydro1 : COL.hydro0) : COL.muted);
        TBL[key] = shadeTable(key, probe, flat);
      }
      return TBL[key];
    }
    function setMode(m) { mode = m; resKeys(); draw(); }
    function setLow(hide) {                     // 낮은 신뢰 구간을 숨기거나 되살린다 — 돌려 둔 각도는 그대로, 남은 것에 맞춰 다시 채운다
      spin.stop(); tween = null;
      lowHide = !!hide;
      rebuild();
      if (sel >= 0 && hidden && hidden[sel]) sel = -1;
      hover = -1;
      cam.c = fit.c.slice();
      cam.pan = [0, 0];
      cam.dist = Math.max(120, fit.r * 3.2);
      draw();
      return !!hidden;
    }
    function low() { return { n: lowN, hide: !!hidden }; }
    function reset() {
      spin.stop(); tween = null;
      cam.q = qNorm([0.08, 0.22, 0, 0.97]);
      cam.c = fit.c.slice();
      cam.zoom = 1;
      cam.pan = [0, 0];
      cam.dist = Math.max(120, fit.r * 3.2);
      draw();
    }
    function residueCode(i) { return D.insertions[i] ? D.res[i] + D.insertions[i] : D.res[i]; }
    function select(num) { return selectIndex(D.res.indexOf(num)); }
    function selectIndex(k) {
      if (!Number.isInteger(k) || k >= D.n || k < 0) k = -1;
      if (k >= 0 && hidden && hidden[k]) {      // 숨긴 구간의 잔기를 부르면 숨김을 푼다 — 없는 자리를 가리키지 않게
        setLow(false);
        if (opts.onLow) opts.onLow(low());
      }
      sel = k;
      draw();
      return k >= 0;
    }
    function framePoint(center, zoom, rotate) {
      spin.stop();
      // 현재 시선에서 바깥쪽 잔기가 앞으로 오도록 최단 회전을 고른다.
      var v = rotate && vunit(qRot(cam.q, vsub(center, fit.c))), q = cam.q;
      if (v) {
        var axis = vunit(vcross(v, [0, 0, -1])) || [0, 1, 0];
        q = qNorm(qMul(qAxis(axis, Math.acos(Math.max(-1, Math.min(1, -v[2])))), cam.q));
      }
      tween = { start: performance.now(), c: cam.c, q: cam.q, pan: cam.pan, zoom: cam.zoom,
                center: center, target: q, scale: zoom };
      draw();
    }
    function animateFocus() {
      var a = tween, u = spin.reduced() ? 1 : Math.min(1, (performance.now() - a.start) / 440);
      var t = u * u * (3 - 2 * u);
      cam.c = a.c.map(function (x, i) { return x + t * (a.center[i] - x); });
      cam.pan = a.pan.map(function (x) { return x * (1 - t); });
      cam.q = qNorm(a.q.map(function (x, i) { return x + t * (a.target[i] - x); }));
      cam.zoom = a.zoom + t * (a.scale - a.zoom);
      if (u === 1) tween = null; else draw();
    }
    function focus(num) { return focusIndex(D.res.indexOf(num)); }
    function focusIndex(i) {
      if (!selectIndex(i)) return false;
      framePoint(D.ca[sel], Math.max(cam.zoom, 2.4), true);
      return true;
    }
    function setMeasure(a, b) {
      ruler = measurePair(D.ca, a, b, D.ligands);
      if (ruler) {
        var box = bbox([ruler.start, ruler.end]);
        framePoint(box.c, Math.min(Math.max(cam.zoom, 2), fit.r * 0.8 / box.r), false);
      }
      draw();
      return ruler;
    }
    function setPocket(on) {
      pocket = new Set(on ? pocketIndices(D.ca, D.ligands) : []);
      draw();
      return Array.from(pocket).map(info);
    }
    function drawMeasure() {
      var a = project(ruler.start, cam, W, H), b = project(ruler.end, cam, W, H);
      if (!a || !b) return;
      ctx.save(); ctx.lineWidth = 2.5; ctx.strokeStyle = COL.ruler;
      ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
      [a, b].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.stroke();
      });
      label({ x: (a.x + b.x) / 2 - 36, y: (a.y + b.y) / 2 + 35 }, ruler.distance.toFixed(2) + " Å");
      ctx.restore();
    }
    function setMarks(list) {                   // PAE 에서 고른 두 구간 [{from,to}…]
      marks = (list || []).filter(function (m) { return m && m.from != null && m.to != null; });
      draw();
    }
    function resize() {
      DPR = Math.min(2, window.devicePixelRatio || 1);
      var r = canvas.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      draw();
    }
    function draw() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }

    function keyAt(i) {                         // 잔기의 밑색 키 — 명암 표(TBL)를 이 키로 찾는다
      if (mode === "diff") {                    // 짝이 없는 잔기(기준 구조에 그 번호가 없다)는 옅은 바탕색
        var db = diffBand(D.dev ? D.dev[i] : null);
        return db < 0 ? "dim" : "df" + db;
      }
      if (mode === "ss") return D.ss[i] === "H" ? "ssH" : D.ss[i] === "E" ? "ssE" : "ssC";
      if (mode === "hydro") {
        var t = hydroNorm(D.seq[i]);
        return t === null ? "plNA" : "hy" + Math.max(0, Math.min(RAMP_N - 1, Math.round(t * (RAMP_N - 1))));
      }
      if (mode === "sites") {
        var s = siteAt(i);
        return s ? (s.kind === "mutation" ? "siteMut" : "site") : "dim";
      }
      var b = plddtBand(D.plddt ? D.plddt[i] : null);
      return b < 0 ? "plNA" : "pl" + b;
    }
    function siteAt(i) {
      var num = D.res[i];
      for (var k = 0; k < D.sites.length; k++) if (D.sites[k].res === num) return D.sites[k];
      return null;
    }
    function marked(i) {
      var num = D.res[i];
      for (var k = 0; k < marks.length; k++) if (num >= marks[k].from && num <= marks[k].to) return true;
      return false;
    }

    var LIGHT = [-0.33, 0.47, -0.82];           // 빛이 오는 쪽(화면 왼쪽 위 앞). 카메라는 −z 쪽에 있다
    var VEILS = 5, EDGE = 0.9;                  // 깊이 안개 층 수 · 띠 가장자리 선 굵기(px)
    var quick = false, restoreTimer = 0;
    function moving() {
      clearTimeout(restoreTimer);
      restoreTimer = setTimeout(function () { restoreTimer = 0; draw(); }, 130);
    }
    function zoom(factor, x, y) {
      speed.zoomAt(cam, factor, x - W / 2, y - H / 2);
      moving(); draw();
    }

    function paint() {
      if (!W) resize();
      if (tween) animateFocus();
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (!D.n) return;
      cam.f = Math.min(W, H) * 0.42 * cam.dist / Math.max(5, fit.r);
      var M = qMat(cam.q), cx = cam.c[0], cy = cam.c[1], cz = cam.c[2];
      quick = full !== preview && !!(restoreTimer || tween);
      useShape(quick ? preview : full);
      var hw = W / 2, hh = H / 2, fz = cam.f * cam.zoom, px0 = cam.pan[0], py0 = cam.pan[1], k, i;
      for (i = 0; i < D.n; i++) wide[i] = i === sel || pocket.has(i) || marked(i) ? 1 : 0;

      // ① 단면을 화면으로 — 중심, 그리고 띠라면 양쪽 가장자리
      for (k = 0; k < NV; k++) {
        var o3 = k * 3, x = VP[o3] - cx, y = VP[o3 + 1] - cy, z = VP[o3 + 2] - cz;
        var rx = M[0] * x + M[1] * y + M[2] * z, ry = M[3] * x + M[4] * y + M[5] * z, d = M[6] * x + M[7] * y + M[8] * z + cam.dist;
        if (d <= 1) { VOK[k] = 0; continue; }
        var sc = fz / d;
        VOK[k] = 1; VS[k] = sc; VD[k] = d;
        VX[k] = hw + rx * sc + px0; VY[k] = hh - ry * sc + py0;
        var h = VH[k];
        if (h > 0) {
          if (!VG[k] && wide[VI[k]]) h *= 1.45;
          var sx = VSD[o3], sy = VSD[o3 + 1], sz = VSD[o3 + 2];
          var ax = (M[0] * sx + M[1] * sy + M[2] * sz) * h, ay = (M[3] * sx + M[4] * sy + M[5] * sz) * h, az = (M[6] * sx + M[7] * sy + M[8] * sz) * h;
          var sl = fz / Math.max(1, d + az), sr = fz / Math.max(1, d - az);
          LX[k] = hw + (rx + ax) * sl + px0; LY[k] = hh - (ry + ay) * sl + py0;
          RX[k] = hw + (rx - ax) * sr + px0; RY[k] = hh - (ry - ay) * sr + py0;
        } else { LX[k] = RX[k] = VX[k]; LY[k] = RY[k] = VY[k]; }
      }

      // ② 조각 · 리간드를 뒤에서 앞으로
      for (k = 0; k < NP; k++) { var a0 = PA[k]; PD[k] = VOK[a0] && VOK[a0 + 1] ? (VD[a0] + VD[a0 + 1]) / 2 : -1; }
      ord.sort(function (p, q) { return PD[q] - PD[p]; });
      var lig = [];
      D.ligands.forEach(function (l, li) {
        (l.atoms || []).forEach(function (p) {
          var pr = project(p, cam, W, H);
          if (pr) lig.push({ x: pr.x, y: pr.y, s: pr.s, d: pr.d, li: li, g: 0 });
        });
      });
      if (D.ghost) (D.ghost.ligands || []).forEach(function (l, li) {
        (l.atoms || []).forEach(function (p) {
          var pr = project(p, cam, W, H);
          if (pr) lig.push({ x: pr.x, y: pr.y, s: pr.s, d: pr.d, li: li, g: 1 });
        });
      });
      lig.sort(function (p, q) { return q.d - p.d; });

      // ③ 깊이 안개 — 뒤쪽 절반을 층으로 나눠, 한 층을 다 그릴 때마다 무대 바탕색을 얇게 덮는다.
      //    조각마다 투명도를 주면 둥근 이음매가 두 번 칠해져 얼룩이 진다(예전 방식). 이렇게 하면 조각은 늘 불투명하다.
      var far = cam.dist + fit.r, step = fit.r * 1.15 / VEILS, slab = 0;
      function veilTo(dp) {
        while (slab < VEILS && dp < far - (slab + 1) * step) {
          ctx.globalAlpha = 0.1;
          ctx.fillStyle = COL.stage;
          ctx.fillRect(0, 0, W, H);
          ctx.globalAlpha = 1;
          slab++;
        }
      }
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      var li = 0;
      for (var s = 0; s < NP; s++) {
        var pk = ord[s], dp = PD[pk];
        if (dp < 0) continue;                   // 카메라 뒤
        while (li < lig.length && lig[li].d > dp) { veilTo(lig[li].d); dot(lig[li]); li++; }
        veilTo(dp);
        piece(pk, M);
      }
      while (li < lig.length) { veilTo(lig[li].d); dot(lig[li]); li++; }

      picks = [];
      for (i = 0; i < D.n; i++) {
        if (hidden && hidden[i]) { picks.push(null); continue; }
        var site = siteAt(i), isSel = i === sel, isHover = i === hover;
        var pr = project(D.ca[i], cam, W, H);
        picks.push(pr ? { x: pr.x, y: pr.y, d: pr.d, r: Math.max(4, 6 * pr.s / 2), i: i } : null);
        if (!pr) continue;
        if (pocket.has(i)) {
          ctx.lineWidth = 2.5; ctx.strokeStyle = COL.pocket;
          ctx.beginPath(); ctx.arc(pr.x, pr.y, 8, 0, Math.PI * 2); ctx.stroke();
        }
        if (site || isSel || isHover || NP === 0) pin(pr, site, isSel, isHover, i);
      }
      if (sel >= 0 && picks[sel]) label(picks[sel], (D.seq[sel] || "?") + residueCode(sel) + (siteAt(sel) ? " · " + siteAt(sel).label : ""));
      else if (hover >= 0 && picks[hover]) label(picks[hover], (D.seq[hover] || "?") + residueCode(hover));
      if (ruler) drawMeasure();
    }
    // 조각 하나 — 띠(나선 · 가닥)는 면으로 칠하고 가장자리에 선을 긋는다. 고리는 가는 관이다.
    function piece(pk, M) {
      var a = PA[pk], b = a + 1, ri = VI[a], ghost = PG[pk], tb = table(ghost ? "ghost" : keys[ri]);
      var n3 = pk * 3, nx = PN[n3], ny = PN[n3 + 1], nz = PN[n3 + 2];
      var rnx = M[0] * nx + M[1] * ny + M[2] * nz, rny = M[3] * nx + M[4] * ny + M[5] * nz, rnz = M[6] * nx + M[7] * ny + M[8] * nz;
      var cosL = rnx * LIGHT[0] + rny * LIGHT[1] + rnz * LIGHT[2];
      if (ghost) {                              // 기준 구조 — 비치게, 선 없이. 조각끼리 겹치지 않게 끝을 자른다(겹치면 두 번 칠해져 얼룩진다)
        ctx.globalAlpha = GHOST_A;
        ctx.beginPath();
        if (PT[pk]) {
          ctx.moveTo(LX[a], LY[a]); ctx.lineTo(LX[b], LY[b]); ctx.lineTo(RX[b], RY[b]); ctx.lineTo(RX[a], RY[a]);
          ctx.closePath();
          ctx.fillStyle = tb[Math.round((0.42 + 0.4 * Math.abs(cosL)) * (SHADES - 1))];
          ctx.fill();
        } else {
          ctx.moveTo(VX[a], VY[a]); ctx.lineTo(VX[b], VY[b]);
          ctx.lineCap = "butt";
          ctx.strokeStyle = tb[4];
          ctx.lineWidth = Math.max(1.1, 2 * RB.tube * VS[a]);
          ctx.stroke();
          ctx.lineCap = "round";
        }
        ctx.globalAlpha = 1;
        return;
      }
      if (PT[pk]) {
        var lit = 0.36 + 0.64 * Math.abs(cosL);   // 띠는 두께가 없다 — 양면을 같이 비춘다
        if (PO[pk] * rnz > 0) lit *= 0.72;      // 나선의 안쪽 면이 보이는 중이다 — 한 단 어둡게(감긴 방향이 읽힌다)
        var col = tb[Math.round(lit * (SHADES - 1))];
        ctx.beginPath();
        ctx.moveTo(LX[a], LY[a]); ctx.lineTo(LX[b], LY[b]); ctx.lineTo(RX[b], RY[b]); ctx.lineTo(RX[a], RY[a]);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
        if (quick) return;
        ctx.strokeStyle = col;                  // 이웃 조각과의 실틈을 같은 색 선으로 메운다
        ctx.lineWidth = 0.7;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(LX[a], LY[a]); ctx.lineTo(LX[b], LY[b]);
        ctx.moveTo(RX[a], RY[a]); ctx.lineTo(RX[b], RY[b]);
        ctx.strokeStyle = tb[0];
        ctx.lineWidth = EDGE;
        ctx.stroke();
      } else {
        var faint = thin[ri];                   // pLDDT 50 미만 — 모양으로 읽지 않는 구간이라 가늘고 옅게
        ctx.beginPath();
        ctx.moveTo(VX[a], VY[a]); ctx.lineTo(VX[b], VY[b]);
        // 둥근 관은 빛과 나란히 뻗을수록 어둡다(옆에서 비출 때 가장 밝다)
        ctx.strokeStyle = faint ? tb[SHADES] : tb[Math.round((0.5 + 0.38 * Math.sqrt(Math.max(0, 1 - cosL * cosL))) * (SHADES - 1))];
        ctx.lineWidth = Math.max(faint ? 0.9 : 1.3, 2 * RB.tube * (faint ? 0.6 : 1) * (wide[ri] ? 2.2 : 1) * VS[a]);
        ctx.stroke();
      }
    }
    function dot(p) {                           // 리간드 원자 — 보는 구조는 찬 공, 기준 구조(고스트)는 빈 고리
      var r = Math.max(1.6, 2.6 * p.s / 2.2);
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, 6.2832);
      if (p.g) {
        ctx.strokeStyle = COL.lig;
        ctx.lineWidth = Math.max(1, r * 0.45);
        ctx.stroke();
        return;
      }
      ctx.fillStyle = COL.lig;
      ctx.fill();
    }
    function pin(pr, site, isSel, isHover, i) {
      var r = Math.min(6.5, Math.max(3, 2 * pr.s)) * (isSel ? 1.8 : isHover ? 1.4 : 1);   // 확대해도 핀이 띠를 덮지 않게 위를 막는다
      ctx.fillStyle = isSel || isHover ? COL.accent : site ? (site.kind === "mutation" ? COL.siteMut : COL.site) : COL.mark;
      ctx.strokeStyle = COL.card;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, r, 0, 6.2832);
      ctx.fill();
      ctx.stroke();
      if (site && !isSel && pr.s > 1.1) {
        ctx.fillStyle = COL.muted;
        ctx.font = "600 10px system-ui, sans-serif";
        ctx.fillText((D.seq[i] || "") + residueCode(i), pr.x + r + 3, pr.y + 3);
      }
    }
    function label(pr, text) {
      ctx.font = "600 12px system-ui, sans-serif";
      var w = ctx.measureText(text).width + 12, x = Math.min(W - w - 4, Math.max(4, pr.x + 10)), y = Math.max(4, pr.y - 26);
      ctx.fillStyle = COL.card;
      ctx.strokeStyle = COL.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, 20, 5); else ctx.rect(x, y, w, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = COL.ink;
      ctx.fillText(text, x + 6, y + 14);
    }

    /* ───────── 손 · 자판 ───────── */
    var drag = null, pinch = null, pointers = new Map(), cooldown = 0;
    function span() {
      var pair = Array.from(pointers.values());
      return Math.max(1, Math.hypot(pair[0][0] - pair[1][0], pair[0][1] - pair[1][1]));
    }
    function at(e) {
      var r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    }
    canvas.addEventListener("pointerdown", function (e) {
      // 붙잡기가 안 되는 기기 · 상황이 있다. 거기서도 끌기는 되어야 하므로 실패를 삼킨다.
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 붙잡기 없이도 돈다 */ }
      spin.stop(); tween = null;
      pointers.set(e.pointerId, at(e));
      if (pointers.size > 1) {
        pinch = span(); drag = null; hover = -1; return;
      }
      drag = { p: at(e), id: e.pointerId, moved: 0, pan: e.shiftKey || e.button === 2 };
    });
    canvas.addEventListener("pointermove", function (e) {
      var p = at(e);
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, p);
      if (pinch != null && pointers.size >= 2) {
        var current = span();
        var pair = Array.from(pointers.values());
        zoom(Math.pow(current / pinch, speed.current().pinch), (pair[0][0] + pair[1][0]) / 2, (pair[0][1] + pair[1][1]) / 2);
        pinch = current; return;
      }
      if (!drag) {
        if (e.pointerType === "touch") return;
        var k = nearest(picks, p[0], p[1], 4);
        if (k !== hover) { hover = k; draw(); if (opts.onHover) opts.onHover(k >= 0 ? info(k) : null); }
        return;
      }
      if (e.pointerId !== drag.id) return;
      var dx = p[0] - drag.p[0], dy = p[1] - drag.p[1];
      drag.moved += Math.abs(dx) + Math.abs(dy);
      if (drag.pan) { cam.pan[0] += dx; cam.pan[1] += dy; moving(); }
      else {
        var angle = speed.current().rotate;
        spin.drag(dx * angle, dy * angle);
      }
      drag.p = p;
      draw();
    });
    function up(e) {
      if (!pointers.delete(e.pointerId)) return;
      if (pinch != null || pointers.size) {
        cooldown = performance.now() + 300;
        pinch = pointers.size >= 2 ? span() : null;
        drag = null; draw(); return;
      }
      if (e.type !== "pointerup" || (e.pointerType === "touch" && performance.now() < cooldown)) {
        drag = null; draw(); return;
      }
      if (drag && !drag.pan && drag.moved >= 6 && !speed.current().stopOnRelease) spin.release();
      if (drag && drag.moved < 6) {
        var p = at(e), k = nearest(picks, p[0], p[1], 6);
        sel = k;
        if (opts.onSelect) opts.onSelect(k >= 0 ? info(k) : null);
      }
      drag = null;
      draw();                                 // 돌리는 동안 가볍게 그렸으면 여기서 온전히 다시 그린다
    }
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("lostpointercapture", up);
    canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      spin.stop(); tween = null;
      var p = at(e);
      zoom(speed.wheel(e), p[0], p[1]);
    }, { passive: false });
    canvas.addEventListener("keydown", function (e) {
      spin.stop(); tween = null;
      var step = speed.current().rotate * 12, k = e.key;
      if (k === "ArrowLeft") cam.q = qNorm(qMul(qAxis([0, 1, 0], -step), cam.q));
      else if (k === "ArrowRight") cam.q = qNorm(qMul(qAxis([0, 1, 0], step), cam.q));
      else if (k === "ArrowUp") cam.q = qNorm(qMul(qAxis([1, 0, 0], -step), cam.q));
      else if (k === "ArrowDown") cam.q = qNorm(qMul(qAxis([1, 0, 0], step), cam.q));
      else if (k === "+" || k === "=") zoom(speed.wheel({deltaY:-100}), W/2, H/2);
      else if (k === "-") zoom(speed.wheel({deltaY:100}), W/2, H/2);
      else if (k === "0") { reset(); return; }
      else if (k === "Escape") { sel = -1; if (opts.onSelect) opts.onSelect(null); }
      else return;
      e.preventDefault();
      draw();
    });

    function info(i) {
      var out = { i: i, res: residueCode(i), aa: D.seq[i] || "", ss: D.ss[i] || "C",
                  plddt: D.plddt ? D.plddt[i] : null, hydro: hydro(D.seq[i]), site: siteAt(i), ligands: [],
                  dev: D.dev ? D.dev[i] : null };
      D.ligands.forEach(function (l) {
        var d = minDistTo(D.ca, i, l.atoms);
        if (d !== null) out.ligands.push({ comp: l.comp, name: l.name || l.comp, dist: d });
      });
      out.ligands.sort(function (a, b) { return a.dist - b.dist; });
      return out;
    }

    function recolor() { COL = readColors(host); TBL = {}; draw(); }
    var ro = window.ResizeObserver && new ResizeObserver(resize);
    if (ro) ro.observe(canvas);
    window.addEventListener("resize", resize);
    var mo = new MutationObserver(recolor);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    function destroy() {
      spin.stop(); clearTimeout(restoreTimer); cancelAnimationFrame(raf); mo.disconnect(); probe.remove();
      if (ro) ro.disconnect();
      window.removeEventListener("resize", resize);
    }
    resize();

    return { setData: setData, setMode: setMode, select: select, selectIndex: selectIndex, focusIndex: focusIndex, setMarks: setMarks, reset: reset, redraw: draw,
             zoomStep: function (dir) { spin.stop(); tween = null; zoom(speed.wheel({deltaY:-100*dir}), W/2, H/2); },
             setMeasure: setMeasure, setPocket: setPocket, recolor: recolor, destroy: destroy, resize: resize,
             info: info, mode: function () { return mode; }, setLow: setLow, low: low, focus: focus };
  }

  return { create: create, _core: CORE, KD: KD };
})();
