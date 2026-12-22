/* MedKOS 3D 아틀라스 — 3D 뷰어 (classic script, file:// 에서 동작)
 * 필요: three@0.147.0 build/three.min.js + examples/js/controls/OrbitControls.js 를 먼저 <script> 로 불러온다.
 * 장면 데이터: models/<장면>.js (window.BP3D[<장면>]) — 없으면 loadScene 이 <script> 로 불러온다.
 * 3D: BodyParts3D © The Database Center for Life Science, CC BY-SA 2.1 JP (학교 제공 자료 아님)
 *
 * var v = Viewer3D.createViewer(container, {onPick: fn, modelsBase: 'models/'});
 * v.loadScene(name) -> Promise
 * v.setClassVisible(cls, bool) · v.setClassOpacity(cls, 0..1)
 * v.highlight(ids, {focus:true, ghost:false, dim:false, bestView:false, reveal:false}) — ids = 부품 id 또는 structures.json sid(같은 sid 부품 전부) · ghost = 나머지를 하얗게·투명 · bestView = 덜 가리는 쪽으로 돌림
 * v.clearHighlight() · v.isolate(ids) · v.showAll() · v.resetVisibility() · v.resetView()
 * v.panBy(fx,fy) · v.zoomBy(f) · v.setHeight(0..1) · v.getHeight() · v.setDragMode('rotate'|'pan') · 두 번 누르기 = 그 구조물 숨기기(opts.onHide) · v.undoHide() · v.unhide(ids) · v.focusPart(id) · 방향키 = 이동
 * v.setXray(bool) — 뼈 · 근육 · 장기 뒤나 속으로 들어간 동맥 · 정맥 · 신경 구간을 옅게 비춰 보기(기본 켬)
 * v.setLabelsVisible(bool) · v.setClipping(true|false|{axis,value,keep}) · v.getParts() · v.getScene() · v.dispose()
 * onPick({partId, sid, ko, en, cls, side, fma}) — 빈 곳을 누르면 onPick(null)
 */
