/* MedKOS 3D 아틀라스 — 공개 3D 인체 모형 + 실제 골절·임상 병변 뷰어 + 3D 위치 퀴즈.
   자료: atlas3d-data.js(window.ATLAS3D) + atlas3d-lesions.js(window.ATLAS3D_LESIONS) + assets/atlas3d/models/<장면>.js
   뷰어: assets/atlas3d/lib/viewer3d.js (three.js r147) · 확대 판독: zoom.js (MedkosZoom). */
(function () {
  'use strict';
  const A = window.ATLAS3D || { scenes: [], areas: [], layers: [], sources: [] };
  const LDATA = window.ATLAS3D_LESIONS || { categories: {}, lesions: [], byScene: {}, byConcept: {}, byQuestion: {} };
  const SCENES = A.scenes || [], LAYERS = A.layers || [];
  const LESIONS = LDATA.lesions || [];
  const CAT_LABELS = LDATA.categories || { fracture: '골절', dislocation: '탈구 · 아탈구', vascular: '혈관', lesion: '장기 · 종괴' };
  const BASE = 'assets/atlas3d/', VER = '?v=63&b=' + (A.built || '0');
  const PROGRESS_KEY = 'medkos_atlas3d_progress';
  const fmtName = (en, ko, fb) => (en && ko && en !== ko ? `${en} (${ko})` : (en || ko || fb || ''));
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('medkos_atlas3d_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('medkos_atlas3d_' + k, JSON.stringify(v)); } catch (e) { /* 저장 못 해도 화면은 그대로 */ } },
  };
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/\barter(y|ies)\b/g, 'a').replace(/\bnerves?\b/g, 'n').replace(/\bveins?\b/g, 'v')
      .replace(/\bmuscles?\b/g, 'm').replace(/\bligaments?\b/g, 'lig').replace(/\bthe\b/g, '')
      .replace(/[\s.,·\-_'’"()\[\]/]/g, '');
  }
  const noSideKo = s => norm(s).replace(/^(오른|왼)/, ''), noSideEn = s => norm(s).replace(/^(right|left)/, '');
  const CLS_KO = {
    muscle: 'Muscles (근육)', artery: 'Artery (동맥)', vein: 'Vein (정맥)', nerve: 'Nerve (신경)',
    ligament: 'Ligament (인대)', organ: 'Organ (장기)', bone: 'Bone (뼈)', cartilage: 'Cartilage (연골)',
    space: 'Space (부위 · 공간)', bursa: 'Bursa (윤활주머니 · 힘줄집)', lymph: 'Lymph (림프절)', other: 'Other (기타)'
  };
  const SEARCH_HL = { focus: true, bestView: true, reveal: true, dim: true };
  const sceneById = new Map(SCENES.map(s => [s.id, s]));
  const lesionById = new Map(LESIONS.map(l => [l.id, l]));
  const root = $('#atlas');
  if (!SCENES.length) { root.innerHTML = '<div class="empty">3D 장면 자료(atlas3d-data.js)를 불러오지 못했습니다.</div>'; return; }

  const cntEl = $('#lesionCount');
  if (cntEl) cntEl.textContent = LESIONS.length ? `(${LESIONS.length})` : '';

  root.innerHTML = `
    <div class="at-body">
    <aside class="at-side" id="at-side">
      <button class="btn at-sidebtn" id="side-btn" aria-expanded="false">목록 고르기 ▾</button>
      <nav class="at-areas" id="sp-groups" aria-label="장면 목록"></nav>
      <div class="at-lside" id="ls-side" hidden>
        <div class="ls-prog" id="ls-prog"></div>
        <input class="search" id="ls-q" type="search" placeholder="골절 · 병변 · 질환 찾기" autocomplete="off">
        <div class="at-cats" id="ls-cats"></div>
        <div class="ls-list" id="ls-list"></div>
      </div>
    </aside>
    <div class="three-wrap">
      <div class="tcol">
        <div class="at-quizbar" id="at-quizbar" hidden></div>
        <div class="three" id="three"><div class="hud" id="hud">
          <button class="btn sm" id="t-more" aria-expanded="true" title="조작 단추 펴기 · 접기">⚙ 보기 설정</button>
          <button class="btn sm" id="t-drag" aria-pressed="false" title="끌었을 때 돌릴지, 옮길지">끌기: 돌리기</button>
          <button class="btn sm" id="t-nolab" title="화면의 이름표를 모두 지움">이름표 지우기</button>
          <button class="btn sm" id="t-undo" title="마지막으로 숨긴 구조물 하나를 되살림">방금 숨긴 것 되돌리기</button>
          <button class="btn sm" id="t-xray" aria-pressed="true" title="동맥 · 신경이 뼈 · 근육 · 장기 뒤나 속으로 들어간 구간을 옅게 비춰 보여 줌">가려진 혈관 · 신경 비춰 보기</button>
          <button class="btn sm" id="t-dim" aria-pressed="true" title="찾은 구조물만 빛나고 나머지는 옅게 — 빈 곳을 한 번 누르면 원래 색">찾으면 주변 옅게</button>
          <button class="btn sm" id="t-bonesolid" aria-pressed="false" title="뼈를 불투명하게 — 신경 · 혈관이 어느 구멍으로 드나드는지 보임">뼈 불투명 (구멍 보기)</button>
          <span class="skullbase" id="t-skullbase" hidden><button class="btn sm" id="t-sbase" aria-pressed="false" title="머리뼈 벽을 잘라 내고 바닥(구멍)만 — 신경 · 혈관은 자르지 않음">머리뼈바닥만</button>
            <label class="note">자르는 높이 <input type="range" id="t-sbase-h" min="0" max="100" value="40"></label></span>
          <button class="btn sm" id="t-unhide" title="숨긴 구조물을 모두 다시 보이기">숨긴 것 모두 되돌리기</button>
          <button class="btn sm" id="t-pins" aria-pressed="false" hidden title="이 장면에 연결된 실제 골절 · 병변 위치를 핀으로 표시">🦴 병변 핀</button>
          <span class="hint">두 번 누르기 = 그 구조물 숨기기 · 휠 = 확대 · 위아래는 오른쪽 막대 · ▲▼ · 오른쪽 끌기 = 옮기기</span></div>
        <div class="vpresets" id="vpresets" aria-label="방사선 시점 프리셋">
          <button type="button" data-vpreset="AP" title="전후면 (Anterior-Posterior)">AP</button>
          <button type="button" data-vpreset="Lat" title="측면 (Lateral)">Lat</button>
          <button type="button" data-vpreset="Post" title="후면 (Posterior)">Post</button>
          <button type="button" data-vpreset="Sup" title="위에서 (Superior)">Sup</button>
          <button type="button" data-vpreset="close" title="병변 부위 밀착 확대">🔎 밀착</button>
          <button type="button" id="t-dark3d" aria-pressed="false" title="3D 다크 스튜디오 배경 전환">🌃 다크</button>
        </div>
        <div class="hbar" title="보는 높이(위 ↔ 아래)"><span>위</span><div class="htrack" id="t-height" role="slider" aria-label="보는 높이" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" tabindex="0"><i class="hthumb"></i></div><span>아래</span></div>
        <div class="pad" aria-label="화면 이동">
          <button data-pan="0,1" aria-label="위로">▲</button><button data-zoom="0.8" aria-label="확대">+</button>
          <button data-pan="-1,0" aria-label="왼쪽">◀</button><button data-reset aria-label="처음 시점">↺</button><button data-pan="1,0" aria-label="오른쪽">▶</button>
          <button data-pan="0,-1" aria-label="아래로">▼</button><button data-zoom="1.25" aria-label="축소">−</button>
        </div></div>
        <div class="lesion-3dbar" id="lesion-3dbar" hidden></div>
        <div class="pick" id="pick">구조물을 눌러 보세요.</div>
      </div>
      <div class="insp-col" id="insp-col">
        <div class="insp-tabs" id="insp-tabs" role="tablist" aria-label="오른쪽 제어 패널" hidden>
          <button type="button" class="insp-tab" data-itab="lesion" role="tab" aria-selected="true">🦴 영상 · 병기</button>
          <button type="button" class="insp-tab" data-itab="layers" role="tab" aria-selected="false">🎛 해부 레이어</button>
        </div>
        <section class="panel lesion-panel" id="lesion-panel" hidden></section>
        <div class="panel" id="tpanel">
          <input class="search" id="t-q" type="search" placeholder="구조물 찾기 — English · 한글 (Enter)" autocomplete="off" style="max-width:none">
          <div class="hits" id="t-hits" hidden></div>
          <div class="btnrow"><button class="btn" id="t-reset">시점 처음으로</button><button class="btn" id="t-all">전부 보이기</button></div>
          <p class="sec-title">층별로 벗기기</p><div id="t-layers"></div>
          <p class="sec-title">보이기</p><div id="clsbox" style="display:grid;gap:6px"></div>
          <p class="sec-title">🔪 3D CT/MRI 단면 절단</p><div class="slice-box" id="t-slice-ctl"></div>
          <p class="sec-title">투명도</p>
          <label>근육 <input type="range" id="op-muscle" min="0" max="100" value="100"></label>
          <label>뼈 <input type="range" id="op-bone" min="0" max="100" value="100"></label>
          <label>장기 <input type="range" id="op-organ" min="0" max="100" value="100"></label>
          <label>밝기 <input type="range" id="t-bright" min="40" max="130" value="80" title="화면 밝기 — 옅은 곳이 하얗게 날아가면 낮추세요"></label>
          <p class="attr note" id="t-attr"></p>
        </div>
      </div>
    </div>
    </div>
    <details class="at-src"><summary>모형 · 임상 영상 출처 · 라이선스 (${(A.sources || []).length}곳 + 검증 오픈데이터)</summary>
      <ul>${(A.sources || []).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a> — ${esc(s.by)} · ${esc(s.lic)}</li>`).join('')}</ul>
      <p>장면마다 쓰인 모형은 장면 이름 옆 꼬리표와 화면 아래 출처 줄에, 실제 골절·병변 영상은 각 영상 카드 하단 출처에 나옵니다.
      고친 내용과 전문은 <a href="${BASE}ATTRIBUTION.txt">ATTRIBUTION.txt</a>.</p></details>`;

  let viewer = null, sceneLoaded = null, pendingHL = null, pendingAction = null, lastPick = null;
  let mode = 'anatomy'; // 'anatomy' | 'lesions' | 'quiz'
  let showScenePins = store.get('pins', false);
  let lesionId = (LESIONS[0] && LESIONS[0].id) || null;
  let lesionCat = 'all', lesionQuery = '', mediaIdx = 0, revealFindings = false, imgInverted = false;
  let lesionModelOn = true, lesionSev = 1, vividLesion = store.get('vivid', true), surgicalOn = false, surgicalStep = 1, showLesionPins = false;
  let darkStudio = store.get('dark3d', false);
  let sliceOpen = false, sliceState = { axis: null, t: 50, flip: false, keepLesion: true };
  let lesionProg = (() => { try { const v = localStorage.getItem(PROGRESS_KEY); return v ? (JSON.parse(v) || {}) : {}; } catch (e) { return {}; } })();
  let siteIdx = 0, stageIdx = 0, inspTab = 'lesion', lesionSubTab = 'stage';
  let playTimer = null, playPlaying = false;
  let surgPlayTimer = null, surgPlaying = false;
  let spreadPlayTimer = null, spreadPlaying = false, spreadPct = 0;
  let blenderMode = false, blenderLoading = false, blenderPlaying = false, blenderT = 0.25, mediaTab = 'imaging';
  const quiz = { deck: [], pos: 0, ok: 0, total: 0, answered: false, mediaIdx: 0, hintShown: false, lastVerdict: null };

  function getProg(id) { return (id && lesionProg[id]) || {}; }
  function saveProg() { try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(lesionProg)); } catch (e) {} }
  function toggleProg(id, key) {
    if (!id) return;
    const cur = { ...(lesionProg[id] || {}) };
    cur[key] = !cur[key];
    if (!cur.star && !cur.done) delete lesionProg[id];
    else lesionProg[id] = cur;
    saveProg();
    paintLesionSide();
    const l = lesionById.get(id);
    if (l && mode === 'lesions' && lesionId === id) renderLesionPanel(l);
  }

  function applyDarkStudio(on) {
    darkStudio = !!on;
    $('#three').classList.toggle('dark-studio', darkStudio);
    const btn = $('#t-dark3d');
    if (btn) {
      btn.setAttribute('aria-pressed', String(darkStudio));
      btn.textContent = darkStudio ? '☀️ 라이트' : '🌃 다크';
    }
    store.set('dark3d', darkStudio);
  }
  applyDarkStudio(darkStudio);
  $('#vpresets').addEventListener('click', e => {
    const vp = e.target.closest('[data-vpreset]');
    if (vp) {
      stopPlay();
      if (viewer && viewer.setCameraPreset) viewer.setCameraPreset(vp.dataset.vpreset);
      return;
    }
    if (e.target.closest('#t-dark3d')) applyDarkStudio(!darkStudio);
  });

  function sliceControlsHtml(withKeep) {
    const axes = [
      ['', '끄기'],
      ['y', '축상 Axial'],
      ['z', '관상 Coronal'],
      ['x', '시상 Sagittal'],
    ];
    const axOn = !!sliceState.axis;
    return `<div class="slice-ctl">
      <div class="btnrow">${axes.map(([ax, lbl]) => `<button type="button" class="btn sm" data-slice-axis="${esc(ax)}" aria-pressed="${(sliceState.axis || '') === ax}">${esc(lbl)}</button>`).join('')}</div>
      <label class="slice-slider"><span class="note">위치</span><input type="range" data-slice-pos="1" min="5" max="95" value="${sliceState.t}" ${axOn ? '' : 'disabled'} /><span class="note slice-pct">${sliceState.t}%</span></label>
      <button type="button" class="btn sm" data-slice-flip="1" aria-pressed="${sliceState.flip}" ${axOn ? '' : 'disabled'}>⇄ 반전</button>
      ${withKeep ? `<label class="toggle slice-keep"><input type="checkbox" data-slice-keep="1" ${sliceState.keepLesion ? 'checked' : ''} /> 병변 유지</label>` : ''}
    </div>`;
  }
  function syncSliceContainer(box, withKeep) {
    if (!box) return;
    if (!box.querySelector('[data-slice-axis]')) {
      box.innerHTML = sliceControlsHtml(withKeep);
      return;
    }
    const axOn = !!sliceState.axis;
    $$('[data-slice-axis]', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sliceAxis === (sliceState.axis || ''))));
    const rng = $('[data-slice-pos]', box);
    if (rng) {
      rng.disabled = !axOn;
      if (document.activeElement !== rng) rng.value = String(sliceState.t);
    }
    const pct = $('.slice-pct', box);
    if (pct) pct.textContent = `${sliceState.t}%`;
    const fl = $('[data-slice-flip]', box);
    if (fl) { fl.disabled = !axOn; fl.setAttribute('aria-pressed', String(sliceState.flip)); }
    const kp = $('[data-slice-keep]', box);
    if (kp) kp.checked = !!sliceState.keepLesion;
  }
  function syncSliceUI() {
    syncSliceContainer($('#t-slice-ctl'), false);
    const lTray = $('#l-slice-ctl');
    if (lTray) {
      lTray.hidden = !(sliceOpen || sliceState.axis);
      syncSliceContainer(lTray, true);
    }
    const lOpenBtn = $('[data-lslice-open]');
    if (lOpenBtn) lOpenBtn.setAttribute('aria-pressed', String(sliceOpen || !!sliceState.axis));
  }
  function applySlice(patch) {
    Object.assign(sliceState, patch || {});
    if (sliceState.axis === '') sliceState.axis = null;
    if (viewer && viewer.setSlicePlane) {
      viewer.setSlicePlane({
        axis: sliceState.axis,
        t: sliceState.t / 100,
        flip: sliceState.flip,
        keepLesion: sliceState.keepLesion,
      });
    }
    syncSliceUI();
  }
  syncSliceUI();
  $('#t-slice-ctl').addEventListener('click', e => {
    const ab = e.target.closest('[data-slice-axis]');
    if (ab) { applySlice({ axis: ab.dataset.sliceAxis || null }); return; }
    if (e.target.closest('[data-slice-flip]')) applySlice({ flip: !sliceState.flip });
  });
  $('#t-slice-ctl').addEventListener('input', e => {
    if (e.target && e.target.dataset && e.target.dataset.slicePos) applySlice({ t: Number(e.target.value) });
  });

  const sideCollapseBtn = $('#side-collapse');
  function applySideCollapse(on) {
    $('.at-body').classList.toggle('side-collapsed', !!on);
    if (sideCollapseBtn) {
      sideCollapseBtn.setAttribute('aria-pressed', String(!!on));
      sideCollapseBtn.textContent = on ? '▶ 목록 열기' : '◀ 목록 접기';
    }
  }
  applySideCollapse(store.get('sideCollapsed', false));
  if (sideCollapseBtn) sideCollapseBtn.addEventListener('click', () => {
    const next = !$('.at-body').classList.contains('side-collapsed');
    store.set('sideCollapsed', next);
    applySideCollapse(next);
  });

  function syncInspTabs() {
    const isLesion = mode === 'lesions';
    $('.at-body').classList.toggle('mode-lesions', isLesion);
    $('#insp-tabs').hidden = !isLesion;
    $('#lesion-3dbar').hidden = !isLesion;
    if (isLesion) {
      $$('#insp-tabs [data-itab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.itab === inspTab)));
      $('#lesion-panel').hidden = inspTab !== 'lesion';
      $('#tpanel').hidden = inspTab !== 'layers';
    } else {
      $('#lesion-panel').hidden = true;
      $('#tpanel').hidden = false;
    }
  }
  $('#insp-tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-itab]'); if (!b) return;
    inspTab = b.dataset.itab;
    syncInspTabs();
  });

  const pick = html => { $('#pick').innerHTML = html; };
  const curData = () => (window.BP3D || {})[sceneLoaded] || {};
  const sceneLesions = sid => (LDATA.byScene && LDATA.byScene[sid] || []).map(id => lesionById.get(id)).filter(Boolean);

  /* ── 확대 보기 (zoom.js 위임) ── */
  function zoomMedia(m) {
    if (!m || !m.src) return;
    const alt = m.findings || m.title || '임상 영상';
    if (typeof window.openZoom === 'function') {
      window.openZoom(m.src, alt, { modality: m.modality || '', caption: m.findings || m.caption || '' });
    }
  }

  /* ── 장면 고르기: 부위 묶음 → 장면 ── */
  const sp = { group: store.get('group', null) };
  const groups = () => (A.areas || []).map(a => [a, SCENES.filter(s => s.area === a)]).filter(g => g[1].length);
  function paintPicker() {
    const gs = groups();
    if (!gs.some(([k]) => k === sp.group)) sp.group = (gs.find(([, l]) => l.some(s => s.id === sceneLoaded)) || gs[0])[0];
    const row = s => {
      const [main, ...rest] = s.title.split(' — ');
      const lcnt = (LDATA.byScene && LDATA.byScene[s.id] || []).length;
      return `<button class="scrow" data-sc="${esc(s.id)}" title="${esc(s.note || '')}" aria-pressed="${s.id === sceneLoaded}">
        <span class="t">${esc(main)}${lcnt ? ` <span class="badge">병변 ${lcnt}</span>` : ''}${rest.length ? `<small>${esc(rest.join(' — '))}</small>` : ''}</span><span class="srcchip">${esc(s.src)}</span></button>`;
    };
    const sexOf = s => (/여성|음핵/.test(s.title) ? '여성' : /남성/.test(s.title) ? '남성' : '남녀 공통 · 주변');
    const rows = l => {
      const kinds = ['남성', '여성', '남녀 공통 · 주변'].filter(x => l.some(s => sexOf(s) === x));
      if (kinds.length < 3) return l.map(row).join('');
      return kinds.map(x => `<p class="subh">${x}</p>` + l.filter(s => sexOf(s) === x).map(row).join('')).join('');
    };
    $('#sp-groups').innerHTML = gs.map(([k, l]) => {
      const open = k === sp.group, has = l.some(s => s.id === sceneLoaded);
      return `<div class="area${open ? ' open' : ''}"><button class="areah${has ? ' has' : ''}" data-spg="${esc(k)}" aria-expanded="${open}">${esc(k)}<span class="k">${l.length}</span></button>${open ? `<div class="arealist">${rows(l)}</div>` : ''}</div>`;
    }).join('');
    updateSideBtn();
  }
  function updateSideBtn() {
    if (mode === 'lesions') {
      const l = lesionById.get(lesionId);
      $('#side-btn').textContent = '병변 고르기' + (l ? ' — ' + l.title.split(' (')[0] : '') + ' ▾';
    } else if (mode === 'quiz') {
      const l = quiz.deck[quiz.pos];
      $('#side-btn').textContent = '퀴즈 진행' + (l ? ` (${quiz.pos + 1}/${quiz.deck.length})` : '') + ' ▾';
    } else {
      const cur = sceneById.get(sceneLoaded);
      $('#side-btn').textContent = '장면 고르기' + (cur ? ' — ' + cur.title.split(' — ')[0] : '') + ' ▾';
    }
  }
  function followPicker(id) {
    const g = groups().find(([, l]) => l.some(s => s.id === id)); if (g) sp.group = g[0];
    paintPicker();
  }
  $('#sp-groups').addEventListener('click', e => {
    const b = e.target.closest('[data-sc]');
    if (b) { $('#at-side').classList.remove('open'); $('#side-btn').setAttribute('aria-expanded', 'false'); loadScene(b.dataset.sc); return; }
    const g = e.target.closest('[data-spg]'); if (g) { sp.group = g.dataset.spg; store.set('group', sp.group); paintPicker(); }
  });
  $('#side-btn').addEventListener('click', e => { const on = $('#at-side').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(on)); });

  /* ── 병변 목록 (왼쪽 서랍) ── */
  function filteredLesions() {
    const q = (lesionQuery || '').trim().toLowerCase();
    return LESIONS.filter(l => {
      const pr = getProg(l.id);
      if (lesionCat === 'starred' && !pr.star) return false;
      if (lesionCat === 'todo' && pr.done) return false;
      if (lesionCat === 'staging' && !l.staging) return false;
      if (lesionCat === 'surgical' && !l.surgical) return false;
      if (!['all', 'starred', 'todo', 'staging', 'surgical'].includes(lesionCat) && l.category !== lesionCat) return false;
      if (!q) return true;
      const stWords = l.staging ? [
        ...(l.staging.sites || []).flatMap(s => [s.label, s.en, s.partLabel]),
        ...(l.staging.stages || []).flatMap(s => [s.label, s.tnm, s.summary]),
      ] : [];
      const hay = [l.title, l.en, l.area, l.summary, ...(l.partLabels || []), ...(l.riskLabels || []), ...stWords].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }
  function paintLesionSide() {
    const doneCnt = LESIONS.filter(l => getProg(l.id).done).length;
    const starCnt = LESIONS.filter(l => getProg(l.id).star).length;
    const progPct = LESIONS.length ? Math.round(doneCnt * 100 / LESIONS.length) : 0;
    const progEl = $('#ls-prog');
    if (progEl) {
      progEl.innerHTML = `<div class="ls-prog-top"><span>학습 완료 <b>${doneCnt}</b> / ${LESIONS.length}</span><span>★ ${starCnt}</span></div><div class="ls-prog-track"><i style="width:${progPct}%"></i></div>`;
    }
    const cats = ['all', 'starred', 'todo', 'staging', 'surgical', ...Object.keys(CAT_LABELS)];
    $('#ls-cats').innerHTML = cats.map(c => {
      const cnt = c === 'all' ? LESIONS.length
        : c === 'starred' ? starCnt
          : c === 'todo' ? (LESIONS.length - doneCnt)
            : c === 'staging' ? LESIONS.filter(l => l.staging).length
              : c === 'surgical' ? LESIONS.filter(l => l.surgical).length
                : LESIONS.filter(l => l.category === c).length;
      const label = c === 'all' ? '전체' : c === 'starred' ? '★ 중요' : c === 'todo' ? '미학습' : c === 'staging' ? '🎯 병기 3D' : c === 'surgical' ? '🔧 수술 3D' : CAT_LABELS[c];
      return `<button type="button" class="chip" data-lcat="${esc(c)}" aria-pressed="${lesionCat === c}">${esc(label)} ${cnt}</button>`;
    }).join('');
    const list = filteredLesions();
    if (!list.length) { $('#ls-list').innerHTML = '<p class="note" style="padding:8px">일치하는 병변이 없습니다.</p>'; return; }
    const byArea = new Map();
    list.forEach(l => {
      if (!byArea.has(l.area)) byArea.set(l.area, []);
      byArea.get(l.area).push(l);
    });
    let html = '';
    byArea.forEach((items, area) => {
      html += `<div class="ls-group">${esc(area)} (${items.length})</div>`;
      html += items.map(l => {
        const pr = getProg(l.id);
        return `<button type="button" class="ls-row${pr.done ? ' is-done' : ''}" data-lid="${esc(l.id)}" aria-pressed="${mode === 'lesions' && l.id === lesionId}">
          <span class="ls-row-top"><span class="ls-cat ${esc(l.category)}">${esc(CAT_LABELS[l.category] || l.category)}</span><span>${pr.star ? '<span class="ls-star-ic" title="중요">★</span> ' : ''}${pr.done ? '<span class="ls-done-ic" title="학습 완료">✓</span> ' : ''}${l.blender ? '<span class="ls-blend-badge">🎬 Blender</span> ' : ''}${l.staging ? '<span class="ls-stage-badge">📈 병기</span> ' : ''}${l.surgical ? '<span class="ls-surg-badge">🔧 수술</span> ' : ''}<span class="note">영상 ${(l.media || []).length}</span></span></span>
          <span class="ls-row-t">${esc(l.title)}</span>
        </button>`;
      }).join('');
    });
    $('#ls-list').innerHTML = html;
    updateSideBtn();
  }
  $('#ls-cats').addEventListener('click', e => {
    const b = e.target.closest('[data-lcat]'); if (!b) return;
    lesionCat = b.dataset.lcat;
    paintLesionSide();
  });
  $('#ls-q').addEventListener('input', e => {
    lesionQuery = e.target.value || '';
    paintLesionSide();
  });
  $('#ls-list').addEventListener('click', e => {
    const b = e.target.closest('[data-lid]'); if (!b) return;
    $('#at-side').classList.remove('open'); $('#side-btn').setAttribute('aria-expanded', 'false');
    if (mode === 'quiz') {
      const idx = quiz.deck.findIndex(x => x.id === b.dataset.lid);
      if (idx >= 0) { quiz.pos = idx; startQuizItem(); return; }
    }
    selectLesion(b.dataset.lid);
  });

  /* ── 뷰어 · 장면 불러오기 ── */
  const scriptP = new Map();
  function loadScript(src) {
    if (!scriptP.has(src)) scriptP.set(src, new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.onload = res;
      s.onerror = () => { scriptP.delete(src); rej(new Error(src)); };
      document.head.appendChild(s);
    }));
    return scriptP.get(src);
  }
  let viewerP = null;
  function ensureViewer() {
    if (!viewerP) viewerP = (async () => {
      await loadScript(BASE + 'lib/vendor/three.min.js');
      await loadScript(BASE + 'lib/vendor/OrbitControls.js');
      await loadScript(BASE + 'lib/viewer3d.js' + VER);
      viewer = window.Viewer3D.createViewer($('#three'), { onPick: onPick3D, onHide: onHide3D, onVisChange: syncPartList, modelsBase: BASE + 'models/' });
      viewer.setBrightness(store.get('bright', 80) / 100);
      viewer.setXray(store.get('xray', true));
      viewer.setDimOnSearch(store.get('dim', true));
      if (viewer.setLesionPalette) viewer.setLesionPalette(vividLesion ? 'vivid' : 'natural');
      return viewer;
    })().catch(e => { viewerP = null; throw e; });
    return viewerP;
  }
  const sceneFile = id => BASE + 'models/' + id + '.js?b=' + (A.built || '0');
  let sceneP = null, sceneWant = null;
  function loadScene(id) {
    if (sceneWant === id && sceneP) return sceneP;
    sceneWant = id; sceneP = loadSceneNow(id);
    return sceneP;
  }
  async function loadSceneNow(id) {
    const sc = sceneById.get(id); if (!sc) return;
    followPicker(id);
    pick('불러오는 중…');
    try {
      await ensureViewer();
      await loadScript(sceneFile(id));
      if (sceneWant !== id) return;
      await viewer.loadScene(id);
      if (sceneWant !== id) return;
      sceneLoaded = id; store.set('scene', id);
      if (mode === 'anatomy') {
        try { history.replaceState(null, '', '#' + id); } catch (e) { /* file:// 등 */ }
      }
      paintPicker();
      const data = curData();
      $('#t-attr').textContent = data.attr || sc.attr || '';
      renderPartList(data); syncPartList();
      const baseOp = c => { const ps = (data.parts || []).filter(p => p.cls === c && p.vis !== 0); return ps.length ? Math.round(ps.reduce((s, p) => s + (p.op == null ? 1 : p.op), 0) / ps.length * 100) : 100; };
      ['muscle', 'bone', 'organ'].forEach(c => { $('#op-' + c).value = baseOp(c); });
      const bs = $('#t-bonesolid'); bs.setAttribute('aria-pressed', 'false'); bs.dataset.base = baseOp('bone');
      $('#t-skullbase').hidden = !(data.clip && data.clip.axis === 'y' && (data.parts || []).some(p => /occipital|sphenoid/i.test(p.en || '')));
      $('#t-sbase').setAttribute('aria-pressed', 'false');
      threeLayer.id = null; threeLayer.k = 0; renderLayers(); setTimeout(syncHeight, 600);
      sliceState = { axis: null, t: 50, flip: false, keepLesion: sliceState.keepLesion };
      syncSliceUI();
      syncScenePinsBtn();

      if (pendingAction) {
        const fn = pendingAction; pendingAction = null;
        fn();
      } else if (pendingHL) {
        const h = pendingHL; pendingHL = null;
        const got = viewer.highlight([h], SEARCH_HL);
        if (got.length) showPart(got[0]);
      } else {
        showSceneSummary(sc);
        if (mode === 'anatomy' && showScenePins) applySceneMarkers(id);
      }
    } catch (e) {
      pick('3D를 불러오지 못했습니다. 연결 상태를 확인한 뒤 장면을 다시 눌러 주세요.');
      sceneP = null; sceneWant = null;
    }
  }
  function showSceneSummary(sc) {
    const ls = sceneLesions(sc.id);
    const lbtn = ls.length ? ` <button type="button" class="btn sm" data-open-scene-lesion="${esc(ls[0].id)}">🦴 실제 골절·병변 ${ls.length}개 보기</button>` : '';
    pick(`<b>${esc(sc.title)}</b> <span class="note">· 부품 ${sc.n}개</span>${lbtn}${sc.note ? (sc.note.length > 140
      ? `<details class="note" style="margin-top:3px"><summary>이 장면에 든 것 · 없는 것</summary>${esc(sc.note)}</details>`
      : `<div class="note" style="margin-top:3px">${esc(sc.note)}</div>`) : ''}`);
  }
  function syncScenePinsBtn() {
    const btn = $('#t-pins'); if (!btn) return;
    const ls = sceneLesions(sceneLoaded);
    btn.hidden = mode !== 'anatomy' || !ls.length;
    btn.setAttribute('aria-pressed', String(showScenePins));
    if (ls.length) btn.textContent = `🦴 병변 핀 (${ls.length})`;
  }
  function applySceneMarkers(sid) {
    if (!viewer) return;
    const ls = sceneLesions(sid);
    if (!ls.length) { viewer.clearMarkers(); return; }
    viewer.setMarkers(ls.map(l => ({
      id: l.id,
      part: (l.marker && l.marker.part) || l.parts[0],
      rel: (l.marker && l.marker.rel) || [0, 0.5, 0],
      kind: (l.marker && l.marker.kind) || l.category,
      badge: l.title.split(' (')[0].slice(0, 14),
      label: l.title,
      onClick: () => setMode('lesions', { lesionId: l.id }),
    })));
  }
  function open3D(sceneId, partOrSid) { pendingHL = partOrSid || null; if (sceneId === sceneLoaded) { const h = pendingHL; pendingHL = null; if (h) { const got = viewer.highlight([h], SEARCH_HL); if (got.length) showPart(got[0]); } } else loadScene(sceneId); }

  /* ── 실제 골절 · 병변 · 병기 시뮬레이션 모드 ── */
  function resolveLesionState(l) {
    const st = l.staging;
    if (!st || !(st.sites || []).length || !(st.stages || []).length) {
      return { site: null, stage: null, model3d: l.model3d || null, surgical: l.surgical || null, hlParts: l.parts || [] };
    }
    const sIdx = Math.max(0, Math.min(st.sites.length - 1, siteIdx));
    const gIdx = Math.max(0, Math.min(st.stages.length - 1, stageIdx));
    const site = st.sites[sIdx];
    const stage = st.stages[gIdx];
    const baseM = l.model3d ? { ...l.model3d } : null;
    if (baseM) {
      baseM.part = site.part || baseM.part;
      baseM.rel = Array.isArray(site.rel) ? site.rel : baseM.rel;
      if (baseM.radius != null) baseM.radius = Number(baseM.radius) * (Number(stage.radius_scale) || 1);
    }
    const baseS = l.surgical ? { ...l.surgical } : null;
    if (baseS) {
      baseS.part = site.part || baseS.part;
      baseS.rel = Array.isArray(site.rel) ? site.rel : baseS.rel;
      if (stage.surgical_note || site.surgical_note) {
        baseS.note = stage.surgical_note || site.surgical_note;
      }
    }
    const hlParts = [...new Set([site.part, ...(l.parts || [])].filter(Boolean))];
    return { site, stage, model3d: baseM, surgical: baseS, hlParts, sIdx, gIdx };
  }

  const stageLabelShort = s => (s || '').split(' ')[0] || 'Stage';
  const SURG_STAGE_META = [
    { step: 1, label: '1. 피부 절개', desc: '표면 피부·멸균 덮개 위에서 절개선(또는 최소침습 투관침 포트) 위치와 진입 각도를 잡습니다.' },
    { step: 2, label: '2. 표재 박리·견인', desc: '표재 근막·근육층을 옆으로 견인하고 수술 견인기(retractor)를 걸어 진입 통로를 엽니다.' },
    { step: 3, label: '3. 심부·위험 보호', desc: '심부 층까지 열고 인접 위험 신경·혈관(하늘색 루프)을 박리·보호하며 병변을 노출합니다.' },
    { step: 4, label: '4. 병변 처치', desc: '골편 정복 · 내고정(K-강선/나사/인공관절) · 종양 절제연 및 혈관 스텐트를 배치합니다.' },
  ];
  function stopSurgPlay() {
    if (surgPlayTimer) { clearInterval(surgPlayTimer); surgPlayTimer = null; }
    surgPlaying = false;
    const sb = $('[data-splay]');
    if (sb) { sb.setAttribute('aria-pressed', 'false'); sb.textContent = '▶ 단계 재생'; }
  }
  function stopSpreadPlay() {
    if (spreadPlayTimer) { clearInterval(spreadPlayTimer); spreadPlayTimer = null; }
    spreadPlaying = false;
    const sb = $('#l-spread-play');
    if (sb) { sb.setAttribute('aria-pressed', 'false'); sb.textContent = '⏱ 시간별 전이 재생'; }
  }
  function stopPlay(keepTurntable = false) {
    if (playTimer) { clearInterval(playTimer); playTimer = null; }
    playPlaying = false;
    stopSurgPlay();
    stopSpreadPlay();
    if (!keepTurntable && viewer && viewer.setTurntable) viewer.setTurntable(false);
    const pb = $('#l-play');
    if (pb) {
      pb.setAttribute('aria-pressed', 'false');
      pb.textContent = '▶ 진행 영상 재생';
    }
  }

  function exitBlenderUI(restoreLesion = false) {
    blenderMode = false;
    blenderLoading = false;
    blenderPlaying = false;
    if (viewer && viewer.isBlenderActive && viewer.isBlenderActive()) {
      viewer.exitBlenderModel();
    }
    if (restoreLesion) {
      const cur = lesionById.get(lesionId);
      if (cur && mode === 'lesions') applyLesion3D(cur, false);
    }
  }

  async function enterBlenderMode(l) {
    if (!l || !l.blender || !l.blender.glb) return;
    stopPlay();
    blenderLoading = true;
    renderLesion3DBar(l);
    try {
      await ensureViewer();
      await loadScript(BASE + 'lib/vendor/GLTFLoader.js');
      if (lesionId !== l.id || mode !== 'lesions') {
        blenderLoading = false;
        return;
      }
      await viewer.loadBlenderModel(l.blender.glb + VER, {
        duration: l.blender.duration || 9.0,
        initialTime: blenderT,
        autoplay: true,
        onTime: norm => {
          blenderT = norm;
          const rng = $('#lp-bt');
          if (rng && document.activeElement !== rng) rng.value = String(Math.round(norm * 100));
          const vEl = $('#lp-bt-v');
          if (vEl) vEl.textContent = `${Math.round(norm * 100)}%`;
        },
      });
      if (lesionId !== l.id || mode !== 'lesions') {
        exitBlenderUI(false);
        return;
      }
      blenderLoading = false;
      blenderMode = true;
      blenderPlaying = true;
      renderLesion3DBar(l);
      pick('🎬 <b>Blender 리얼 3D (Direction A)</b> · 피부→피하지방→근막→근육 Shape Key 절개 + 견인기·혈관루프·골절 정복·K-강선 고정 · 드래그로 360° 회전 · 슬라이더로 단계 탐색');
    } catch (err) {
      console.error(err);
      blenderLoading = false;
      blenderMode = false;
      blenderPlaying = false;
      renderLesion3DBar(l);
      pick('Blender 3D 모형을 불러오지 못했습니다.');
    }
  }

  function legendHtml(l) {
    const items = [];
    if (l.staging || l.category === 'lesion') {
      items.push(['#ff1f71', '원발 종양·침윤']);
      if (l.staging || l.category === 'vascular') items.push(['#ff7a00', '혈관 혈전']);
      if (l.staging) {
        items.push(['#fde047', '림프절(N)']);
        items.push(['#e879f9', '원격전이(M)']);
      }
    } else if (l.category === 'vascular') {
      items.push(['#ff7a00', '혈전·박리']);
    } else {
      items.push(['#ff5a1f', '골절선·변형']);
      if (l.category === 'fracture' || l.category === 'dislocation') items.push(['#f59e0b', '전위 골편']);
    }
    if ((l.riskParts || []).length) items.push(['#00c8ff', '인접 위험']);
    if (surgicalOn) items.push(['#10b981', '수술 접근']);
    return items.map(([c, lbl]) => `<span class="lp-leg-item"><i class="lp-ldot" style="background:${c}"></i>${esc(lbl)}</span>`).join('');
  }

  function applyLesion3D(l, focusCamera, forceHighlight = false) {
    if (!viewer || !l) return;
    const st = resolveLesionState(l);
    viewer.setQuizMode(false);
    if (focusCamera || forceHighlight) {
      const fPart = (st.model3d && st.model3d.part) || (st.site && st.site.part) || null;
      viewer.highlightLesion(st.hlParts, l.riskParts, {
        focus: !!focusCamera, bestView: !!focusCamera, label: showLesionPins, autoFadeMuscle: true, focusPart: fPart,
      });
    }
    viewer.setLesionModel(st.model3d, st.surgical, {
      severity: lesionSev,
      showModel: lesionModelOn,
      showSurgical: surgicalOn,
      surgicalStep,
      stage: st.stage,
      allStages: l.staging ? l.staging.stages : null,
      stageIndex: stageIdx,
    });
    if (showLesionPins || !lesionModelOn) {
      viewer.setMarkers([{
        id: l.id,
        part: st.site ? st.site.part : ((l.marker && l.marker.part) || l.parts[0]),
        rel: st.site ? st.site.rel : ((l.marker && l.marker.rel) || [0, 0.5, 0]),
        kind: (l.marker && l.marker.kind) || l.category,
        badge: st.stage ? stageLabelShort(st.stage.label) : (CAT_LABELS[l.category] || '병변'),
        label: l.title,
      }]);
    } else {
      viewer.clearMarkers();
    }
    const stInfo = st.site && st.stage ? ` · ${esc(st.site.label)} · ${esc(st.stage.label)}` : '';
    pick(`<b>${esc(l.en ? fmtName(l.en, l.title, l.id) : l.title)}</b>${stInfo} <span class="note">· 주황=골절/혈전 · 자홍=종양/침윤 · 노랑=림프절 · 보라=원격전이 · 하늘=위험</span>`);
  }

  function startPlay(l) {
    if (!l || !viewer) return;
    stopPlay(true);
    playPlaying = true;
    lesionModelOn = true;
    viewer.setLesionModelVisible(true);
    if (viewer.setTurntable) viewer.setTurntable(true);
    let phase = 0;
    const hasStages = !!(l.staging && (l.staging.stages || []).length > 1);
    renderLesion3DBar(l);
    playTimer = setInterval(() => {
      const cur = lesionById.get(lesionId);
      if (!cur || mode !== 'lesions' || !playPlaying) { stopPlay(); return; }
      phase = (phase + 1) % 80;
      const u = phase / 79;
      if (hasStages) {
        const stages = cur.staging.stages;
        const targetStage = Math.min(stages.length - 1, Math.floor(u * stages.length));
        const subU = (u * stages.length) - targetStage;
        lesionSev = Math.max(0.30, Math.min(1, 0.30 + 0.70 * Math.min(1, subU * 1.4)));
        spreadPct = Math.round(u * 100);
        if (targetStage !== stageIdx) {
          stageIdx = targetStage;
          renderLesionPanel(cur);
          applyLesion3D(cur, false);
        } else {
          viewer.setLesionSeverity(lesionSev);
        }
      } else {
        lesionSev = u < 0.72 ? (0.08 + 0.92 * (u / 0.72)) : 1.0;
        const wantSurg = !!(cur.surgical && u >= 0.76);
        if (wantSurg !== surgicalOn) {
          surgicalOn = wantSurg;
          if (wantSurg) surgicalStep = 4;
          if (viewer.setSurgicalStep) viewer.setSurgicalStep(surgicalStep);
          viewer.setSurgicalGuideVisible(surgicalOn);
          renderLesion3DBar(cur);
          renderLesionPanel(cur);
        }
        viewer.setLesionSeverity(lesionSev);
      }
      const pct = Math.round(lesionSev * 100);
      const sevEl = $('#lp-sev'), vEl = $('#lp-sev-v');
      if (sevEl) sevEl.value = String(pct);
      if (vEl) vEl.textContent = `${pct}%`;
    }, 95);
  }

  function applySpreadPct(l, pct) {
    if (!l || !l.staging || !(l.staging.stages || []).length) return;
    spreadPct = Math.max(0, Math.min(100, Number(pct) || 0));
    const stages = l.staging.stages;
    const u = spreadPct / 100;
    const targetStage = Math.min(stages.length - 1, Math.floor(u * stages.length));
    const subU = Math.min(1, Math.max(0, (u * stages.length) - targetStage));
    lesionSev = Math.max(0.35, Math.min(1, 0.35 + 0.65 * Math.min(1, subU * 1.4)));
    const changed = targetStage !== stageIdx;
    stageIdx = targetStage;
    const lbl = $('#lp-spread-lbl');
    if (lbl) lbl.textContent = stageLabelShort(stages[stageIdx].label);
    const sevEl = $('#lp-sev'), vEl = $('#lp-sev-v');
    if (sevEl && document.activeElement !== sevEl) sevEl.value = String(Math.round(lesionSev * 100));
    if (vEl) vEl.textContent = `${Math.round(lesionSev * 100)}%`;
    if (changed) {
      renderLesionPanel(l);
      applyLesion3D(l, false);
    } else if (viewer) {
      viewer.setLesionSeverity(lesionSev);
    }
  }

  function startSpreadPlay(l) {
    if (!l || !l.staging || !(l.staging.stages || []).length) return;
    stopPlay(true);
    spreadPlaying = true;
    lesionModelOn = true;
    if (viewer) viewer.setLesionModelVisible(true);
    if (spreadPct >= 99) spreadPct = 0;
    renderLesionPanel(l);
    spreadPlayTimer = setInterval(() => {
      const cur = lesionById.get(lesionId);
      if (!cur || mode !== 'lesions' || !spreadPlaying || !cur.staging) { stopSpreadPlay(); return; }
      const nextPct = (spreadPct + 1.5) % 101;
      const rng = $('#lp-spread-t');
      if (rng && document.activeElement !== rng) rng.value = String(Math.round(nextPct));
      applySpreadPct(cur, nextPct);
    }, 115);
  }

  function startSurgPlay(l) {
    if (!l || !l.surgical) return;
    stopPlay(true);
    surgicalOn = true;
    surgicalStep = surgicalStep >= 4 ? 1 : surgicalStep;
    surgPlaying = true;
    if (viewer) {
      if (viewer.setSurgicalStep) viewer.setSurgicalStep(surgicalStep);
      viewer.setSurgicalGuideVisible(true);
    }
    renderLesion3DBar(l);
    renderLesionPanel(l);
    surgPlayTimer = setInterval(() => {
      const cur = lesionById.get(lesionId);
      if (!cur || mode !== 'lesions' || !surgPlaying || !surgicalOn) { stopSurgPlay(); return; }
      if (surgicalStep >= 4) { stopSurgPlay(); renderLesionPanel(cur); return; }
      surgicalStep++;
      if (viewer && viewer.setSurgicalStep) viewer.setSurgicalStep(surgicalStep);
      renderLesionPanel(cur);
    }, 2200);
  }

  function renderLesion3DBar(l) {
    const bar = $('#lesion-3dbar');
    if (!bar) return;
    if (!l || mode !== 'lesions') { bar.hidden = true; return; }
    bar.hidden = false;
    const pct = Math.round(lesionSev * 100);
    const bPct = Math.round(blenderT * 100);
    const surgBtn = l.surgical
      ? `<button type="button" class="btn sm" id="l-surg-btn" data-lsurg-toggle="1" aria-pressed="${surgicalOn}">🔧 수술 3D</button>` : '';
    const blendBtn = (l.blender && l.blender.glb)
      ? `<button type="button" class="btn sm${blenderMode ? ' primary' : ''}" id="l-blend-btn" data-lblender-toggle="1" aria-pressed="${blenderMode}">${blenderLoading ? '⏳ 불러오는 중…' : (blenderMode ? '🎬 Blender 3D 끄기' : '🎬 Blender 리얼 3D (A)')}</button>` : '';
    const blenderBar = (blenderMode && l.blender)
      ? `<div class="blender-bar">
          <button type="button" class="btn sm primary" id="l-bplay" data-lblender-play="1" aria-pressed="${blenderPlaying}">${blenderPlaying ? '⏸ 일시정지' : '▶ 리얼 수술 재생'}</button>
          <label class="lp-sev-wrap"><span class="note">절개</span><input type="range" id="lp-bt" data-lblender-t="1" min="0" max="100" value="${bPct}" /><span class="note"><b id="lp-bt-v">${bPct}%</b></span></label>
          <div class="blender-stages">${(l.blender.stages || []).map(st => `<button type="button" class="btn sm" data-lblender-stage="${st.t}">${esc(st.label)}</button>`).join('')}</div>
        </div>` : '';
    bar.innerHTML = `
      <button type="button" class="btn sm primary" id="l-play" data-lplay="1" aria-pressed="${playPlaying}">${playPlaying ? '⏸ 일시정지' : '▶ 진행 영상 재생'}</button>
      <button type="button" class="btn sm" data-l3d-toggle="1" aria-pressed="${lesionModelOn}">${lesionModelOn ? '🦴 3D 병변' : '🧊 정상 비교'}</button>
      <label class="lp-sev-wrap"><span class="note">정상</span><input type="range" id="lp-sev" min="0" max="100" value="${pct}" ${lesionModelOn ? '' : 'disabled'} /><span class="note"><b id="lp-sev-v">${pct}%</b></span></label>
      <button type="button" class="btn sm" data-lpal="1" aria-pressed="${vividLesion}" title="병변을 또렷한 고대비 임상색 / 자연 해부색으로 전환">🎨 ${vividLesion ? '고대비색' : '자연색'}</button>
      <button type="button" class="btn sm" data-lslice-open="1" aria-pressed="${sliceOpen || !!sliceState.axis}" title="3D CT/MRI 축상·관상·시상 단면 절단">🔪 3D 단면</button>
      ${surgBtn}${blendBtn}
      <button type="button" class="btn sm" id="l-pins-btn" data-lpins-toggle="1" aria-pressed="${showLesionPins}" title="병변 핀 · 이름표 켜고 끄기">📍 핀 · 이름표</button>
      <button type="button" class="btn sm" data-lreset="1">↺ 포커스</button>
      <div class="slice-tray" id="l-slice-ctl" ${sliceOpen || sliceState.axis ? '' : 'hidden'}>${sliceControlsHtml(true)}</div>
      ${blenderBar}
      <div class="lp-legend">${legendHtml(l)}</div>`;
  }

  function selectLesion(id) {
    const l = lesionById.get(id); if (!l) return;
    stopPlay();
    exitBlenderUI(false);
    lesionId = l.id;
    mediaIdx = 0;
    mediaTab = 'imaging';
    blenderT = 0.25;
    revealFindings = false;
    imgInverted = false;
    lesionSev = 1;
    siteIdx = 0;
    stageIdx = 0;
    spreadPct = 0;
    surgicalStep = 1;
    inspTab = 'lesion';
    paintLesionSide();
    syncInspTabs();
    try { history.replaceState(null, '', '#lesion=' + encodeURIComponent(l.id)); } catch (e) { /* 무시 */ }
    renderLesion3DBar(l);
    renderLesionPanel(l);
    const apply = () => applyLesion3D(l, true);
    if (sceneLoaded === l.scene && viewer) apply();
    else {
      pendingAction = apply;
      loadScene(l.scene);
    }
  }

  function renderLesionPanel(l) {
    const box = $('#lesion-panel');
    if (!l) { box.hidden = true; return; }
    box.hidden = false;
    const st = resolveLesionState(l);
    const pr = getProg(l.id);
    const media = l.media || [];
    const m = media[Math.min(mediaIdx, Math.max(0, media.length - 1))] || null;
    const conceptBtns = (l.concepts || []).map(c =>
      `<a class="btn sm" href="index.html?concept=${encodeURIComponent(c.id)}">📖 정리본: ${esc(c.title)}</a>`).join('');

    const hasBVideo = !!(l.blender && l.blender.video);
    const mediaTabs = hasBVideo
      ? `<div class="lp-mtabs" role="tablist" aria-label="영상 · 시술 보기 전환">
          <button type="button" class="lp-mtab" data-lmediatab="imaging" role="tab" aria-selected="${mediaTab !== 'video'}">🩻 X-ray / CT</button>
          <button type="button" class="lp-mtab" data-lmediatab="video" role="tab" aria-selected="${mediaTab === 'video'}">🎥 Blender 시술 영상 (B)</button>
        </div>` : '';
    let mediaHtml = '<p class="note">연결된 임상 영상이 아직 없습니다.</p>';
    if (hasBVideo && mediaTab === 'video') {
      const b = l.blender, dur = b.duration || 9.0;
      const vBtns = (b.stages || []).map(st =>
        `<button type="button" class="btn sm" data-lvideo-t="${((st.t || 0) * dur).toFixed(2)}">${esc(st.label)}</button>`).join('');
      mediaHtml = `<div class="lp-media">${mediaTabs}
        <div class="lp-mhead"><span><span class="lp-mod">BLENDER 3D</span> <b>${esc(b.label || '수술 시술 영상')}</b></span></div>
        <div class="lp-stage"><video id="lp-bvid" class="lp-bvid" src="${esc(b.video)}"${b.poster ? ` poster="${esc(b.poster)}"` : ''} controls loop playsinline muted preload="metadata"></video></div>
        ${vBtns ? `<div class="lp-vsteps">${vBtns}</div>` : ''}
        ${b.note ? `<div class="note">${esc(b.note)}</div>` : ''}</div>`;
    } else if (m) {
      const thumbs = media.length > 1
        ? `<div class="lp-thumbs">${media.map((x, i) => `<button type="button" class="lp-thumb" data-midx="${i}" aria-pressed="${i === mediaIdx}" title="${esc(x.title || '')}"><img src="${esc(x.src)}" alt="" loading="lazy" /><span class="m">${esc(x.modality || '')}</span></button>`).join('')}</div>`
        : '';
      const qLink = m.qid ? `<a class="btn sm" href="index.html?q=${encodeURIComponent(m.qid)}">🧠 문항 풀기</a>` : '';
      const lookHtml = (m.look && m.look.length)
        ? `<ul class="lp-signs">${m.look.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
      const creditHtml = m.credit
        ? `<div class="lp-credit">${esc(m.credit)}${m.license ? ` · ${esc(m.license)}` : ''}${m.url ? ` · <a href="${esc(m.url)}" target="_blank" rel="noopener">원본</a>` : ''}</div>` : '';
      mediaHtml = `<div class="lp-media">${mediaTabs}${thumbs}
        <div class="lp-mhead">
          <span><span class="lp-mod">${esc(m.modality || 'IMAGE')}</span> <b>${esc(m.title || '')}</b></span>
          <span class="btnrow">
            <button type="button" class="btn sm" data-linv="1" aria-pressed="${imgInverted}" title="X선 흑백 반전">🌓 반전</button>
            <button type="button" class="btn sm" data-lzoom="1">🔍 전체확대</button>
          </span>
        </div>
        <div class="lp-stage"><img src="${esc(m.src)}" class="${imgInverted ? 'inv' : ''}" alt="${esc(m.title || l.title)}" data-lzoom="1" /></div>
        <div class="lp-veil">
          <div class="btnrow">
            <button type="button" class="btn sm primary" data-lreveal="1">${revealFindings ? '판독 소견 접기' : '🔍 판독 소견 · 정답 보기'}</button>
            ${qLink}
          </div>
          <div class="lp-ans" ${revealFindings ? '' : 'hidden'}>
            ${m.answer ? `<div><b>정답/진단:</b> ${esc(m.answer)}</div>` : ''}
            ${m.findings ? `<div><b>판독 소견:</b> ${esc(m.findings)}</div>` : ''}
            ${lookHtml}
            ${m.caption && m.caption !== m.findings ? `<div class="note">${esc(m.caption)}</div>` : ''}
            ${creditHtml}
          </div>
        </div></div>`;
    } else if (hasBVideo) {
      mediaHtml = `<div class="lp-media">${mediaTabs}<p class="note">연결된 정적 X-ray/CT가 아직 없습니다.</p></div>`;
    }

    let stageHtml = '';
    if (l.staging && st.site && st.stage) {
      const sites = l.staging.sites, stages = l.staging.stages, sg = st.stage;
      const tags = [
        ...(sg.invadeLabels || []).map(x => `<span class="lp-stage-tag invade">침범: ${esc(x)}</span>`),
        ...(sg.thrombusLabels || []).map(x => `<span class="lp-stage-tag thrombus">혈전: ${esc(x)}</span>`),
        ...(sg.nodeLabels || []).map(x => `<span class="lp-stage-tag node">림프절: ${esc(x)}</span>`),
        ...(sg.metLabels || []).map(x => `<span class="lp-stage-tag met">원격/전이: ${esc(x)}</span>`),
      ].join('');
      const sNote = sg.surgical_note || st.site.surgical_note || '';
      stageHtml = `<div class="lp-stage-box">
        <div class="lp-stage-sub">📍 원발 엽 · 구역 (Site)</div>
        <div class="lp-stage-row">${sites.map((x, i) => `<button type="button" class="lp-stage-btn" data-lsite="${i}" aria-pressed="${i === st.sIdx}" title="${esc(x.partLabel || x.en || '')}">${esc(x.label)}</button>`).join('')}</div>
        <div class="lp-stage-sub">📈 AJCC 병기 단계 (Stage I–IV)</div>
        <div class="lp-stage-row">${stages.map((x, i) => `<button type="button" class="lp-stage-btn" data-lstage="${i}" aria-pressed="${i === st.gIdx}">${esc(x.label)}</button>`).join('')}</div>
        <div class="lp-spread-bar">
          <button type="button" class="btn sm primary" id="l-spread-play" data-lspread-play="1" aria-pressed="${spreadPlaying}">${spreadPlaying ? '⏸ 전이 정지' : '⏱ 시간별 전이 재생'}</button>
          <input type="range" id="lp-spread-t" data-lspread-t="1" min="0" max="100" value="${Math.round(spreadPct)}" title="시간 경과에 따른 림프절 · 원격 전이 경로 탐색" />
          <span class="note" id="lp-spread-lbl">${esc(stageLabelShort(sg.label))}</span>
        </div>
        <div class="lp-stage-info">
          <div class="lp-stage-tnm"><span class="badge g">${esc(sg.tnm || sg.label)}</span> <b>${esc(st.site.partLabel || st.site.label)}</b></div>
          ${sg.summary ? `<div>${esc(sg.summary)}</div>` : ''}
          ${tags ? `<div class="lp-stage-chips">${tags}</div>` : ''}
          ${sNote ? `<div class="lp-stage-surg">🧭 치료/수술 전략: ${esc(sNote)}</div>` : ''}
        </div>
      </div>`;
    }

    const activeSurg = st.surgical || l.surgical;
    const activeMeta = SURG_STAGE_META[surgicalStep - 1] || SURG_STAGE_META[3];
    const activeLiIdx = activeSurg && Array.isArray(activeSurg.steps) && activeSurg.steps.length
      ? Math.min(activeSurg.steps.length - 1, Math.max(0, Math.floor((surgicalStep - 1) * activeSurg.steps.length / 4))) : -1;
    const surgSteps = activeSurg && Array.isArray(activeSurg.steps) && activeSurg.steps.length
      ? `<ol class="lp-surg-steps">${activeSurg.steps.map((s, idx) => `<li${idx === activeLiIdx ? ' class="active"' : ''}>${esc(s)}</li>`).join('')}</ol>` : '';
    const surgBox = activeSurg && surgicalOn
      ? `<div class="lp-surg-box">
          <div class="lp-surg-head"><b>🔧 ${esc(activeSurg.label)}</b> <button type="button" class="btn sm primary" data-splay="1" aria-pressed="${surgPlaying}">${surgPlaying ? '⏸ 정지' : '▶ 단계 재생'}</button></div>
          <div class="surg-stepper" role="group" aria-label="단계별 수술 접근">${SURG_STAGE_META.map(mS => `<button type="button" class="surg-step-btn" data-sstep="${mS.step}" aria-pressed="${surgicalStep === mS.step}">${esc(mS.label)}</button>`).join('')}</div>
          <div class="surg-cur-note"><b>${esc(activeMeta.label)}:</b> ${esc(activeMeta.desc)}</div>
          ${activeSurg.note ? `<div class="note">${esc(activeSurg.note)}</div>` : ''}${surgSteps}
        </div>` : '';

    const partChips = (l.parts || []).map((pid, i) =>
      `<button type="button" class="lp-chip lesion" data-lfocus="${esc(pid)}">병변: ${esc((l.partLabels || [])[i] || pid)}</button>`).join('');
    const riskChips = (l.riskParts || []).map((pid, i) =>
      `<button type="button" class="lp-chip risk" data-lfocus="${esc(pid)}">⚠ 위험: ${esc((l.riskLabels || [])[i] || pid)}</button>`).join('');

    const stageTabBody = `
      ${stageHtml}
      ${surgBox}
      <div class="lp-focus-row">${partChips}${riskChips}</div>
      ${!stageHtml ? `<p class="lp-summary">${esc(l.summary)}</p>` : ''}`;

    const clinicalTabBody = `
      <p class="lp-summary">${esc(l.summary)}</p>
      ${(l.keySigns || []).length ? `<div><div class="sec-title">판독 핵심</div><ul class="lp-signs">${l.keySigns.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
      ${conceptBtns ? `<div class="btnrow">${conceptBtns}</div>` : ''}`;

    box.innerHTML = `
      <div class="lp-head">
        <div style="min-width:0;flex:1">
          <span class="ls-cat ${esc(l.category)}">${esc(CAT_LABELS[l.category] || l.category)}</span>
          <span class="note"> · ${esc(l.sceneTitle.split(' — ')[0])}</span>
          <h2>${esc(l.en || l.title)}</h2>
          ${l.en && l.title !== l.en ? `<div class="lp-en">${esc(l.title)}</div>` : ''}
        </div>
        <div class="lp-navbtns">
          <button type="button" class="btn sm lp-starbtn" data-lstar="1" aria-pressed="${!!pr.star}" title="중요 표시">${pr.star ? '★' : '☆'}</button>
          <button type="button" class="btn sm lp-donebtn" data-ldone="1" aria-pressed="${!!pr.done}" title="학습 완료 표시">${pr.done ? '✓ 완료' : '✓ 체크'}</button>
          <button type="button" class="btn sm" data-lstep="-1" title="이전 병변">◀</button>
          <button type="button" class="btn sm" data-lstep="1" title="다음 병변">▶</button>
          <button type="button" class="btn sm" data-lquiz="${esc(l.id)}">🎯 퀴즈</button>
        </div>
      </div>
      ${mediaHtml}
      <div class="lp-subtabs" role="tablist">
        <button type="button" class="lp-subtab" data-lsub="stage" role="tab" aria-selected="${lesionSubTab === 'stage'}">📈 병기 · 부위 · 해부</button>
        <button type="button" class="lp-subtab" data-lsub="clinical" role="tab" aria-selected="${lesionSubTab === 'clinical'}">📖 요약 · 정리본</button>
      </div>
      <div style="display:grid;gap:8px">${lesionSubTab === 'stage' ? stageTabBody : clinicalTabBody}</div>`;
  }

  function onLesionClick(e) {
    const l = lesionById.get(lesionId); if (!l) return;
    if (e.target.closest('[data-lblender-toggle]')) {
      if (blenderLoading) return;
      if (blenderMode) { exitBlenderUI(true); renderLesion3DBar(l); }
      else enterBlenderMode(l);
      return;
    }
    if (e.target.closest('[data-lblender-play]')) {
      blenderPlaying = !blenderPlaying;
      if (viewer && viewer.setBlenderPlaying) viewer.setBlenderPlaying(blenderPlaying);
      renderLesion3DBar(l);
      return;
    }
    const bsBtn = e.target.closest('[data-lblender-stage]');
    if (bsBtn) {
      blenderPlaying = false;
      blenderT = Math.max(0, Math.min(1, Number(bsBtn.dataset.lblenderStage) || 0));
      if (viewer) {
        if (viewer.setBlenderPlaying) viewer.setBlenderPlaying(false);
        if (viewer.setBlenderTime) viewer.setBlenderTime(blenderT);
      }
      renderLesion3DBar(l);
      return;
    }
    const mtBtn = e.target.closest('[data-lmediatab]');
    if (mtBtn) {
      mediaTab = mtBtn.dataset.lmediatab === 'video' ? 'video' : 'imaging';
      renderLesionPanel(l);
      return;
    }
    const vtBtn = e.target.closest('[data-lvideo-t]');
    if (vtBtn) {
      const v = $('#lp-bvid');
      if (v) {
        v.currentTime = Number(vtBtn.dataset.lvideoT) || 0;
        v.play().catch(() => {});
      }
      return;
    }
    if (e.target.closest('[data-lplay]')) {
      if (blenderMode) { exitBlenderUI(true); renderLesion3DBar(l); }
      if (playPlaying) stopPlay();
      else startPlay(l);
      return;
    }
    if (e.target.closest('[data-lspread-play]')) {
      if (spreadPlaying) stopSpreadPlay();
      else startSpreadPlay(l);
      return;
    }
    if (e.target.closest('[data-splay]')) {
      if (surgPlaying) stopSurgPlay();
      else startSurgPlay(l);
      return;
    }
    const ssBtn = e.target.closest('[data-sstep]');
    if (ssBtn) {
      stopSurgPlay();
      surgicalStep = Math.max(1, Math.min(4, Number(ssBtn.dataset.sstep) || 1));
      if (viewer && viewer.setSurgicalStep) viewer.setSurgicalStep(surgicalStep);
      renderLesionPanel(l);
      return;
    }
    if (e.target.closest('[data-lpal]')) {
      vividLesion = !vividLesion;
      store.set('vivid', vividLesion);
      if (viewer && viewer.setLesionPalette) viewer.setLesionPalette(vividLesion ? 'vivid' : 'natural');
      renderLesion3DBar(l);
      return;
    }
    if (e.target.closest('[data-lslice-open]')) {
      sliceOpen = !sliceOpen;
      syncSliceUI();
      return;
    }
    const slAx = e.target.closest('[data-slice-axis]');
    if (slAx) { applySlice({ axis: slAx.dataset.sliceAxis || null }); return; }
    if (e.target.closest('[data-slice-flip]')) { applySlice({ flip: !sliceState.flip }); return; }
    if (e.target.closest('[data-lstar]')) { toggleProg(l.id, 'star'); return; }
    if (e.target.closest('[data-ldone]')) { toggleProg(l.id, 'done'); return; }
    if (e.target.closest('[data-lpins-toggle]')) {
      showLesionPins = !showLesionPins;
      renderLesion3DBar(l);
      applyLesion3D(l, false, true);
      return;
    }
    const subBtn = e.target.closest('[data-lsub]');
    if (subBtn) { lesionSubTab = subBtn.dataset.lsub; renderLesionPanel(l); return; }
    const stepBtn = e.target.closest('[data-lstep]');
    if (stepBtn) {
      const list = filteredLesions();
      const idx = list.findIndex(x => x.id === l.id);
      const next = list[(idx + Number(stepBtn.dataset.lstep) + list.length) % Math.max(1, list.length)];
      if (next) selectLesion(next.id);
      return;
    }
    if (e.target.closest('[data-linv]')) { imgInverted = !imgInverted; renderLesionPanel(l); return; }
    const siteBtn = e.target.closest('[data-lsite]');
    if (siteBtn) {
      stopPlay();
      siteIdx = Number(siteBtn.dataset.lsite) || 0;
      renderLesionPanel(l);
      applyLesion3D(l, true);
      return;
    }
    const stageBtn = e.target.closest('[data-lstage]');
    if (stageBtn) {
      stopPlay();
      stageIdx = Number(stageBtn.dataset.lstage) || 0;
      const stages = (l.staging && l.staging.stages) || [];
      spreadPct = stages.length > 1 ? Math.round((stageIdx / (stages.length - 1)) * 100) : 0;
      renderLesionPanel(l);
      applyLesion3D(l, false);
      return;
    }
    if (e.target.closest('[data-l3d-toggle]')) {
      if (blenderMode) exitBlenderUI(false);
      stopPlay();
      lesionModelOn = !lesionModelOn;
      if (viewer) viewer.setLesionModelVisible(lesionModelOn);
      renderLesion3DBar(l);
      applyLesion3D(l, false);
      return;
    }
    if (e.target.closest('[data-lsurg-toggle]')) {
      if (blenderMode) exitBlenderUI(false);
      stopPlay();
      surgicalOn = !surgicalOn;
      if (surgicalOn) surgicalStep = 1;
      if (viewer) {
        if (viewer.setSurgicalStep) viewer.setSurgicalStep(surgicalStep);
        viewer.setSurgicalGuideVisible(surgicalOn);
      }
      renderLesion3DBar(l);
      renderLesionPanel(l);
      return;
    }
    const mid = e.target.closest('[data-midx]');
    if (mid) { mediaIdx = Number(mid.dataset.midx) || 0; revealFindings = false; imgInverted = false; renderLesionPanel(l); return; }
    if (e.target.closest('[data-lzoom]')) {
      const m = (l.media || [])[mediaIdx];
      zoomMedia(revealFindings ? m : { src: m.src, modality: m.modality, caption: m.title || l.title });
      return;
    }
    if (e.target.closest('[data-lreveal]')) { revealFindings = !revealFindings; renderLesionPanel(l); return; }
    const lf = e.target.closest('[data-lfocus]');
    if (lf && viewer) { if (blenderMode) exitBlenderUI(true); stopPlay(); viewer.focusPart(lf.dataset.lfocus); return; }
    if (e.target.closest('[data-lreset]') && viewer) {
      stopPlay();
      if (blenderMode) viewer.resetView();
      else applyLesion3D(l, true);
      return;
    }
    const lq = e.target.closest('[data-lquiz]');
    if (lq) { setMode('quiz', { lesionId: lq.dataset.lquiz }); }
  }
  function onLesionInput(e) {
    const t = e.target;
    if (!t) return;
    if (t.id === 'lp-bt' || (t.dataset && t.dataset.lblenderT)) {
      blenderPlaying = false;
      blenderT = Math.max(0, Math.min(1, Number(t.value) / 100));
      const vEl = $('#lp-bt-v');
      if (vEl) vEl.textContent = `${Math.round(blenderT * 100)}%`;
      const pb = $('#l-bplay');
      if (pb) { pb.setAttribute('aria-pressed', 'false'); pb.textContent = '▶ 리얼 수술 재생'; }
      if (viewer) {
        if (viewer.setBlenderPlaying) viewer.setBlenderPlaying(false);
        if (viewer.setBlenderTime) viewer.setBlenderTime(blenderT);
      }
      return;
    }
    if (t.id === 'lp-sev') {
      stopPlay();
      const val = Number(t.value);
      lesionSev = Math.max(0, Math.min(1, val / 100));
      const vEl = $('#lp-sev-v');
      if (vEl) vEl.textContent = `${Math.round(val)}%`;
      if (viewer) viewer.setLesionSeverity(lesionSev);
      return;
    }
    if (t.dataset && t.dataset.lspreadT) {
      stopSpreadPlay();
      const l = lesionById.get(lesionId);
      if (l) applySpreadPct(l, t.value);
      return;
    }
    if (t.dataset && t.dataset.slicePos) {
      applySlice({ t: Number(t.value) });
      return;
    }
    if (t.dataset && t.dataset.sliceKeep) {
      applySlice({ keepLesion: !!t.checked });
    }
  }
  $('#lesion-panel').addEventListener('click', onLesionClick);
  $('#lesion-panel').addEventListener('input', onLesionInput);
  $('#lesion-panel').addEventListener('change', onLesionInput);
  $('#lesion-3dbar').addEventListener('click', onLesionClick);
  $('#lesion-3dbar').addEventListener('input', onLesionInput);
  $('#lesion-3dbar').addEventListener('change', onLesionInput);

  /* ── 3D 위치 찍기 미니 퀴즈 ── */
  function buildQuizDeck(preferId) {
    const pool = LESIONS.filter(l => l.media && l.media.length).slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    if (preferId) {
      const k = pool.findIndex(x => x.id === preferId);
      if (k > 0) { const [picked] = pool.splice(k, 1); pool.unshift(picked); }
    }
    quiz.deck = pool;
    quiz.pos = 0;
    quiz.ok = 0;
    quiz.total = 0;
    quiz.answered = false;
    quiz.mediaIdx = 0;
    quiz.hintShown = false;
    quiz.lastVerdict = null;
  }

  function startQuizItem() {
    const l = quiz.deck[quiz.pos];
    if (!l) return;
    lesionId = l.id;
    quiz.answered = false;
    quiz.mediaIdx = 0;
    quiz.hintShown = false;
    quiz.lastVerdict = null;
    paintLesionSide();
    renderQuizBar();
    const apply = () => {
      if (!viewer) return;
      viewer.clearLesionHighlight();
      viewer.setQuizMode(true);
      viewer.resetView();
      pick('🎯 위의 실제 임상 영상에서 병변에 해당하는 <b>3D 해부 구조물</b>을 모형에서 눌러 보세요. (이름표 숨김 상태)');
    };
    if (sceneLoaded === l.scene && viewer) apply();
    else {
      pendingAction = apply;
      loadScene(l.scene);
    }
  }

  function gradeQuizPick(p) {
    const l = quiz.deck[quiz.pos];
    if (!l || quiz.answered) return;
    if (!p) {
      quiz.lastVerdict = { cls: 'warn', html: '빈 공간이 아닌 해부 구조물(뼈·장기·혈관)을 눌러 주세요.' };
      renderQuizBar();
      return;
    }
    quiz.answered = true;
    quiz.total++;
    const pname = fmtName(p.en, p.ko, p.partId);
    if ((l.parts || []).includes(p.partId)) {
      quiz.ok++;
      quiz.lastVerdict = { cls: 'ok', html: `✅ 정확합니다! <b>${esc(pname)}</b> — ${esc(l.title)}` };
    } else if ((l.riskParts || []).includes(p.partId)) {
      quiz.lastVerdict = { cls: 'warn', html: `🟡 인접 위험 구조물(<b>${esc(pname)}</b>)을 짚었습니다. 주 병변은 <b>${esc((l.partLabels || []).join(', '))}</b> (${esc(l.title)}) 입니다.` };
    } else {
      quiz.lastVerdict = { cls: 'bad', html: `❌ 선택한 구조물: <b>${esc(pname)}</b> · 정답 부위: <b>${esc((l.partLabels || []).join(', '))}</b> (${esc(l.title)})` };
    }
    if (viewer) {
      viewer.setQuizMode(false);
      viewer.highlightLesion(l.parts, l.riskParts, { focus: true, bestView: false });
      viewer.setLesionModel(l.model3d || null, null, { severity: 1, showModel: true, showSurgical: false });
      viewer.setMarkers([{
        id: l.id,
        part: (l.marker && l.marker.part) || l.parts[0],
        rel: (l.marker && l.marker.rel) || [0, 0.5, 0],
        kind: (l.marker && l.marker.kind) || l.category,
        badge: CAT_LABELS[l.category] || '정답',
        label: l.title,
      }]);
    }
    renderQuizBar();
    pick(`<b>${esc(l.title)}</b> <span class="note">· 붉은색 = 병변 부위 · 하늘색 = 인접 위험 구조물</span>`);
  }

  function renderQuizBar() {
    const box = $('#at-quizbar');
    if (mode !== 'quiz') { box.hidden = true; return; }
    box.hidden = false;
    const l = quiz.deck[quiz.pos];
    if (!l) { box.innerHTML = '<p class="note">출제할 수 있는 영상 병변이 없습니다.</p>'; return; }
    const m = (l.media || [])[quiz.mediaIdx] || l.media[0];
    const conceptBtns = quiz.answered ? (l.concepts || []).map(c => `<a class="btn sm" href="index.html?concept=${encodeURIComponent(c.id)}">📖 ${esc(c.title)}</a>`).join('') : '';
    const qBtn = quiz.answered && m && m.qid ? `<a class="btn sm" href="index.html?q=${encodeURIComponent(m.qid)}">🧠 문항 풀기</a>` : '';

    box.innerHTML = `
      <div class="aq-top">
        <div>
          <span class="badge">문항 ${quiz.pos + 1} / ${quiz.deck.length}</span>
          <span class="badge">${esc(m.modality || 'IMAGE')}</span>
          <b>이 임상 영상의 병변 위치를 아래 3D 모형에서 눌러 보세요</b>
        </div>
        <div class="btnrow">
          <span class="note">점수 ${quiz.ok} / ${quiz.total}</span>
          <button type="button" class="btn sm" data-aq-hint="1">${quiz.hintShown ? '힌트 숨기기' : '💡 부위 힌트'}</button>
          <button type="button" class="btn sm primary" data-aq-next="1">${quiz.answered ? '다음 병변 →' : '건너뛰기 →'}</button>
        </div>
      </div>
      ${quiz.hintShown ? `<div class="note">힌트: <b>${esc(l.area)}</b> · ${esc(l.sceneTitle.split(' — ')[0])} · 유형: ${esc(CAT_LABELS[l.category] || l.category)}</div>` : ''}
      ${quiz.lastVerdict ? `<div class="aq-verdict ${quiz.lastVerdict.cls}">${quiz.lastVerdict.html}</div>` : ''}
      <div class="aq-grid">
        <div class="aq-imgbox">
          <img src="${esc(m.src)}" alt="임상 영상" data-aq-zoom="1" />
          <div class="btnrow" style="justify-content:center;margin-top:4px">
            <button type="button" class="btn sm" data-aq-zoom="1">🔍 확대 · 반전</button>
            ${l.media.length > 1 ? `<button type="button" class="btn sm" data-aq-img="1">다른 영상 (${quiz.mediaIdx + 1}/${l.media.length})</button>` : ''}
          </div>
        </div>
        <div style="display:grid;gap:6px">
          ${quiz.answered
            ? `<div><b>${esc(l.title)}</b></div>
               <p class="lp-summary">${esc(l.summary)}</p>
               ${m.findings ? `<div class="note"><b>판독 소견:</b> ${esc(m.findings)}</div>` : ''}
               ${(conceptBtns || qBtn) ? `<div class="btnrow">${conceptBtns}${qBtn}</div>` : ''}`
            : `<p class="note" style="margin:0">좌우로 돌리고 뼈·장기를 두 번 눌러 겉층을 숨길 수 있습니다. 해당하는 뼈·혈관·장기를 한 번 누르면 바로 채점됩니다.</p>
               <div class="note">영상을 누르면 X선 흑백 반전 · 밝기/대비 조절이 가능합니다.</div>`}
        </div>
      </div>`;
  }

  $('#at-quizbar').addEventListener('click', e => {
    const l = quiz.deck[quiz.pos]; if (!l) return;
    if (e.target.closest('[data-aq-zoom]')) {
      const m = (l.media || [])[quiz.mediaIdx] || l.media[0];
      zoomMedia(quiz.answered ? m : { src: m.src, modality: m.modality, caption: '병변 위치 퀴즈 — 확대 판독' });
      return;
    }
    if (e.target.closest('[data-aq-img]')) {
      quiz.mediaIdx = (quiz.mediaIdx + 1) % l.media.length;
      renderQuizBar();
      return;
    }
    if (e.target.closest('[data-aq-hint]')) { quiz.hintShown = !quiz.hintShown; renderQuizBar(); return; }
    if (e.target.closest('[data-aq-next]')) {
      quiz.pos = (quiz.pos + 1) % quiz.deck.length;
      startQuizItem();
    }
  });

  /* ── 모드 전환 ── */
  function setMode(next, opt = {}) {
    mode = next;
    if (mode !== 'lesions') {
      stopPlay();
      exitBlenderUI(false);
    }
    $$('.at-mode').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    $('#sp-groups').hidden = mode !== 'anatomy';
    $('#ls-side').hidden = mode === 'anatomy';
    if (mode !== 'quiz') { $('#at-quizbar').hidden = true; if (viewer) viewer.setQuizMode(false); }
    if (mode !== 'lesions') { $('#lesion-panel').hidden = true; }
    syncInspTabs();
    if (mode === 'anatomy') {
      if (viewer) {
        viewer.clearLesionHighlight();
        if (showScenePins && sceneLoaded) applySceneMarkers(sceneLoaded);
      }
      if (sceneLoaded) {
        try { history.replaceState(null, '', '#' + sceneLoaded); } catch (e) {}
        const sc = sceneById.get(sceneLoaded);
        if (sc) showSceneSummary(sc);
      }
      paintPicker();
      syncScenePinsBtn();
      return;
    }
    syncScenePinsBtn();
    if (mode === 'lesions') {
      paintLesionSide();
      let target = opt.lesionId;
      if (!target && sceneLoaded) {
        const sl = LDATA.byScene && LDATA.byScene[sceneLoaded];
        if (sl && sl.length && (!lesionId || !sl.includes(lesionId))) target = sl[0];
      }
      target = target || lesionId || (LESIONS[0] && LESIONS[0].id);
      if (target) selectLesion(target);
      return;
    }
    if (mode === 'quiz') {
      buildQuizDeck(opt.lesionId || null);
      paintLesionSide();
      try { history.replaceState(null, '', '#quiz'); } catch (e) {}
      startQuizItem();
    }
  }
  $$('.at-mode').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));

  /* ── 구조물 정보 ── */
  const partOf = pid => (curData().parts || []).find(x => x.id === pid) || null;
  function alsoIn(sid, ko, en) {
    const kn = noSideKo(ko || ''), enN = noSideEn(en || ''), seen = new Map();
    SCENES.forEach(sc => {
      if (sc.id === sceneLoaded) return;
      const hit = sc.names.find(n => (sid && n[3] === sid) || (kn && noSideKo(n[0]) === kn) || (enN && noSideEn(n[1]) === enN));
      if (hit) seen.set(sc.id, { sc, go: (sid && hit[3] === sid) ? sid : hit[2] });
    });
    const list = [...seen.values()];
    if (!list.length) return '';
    return `<details class="alsoin"><summary>다른 장면에서도 보기 (${list.length})</summary><div class="btnrow">${list.map(x => `<button class="btn sm" data-gosc="${esc(x.sc.id)}" data-gopart="${esc(x.go)}">${esc(x.sc.title)}</button>`).join('')}</div></details>`;
  }
  function showPart(pid, borrowedName) {
    const p = partOf(pid) || {};
    const displayKo = p.ko || borrowedName || '';
    lastPick = { partId: pid, ko: displayKo, en: p.en || '', cls: p.cls };
    const name = fmtName(p.en, displayKo, pid);
    const badge = p.kos === 'G' ? ' <span class="badge g" title="표준 용어집과 아직 대조하지 않은 한글 이름">용어 확인 전</span>' : '';
    const relL = LESIONS.filter(l => l.scene === sceneLoaded && ((l.parts || []).includes(pid) || (l.riskParts || []).includes(pid)));
    const relBtn = relL.length
      ? `<div class="btnrow" style="margin-top:4px">${relL.map(l => `<button type="button" class="btn sm" data-open-scene-lesion="${esc(l.id)}">🦴 ${esc(l.title.split(' (')[0])}</button>`).join('')}</div>` : '';
    pick(`<b>${esc(name)}</b>${badge} <span class="note">${p.cls ? esc(CLS_KO[p.cls] || p.cls) : ''}</span>
      <div class="btnrow" style="margin-top:4px"><button class="btn sm" data-focus>이곳 중심</button><button class="btn sm" data-only>이것만 보기</button><button class="btn sm" data-hidepart>이것 숨기기</button><button class="btn sm" data-same>같은 종류만</button>
      <label class="toggle" style="font-size:.76rem"><input type="checkbox" id="t-onlybone" checked> 뼈는 같이</label></div>
      ${relBtn}${alsoIn(p.sid, p.ko, p.en)}`);
  }
  function onPick3D(p) {
    if (mode === 'quiz' && !quiz.answered) { gradeQuizPick(p); return; }
    if (p) showPart(p.partId, p.ko || p.en);
  }
  function onHide3D(p, hidden) { if (hidden && mode !== 'quiz') pick(`<b>${esc(fmtName(p.en, p.ko, p.partId))}</b> 숨김 <span class="note">· 「방금 숨긴 것 되돌리기」로 되살림 · 보이기 칸 「하나씩」에서도 켜고 끔</span>`); }
  $('#pick').addEventListener('click', e => {
    const gl = e.target.closest('[data-open-scene-lesion]');
    if (gl) { setMode('lesions', { lesionId: gl.dataset.openSceneLesion }); return; }
    const g = e.target.closest('[data-gosc]'); if (g) { open3D(g.dataset.gosc, g.dataset.gopart); return; }
    const b = e.target.closest('button'); if (!b || !viewer || !lastPick) return;
    if ('focus' in b.dataset) viewer.focusPart(lastPick.partId);
    else if ('only' in b.dataset) viewer.showOnly([lastPick.partId], $('#t-onlybone') && $('#t-onlybone').checked ? ['bone'] : []);
    else if ('hidepart' in b.dataset) { viewer.hide([lastPick.partId]); syncPartList(); pick(`<b>${esc(fmtName(lastPick.en, lastPick.ko, lastPick.partId))}</b> 숨김 · 「숨긴 것 모두 되돌리기」로 다시 보임`); }
    else if ('same' in b.dataset) viewer.showOnly((curData().parts || []).filter(x => x.cls === lastPick.cls).map(x => x.id), []);
  });

  /* ── 찾기: 지금 장면에 있으면 강조, 같은 몸 모형의 다른 장면에 있으면 그 자리에 가져오고, 아니면 장면 목록 ── */
  function findAll(q) {
    const n = noSideKo(q), ne = noSideEn(q); if (!n && !ne) return [];
    const out = [];
    SCENES.forEach(sc => sc.names.forEach(([ko, en, pid]) => {
      const k = noSideKo(ko), e = noSideEn(en);
      if ((k && n && k.includes(n)) || (e && ne && e.includes(ne))) out.push({ sc, pid, ko, en, name: fmtName(en, ko, pid), exact: (k && k === n) || (e && e === ne) });
    }));
    return out;
  }
  async function borrowInto(hits) {
    const cur = sceneById.get(sceneLoaded);
    if (!viewer || !cur || !cur.frame) return false;
    const h0 = hits.find(h => h.sc.id !== cur.id && h.sc.frame === cur.frame); if (!h0) return false;
    try { await loadScript(sceneFile(h0.sc.id)); } catch (e) { return false; }
    const data = (window.BP3D || {})[h0.sc.id]; if (!data) return false;
    const got = viewer.borrow(data, hits.filter(h => h.sc.id === h0.sc.id).map(h => h.pid));
    if (!got.length) return false;
    viewer.highlight(got, SEARCH_HL);
    pick(`<b>${esc(h0.name)}</b> — 이 장면엔 없어서 같은 모형(같은 몸 · 같은 좌표)의 「${esc(h0.sc.title)}」 장면에서 가져와 그 자리에 보여 줍니다. 장면을 바꾸면 사라집니다.${alsoIn(null, h0.ko, h0.en)}`);
    return true;
  }
  function runSearch(q) {
    q = (q || '').trim(); const box = $('#t-hits');
    if (!q) { box.hidden = true; return; }
    let hits = findAll(q);
    if (hits.some(h => h.exact)) hits = hits.filter(h => h.exact);
    if (!hits.length) { box.hidden = true; pick('그 이름의 구조물을 찾지 못했습니다. English · 한글 이름으로 다시 찾아 보세요.'); return; }
    const here = hits.filter(h => h.sc.id === sceneLoaded);
    const byName = new Map();
    hits.forEach(h => {
      const k = noSideEn(h.en || '') || noSideKo(h.ko || '') || h.pid;
      if (!byName.has(k)) byName.set(k, { name: h.name, list: [] });
      const g = byName.get(k);
      if (!g.list.some(x => x.sc.id === h.sc.id)) g.list.push(h);
    });
    const rows = [...byName.values()].slice(0, 40);
    box.hidden = false;
    box.innerHTML = `<span class="note">${byName.size}개 이름${byName.size > 40 ? ' 가운데 40개' : ''} · 누르면 그 장면에서 강조</span>` + rows.map(g =>
      g.list.slice(0, 6).map(h => `<button class="btn sm" data-gosc="${esc(h.sc.id)}" data-gopart="${esc(h.pid)}">${esc(g.name)} <span class="note">— ${esc(h.sc.title)}</span></button>`).join('')).join('');
    if (here.length && viewer) {
      const got = viewer.highlight([...new Set(here.map(h => h.pid))], SEARCH_HL);
      if (got.length) { showPart(got[0]); return; }
    }
    borrowInto(hits).then(ok => { if (!ok) pick(`<b>${esc(rows[0].name)}</b> — 이 장면에는 없습니다. 해부 레이어 아래 목록에서 장면을 고르세요.`); });
  }
  let tqEnter = false;
  $('#t-q').addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.isComposing) return;
    tqEnter = true; setTimeout(() => { if (tqEnter) { tqEnter = false; runSearch(e.target.value); } }, 0);
  });
  $('#t-q').addEventListener('change', e => { tqEnter = false; runSearch(e.target.value); });
  $('#t-hits').addEventListener('click', e => { const b = e.target.closest('[data-gosc]'); if (b) open3D(b.dataset.gosc, b.dataset.gopart); });

  /* ── 보이기 칸(분류 · 부품 하나씩) ── */
  const partName = p => fmtName(p.en, p.ko, p.id);
  function renderPartList(data) {
    const parts = data.parts || [], order = Object.keys(CLS_KO);
    const classes = [...new Set(parts.map(p => p.cls))].sort((a, b) => order.indexOf(a) - order.indexOf(b));
    $('#clsbox').innerHTML = classes.map(c => {
      const ps = parts.filter(p => p.cls === c).sort((x, y) => partName(x).localeCompare(partName(y), 'ko'));
      return `<div class="clsrow"><label><input type="checkbox" checked data-cls="${esc(c)}"> <span class="cls cls-${esc(c)}"></span>${esc(CLS_KO[c] || c)} <span class="note">${ps.length}</span></label>
        <button class="btn sm" data-plist="${esc(c)}" aria-expanded="false">하나씩 ▾</button></div>
        <div class="plist" data-for="${esc(c)}" hidden>${ps.length > 12 ? `<input class="search" data-pfilter placeholder="${esc(CLS_KO[c] || c)} 이름 찾기" autocomplete="off">` : ''}
        ${ps.map(p => `<label data-n="${esc(norm(partName(p)) + ' ' + norm(p.en))}"><input type="checkbox" checked data-part="${esc(p.id)}"> ${esc(partName(p))}</label>`).join('')}</div>`;
    }).join('');
  }
  function syncPartList() {
    if (!viewer) return;
    $$('#clsbox [data-part]').forEach(i => { i.checked = viewer.isVisible(i.dataset.part); });
    $$('#clsbox [data-cls]').forEach(c => {
      const ps = $$(`#clsbox .plist[data-for="${CSS.escape(c.dataset.cls)}"] [data-part]`), on = ps.filter(x => x.checked).length;
      c.checked = ps.length > 0 && on === ps.length; c.indeterminate = on > 0 && on < ps.length;
    });
  }
  $('#clsbox').addEventListener('change', e => {
    const i = e.target; if (!viewer) return;
    if (i.dataset.cls) viewer.setVisible($$(`#clsbox .plist[data-for="${CSS.escape(i.dataset.cls)}"] [data-part]`).map(x => x.dataset.part), i.checked);
    else if (i.dataset.part) viewer.setVisible([i.dataset.part], i.checked);
  });
  $('#clsbox').addEventListener('click', e => {
    const b = e.target.closest('[data-plist]'); if (!b) return;
    const box = $(`#clsbox .plist[data-for="${CSS.escape(b.dataset.plist)}"]`); if (!box) return;
    box.hidden = !box.hidden; b.setAttribute('aria-expanded', String(!box.hidden)); b.textContent = box.hidden ? '하나씩 ▾' : '접기 ▴';
  });
  $('#clsbox').addEventListener('input', e => {
    if (!('pfilter' in e.target.dataset)) return;
    const q = norm(e.target.value);
    $$('label[data-n]', e.target.parentElement).forEach(l => { l.hidden = !!q && !l.dataset.n.includes(q); });
  });

  /* ── 층별로 벗기기 ── */
  const threeLayer = { id: null, k: 0 };
  function renderLayers() {
    const box = $('#t-layers'), regs = LAYERS.filter(r => r.scenes.includes(sceneLoaded));
    if (!regs.length) { box.innerHTML = '<p class="note">이 장면에 맞춘 층 자료가 없습니다. 「두 번 누르기 = 숨기기」로 겉에서부터 벗겨 보세요.</p>'; return; }
    if (!regs.some(r => r.id === threeLayer.id)) { threeLayer.id = regs[0].id; threeLayer.k = 0; }
    const r = regs.find(x => x.id === threeLayer.id), cur = r.layers.find(l => l.n === threeLayer.k);
    box.innerHTML = `<div class="chips">${regs.map(x => `<button class="chip" data-lr="${esc(x.id)}" aria-pressed="${x.id === r.id}">${esc(x.title.split(' — ')[0])}</button>`).join('')}</div>
      <div class="lbtns"><button class="btn sm${threeLayer.k === 0 ? ' on' : ''}" data-lk="0">전부</button>${r.layers.map(l => `<button class="btn sm${l.n === threeLayer.k ? ' on' : ''}" data-lk="${l.n}" title="${esc(l.ko)}">${l.n}층</button>`).join('')}</div>
      <p class="note">${cur ? `<b>${cur.n}층 — ${esc(cur.ko)}</b>` : '층 번호를 누르면 그보다 얕은 층을 치우고, 그 층에서 처음 보이는 구조물을 강조합니다.'}</p>`;
  }
  function applyDepth() {
    const r = LAYERS.find(x => x.id === threeLayer.id); if (!viewer || !r) return;
    const k = threeLayer.k;
    if (!k) { viewer.showAll(); viewer.clearHighlight(); pick('모든 층이 보이는 상태입니다.'); return; }
    const removed = new Set(r.layers.filter(l => l.n < k).flatMap(l => l.sids));
    const now = r.layers.filter(l => l.n === k).flatMap(l => l.sids);
    viewer.isolate((curData().parts || []).filter(p => !(p.sid && removed.has(p.sid))).map(p => p.id));
    const hit = now.length ? viewer.highlight(now, { focus: false }) : [];
    const l = r.layers.find(x => x.n === k) || {};
    pick(`<b>${esc(r.title.split(' — ')[0])} · ${k}층 — ${esc(l.ko || '')}</b> <span class="note">· 얕은 ${k - 1}층 치움 · 이 장면에서 강조 ${hit.length}개</span>`);
  }
  $('#t-layers').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.lr) { threeLayer.id = b.dataset.lr; threeLayer.k = 0; } else if (b.dataset.lk != null) threeLayer.k = +b.dataset.lk; else return;
    renderLayers(); applyDepth();
  });

  /* ── 단추 · 조작 ── */
  $('#t-reset').addEventListener('click', () => viewer && viewer.resetView());
  $('#t-all').addEventListener('click', () => { if (viewer) { viewer.showAll(); viewer.clearHighlight(); threeLayer.k = 0; renderLayers(); } });
  ['muscle', 'bone', 'organ'].forEach(c => $('#op-' + c).addEventListener('input', e => viewer && viewer.setClassOpacity(c, e.target.value / 100)));
  const toggle = (id, key, fn) => {
    const b = $(id); b.setAttribute('aria-pressed', String(store.get(key, true)));
    b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); store.set(key, on); if (viewer) fn(on); });
  };
  toggle('#t-xray', 'xray', on => viewer.setXray(on));
  toggle('#t-dim', 'dim', on => viewer.setDimOnSearch(on));
  $('#t-pins').addEventListener('click', e => {
    showScenePins = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    store.set('pins', showScenePins);
    syncScenePinsBtn();
    if (!viewer) return;
    if (showScenePins && sceneLoaded) applySceneMarkers(sceneLoaded);
    else viewer.clearMarkers();
  });
  $('#t-bright').value = store.get('bright', 80);
  $('#t-bright').addEventListener('input', e => { store.set('bright', +e.target.value); viewer && viewer.setBrightness(e.target.value / 100); });
  const sbaseClip = () => {
    const bb = viewer && viewer.getBounds(); if (!bb) return null;
    const h = +$('#t-sbase-h').value / 100;
    return { axis: 'y', value: bb[1] + (bb[4] - bb[1]) * (0.25 + 0.5 * h), keep: 'neg', only: ['bone', 'cartilage'] };
  };
  $('#t-sbase').addEventListener('click', e => {
    if (!viewer) return;
    const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    if (on) {
      viewer.setClassOpacity('bone', 1); viewer.setClassOpacity('cartilage', 1); viewer.setClassTint('bone', 0.82);
      viewer.setClipping(sbaseClip()); $('#op-bone').value = 100; $('#t-bonesolid').setAttribute('aria-pressed', 'true');
      pick('머리뼈 벽을 잘라 내고 <b>바닥만</b> 남겼습니다(신경 · 혈관은 그대로). 위에서 보면 신경이 <b>들어가는 구멍</b>이 보입니다. 바닥이 너무 깎이면 「자르는 높이」를 올리세요.');
    } else {
      viewer.setClassTint('bone', 1); viewer.clearClassOpacity('bone'); viewer.clearClassOpacity('cartilage'); viewer.setClipping(true);
      $('#op-bone').value = $('#t-bonesolid').dataset.base || 100; $('#t-bonesolid').setAttribute('aria-pressed', 'false');
      pick('장면 기본 보기로 되돌렸습니다.');
    }
  });
  $('#t-sbase-h').addEventListener('input', () => { if (viewer && $('#t-sbase').getAttribute('aria-pressed') === 'true') viewer.setClipping(sbaseClip()); });
  $('#t-bonesolid').addEventListener('click', e => {
    if (!viewer) return;
    const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    if (on) {
      viewer.setClassOpacity('bone', 1); viewer.setClassOpacity('cartilage', 1); $('#op-bone').value = 100;
      pick('뼈를 불투명하게 했습니다. 뼈를 두 번 누르면 그 뼈만 숨깁니다.');
    } else {
      viewer.clearClassOpacity('bone'); viewer.clearClassOpacity('cartilage'); $('#op-bone').value = b.dataset.base || 100;
      pick('뼈를 장면 기본 투명도로 되돌렸습니다.');
    }
  });
  let rep = null;
  const stopRep = () => { clearInterval(rep); rep = null; };
  $('#three').addEventListener('pointerdown', e => {
    const b = e.target.closest('.pad button'); if (!b || !viewer) return;
    e.preventDefault();
    const act = () => {
      if (b.dataset.pan) { const [x, y] = b.dataset.pan.split(',').map(Number); viewer.panBy(x * 0.06, y * 0.06); syncHeight(); }
      else if (b.dataset.zoom) viewer.zoomBy(+b.dataset.zoom);
      else if ('reset' in b.dataset) { viewer.resetView(); setTimeout(syncHeight, 500); }
    };
    act(); stopRep(); if (!('reset' in b.dataset)) rep = setInterval(act, 90);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('#three').addEventListener(ev, stopRep));
  const htr = $('#t-height');
  function setThumb(t) { t = Math.max(0, Math.min(1, t)); htr.style.setProperty('--h', (t * 100).toFixed(1) + '%'); htr.setAttribute('aria-valuenow', String(Math.round(t * 100))); }
  function syncHeight() { if (viewer && viewer.getHeight) setThumb(1 - viewer.getHeight()); }
  const setH = y => { const r = htr.getBoundingClientRect(), t = Math.max(0, Math.min(1, (y - r.top) / r.height)); setThumb(t); if (viewer) viewer.setHeight(1 - t); };
  let hDrag = false;
  htr.addEventListener('pointerdown', e => { hDrag = true; htr.setPointerCapture(e.pointerId); setH(e.clientY); e.preventDefault(); });
  htr.addEventListener('pointermove', e => { if (hDrag) setH(e.clientY); });
  ['pointerup', 'pointercancel'].forEach(ev => htr.addEventListener(ev, () => { hDrag = false; }));
  htr.addEventListener('keydown', e => {
    if (!viewer || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const cur = 1 - viewer.getHeight();
    viewer.setHeight(1 - Math.max(0, Math.min(1, cur + (e.key === 'ArrowUp' ? -0.05 : 0.05)))); syncHeight();
  });
  $('#t-drag').addEventListener('click', e => {
    const pan = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', String(pan));
    e.currentTarget.textContent = pan ? '끌기: 옮기기' : '끌기: 돌리기';
    if (viewer) viewer.setDragMode(pan ? 'pan' : 'rotate');
  });
  $('#t-nolab').addEventListener('click', () => viewer && viewer.clearLabels());
  $('#t-unhide').addEventListener('click', () => { if (viewer) { viewer.unhideAll(); syncPartList(); pick('숨긴 구조물을 모두 되돌렸습니다.'); } });
  $('#t-undo').addEventListener('click', () => { if (!viewer) return; const r = viewer.undoHide(); pick(r ? `${esc(fmtName(r.en, r.ko, r.partId))} — 다시 보입니다.` : '되돌릴 것이 없습니다.'); });

  const hud = $('#hud'), more = $('#t-more');
  const setHud = open => { hud.classList.toggle('compact', !open); more.setAttribute('aria-expanded', String(open)); };
  setHud(false);
  more.addEventListener('click', () => setHud(hud.classList.contains('compact')));

  /* ── 시작 · 실시간 해시 전환(#lesion=… / #quiz / #장면) ── */
  paintPicker();
  paintLesionSide();
  function applyHash() {
    const rawHash = decodeURIComponent((location.hash || '').slice(1));
    const hashParams = new URLSearchParams(rawHash);
    const wantLesion = hashParams.get('lesion') || (rawHash.startsWith('lesion.') ? rawHash : '');
    if (rawHash === 'quiz') {
      setMode('quiz');
    } else if (wantLesion && lesionById.has(wantLesion)) {
      setMode('lesions', { lesionId: wantLesion });
    } else if (sceneById.has(rawHash)) {
      if (mode !== 'anatomy') setMode('anatomy');
      loadScene(rawHash);
    } else if (!sceneLoaded) {
      const start = sceneById.has(store.get('scene', '')) ? store.get('scene', '') : SCENES[0].id;
      loadScene(start);
    }
  }
  applyHash();
  window.addEventListener('hashchange', applyHash);
  window.Atlas3D = {
    open: open3D,
    openLesion: id => setMode('lesions', { lesionId: id }),
    search: runSearch,
    get viewer() { return viewer; },
    get scene() { return sceneLoaded; },
  };
})();
