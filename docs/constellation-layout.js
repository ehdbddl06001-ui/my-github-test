/* 원리·구조 거리. 입력은 현재 화면에 남은 노드와 id로 잇는 선이다. 원본의 sky 좌표는 읽거나 수정하지 않는다. */
var MEDKOS_CZ_LAYOUT = (function () {
  "use strict";
  /* <cz-struct-layout> */
  var POLE = 175, BOUND = 215, HALO = 260, REACH = 26, STEPS = 34;
  var STRENGTH = { lens:1.45, root:1.4, "shared-root":1.25, link:1.25, principle:1.2,
                   related:0.9, variant:1, chapter:0.95, "same-disease":1, sim:0.54 };
  function strength(e) {
    if (e.kind === "hypothesis" && e.rel !== "principle") return 0.48;
    return STRENGTH[e.rel] || 0.8;
  }
  function compare(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function noise(id, axis) {
    // FNV-1a 뒤에 비트를 섞어 끝자리만 다른 연속 id도 흩어 놓는다.
    var h = 2166136261 ^ axis;
    for (var i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
  }
  function canonical(nodes, edges, lenses) {
    var sorted = nodes.slice().sort(function (a,b) { return compare(a.id, b.id); });
    var index = new Map(sorted.map(function (n,i) { return [n.id, i]; }));
    var links = [];
    edges.forEach(function (e) {
      var i = index.get(e.a), j = index.get(e.b);
      if (i == null || j == null || i === j) return;
      links.push({ i:Math.min(i,j), j:Math.max(i,j), rel:e.rel, kind:e.kind });
    });
    links.sort(function (a,b) { return a.i-b.i || a.j-b.j || compare(a.kind,b.kind) || compare(a.rel,b.rel); });
    var axes = lenses.map(function (l) { return ["lens:" + l.key, l.axis]; })
      .sort(function (a,b) { return compare(a[0], b[0]); });
    return { nodes:sorted, links:links, axes:axes };
  }

  // 폭 2·REACH인 각 칸에서 가까운 경계 쪽 이웃만 포함해 2×2×2칸을 찾는다.
  // 16³ 배열의 바깥 한 칸은 여백이다. 하위 칸 번호는 0~14, 상위는 1~15.
  var OFFSETS = new Int32Array([0, 1, 16, 17, 256, 257, 272, 273]);
  function cell(x, shift) {
    return Math.max(1, Math.min(29, Math.floor((x + shift) / REACH)));
  }
  function repel(p, force, active, head, next, step) {
    head.fill(-1);
    var shift = BOUND + 2 * REACH + (step * 17) % (2 * REACH);
    for (var u = 0; u < active.length; u++) {
      var i = active[u] * 3, x = p[i], y = p[i+1], z = p[i+2];
      var ix = cell(x, shift), iy = cell(y, shift), iz = cell(z, shift);
      var voxel = (ix >> 1) + 16 * (iy >> 1) + 256 * (iz >> 1);
      var lower = ((ix-1) >> 1) + 16 * ((iy-1) >> 1) + 256 * ((iz-1) >> 1);
      // 과밀한 칸은 반복마다 경계를 옮기고, 매번 먼저 넣은 id 중 최대 12개만 확인한다.
      for (var k = 0; k < OFFSETS.length; k++) {
        var j = head[lower + OFFSETS[k]], left = 12;
        for (; j >= 0 && left > 0; j = next[j], left--) {
          var a = x-p[j], b = y-p[j+1], c = z-p[j+2], d2 = a*a + b*b + c*c;
          if (d2 >= REACH*REACH || d2 === 0) continue;
          var push = 0.43 * (REACH / Math.sqrt(d2) - 1);
          force[i] += a*push; force[i+1] += b*push; force[i+2] += c*push;
          force[j] -= a*push; force[j+1] -= b*push; force[j+2] -= c*push;
        }
      }
      next[i] = head[voxel]; head[voxel] = i;
    }
  }
  function diffuse(p, seed, force, moving, weight, springs) {
    force.fill(0);
    for (var l = 0; l < springs.length; l++) {
      var pair = springs[l], a = pair[0], b = pair[1], w = pair[2];
      for (var dim = 0; dim < 3; dim++) {
        force[a+dim] += w * p[b+dim];
        force[b+dim] += w * p[a+dim];
      }
    }
    for (var u = 0; u < moving.length; u++) {
      var i = moving[u];
      for (var k = 3*i; k < 3*i+3; k++) {
        p[k] = 0.74 * force[k] / weight[i] + 0.26 * p[k] + 8 * seed[k];
      }
    }
  }
  // 극점 반경을 기준으로 중심부를 펼치고 바깥은 완만하게 제한한다. 축과 고립층은 건드리지 않는다.
  function spread(p, moving) {
    for (var m = 0; m < moving.length; m++) {
      var i = 3 * moving[m], r = Math.hypot(p[i], p[i+1], p[i+2]);
      var scale = Math.min(BOUND, POLE * Math.sqrt(r / POLE)) / (r || 1);
      p[i] *= scale; p[i+1] *= scale; p[i+2] *= scale;
    }
  }
  function lengthFor(e) {
    if (e.rel === "sim") return 40;
    return strength(e) >= 1.2 ? 30 : 34;
  }
  function attract(p, force, springs) {
    force.fill(0);
    for (var s = 0; s < springs.length; s++) {
      var link = springs[s], x = link[0], y = link[1];
      var dx = p[y]-p[x], dy = p[y+1]-p[x+1], dz = p[y+2]-p[x+2];
      var d = Math.sqrt(dx*dx + dy*dy + dz*dz) || 1;
      var pull = 0.16 * link[2] * (1 - link[3] / d);
      force[x] += dx*pull; force[x+1] += dy*pull; force[x+2] += dz*pull;
      force[y] -= dx*pull; force[y+1] -= dy*pull; force[y+2] -= dz*pull;
    }
  }
  function advance(p, force, moving, weight, step) {
    for (var m = 0; m < moving.length; m++) {
      var v = moving[m], j = v * 3, speed = (1 - 0.52 * step / STEPS) / Math.max(1, weight[v] * 0.6);
      for (var h = j; h < j + 3; h++) p[h] += speed * Math.max(-5, Math.min(5,force[h]));
      var r2 = p[j]*p[j] + p[j+1]*p[j+1] + p[j+2]*p[j+2];
      if (r2 > BOUND*BOUND) {
        var scale = BOUND / Math.sqrt(r2);
        p[j] *= scale; p[j+1] *= scale; p[j+2] *= scale;
      }
    }
  }
  function solve(graph) {
    var nodes = graph.nodes, n = nodes.length, axes = new Map(graph.axes);
    var p = new Float64Array(n*3), seed = new Float64Array(n*3), force = new Float64Array(n*3);
    var weight = new Float64Array(n), active = [], moving = [], alone = [], adj = new Map();
    nodes.forEach(function (node) { adj.set(node.id, new Map()); });
    var springs = graph.links.map(function (e) {
      var w = strength(e), a = nodes[e.i].id, b = nodes[e.j].id;
      weight[e.i] += w; weight[e.j] += w;
      // 같은 끝점의 여러 선도 힘 계산에 쓰되, 이웃 설명에는 사실 근거를 먼저 고른다.
      if (!adj.get(a).has(b)) { adj.get(a).set(b, e); adj.get(b).set(a, e); }
      return [3*e.i, 3*e.j, w, lengthFor(e)];
    });
    nodes.forEach(function (node,i) {
      var axis = axes.get(node.id);
      if (!axis && !weight[i]) { alone.push(i); return; }
      active.push(i);
      if (!axis) moving.push(i);
      for (var k = 0; k < 3; k++) {
        var off = 3*i+k;
        seed[off] = noise(node.id, k+1);
        p[off] = axis ? POLE * axis[k] : 106 * seed[off];
      }
    });
    // 동시 갱신한다. 각 렌즈는 고정하고, 렌즈가 없는 성분도 고유 위치를 유지한다.
    for (var pass = 0; pass < 11; pass++) diffuse(p, seed, force, moving, weight, springs);
    spread(p, moving);
    var head = new Int32Array(16 * 16 * 16), next = new Int32Array(3*n);
    for (var step = 0; step < STEPS; step++) {
      if (step < STEPS - 8) attract(p, force, springs);
      else force.fill(0);  // 마지막 여덟 번은 겹침만 푼다.
      repel(p, force, active, head, next, step);
      advance(p, force, moving, weight, step);
    }
    // 고립 노드는 인력과 척력에 참여하지 않는다. 피보나치 구면으로 카메라 반경을 고정한다.
    alone.forEach(function (i, rank) {
      var z = 1 - 2 * (rank + 0.5) / alone.length, arc = rank * Math.PI * (3-Math.sqrt(5));
      var radius = HALO * Math.sqrt(1-z*z);
      p[3*i] = radius*Math.cos(arc); p[3*i+1] = radius*Math.sin(arc); p[3*i+2] = HALO*z;
    });
    var positions = new Map();
    nodes.forEach(function (node,i) { positions.set(node.id,[p[3*i],p[3*i+1],p[3*i+2]]); });
    return { positions:positions, adj:adj, nodes:nodes };
  }
  function structLayout(nodes, edges, lenses) {
    return solve(canonical(nodes, edges, lenses));
  }
  function nearestCross(layout, id, limit) {
    var src = layout.nodes.find(function (n) { return n.id === id; });
    if (!src || !layout.adj.get(id).size) return [];
    var a = layout.positions.get(id), links = layout.adj.get(id), candidates = [];
    layout.nodes.forEach(function (n) {
      if (n.id === id || (src.topic && n.topic === src.topic) || (src.cluster && n.cluster === src.cluster)) return;
      var b = layout.positions.get(n.id);
      candidates.push({ id:n.id, distance:Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]) });
    });
    candidates.sort(function (a,b) { return a.distance - b.distance || compare(a.id,b.id); });
    return candidates.slice(0,limit == null ? 5 : limit).map(function (row) {
      var other = layout.adj.get(row.id), direct = links.get(row.id);
      var paths = direct ? [{ via:"", steps:[direct] }] : [];
      links.forEach(function (edge, via) {
        if (other.has(via)) paths.push({ via:via, steps:[edge,other.get(via)] });
      });
      paths.forEach(function (path) {
        path.hyp = path.steps.some(function (e) { return e.kind === "hypothesis"; });
        path.lens = path.via.startsWith("lens:");
      });
      paths.sort(function (a,b) {
        return a.hyp-b.hyp || a.steps.length-b.steps.length || b.lens-a.lens || compare(a.via,b.via);
      });
      row.path = paths[0] || null;
      return row;
    });
  }
  function layoutCache() {
    var saved = new Map();
    return function (nodes, edges, lenses) {
      var g = canonical(nodes,edges,lenses);
      // 순서와 무관한 전체 서명. 끝점이 같아도 선의 종류·근거 범위가 다르면 새로 푼다.
      var key = JSON.stringify([g.nodes.map(function (n) { return [n.id,n.topic,n.cluster]; }), g.links, g.axes]);
      var layout = saved.get(key);
      if (layout) saved.delete(key);
      else layout = solve(g);
      saved.set(key,layout);
      if (saved.size > 5) saved.delete(saved.keys().next().value);
      return layout;
    };
  }
  /* </cz-struct-layout> */
  return { structLayout:structLayout, nearestCross:nearestCross, layoutCache:layoutCache, pole:POLE, bound:BOUND, halo:HALO };
})();