(function () {
  'use strict';
  var CLS_COLOR = {
    bone: '#e8dcc0', muscle: '#a83c38', artery: '#c8101c', vein: '#1646a8', nerve: '#eab308',
    organ: '#d9a58e', ligament: '#b9c8da', cartilage: '#a8c6d6', space: '#9fb7a8', bursa: '#c9b8e0', lymph: '#8fbf7f', other: '#bdbdbd'
  };
  var CLASSES = ['bone', 'muscle', 'artery', 'vein', 'nerve', 'organ', 'ligament', 'cartilage', 'space', 'bursa', 'lymph', 'other'];
  var XRAY_OP = 0.42;
  var DEFAULT_CLASS_STYLE = {
    artery: { sat: 1.38, light: 0.90, hue: 0 },
    vein: { sat: 1.38, light: 0.90, hue: 0 },
    nerve: { sat: 1.44, light: 0.92, hue: 0 },
    muscle: { sat: 1.16, light: 0.98, hue: 0 }
  };
  function cloneDefaultClassStyles() {
    var out = {};
    Object.keys(DEFAULT_CLASS_STYLE).forEach(function (k) {
      out[k] = Object.assign({}, DEFAULT_CLASS_STYLE[k]);
    });
    return out;
  }
  var HL_COLOR = '#19d3c5', HL_EMISSIVE = '#0b6f68', SEL_EMISSIVE = '#1f5a8a', HOVER_EMISSIVE = '#3a3a3a';
  // 찾기 — 나머지를 옅게(불투명도 · 흰색 섞기) · 찾은 구조물 위에 덧칠하는 빛 색(신경은 분홍 — 노란 신경 사이에서 구별)
  var DIM_OP = 0.28, DIM_WHITE = 0.5, GLOW_C = '#3ffff0', GLOW_N = '#ff4fe0';
  var LESION_COLOR = '#ff453a', LESION_EMISSIVE = '#8a1810', LESION_GLOW = '#ff5e54';
  var RISK_COLOR = '#00c8ff', RISK_EMISSIVE = '#0a5a78', RISK_GLOW = '#3fe0ff';
  var PIN_COLORS = { fracture: '#ff3b30', dislocation: '#ff9500', vascular: '#e11d48', lesion: '#d946ef' };

  function fmtName(en, ko, fallback) {
    if (en && ko && en !== ko) return en + ' (' + ko + ')';
    return en || ko || fallback || '';
  }

  function createMedicalTextures(THREE) {
    function makeTex(size, drawFn) {
      var c = document.createElement('canvas');
      c.width = size; c.height = size;
      drawFn(c.getContext('2d'), size);
      var t = new THREE.CanvasTexture(c);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.needsUpdate = true;
      return t;
    }
    var seed = 1337;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    var boneBump = makeTex(256, function (ctx, n) {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, n, n);
      for (var i = 0; i < 420; i++) {
        var x = rnd() * n, y = rnd() * n, h = 14 + rnd() * 44, w = 1 + rnd() * 1.8;
        var g = Math.round(105 + rnd() * 48);
        ctx.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')';
        ctx.fillRect(x, y, w, h);
      }
    });
    var marrowColor = makeTex(256, function (ctx, n) {
      ctx.fillStyle = '#6f1419';
      ctx.fillRect(0, 0, n, n);
      for (var i = 0; i < 560; i++) {
        var cx = rnd() * n, cy = rnd() * n, r = 2 + rnd() * 5.2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = rnd() > 0.35 ? 'rgba(54,8,12,0.72)' : 'rgba(155,44,44,0.52)';
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(218,195,165,0.22)';
      ctx.lineWidth = 1.1;
      for (var j = 0; j < 220; j++) {
        var x1 = rnd() * n, y1 = rnd() * n;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + (rnd() - 0.5) * 26, y1 + (rnd() - 0.5) * 26);
        ctx.stroke();
      }
    });
    var marrowBump = makeTex(256, function (ctx, n) {
      ctx.fillStyle = '#b4b4b4';
      ctx.fillRect(0, 0, n, n);
      for (var i = 0; i < 560; i++) {
        ctx.beginPath();
        ctx.arc(rnd() * n, rnd() * n, 2 + rnd() * 5.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(25,25,25,0.82)';
        ctx.fill();
      }
    });
    var tumorBump = makeTex(256, function (ctx, n) {
      ctx.fillStyle = '#787878';
      ctx.fillRect(0, 0, n, n);
      for (var i = 0; i < 240; i++) {
        var cx = rnd() * n, cy = rnd() * n, r = 5 + rnd() * 14;
        var gr = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
        gr.addColorStop(0, rnd() > 0.4 ? 'rgba(235,235,235,0.55)' : 'rgba(40,40,40,0.45)');
        gr.addColorStop(1, 'rgba(120,120,120,0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    var cirrhosisBump = makeTex(256, function (ctx, n) {
      ctx.fillStyle = '#6e6e6e';
      ctx.fillRect(0, 0, n, n);
      for (var i = 0; i < 300; i++) {
        var cx = rnd() * n, cy = rnd() * n, r = 4 + rnd() * 10;
        var gr = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
        gr.addColorStop(0, 'rgba(240,240,240,0.68)');
        gr.addColorStop(1, 'rgba(65,65,65,0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    return {
      boneBump: boneBump, marrowColor: marrowColor, marrowBump: marrowBump,
      tumorBump: tumorBump, cirrhosisBump: cirrhosisBump,
      dispose: function () {
        boneBump.dispose(); marrowColor.dispose(); marrowBump.dispose();
        tumorBump.dispose(); cirrhosisBump.dispose();
      }
    };
  }

  function b64bytes(s) {
    var bin = atob(s), n = bin.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  var scriptCache = {};
  function loadScript(src) {
    if (scriptCache[src]) return scriptCache[src];
    scriptCache[src] = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { res(); };
      s.onerror = function () { delete scriptCache[src]; rej(new Error('3D 모델을 불러오지 못함: ' + src)); };
      document.head.appendChild(s);
    });
    return scriptCache[src];
  }

  function createViewer(container, opts) {
    var THREE = window.THREE;
    if (!THREE || !THREE.OrbitControls) throw new Error('three.min.js 와 OrbitControls.js 를 먼저 불러와야 함');
    opts = opts || {};
    var base = opts.modelsBase == null ? 'models/' : opts.modelsBase;
    var onPick = opts.onPick || function () {};
    var onHide = opts.onHide || function () {};
    var onVisChange = opts.onVisChange || null;   // 보이는 부품 묶음이 바뀌면 한 번 알림(보이기 칸 체크 맞추기, 2026-10-18)
    var selectOnPick = opts.selectOnPick !== false;
    var hoverTip = opts.hoverTooltip !== false;

    if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opts.preserveDrawingBuffer });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.localClippingEnabled = true;
    if (THREE.ACESFilmicToneMapping != null) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
    }
    if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
    var TEX = createMedicalTextures(THREE);
    var cv = renderer.domElement;
    cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;outline:none;';
    container.appendChild(cv);

    var overlay = document.createElement('div');
    overlay.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;font:12px/1.3 system-ui,-apple-system,"Malgun Gothic",sans-serif;';
    container.appendChild(overlay);
    var tip = document.createElement('div');
    tip.style.cssText = 'position:absolute;display:none;padding:3px 7px;border-radius:6px;background:rgba(20,20,24,.82);color:#fff;white-space:nowrap;transform:translate(12px,12px);';
    overlay.appendChild(tip);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(30, 1, 1, 20000);
    scene.add(camera);
    // 밝기 — 예전엔 합이 1.65 라 옅은 색(뇌 · 백색질)이 하얗게 날아감(사용자 2026-10-17). 기본 0.8배 · setBrightness 로 조절
    // 바탕 빛은 위아래 같은 색 — 위(하늘) 흰빛 · 아래 갈색이면 머리뼈 안쪽(위를 보는 면)만 하얗게 떠서 바깥 뼈색과 달라 보임(사용자 2026-10-17).
    // 세기는 예전 위아래 평균(0.65 × (1 + 0.43) / 2 ≈ 0.47)으로, 명암은 카메라에 붙은 빛(key · fill)이 맡는다.
    var LIGHT0 = { hemi: 0.48, key: 0.78, fill: 0.28, rim: 0.30 }, bright = 0.8;
    var hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, LIGHT0.hemi * bright);
    scene.add(hemi);
    var key = new THREE.DirectionalLight(0xffffff, LIGHT0.key * bright);
    key.position.set(0.45, 0.72, 1.0);
    camera.add(key);
    var fill = new THREE.DirectionalLight(0xffffff, LIGHT0.fill * bright);
    fill.position.set(-0.65, -0.30, 0.45);
    camera.add(fill);
    var rim = new THREE.DirectionalLight(0xdbeafe, LIGHT0.rim * bright);
    rim.position.set(-0.35, 0.55, -1.0);
    camera.add(rim);
    var root = new THREE.Group();
    root.rotation.order = 'YXZ';
    scene.add(root);
    var orTableGroup = new THREE.Group();
    orTableGroup.visible = false;
    var orPadMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshPhongMaterial({ color: '#1b2636', specular: 0x263244, shininess: 18 })
    );
    var orRailMat = new THREE.MeshPhongMaterial({ color: '#94a3b8', specular: 0x64748b, shininess: 48 });
    var orRailF = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), orRailMat);
    var orRailB = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), orRailMat);
    orTableGroup.add(orPadMesh);
    orTableGroup.add(orRailF);
    orTableGroup.add(orRailB);
    orTableGroup.traverse(function (o) { if (o.isMesh) { o.raycast = function () {}; o.renderOrder = -2; } });
    scene.add(orTableGroup);
    var markerGroup = new THREE.Group();
    root.add(markerGroup);
    var lesionGroup = new THREE.Group();
    root.add(lesionGroup);
    var surgicalGroup = new THREE.Group();
    root.add(surgicalGroup);
    var blenderGroup = new THREE.Group();
    blenderGroup.visible = false;
    scene.add(blenderGroup);

    var controls = new THREE.OrbitControls(camera, cv);
    // 손의 이동량을 바로 반영한다. 느린 프레임에서 이전 각도가 다음 입력까지 밀리지 않게 한다.
    var speed = MEDKOS_VIEW_CONTROLS;
    controls.enableDamping = false;
    controls.screenSpacePanning = true;
    controls.minDistance = 5;
    function setSpeed() {
      controls.rotateSpeed = speed.current().rotate * (cv.clientHeight || S.vh) / (2 * Math.PI);
      controls.zoomSpeed = speed.current().pinch;
    }
    controls.enableZoom = false;   // 휠은 아래 onWheel 이 맡는다(두 손가락 벌리기 확대는 아래 touches 가 맡음)
    if (THREE.TOUCH) controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };

    var S = {
      data: null, name: null, meshes: [], byId: {}, bySid: {}, classVis: {}, classOp: {},
      classStyle: cloneDefaultClassStyles(), periBoost: true, posture: 'standing', lesionCenterLocal: null, periRadius: 95,
      tint: {}, xray: true, clipSusp: false, dim: false, dimPref: true, glow: new Map(), force: new Set(), stageForce: new Set(), visSig: '', hl: new Set(), riskHl: new Set(), lesionMode: false, vividLesion: true, lesionMuscleFade: false, lesionSpec: null, stageSpec: null, allStages: null, stageIndex: 0, spreadPulses: [], surgicalSpec: null, lesionSeverity: 1, lesionModelOn: true, surgicalOn: false, surgicalStep: 4, markers: [], markerEls: new Map(), ghost: false, iso: null, hidden: new Set(), hideStack: [], wheel: 'zoom', sel: null, hover: null, labels: true, clip: null, slice: { axis: null, t: 0.5, flip: false, keepLesion: true }, turntable: false, turntableSpeed: 0.42,
      blenderActive: false, blenderMixer: null, blenderDur: 9, blenderTime: 0, blenderPlaying: false, onBlenderTime: null, blenderEnv: null, blenderBox: null, blenderDir: [0.18, 0.14, 0.97],
      dirty: true, idlePaused: false, lastPulseT: 0, lastHoverT: 0, vw: 0, vh: 0, autoFit: true, tween: null, raf: 0, disposed: false, labelEls: new Map()
    };
    var clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
    var slicePlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    var sliceFrame = new THREE.Group();
    var sliceFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })
    );
    sliceFill.renderOrder = 24;
    sliceFill.raycast = function () {};
    var sliceEdgeBase = new THREE.PlaneGeometry(1, 1);
    var sliceEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(sliceEdgeBase),
      new THREE.LineBasicMaterial({ color: '#0ea5e9', transparent: true, opacity: 0.78 })
    );
    sliceEdgeBase.dispose();
    sliceEdge.renderOrder = 25;
    sliceEdge.raycast = function () {};
    sliceFrame.add(sliceFill);
    sliceFrame.add(sliceEdge);
    sliceFrame.visible = false;
    root.add(sliceFrame);

    // ── 크기 ────────────────────────────────────────────────
    function resize() {
      var w = container.clientWidth || 300, h = container.clientHeight || 300;
      S.vw = w; S.vh = h;
      setSpeed();
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      S.dirty = true;
      if (S.autoFit && (S.data || S.blenderActive) && !S.tween) resetView(false);
    }
    var ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(container); else window.addEventListener('resize', resize);
    resize();

    // ── 장면 만들기 ─────────────────────────────────────────
    function clearMarkers() {
      while (markerGroup.children.length) {
        var ch = markerGroup.children[0];
        markerGroup.remove(ch);
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) ch.material.dispose();
      }
      S.markerEls.forEach(function (entry) { if (entry.el) entry.el.remove(); });
      S.markerEls = new Map();
      S.markers = [];
      S.dirty = true;
    }

    function disposeGroup(grp) {
      while (grp.children.length) {
        var ch = grp.children[0];
        grp.remove(ch);
        ch.traverse(function (n) {
          if (n.geometry) n.geometry.dispose();
          if (n.material) {
            if (Array.isArray(n.material)) n.material.forEach(function (mt) { mt.dispose(); });
            else n.material.dispose();
          }
        });
      }
    }

    function clearLesionModel(keepSpecs) {
      disposeGroup(lesionGroup);
      disposeGroup(surgicalGroup);
      S.stageForce = new Set();
      S.spreadPulses = [];
      S.meshes.forEach(function (m) {
        m.userData.replacedByLesion = false;
        m.userData.lesionOpacity = null;
        m.userData.corridorOp = null;
        m.userData.lastCutCenter = null;
        m.position.set(0, 0, 0);
      });
      if (!keepSpecs) {
        S.lesionSpec = null;
        S.stageSpec = null;
        S.allStages = null;
        S.stageIndex = 0;
        S.surgicalSpec = null;
      }
      S.dirty = true;
    }

    var previews = [];
    function clearScene() {
      previews.forEach(function (part) { part.preview.dispose(); });
      previews = [];
      S.path = null; S.pathStep = null; S.pathPoint = null; S.exterior = false;
      exitBlenderModel();
      clearMarkers();
      clearLesionModel(false);
      orTableGroup.visible = false;
      S.lesionCenterLocal = null;
      S.slice.axis = null;
      sliceFrame.visible = false;
      S.meshes.forEach(function (m) { m.geometry.dispose(); m.material.dispose(); if (m.userData.xray) m.userData.xray.material.dispose(); root.remove(m); });
      S.glow.forEach(function (gm) { gm.material.dispose(); }); S.glow = new Map(); S.dim = false; S.clipSusp = false;
      S.meshes = []; S.byId = {}; S.bySid = {}; S.hl = new Set(); S.riskHl = new Set(); S.lesionMode = false; S.lesionMuscleFade = false; S.turntable = false; S.iso = null; S.sel = null; S.hover = null;
      S.classVis = {}; S.classOp = {}; S.hidden = new Set(); S.force = new Set(); S.stageForce = new Set(); S.hideStack = []; S.visSig = '';
      S.labelEls.forEach(function (el) { el.remove(); });
      S.labelEls = new Map();
    }

    // 장면의 원래 mm 좌표에서 절차적 결을 만든다. UV/추가 이미지나 정점 변형이 필요 없다.
    // 표면 효과일 뿐 실제 섬유 방향·조직학·병변 정보가 아니다. 병변/퀴즈는 기본 재질을 유지한다.
    var tissueOn = { value: 1 };
    function tissueMaterial(mat, cls) {
      var vessel = cls === 'artery' || cls === 'vein';
      if (!vessel && !['muscle', 'organ', 'bone', 'cartilage', 'ligament'].includes(cls)) return;
      var grain = cls === 'muscle' ? 0.22 : cls === 'ligament' ? 0.33 : 1;
      var strength = vessel ? 0.09 : cls === 'bone' ? 0.29 : 0.20;
      mat.onBeforeCompile = function (shader) {
        shader.uniforms.tissueOn = tissueOn;
        shader.uniforms.grain = { value: grain };
        shader.uniforms.relief = { value: strength };
        shader.uniforms.vascular = { value: vessel ? 1 : 0 };
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 tissuePos;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\ntissuePos = position;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>
            varying vec3 tissuePos;
            uniform float tissueOn, grain, relief, vascular;
            float grainHash(vec3 p) {
              p = fract(p * 0.1031);
              p += dot(p, p.yzx + 33.33);
              return fract((p.x + p.y) * p.z);
            }
            float tissueNoise(vec3 p) {
              vec3 i = floor(p), f = fract(p);
              f = f * f * (3.0 - 2.0*f);
              vec3 d = vec3(1.0,0.0,0.0);
              vec2 z0 = mix(vec2(grainHash(i),grainHash(i+d.yxy)),
                            vec2(grainHash(i+d),grainHash(i+d.xxy)), f.x);
              vec2 z1 = mix(vec2(grainHash(i+d.yyx),grainHash(i+d.yxx)),
                            vec2(grainHash(i+d.xyx),grainHash(i+d.xxx)), f.x);
              vec2 v = mix(z0,z1,f.z);
              return mix(v.x,v.y,f.y) - 0.5;
            }`)
          .replace('#include <color_fragment>', `#include <color_fragment>
            float surfaceGrain = 0.0;
            if (tissueOn > 0.5) {
              vec3 mm = tissuePos * vec3(1.0,grain,1.0);
              float broad = tissueNoise(mm * 0.24);
              float fine = tissueNoise(mm * 1.85 + broad * 0.6);
              #if __VERSION__ >= 300
                fine *= 1.0 - smoothstep(0.2,1.2,length(fwidth(mm)));
              #endif
              surfaceGrain = relief * (broad + 0.55*fine);
              vec3 c = diffuseColor.rgb;
              float lum = dot(c, vec3(0.2126,0.7152,0.0722));
              c = mix(c,vec3(lum),vascular * 0.17);
              diffuseColor.rgb = c * (0.80 - 0.21 * vascular + surfaceGrain);
            }`)
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
            #if __VERSION__ >= 300
              // 화면의 두 접선으로 작은 높이 변화만 법선에 반영한다.
              vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
              vec3 u = cross(dy,normal), v = cross(normal,dx);
              float det = dot(dx,u);
              vec3 grad = dFdx(surfaceGrain)*u + dFdy(surfaceGrain)*v;
              normal = normalize(normal - 0.31*sign(det)*grad/max(abs(det),0.00001));
            #endif`);
      };
    }

    function build(data) {
      clearScene();
      S.data = data;
      var pos = new Int16Array(b64bytes(data.pos).buffer);
      var ib = b64bytes(data.idx).buffer;
      var idx = data.idx32 ? new Uint32Array(ib) : new Uint16Array(ib);
      var sc = data.scale, nV = pos.length / 3;
      var fpos = new Float32Array(pos.length);
      for (var i = 0; i < nV; i++) {
        fpos[3 * i] = pos[3 * i] * sc[0];
        fpos[3 * i + 1] = pos[3 * i + 1] * sc[1];
        fpos[3 * i + 2] = pos[3 * i + 2] * sc[2];
      }
      data.parts.forEach(function (p, k) { addMesh(p, fpos, idx, k); });
      S.clip = data.clip || null;
      applyPostureTransform(S.posture);
      applyClip();
      refresh();
      resetView();
    }

    // 부품 하나를 장면에 넣기 — fpos(장면 중심 기준 mm) · idx 에서 p.r 구간을 잘라 쓴다
    function addMesh(p, fpos, idx, k) {
        var r = p.r;
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(fpos.slice(3 * r[0], 3 * (r[0] + r[1])), 3));
        g.setIndex(new THREE.BufferAttribute(idx.slice(r[2], r[2] + r[3]), 1));
        g.computeVertexNormals();
        g.computeBoundingBox();
        g.computeBoundingSphere();
        // 인대는 장면 자료의 색(HRA · Open3D 장면은 인대마다 다른 색)을 쓰지 않고 한 색 — 인대가 한눈에 인대로 보이게(사용자 2026-10-17)
        var col = new THREE.Color((p.cls === 'ligament' ? null : p.color) || CLS_COLOR[p.cls] || CLS_COLOR.other);
        if (p.cls === 'artery' || p.cls === 'vein' || p.cls === 'nerve') {
          var clsC = new THREE.Color(CLS_COLOR[p.cls]);
          col.lerp(clsC, 0.72);
          var cH = { h: 0, s: 0, l: 0 };
          col.getHSL(cH);
          col.setHSL(cH.h, Math.min(1, cH.s * 1.32 + 0.14), Math.min(cH.l, p.cls === 'nerve' ? 0.56 : 0.44));
        } else if (p.cls === 'muscle') {
          col.lerp(new THREE.Color(CLS_COLOR.muscle), 0.30);
        } else if (p.cls === 'organ' && (0.299 * col.r + 0.587 * col.g + 0.114 * col.b) > 0.78) {
          col.multiplyScalar(0.86);
        }
        var mat = new THREE.MeshPhongMaterial({
          color: col, specular: 0x1c1c1c, shininess: p.cls === 'bone' ? 12 : 22, side: THREE.DoubleSide
        });
        if (S.data.unit === 'mm') tissueMaterial(mat, p.cls);
        if (p.ov) { mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -4; }
        var m = new THREE.Mesh(g, mat);
        m.userData = { part: p, baseColor: col.clone(), baseOp: p.op == null ? 1 : p.op, baseVis: p.vis !== 0, nearLesion: false, k: k };
        // 비춰 보기 — 동맥 · 정맥 · 신경이 뼈 · 근육 · 장기(불투명) 뒤나 속으로 들어간 구간을 옅게 비춰 그림(깊이가 더 먼 곳에만 그려짐).
        // 가지가 어느 시점에 안 보이게 묻히는 일을 없앰(사용자 2026-10-17). 고르기(raycast)에는 안 걸림.
        if (p.cls === 'artery' || p.cls === 'vein' || p.cls === 'nerve') {
          var xmat = new THREE.MeshBasicMaterial({ color: col.clone(), transparent: true, opacity: XRAY_OP, depthWrite: false, depthFunc: THREE.GreaterDepth, side: THREE.FrontSide });
          var xm = new THREE.Mesh(g, xmat);
          xm.renderOrder = 5; xm.raycast = function () {}; xm.visible = S.xray;
          m.add(xm); m.userData.xray = xm;
        }
        root.add(m);
        S.meshes.push(m);
        // 혈관·신경과 얇은 구조는 작은 가지까지 그대로 둔다.
        if (S.data.unit === 'mm' && ['bone','muscle','organ'].includes(p.cls) && r[3] >= 1200) cachePreview(m);
        S.byId[p.id] = m;
        if (p.sid) (S.bySid[p.sid] = S.bySid[p.sid] || []).push(m);
        return m;
    }

    // 다른 장면(같은 몸 · 같은 좌표)의 부품을 지금 장면에 덧넣기 — 세계 좌표(pos × scale + offset)를 지금 장면 중심 기준으로 옮김.
    // 찾기에서 「지금 장면엔 없지만 같은 모형의 다른 장면엔 있는」 구조물을 그 자리에 바로 보여 주려고(사용자 2026-10-18). 장면을 바꾸면 사라짐.
    function borrow(data, ids) {
      if (!S.data || !data || data === S.data) return [];
      var want = {}; (Array.isArray(ids) ? ids : [ids]).forEach(function (x) { want[x] = 1; });
      var pick = data.parts.filter(function (p) { return (want[p.id] || (p.sid && want[p.sid])) && !S.byId['b:' + data.id + ':' + p.id]; });
      if (!pick.length) return [];
      var pos = new Int16Array(b64bytes(data.pos).buffer), ib = b64bytes(data.idx).buffer;
      var idx = data.idx32 ? new Uint32Array(ib) : new Uint16Array(ib);
      var sc = data.scale, o = data.offset || [0, 0, 0], o0 = S.data.offset || [0, 0, 0], out = [];
      pick.forEach(function (p) {
        var r = p.r, f = new Float32Array(3 * r[1]);
        for (var i = 0; i < r[1]; i++) {
          var j = r[0] + i;
          f[3 * i] = pos[3 * j] * sc[0] + o[0] - o0[0];
          f[3 * i + 1] = pos[3 * j + 1] * sc[1] + o[1] - o0[1];
          f[3 * i + 2] = pos[3 * j + 2] * sc[2] + o[2] - o0[2];
        }
        var q = Object.assign({}, p, { id: 'b:' + data.id + ':' + p.id, from: data.id, op: null, vis: 1, r: [0, r[1], 0, r[3]] });
        var m = addMesh(q, f, idx.slice(r[2], r[2] + r[3]), S.meshes.length);
        m.userData.borrowed = true;
        out.push(q.id);
      });
      applyClip();
      refresh();
      return out;
    }

    // ── 보이기 · 불투명도 · 강조 ────────────────────────────
    function effVis(m) {
      if (S.path && S.path.has(m)) return true;
      var p = m.userData.part;
      if (S.hidden.has(m)) return false;
      if (m.userData.replacedByLesion && S.lesionModelOn && S.lesionSpec) return false;
      if (S.hl.has(m) || S.riskHl.has(m)) return true;
      if (S.force.has(m)) return true;
      if (S.stageForce && S.stageForce.has(m)) return true;
      if (S.iso) return S.iso.has(m);
      var cv = S.classVis[p.cls];
      return cv == null ? m.userData.baseVis : cv;
    }
    function effOp(m) {
      if (S.path) {
        if (S.path.has(m)) return 1;
        return Math.min(0.075, S.classOp[m.userData.part.cls] ?? m.userData.baseOp);
      }
      var p = m.userData.part;
      if (m.userData.lesionOpacity != null && S.lesionModelOn && S.lesionSpec) {
        var opL = m.userData.lesionOpacity;
        if (S.classOp[p.cls] != null) opL = Math.min(opL, S.classOp[p.cls]);
        if (m.userData.corridorOp != null && S.surgicalOn && S.surgicalSpec) opL = Math.min(opL, m.userData.corridorOp);
        return opL;
      }
      if (S.hl.has(m) || S.riskHl.has(m)) return 1;
      var base = S.exterior && p.id.startsWith('wall-of-') ? 1 : m.userData.baseOp;
      var op = S.classOp[p.cls] != null ? S.classOp[p.cls] : base;
      var hasHl = S.hl.size || S.riskHl.size;
      if (S.ghost && hasHl) op = Math.min(op, 0.16);
      else if (S.dim && hasHl) op = Math.min(op, DIM_OP);   // 찾기 — 나머지를 옅게(두꺼운 근육 · 뼈에 묻혀도 찾은 것이 보이게)
      var surgStep1 = !!(S.surgicalOn && S.surgicalSpec && S.surgicalStep === 1);
      if (S.lesionMode && S.lesionMuscleFade && !surgStep1 && p.cls === 'muscle' && !S.hl.has(m) && !S.riskHl.has(m) && S.classOp.muscle == null) {
        op = Math.min(op, (S.periBoost && m.userData.nearLesion) ? 0.15 : 0.07);
      }
      if (S.lesionMode && S.periBoost && m.userData.nearLesion && (p.cls === 'artery' || p.cls === 'vein' || p.cls === 'nerve') && S.classOp[p.cls] == null && !S.ghost) {
        op = Math.max(op, 0.94);
      }
      if (m.userData.corridorOp != null && S.surgicalOn && S.surgicalSpec) {
        op = Math.min(op, m.userData.corridorOp);
      }
      return op;
    }
    var _hslTmp = { h: 0, s: 0, l: 0 };
    function applyColorStyle(col, cls, isNear) {
      var st = S.classStyle && S.classStyle[cls];
      var sat = st && st.sat != null ? st.sat : 1;
      var light = st && st.light != null ? st.light : 1;
      var hue = st && st.hue != null ? st.hue : 0;
      if (isNear && S.lesionMode && S.periBoost) {
        if (cls === 'artery' || cls === 'vein' || cls === 'nerve') {
          sat *= 1.24;
          light *= 0.90;
        } else if (cls === 'muscle') {
          sat *= 1.18;
          light *= 0.93;
        }
      }
      if (Math.abs(sat - 1) < 0.005 && Math.abs(light - 1) < 0.005 && Math.abs(hue) < 0.002) return;
      col.getHSL(_hslTmp);
      var nh = (((_hslTmp.h + hue) % 1) + 1) % 1;
      var ns = Math.max(0, Math.min(1, _hslTmp.s * sat));
      var nl = Math.max(0.05, Math.min(0.92, _hslTmp.l * light));
      col.setHSL(nh, ns, nl);
    }
    function updatePeriLesionTags() {
      var c = null, diag = 160;
      if (S.lesionSpec && findPartMesh) {
        var pm = findPartMesh(S.lesionSpec.part);
        if (pm) {
          c = anchorPointFor(pm, S.lesionSpec.rel, 0.45);
          var pbb = pm.geometry.boundingBox || (pm.geometry.computeBoundingBox(), pm.geometry.boundingBox);
          var psz = new THREE.Vector3(); pbb.getSize(psz);
          diag = psz.length();
        }
      }
      if (!c && S.hl.size) {
        var hb = boxOf(S.hl), hsz = new THREE.Vector3();
        c = new THREE.Vector3();
        hb.getCenter(c); hb.getSize(hsz);
        diag = hsz.length();
      }
      S.lesionCenterLocal = c;
      S.periRadius = Math.max(85, Math.min(180, diag * 0.55));
      S.meshes.forEach(function (m) {
        if (!c || !S.lesionMode) { m.userData.nearLesion = false; return; }
        var bb = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox);
        m.userData.nearLesion = bb ? (bb.distanceToPoint(c) <= S.periRadius) : false;
      });
    }
    var hlC = new THREE.Color(HL_COLOR), hlN = new THREE.Color('#ff3fd2'), WHITE = new THREE.Color('#ffffff');
    var lesionC = new THREE.Color(LESION_COLOR), lesionVividC = new THREE.Color('#ff4d2e'), riskC = new THREE.Color(RISK_COLOR);
    var EM_HL = new THREE.Color(HL_EMISSIVE), EM_LESION = new THREE.Color(LESION_EMISSIVE), EM_LESION_VIVID = new THREE.Color('#b91c1c');
    var EM_RISK = new THREE.Color(RISK_EMISSIVE), EM_SEL = new THREE.Color(SEL_EMISSIVE), EM_HOVER = new THREE.Color(HOVER_EMISSIVE), EM_ZERO = new THREE.Color(0, 0, 0);
    function applyRestEmissive(m) {
      if (!m || S.hl.has(m) || S.riskHl.has(m)) return;
      if (m === S.sel) m.material.emissive.copy(EM_SEL);
      else if (m === S.hover) m.material.emissive.copy(EM_HOVER);
      else m.material.emissive.copy(EM_ZERO);
    }
    function updateHighlightPulse(t) {
      var pulse = 0.35 + 0.25 * Math.sin(t * 4);
      var procHost = !!(S.lesionMode && S.lesionModelOn && S.lesionSpec);
      var emLes = S.vividLesion ? EM_LESION_VIVID : EM_LESION;
      S.hl.forEach(function (m) {
        if (procHost) {
          m.material.emissive.copy(emLes).multiplyScalar((S.vividLesion ? 0.28 : 0.18) * pulse);
        } else {
          m.material.emissive.copy(S.lesionMode ? emLes : EM_HL).multiplyScalar(pulse);
          var gm = S.glow.get(m);
          if (gm) gm.material.opacity = 0.32 + 0.3 * (0.5 + 0.5 * Math.sin(t * 4));
        }
      });
      var rScalar = pulse * 0.85;
      var rOp = 0.28 + 0.26 * (0.5 + 0.5 * Math.sin(t * 4 + 1.4));
      S.riskHl.forEach(function (m) {
        m.material.emissive.copy(EM_RISK).multiplyScalar(rScalar);
        var rgm = S.glow.get(m);
        if (rgm) rgm.material.opacity = rOp;
      });
    }
    // 찾은 구조물 위에 한 겹 더 그리는 빛 — 옅게 한 구조물(투명)보다 나중에, 찾은 구조물의 앞면에만(같은 깊이) 그려져 덮인 층을 뚫고 또렷이 보임
    function glowOf(m, colorHex) {
      var c = colorHex || (m.userData.part.cls === 'nerve' ? GLOW_N : GLOW_C);
      var gm = S.glow.get(m);
      if (!gm) {
        var gmat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5,
          depthWrite: false, depthFunc: THREE.LessEqualDepth, side: THREE.DoubleSide });
        gmat.clippingPlanes = m.material.clippingPlanes;
        gm = new THREE.Mesh(m.geometry, gmat);
        gm.renderOrder = 20; gm.raycast = function () {};
        m.add(gm); S.glow.set(m, gm);
      } else {
        gm.material.color.set(c);
      }
      return gm;
    }
    function dropGlow(m) {
      var gm = S.glow.get(m);
      if (gm) { m.remove(gm); gm.material.dispose(); S.glow.delete(m); }
    }
    function refresh() {
      var t = performance.now() / 1000;
      var pulse = 0.35 + 0.25 * Math.sin(t * 4);
      var hasHl = S.hl.size || S.riskHl.size;
      S.meshes.forEach(function (m) {
        var mat = m.material, op = effOp(m), vis = effVis(m);
        m.visible = vis && op > 0.01;
        mat.opacity = op;
        var tr = op < 0.999;
        if (mat.transparent !== tr) { mat.transparent = tr; mat.needsUpdate = true; }
        mat.depthWrite = !tr;
        m.renderOrder = tr ? 1 : 0;
        if (S.hl.has(m)) {
          var procHost = !!(S.lesionMode && S.lesionModelOn && S.lesionSpec);
          var activeLesC = S.vividLesion ? lesionVividC : lesionC;
          var activeLesEm = S.vividLesion ? '#b91c1c' : LESION_EMISSIVE;
          if (procHost) {
            if (S.glow.has(m)) dropGlow(m);
            mat.color.copy(m.userData.baseColor);
            if (m.userData.lesionOpacity == null) mat.color.lerp(activeLesC, S.vividLesion ? 0.34 : 0.22);
            mat.emissive.set(activeLesEm).multiplyScalar((S.vividLesion ? 0.28 : 0.18) * pulse);
          } else {
            var targetCol = S.lesionMode ? activeLesC : (m.userData.part.cls === 'nerve' ? hlN : hlC);
            mat.color.copy(m.userData.baseColor).lerp(targetCol, S.lesionMode ? (S.vividLesion ? 0.84 : 0.72) : 0.7);
            mat.emissive.set(S.lesionMode ? activeLesEm : HL_EMISSIVE).multiplyScalar(pulse);
            var gm = glowOf(m, S.lesionMode ? (S.vividLesion ? '#ff6a3d' : LESION_GLOW) : null);
            gm.material.opacity = 0.32 + 0.3 * (0.5 + 0.5 * Math.sin(t * 4));   // 0.32~0.62 로 맥박
          }
        } else if (S.riskHl.has(m)) {
          mat.color.copy(m.userData.baseColor);
          applyColorStyle(mat.color, m.userData.part.cls, true);
          mat.color.lerp(riskC, S.periBoost ? 0.18 : 0.75);
          mat.emissive.set(RISK_EMISSIVE).multiplyScalar(pulse * 0.85);
          var rgm = glowOf(m, RISK_GLOW);
          rgm.material.opacity = 0.28 + 0.26 * (0.5 + 0.5 * Math.sin(t * 4 + 1.4));
        } else {
          if (S.glow.has(m)) dropGlow(m);
          var cls = m.userData.part.cls;
          var near = !!m.userData.nearLesion;
          mat.color.copy(m.userData.baseColor);
          applyColorStyle(mat.color, cls, near);
          if (S.tint[cls]) mat.color.multiplyScalar(S.tint[cls]);
          if (S.ghost && hasHl) mat.color.lerp(WHITE, 0.75);   // 주변을 하얗게 — 이름 가리기 대상이 장기에 가려도 보이게(사용자 2026-10-17)
          else if (S.dim && hasHl) {
            var dw = S.lesionMode ? ((near && S.periBoost) ? (cls === 'muscle' ? 0.08 : 0.03) : (cls === 'artery' || cls === 'vein' || cls === 'nerve' ? 0.08 : 0.16)) : DIM_WHITE;
            mat.color.lerp(WHITE, dw);
          }
          if (S.path && S.path.has(m)) {
            if (m === S.pathStep) mat.color.lerp(WHITE, 0.22);
            else mat.color.multiplyScalar(0.52);
          }
          if (m === S.sel) mat.emissive.set(SEL_EMISSIVE);
          else if (m === S.hover) mat.emissive.set(HOVER_EMISSIVE);
          else mat.emissive.setRGB(0, 0, 0);
        }
        var xm = m.userData.xray;
        if (xm) {
          // 이름 가리기 강조(나머지 하얗게)일 때는 강조한 구조물만 비춤
          xm.visible = S.xray && (!S.path || S.path.has(m)) && (!((S.ghost || S.dim) && hasHl) || S.hl.has(m) || S.riskHl.has(m));
          xm.material.color.copy(mat.color);
          xm.material.opacity = XRAY_OP * Math.min(1, op) * (S.exterior ? 0.18 : 1);
        }
      });
      if (onVisChange) {
        var sig = 0, cnt = 0;
        S.meshes.forEach(function (m, k) { if (effVis(m)) { cnt++; sig = (sig * 31 + k + 1) % 2147483647; } });
        var key = cnt + ':' + sig;
        if (key !== S.visSig) { S.visSig = key; setTimeout(function () { try { onVisChange(); } catch (err) { console.error(err); } }, 0); }
      }
      S.dirty = true;
    }

    function resolve(ids) {
      var out = new Set();
      (Array.isArray(ids) ? ids : [ids]).forEach(function (id) {
        if (id == null) return;
        if (S.byId[id]) out.add(S.byId[id]);
        (S.bySid[id] || []).forEach(function (m) { out.add(m); });
      });
      return out;
    }

    function boxOf(set) {
      var b = new THREE.Box3(), tb = new THREE.Box3();
      set.forEach(function (m) { tb.copy(m.geometry.boundingBox); b.union(tb); });
      return b;
    }

    function worldBoxOf(set) {
      root.updateMatrixWorld(true);
      var b = new THREE.Box3(), tb = new THREE.Box3();
      set.forEach(function (m) {
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        tb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
        b.union(tb);
      });
      return b;
    }

    function toWorldPt(v) {
      root.updateMatrixWorld(true);
      return v.clone().applyMatrix4(root.matrixWorld);
    }

    function toWorldDir(d) {
      root.updateMatrixWorld(true);
      var q = new THREE.Quaternion();
      root.getWorldQuaternion(q);
      return d.clone().applyQuaternion(q).normalize();
    }

    var POSTURES = {
      standing: [0, 0, 0],
      supine: [-Math.PI / 2, Math.PI / 2, 0],
      lateral: [0, 0, Math.PI / 2],
      prone: [Math.PI / 2, -Math.PI / 2, 0]
    };
    function updateORTable() {
      if (S.blenderActive || S.posture === 'standing' || !S.meshes.length) {
        orTableGroup.visible = false;
        return;
      }
      var wb = worldBoxOf(new Set(S.meshes));
      if (wb.isEmpty()) { orTableGroup.visible = false; return; }
      var wc = new THREE.Vector3(), wsz = new THREE.Vector3();
      wb.getCenter(wc); wb.getSize(wsz);
      var tw = Math.max(wsz.x * 1.14, 140), td = Math.max(wsz.z * 1.25, 110);
      orPadMesh.scale.set(tw, 8, td);
      orPadMesh.position.set(wc.x, wb.min.y - 4.5, wc.z);
      orRailF.scale.set(tw, 2.2, 2.2);
      orRailF.position.set(wc.x, wb.min.y - 4.5, wc.z + td * 0.5 + 1.5);
      orRailB.scale.set(tw, 2.2, 2.2);
      orRailB.position.set(wc.x, wb.min.y - 4.5, wc.z - td * 0.5 - 1.5);
      orTableGroup.visible = true;
      S.dirty = true;
    }

    function applyPostureTransform(mode) {
      var m = POSTURES[mode] ? mode : 'standing';
      S.posture = m;
      var e = POSTURES[m];
      root.rotation.set(e[0], e[1], e[2], 'YXZ');
      root.updateMatrixWorld(true);
      updateORTable();
    }

    function fly(target, dist, dir) {
      var from = { t: controls.target.clone(), p: camera.position.clone() };
      var d = dir ? dir.clone().normalize() : camera.position.clone().sub(controls.target).normalize();
      var to = { t: target.clone(), p: target.clone().add(d.multiplyScalar(dist)) };
      S.tween = { from: from, to: to, t0: performance.now(), dur: 450 };
      S.dirty = true;
    }

    // 덜 가리는 방향 찾기 — 방향 27개 × 점 3개 광선을 한 번에 하면 큰 장면(전신)에서 1초 넘게 화면이 멈춤 →
    // 12 ms 씩 나눠 계산하고 끝나면 cb(방향). 다시 강조하거나 사용자가 돌리기 시작하면(controls start) 그만둠(2026-10-17).
    var bestJob = 0;
    function bestDirAsync(set, dist, cb, focusCenter) {
      var job = ++bestJob;
      var b = worldBoxOf(set), c = new THREE.Vector3(), sz = new THREE.Vector3();
      b.getCenter(c); b.getSize(sz);
      if (focusCenter) c.copy(focusCenter);
      var ax = sz.x >= sz.y && sz.x >= sz.z ? new THREE.Vector3(1, 0, 0) : sz.y >= sz.z ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
      var L = Math.min(26, Math.max(sz.x, sz.y, sz.z) * 0.16);
      var samples = [c.clone(), c.clone().addScaledVector(ax, L), c.clone().addScaledVector(ax, -L)];
      // 가릴 수 있는 것 = 대상 둘레 dist 안에 걸치는 부품만(광선이 그 거리까지만 감) — 전신 장면에서 1초 넘던 계산을 줄임
      var reach = dist * 1.05 + L + sz.length() / 2;
      var tmpC = new THREE.Vector3();
      var vis = S.meshes.filter(function (m) {
        if (!m.visible) return false;
        var bs = m.geometry.boundingSphere;
        tmpC.copy(bs.center).applyMatrix4(m.matrixWorld);
        return tmpC.distanceTo(c) - bs.radius < reach;
      });
      var cur = camera.position.clone().sub(controls.target).normalize();
      var dirs = [];
      if (Math.abs(cur.y) <= 0.45 && cur.lengthSq() > 1e-4) dirs.push(cur);
      [-0.10, 0.08, 0.28].forEach(function (elevY) {
        for (var ai = 0; ai < 8; ai++) {
          var ang = (ai * Math.PI) / 4;
          dirs.push(new THREE.Vector3(Math.sin(ang), elevY, Math.cos(ang)).normalize());
        }
      });
      var rc = new THREE.Raycaster(), best = null;
      function evalDir(k) {
        var d = dirs[k], score = 0;
        samples.forEach(function (s) {
          var from = s.clone().addScaledVector(d, dist);
          rc.set(from, s.clone().sub(from).normalize());
          rc.far = dist * 1.05;
          var hits = rc.intersectObjects(vis, false), seen = new Set();
          for (var i = 0; i < hits.length; i++) {
            var o = hits[i].object;
            if (isPointClipped(o, hits[i].point)) continue;   // 단면으로 잘려 안 보이는 쪽은 가리지 않음
            if (set.has(o)) break;               // 대상에 닿음 — 그 앞의 것만 센다
            if (seen.has(o)) continue;
            seen.add(o);
            var op = o.material.opacity;
            score += op > 0.5 ? 1 : (op <= 0.28 ? 0.08 : 0.25);
          }
        });
        // 같은 점수면 자연스러운 수평·전외측 시야(+Z, 낮은 |Y|)를 우대하고 절단면 직하/직상 시야를 피함
        score += 0.18 * Math.abs(d.y) - (k === 0 && dirs.length > 24 ? 0.18 : 0) - Math.max(0, d.z) * 0.14;
        if (!best || score < best.s) best = { s: score, d: d };
      }
      var k = 0;
      (function step() {
        if (job !== bestJob || S.disposed) return;
        var t0 = performance.now();
        while (k < dirs.length && performance.now() - t0 < 12) evalDir(k++);
        if (k < dirs.length) setTimeout(step, 0);
        else cb(best ? best.d : (cur.lengthSq() > 1e-4 ? cur : new THREE.Vector3(0, 0.12, 1)));
      })();
    }
    function fitDist(sphereR) {
      var fov = camera.fov * Math.PI / 180;
      var fovH = 2 * Math.atan(Math.tan(fov / 2) * camera.aspect);
      var f = Math.min(fov, fovH);
      if (!(camera.aspect > 0.15 && camera.aspect < 8)) f = fov;
      return Math.max(sphereR / Math.sin(f / 2) * 1.02, 30);
    }

    function resetView(animate) {
      if (S.blenderActive && S.blenderBox && !S.blenderBox.isEmpty()) {
        var bc = new THREE.Vector3(), bsz = new THREE.Vector3();
        S.blenderBox.getCenter(bc); S.blenderBox.getSize(bsz);
        var br = Math.max(bsz.length() / 2, 10);
        var bdir = new THREE.Vector3().fromArray(S.blenderDir || [0.18, 0.14, 0.97]).normalize();
        camera.near = Math.max(br / 200, 0.1); camera.far = br * 40 + 2000; camera.updateProjectionMatrix();
        S.autoFit = true;
        if (animate) { fly(bc, fitDist(br * 0.85), bdir); return; }
        S.tween = null;
        controls.target.copy(bc);
        camera.position.copy(bc).add(bdir.multiplyScalar(fitDist(br * 0.85)));
        camera.up.set(0, 1, 0);
        controls.update();
        S.dirty = true;
        return;
      }
      if (!S.data) return;
      root.updateMatrixWorld(true);
      var vis = new Set(S.meshes.filter(function (m) { return m.visible; }));
      if (!vis.size) vis = new Set(S.meshes);
      var vb = S.data.view && S.data.view.box;
      var b = (!S.iso && vb) ? new THREE.Box3(new THREE.Vector3(vb[0], vb[1], vb[2]), new THREE.Vector3(vb[3], vb[4], vb[5])).applyMatrix4(root.matrixWorld) : worldBoxOf(vis);
      var c = new THREE.Vector3(), sz = new THREE.Vector3();
      b.getCenter(c); b.getSize(sz);
      var r = sz.length() / 2;
      var dir = S.posture === 'standing'
        ? toWorldDir(new THREE.Vector3().fromArray((S.data.view && S.data.view.dir) || [0, 0, 1]))
        : new THREE.Vector3(0, 0.52, 0.86).normalize();
      camera.near = Math.max(r / 200, 0.5); camera.far = r * 40 + 2000; camera.updateProjectionMatrix();
      S.autoFit = true;
      if (animate) { fly(c, fitDist(r), dir); return; }
      S.tween = null;
      controls.target.copy(c);
      camera.position.copy(c).add(dir.multiplyScalar(fitDist(r)));
      camera.up.set(0, 1, 0);
      controls.update();
      S.dirty = true;
    }

    function sceneBoundingBox() {
      var bb = S.data && S.data.bbox;
      if (bb && bb.length >= 6) {
        return new THREE.Box3(new THREE.Vector3(bb[0], bb[1], bb[2]), new THREE.Vector3(bb[3], bb[4], bb[5]));
      }
      return boxOf(new Set(S.meshes));
    }
    function updateSliceGeometry() {
      if (!S.slice.axis || !S.meshes.length) {
        sliceFrame.visible = false;
        return;
      }
      var b = sceneBoundingBox();
      if (b.isEmpty()) { sliceFrame.visible = false; return; }
      var axIdx = { x: 0, y: 1, z: 2 }[S.slice.axis];
      if (axIdx == null) { sliceFrame.visible = false; return; }
      var t = Math.max(0, Math.min(1, S.slice.t == null ? 0.5 : +S.slice.t));
      var val = b.min.getComponent(axIdx) + t * (b.max.getComponent(axIdx) - b.min.getComponent(axIdx));
      var sign = S.slice.flip ? 1 : -1;
      slicePlane.normal.set(0, 0, 0);
      slicePlane.normal.setComponent(axIdx, sign);
      slicePlane.constant = sign > 0 ? -val : val;
      var c = new THREE.Vector3(), sz = new THREE.Vector3();
      b.getCenter(c); b.getSize(sz);
      c.setComponent(axIdx, val);
      sliceFrame.position.copy(c);
      if (axIdx === 0) {
        sliceFrame.scale.set(Math.max(10, sz.z * 1.06), Math.max(10, sz.y * 1.06), 1);
        sliceFrame.rotation.set(0, Math.PI * 0.5, 0);
      } else if (axIdx === 1) {
        sliceFrame.scale.set(Math.max(10, sz.x * 1.06), Math.max(10, sz.z * 1.06), 1);
        sliceFrame.rotation.set(Math.PI * 0.5, 0, 0);
      } else {
        sliceFrame.scale.set(Math.max(10, sz.x * 1.06), Math.max(10, sz.y * 1.06), 1);
        sliceFrame.rotation.set(0, 0, 0);
      }
      sliceFrame.visible = true;
    }
    function applySliceToGroup(grp) {
      var gp = (S.slice.axis && !S.slice.keepLesion) ? [slicePlane] : [];
      grp.traverse(function (n) {
        if (!n.material) return;
        if (Array.isArray(n.material)) {
          n.material.forEach(function (mt) { mt.clippingPlanes = gp; mt.needsUpdate = true; });
        } else {
          n.material.clippingPlanes = gp;
          n.material.needsUpdate = true;
        }
      });
    }
    function isPointClipped(obj, pt) {
      var isLesionObj = false, cur = obj;
      while (cur && cur !== root) {
        if (cur === lesionGroup || cur === surgicalGroup) { isLesionObj = true; break; }
        cur = cur.parent;
      }
      var src = (obj.userData && obj.userData.sourceMesh) || obj;
      if (!S.clipSusp && clipsMesh(src) && clipPlane.distanceToPoint(pt) < 0) return true;
      if (S.slice.axis && (!isLesionObj || !S.slice.keepLesion) && slicePlane.distanceToPoint(pt) < 0) return true;
      return false;
    }
    function applyClip() {
      root.updateMatrixWorld(true);
      updateSliceGeometry();
      if (S.slice.axis) slicePlane.applyMatrix4(root.matrixWorld);
      var basePlanes = [];
      if (S.clip) {
        var ax = { x: 0, y: 1, z: 2 }[S.clip.axis] || 0;
        var n = new THREE.Vector3(); n.setComponent(ax, S.clip.keep === 'pos' ? 1 : -1);
        clipPlane.normal.copy(n);
        clipPlane.constant = S.clip.keep === 'pos' ? -S.clip.value : S.clip.value;
        clipPlane.applyMatrix4(root.matrixWorld);
        if (!S.clipSusp) basePlanes = [clipPlane];   // clipSusp = 잘려 나간 쪽 구조물을 강조하는 동안만 단면을 끔
      }
      S.meshes.forEach(function (m) {
        var mp = clipsMesh(m) ? basePlanes.slice() : [];
        if (S.slice.axis) mp.push(slicePlane);
        m.material.clippingPlanes = mp; m.material.needsUpdate = true;
        if (m.userData.xray) { m.userData.xray.material.clippingPlanes = m.material.clippingPlanes; m.userData.xray.material.needsUpdate = true; }
        var gm = S.glow.get(m); if (gm) { gm.material.clippingPlanes = m.material.clippingPlanes; gm.material.needsUpdate = true; }
      });
      applySliceToGroup(lesionGroup);
      applySliceToGroup(surgicalGroup);
      S.dirty = true;
    }
    function clipsMesh(m) { return !!S.clip && (!S.clip.only || S.clip.only.indexOf(m.userData.part.cls) >= 0); }
    // 단면으로 통째로 잘려 나가는 부품인가(경계상자 꼭짓점 8개가 모두 잘리는 쪽)
    var _cb = new THREE.Box3(), _cp = new THREE.Vector3();
    function fullyClipped(m) {
      if (!S.clip || !clipsMesh(m)) return false;
      _cb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
      for (var i = 0; i < 8; i++) {
        _cp.set(i & 1 ? _cb.max.x : _cb.min.x, i & 2 ? _cb.max.y : _cb.min.y, i & 4 ? _cb.max.z : _cb.min.z);
        if (clipPlane.distanceToPoint(_cp) >= 0) return false;
      }
      return true;
    }
    // 강조할 것이 전부 잘려 나간 쪽에 있으면 그동안 단면을 끄고, 아니면 다시 켬
    function clipFor(set) {
      var off = !!S.clip && set.size > 0 && Array.from(set).every(fullyClipped);
      if (off !== S.clipSusp) { S.clipSusp = off; applyClip(); }
    }

    // ── 고르기 · 마우스 올림 ─────────────────────────────────
    var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    function pickAt(clientX, clientY) {
      var rc = cv.getBoundingClientRect();
      ndc.set(((clientX - rc.left) / rc.width) * 2 - 1, -((clientY - rc.top) / rc.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      var cand = S.meshes.filter(function (m) { return m.visible && m.material.opacity >= 0.3; });
      lesionGroup.traverse(function (ch) {
        if (ch.isMesh && ch.visible && ch.userData && ch.userData.sourceMesh) cand.push(ch);
      });
      var hits = ray.intersectObjects(cand, false);
      for (var i = 0; i < hits.length; i++) {
        var obj = hits[i].object;
        if (isPointClipped(obj, hits[i].point)) continue;
        return (obj.userData && obj.userData.sourceMesh) || obj;
      }
      return null;
    }
    function info(m) {
      var p = m.userData.part;
      return { partId: p.id, sid: p.sid || null, ko: p.ko || null, en: p.en, cls: p.cls, side: p.side || null, fma: p.fma || null };
    }
    var down = null, fingers = new Set(), moving = false, settle = 0;
    function motion() {
      moving = true;
      clearTimeout(settle);
      // 여기서 바로 건다 — 카메라가 안 움직인 포인터 이벤트가 마지막이면 다시 그리지 않아, 그리기에 맡기면 저해상도로 남는다.
      settle = setTimeout(function () { settle = 0; moving = false; S.dirty = true; }, 150);
    }
    function onDown(e) {
      hoverReq = null;
      controls.maxDistance = camera.far * 0.85;
      if (e.pointerType === 'touch') fingers.add(e.pointerId);
      controls.enableZoom = fingers.size > 0;
      down = fingers.size > 1 ? null : { x:e.clientX, y:e.clientY, t:performance.now(), id:e.pointerId };
      tip.style.display = 'none';
    }
    function releasePointer(e) {
      fingers.delete(e.pointerId);
      controls.enableZoom = fingers.size > 0;
    }
    function cancelPointer(e) { releasePointer(e); down = null; }
    function onUp(e) {
      releasePointer(e);
      if (!down || e.pointerId !== down.id) return;
      var moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      var quick = performance.now() - down.t < 600;
      down = null;
      if (moved > 7 || !quick) return;
      var now = performance.now();
      if (e.pointerType !== 'mouse' && now - lastTap < 320) { lastTap = 0; hideAt(e.clientX, e.clientY); return; }
      lastTap = now;
      var m = pickAt(e.clientX, e.clientY);
      if (!m) { S.labelEls.forEach(function (el) { el.remove(); }); S.labelEls = new Map(); S.dim = false; }
      if (selectOnPick) { S.sel = m; addLabel(m); }
      refresh();
      try { onPick(m ? info(m) : null); } catch (err) { console.error(err); }
    }
    // 두 번 누르기(더블클릭·더블탭) = 그 점으로 회전 중심을 옮기고 조금 다가감
    var lastTap = 0;
    function focusAt(clientX, clientY) {
      var rc = cv.getBoundingClientRect();
      ndc.set(((clientX - rc.left) / rc.width) * 2 - 1, -((clientY - rc.top) / rc.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      var cand = S.meshes.filter(function (m) { return m.visible && m.material.opacity >= 0.3; });
      var hits = ray.intersectObjects(cand, false);
      for (var i = 0; i < hits.length; i++) {
        if (isPointClipped(hits[i].object, hits[i].point)) continue;
        S.autoFit = false;
        fly(hits[i].point, camera.position.distanceTo(controls.target) * 0.6);
        return true;
      }
      return false;
    }
    function hideMesh(m) {
      if (!m || S.hidden.has(m)) return;
      S.hidden.add(m); S.hideStack.push(m); S.hl.delete(m); S.riskHl.delete(m);
      if (S.sel === m) S.sel = null;
      var el = S.labelEls.get(m); if (el) { el.remove(); S.labelEls.delete(m); }
      refresh();
      try { onHide(info(m), true); } catch (err) { console.error(err); }
    }
    function hideAt(clientX, clientY) {
      var m = pickAt(clientX, clientY);
      if (!m) {   // 반투명(고르기 제외) 뼈 등도 두 번 누르면 숨길 수 있게 — 뒤에 불투명한 것이 없을 때만
        var rc = cv.getBoundingClientRect();
        ndc.set(((clientX - rc.left) / rc.width) * 2 - 1, -((clientY - rc.top) / rc.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        var hits = ray.intersectObjects(S.meshes.filter(function (x) { return x.visible; }), false);
        for (var i = 0; i < hits.length; i++) { if (!isPointClipped(hits[i].object, hits[i].point)) { m = hits[i].object; break; } }
      }
      hideMesh(m);
    }
    function onDbl(e) { hideAt(e.clientX, e.clientY); }
    function onWheel(e) {
      e.preventDefault();
      var k = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
      var dy = e.deltaY * k, dx = e.deltaX * k;
      if (e.ctrlKey || e.metaKey || S.wheel === 'zoom') { zoomBy(1 / speed.wheel(e)); return; }
      if (e.shiftKey && !dx) { dx = dy; dy = 0; }
      panBy(dx * 0.0011, -dy * 0.0011);
    }
    function panBy(fx, fy) {
      motion();
      var dist = camera.position.distanceTo(controls.target);
      var h = 2 * dist * Math.tan(camera.fov * Math.PI / 360);
      var right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
      var up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
      var off = right.multiplyScalar(fx * h).add(up.multiplyScalar(fy * h));
      S.tween = null; S.autoFit = false;
      camera.position.add(off); controls.target.add(off);
      controls.update(); S.dirty = true;
    }
    function zoomBy(f) {
      var d = camera.position.clone().sub(controls.target).multiplyScalar(f);
      if (!(f > 0) || !Number.isFinite(f) || f === 1) return;
      d.clampLength(5, camera.far * 0.85);
      motion();
      S.tween = null; S.autoFit = false;
      camera.position.copy(controls.target).add(d);
      controls.update(); S.dirty = true;
    }
    function visBox() {
      var vis = new Set(S.meshes.filter(function (m) { return m.visible; }));
      return worldBoxOf(vis.size ? vis : new Set(S.meshes));
    }
    function onKey(e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      var k = e.key, st = e.shiftKey ? 0.25 : 0.08;
      if (k === 'ArrowUp') panBy(0, st); else if (k === 'ArrowDown') panBy(0, -st);
      else if (k === 'ArrowLeft') panBy(-st, 0); else if (k === 'ArrowRight') panBy(st, 0);
      else if (k === '+' || k === '=') zoomBy(1 / speed.wheel({deltaY:-100})); else if (k === '-' || k === '_') zoomBy(1 / speed.wheel({deltaY:100}));
      else return;
      e.preventDefault();
    }
    var hoverReq = null;
    function onMove(e) {
      if (down || fingers.size) { motion(); return; }
      if (e.pointerType !== 'mouse') return;
      hoverReq = { x: e.clientX, y: e.clientY };
    }
    function onLeave() {
      hoverReq = null;
      if (S.hover) { var prev = S.hover; S.hover = null; applyRestEmissive(prev); S.dirty = true; }
      tip.style.display = 'none'; cv.style.cursor = '';
    }
    function doHover(nowT) {
      if (!hoverReq) return;
      if (nowT - S.lastHoverT < 45) return;
      S.lastHoverT = nowT;
      var q = hoverReq; hoverReq = null;
      var m = pickAt(q.x, q.y);
      if (m !== S.hover) {
        var prev = S.hover;
        S.hover = m;
        applyRestEmissive(prev);
        applyRestEmissive(m);
        S.dirty = true;
      }
      cv.style.cursor = m ? 'pointer' : '';
      if (m && hoverTip) {
        var p = m.userData.part, rc = container.getBoundingClientRect();
        tip.textContent = fmtName(p.en, p.ko, p.id);
        tip.style.left = (q.x - rc.left) + 'px'; tip.style.top = (q.y - rc.top) + 'px';
        tip.style.display = 'block';
      } else tip.style.display = 'none';
    }
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('dblclick', onDbl);
    cv.addEventListener('wheel', onWheel, { passive: false });
    cv.tabIndex = 0;
    cv.addEventListener('keydown', onKey);
    cv.addEventListener('pointerenter', function () { try { cv.focus({ preventScroll: true }); } catch (e) {} });
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', cancelPointer);
    cv.addEventListener('lostpointercapture', cancelPointer);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerleave', onLeave);
    controls.addEventListener('change', function () { S.dirty = true; });
    controls.addEventListener('start', function () { S.autoFit = false; S.tween = null; S.turntable = false; bestJob++; });

    // ── 이름표 · 병변 마커 ────────────────────────────────────
    function surfacePointFor(mesh, rel) {
      var b = mesh.geometry.boundingBox;
      if (!b) { mesh.geometry.computeBoundingBox(); b = mesh.geometry.boundingBox; }
      var r = Array.isArray(rel) ? rel : [0, 0.5, 0];
      var rx = +r[0] || 0, ry = r[1] == null ? 0.5 : +r[1], rz = +r[2] || 0;
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var tx = b.min.x + (0.5 + rx) * sz.x;
      var ty = b.min.y + ry * sz.y;
      var tz = b.min.z + (0.5 + rz) * sz.z;
      var pos = mesh.geometry.getAttribute('position');
      if (!pos || !pos.count) return new THREE.Vector3(tx, ty, tz);
      var bestD = Infinity, bx = tx, by = ty, bz = tz;
      for (var i = 0; i < pos.count; i++) {
        var vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        var dx = vx - tx, dy = vy - ty, dz = vz - tz;
        var d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < bestD) { bestD = d2; bx = vx; by = vy; bz = vz; }
      }
      return new THREE.Vector3(bx, by, bz);
    }

    function setMarkers(list) {
      clearMarkers();
      if (!Array.isArray(list) || !list.length) return;
      list.forEach(function (mk) {
        if (!mk || !mk.part) return;
        var m = S.byId[mk.part] || (S.bySid[mk.part] || [])[0];
        if (!m) return;
        var pt = surfacePointFor(m, mk.rel);
        var bs = m.geometry.boundingSphere;
        var mr = Math.max(1.2, Math.min(4.2, (bs ? bs.radius : 20) * 0.048));
        var col = PIN_COLORS[mk.kind] || PIN_COLORS.lesion;
        var sg = new THREE.SphereGeometry(mr, 14, 10);
        var sm = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.78, depthTest: false });
        var core = new THREE.Mesh(sg, sm);
        core.position.copy(pt);
        core.renderOrder = 30;
        core.raycast = function () {};
        markerGroup.add(core);
        var tg = new THREE.TorusGeometry(mr * 1.55, Math.max(0.45, mr * 0.18), 8, 24);
        var tm = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.56, depthTest: false });
        var ring = new THREE.Mesh(tg, tm);
        ring.position.copy(pt);
        ring.renderOrder = 29;
        ring.raycast = function () {};
        markerGroup.add(ring);
        S.markers.push({ mk: mk, pos: pt, core: core, ring: ring });
        if (mk.pin !== false) {
          var el = document.createElement('button');
          el.type = 'button';
          el.className = 'at-pin at-pin-' + (mk.kind || 'lesion');
          el.textContent = mk.badge || '!';
          el.title = mk.label || '';
          el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:auto;transform:translate(-50%,-125%);';
          if (typeof mk.onClick === 'function') {
            el.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
            el.addEventListener('click', function (e) { e.stopPropagation(); mk.onClick(mk); });
          }
          overlay.appendChild(el);
          S.markerEls.set(mk.id || (mk.part + ':' + S.markers.length), { el: el, pos: pt });
        }
      });
      S.dirty = true;
    }

    // ── 절차적 3D 병변 · 수술 가이드 생성 ──────────────────────
    function clamp01(v) { return Math.max(0, Math.min(1, v)); }
    function findPartMesh(pid) {
      if (!pid) return null;
      return S.byId[pid] || (S.bySid[pid] || [])[0] || null;
    }
    function medianSize(sz) {
      var arr = [sz.x, sz.y, sz.z].sort(function (a, b) { return a - b; });
      return Math.max(2.5, arr[1] || arr[2] || 5);
    }
    function boxPointFor(mesh, rel) {
      var b = mesh.geometry.boundingBox;
      if (!b) { mesh.geometry.computeBoundingBox(); b = mesh.geometry.boundingBox; }
      var r = Array.isArray(rel) ? rel : [0, 0.5, 0];
      var rx = clamp01(0.5 + (+r[0] || 0));
      var ry = clamp01(r[1] == null ? 0.5 : +r[1]);
      var rz = clamp01(0.5 + (+r[2] || 0));
      var sz = new THREE.Vector3();
      b.getSize(sz);
      return new THREE.Vector3(b.min.x + rx * sz.x, b.min.y + ry * sz.y, b.min.z + rz * sz.z);
    }
    function anchorPointFor(mesh, rel, mixSurf) {
      var bp = boxPointFor(mesh, rel);
      if (!mixSurf) return bp;
      var sp = surfacePointFor(mesh, rel);
      return bp.lerp(sp, clamp01(mixSurf));
    }
    function sliceCenterFor(mesh, rel) {
      var bp = boxPointFor(mesh, rel);
      var b = mesh.geometry.boundingBox;
      if (!b) { mesh.geometry.computeBoundingBox(); b = mesh.geometry.boundingBox; }
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var pos = mesh.geometry.getAttribute('position');
      if (!pos || !pos.count) return bp;
      var longAx = sz.x >= sz.y && sz.x >= sz.z ? 0 : sz.y >= sz.z ? 1 : 2;
      var targetCoord = bp.getComponent(longAx);
      var tol = Math.max(4, sz.getComponent(longAx) * 0.08);
      var sx = 0, sy = 0, ssz = 0, cnt = 0;
      for (var i = 0; i < pos.count; i++) {
        var vc = longAx === 0 ? pos.getX(i) : longAx === 1 ? pos.getY(i) : pos.getZ(i);
        if (Math.abs(vc - targetCoord) <= tol) {
          sx += pos.getX(i); sy += pos.getY(i); ssz += pos.getZ(i); cnt++;
        }
      }
      if (cnt >= 3) return new THREE.Vector3(sx / cnt, sy / cnt, ssz / cnt);
      return anchorPointFor(mesh, rel, 0.5);
    }
    function orientToAxis(axisVec) {
      var ax = axisVec.clone();
      if (ax.lengthSq() < 1e-6) ax.set(0, 1, 0);
      ax.normalize();
      return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax);
    }
    function localVesselAxis(mesh, C) {
      var b = mesh.geometry.boundingBox;
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var win = Math.max(8, sz.length() * 0.28);
      var win2 = win * win;
      var pos = mesh.geometry.getAttribute('position');
      var f1 = C.clone(), bestD = -1;
      for (var i = 0; i < pos.count; i++) {
        var vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        var d2 = (vx - C.x) * (vx - C.x) + (vy - C.y) * (vy - C.y) + (vz - C.z) * (vz - C.z);
        if (d2 <= win2 && d2 > bestD) { bestD = d2; f1.set(vx, vy, vz); }
      }
      var f2 = C.clone(), bestD2 = -1;
      for (var j = 0; j < pos.count; j++) {
        var ux = pos.getX(j), uy = pos.getY(j), uz = pos.getZ(j);
        var dc2 = (ux - C.x) * (ux - C.x) + (uy - C.y) * (uy - C.y) + (uz - C.z) * (uz - C.z);
        if (dc2 > win2) continue;
        var df2 = (ux - f1.x) * (ux - f1.x) + (uy - f1.y) * (uy - f1.y) + (uz - f1.z) * (uz - f1.z);
        if (df2 > bestD2) { bestD2 = df2; f2.set(ux, uy, uz); }
      }
      var dir = f2.sub(f1);
      if (dir.lengthSq() > 1e-4) return dir.normalize();
      if (sz.x >= sz.y && sz.x >= sz.z) return new THREE.Vector3(1, 0, 0);
      if (sz.y >= sz.z) return new THREE.Vector3(0, 1, 0);
      return new THREE.Vector3(0, 0, 1);
    }
    function jaggedNoise(x, y, z, scale) {
      return scale * (Math.sin(x * 0.37 + y * 0.23) + 0.55 * Math.cos(z * 0.51 - x * 0.29));
    }

    function buildFractureSplit(m, spec, sev, dispSev) {
      var dSev = dispSev == null ? sev : dispSev;
      var g = m.geometry;
      var pos = g.getAttribute('position'), idx = g.getIndex();
      var triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
      if (!triCount || triCount < 4) return;
      var b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox);
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var medW = medianSize(sz);
      var P = boxPointFor(m, spec.rel);
      var N = new THREE.Vector3().fromArray(spec.normal || [0.15, 0.96, 0.15]);
      if (N.lengthSq() < 1e-6) N.set(0, 1, 0);
      N.normalize();

      var minProj = Infinity, maxProj = -Infinity;
      for (var vi = 0; vi < pos.count; vi++) {
        var pr = (pos.getX(vi) - P.x) * N.x + (pos.getY(vi) - P.y) * N.y + (pos.getZ(vi) - P.z) * N.z;
        if (pr < minProj) minProj = pr;
        if (pr > maxProj) maxProj = pr;
      }
      var span = maxProj - minProj;
      if (span > 1e-3) {
        var lo = minProj + span * 0.05, hi = maxProj - span * 0.05;
        if (0 < lo) P.addScaledVector(N, lo);
        else if (0 > hi) P.addScaledVector(N, hi);
      }

      var arrA = [], arrB = [], cutEdges = [];
      var freq = 6.0 / Math.max(4, medW);
      var runClip = function (withJitter) {
        arrA.length = 0; arrB.length = 0; cutEdges.length = 0;
        var jAmp = withJitter ? medW * 0.030 : 0;
        var dists = new Float32Array(pos.count);
        for (var i = 0; i < pos.count; i++) {
          var vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
          var jit = jAmp ? jAmp * (0.65 * Math.sin(vx * freq + vy * freq * 0.6) + 0.35 * Math.cos(vz * freq * 1.1 - vx * freq * 0.7)) : 0;
          dists[i] = (vx - P.x) * N.x + (vy - P.y) * N.y + (vz - P.z) * N.z + jit;
        }
        var getV = function (vi) { return [pos.getX(vi), pos.getY(vi), pos.getZ(vi)]; };
        var lerpV = function (a, b2, t) {
          t = Math.max(0, Math.min(1, t));
          return [a[0] + (b2[0] - a[0]) * t, a[1] + (b2[1] - a[1]) * t, a[2] + (b2[2] - a[2]) * t];
        };
        var pushTri = function (out, a, b2, c) { out.push(a[0], a[1], a[2], b2[0], b2[1], b2[2], c[0], c[1], c[2]); };
        for (var t = 0; t < triCount; t++) {
          var ia = idx ? idx.getX(3 * t) : 3 * t;
          var ib = idx ? idx.getX(3 * t + 1) : 3 * t + 1;
          var ic = idx ? idx.getX(3 * t + 2) : 3 * t + 2;
          var d0 = dists[ia], d1 = dists[ib], d2 = dists[ic];
          var s0 = d0 <= 0 ? 1 : 0, s1 = d1 <= 0 ? 1 : 0, s2 = d2 <= 0 ? 1 : 0;
          var cntA = s0 + s1 + s2;
          var v0 = getV(ia), v1 = getV(ib), v2 = getV(ic);
          if (cntA === 3) { pushTri(arrA, v0, v1, v2); continue; }
          if (cntA === 0) { pushTri(arrB, v0, v1, v2); continue; }
          var soloIsA = cntA === 1;
          var vS, dS, vP1, dP1, vP2, dP2;
          if ((soloIsA && s0) || (!soloIsA && !s0)) { vS = v0; dS = d0; vP1 = v1; dP1 = d1; vP2 = v2; dP2 = d2; }
          else if ((soloIsA && s1) || (!soloIsA && !s1)) { vS = v1; dS = d1; vP1 = v2; dP1 = d2; vP2 = v0; dP2 = d0; }
          else { vS = v2; dS = d2; vP1 = v0; dP1 = d0; vP2 = v1; dP2 = d1; }
          var i1 = lerpV(vS, vP1, dS / (dS - dP1 || 1e-6));
          var i2 = lerpV(vS, vP2, dS / (dS - dP2 || 1e-6));
          if (soloIsA) {
            pushTri(arrA, vS, i1, i2);
            pushTri(arrB, i1, vP1, vP2);
            pushTri(arrB, i1, vP2, i2);
          } else {
            pushTri(arrB, vS, i1, i2);
            pushTri(arrA, i1, vP1, vP2);
            pushTri(arrA, i1, vP2, i2);
          }
          cutEdges.push([i1, i2]);
        }
      };
      runClip(true);
      if (!arrA.length || !arrB.length) runClip(false);
      if (!arrA.length || !arrB.length) {
        var cMid = new THREE.Vector3();
        b.getCenter(cMid);
        P.copy(cMid);
        runClip(false);
      }
      if (!arrA.length || !arrB.length) return;

      var vivid = S.vividLesion !== false;
      var baseC = m.userData.baseColor.clone();
      var bruiseC = new THREE.Color(vivid ? '#ff5a1f' : '#9f1d20');
      var dispBaseC = vivid ? baseC.clone().lerp(new THREE.Color('#f59e0b'), 0.40) : baseC.clone();
      var dispBruiseC = new THREE.Color(vivid ? '#ff3b1f' : '#9f1d20');
      var tmpC = new THREE.Color();
      var band = Math.max(vivid ? 2.2 : 1.5, medW * (vivid ? 0.36 : 0.22));
      var uvScale = Math.max(4, medW * 0.75);

      function makeFragGeo(flatPos, centerShift, fBase, eCol) {
        var fg = new THREE.BufferGeometry();
        var nV = flatPos.length / 3;
        var pArr = new Float32Array(flatPos.length), cArr = new Float32Array(flatPos.length), uArr = new Float32Array(nV * 2);
        var expPow = vivid ? 1.35 : 2.0, minW = vivid ? 0.24 : 0.18, maxB = vivid ? 0.88 : 0.80;
        for (var k = 0; k < nV; k++) {
          var x = flatPos[3 * k], y = flatPos[3 * k + 1], z = flatPos[3 * k + 2];
          pArr[3 * k] = x - centerShift.x;
          pArr[3 * k + 1] = y - centerShift.y;
          pArr[3 * k + 2] = z - centerShift.z;
          uArr[2 * k] = (x + z) / uvScale;
          uArr[2 * k + 1] = y / uvScale;
          var dist = Math.abs((x - P.x) * N.x + (y - P.y) * N.y + (z - P.z) * N.z);
          var w = Math.max(0, 1 - dist / band);
          w = Math.pow(w, expPow) * (minW + (1 - minW) * sev);
          tmpC.copy(fBase).lerp(eCol, Math.min(maxB, w));
          cArr[3 * k] = tmpC.r; cArr[3 * k + 1] = tmpC.g; cArr[3 * k + 2] = tmpC.b;
        }
        fg.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
        fg.setAttribute('color', new THREE.BufferAttribute(cArr, 3));
        fg.setAttribute('uv', new THREE.BufferAttribute(uArr, 2));
        fg.computeVertexNormals();
        fg.computeBoundingBox();
        fg.computeBoundingSphere();
        return fg;
      }

      var fragMatA = new THREE.MeshStandardMaterial({
        color: 0xffffff, vertexColors: true, bumpMap: TEX.boneBump, bumpScale: 0.35,
        roughness: 0.58, metalness: 0.04, side: THREE.DoubleSide
      });
      var fragA = new THREE.Mesh(makeFragGeo(arrA, new THREE.Vector3(0, 0, 0), baseC, bruiseC), fragMatA);
      fragA.userData.sourceMesh = m;
      lesionGroup.add(fragA);

      var fragBWrap = new THREE.Group();
      var fragMatB = fragMatA.clone();
      if (vivid) { fragMatB.emissive.set('#7c2d12'); fragMatB.emissiveIntensity = 0.22; }
      var fragB = new THREE.Mesh(makeFragGeo(arrB, P, dispBaseC, dispBruiseC), fragMatB);
      fragB.userData.sourceMesh = m;
      fragBWrap.add(fragB);

      // Actual bone cross-section cap (ivory cortical rim + spongy trabecular marrow core) from cutEdges
      var cutC = new THREE.Vector3();
      if (cutEdges.length) {
        cutEdges.forEach(function (e) { cutC.x += e[0][0] + e[1][0]; cutC.y += e[0][1] + e[1][1]; cutC.z += e[0][2] + e[1][2]; });
        cutC.divideScalar(cutEdges.length * 2);
      } else {
        cutC.copy(P);
      }
      m.userData.lastCutCenter = cutC.clone();
      var refV = Math.abs(N.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      var axU = new THREE.Vector3().crossVectors(refV, N).normalize();
      var axV = new THREE.Vector3().crossVectors(N, axU).normalize();
      var capUv = Math.max(3, medW * 0.55);

      function addCutFace(targetGroup, centerShift, outSign) {
        if (!cutEdges.length) return;
        var rimPos = [], rimUv = [], corPos = [], corUv = [];
        var cRec = [
          cutC.x - centerShift.x - N.x * outSign * medW * 0.022,
          cutC.y - centerShift.y - N.y * outSign * medW * 0.022,
          cutC.z - centerShift.z - N.z * outSign * medW * 0.022
        ];
        var uvOf = function (pt) {
          var dx = pt[0] + centerShift.x - cutC.x, dy = pt[1] + centerShift.y - cutC.y, dz = pt[2] + centerShift.z - cutC.z;
          return [0.5 + (dx * axU.x + dy * axU.y + dz * axU.z) / capUv, 0.5 + (dx * axV.x + dy * axV.y + dz * axV.z) / capUv];
        };
        var pushV = function (pa, ua, pt) { pa.push(pt[0], pt[1], pt[2]); var u = uvOf(pt); ua.push(u[0], u[1]); };
        for (var ei = 0; ei < cutEdges.length; ei++) {
          var p0 = cutEdges[ei][0], p1 = cutEdges[ei][1];
          var o0 = [p0[0] - centerShift.x, p0[1] - centerShift.y, p0[2] - centerShift.z];
          var o1 = [p1[0] - centerShift.x, p1[1] - centerShift.y, p1[2] - centerShift.z];
          var i0 = [o0[0] + (cRec[0] - o0[0]) * 0.24, o0[1] + (cRec[1] - o0[1]) * 0.24, o0[2] + (cRec[2] - o0[2]) * 0.24];
          var i1 = [o1[0] + (cRec[0] - o1[0]) * 0.24, o1[1] + (cRec[1] - o1[1]) * 0.24, o1[2] + (cRec[2] - o1[2]) * 0.24];
          pushV(rimPos, rimUv, o0); pushV(rimPos, rimUv, o1); pushV(rimPos, rimUv, i1);
          pushV(rimPos, rimUv, o0); pushV(rimPos, rimUv, i1); pushV(rimPos, rimUv, i0);
          pushV(corPos, corUv, i0); pushV(corPos, corUv, i1); pushV(corPos, corUv, cRec);
        }
        var rg = new THREE.BufferGeometry();
        rg.setAttribute('position', new THREE.Float32BufferAttribute(rimPos, 3));
        rg.setAttribute('uv', new THREE.Float32BufferAttribute(rimUv, 2));
        rg.computeVertexNormals();
        var rimMesh = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({
          color: vivid ? baseC.clone().lerp(new THREE.Color('#fb923c'), 0.65) : baseC.clone().lerp(new THREE.Color('#efe6d2'), 0.45),
          emissive: vivid ? new THREE.Color('#9a3412') : new THREE.Color(0x000000), emissiveIntensity: vivid ? 0.22 : 0,
          bumpMap: TEX.boneBump, bumpScale: 0.28, roughness: 0.54, metalness: 0.04, side: THREE.DoubleSide
        }));
        rimMesh.userData.sourceMesh = m;
        targetGroup.add(rimMesh);

        var cg = new THREE.BufferGeometry();
        cg.setAttribute('position', new THREE.Float32BufferAttribute(corPos, 3));
        cg.setAttribute('uv', new THREE.Float32BufferAttribute(corUv, 2));
        cg.computeVertexNormals();
        var corMesh = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({
          map: TEX.marrowColor, bumpMap: TEX.marrowBump, bumpScale: 0.45,
          emissive: vivid ? new THREE.Color('#991b1b') : new THREE.Color(0x000000), emissiveIntensity: vivid ? 0.42 : 0,
          roughness: 0.78, metalness: 0.02, side: THREE.DoubleSide
        }));
        corMesh.userData.sourceMesh = m;
        targetGroup.add(corMesh);

        if (vivid && cutEdges.length) {
          var glowPos = [];
          var rw = Math.max(0.32, Math.min(2.2, medW * 0.030));
          var eDir = new THREE.Vector3(), b2 = new THREE.Vector3();
          var pushQ = function (a, b3, c2, d2) {
            glowPos.push(a[0], a[1], a[2], b3[0], b3[1], b3[2], c2[0], c2[1], c2[2]);
            glowPos.push(a[0], a[1], a[2], c2[0], c2[1], c2[2], d2[0], d2[1], d2[2]);
          };
          for (var gi = 0; gi < cutEdges.length; gi++) {
            var ep0 = cutEdges[gi][0], ep1 = cutEdges[gi][1];
            var q0 = [ep0[0] - centerShift.x, ep0[1] - centerShift.y, ep0[2] - centerShift.z];
            var q1 = [ep1[0] - centerShift.x, ep1[1] - centerShift.y, ep1[2] - centerShift.z];
            eDir.set(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]);
            if (eDir.lengthSq() < 1e-6) continue;
            eDir.normalize();
            b2.crossVectors(eDir, N);
            if (b2.lengthSq() < 1e-6) b2.crossVectors(eDir, axU);
            if (b2.lengthSq() < 1e-6) continue;
            b2.normalize();
            var offs = [
              [N.x * rw, N.y * rw, N.z * rw],
              [b2.x * rw, b2.y * rw, b2.z * rw],
              [-N.x * rw, -N.y * rw, -N.z * rw],
              [-b2.x * rw, -b2.y * rw, -b2.z * rw]
            ];
            for (var oi = 0; oi < 4; oi++) {
              var oa = offs[oi], ob = offs[(oi + 1) % 4];
              pushQ(
                [q0[0] + oa[0], q0[1] + oa[1], q0[2] + oa[2]],
                [q1[0] + oa[0], q1[1] + oa[1], q1[2] + oa[2]],
                [q1[0] + ob[0], q1[1] + ob[1], q1[2] + ob[2]],
                [q0[0] + ob[0], q0[1] + ob[1], q0[2] + ob[2]]
              );
            }
          }
          if (glowPos.length) {
            var gg = new THREE.BufferGeometry();
            gg.setAttribute('position', new THREE.Float32BufferAttribute(glowPos, 3));
            gg.computeVertexNormals();
            var gMesh = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({
              color: '#ff5a1f', emissive: '#ff3b00', emissiveIntensity: 0.90,
              roughness: 0.26, metalness: 0.05, side: THREE.DoubleSide
            }));
            gMesh.raycast = function () {};
            targetGroup.add(gMesh);
          }
        }
      }

      addCutFace(lesionGroup, new THREE.Vector3(0, 0, 0), 1);
      addCutFace(fragBWrap, P, -1);

      var disp = new THREE.Vector3().fromArray(spec.displacement || [0.15, -0.04, 0.1]).multiplyScalar(medW * dSev);
      disp.addScaledVector(N, medW * (dSev < 0.25 ? 0.04 : 0.14) * dSev);
      fragBWrap.position.copy(P).add(disp);
      var ang = spec.angulation || [0, 0, 0];
      var d2r = Math.PI / 180;
      fragBWrap.rotation.set((ang[0] || 0) * dSev * d2r, (ang[1] || 0) * dSev * d2r, (ang[2] || 0) * dSev * d2r);
      lesionGroup.add(fragBWrap);

      if (dSev > 0.15) {
        var splMat = new THREE.MeshStandardMaterial({
          color: vivid ? baseC.clone().lerp(new THREE.Color('#fb923c'), 0.55) : baseC.clone().lerp(new THREE.Color('#d6c6a8'), 0.35),
          emissive: vivid ? new THREE.Color('#9a3412') : new THREE.Color(0x000000), emissiveIntensity: vivid ? 0.25 : 0,
          bumpMap: TEX.boneBump, bumpScale: 0.25, roughness: 0.58, metalness: 0.03
        });
        for (var si = 0; si < 4; si++) {
          var sr = Math.max(0.7, medW * (0.045 + (si % 2) * 0.025) * dSev);
          var spMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(sr, 0), splMat);
          var angle = si * 1.65;
          spMesh.position.copy(cutC).addScaledVector(disp, 0.45).addScaledVector(axU, Math.cos(angle) * medW * 0.22).addScaledVector(axV, Math.sin(angle) * medW * 0.22);
          spMesh.scale.set(1.5, 0.55, 0.9);
          spMesh.rotation.set(si * 0.8, si * 1.2, si * 0.5);
          spMesh.raycast = function () {};
          lesionGroup.add(spMesh);
        }
        var hem = new THREE.Mesh(
          new THREE.SphereGeometry(Math.max(1.2, medW * 0.24 * dSev), 14, 10),
          new THREE.MeshStandardMaterial({
            color: vivid ? '#ff3b30' : '#6b0f1a',
            emissive: vivid ? new THREE.Color('#991b1b') : new THREE.Color(0x000000), emissiveIntensity: vivid ? 0.40 : 0,
            roughness: 0.28, metalness: 0.02, transparent: true, opacity: (vivid ? 0.30 : 0.34) * dSev, depthWrite: false
          })
        );
        hem.position.copy(cutC).addScaledVector(disp, 0.48);
        hem.scale.set(1.1, 0.52, 1.1);
        hem.quaternion.copy(orientToAxis(N));
        hem.raycast = function () {};
        lesionGroup.add(hem);
      }
      m.userData.replacedByLesion = true;
    }

    function buildFractureBuckle(m, spec, sev) {
      var vivid = S.vividLesion !== false;
      var g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      var pos = g.getAttribute('position');
      var b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox);
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var medW = medianSize(sz);
      var P = boxPointFor(m, spec.rel);
      var axis = sz.y >= sz.x && sz.y >= sz.z ? new THREE.Vector3(0, 1, 0) : sz.x >= sz.z ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
      var band = medW * (vivid ? 0.68 : 0.55);
      var bulge = (spec.bulge || 0.28) * medW * sev;
      var baseC = m.userData.baseColor.clone(), bruiseC = new THREE.Color(vivid ? '#ff4d1a' : '#c2272d'), tmpC = new THREE.Color();
      var cArr = new Float32Array(pos.count * 3);
      var radial = new THREE.Vector3(), dv = new THREE.Vector3();
      for (var i = 0; i < pos.count; i++) {
        dv.set(pos.getX(i) - P.x, pos.getY(i) - P.y, pos.getZ(i) - P.z);
        var dist = dv.length();
        var w = dist < band ? Math.cos((dist / band) * Math.PI * 0.5) : 0;
        w = w * w;
        if (w > 0.001) {
          var proj = dv.dot(axis);
          radial.copy(dv).addScaledVector(axis, -proj);
          if (radial.lengthSq() > 1e-6) radial.normalize();
          if (spec.style === 'compression') dv.addScaledVector(axis, -proj * 0.28 * w * sev);
          dv.addScaledVector(radial, w * bulge);
          pos.setXYZ(i, P.x + dv.x, P.y + dv.y, P.z + dv.z);
        }
        tmpC.copy(baseC).lerp(bruiseC, Math.min(vivid ? 0.90 : 0.80, w * (0.22 + 0.78 * sev)));
        cArr[3 * i] = tmpC.r; cArr[3 * i + 1] = tmpC.g; cArr[3 * i + 2] = tmpC.b;
      }
      g.setAttribute('color', new THREE.BufferAttribute(cArr, 3));
      g.computeVertexNormals();
      g.computeBoundingBox();
      g.computeBoundingSphere();
      var bm = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
        color: 0xffffff, vertexColors: true, bumpMap: TEX.boneBump, bumpScale: 0.30,
        emissive: vivid ? new THREE.Color('#7c2d12') : new THREE.Color(0x000000), emissiveIntensity: vivid ? 0.24 : 0,
        roughness: 0.56, metalness: 0.04, side: THREE.DoubleSide
      }));
      bm.userData.sourceMesh = m;
      lesionGroup.add(bm);
      if (vivid && sev > 0.12) {
        var collar = new THREE.Mesh(
          new THREE.TorusGeometry(Math.max(2.0, medW * 0.38), Math.max(0.45, Math.min(2.2, medW * 0.042)), 8, 28),
          new THREE.MeshStandardMaterial({ color: '#ff5a1f', emissive: '#ff3b00', emissiveIntensity: 0.85, transparent: true, opacity: 0.84 * sev })
        );
        collar.position.copy(P);
        collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis);
        collar.raycast = function () {};
        lesionGroup.add(collar);
      }
      m.userData.replacedByLesion = true;
    }

    function buildDislocation(m, spec, sev) {
      var vivid = S.vividLesion !== false;
      var b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox);
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var P = boxPointFor(m, spec.rel);
      var ghostMat = new THREE.MeshPhongMaterial({ color: vivid ? '#38bdf8' : '#94a3b8', transparent: true, opacity: vivid ? 0.30 : 0.22, depthWrite: false, side: THREE.DoubleSide });
      var ghost = new THREE.Mesh(m.geometry.clone(), ghostMat);
      ghost.raycast = function () {};
      lesionGroup.add(ghost);

      var g2 = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      var pos = g2.getAttribute('position');
      var medW = medianSize(sz);
      var baseC = m.userData.baseColor.clone();
      var tintBase = vivid ? baseC.clone().lerp(new THREE.Color('#f97316'), 0.42) : baseC;
      var redC = new THREE.Color(vivid ? '#ff3b1f' : '#cf2e2e'), tmpC = new THREE.Color();
      var cArr = new Float32Array(pos.count * 3);
      for (var i = 0; i < pos.count; i++) {
        var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        pos.setXYZ(i, x - P.x, y - P.y, z - P.z);
        var d = Math.hypot(x - P.x, y - P.y, z - P.z);
        var w = Math.max(0, 1 - d / (medW * 0.9));
        tmpC.copy(tintBase).lerp(redC, w * (vivid ? 0.78 : 0.55) * sev);
        cArr[3 * i] = tmpC.r; cArr[3 * i + 1] = tmpC.g; cArr[3 * i + 2] = tmpC.b;
      }
      g2.setAttribute('color', new THREE.BufferAttribute(cArr, 3));
      g2.computeBoundingBox();
      g2.computeBoundingSphere();

      var wrap = new THREE.Group();
      var dm = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({
        color: 0xffffff, vertexColors: true,
        emissive: vivid ? new THREE.Color('#7c2d12') : new THREE.Color(0x000000), emissiveIntensity: vivid ? 0.22 : 0,
        roughness: 0.54, metalness: 0.04, side: THREE.DoubleSide
      }));
      dm.userData.sourceMesh = m;
      wrap.add(dm);

      var offArr = spec.offset || [0.16, 0.12, -0.22];
      var off = new THREE.Vector3((offArr[0] || 0) * sz.x * sev, (offArr[1] || 0) * sz.y * sev, (offArr[2] || 0) * sz.z * sev);
      wrap.position.copy(P).add(off);
      var rot = spec.rotation || [0, 0, 0];
      var d2r = Math.PI / 180;
      wrap.rotation.set((rot[0] || 0) * sev * d2r, (rot[1] || 0) * sev * d2r, (rot[2] || 0) * sev * d2r);
      lesionGroup.add(wrap);

      if (off.length() > 1.5) {
        var len = off.length();
        var shR = Math.max(0.9, medW * 0.06);
        var aMat = new THREE.MeshBasicMaterial({ color: vivid ? '#ff5a1f' : '#ff3b30', transparent: true, opacity: vivid ? 0.94 : 0.85 });
        var arrow = new THREE.Group();
        var shaft = new THREE.Mesh(new THREE.CylinderGeometry(shR, shR, Math.max(1, len - shR * 3), 10), aMat);
        shaft.position.set(0, len * 0.45, 0);
        var cone = new THREE.Mesh(new THREE.ConeGeometry(shR * 2.2, shR * 4.2, 12), aMat);
        cone.position.set(0, len * 0.9, 0);
        arrow.add(shaft); arrow.add(cone);
        arrow.position.copy(P);
        arrow.quaternion.copy(orientToAxis(off));
        arrow.traverse(function (ch) { ch.raycast = function () {}; });
        lesionGroup.add(arrow);
      }
      m.userData.replacedByLesion = true;
    }

    function buildTumorMass(m, spec, sev) {
      var vivid = S.vividLesion !== false;
      var b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox);
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var medW = medianSize(sz);
      var C = anchorPointFor(m, spec.rel, spec.translucentHost ? 0.35 : 0.72);
      var rBase = Math.max(2.0, medW * (spec.radius || 0.28) * (0.25 + 0.75 * sev));
      var mg = new THREE.IcosahedronGeometry(rBase, 4);
      var pos = mg.getAttribute('position');
      var cArr = new Float32Array(pos.count * 3);
      var style = spec.style || 'lobulated';
      var cHot = new THREE.Color(vivid ? (style === 'cystic' ? '#f59e0b' : style === 'necrotic' ? '#7e22ce' : '#ff1f71') : (style === 'cystic' ? '#ea580c' : style === 'necrotic' ? '#881337' : '#d91e36'));
      var cRim = new THREE.Color(vivid ? (style === 'cystic' ? '#fde047' : style === 'necrotic' ? '#ff2d78' : '#ff7b00') : (style === 'cystic' ? '#facc15' : style === 'necrotic' ? '#4c0519' : '#f43f5e'));
      var tmpC = new THREE.Color();
      for (var i = 0; i < pos.count; i++) {
        var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        var len = Math.hypot(x, y, z) || 1;
        var nx = x / len, ny = y / len, nz = z / len;
        var disp = 1;
        if (style === 'spiculated') disp = 1 + 0.26 * Math.sin(7 * nx) * Math.cos(7 * ny) + 0.16 * Math.sin(13 * nz + 4 * nx);
        else if (style === 'necrotic') disp = 1 + 0.20 * Math.sin(4 * nx) * Math.cos(4 * ny) + 0.10 * Math.cos(9 * nz);
        else if (style === 'cystic') disp = 1 + 0.07 * Math.sin(3 * nx) * Math.cos(3 * ny);
        else disp = 1 + 0.17 * (Math.sin(4 * nx) * Math.sin(4 * ny) + 0.6 * Math.cos(5 * nz));
        pos.setXYZ(i, x * disp, y * disp, z * disp);
        tmpC.copy(cHot).lerp(cRim, clamp01(0.5 + (disp - 1) * 2.2));
        cArr[3 * i] = tmpC.r; cArr[3 * i + 1] = tmpC.g; cArr[3 * i + 2] = tmpC.b;
      }
      mg.setAttribute('color', new THREE.BufferAttribute(cArr, 3));
      mg.computeVertexNormals();
      var tEmiss = vivid ? (style === 'cystic' ? '#b45309' : style === 'necrotic' ? '#6b21a8' : '#be123c') : '#000000';
      var mass = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({
        color: 0xffffff, vertexColors: true, bumpMap: TEX.tumorBump, bumpScale: 0.38,
        emissive: new THREE.Color(tEmiss), emissiveIntensity: vivid ? (style === 'necrotic' ? 0.42 : 0.38) : 0,
        roughness: style === 'cystic' ? 0.28 : 0.46, metalness: 0.04, side: THREE.DoubleSide
      }));
      mass.position.copy(C);
      mass.userData.sourceMesh = m;
      lesionGroup.add(mass);

      if (sev > 0.25) {
        var neoMat = new THREE.MeshStandardMaterial({
          color: vivid ? '#ff2d78' : '#7f1d1d',
          emissive: vivid ? '#9d174d' : '#450a0a', emissiveIntensity: vivid ? 0.48 : 0.25, roughness: 0.38
        });
        for (var vi = 0; vi < 3; vi++) {
          var pts = [];
          for (var s = 0; s <= 6; s++) {
            var phi = (vi * 2.09) + s * 0.42;
            var th = 0.55 + 0.9 * (s / 6);
            var sr = rBase * 1.12;
            pts.push(new THREE.Vector3(C.x + sr * Math.sin(th) * Math.cos(phi), C.y + sr * Math.cos(th), C.z + sr * Math.sin(th) * Math.sin(phi)));
          }
          var vessel = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, Math.max(0.32, rBase * 0.042), 6, false), neoMat);
          vessel.raycast = function () {};
          lesionGroup.add(vessel);
        }
      }

      if (spec.edema && sev > 0.15) {
        var halo = new THREE.Mesh(
          new THREE.IcosahedronGeometry(rBase * 1.38, 2),
          new THREE.MeshBasicMaterial({ color: vivid ? '#f472b6' : '#fb7185', transparent: true, opacity: (vivid ? 0.18 : 0.14) * sev, depthWrite: false, side: THREE.DoubleSide })
        );
        halo.position.copy(C);
        halo.raycast = function () {};
        lesionGroup.add(halo);
      }
      if (spec.translucentHost) m.userData.lesionOpacity = vivid ? 0.48 : 0.52;
    }

    function buildVascularLesion(m, spec, sev) {
      var vivid = S.vividLesion !== false;
      var b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox);
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var medW = medianSize(sz);
      var C = boxPointFor(m, spec.rel);
      var style = spec.style || 'thrombus';
      var ax = localVesselAxis(m, C);
      var qAx = orientToAxis(ax);

      if (style === 'aneurysm') {
        var g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        var pos = g.getAttribute('position');
        var band = medW * 1.1;
        var baseC = m.userData.baseColor.clone(), anC = new THREE.Color(vivid ? '#ff2d78' : '#be123c'), tmpC = new THREE.Color();
        var cArr = new Float32Array(pos.count * 3), dv = new THREE.Vector3();
        for (var i = 0; i < pos.count; i++) {
          dv.set(pos.getX(i) - C.x, pos.getY(i) - C.y, pos.getZ(i) - C.z);
          var d = dv.length();
          var w = d < band ? Math.cos((d / band) * Math.PI * 0.5) : 0;
          w = w * w;
          if (w > 0.001) {
            dv.multiplyScalar(1 + 1.1 * sev * w);
            pos.setXYZ(i, C.x + dv.x, C.y + dv.y, C.z + dv.z);
          }
          tmpC.copy(baseC).lerp(anC, Math.min(0.88, w * (0.28 + 0.72 * sev)));
          cArr[3 * i] = tmpC.r; cArr[3 * i + 1] = tmpC.g; cArr[3 * i + 2] = tmpC.b;
        }
        g.setAttribute('color', new THREE.BufferAttribute(cArr, 3));
        g.computeVertexNormals();
        g.computeBoundingBox();
        var anMesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
          color: 0xffffff, vertexColors: true,
          emissive: vivid ? new THREE.Color('#881337') : new THREE.Color(0x000000), emissiveIntensity: vivid ? 0.28 : 0,
          roughness: 0.40, metalness: 0.04, side: THREE.DoubleSide
        }));
        anMesh.userData.sourceMesh = m;
        lesionGroup.add(anMesh);
        m.userData.replacedByLesion = true;
        return;
      }

      var r = Math.max(1.8, medW * (spec.radius || 0.36) * (0.35 + 0.65 * sev));
      var len = Math.max(r * 2.2, medW * (spec.length || 0.8) * 1.6);
      m.userData.lesionOpacity = vivid ? 0.34 : 0.40;

      if (style === 'dissection') {
        var cuff = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 1.45, r * 1.45, len, 20, 4, true),
          new THREE.MeshPhongMaterial({ color: vivid ? '#ff2d78' : '#991b1b', transparent: true, opacity: (vivid ? 0.38 : 0.34) * sev, depthWrite: false, side: THREE.DoubleSide })
        );
        cuff.position.copy(C);
        cuff.quaternion.copy(qAx);
        cuff.raycast = function () {};
        lesionGroup.add(cuff);

        var flap = new THREE.Mesh(
          new THREE.PlaneGeometry(r * 1.95, len * 0.94, 2, 10),
          new THREE.MeshStandardMaterial({ color: vivid ? '#ff7a00' : '#ef4444', emissive: vivid ? '#ea580c' : '#7f1d1d', emissiveIntensity: vivid ? 0.55 : 0.30, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
        );
        var fp = flap.geometry.getAttribute('position');
        for (var fi = 0; fi < fp.count; fi++) {
          var fy = fp.getY(fi);
          fp.setZ(fi, r * 0.28 * Math.sin((fy / Math.max(1, len)) * Math.PI * 2));
        }
        flap.geometry.computeVertexNormals();
        flap.position.copy(C);
        flap.quaternion.copy(qAx);
        flap.userData.sourceMesh = m;
        lesionGroup.add(flap);
        return;
      }

      // thrombus: 다엽 혈전 덩이 (고대비 주황-황금색으로 동맥/정맥 내부에서도 선명히 구분)
      var clotOffsets = [-len * 0.25, 0, len * 0.25];
      clotOffsets.forEach(function (offD, k) {
        var cg = new THREE.IcosahedronGeometry(r * (k === 1 ? 1.0 : 0.78), 2);
        var cp = cg.getAttribute('position');
        for (var ci = 0; ci < cp.count; ci++) {
          var vx = cp.getX(ci), vy = cp.getY(ci), vz = cp.getZ(ci);
          var f = 1 + 0.2 * Math.sin(5 * vx + k);
          cp.setXYZ(ci, vx * f, vy * 1.35 * f, vz * f);
        }
        cg.computeVertexNormals();
        var clotMat = vivid
          ? new THREE.MeshStandardMaterial({ color: k === 1 ? '#ff7a00' : '#facc15', emissive: '#c2410c', emissiveIntensity: 0.48, roughness: 0.36, metalness: 0.05 })
          : new THREE.MeshPhongMaterial({ color: k === 1 ? '#7f1d1d' : '#991b1b', specular: 0x220808, shininess: 18 });
        var clot = new THREE.Mesh(cg, clotMat);
        clot.position.copy(C).addScaledVector(ax, offD);
        clot.quaternion.copy(qAx);
        clot.userData.sourceMesh = m;
        lesionGroup.add(clot);
      });
    }

    function buildHerniation(m, spec, sev) {
      var vivid = S.vividLesion !== false;
      var g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.computeBoundingBox();
      var b = g.boundingBox;
      var sz = new THREE.Vector3();
      var Cdisc = new THREE.Vector3();
      b.getSize(sz);
      b.getCenter(Cdisc);
      var medW = medianSize(sz);

      // Measure real anatomical disc plane tilt (L5-S1 lordosis slope) from midline anterior/posterior vertices
      var basePos = g.getAttribute('position');
      var antY = 0, antZ = 0, antN = 0, postY = 0, postZ = 0, postN = 0;
      for (var mi = 0; mi < basePos.count; mi++) {
        var mvx = basePos.getX(mi), mvy = basePos.getY(mi), mvz = basePos.getZ(mi);
        if (Math.abs(mvx - Cdisc.x) < sz.x * 0.22) {
          if (mvz > Cdisc.z + sz.z * 0.22) { antY += mvy; antZ += mvz; antN++; }
          else if (mvz < Cdisc.z - sz.z * 0.22) { postY += mvy; postZ += mvz; postN++; }
        }
      }
      var tilt = (antN >= 3 && postN >= 3)
        ? Math.atan2((antY / antN) - (postY / postN), Math.max(1, (antZ / antN) - (postZ / postN)))
        : 0;
      var discRight = new THREE.Vector3(1, 0, 0);
      var discAnt = new THREE.Vector3(0, Math.sin(tilt), Math.cos(tilt)).normalize();
      var discUp = new THREE.Vector3(0, Math.cos(tilt), -Math.sin(tilt)).normalize();

      // Compute tight half-extents & actual posterior midline arc inside the tilted disc frame
      var minLx = Infinity, maxLx = -Infinity, minLy = Infinity, maxLy = -Infinity, minLz = Infinity, maxLz = -Infinity;
      for (var ei = 0; ei < basePos.count; ei++) {
        var ex = basePos.getX(ei) - Cdisc.x, ey = basePos.getY(ei) - Cdisc.y, ez = basePos.getZ(ei) - Cdisc.z;
        var elx = ex;
        var ely = ey * discUp.y + ez * discUp.z;
        var elz = ey * discAnt.y + ez * discAnt.z;
        if (elx < minLx) minLx = elx; if (elx > maxLx) maxLx = elx;
        if (ely < minLy) minLy = ely; if (ely > maxLy) maxLy = ely;
        if (elz < minLz) minLz = elz; if (elz > maxLz) maxLz = elz;
      }
      var rxHalf = Math.max(2, (maxLx - minLx) * 0.5);
      var ryHalf = Math.max(1.5, (maxLy - minLy) * 0.5);
      var rzHalf = Math.max(2, (maxLz - minLz) * 0.5);
      var cenLx = 0.5 * (minLx + maxLx), cenLy = 0.5 * (minLy + maxLy), cenLz = 0.5 * (minLz + maxLz);
      var Cplane = Cdisc.clone()
        .addScaledVector(discRight, cenLx)
        .addScaledVector(discUp, cenLy)
        .addScaledVector(discAnt, cenLz);

      var hRaw = new THREE.Vector3().fromArray(spec.offset || [0.22, -0.05, -0.45]);
      var hPlX = hRaw.x;
      var hPlZ = hRaw.y * discAnt.y + hRaw.z * discAnt.z;
      if (Math.hypot(hPlX, hPlZ) < 1e-4) { hPlX = 0.35; hPlZ = -0.94; }
      var hPlLen = Math.hypot(hPlX, hPlZ);
      hPlX /= hPlLen; hPlZ /= hPlLen;
      var hDirWorld = discRight.clone().multiplyScalar(hPlX).addScaledVector(discAnt, hPlZ).normalize();
      var perpWorld = new THREE.Vector3().crossVectors(discUp, hDirWorld).normalize();

      var bulgeK = clamp01(sev / 0.32);
      var protrK = clamp01((sev - 0.30) / 0.32);
      var extrK = clamp01((sev - 0.60) / 0.25);
      var seqK = clamp01((sev - 0.84) / 0.16);
      var tearW = clamp01((sev - 0.24) / 0.32);

      // 1. Deform real Annulus Fibrosus + Endplate rim mesh: rounded rim shoulder, axial collapse along discUp, posterolateral bulge restrained at midline PLL
      var pos = g.getAttribute('position');
      var baseC = (m.userData.baseColor || new THREE.Color('#d6cfc0')).clone();
      var endplateC = new THREE.Color(vivid ? '#cfe4f7' : '#dce6ee');
      var junctionC = new THREE.Color(vivid ? '#b8cde0' : '#c7cfd6');
      var desicC = new THREE.Color(vivid ? '#a89a8c' : '#968b7e');
      var strainC = new THREE.Color(vivid ? '#f59e0b' : '#b45309');
      var tearC = new THREE.Color(vivid ? '#be123c' : '#881337');
      var tmpC = new THREE.Color();
      var cArr = new Float32Array(pos.count * 3);
      var tearSum = new THREE.Vector3(), tearCnt = 0;

      for (var i = 0; i < pos.count; i++) {
        var vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        var ux = vx - Cplane.x, uy = vy - Cplane.y, uz = vz - Cplane.z;
        var lx = ux;
        var lyTilt = uy * discUp.y + uz * discUp.z;
        var lzAnt = uy * discAnt.y + uz * discAnt.z;
        var nxD = lx / rxHalf, nyD = lyTilt / ryHalf, nzD = lzAnt / rzHalf;
        var rPlane = Math.hypot(nxD, nzD) || 0.001;
        var planeLen = Math.hypot(lx, lzAnt) || 0.001;
        var rDirX = lx / planeLen, rDirZ = lzAnt / planeLen;

        // Subtle anatomical rounding of sharp superior/inferior epiphyseal ring rims
        var rimShoulder = rPlane > 0.72 ? (1.0 - 0.08 * Math.pow(Math.min(1, Math.abs(nyD)), 3.0) * clamp01((rPlane - 0.72) / 0.28)) : 1.0;
        lx *= rimShoulder; lzAnt *= rimShoulder;

        var align = rDirX * hPlX + rDirZ * hPlZ;
        var postW = clamp01((-nzD + 0.15) * 0.9);
        var midBand = Math.exp(-Math.pow(nxD / 0.26, 2)) * clamp01(-nzD);
        var midRestraint = 1.0 - 0.62 * midBand;

        var collapsedLy = lyTilt * (1.0 - 0.22 * sev * (0.65 + 0.35 * postW));
        var bulgeBell = Math.pow(clamp01((align - 0.08) / 0.92), 1.5) * clamp01((rPlane - 0.32) / 0.68) * midRestraint;
        var endplateEnv = clamp01(1.0 - 0.30 * nyD * nyD);
        var bulgeDist = bulgeBell * endplateEnv * medW * (0.13 * bulgeK + 0.08 * sev);

        var tearZone = Math.exp(-Math.pow((1.0 - align) / 0.058, 2) - Math.pow(nyD / 0.44, 2)) * clamp01((rPlane - 0.55) / 0.45);
        var tearCleft = -medW * 0.065 * tearW * tearZone * clamp01(tearZone * 1.4 - 0.35);
        var tearLip = medW * 0.052 * tearW * tearZone * (1.0 - tearZone) * 3.8;
        var radialBump = bulgeDist + tearCleft + tearLip;

        var nlx = lx + (hPlX * 0.68 + rDirX * 0.32) * radialBump;
        var nlz = lzAnt + (hPlZ * 0.68 + rDirZ * 0.32) * radialBump;

        var nvx = Cplane.x + nlx;
        var nvy = Cplane.y + collapsedLy * discUp.y + nlz * discAnt.y;
        var nvz = Cplane.z + collapsedLy * discUp.z + nlz * discAnt.z;
        pos.setXYZ(i, nvx, nvy, nvz);

        if (align > 0.88 && rPlane > 0.72 && Math.abs(nyD) < 0.48) {
          tearSum.x += nvx; tearSum.y += nvy; tearSum.z += nvz; tearCnt++;
        }

        // Layer-differentiated disc coloring: outer lamellar Annulus Fibrosus -> epiphyseal junction -> hyaline Endplate
        var lam = 0.5 + 0.5 * Math.sin(rPlane * 24.0 + Math.atan2(nzD, nxD) * 2.0 + nyD * 1.1);
        tmpC.copy(baseC).lerp(desicC, (0.24 + 0.20 * lam) * (0.35 + 0.65 * sev));
        var epMix = clamp01((Math.abs(nyD) - 0.64) / 0.24) * clamp01(1.0 - Math.max(0, rPlane - 0.88) / 0.14);
        var juncMix = Math.exp(-Math.pow((Math.abs(nyD) - 0.68) / 0.11, 2));
        tmpC.lerp(junctionC, juncMix * 0.55);
        tmpC.lerp(endplateC, epMix * 0.88);
        tmpC.lerp(strainC, clamp01(bulgeBell * sev * (vivid ? 0.45 : 0.30)) * (1.0 - epMix * 0.7));
        tmpC.lerp(tearC, clamp01(tearZone * tearW * (vivid ? 0.92 : 0.78)));
        cArr[3 * i] = tmpC.r; cArr[3 * i + 1] = tmpC.g; cArr[3 * i + 2] = tmpC.b;
      }
      g.setAttribute('color', new THREE.BufferAttribute(cArr, 3));
      g.computeVertexNormals();
      g.computeBoundingBox();
      g.computeBoundingSphere();

      var discMesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
        color: 0xffffff, vertexColors: true, bumpMap: TEX.boneBump, bumpScale: 0.22,
        emissive: vivid ? new THREE.Color('#7f1d1d') : new THREE.Color(0x000000), emissiveIntensity: vivid ? 0.14 * tearW : 0,
        roughness: 0.40, metalness: 0.04, side: THREE.DoubleSide
      }));
      discMesh.userData.sourceMesh = m;
      lesionGroup.add(discMesh);
      m.userData.replacedByLesion = true;

      // 2. Superior & Inferior Hyaline Cartilaginous Endplate Caps conforming smoothly to tilted L5/S1 endplate surfaces
      var discQuat = new THREE.Quaternion().setFromRotationMatrix(
        new THREE.Matrix4().makeBasis(discRight, discUp, discAnt)
      );
      var epMat = new THREE.MeshStandardMaterial({
        color: vivid ? '#cfe6f7' : '#dbe5ed',
        roughness: 0.22, metalness: 0.05, transparent: true, opacity: 0.88
      });
      var epScaleY = 1.0 - 0.19 * sev;
      [-1, 1].forEach(function (sgn) {
        var epG = new THREE.CylinderGeometry(1.0, 0.96, Math.max(0.65, ryHalf * 0.16), 36, 1, false);
        var ePos = epG.getAttribute('position');
        for (var k = 0; k < ePos.count; k++) {
          var px = ePos.getX(k), py = ePos.getY(k), pz = ePos.getZ(k);
          var rr = Math.hypot(px, pz) || 1;
          var ang = Math.atan2(pz, px);
          // Kidney-bean intervertebral disc silhouette (gently concave posteriorly toward canal at pz < 0)
          var kidney = (pz < 0 ? 1.0 - 0.16 * Math.exp(-Math.pow(px / 0.42, 2)) : 1.0) * (0.98 + 0.02 * Math.cos(2 * ang));
          var cupY = (rr * rr) * 0.08 * ryHalf * sgn;
          ePos.setXYZ(k, px * rxHalf * 0.87 * kidney, py + cupY, pz * rzHalf * 0.83 * kidney);
        }
        epG.computeVertexNormals();
        var epMesh = new THREE.Mesh(epG, epMat);
        epMesh.quaternion.copy(discQuat);
        epMesh.position.copy(Cplane).addScaledVector(discUp, sgn * ryHalf * 0.90 * epScaleY);
        epMesh.raycast = function () {};
        lesionGroup.add(epMesh);
      });

      // 3. Central Hydrated Gelatinous Nucleus Pulposus core (visible under 3D Cross-Section Slicer!)
      var coreG = new THREE.SphereGeometry(1.0, 22, 14);
      var coreP = coreG.getAttribute('position');
      for (var ci = 0; ci < coreP.count; ci++) {
        coreP.setXYZ(ci,
          coreP.getX(ci) * rxHalf * 0.40,
          coreP.getY(ci) * ryHalf * 0.56 * epScaleY,
          coreP.getZ(ci) * rzHalf * 0.36
        );
      }
      coreG.computeVertexNormals();
      var nucCore = new THREE.Mesh(coreG, new THREE.MeshStandardMaterial({
        color: vivid ? '#f47292' : '#e6b8b8',
        emissive: vivid ? '#831843' : '#000000', emissiveIntensity: vivid ? 0.16 : 0,
        roughness: 0.24, metalness: 0.03
      }));
      nucCore.quaternion.copy(discQuat);
      nucCore.position.copy(Cplane).addScaledVector(discAnt, -rzHalf * 0.06);
      nucCore.raycast = function () {};
      lesionGroup.add(nucCore);

      var tearPt = tearCnt >= 3 ? tearSum.divideScalar(tearCnt) : anchorPointFor(m, spec.rel, 0.78);

      // 4. Anatomically Conformed Curved Hourglass Posterior Longitudinal Ligament (PLL) Ribbon (narrow over vertebral bodies, flaring across disc)
      var nRows = 14, nCols = 6;
      var pllPos = [], pllIdx = [];
      var dPosArr = g.getAttribute('position');
      function postZAtTilt(lyTarget, lxTarget) {
        var bestD2 = Infinity, bestZ = -rzHalf;
        for (var pi = 0; pi < dPosArr.count; pi++) {
          var qx = dPosArr.getX(pi) - Cplane.x, qy = dPosArr.getY(pi) - Cplane.y, qz = dPosArr.getZ(pi) - Cplane.z;
          var qly = qy * discUp.y + qz * discUp.z;
          var qlz = qy * discAnt.y + qz * discAnt.z;
          if (qlz > 0) continue;
          var d2 = (qx - lxTarget) * (qx - lxTarget) + (qly - lyTarget) * (qly - lyTarget) * 2.2;
          if (d2 < bestD2) { bestD2 = d2; bestZ = qlz; }
        }
        return bestD2 < (medW * medW * 0.25) ? bestZ : -rzHalf * 0.92;
      }
      var pllSpanY = ryHalf * 2.15;
      for (var ri = 0; ri <= nRows; ri++) {
        var vt = (ri / nRows) * 2.0 - 1.0; // -1..+1 along tilted discUp spanning sacrum -> disc -> L5 body
        var syLocal = vt * pllSpanY;
        var discBell = Math.exp(-Math.pow(vt / 0.56, 2)); // wide denticulate flare across disc space, narrow strap over bodies
        var halfW = rxHalf * (0.13 + 0.24 * discBell);
        var tentPost = (sev > 0.15 ? medW * 0.03 * sev * discBell : 0);
        for (var ci2 = 0; ci2 <= nCols; ci2++) {
          var u = (ci2 / nCols) * 2.0 - 1.0;
          var sxLocal = u * halfW;
          var baseLz = postZAtTilt(clamp01(Math.abs(syLocal) / (ryHalf * 0.96)) * (syLocal >= 0 ? ryHalf * 0.92 : -ryHalf * 0.92), sxLocal);
          // Slight anterior curvature around posterolateral disc corners + flush posterior offset (-0.55 mm)
          var wrapAnt = (u * u) * medW * (0.045 * discBell + 0.015);
          var slz = baseLz - 0.55 - tentPost * (1.0 - u * u) + wrapAnt;
          var wx = Cplane.x + sxLocal;
          var wy = Cplane.y + syLocal * discUp.y + slz * discAnt.y;
          var wz = Cplane.z + syLocal * discUp.z + slz * discAnt.z;
          pllPos.push(wx, wy, wz);
        }
      }
      var rowStride = nCols + 1;
      for (var r2 = 0; r2 < nRows; r2++) {
        for (var c2 = 0; c2 < nCols; c2++) {
          var i0 = r2 * rowStride + c2, i1 = i0 + 1, i2 = i0 + rowStride, i3 = i2 + 1;
          pllIdx.push(i0, i1, i3, i0, i3, i2);
        }
      }
      var pllGeo = new THREE.BufferGeometry();
      pllGeo.setAttribute('position', new THREE.Float32BufferAttribute(pllPos, 3));
      pllGeo.setIndex(pllIdx);
      pllGeo.computeVertexNormals();
      var pll = new THREE.Mesh(pllGeo, new THREE.MeshStandardMaterial({
        color: vivid ? '#f1f5f9' : '#e5e0d5',
        roughness: 0.44, metalness: 0.04, transparent: true, opacity: 0.64, side: THREE.DoubleSide
      }));
      pll.raycast = function () {};
      lesionGroup.add(pll);

      if (sev <= 0.03) return;

      // 5. Frayed crimson annular fissure collar at posterior exit defect
      if (tearW > 0.05) {
        var rTear = Math.max(1.4, medW * (0.09 + 0.06 * protrK + 0.03 * extrK));
        var ringG = new THREE.TorusGeometry(rTear, Math.max(0.45, rTear * 0.26), 10, 24);
        var rPos = ringG.getAttribute('position');
        for (var rj = 0; rj < rPos.count; rj++) {
          var rvx = rPos.getX(rj), rvy = rPos.getY(rj), rvz = rPos.getZ(rj);
          var ang = Math.atan2(rvy, rvx);
          var jag = 1.0 + 0.06 * Math.sin(3 * ang) + 0.04 * Math.cos(5 * ang + 0.8);
          rPos.setXYZ(rj, rvx * jag * 1.38, rvy * jag * 0.42, rvz);
        }
        ringG.computeVertexNormals();
        var tearRing = new THREE.Mesh(ringG, new THREE.MeshStandardMaterial({
          color: vivid ? '#e11d48' : '#881337',
          emissive: vivid ? '#9f1239' : '#450a0a', emissiveIntensity: vivid ? 0.42 : 0.18, roughness: 0.34
        }));
        var ringBasis = new THREE.Matrix4().makeBasis(perpWorld, discUp, hDirWorld);
        tearRing.quaternion.setFromRotationMatrix(ringBasis);
        tearRing.position.copy(tearPt);
        tearRing.userData.sourceMesh = m;
        lesionGroup.add(tearRing);
      }

      // 6. Organic Non-Spherical Herniated Nucleus Pulposus (Bulge -> Broad Protrusion -> Pinched-Neck Lobulated Extrusion -> Caudal Sequestration)
      var nGeo = new THREE.IcosahedronGeometry(1.0, 3);
      var nPos = nGeo.getAttribute('position');
      var ncArr = new Float32Array(nPos.count * 3);
      var nucCoreC = new THREE.Color(vivid ? '#ff4d6d' : '#edd9d5');
      var nucFringeC = new THREE.Color(vivid ? '#c2410c' : '#a94452');
      var reachL = Math.max(2.2, medW * (0.14 * bulgeK + 0.17 * protrK + 0.18 * extrK + 0.08 * seqK));
      var baseW = Math.max(1.8, medW * (0.25 * bulgeK + 0.04 * protrK - 0.05 * extrK));
      var capW = Math.max(1.6, medW * (0.16 * bulgeK + 0.10 * protrK + 0.13 * extrK - 0.02 * seqK));
      var vertH = Math.max(1.1, medW * (0.095 + 0.045 * protrK + 0.055 * extrK));

      for (var ni = 0; ni < nPos.count; ni++) {
        var x = nPos.getX(ni), y = nPos.getY(ni), z = nPos.getZ(ni);
        var s = clamp01((z + 1.0) * 0.5);
        var radA = Math.atan2(y, x);
        // Pinched isthmus near annular neck (s ~ 0.18..0.38), wider asymmetric multi-lobed mass at canal cap (s ~ 0.6..0.95)
        var neckPinch = 1.0 - extrK * (0.58 + 0.24 * seqK) * Math.exp(-Math.pow((s - 0.24) / 0.15, 2));
        var bulgeProfile = (1.0 - 0.45 * s) * (1.0 - Math.max(protrK, extrK)) + Math.sin(Math.pow(s, 0.72) * Math.PI) * Math.max(protrK, extrK);
        var lobeW = 1.0 + (0.16 + 0.16 * extrK) * Math.sin(3.0 * radA + 0.8) + 0.10 * Math.cos(5.0 * s + x * 2.4);
        var radScale = (baseW * (1.0 - s) + capW * s) * (0.45 + 0.55 * Math.max(0.35, bulgeProfile)) * neckPinch * lobeW;
        var lxH = x * radScale;
        var lyH = y * vertH * neckPinch * (0.78 + 0.22 * lobeW) - (s * s) * medW * (0.06 * protrK + 0.14 * extrK + 0.10 * seqK);
        var lzH = s * reachL;
        nPos.setXYZ(ni, lxH, lyH, lzH);

        var vColorMix = clamp01((1.0 - s) * 0.65 + (neckPinch < 0.75 ? (1.0 - neckPinch) * 1.4 : 0));
        tmpC.copy(nucCoreC).lerp(nucFringeC, vColorMix);
        ncArr[3 * ni] = tmpC.r; ncArr[3 * ni + 1] = tmpC.g; ncArr[3 * ni + 2] = tmpC.b;
      }
      nGeo.setAttribute('color', new THREE.BufferAttribute(ncArr, 3));
      nGeo.computeVertexNormals();

      var hBasis = new THREE.Matrix4().makeBasis(perpWorld, discUp, hDirWorld);
      var nucMesh = new THREE.Mesh(nGeo, new THREE.MeshStandardMaterial({
        color: 0xffffff, vertexColors: true, bumpMap: TEX.tumorBump, bumpScale: 0.28,
        emissive: vivid ? new THREE.Color('#9f1239') : new THREE.Color(0x000000), emissiveIntensity: vivid ? 0.34 : 0,
        roughness: 0.26, metalness: 0.04, side: THREE.DoubleSide
      }));
      nucMesh.quaternion.setFromRotationMatrix(hBasis);
      nucMesh.position.copy(tearPt)
        .addScaledVector(hDirWorld, -medW * 0.03 + seqK * medW * 0.14)
        .addScaledVector(discUp, -seqK * medW * 0.11);
      nucMesh.userData.sourceMesh = m;
      lesionGroup.add(nucMesh);

      if (sev > 0.55) {
        var impingePt = tearPt.clone()
          .addScaledVector(hDirWorld, reachL * 0.85 + seqK * medW * 0.12)
          .addScaledVector(discUp, -medW * (0.08 * extrK + 0.12 * seqK));
        var haloN = new THREE.Mesh(
          new THREE.IcosahedronGeometry(Math.max(2.0, medW * 0.22), 2),
          new THREE.MeshBasicMaterial({
            color: vivid ? '#fb7185' : '#fda4af',
            transparent: true, opacity: (vivid ? 0.24 : 0.16) * sev, depthWrite: false
          })
        );
        haloN.position.copy(impingePt);
        haloN.raycast = function () {};
        lesionGroup.add(haloN);
      }
    }

    function buildRupture(m, spec, sev) {
      var vivid = S.vividLesion !== false;
      var b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox);
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var medW = medianSize(sz);
      var C = anchorPointFor(m, spec.rel, 0.7);
      var off = new THREE.Vector3().fromArray(spec.offset || [0, 0.3, 0]);
      var q = orientToAxis(off);
      var r = Math.max(2.0, medW * (spec.radius || 0.28) * (0.35 + 0.65 * sev));
      var tear = new THREE.Mesh(
        new THREE.TorusGeometry(r, Math.max(0.8, r * 0.22), 10, 22),
        new THREE.MeshStandardMaterial({ color: vivid ? '#ff2e4c' : '#7f1d1d', emissive: vivid ? '#be123c' : '#450a0a', emissiveIntensity: vivid ? 0.55 : 0.25, roughness: 0.35 })
      );
      tear.position.copy(C);
      tear.quaternion.copy(q);
      tear.userData.sourceMesh = m;
      lesionGroup.add(tear);

      if (sev > 0.08) {
        var leak = new THREE.Mesh(
          new THREE.IcosahedronGeometry(r * 1.15, 2),
          new THREE.MeshPhongMaterial({ color: vivid ? '#ff6b6b' : '#fb7185', transparent: true, opacity: (vivid ? 0.45 : 0.42) * sev, depthWrite: false, side: THREE.DoubleSide })
        );
        leak.position.copy(C).addScaledVector(off.clone().normalize(), r * 0.85);
        leak.raycast = function () {};
        lesionGroup.add(leak);
      }
      m.userData.lesionOpacity = 0.72;
    }

    function buildCalcification(m, spec, sev) {
      var vivid = S.vividLesion !== false;
      var b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox);
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var medW = medianSize(sz);
      var pos = m.geometry.getAttribute('position');
      var cnt = Math.max(3, spec.count || 6);
      var r = Math.max(0.8, medW * (spec.radius || 0.16) * (0.3 + 0.7 * sev));
      var mat = new THREE.MeshStandardMaterial({
        color: vivid ? '#fef08a' : '#fef9c3', emissive: vivid ? '#eab308' : '#ca8a04', emissiveIntensity: vivid ? 0.52 : 0.35, roughness: 0.28, metalness: 0.08
      });
      var step = Math.max(1, Math.floor(pos.count / cnt));
      for (var i = 0; i < cnt && i * step < pos.count; i++) {
        var vi = i * step;
        var pt = new THREE.Vector3(pos.getX(vi), pos.getY(vi), pos.getZ(vi));
        var nod = new THREE.Mesh(new THREE.DodecahedronGeometry(r * (0.75 + 0.4 * ((i % 3) / 2)), 0), mat);
        nod.position.copy(pt);
        nod.rotation.set(i * 0.7, i * 1.1, i * 0.4);
        nod.userData.sourceMesh = m;
        lesionGroup.add(nod);
      }
    }

    function buildDeformity(m, spec, sev) {
      var vivid = S.vividLesion !== false;
      var list = (spec.parts || []).map(findPartMesh).filter(Boolean);
      if (!list.length) list = [m];
      var amp = (spec.amplitude || 0.4) * sev;
      var defTarget = vivid ? new THREE.Color('#f97316') : lesionC;
      list.forEach(function (pm, idx) {
        var b = pm.geometry.boundingBox || (pm.geometry.computeBoundingBox(), pm.geometry.boundingBox);
        var sz = new THREE.Vector3();
        b.getSize(sz);
        var phase = idx === 0 ? -1 : idx === 1 ? 1.25 : -0.8;
        var clone = new THREE.Mesh(pm.geometry.clone(), new THREE.MeshStandardMaterial({
          color: pm.userData.baseColor.clone().lerp(defTarget, vivid ? 0.55 : 0.35),
          emissive: vivid ? new THREE.Color('#7c2d12') : new THREE.Color(0x000000), emissiveIntensity: vivid ? 0.22 : 0,
          roughness: 0.52, side: THREE.DoubleSide
        }));
        clone.position.set(sz.x * amp * phase, 0, 0);
        clone.rotation.set(0, 0.16 * phase * sev, 0.18 * phase * sev);
        clone.userData.sourceMesh = pm;
        lesionGroup.add(clone);
        pm.userData.replacedByLesion = true;
      });
    }

    function buildTissueRemodel(m, spec, sev) {
      var vivid = S.vividLesion !== false;
      var g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.computeVertexNormals();
      var pos = g.getAttribute('position');
      var norm = g.getAttribute('normal');
      var b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox);
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var medW = medianSize(sz);
      var style = spec.style || 'cirrhosis_nodular';
      var C = anchorPointFor(m, spec.rel, style === 'infiltrative_cancer' ? 0.42 : 0.65);
      var baseC = m.userData.baseColor.clone();
      var cArr = new Float32Array(pos.count * 3);
      var tmpC = new THREE.Color();
      var rZone = medW * (spec.radius || 0.38);

      if (style === 'cirrhosis_nodular') {
        var cirrA = new THREE.Color(vivid ? '#f59e0b' : '#b7791f'), cirrB = new THREE.Color(vivid ? '#78350f' : '#6b4423');
        for (var i = 0; i < pos.count; i++) {
          var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
          var w1 = Math.abs(Math.sin(x * 0.22 + 0.4) * Math.cos(y * 0.22) * Math.sin(z * 0.22 + 0.8));
          var w2 = 0.5 + 0.5 * Math.sin(x * 0.48 - z * 0.37 + y * 0.31);
          var nod = (w1 * 0.72 + w2 * 0.28) * medW * 0.085 * sev;
          pos.setXYZ(i, x + norm.getX(i) * nod, y + norm.getY(i) * nod, z + norm.getZ(i) * nod);
          tmpC.copy(baseC).lerp(cirrA, (0.30 + 0.48 * w1) * sev).lerp(cirrB, 0.28 * (1 - w1) * sev);
          cArr[3 * i] = tmpC.r; cArr[3 * i + 1] = tmpC.g; cArr[3 * i + 2] = tmpC.b;
        }
      } else if (style === 'wall_thickening') {
        var edC = new THREE.Color(vivid ? '#ff2e63' : '#dc2626'), deepC = new THREE.Color(vivid ? '#be123c' : '#881337');
        var bulgeAmp = (spec.bulge || 0.25) * medW * 0.22 * sev;
        for (var j = 0; j < pos.count; j++) {
          var wx = pos.getX(j), wy = pos.getY(j), wz = pos.getZ(j);
          var rip = 0.7 + 0.3 * Math.sin(wx * 0.28 + wy * 0.22);
          var disp = bulgeAmp * rip;
          pos.setXYZ(j, wx + norm.getX(j) * disp, wy + norm.getY(j) * disp, wz + norm.getZ(j) * disp);
          tmpC.copy(baseC).lerp(edC, (vivid ? 0.58 : 0.48) * sev).lerp(deepC, 0.24 * (1 - rip) * sev);
          cArr[3 * j] = tmpC.r; cArr[3 * j + 1] = tmpC.g; cArr[3 * j + 2] = tmpC.b;
        }
      } else if (style === 'infarct_zone') {
        var coreC = new THREE.Color(vivid ? '#e0f2fe' : '#e2e8f0'), rimC = new THREE.Color(vivid ? '#ff1f5a' : '#9f1239');
        for (var k = 0; k < pos.count; k++) {
          var ix = pos.getX(k), iy = pos.getY(k), iz = pos.getZ(k);
          var d = Math.hypot(ix - C.x, iy - C.y, iz - C.z);
          if (d < rZone) {
            var u = d / Math.max(0.01, rZone);
            if (u < 0.62) {
              var indent = -medW * 0.045 * sev * (1 - u / 0.62);
              pos.setXYZ(k, ix + norm.getX(k) * indent, iy + norm.getY(k) * indent, iz + norm.getZ(k) * indent);
              tmpC.copy(baseC).lerp(coreC, 0.82 * sev);
            } else {
              var bw = 1 - Math.abs(u - 0.81) / 0.19;
              tmpC.copy(baseC).lerp(rimC, clamp01(bw) * 0.90 * sev);
            }
          } else {
            tmpC.copy(baseC);
          }
          cArr[3 * k] = tmpC.r; cArr[3 * k + 1] = tmpC.g; cArr[3 * k + 2] = tmpC.b;
        }
      } else {
        // infiltrative_cancer: 국소 조직 견인(함몰) 또는 피질 외향 융기 + 침윤 색조
        var infC = new THREE.Color(vivid ? '#ff1f71' : '#9f1239');
        var pull = spec.part && spec.part.indexOf('breast') !== -1 ? -0.14 : 0.14;
        for (var q = 0; q < pos.count; q++) {
          var cx = pos.getX(q), cy = pos.getY(q), cz = pos.getZ(q);
          var cd = Math.hypot(cx - C.x, cy - C.y, cz - C.z);
          var cw = cd < rZone * 1.45 ? Math.cos((cd / (rZone * 1.45)) * Math.PI * 0.5) : 0;
          cw = cw * cw;
          if (cw > 0.002) {
            var push = pull * medW * cw * sev;
            pos.setXYZ(q, cx + norm.getX(q) * push, cy + norm.getY(q) * push, cz + norm.getZ(q) * push);
          }
          tmpC.copy(baseC).lerp(infC, Math.min(vivid ? 0.78 : 0.65, cw * (vivid ? 0.82 : 0.7) * sev));
          cArr[3 * q] = tmpC.r; cArr[3 * q + 1] = tmpC.g; cArr[3 * q + 2] = tmpC.b;
        }
      }

      g.setAttribute('color', new THREE.BufferAttribute(cArr, 3));
      g.computeVertexNormals();
      g.computeBoundingBox();
      g.computeBoundingSphere();

      var useTrans = !!spec.translucentHost;
      var hostEm = vivid ? (style === 'cirrhosis_nodular' ? '#451a03' : style === 'wall_thickening' ? '#881337' : style === 'infarct_zone' ? '#4c0519' : '#881337') : '#000000';
      var hostMat = new THREE.MeshStandardMaterial({
        color: 0xffffff, vertexColors: true,
        bumpMap: style === 'cirrhosis_nodular' ? TEX.cirrhosisBump : TEX.tumorBump,
        bumpScale: style === 'cirrhosis_nodular' ? 0.45 : 0.28,
        emissive: new THREE.Color(hostEm), emissiveIntensity: vivid ? 0.18 : 0,
        roughness: style === 'wall_thickening' ? 0.36 : 0.54, metalness: 0.03,
        transparent: useTrans, opacity: useTrans ? (vivid ? 0.50 : 0.56) : 1.0, depthWrite: !useTrans, side: THREE.DoubleSide
      });
      var host = new THREE.Mesh(g, hostMat);
      host.userData.sourceMesh = m;
      lesionGroup.add(host);
      m.userData.replacedByLesion = true;

      if (spec.gallstone) {
        var stR = Math.max(1.5, medW * 0.22 * (0.4 + 0.6 * sev));
        var st = new THREE.Mesh(
          new THREE.DodecahedronGeometry(stR, 0),
          new THREE.MeshStandardMaterial({ color: vivid ? '#facc15' : '#451a03', emissive: vivid ? '#a16207' : '#78350f', emissiveIntensity: vivid ? 0.40 : 0.2, roughness: 0.32 })
        );
        st.position.copy(boxPointFor(m, [0.0, 0.22, 0.0]));
        st.rotation.set(0.5, 0.9, 0.2);
        st.userData.sourceMesh = m;
        lesionGroup.add(st);
      }

      if (spec.spotPart) {
        var sm = findPartMesh(spec.spotPart);
        if (sm) {
          var sC = boxPointFor(sm, [0, 0.5, 0]);
          var sB = sm.geometry.boundingBox;
          var sSz = new THREE.Vector3(); sB.getSize(sSz);
          var spot = new THREE.Mesh(
            new THREE.SphereGeometry(Math.max(1.5, medianSize(sSz) * 0.55 * (0.4 + 0.6 * sev)), 14, 10),
            new THREE.MeshStandardMaterial({ color: vivid ? '#ff2d78' : '#e11d48', emissive: vivid ? '#be123c' : '#9f1239', emissiveIntensity: vivid ? 0.52 : 0.3, roughness: 0.35 })
          );
          spot.position.copy(sC);
          spot.userData.sourceMesh = sm;
          lesionGroup.add(spot);
        }
      }

      if (spec.secondaryPart) {
        var sec = findPartMesh(spec.secondaryPart);
        if (sec) buildVascularLesion(sec, { part: spec.secondaryPart, rel: [0, 0.5, 0], style: 'aneurysm', radius: 0.45 }, sev);
      }

      if (spec.mass || style === 'infiltrative_cancer') {
        buildTumorMass(m, {
          part: spec.part, rel: spec.rel,
          style: style === 'cirrhosis_nodular' || style === 'infiltrative_cancer' ? 'spiculated' : 'cystic',
          radius: spec.radius || 0.30, edema: !!spec.edema, translucentHost: false
        }, sev);
      }
    }

    function inferApproachDir(target, sspec, C) {
      if (Array.isArray(sspec.approach) && sspec.approach.length === 3) {
        var av = new THREE.Vector3().fromArray(sspec.approach);
        if (av.lengthSq() > 1e-6) return av.normalize();
      }
      var pid = (target.userData.part && target.userData.part.id) || '';
      var sb = sceneBoundingBox(), sc = new THREE.Vector3();
      sb.getCenter(sc);
      var outX = Math.abs(C.x - sc.x) > 8 ? (C.x >= sc.x ? 1 : -1) : 1;
      if (/vertebra|intervertebral-disc/.test(pid)) return new THREE.Vector3(0, 0.06, -1).normalize();
      if (/adenohypophysis|neurohypophysis/.test(pid)) return new THREE.Vector3(0, -0.30, 0.95).normalize();
      if (/gyrus|lobe/.test(pid) && !/lung|liver/.test(pid)) {
        var radial = C.clone().sub(sc);
        if (radial.lengthSq() > 1e-4) return radial.normalize();
      }
      if (/kidney|lung|diaphragm/.test(pid)) return new THREE.Vector3(outX * 0.78, 0.08, 0.62).normalize();
      if (/femur/.test(pid)) return new THREE.Vector3(outX * 0.78, 0.05, -0.62).normalize();
      if (/humerus|radius|ulna|scaphoid/.test(pid)) return new THREE.Vector3(outX * 0.85, 0.06, 0.52).normalize();
      if (sspec.kind === 'stent_drain' && /aorta/.test(pid)) return new THREE.Vector3(0.35, -0.25, 0.90).normalize();
      return new THREE.Vector3(0.12, 0.06, 0.99).normalize();
    }

    function buildSurgicalApproach(target, sspec, C, medW) {
      var step = Math.max(1, Math.min(4, Math.round(S.surgicalStep || 4)));
      var kind = sspec.kind || 'pin_fixation';
      var approachDir = inferApproachDir(target, sspec, C);
      var corridorR = Math.max(8, Math.min(28, medW * 0.55));
      var reachMax = Math.max(24, medW * 1.85);

      var maxP = -Infinity, vp = new THREE.Vector3(), dv = new THREE.Vector3();
      S.meshes.forEach(function (om) {
        if (!om.geometry) return;
        var ocls = om.userData.part && om.userData.part.cls;
        if (ocls === 'space' || ocls === 'bursa') return;
        var bs = om.geometry.boundingSphere;
        if (bs && bs.center.distanceTo(C) - bs.radius > reachMax) return;
        var pos = om.geometry.getAttribute('position');
        if (!pos || !pos.count) return;
        var stride = Math.max(1, Math.floor(pos.count / 350));
        for (var i = 0; i < pos.count; i += stride) {
          vp.set(pos.getX(i), pos.getY(i), pos.getZ(i));
          if (vp.distanceToSquared(C) > reachMax * reachMax) continue;
          dv.copy(vp).sub(C);
          var pr = dv.dot(approachDir);
          if (pr <= 0) continue;
          dv.addScaledVector(approachDir, -pr);
          if (dv.lengthSq() <= corridorR * corridorR * 3.24 && pr > maxP) maxP = pr;
        }
      });
      var surfDist = Math.min(medW * 0.95, Math.max(medW * 0.55, (maxP > 0 ? maxP : medW * 0.72) + 4));
      var entryPt = C.clone().addScaledVector(approachDir, surfDist);

      if (step >= 2) {
        var mc = new THREE.Vector3(), dvC = new THREE.Vector3(), perpV = new THREE.Vector3();
        var fallbackAxis = Math.abs(approachDir.y) < 0.85 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
        var fallbackSide = new THREE.Vector3().crossVectors(approachDir, fallbackAxis).normalize();
        S.meshes.forEach(function (om) {
          if (om === target || S.hl.has(om) || S.riskHl.has(om)) return;
          var ocls = om.userData.part && om.userData.part.cls;
          if (ocls === 'nerve' || ocls === 'artery' || ocls === 'vein') return;
          if (!om.geometry || !om.geometry.boundingBox) return;
          om.geometry.boundingBox.getCenter(mc);
          dvC.copy(mc).sub(C);
          var pr = dvC.dot(approachDir);
          perpV.copy(dvC).addScaledVector(approachDir, -pr);
          if (pr > 2 && pr < surfDist + 15 && perpV.length() < corridorR * 1.35) {
            var depthRatio = clamp01(1 - pr / Math.max(1, surfDist));
            if ((step === 2 && depthRatio < 0.55) || step >= 3) {
              om.userData.corridorOp = depthRatio < 0.55 ? 0.16 : 0.12;
              if (ocls === 'muscle') {
                var rDir = perpV.lengthSq() > 1e-4 ? perpV.clone().normalize() : fallbackSide;
                om.position.addScaledVector(rDir, Math.min(12, medW * 0.25));
              }
            }
          }
        });
      }

      var refU = Math.abs(approachDir.y) < 0.85 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      var uAx = new THREE.Vector3().crossVectors(refU, approachDir).normalize();
      var vAx = new THREE.Vector3().crossVectors(approachDir, uAx).normalize();
      var qPatch = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), approachDir);
      var incLen = Math.max(8, Math.min(28, medW * 0.72));

      var skin = new THREE.Mesh(
        new THREE.CircleGeometry(incLen * 0.85, 28),
        new THREE.MeshBasicMaterial({ color: '#f1c6a8', transparent: true, opacity: step === 1 ? 0.44 : 0.20, depthWrite: false, side: THREE.DoubleSide })
      );
      skin.position.copy(entryPt);
      skin.quaternion.copy(qPatch);
      skin.renderOrder = 21;
      skin.raycast = function () {};
      surgicalGroup.add(skin);

      var drape = new THREE.Mesh(
        new THREE.RingGeometry(incLen * 0.82, incLen * 0.94, 28),
        new THREE.MeshBasicMaterial({ color: '#0d9488', transparent: true, opacity: 0.76, side: THREE.DoubleSide })
      );
      drape.position.copy(entryPt).addScaledVector(approachDir, 0.15);
      drape.quaternion.copy(qPatch);
      drape.renderOrder = 22;
      drape.raycast = function () {};
      surgicalGroup.add(drape);

      var tPid = (target.userData.part && target.userData.part.id) || '';
      var isPort = kind === 'laparoscopic_clip' || kind === 'stent_drain' || (kind === 'resection_wedge' && /lung|kidney|colon|liver/.test(tPid));
      if (isPort) {
        var portMat = new THREE.MeshStandardMaterial({ color: '#14b8a6', emissive: '#0f766e', emissiveIntensity: 0.40, roughness: 0.28, metalness: 0.35 });
        var capMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.25, metalness: 0.65 });
        var pR = Math.max(0.9, incLen * 0.085);
        var pOffsets = [[0, 0.38], [-0.42, -0.26], [0.42, -0.26]];
        pOffsets.forEach(function (po) {
          var pt = entryPt.clone().addScaledVector(uAx, po[0] * incLen).addScaledVector(vAx, po[1] * incLen);
          var axP = C.clone().sub(pt).normalize();
          var qP = orientToAxis(axP);
          var port = new THREE.Mesh(new THREE.CylinderGeometry(pR, pR * 0.82, pR * 5.2, 12), portMat);
          port.position.copy(pt).addScaledVector(axP, pR * 1.4);
          port.quaternion.copy(qP);
          port.raycast = function () {};
          surgicalGroup.add(port);
          var cap = new THREE.Mesh(new THREE.CylinderGeometry(pR * 1.45, pR * 1.1, pR * 1.1, 12), capMat);
          cap.position.copy(pt).addScaledVector(axP, -pR * 0.6);
          cap.quaternion.copy(qP);
          cap.raycast = function () {};
          surgicalGroup.add(cap);
        });
      } else {
        var incMat = new THREE.MeshBasicMaterial({ color: step === 1 ? '#facc15' : '#10b981' });
        var qInc = orientToAxis(vAx);
        var dashLen = incLen * 0.14;
        var dashR = Math.max(0.45, incLen * 0.038);
        var sides = step >= 2 ? [-0.15 * incLen, 0.15 * incLen] : [0];
        sides.forEach(function (sx) {
          for (var di = -2; di <= 2; di++) {
            var dash = new THREE.Mesh(new THREE.CylinderGeometry(dashR, dashR, dashLen, 8), incMat);
            dash.position.copy(entryPt).addScaledVector(approachDir, 0.35).addScaledVector(uAx, sx).addScaledVector(vAx, di * incLen * 0.24);
            dash.quaternion.copy(qInc);
            dash.raycast = function () {};
            surgicalGroup.add(dash);
          }
        });
      }

      if (step === 1) {
        var entMat = new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 0.90 });
        var inDir = approachDir.clone().negate();
        var qIn = orientToAxis(inDir);
        var aLen = Math.max(6, surfDist * 0.42);
        var aR = Math.max(0.55, incLen * 0.045);
        var sft = new THREE.Mesh(new THREE.CylinderGeometry(aR, aR, aLen, 10), entMat);
        sft.position.copy(entryPt).addScaledVector(approachDir, aLen * 0.62);
        sft.quaternion.copy(qIn);
        sft.raycast = function () {};
        surgicalGroup.add(sft);
        var tipC = new THREE.Mesh(new THREE.ConeGeometry(aR * 2.4, aR * 4.5, 12), entMat);
        tipC.position.copy(entryPt).addScaledVector(approachDir, aR * 2.4);
        tipC.quaternion.copy(qIn);
        tipC.raycast = function () {};
        surgicalGroup.add(tipC);
      }

      if (step >= 2) {
        var spreadW = (step >= 3 ? 0.48 : 0.30) * incLen;
        var bladeLen = Math.max(6, Math.min(surfDist * 0.72, medW * 1.45));
        var bladeW = Math.max(2.5, incLen * 0.28);
        var bladeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', emissive: '#0f766e', emissiveIntensity: 0.22, roughness: 0.24, metalness: 0.72 });
        [-1, 1].forEach(function (sgn) {
          var bl = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.8, incLen * 0.055), bladeLen, bladeW), bladeMat);
          var blDir = approachDir.clone().negate().addScaledVector(uAx, sgn * 0.16).normalize();
          bl.position.copy(entryPt).addScaledVector(uAx, sgn * spreadW).addScaledVector(blDir, bladeLen * 0.42);
          bl.quaternion.copy(orientToAxis(blDir));
          bl.raycast = function () {};
          surgicalGroup.add(bl);

          var arm = new THREE.Mesh(new THREE.BoxGeometry(incLen * 0.34, Math.max(0.8, incLen * 0.05), bladeW * 0.65), bladeMat);
          arm.position.copy(entryPt).addScaledVector(uAx, sgn * (spreadW + incLen * 0.18)).addScaledVector(approachDir, 1.2);
          arm.quaternion.copy(qPatch);
          arm.raycast = function () {};
          surgicalGroup.add(arm);
        });

        var corL = surfDist * 0.88;
        var corTube = new THREE.Mesh(
          new THREE.CylinderGeometry(Math.max(2.5, incLen * 0.22), Math.max(3.2, incLen * 0.40), corL, 18, 1, true),
          new THREE.MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide })
        );
        corTube.position.copy(C).lerp(entryPt, 0.5);
        corTube.quaternion.copy(orientToAxis(approachDir));
        corTube.raycast = function () {};
        surgicalGroup.add(corTube);
      }

      if (step >= 3 && S.riskHl.size) {
        var loopMat = new THREE.MeshStandardMaterial({ color: '#00e5ff', emissive: '#0284c7', emissiveIntensity: 0.70, roughness: 0.25 });
        var risks = Array.from(S.riskHl).slice(0, 4);
        var vpR = new THREE.Vector3();
        risks.forEach(function (rm) {
          if (!rm.geometry) return;
          var pos = rm.geometry.getAttribute('position');
          if (!pos || !pos.count) return;
          var bestD = Infinity, bpt = C.clone();
          var stp = Math.max(1, Math.floor(pos.count / 240));
          for (var ri = 0; ri < pos.count; ri += stp) {
            vpR.set(pos.getX(ri), pos.getY(ri), pos.getZ(ri));
            var d2 = vpR.distanceToSquared(C);
            if (d2 < bestD) { bestD = d2; bpt.copy(vpR); }
          }
          var ringR = Math.max(1.8, Math.min(6.0, medW * 0.14));
          var loopM = new THREE.Mesh(new THREE.TorusGeometry(ringR, Math.max(0.42, ringR * 0.16), 8, 20), loopMat);
          loopM.position.copy(bpt);
          loopM.quaternion.copy(qPatch);
          loopM.renderOrder = 23;
          loopM.raycast = function () {};
          surgicalGroup.add(loopM);
        });
      }
      return step;
    }

    function buildSurgicalGuide(m, sspec, lspec) {
      var target = findPartMesh(sspec.part) || m;
      if (!target) return;
      var b = target.geometry.boundingBox || (target.geometry.computeBoundingBox(), target.geometry.boundingBox);
      var sz = new THREE.Vector3();
      b.getSize(sz);
      var medW = medianSize(sz);
      var localW = Math.max(8, Math.min(medW, Math.min(sz.x, sz.y, sz.z) * 1.25, 38));
      var C = target.userData.lastCutCenter
        ? target.userData.lastCutCenter.clone()
        : sliceCenterFor(target, sspec.rel || (lspec && lspec.rel) || [0, 0.5, 0]);
      var kind = sspec.kind || 'pin_fixation';
      var step = buildSurgicalApproach(target, sspec, C, localW);
      if (step < 4) return;

      if (kind === 'resection_margin' || kind === 'resection_wedge') {
        var mr = Math.max(3.0, medW * (sspec.radius || 0.48));
        var shell = new THREE.Mesh(
          new THREE.IcosahedronGeometry(mr, 2),
          new THREE.MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.20, depthWrite: false, side: THREE.DoubleSide })
        );
        shell.position.copy(C);
        shell.raycast = function () {};
        surgicalGroup.add(shell);
        var wire = new THREE.Mesh(
          new THREE.IcosahedronGeometry(mr * 1.01, 2),
          new THREE.MeshBasicMaterial({ color: '#059669', wireframe: true, transparent: true, opacity: 0.48 })
        );
        wire.position.copy(C);
        wire.raycast = function () {};
        surgicalGroup.add(wire);
        if (kind === 'resection_wedge') {
          var clipMat = new THREE.MeshPhongMaterial({ color: '#e2e8f0', emissive: '#047857', specular: 0xffffff, shininess: 90 });
          var clipR = Math.max(0.7, mr * 0.08);
          for (var ci = 0; ci < 6; ci++) {
            var angC = (ci / 6) * Math.PI * 2;
            var clp = new THREE.Mesh(new THREE.CylinderGeometry(clipR, clipR, clipR * 3.5, 8), clipMat);
            clp.position.set(C.x + Math.cos(angC) * mr * 0.92, C.y + Math.sin(angC * 2) * mr * 0.25, C.z + Math.sin(angC) * mr * 0.92);
            clp.rotation.set(angC, ci * 0.5, Math.PI * 0.5);
            clp.raycast = function () {};
            surgicalGroup.add(clp);
          }
        }
        return;
      }

      if (kind === 'laparoscopic_clip') {
        var pr = Math.max(2.5, medW * (sspec.radius || 0.45));
        var calot = new THREE.Mesh(
          new THREE.PlaneGeometry(pr * 1.4, pr * 1.4),
          new THREE.MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide })
        );
        calot.position.copy(C);
        calot.quaternion.copy(orientToAxis(new THREE.Vector3(0.4, 0.6, 0.7)));
        calot.raycast = function () {};
        surgicalGroup.add(calot);
        var cMat = new THREE.MeshPhongMaterial({ color: '#e2e8f0', emissive: '#0d9488', specular: 0xffffff, shininess: 95 });
        var axL = new THREE.Vector3().fromArray((sspec.axes && sspec.axes[0]) || [0.5, -0.7, 0.2]).normalize();
        var qClip = orientToAxis(axL);
        [-0.35, 0.0, 0.38].forEach(function (offT) {
          var bar = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(0.7, pr * 0.08), Math.max(0.7, pr * 0.08), pr * 0.75, 10), cMat);
          bar.position.copy(C).addScaledVector(axL, offT * pr);
          bar.quaternion.copy(qClip);
          bar.rotation.z += Math.PI * 0.5;
          bar.raycast = function () {};
          surgicalGroup.add(bar);
        });
        return;
      }

      if (kind === 'arthroplasty') {
        var steel = new THREE.MeshPhongMaterial({ color: '#dbeafe', emissive: '#0f766e', emissiveIntensity: 0.22, specular: 0xffffff, shininess: 95 });
        var neckAx = new THREE.Vector3().fromArray((sspec.axes && sspec.axes[0]) || [-0.78, 0.62, 0.05]).normalize();
        var shaftAx = new THREE.Vector3().fromArray((sspec.axes && sspec.axes[1]) || [0.05, -0.99, 0.0]).normalize();
        var headC = boxPointFor(target, [-0.36, 0.94, 0.0]);
        var juncC = boxPointFor(target, [-0.10, 0.78, 0.0]);
        var headR = Math.max(3.0, medW * 0.26);
        var prosHead = new THREE.Mesh(new THREE.SphereGeometry(headR, 20, 14), steel);
        prosHead.position.copy(headC);
        prosHead.raycast = function () {};
        surgicalGroup.add(prosHead);

        var neckLen = headC.distanceTo(juncC) || medW * 0.55;
        var prosNeck = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.42, headR * 0.52, neckLen, 14), steel);
        prosNeck.position.copy(headC).lerp(juncC, 0.5);
        prosNeck.quaternion.copy(orientToAxis(headC.clone().sub(juncC)));
        prosNeck.raycast = function () {};
        surgicalGroup.add(prosNeck);

        var stemLen = Math.max(medW * 1.5, sz.y * 0.28);
        var prosStem = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.55, headR * 0.25, stemLen, 14), steel);
        prosStem.position.copy(juncC).addScaledVector(shaftAx, stemLen * 0.48);
        prosStem.quaternion.copy(orientToAxis(shaftAx));
        prosStem.raycast = function () {};
        surgicalGroup.add(prosStem);

        var osteo = new THREE.Mesh(
          new THREE.RingGeometry(headR * 0.6, headR * 1.45, 22),
          new THREE.MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.68, side: THREE.DoubleSide })
        );
        osteo.position.copy(C);
        osteo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), neckAx);
        osteo.raycast = function () {};
        surgicalGroup.add(osteo);
        return;
      }

      if (kind === 'decompression_repair') {
        var rD = Math.max(2.0, medW * (sspec.radius || 0.30));
        if (target.userData.part && target.userData.part.id.indexOf('bladder') !== -1) {
          var sMat = new THREE.MeshPhongMaterial({ color: '#10b981', emissive: '#065f46', specular: 0xffffff, shininess: 60 });
          for (var si = -2; si <= 2; si++) {
            var stRing = new THREE.Mesh(new THREE.TorusGeometry(rD * 0.38, Math.max(0.45, rD * 0.08), 8, 16), sMat);
            stRing.position.set(C.x + si * rD * 0.35, C.y, C.z);
            stRing.rotation.y = Math.PI * 0.5;
            stRing.raycast = function () {};
            surgicalGroup.add(stRing);
          }
          return;
        }
        var axD = new THREE.Vector3().fromArray((sspec.axes && sspec.axes[0]) || [0, 0.5, 0.86]).normalize();
        var corrL = Math.max(rD * 2.8, medW * (sspec.length || 1.4));
        var corr = new THREE.Mesh(
          new THREE.CylinderGeometry(rD * 0.58, rD * 0.42, corrL, 18, 1, true),
          new THREE.MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })
        );
        corr.position.copy(C).addScaledVector(axD, corrL * 0.45);
        corr.quaternion.copy(orientToAxis(axD));
        corr.raycast = function () {};
        surgicalGroup.add(corr);
        var rim = new THREE.Mesh(new THREE.TorusGeometry(rD * 0.45, Math.max(0.5, rD * 0.07), 8, 22), new THREE.MeshBasicMaterial({ color: '#059669' }));
        rim.position.copy(C);
        rim.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axD);
        rim.raycast = function () {};
        surgicalGroup.add(rim);
        return;
      }

      if (kind === 'stent_drain') {
        var axV = new THREE.Vector3().fromArray((sspec.axes && sspec.axes[0]) || [0, 1, 0]);
        var sr = Math.max(1.8, medW * (sspec.radius || 0.25));
        var sl = Math.max(sr * 3.5, medW * (sspec.length || 1.3));
        var stent = new THREE.Mesh(
          new THREE.CylinderGeometry(sr, sr, sl, 18, 6, true),
          new THREE.MeshPhongMaterial({ color: '#06b6d4', emissive: '#0e7490', transparent: true, opacity: 0.55, side: THREE.DoubleSide })
        );
        stent.position.copy(C);
        stent.quaternion.copy(orientToAxis(axV));
        stent.raycast = function () {};
        surgicalGroup.add(stent);
        var mesh = new THREE.Mesh(
          new THREE.CylinderGeometry(sr * 1.02, sr * 1.02, sl, 14, 6, true),
          new THREE.MeshBasicMaterial({ color: '#14b8a6', wireframe: true, transparent: true, opacity: 0.65 })
        );
        mesh.position.copy(C);
        mesh.quaternion.copy(orientToAxis(axV));
        mesh.raycast = function () {};
        surgicalGroup.add(mesh);
        return;
      }

      // pin_fixation: K-강선 · 유관나사
      var axes = Array.isArray(sspec.axes) && sspec.axes.length ? sspec.axes : [[0, 1, 0]];
      var pinR = Math.max(0.70, Math.min(1.85, localW * 0.052));
      var pinL = Math.max(localW * (sspec.length || 1.4) * 1.45, 22);
      var steelMat = new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#0284c7', emissiveIntensity: 0.42, roughness: 0.22, metalness: 0.65 });
      var headMat = new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#059669', emissiveIntensity: 0.55, roughness: 0.28, metalness: 0.35 });
      var heads = [];
      axes.forEach(function (arr) {
        var v = new THREE.Vector3().fromArray(arr);
        var q = orientToAxis(v);
        var shaft = new THREE.Mesh(new THREE.CylinderGeometry(pinR, pinR * 0.8, pinL, 12), steelMat);
        shaft.position.copy(C);
        shaft.quaternion.copy(q);
        shaft.renderOrder = 22;
        shaft.raycast = function () {};
        surgicalGroup.add(shaft);

        var head = new THREE.Mesh(new THREE.CylinderGeometry(pinR * 1.85, pinR * 1.85, pinR * 2.0, 12), headMat);
        var dirN = v.clone().normalize();
        head.position.copy(C).addScaledVector(dirN, pinL * 0.5);
        head.quaternion.copy(q);
        head.renderOrder = 23;
        head.raycast = function () {};
        surgicalGroup.add(head);
        heads.push(head.position.clone());
      });
      if (heads.length === 2 && target.userData.part && target.userData.part.id.indexOf('vertebra') !== -1) {
        var rodLen = heads[0].distanceTo(heads[1]) || 8;
        var rod = new THREE.Mesh(new THREE.CylinderGeometry(pinR * 1.15, pinR * 1.15, rodLen * 1.35, 10), steelMat);
        rod.position.copy(heads[0]).lerp(heads[1], 0.5);
        rod.quaternion.copy(orientToAxis(heads[1].clone().sub(heads[0])));
        rod.raycast = function () {};
        surgicalGroup.add(rod);
      }
    }

    function addStageMesh(geom, mat) {
      var mesh = new THREE.Mesh(geom, mat);
      mesh.renderOrder = 16;
      mesh.raycast = function () {};
      lesionGroup.add(mesh);
      return mesh;
    }

    function addSpreadFlow(pts, colorHex, pulseColorHex, tubeR, speed) {
      if (!pts || pts.length < 2) return;
      var pathPts = [];
      for (var i = 0; i < pts.length; i++) {
        if (!pathPts.length || pathPts[pathPts.length - 1].distanceTo(pts[i]) > 1.0) {
          pathPts.push(pts[i].clone());
        }
      }
      if (pathPts.length < 2) return;
      if (pathPts.length === 2) {
        var dir = pathPts[1].clone().sub(pathPts[0]);
        var dist = dir.length();
        var up = Math.abs(dir.y / (dist || 1)) < 0.85 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
        var arch = new THREE.Vector3().crossVectors(dir, up).normalize();
        var mid = pathPts[0].clone().lerp(pathPts[1], 0.5).addScaledVector(arch, dist * 0.12);
        pathPts = [pathPts[0], mid, pathPts[1]];
      }
      var curve = new THREE.CatmullRomCurve3(pathPts);
      var len = Math.max(10, curve.getLength());
      var tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, Math.max(14, pathPts.length * 10), tubeR, 6, false),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.44, depthWrite: false })
      );
      tube.renderOrder = 17;
      tube.raycast = function () {};
      lesionGroup.add(tube);

      var nPulses = Math.max(2, Math.min(4, Math.round(len / 28)));
      var pGeo = new THREE.SphereGeometry(tubeR * 2.15, 8, 6);
      var pMat = new THREE.MeshBasicMaterial({ color: pulseColorHex });
      for (var j = 0; j < nPulses; j++) {
        var pm = new THREE.Mesh(pGeo, pMat);
        pm.renderOrder = 18;
        pm.raycast = function () {};
        lesionGroup.add(pm);
        S.spreadPulses.push({ curve: curve, mesh: pm, speed: speed || 0.28, offset: j / nPulses });
      }
    }

    function buildStageOverlay(stageSpec, primaryMesh, sev, lesionSpec) {
      var vivid = S.vividLesion !== false;
      var k = Math.max(0.25, sev);
      if (primaryMesh) {
        S.stageForce.add(primaryMesh);
        if (primaryMesh.userData.part && primaryMesh.userData.part.id.indexOf('segment-of-liver') >= 0) {
          var wholeLiver = S.byId['liver'];
          if (wholeLiver) {
            S.stageForce.add(wholeLiver);
            wholeLiver.userData.lesionOpacity = 0.22;
          }
        }
      }
      var pCenter = new THREE.Vector3();
      if (primaryMesh && primaryMesh.geometry && primaryMesh.geometry.boundingBox) {
        primaryMesh.geometry.boundingBox.getCenter(pCenter);
      }
      var pAnchor = primaryMesh ? anchorPointFor(primaryMesh, (lesionSpec && lesionSpec.rel) || [0, 0.5, 0], 0.45) : pCenter.clone();

      var invContacts = [];
      var invMat = new THREE.MeshPhongMaterial({
        color: vivid ? '#ff2d78' : '#b91c1c', emissive: vivid ? '#be123c' : '#7f1d1d', emissiveIntensity: vivid ? 0.56 : 0.48,
        transparent: true, opacity: vivid ? 0.80 : 0.72, shininess: 24, depthWrite: false
      });
      (stageSpec.invade_parts || []).forEach(function (pid) {
        var im = findPartMesh(pid);
        if (!im || !im.geometry || !im.geometry.boundingBox) return;
        S.stageForce.add(im);
        var ic = new THREE.Vector3(), isz = new THREE.Vector3();
        im.geometry.boundingBox.getCenter(ic);
        im.geometry.boundingBox.getSize(isz);
        var contact = primaryMesh ? pAnchor.clone().lerp(ic, 0.72) : ic.clone();
        invContacts.push(contact);
        var nr = Math.max(2.6, Math.min(11, medianSize(isz) * 0.22)) * k;
        addStageMesh(new THREE.SphereGeometry(nr, 14, 10), invMat).position.copy(contact);
        if (primaryMesh && pAnchor.distanceTo(contact) > 2) {
          var bridgeLen = pAnchor.distanceTo(contact);
          var cyl = addStageMesh(new THREE.CylinderGeometry(nr * 0.34, nr * 0.56, bridgeLen, 10), invMat);
          cyl.position.copy(pAnchor).lerp(contact, 0.5);
          cyl.quaternion.copy(orientToAxis(contact.clone().sub(pAnchor)));
        }
      });

      var thCenters = [];
      var thMat = new THREE.MeshStandardMaterial({
        color: vivid ? '#ff7a00' : '#e11d48', emissive: vivid ? '#d97706' : '#881337', emissiveIntensity: vivid ? 0.54 : 0.45,
        bumpMap: TEX.tumorBump, bumpScale: 0.35, roughness: 0.34, metalness: 0.05,
        transparent: true, opacity: vivid ? 0.94 : 0.90
      });
      (stageSpec.thrombus_parts || []).forEach(function (pid) {
        var vm = findPartMesh(pid);
        if (!vm || !vm.geometry || !vm.geometry.boundingBox) return;
        S.stageForce.add(vm);
        vm.userData.lesionOpacity = vivid ? 0.34 : 0.38;
        var vc = new THREE.Vector3(), vsz = new THREE.Vector3();
        vm.geometry.boundingBox.getCenter(vc);
        vm.geometry.boundingBox.getSize(vsz);
        thCenters.push(vc);
        var axis = localVesselAxis(vm, vc);
        var maxSpan = Math.max(vsz.x, vsz.y, vsz.z, 8);
        var thLen = Math.max(8, maxSpan * 0.56 * k);
        var thR = Math.max(1.8, Math.min(7.5, Math.min(vsz.x, vsz.y, vsz.z) * 0.38)) * (0.7 + 0.3 * k);
        var core = addStageMesh(new THREE.CylinderGeometry(thR * 0.82, thR * 1.15, thLen, 12), thMat);
        core.position.copy(vc);
        core.quaternion.copy(orientToAxis(axis));
        for (var s = -1; s <= 1; s++) {
          var bead = addStageMesh(new THREE.SphereGeometry(thR * 1.18, 12, 8), thMat);
          bead.position.copy(vc).addScaledVector(axis, s * thLen * 0.32);
        }
      });

      var nodeEntries = [];
      var nodeCoreMat = new THREE.MeshStandardMaterial({
        color: vivid ? '#fde047' : '#f59e0b', emissive: vivid ? '#ca8a04' : '#b45309', emissiveIntensity: vivid ? 0.62 : 0.55,
        bumpMap: TEX.tumorBump, bumpScale: 0.25, roughness: 0.36, metalness: 0.05
      });
      var nodeHaloMat = new THREE.MeshBasicMaterial({
        color: vivid ? '#facc15' : '#fbbf24', transparent: true, opacity: vivid ? 0.30 : 0.24, depthWrite: false
      });
      (stageSpec.node_parts || []).forEach(function (pid) {
        var nm = findPartMesh(pid);
        if (!nm || !nm.geometry || !nm.geometry.boundingBox) return;
        S.stageForce.add(nm);
        nm.userData.lesionOpacity = 1.0;
        var nc = new THREE.Vector3(), nsz = new THREE.Vector3();
        nm.geometry.boundingBox.getCenter(nc);
        nm.geometry.boundingBox.getSize(nsz);
        var tier = 0;
        if (Array.isArray(S.allStages)) {
          for (var si = 0; si < S.allStages.length; si++) {
            var stN = (S.allStages[si] && S.allStages[si].node_parts) || [];
            if (stN.indexOf(pid) >= 0) { tier = si; break; }
          }
        }
        nodeEntries.push({ pid: pid, center: nc, tier: tier });
        var nr = Math.max(2.2, Math.min(7.2, medianSize(nsz) * 0.32)) * (0.75 + 0.35 * k);
        addStageMesh(new THREE.IcosahedronGeometry(nr * 0.95, 2), nodeCoreMat).position.copy(nc);
        addStageMesh(new THREE.SphereGeometry(nr * 1.45, 14, 10), nodeHaloMat).position.copy(nc);
      });

      var metPoints = [];
      var metMat = new THREE.MeshStandardMaterial({
        color: vivid ? '#e879f9' : '#c026d3', emissive: vivid ? '#a21caf' : '#701a75', emissiveIntensity: vivid ? 0.58 : 0.48,
        bumpMap: TEX.tumorBump, bumpScale: 0.30, roughness: 0.40
      });
      var metOffsets = [[-0.22, 0.20, 0.14], [0.24, -0.14, -0.10], [0.05, 0.08, -0.22]];
      (stageSpec.met_parts || []).forEach(function (pid) {
        var mm = findPartMesh(pid);
        if (!mm || !mm.geometry || !mm.geometry.boundingBox) return;
        S.stageForce.add(mm);
        if (mm !== primaryMesh) mm.userData.lesionOpacity = 0.52;
        var mc = new THREE.Vector3(), msz = new THREE.Vector3();
        mm.geometry.boundingBox.getCenter(mc);
        mm.geometry.boundingBox.getSize(msz);
        metPoints.push(mc);
        var mr = Math.max(2.6, Math.min(8.5, medianSize(msz) * 0.14)) * k;
        metOffsets.forEach(function (off, idx) {
          var nod = addStageMesh(new THREE.SphereGeometry(mr * (1 - idx * 0.12), 14, 10), metMat);
          nod.position.set(mc.x + off[0] * msz.x, mc.y + off[1] * msz.y, mc.z + off[2] * msz.z);
        });
      });

      // 3D 시간별 전이 경로 · 유동 펄스 (림프절 N1→N2→N3 · 혈행 M1 · 직접 침윤)
      var sbF = sceneBoundingBox(), fSz = new THREE.Vector3();
      sbF.getSize(fSz);
      var flowR = Math.max(0.55, Math.min(1.6, medianSize(fSz) * 0.0045));
      if (nodeEntries.length) {
        nodeEntries.sort(function (a, b) {
          if (a.tier !== b.tier) return a.tier - b.tier;
          return a.center.distanceToSquared(pAnchor) - b.center.distanceToSquared(pAnchor);
        });
        var anchors = [pAnchor];
        var byTier = {};
        nodeEntries.forEach(function (ne) { (byTier[ne.tier] = byTier[ne.tier] || []).push(ne); });
        Object.keys(byTier).map(Number).sort(function (a, b) { return a - b; }).forEach(function (tk) {
          var nextAnchors = [];
          byTier[tk].forEach(function (ne) {
            var bestA = anchors[0], bestD = Infinity;
            anchors.forEach(function (an) {
              var d2 = an.distanceToSquared(ne.center);
              if (d2 < bestD) { bestD = d2; bestA = an; }
            });
            addSpreadFlow([bestA, ne.center], '#facc15', '#fef08a', flowR, 0.28);
            nextAnchors.push(ne.center);
          });
          if (nextAnchors.length) anchors = nextAnchors;
        });
      }
      if (thCenters.length) {
        thCenters.forEach(function (tc) {
          addSpreadFlow([pAnchor, tc], '#ff7a00', '#fed7aa', flowR * 1.15, 0.34);
        });
      }
      if (metPoints.length) {
        var metOrigin = thCenters.length ? thCenters[thCenters.length - 1] : (invContacts.length ? invContacts[0] : pAnchor);
        metPoints.forEach(function (mp) {
          if (thCenters.length && metOrigin !== pAnchor) {
            addSpreadFlow([pAnchor, metOrigin, mp], '#e879f9', '#f5d0fe', flowR * 1.15, 0.24);
          } else {
            addSpreadFlow([metOrigin, mp], '#e879f9', '#f5d0fe', flowR * 1.15, 0.24);
          }
        });
      }
      invContacts.forEach(function (ic) {
        addSpreadFlow([pAnchor, ic], '#ff2d78', '#fda4af', flowR * 0.9, 0.20);
      });
    }

    function rebuildLesionModel() {
      clearLesionModel(true);
      var spec = S.lesionSpec;
      if (!spec || !S.data) { applySliceToGroup(lesionGroup); applySliceToGroup(surgicalGroup); refresh(); return; }
      var m = findPartMesh(spec.part);
      var sev = clamp01(S.lesionSeverity == null ? 1 : S.lesionSeverity);
      var effSev = sev;
      var t = spec.type || 'tumor_mass';
      if (t === 'fracture_split' && S.surgicalOn && (S.surgicalStep || 4) >= 4 && (!spec.part || spec.part.indexOf('art-cart-of-femur-head') === -1)) {
        effSev = sev * 0.16;
      }
      if (m && S.lesionModelOn) {
        if (t === 'fracture_split') buildFractureSplit(m, spec, sev, effSev);
        else if (t === 'fracture_buckle') buildFractureBuckle(m, spec, effSev);
        else if (t === 'dislocation') buildDislocation(m, spec, effSev);
        else if (t === 'tumor_mass') buildTumorMass(m, spec, effSev);
        else if (t === 'vascular_lesion') buildVascularLesion(m, spec, effSev);
        else if (t === 'herniation') buildHerniation(m, spec, effSev);
        else if (t === 'rupture') buildRupture(m, spec, effSev);
        else if (t === 'calcification') buildCalcification(m, spec, effSev);
        else if (t === 'deformity') buildDeformity(m, spec, effSev);
        else if (t === 'tissue_remodel') buildTissueRemodel(m, spec, effSev);
        if (S.stageSpec) buildStageOverlay(S.stageSpec, m, sev, spec);
      } else if (S.stageSpec && S.lesionModelOn) {
        buildStageOverlay(S.stageSpec, m, sev, spec);
      }
      if (S.surgicalOn && S.surgicalSpec) buildSurgicalGuide(m, S.surgicalSpec, spec);
      updatePeriLesionTags();
      applySliceToGroup(lesionGroup);
      applySliceToGroup(surgicalGroup);
      refresh();
    }

    function addLabel(m) {
      S.labelEls.forEach(function (el, mm) { if (!S.hl.has(mm) && !S.riskHl.has(mm) && mm !== m) { el.remove(); S.labelEls.delete(mm); } });
      if (m && !S.labelEls.has(m)) {
        var el = document.createElement('div');
        var p = m.userData.part;
        el.textContent = fmtName(p.en, p.ko, p.id);
        el.title = p.ko || p.en || '';
        el.style.cssText = 'position:absolute;left:0;top:0;padding:2px 7px;border-radius:10px;background:rgba(255,255,255,.92);color:#1b1b1f;border:1px solid rgba(0,0,0,.25);box-shadow:0 1px 3px rgba(0,0,0,.25);white-space:nowrap;transform:translate(-50%,-130%);';
        overlay.appendChild(el);
        S.labelEls.set(m, el);
      }
      S.dirty = true;
    }
    var v3 = new THREE.Vector3();
    function placeLabels() {
      var w = S.vw || cv.clientWidth, h = S.vh || cv.clientHeight;
      root.updateMatrixWorld(true);
      S.labelEls.forEach(function (el, m) {
        if (S.blenderActive || !S.labels || !m.visible) { el.style.display = 'none'; return; }
        if (m === S.pathStep && S.pathPoint) {
          v3.copy(S.pathPoint).applyMatrix4(m.matrixWorld);
        } else if (m.geometry.boundingSphere && m.geometry.boundingSphere.center) {
          v3.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld);
        }
        v3.project(camera);
        if (v3.z > 1 || v3.z < -1) { el.style.display = 'none'; return; }
        el.style.display = 'block';
        el.style.left = ((v3.x + 1) / 2 * w) + 'px';
        el.style.top = ((1 - v3.y) / 2 * h) + 'px';
      });
      S.markerEls.forEach(function (entry) {
        if (S.blenderActive) { entry.el.style.display = 'none'; return; }
        v3.copy(entry.pos).applyMatrix4(root.matrixWorld).project(camera);
        if (v3.z > 1 || v3.z < -1) { entry.el.style.display = 'none'; return; }
        entry.el.style.display = 'inline-flex';
        entry.el.style.left = ((v3.x + 1) / 2 * w) + 'px';
        entry.el.style.top = ((1 - v3.y) / 2 * h) + 'px';
      });
    }

    // ── Blender glTF 리얼 수술 3D (Direction A) ─────────────────
    function ensureBlenderEnv() {
      if (S.blenderEnv || !THREE.PMREMGenerator) return S.blenderEnv;
      try {
        var pmrem = new THREE.PMREMGenerator(renderer);
        var es = new THREE.Scene();
        es.background = new THREE.Color(0x8899aa);
        var mTop = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide });
        var mKey = new THREE.MeshBasicMaterial({ color: 0xfff8e8 });
        var mFill = new THREE.MeshBasicMaterial({ color: 0xcbe3ff });
        var room = new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), mTop);
        var p1 = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mKey);
        p1.position.set(0, 8, 2); p1.rotation.x = Math.PI / 2;
        var p2 = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), mFill);
        p2.position.set(-8, 1, 4); p2.rotation.y = Math.PI / 2;
        es.add(room); es.add(p1); es.add(p2);
        var rt = pmrem.fromScene(es, 0.04);
        mTop.dispose(); mKey.dispose(); mFill.dispose();
        room.geometry.dispose(); p1.geometry.dispose(); p2.geometry.dispose();
        pmrem.dispose();
        S.blenderEnv = rt;
      } catch (err) { S.blenderEnv = null; }
      return S.blenderEnv;
    }

    function disposeBlenderScene() {
      if (S.blenderMixer) {
        S.blenderMixer.stopAllAction();
        S.blenderMixer = null;
      }
      S.blenderPlaying = false;
      S.onBlenderTime = null;
      S.blenderBox = null;
      blenderGroup.traverse(function (o) {
        if (o.isMesh) {
          if (o.geometry) o.geometry.dispose();
          var ms = Array.isArray(o.material) ? o.material : [o.material];
          ms.forEach(function (mt) {
            if (!mt) return;
            ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'].forEach(function (k) {
              if (mt[k] && mt[k].dispose) mt[k].dispose();
            });
            mt.dispose();
          });
        }
      });
      while (blenderGroup.children.length) blenderGroup.remove(blenderGroup.children[0]);
    }

    function exitBlenderModel() {
      disposeBlenderScene();
      blenderGroup.visible = false;
      if (S.blenderActive) {
        S.blenderActive = false;
        scene.environment = null;
        root.visible = true;
        updateORTable();
        refresh();
        if (S.data) resetView(false);
      }
    }

    function applyBlenderTimeNorm(norm01) {
      if (!S.blenderMixer || !S.blenderActive) return 0;
      var u = Math.max(0, Math.min(1, +norm01 || 0));
      S.blenderTime = u;
      var dur = Math.max(0.05, S.blenderDur || 9);
      var tSec = u * Math.max(0.01, dur - 0.002);
      S.blenderMixer.setTime(tSec);
      S.blenderMixer.update(0);
      S.dirty = true;
      return u;
    }

    function loadBlenderModel(url, opts) {
      opts = opts || {};
      if (!THREE.GLTFLoader) return Promise.reject(new Error('GLTFLoader missing'));
      return new Promise(function (resolve, reject) {
        var loader = new THREE.GLTFLoader();
        loader.load(url, function (gltf) {
          disposeBlenderScene();
          var model = gltf.scene || (gltf.scenes && gltf.scenes[0]);
          if (!model) { reject(new Error('Empty glTF scene')); return; }
          model.traverse(function (o) {
            if (o.isMesh && o.material) {
              var ms = Array.isArray(o.material) ? o.material : [o.material];
              ms.forEach(function (mt) {
                mt.side = THREE.DoubleSide;
                if (mt.envMapIntensity != null) mt.envMapIntensity = 1.15;
                mt.needsUpdate = true;
              });
            }
          });
          var wrap = new THREE.Group();
          wrap.add(model);
          blenderGroup.add(wrap);
          wrap.updateMatrixWorld(true);
          var rawBox = new THREE.Box3().setFromObject(wrap);
          var rawCtr = new THREE.Vector3(), rawSz = new THREE.Vector3();
          rawBox.getCenter(rawCtr); rawBox.getSize(rawSz);
          var rawR = Math.max(rawSz.length() / 2, 0.001);
          var scaleF = 120 / rawR;
          wrap.scale.setScalar(scaleF);
          wrap.position.copy(rawCtr).multiplyScalar(-scaleF);
          blenderGroup.updateMatrixWorld(true);
          S.blenderBox = new THREE.Box3().setFromObject(blenderGroup);
          S.blenderDir = Array.isArray(opts.dir) ? opts.dir : [0.18, 0.14, 0.97];
          var clips = gltf.animations || [];
          var dur = clips.reduce(function (mx, c) { return Math.max(mx, c.duration || 0); }, 0) || opts.duration || 9.0;
          S.blenderDur = dur;
          if (clips.length) {
            S.blenderMixer = new THREE.AnimationMixer(model);
            clips.forEach(function (clip) {
              var act = S.blenderMixer.clipAction(clip);
              act.clampWhenFinished = true;
              if (THREE.LoopRepeat != null) act.setLoop(THREE.LoopRepeat, Infinity);
              act.play();
            });
          }
          S.blenderActive = true;
          S.onBlenderTime = typeof opts.onTime === 'function' ? opts.onTime : null;
          root.visible = false;
          orTableGroup.visible = false;
          blenderGroup.visible = true;
          var envRT = ensureBlenderEnv();
          if (envRT) scene.environment = envRT.texture;
          applyBlenderTimeNorm(opts.initialTime != null ? opts.initialTime : 0.25);
          S.blenderPlaying = opts.autoplay !== false;
          bestJob++;
          S.turntable = false;
          resetView(true);
          resolve({
            duration: dur,
            clips: clips.length,
            morphMeshes: (function () {
              var n = 0;
              model.traverse(function (o) { if (o.isMesh && o.morphTargetInfluences && o.morphTargetInfluences.length) n++; });
              return n;
            })()
          });
        }, undefined, function (err) {
          reject(err || new Error('glTF load failed'));
        });
      });
    }

    // ── 그리기 ───────────────────────────────────────────────
    // 넓게 보는 동안만 한 화면 픽셀 정도로 겹치는 꼭짓점을 묶는다.
    // 원래 정점과 법선을 공유하며 부품마다 별도의 인덱스만 보관한다.
    function cachePreview(m) {
      var g = m.geometry, pos = g.attributes.position.array, idx = g.index.array;
      var cell = Math.min(3.5, g.boundingSphere.radius / 10);
      if (!(cell > 0)) return;
      var bins = new Map(), remap = new Uint32Array(pos.length / 3);
      for (var i = 0; i < remap.length; i++) {
        var x = Math.floor(pos[3*i] / cell), y = Math.floor(pos[3*i+1] / cell), z = Math.floor(pos[3*i+2] / cell);
        var k = (x * 2048 + y) * 2048 + z;
        if (!bins.has(k)) bins.set(k, i);
        remap[i] = bins.get(k);
      }
      var reduced = new idx.constructor(idx.length), n = 0;
      for (var j = 0; j < idx.length; j += 3) {
        var a = remap[idx[j]], b = remap[idx[j+1]], c = remap[idx[j+2]];
        if (a === b || b === c || a === c) continue;
        reduced[n++] = a; reduced[n++] = b; reduced[n++] = c;
      }
      if (n < 120 || n > 0.85 * idx.length) return;
      var preview = new THREE.BufferGeometry();
      preview.setAttribute('position', g.attributes.position);
      preview.setAttribute('normal', g.attributes.normal);
      preview.setIndex(new THREE.BufferAttribute(reduced.slice(0, n), 1));
      preview.boundingSphere = g.boundingSphere;
      previews.push({ mesh:m, full:g, preview:preview, cell:cell });
    }
    function drawScene() {
      var detail = Math.min(window.devicePixelRatio || 1, 2);
      var ratio = moving ? Math.min(detail, 1) : detail;
      if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
      if (!moving) { renderer.render(scene, camera); return; }
      var tissue = tissueOn.value;
      // 가까이 확대했거나 병변·수술·경로를 보는 동안은 원본 모형만 쓴다.
      var mm = camera.position.distanceTo(controls.target) * 2 * Math.tan(camera.fov * Math.PI / 360) / S.vh;
      var simplify = !S.blenderActive && !S.lesionMode && !S.path && !S.slice.axis && !S.clip;
      try {
        tissueOn.value = 0;
        if (simplify) previews.forEach(function (p) {
          if (p.mesh.visible && p.mesh !== S.sel && !S.hl.has(p.mesh) && p.cell <= mm) p.mesh.geometry = p.preview;
        });
        renderer.render(scene, camera);
      } finally {
        // 선택·거리·병변 위치 계산에는 언제나 원본만 노출한다.
        if (simplify) previews.forEach(function (p) { p.mesh.geometry = p.full; });
        tissueOn.value = tissue;
      }
    }
    var lastFrameT = performance.now();
    var rotVec = new THREE.Vector3(), _pulsePt = new THREE.Vector3();
    function loop() {
      if (S.disposed) return;
      S.raf = requestAnimationFrame(loop);
      var nowT = performance.now();
      if (document.hidden) { lastFrameT = nowT; return; }
      var dt = Math.min(0.05, Math.max(0.001, (nowT - lastFrameT) / 1000));
      lastFrameT = nowT;
      doHover(nowT);
      if (S.tween) {
        var k = Math.min(1, (nowT - S.tween.t0) / S.tween.dur);
        var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        controls.target.lerpVectors(S.tween.from.t, S.tween.to.t, e);
        camera.position.lerpVectors(S.tween.from.p, S.tween.to.p, e);
        if (k >= 1) S.tween = null;
        S.dirty = true;
      } else if (S.turntable) {
        var angT = dt * (S.turntableSpeed || 0.42);
        rotVec.copy(camera.position).sub(controls.target);
        var ca = Math.cos(angT), sa = Math.sin(angT);
        var nx = rotVec.x * ca - rotVec.z * sa, nz = rotVec.x * sa + rotVec.z * ca;
        rotVec.x = nx; rotVec.z = nz;
        camera.position.copy(controls.target).add(rotVec);
        S.dirty = true;
      }
      if (controls.update()) S.dirty = true;
      if (S.blenderActive && S.blenderMixer && S.blenderPlaying) {
        var nextBT = (S.blenderTime + dt / Math.max(0.5, S.blenderDur || 9)) % 1;
        applyBlenderTimeNorm(nextBT);
        if (S.onBlenderTime) { try { S.onBlenderTime(nextBT); } catch (err) {} }
      }
      var hasPulse = (!S.blenderActive && (S.hl.size || S.riskHl.size || S.spreadPulses.length)) || S.markers.length > 0;
      var interactive = S.dirty;
      if (!S.idlePaused && hasPulse && (interactive || nowT - S.lastPulseT >= 75)) {
        S.lastPulseT = nowT;
        var t = nowT / 1000;
        if (!S.blenderActive && (S.hl.size || S.riskHl.size)) updateHighlightPulse(t);
        if (!S.blenderActive && S.spreadPulses.length) {
          for (var pi = 0; pi < S.spreadPulses.length; pi++) {
            var spP = S.spreadPulses[pi];
            var uP = (t * spP.speed + spP.offset) % 1;
            spP.curve.getPointAt(uP, _pulsePt);
            spP.mesh.position.copy(_pulsePt);
            spP.mesh.scale.setScalar(0.72 + 0.42 * Math.sin(uP * Math.PI));
          }
        }
        if (S.markers.length) {
          var s = 1 + 0.14 * Math.sin(t * 4);
          S.markers.forEach(function (entry) {
            entry.ring.scale.set(s, s, s);
            entry.ring.lookAt(camera.position);
          });
        }
        S.dirty = true;
      }
      if (S.dirty) {
        S.dirty = false;
        drawScene();
        placeLabels();
      }
    }
    loop();

    // ── API ──────────────────────────────────────────────────
    var api = {
      loadScene: function (name) {
        var go = function () {
          var d = window.BP3D && window.BP3D[name];
          if (!d) throw new Error('3D 장면 없음: ' + name);
          S.name = name;
          build(d);
          return api.getScene();
        };
        if (window.BP3D && window.BP3D[name]) return Promise.resolve().then(go);
        return loadScript(base + name + '.js').then(go);
      },
      setClassVisible: function (cls, on) { S.classVis[cls] = !!on; refresh(); },
      setClassOpacity: function (cls, a) { S.classOp[cls] = Math.max(0, Math.min(1, +a)); refresh(); },
      clearClassOpacity: function (cls) { delete S.classOp[cls]; refresh(); },
      setClassStyle: function (cls, st) {
        if (!cls || !st) return;
        var cur = S.classStyle[cls] || { sat: 1, light: 1, hue: 0 };
        if (st.sat != null) cur.sat = Math.max(0.2, Math.min(2.6, +st.sat));
        if (st.light != null) cur.light = Math.max(0.25, Math.min(2.2, +st.light));
        if (st.hue != null) cur.hue = Math.max(-0.5, Math.min(0.5, +st.hue));
        S.classStyle[cls] = cur;
        refresh();
      },
      getClassStyle: function (cls) {
        var cur = (S.classStyle && S.classStyle[cls]) || { sat: 1, light: 1, hue: 0 };
        return Object.assign({}, cur);
      },
      resetClassStyles: function () {
        S.classStyle = cloneDefaultClassStyles();
        refresh();
        return S.classStyle;
      },
      setPeriBoost: function (on) { S.periBoost = !!on; refresh(); },
      setPosture: function (mode, animate) {
        applyPostureTransform(mode);
        applyClip();
        refresh();
        if (S.data) resetView(animate !== false);
        return S.posture;
      },
      getPosture: function () { return S.posture; },
      setBrightness: function (f) {
        bright = Math.max(0.2, Math.min(2.2, +f || 0.8));
        hemi.intensity = LIGHT0.hemi * bright;
        key.intensity = LIGHT0.key * bright;
        fill.intensity = LIGHT0.fill * bright;
        rim.intensity = LIGHT0.rim * bright;
        if (THREE.ACESFilmicToneMapping != null) renderer.toneMappingExposure = 0.76 + 0.34 * bright;
        S.dirty = true;
      },
      /** 가려진 동맥 · 정맥 · 신경 비춰 보기 켜고 끄기 */
      setExterior: function (on) { S.exterior = !!on; refresh(); },
      setTissueDetail: function (on) { tissueOn.value = on ? 1 : 0; S.dirty = true; },
      // 선택 경로만 일시적으로 노출한다. 숨긴 부품/투명도/격리 집합은 변경하지 않는다.
      setVesselPath: function (ids, active) {
        var path = (ids || []).map(function (id) { return S.byId[id]; });
        if (path.length && (!ids.includes(active) || !path.every(function (m) {
          return m && ['artery','vein'].includes(m.userData.part.cls) && m.userData.part.cls === path[0].userData.part.cls;
        }))) return false;
        S.path = path.length ? new Set(path) : null;
        S.pathStep = S.path ? S.byId[active] : null;
        S.pathPoint = S.pathStep ? surfacePointFor(S.pathStep) : null;
        addLabel(S.pathStep);
        var mark = S.labelEls.get(S.pathStep);
        if (mark) {
          mark.removeAttribute('style');
          mark.className = 'path-anchor';
          mark.textContent = '';
        }
        refresh();
        return true;
      },
      setXray: function (on) { S.xray = !!on; refresh(); },
      getXray: function () { return S.xray; },
      /** 찾을 때 나머지를 옅게 할지(기본 켬) — 끄면 빛만 */
      setDimOnSearch: function (on) { S.dimPref = !!on; if (!on) S.dim = false; refresh(); },
      /** 지금 나머지를 옅게 한 상태인지 */
      isDimmed: function () { return S.dim && S.hl.size > 0; },
      setClassTint: function (cls, f) { if (f && f !== 1) S.tint[cls] = f; else delete S.tint[cls]; refresh(); },
      /** 장면 범위(중심 기준 mm) — [xmin, ymin, zmin, xmax, ymax, zmax] */
      getBounds: function () { return (S.data && S.data.bbox) || null; },
      highlight: function (ids, o) {
        o = o || {};
        bestJob++;   // 앞서 찾던 방향은 버림
        clearLesionModel(false);
        S.lesionMode = false;
        S.lesionMuscleFade = false;
        S.riskHl = new Set();
        S.hl = resolve(ids);
        S.ghost = !!o.ghost;
        S.dim = !!o.dim && S.dimPref && !S.ghost;
        if (o.reveal) S.hl.forEach(function (m) { S.hidden.delete(m); });   // 찾기 — 전에 두 번 눌러 숨긴 구조물이면 다시 보이게
        clipFor(S.hl);
        S.labelEls.forEach(function (el) { el.remove(); });
        S.labelEls = new Map();
        if (o.label !== false) S.hl.forEach(function (m) { addLabel(m); });
        refresh();
        if (S.hl.size && o.focus !== false) {
          S.autoFit = false;
          var b = worldBoxOf(S.hl), c = new THREE.Vector3(), sz = new THREE.Vector3();
          b.getCenter(c); b.getSize(sz);
          var r = Math.max(sz.length() / 2, 25), dist = fitDist(r * 1.6);
          fly(c, dist, null);   // 먼저 지금 방향에서 그 구조물로 다가감(바로 빛남)
          if (o.bestView) {     // bestView = 가리는 부품이 가장 적은 쪽을 찾아 끝나면 그쪽으로 돌림
            var hl = S.hl;
            bestDirAsync(hl, dist, function (d) { if (S.hl === hl) fly(c, dist, d); });
          }
        }
        return Array.from(S.hl).map(function (m) { return m.userData.part.id; });
      },
      /** 실제 골절 · 병변 강조(주 병변 적색 + 인접 위험 신경·혈관 청록색 동시 강조) */
      highlightLesion: function (partIds, riskPartIds, o) {
        o = o || {};
        bestJob++;
        S.lesionMode = true;
        S.hl = resolve(partIds);
        S.riskHl = resolve(riskPartIds || []);
        S.hl.forEach(function (m) { S.riskHl.delete(m); });
        var hasStructural = false, hasMuscleTarget = false;
        S.hl.forEach(function (m) {
          var cls = m.userData.part && m.userData.part.cls;
          if (cls === 'muscle') hasMuscleTarget = true;
          else if (cls === 'bone' || cls === 'cartilage' || cls === 'ligament' || cls === 'nerve' || cls === 'artery' || cls === 'vein') hasStructural = true;
        });
        S.lesionMuscleFade = (o.autoFadeMuscle !== false) && hasStructural && !hasMuscleTarget;
        S.ghost = !!o.ghost;
        S.dim = (o.dim !== false) && S.dimPref && !S.ghost;
        S.hl.forEach(function (m) { S.hidden.delete(m); });
        S.riskHl.forEach(function (m) { S.hidden.delete(m); });
        var both = new Set(S.hl);
        S.riskHl.forEach(function (m) { both.add(m); });
        clipFor(both);
        S.labelEls.forEach(function (el) { el.remove(); });
        S.labelEls = new Map();
        if (o.label !== false) {
          S.hl.forEach(function (m) { addLabel(m); });
          S.riskHl.forEach(function (m) { addLabel(m); });
        }
        updatePeriLesionTags();
        refresh();
        var focusSet = o.focusPart ? resolve([o.focusPart]) : null;
        if (!focusSet || !focusSet.size) focusSet = S.hl.size ? S.hl : both;
        if (focusSet.size && o.focus !== false) {
          S.autoFit = false;
          var b = worldBoxOf(focusSet), c = new THREE.Vector3(), sz = new THREE.Vector3();
          b.getCenter(c); b.getSize(sz);
          var r = Math.max(sz.length() / 2, 22);
          var fm = (o.focusPart && focusSet.size === 1) ? Array.from(focusSet)[0] : null;
          if (fm && Array.isArray(o.focusRel) && Math.max(sz.x, sz.y, sz.z) > medianSize(sz) * 2.1) {
            c = toWorldPt(anchorPointFor(fm, o.focusRel, 0.45));
            r = Math.max(36, Math.min(medianSize(sz) * 1.05, 86));
          }
          var dist = fitDist(r * 1.25);
          if (Array.isArray(o.viewDir) && o.viewDir.length >= 3) {
            fly(c, dist, toWorldDir(new THREE.Vector3().fromArray(o.viewDir)));
          } else {
            fly(c, dist, null);
            if (o.bestView) {
              var hl = S.hl;
              bestDirAsync(focusSet, dist, function (d) { if (S.hl === hl && S.lesionMode) fly(c, dist, d); }, c);
            }
          }
        }
        return Array.from(S.hl).map(function (m) { return m.userData.part.id; });
      },
      clearLesionHighlight: function () {
        S.lesionMode = false;
        S.lesionMuscleFade = false;
        S.turntable = false;
        S.riskHl = new Set();
        clearMarkers();
        clearLesionModel(false);
        api.clearHighlight();
      },
      setTurntable: function (on) { S.turntable = !!on; S.dirty = true; },
      isTurntable: function () { return !!S.turntable; },
      setLesionModel: function (model3d, surgical, opts) {
        opts = opts || {};
        S.lesionSpec = model3d || null;
        S.surgicalSpec = surgical || null;
        if ('stage' in opts) S.stageSpec = opts.stage || null;
        if ('allStages' in opts) S.allStages = opts.allStages || null;
        if (opts.stageIndex != null) S.stageIndex = +opts.stageIndex || 0;
        if (opts.severity != null) S.lesionSeverity = clamp01(+opts.severity);
        if (opts.showModel != null) S.lesionModelOn = !!opts.showModel;
        if (opts.showSurgical != null) S.surgicalOn = !!opts.showSurgical;
        if (opts.surgicalStep != null) S.surgicalStep = Math.max(1, Math.min(4, Math.round(+opts.surgicalStep || 4)));
        rebuildLesionModel();
      },
      setLesionStage: function (stageSpec) {
        S.stageSpec = stageSpec || null;
        rebuildLesionModel();
      },
      setLesionSeverity: function (sev) {
        S.lesionSeverity = clamp01(+sev);
        rebuildLesionModel();
      },
      setLesionModelVisible: function (on) {
        S.lesionModelOn = !!on;
        rebuildLesionModel();
      },
      setSurgicalGuideVisible: function (on) {
        S.surgicalOn = !!on;
        rebuildLesionModel();
      },
      setSurgicalStep: function (step) {
        S.surgicalStep = Math.max(1, Math.min(4, Math.round(+step || 4)));
        if (S.surgicalSpec) rebuildLesionModel();
        return S.surgicalStep;
      },
      getSurgicalStep: function () { return S.surgicalStep; },
      setLesionPalette: function (mode) {
        S.vividLesion = mode !== 'natural';
        if (S.lesionSpec || S.stageSpec) rebuildLesionModel();
        else refresh();
      },
      getLesionPalette: function () { return S.vividLesion ? 'vivid' : 'natural'; },
      setSlicePlane: function (opts) {
        if (!opts || opts.axis === null || opts.axis === '') {
          S.slice.axis = null;
        } else {
          if (opts.axis != null) S.slice.axis = (opts.axis === 'x' || opts.axis === 'y' || opts.axis === 'z') ? opts.axis : null;
          if (opts.t != null) S.slice.t = clamp01(+opts.t);
          if (opts.flip != null) S.slice.flip = !!opts.flip;
          if (opts.keepLesion != null) S.slice.keepLesion = !!opts.keepLesion;
        }
        applyClip();
        return api.getSlicePlane();
      },
      getSlicePlane: function () {
        return { axis: S.slice.axis, t: S.slice.t, flip: S.slice.flip, keepLesion: S.slice.keepLesion };
      },
      setCameraPreset: function (preset) {
        if (!S.data) return false;
        S.turntable = false;
        bestJob++;
        S.autoFit = false;
        if (preset === 'close') {
          if (S.blenderActive && S.blenderBox && !S.blenderBox.isEmpty()) {
            var bc0 = new THREE.Vector3(), bs0 = new THREE.Vector3();
            S.blenderBox.getCenter(bc0); S.blenderBox.getSize(bs0);
            fly(bc0, fitDist(Math.max(bs0.length() / 2, 10) * 0.72), null);
            return true;
          }
          var lm = S.lesionSpec && findPartMesh(S.lesionSpec.part);
          if (lm) {
            var lb = lm.geometry.boundingBox || (lm.geometry.computeBoundingBox(), lm.geometry.boundingBox);
            var lsz = new THREE.Vector3(); lb.getSize(lsz);
            var anchor = toWorldPt(anchorPointFor(lm, S.lesionSpec.rel, 0.45));
            var rr = Math.max(medianSize(lsz) * 0.95, 16);
            fly(anchor, fitDist(rr * 1.45), null);
            return true;
          }
          if (S.hl.size || S.sel) {
            var fset = S.hl.size ? S.hl : new Set([S.sel]);
            var fb = worldBoxOf(fset), fc = new THREE.Vector3(), fsz = new THREE.Vector3();
            fb.getCenter(fc); fb.getSize(fsz);
            fly(fc, fitDist(Math.max(fsz.length() / 2, 16) * 1.15), null);
            return true;
          }
          resetView(true);
          return false;
        }
        var dirs = S.posture === 'standing'
          ? { AP: [0, 0, 1], Lat: [1, 0, 0], Post: [0, 0, -1], Sup: [0, 1, 0.08] }
          : { AP: [0, 0.42, 0.91], Lat: [1, 0.25, 0], Post: [0, -0.45, -0.89], Sup: [0, 1, 0.05] };
        var dArr = dirs[preset];
        if (!dArr) return false;
        var curT = controls.target.clone();
        var curD = camera.position.distanceTo(curT);
        if (!curD || curD < 10) {
          var vb = (S.blenderActive && S.blenderBox && !S.blenderBox.isEmpty()) ? S.blenderBox : visBox(), vsz = new THREE.Vector3();
          vb.getSize(vsz);
          curD = fitDist(Math.max(vsz.length() / 2, 20));
        }
        fly(curT, curD, new THREE.Vector3().fromArray(dArr));
        return true;
      },
      loadBlenderModel: loadBlenderModel,
      setBlenderTime: function (norm01) { return applyBlenderTimeNorm(norm01); },
      setBlenderPlaying: function (on) { S.blenderPlaying = !!on; S.dirty = true; },
      isBlenderPlaying: function () { return !!S.blenderPlaying; },
      isBlenderActive: function () { return !!S.blenderActive; },
      exitBlenderModel: exitBlenderModel,
      clearLesionModel: function () {
        clearLesionModel(false);
        refresh();
      },
      setMarkers: setMarkers,
      clearMarkers: clearMarkers,
      clearHighlight: function () {
        bestJob++;
        S.lesionMode = false; S.lesionMuscleFade = false; S.turntable = false; S.riskHl = new Set(); S.lesionCenterLocal = null;
        clearLesionModel(false);
        S.hl = new Set(); S.ghost = false; S.dim = false; S.sel = null;
        S.meshes.forEach(function (m) { m.userData.nearLesion = false; });
        if (S.clipSusp) { S.clipSusp = false; applyClip(); }
        S.labelEls.forEach(function (el) { el.remove(); });
        S.labelEls = new Map();
        refresh();
      },
      isolate: function (ids) { var s = resolve(ids); S.hidden = new Set(); S.force = new Set(); S.iso = s.size ? s : null; refresh(); resetView(true); },
      showAll: function () {
        S.iso = null; S.hidden = new Set(); S.force = new Set();
        CLASSES.forEach(function (c) { S.classVis[c] = true; });
        refresh();
      },
      resetVisibility: function () { S.iso = null; S.classVis = {}; S.classOp = {}; S.force = new Set(); refresh(); },
      resetView: function () { resetView(true); },
      panBy: panBy,
      /** 이름 가리기 모드 — 마우스 올림 이름과 눌렀을 때 이름표를 끈다 */
      setQuizMode: function (on) {
        hoverTip = !on; selectOnPick = !on;
        if (on) { S.labelEls.forEach(function (el) { el.remove(); }); S.labelEls = new Map(); S.sel = null; tip.style.display = 'none'; }
        refresh();
      },
      /** 'pan' = 휠로 위아래 이동(기본) · 'zoom' = 휠로 확대 */
      setWheelMode: function (mode) { S.wheel = mode === 'zoom' ? 'zoom' : 'pan'; },
      clearLabels: function () { S.labelEls.forEach(function (el) { el.remove(); }); S.labelEls = new Map(); S.sel = null; refresh(); },
      /** 고른 부품만 남기기 — keepCls 의 부류(예: 뼈)는 같이 둔다 */
      showOnly: function (ids, keepCls, opt) {
        opt = opt || {};   // opt.ctx = 같이 보일 맥락 부품(이름표 없음) · opt.dir = 보는 방향(3D 도해 「3D로 돌려 보기」)
        var picked = resolve(ids), s2 = new Set(picked);
        if (opt.ctx) resolve(opt.ctx).forEach(function (m) { s2.add(m); });
        (keepCls || []).forEach(function (c) { S.meshes.forEach(function (m) { if (m.userData.part.cls === c) s2.add(m); }); });
        // 강조(층 · 검색)를 먼저 풀어야 고른 것만 남는다 — 강조된 부품은 iso 와 상관없이 보이기 때문
        clearLesionModel(false);
        S.hl = new Set(); S.riskHl = new Set(); S.lesionMode = false; S.ghost = false; S.dim = false;
        S.labelEls.forEach(function (el) { el.remove(); }); S.labelEls = new Map();
        S.hidden = new Set(); S.force = new Set(); S.iso = s2.size ? s2 : null;
        clipFor(picked);
        picked.forEach(function (m) { addLabel(m); });
        refresh();
        // 고른 부품에 맞춰 시점을 잡는다(뼈 전체가 아니라)
        if (picked.size) {
          S.autoFit = false;
          var b = worldBoxOf(picked), c = new THREE.Vector3(), sz = new THREE.Vector3();
          b.getCenter(c); b.getSize(sz);
          fly(c, fitDist(Math.max(sz.length() / 2, 25) * 1.3), opt.dir ? toWorldDir(new THREE.Vector3().fromArray(opt.dir)) : null);
        } else resetView(true);
      },
      hide: function (ids) { resolve(ids).forEach(function (m) { S.force.delete(m); if (S.hidden.has(m)) return; S.hidden.add(m); S.hideStack.push(m); S.hl.delete(m); S.riskHl.delete(m); if (S.sel === m) S.sel = null; var el = S.labelEls.get(m); if (el) { el.remove(); S.labelEls.delete(m); } }); refresh(); },
      unhide: function (ids) { resolve(ids).forEach(function (m) { S.hidden.delete(m); var k = S.hideStack.indexOf(m); if (k >= 0) S.hideStack.splice(k, 1); }); refresh(); },
      /** 방금 숨긴 것 하나 되살리기 — 되살린 부품 정보를 돌려준다 */
      undoHide: function () {
        while (S.hideStack.length) {
          var m = S.hideStack.pop();
          if (S.hidden.has(m)) { S.hidden.delete(m); refresh(); try { onHide(info(m), false); } catch (err) {} return info(m); }
        }
        return null;
      },
      borrow: borrow,
      /** 지금 장면 자료(offset 등) */
      getData: function () { return S.data; },
      isHidden: function (id) { var m = S.byId[id]; return !!(m && S.hidden.has(m)); },
      /** 지금 보이는지(투명도와 상관없이 켜져 있는지) — 보이기 칸 체크 맞추기 */
      isVisible: function (id) { var m = S.byId[id]; return !!(m && effVis(m)); },
      /** 부품 켜고 끄기(보이기 칸) — 켜면 분류를 껐거나 기본 숨김 · 이것만 보기여도 보이고, 끄면 숨김(되돌리기 목록에는 안 넣음) */
      setVisible: function (ids, on) {
        resolve(ids).forEach(function (m) {
          if (on) { S.hidden.delete(m); S.force.add(m); var k = S.hideStack.indexOf(m); if (k >= 0) S.hideStack.splice(k, 1); }
          else { S.force.delete(m); S.hidden.add(m); S.hl.delete(m); if (S.sel === m) S.sel = null; var el = S.labelEls.get(m); if (el) { el.remove(); S.labelEls.delete(m); } }
        });
        refresh();
      },
      /** 그 부품을 회전 중심으로 — 예전 「두 번 누르기 = 중심」을 버튼으로 옮김 */
      focusPart: function (id) {
        var s2 = resolve([id]); if (!s2.size) return;
        S.autoFit = false;
        var b = worldBoxOf(s2), c = new THREE.Vector3(), sz = new THREE.Vector3();
        b.getCenter(c); b.getSize(sz);
        fly(c, fitDist(Math.max(sz.length() / 2, 25) * 1.6));
      },
      unhideAll: function () { S.hidden = new Set(); S.hideStack = []; S.iso = null; refresh(); },
      onVisChange: function (fn) { onVisChange = fn; S.visSig = ''; refresh(); },
      zoomBy: zoomBy,
      setSpeed: setSpeed,
      /** 0 = 보이는 모형의 맨 아래, 1 = 맨 위 — 회전 중심을 그 높이로 옮긴다 */
      setHeight: function (t) {
        var b = visBox(); if (b.isEmpty()) return;
        var y = b.min.y + Math.max(0, Math.min(1, t)) * (b.max.y - b.min.y);
        var dy = y - controls.target.y;
        S.tween = null; S.autoFit = false;
        camera.position.y += dy; controls.target.y = y;
        controls.update(); S.dirty = true;
      },
      getHeight: function () {
        var b = visBox(); if (b.isEmpty()) return 0.5;
        return (controls.target.y - b.min.y) / Math.max(1e-6, b.max.y - b.min.y);
      },
      /** 'rotate' = 끌면 회전(기본) · 'pan' = 끌면 위아래·좌우 이동 */
      setDragMode: function (mode) {
        var pan = mode === 'pan';
        controls.mouseButtons = { LEFT: pan ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: pan ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN };
        if (THREE.TOUCH) controls.touches = { ONE: pan ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
      },
      setLabelsVisible: function (on) { S.labels = !!on; S.dirty = true; },
      setIdlePaused: function (on) { S.idlePaused = !!on; if (!S.idlePaused) S.dirty = true; },
      setClipping: function (c) {
        S.clipSusp = false;
        if (c === true) S.clip = (S.data && S.data.clip) || { axis: 'x', value: 0, keep: 'neg' };
        else if (!c) S.clip = null;
        else S.clip = c;
        applyClip();
      },
      getClipping: function () { return S.clip; },
      getParts: function () {
        return S.meshes.map(function (m) { var o = info(m); o.visible = m.visible; o.kos = m.userData.part.kos || null; return o; });
      },
      getScene: function () {
        var d = S.data;
        if (!d) return null;
        var cls = {};
        d.parts.forEach(function (p) { cls[p.cls] = (cls[p.cls] || 0) + 1; });
        return { id: d.id, title: d.title, note: d.note, attr: d.attr, classes: cls, parts: d.parts.length, clip: d.clip };
      },
      classColors: CLS_COLOR,
      renderer: renderer, camera: camera, controls: controls,
      dispose: function () {
        S.disposed = true;
        cancelAnimationFrame(S.raf);
        if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
        cv.removeEventListener('pointerdown', onDown);
        cv.removeEventListener('pointerup', onUp);
        cv.removeEventListener('pointercancel', cancelPointer);
        cv.removeEventListener('lostpointercapture', cancelPointer);
        clearTimeout(settle);
        cv.removeEventListener('pointermove', onMove);
        cv.removeEventListener('pointerleave', onLeave);
        cv.removeEventListener('dblclick', onDbl);
        cv.removeEventListener('wheel', onWheel);
        cv.removeEventListener('keydown', onKey);
        clearScene();
        disposeBlenderScene();
        if (S.blenderEnv && S.blenderEnv.dispose) S.blenderEnv.dispose();
        blenderGroup.removeFromParent && blenderGroup.removeFromParent();
        orPadMesh.geometry.dispose(); orPadMesh.material.dispose();
        orRailF.geometry.dispose(); orRailB.geometry.dispose(); orRailMat.dispose();
        orTableGroup.removeFromParent && orTableGroup.removeFromParent();
        disposeGroup(sliceFrame);
        root.remove(sliceFrame);
        if (TEX && TEX.dispose) TEX.dispose();
        controls.dispose();
        renderer.dispose();
        if (renderer.forceContextLoss) renderer.forceContextLoss();
        cv.remove(); overlay.remove();
      }
    };
    return api;
  }

  window.Viewer3D = { createViewer: createViewer, CLASS_COLORS: CLS_COLOR, CLASSES: CLASSES };
})();
